using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Borre3D.Tests.Site;

namespace Borre3D.Tests.Setup;

/// <summary>First-run setup, sign-in and the passkeys, on each MySQL version.</summary>
public abstract class SetupFlow(MySqlServer server)
{
    /// <summary>The whole way from an empty server to a signed-in administrator, and back in again.</summary>
    [Fact]
    public async Task Setup_takes_database_and_passkey_and_then_closes()
    {
        await using var site = new TestSite();
        var stranger = site.Browser();
        var first = await stranger.GetFromJsonAsync<JsonElement>("/api/setup");
        Assert.Equal("database", first.GetProperty("step").GetString());
        // the test server has no client address, so it counts as unknown and must give the code
        Assert.True(first.GetProperty("codeRequired").GetBoolean());

        var form = site.DatabaseForm(server, "borre_test_" + Guid.NewGuid().ToString("N"));
        (await stranger.PostAsJsonAsync("/api/setup/database/test", form)).EnsureSuccessStatusCode();
        (await stranger.PostAsJsonAsync("/api/setup/database", form)).EnsureSuccessStatusCode();
        Assert.DoesNotContain(server.Password, File.ReadAllText(Path.Combine(site.DataFolder, "database.json")));

        var code = site.SetupCode;
        var again = await stranger.PostAsJsonAsync("/api/setup/database", form);
        Assert.Equal(HttpStatusCode.NotFound, again.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.GetAsync("/api/contributions/options")).StatusCode);

        var owner = site.Browser();
        Assert.Equal(HttpStatusCode.BadRequest, (await site.RegisterFirstPasskeyAsync(owner, "WRONG")).StatusCode);
        (await site.RegisterFirstPasskeyAsync(owner, code)).EnsureSuccessStatusCode();
        Assert.False(File.Exists(Path.Combine(site.DataFolder, "setup-code.txt")));
        (await owner.GetAsync("/api/admin/contributions")).EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.NotFound, (await site.RegisterFirstPasskeyAsync(stranger, code)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await stranger.GetAsync("/api/admin/contributions")).StatusCode);
    }

    /// <summary>Signing in works with the passkey, only once per question, and never through a false site.</summary>
    [Fact]
    public async Task Sign_in_needs_the_right_passkey_on_the_right_address()
    {
        await using var site = new TestSite();
        var owner = await site.SetUpAsync(server);
        (await owner.PostAsync("/api/auth/sign-out", null)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Unauthorized, (await owner.GetAsync("/api/admin/passkeys")).StatusCode);

        var options = await (await owner.PostAsync("/api/auth/options", null)).Content.ReadAsStringAsync();
        var credential = site.Device.Get(options);
        (await owner.PostAsJsonAsync("/api/auth/sign-in", new { credential })).EnsureSuccessStatusCode();
        (await owner.GetAsync("/api/admin/passkeys")).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.PostAsJsonAsync("/api/auth/sign-in", new { credential })).StatusCode);

        var other = site.Browser();
        options = await (await other.PostAsync("/api/auth/options", null)).Content.ReadAsStringAsync();
        site.Device.Origin = "https://false-site.example";
        var forged = site.Device.Get(options);
        Assert.Equal(HttpStatusCode.BadRequest, (await other.PostAsJsonAsync("/api/auth/sign-in", new { credential = forged })).StatusCode);

        var stranger = new SoftwareAuthenticator(TestSite.Address);
        options = await (await other.PostAsync("/api/auth/options", null)).Content.ReadAsStringAsync();
        Assert.Equal(HttpStatusCode.BadRequest,
            (await other.PostAsJsonAsync("/api/auth/sign-in", new { credential = stranger.Get(options) })).StatusCode);
    }

    /// <summary>A second passkey can be added and removed. Removing one ends other sessions, and the last one stays.</summary>
    [Fact]
    public async Task The_last_passkey_cannot_be_removed()
    {
        await using var site = new TestSite();
        var owner = await site.SetUpAsync(server);
        var otherBrowser = site.Browser();
        var question = await (await otherBrowser.PostAsync("/api/auth/options", null)).Content.ReadAsStringAsync();
        (await otherBrowser.PostAsJsonAsync("/api/auth/sign-in", new { credential = site.Device.Get(question) })).EnsureSuccessStatusCode();
        var first = (await owner.GetFromJsonAsync<JsonElement>("/api/admin/passkeys"))[0].GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.DeleteAsync($"/api/admin/passkeys/{first}")).StatusCode);

        var options = await (await owner.PostAsync("/api/admin/passkeys/options", null)).Content.ReadAsStringAsync();
        var phone = new SoftwareAuthenticator(TestSite.Address).Create(options);
        (await owner.PostAsJsonAsync("/api/admin/passkeys", new { name = "Phone", credential = phone })).EnsureSuccessStatusCode();
        (await owner.DeleteAsync($"/api/admin/passkeys/{first}")).EnsureSuccessStatusCode();
        Assert.Equal(1, (await owner.GetFromJsonAsync<JsonElement>("/api/admin/passkeys")).GetArrayLength());
        Assert.Equal(HttpStatusCode.Unauthorized, (await otherBrowser.GetAsync("/api/admin/passkeys")).StatusCode);
    }

    /// <summary>Wrong details give a key the page can explain, and nothing is saved.</summary>
    [Fact]
    public async Task Wrong_database_details_are_explained()
    {
        await using var site = new TestSite();
        var browser = site.Browser();
        async Task<string?> TryAsync(int port, string password, string database)
        {
            var form = new { code = site.SetupCode, host = "127.0.0.1", port, database, userName = "root", password };
            var answer = await browser.PostAsJsonAsync("/api/setup/database", form);
            Assert.Equal(HttpStatusCode.BadRequest, answer.StatusCode);
            return (await answer.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("code").GetString();
        }

        Assert.Equal("database.access_denied", await TryAsync(server.Port, "wrong", "mysql"));
        Assert.Equal("database.unknown_database", await TryAsync(server.Port, server.Password, "not_there"));
        Assert.Equal("database.unreachable", await TryAsync(1, server.Password, "mysql"));
        Assert.Equal("database.name_invalid", await TryAsync(server.Port, server.Password, "a`b"));
        Assert.False(File.Exists(Path.Combine(site.DataFolder, "database.json")));
    }
}

/// <summary>On MySQL 5.7.</summary>
public sealed class SetupOn57(MySql57 server) : SetupFlow(server), IClassFixture<MySql57>;

/// <summary>On MySQL 8.4.</summary>
public sealed class SetupOn84(MySql84 server) : SetupFlow(server), IClassFixture<MySql84>;

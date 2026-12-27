using System.Net.Http.Json;
using Borre3D.Api.Auth;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Borre3D.Tests.Site;

/// <summary>The whole site, with an empty data folder: exactly what a new installation looks like.</summary>
public sealed class TestSite : WebApplicationFactory<Program>
{
    /// <summary>The address the browser would show. Passkeys are bound to it.</summary>
    public const string Address = "https://localhost";

    /// <summary>The site's data folder.</summary>
    public string DataFolder { get; } = Directory.CreateTempSubdirectory("borre3d-test-").FullName;

    /// <summary>The setup code, as the owner would read it on the server.</summary>
    public string SetupCode => File.ReadAllText(Path.Combine(DataFolder, "setup-code.txt")).Trim();

    /// <summary>The device that holds the administrator's passkey.</summary>
    public SoftwareAuthenticator Device { get; } = new(Address);

    /// <inheritdoc />
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Production");
        builder.UseSetting("Borre3D:DataPath", DataFolder);
    }

    /// <summary>A browser with its own cookies.</summary>
    public HttpClient Browser()
    {
        var client = CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri(Address) });
        client.DefaultRequestHeaders.Add("Origin", Address);
        client.DefaultRequestHeaders.Add(AdminAuth.Header, "1");
        return client;
    }

    /// <summary>The database form, filled in.</summary>
    public object DatabaseForm(MySqlServer server, string database) => new
    {
        code = SetupCode,
        host = "127.0.0.1",
        port = server.Port,
        database,
        userName = "root",
        password = server.Password,
        adminUserName = "root",
        adminPassword = server.Password,
    };

    /// <summary>Goes through setup as the owner does, and returns the signed-in browser.</summary>
    public async Task<HttpClient> SetUpAsync(MySqlServer server)
    {
        var browser = Browser();
        var form = DatabaseForm(server, "borre_" + Guid.NewGuid().ToString("N"));
        (await browser.PostAsJsonAsync("/api/setup/database", form)).EnsureSuccessStatusCode();
        (await RegisterFirstPasskeyAsync(browser, SetupCode)).EnsureSuccessStatusCode();
        return browser;
    }

    /// <summary>The last step of setup.</summary>
    public async Task<HttpResponseMessage> RegisterFirstPasskeyAsync(HttpClient browser, string code)
    {
        var options = await browser.PostAsJsonAsync("/api/setup/passkey/options", new { code });
        if (!options.IsSuccessStatusCode) return options;
        var credential = Device.Create(await options.Content.ReadAsStringAsync());
        return await browser.PostAsJsonAsync("/api/setup/passkey", new { code, name = "Test", credential });
    }

    /// <inheritdoc />
    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        Directory.Delete(DataFolder, recursive: true);
    }
}

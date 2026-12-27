using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Borre3D.Tests.Site;

namespace Borre3D.Tests.Contributions;

/// <summary>From the form in the model to the inbox, on each MySQL version.</summary>
public abstract class ContributionFlow(MySqlServer server)
{
    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF, 0xE0, .. "a small picture"u8];

    private static MultipartFormDataContent Form(string message, params (string Name, byte[] Content)[] files)
    {
        var form = new MultipartFormDataContent
        {
            { new StringContent("picture"), "kind" },
            { new StringContent("borre-009"), "houseId" },
            { new StringContent(message), "message" },
            { new StringContent("Kari"), "name" },
            { new StringContent("true"), "mayUse" },
        };
        foreach (var (name, content) in files) form.Add(new ByteArrayContent(content), "files", name);
        return form;
    }

    private static string[] Stored(TestSite site) => Directory.Exists(Path.Combine(site.DataFolder, "files"))
        ? Directory.GetFiles(Path.Combine(site.DataFolder, "files"), "*", SearchOption.AllDirectories)
        : [];

    /// <summary>What a visitor sends can be found, read, reviewed and deleted.</summary>
    [Fact]
    public async Task A_contribution_reaches_the_inbox()
    {
        await using var site = new TestSite();
        var owner = await site.SetUpAsync(server);
        var visitor = site.Browser();
        (await visitor.GetAsync("/api/contributions/options")).EnsureSuccessStatusCode();
        var sent = await visitor.PostAsync("/api/contributions", Form("Huset til bestefar 🏡", ("../../æøå.jpg", Jpeg)));
        Assert.Equal(HttpStatusCode.Created, sent.StatusCode);

        var page = await owner.GetFromJsonAsync<JsonElement>("/api/admin/contributions?status=new&search=bestefar");
        var line = page.GetProperty("items")[0];
        Assert.Equal(1, line.GetProperty("fileCount").GetInt32());
        Assert.Equal("BORRE-009", line.GetProperty("houseId").GetString());
        var address = $"/api/admin/contributions/{line.GetProperty("id").GetGuid()}";
        var whole = await owner.GetFromJsonAsync<JsonElement>(address);
        Assert.Equal("Huset til bestefar 🏡", whole.GetProperty("message").GetString());
        Assert.EndsWith("Z", whole.GetProperty("sentAtUtc").GetString());
        var file = whole.GetProperty("files")[0];
        Assert.Equal("æøå.jpg", file.GetProperty("fileName").GetString());

        var fileAddress = $"/api/admin/files/{file.GetProperty("id").GetGuid()}";
        Assert.Equal(Jpeg, await owner.GetByteArrayAsync(fileAddress + "?show=true"));
        Assert.Equal("attachment", (await owner.GetAsync(fileAddress)).Content.Headers.ContentDisposition?.DispositionType);
        Assert.Equal(HttpStatusCode.Unauthorized, (await visitor.GetAsync(fileAddress)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await visitor.GetAsync(address)).StatusCode);

        var more = new MultipartFormDataContent { { new ByteArrayContent("%PDF-1.4"u8.ToArray()), "files", "kart.pdf" } };
        (await owner.PostAsync(address + "/files", more)).EnsureSuccessStatusCode();
        Assert.Equal(2, Stored(site).Length);
        (await owner.PutAsJsonAsync(address, new { status = "used", houseId = "BORRE-010", note = "Fin" })).EnsureSuccessStatusCode();
        page = await owner.GetFromJsonAsync<JsonElement>("/api/admin/contributions");
        Assert.Equal(1, page.GetProperty("counts").GetProperty("used").GetInt32());

        (await owner.DeleteAsync(address)).EnsureSuccessStatusCode();
        Assert.Empty(Stored(site));
        Assert.Equal(HttpStatusCode.NotFound, (await owner.GetAsync(address)).StatusCode);
    }

    /// <summary>Refused sendings leave nothing behind, neither on disk nor in the inbox.</summary>
    [Fact]
    public async Task Refused_sendings_leave_nothing_behind()
    {
        await using var site = new TestSite();
        var owner = await site.SetUpAsync(server);
        async Task RefusedAsync(string code, MultipartFormDataContent form)
        {
            var answer = await owner.PostAsync("/api/contributions", form);
            Assert.Equal(HttpStatusCode.BadRequest, answer.StatusCode);
            Assert.Equal(code, (await answer.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("code").GetString());
        }

        var page = Encoding.UTF8.GetBytes("<script>alert(1)</script>");
        await RefusedAsync("contribution.empty", Form(""));
        await RefusedAsync("file.type_refused", Form("x", ("ok.jpg", Jpeg), ("side.html", page)));
        await RefusedAsync("file.type_refused", Form("x", ("side.jpg", page)));
        await RefusedAsync("file.empty", Form("x", ("tom.jpg", [])));
        await RefusedAsync("file.too_many", Form("x", Enumerable.Range(0, 21).Select(i => ($"{i}.jpg", Jpeg)).ToArray()));
        var noPermission = new MultipartFormDataContent { { new StringContent("memory"), "kind" }, { new StringContent("x"), "message" } };
        await RefusedAsync("contribution.permission_needed", noPermission);

        var robot = Form("Kjøp nå");
        robot.Add(new StringContent("https://spam.example"), "website");
        Assert.Equal(HttpStatusCode.Created, (await owner.PostAsync("/api/contributions", robot)).StatusCode);

        Assert.Empty(Stored(site));
        Assert.Equal(0, (await owner.GetFromJsonAsync<JsonElement>("/api/admin/contributions")).GetProperty("total").GetInt32());
    }

    /// <summary>One address can only send so many times.</summary>
    [Fact]
    public async Task Sending_too_often_is_stopped()
    {
        await using var site = new TestSite();
        var visitor = await site.SetUpAsync(server);
        for (var i = 0; i < 10; i++) (await visitor.PostAsync("/api/contributions", Form("Hei"))).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.TooManyRequests, (await visitor.PostAsync("/api/contributions", Form("Hei"))).StatusCode);
    }
}

/// <summary>On MySQL 5.7.</summary>
public sealed class ContributionsOn57(MySql57 server) : ContributionFlow(server), IClassFixture<MySql57>;

/// <summary>On MySQL 8.4.</summary>
public sealed class ContributionsOn84(MySql84 server) : ContributionFlow(server), IClassFixture<MySql84>;

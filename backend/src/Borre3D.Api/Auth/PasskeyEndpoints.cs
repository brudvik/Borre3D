using System.Text.Json;
using Borre3D.Api.Hosting;
using Borre3D.Infrastructure.Setup;

namespace Borre3D.Api.Auth;

/// <summary>Adds a passkey.</summary>
/// <param name="Name">A name for it.</param>
/// <param name="Credential">The browser's answer.</param>
public sealed record AddPasskeyRequest(string? Name, JsonElement Credential);

/// <summary>The administrator's own passkeys: list, add and remove.</summary>
public static class PasskeyEndpoints
{
    private const string Purpose = "add";

    /// <summary>Maps <c>/api/admin/passkeys</c>.</summary>
    /// <param name="app">The route builder.</param>
    public static void MapPasskeyEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapAdminGroup("/api/admin/passkeys");
        group.MapGet("/", async (AdminStore admins, CancellationToken ct) =>
            (await admins.PasskeysAsync(ct)).Select(p => new { p.Id, p.Name, p.Host, p.CreatedAtUtc, p.LastUsedAtUtc }));
        group.MapPost("/options", async (HttpContext http, WebAuthn webAuthn, PasskeyCeremonies ceremonies, AdminStore admins) =>
        {
            var options = webAuthn.RegistrationOptions(http.Request, await admins.PasskeysAsync(http.RequestAborted));
            ceremonies.Hold(http, Purpose, options);
            return Results.Content(options, "application/json");
        });
        group.MapPost("/", Add);
        group.MapDelete("/{id:guid}", Remove);
    }

    private static async Task<IResult> Add(AddPasskeyRequest request, HttpContext http, WebAuthn webAuthn,
        PasskeyCeremonies ceremonies, AdminStore admins)
    {
        if (ceremonies.Take(http, Purpose) is not { } options) return ApiError.BadRequest("passkey.expired");
        var passkey = await webAuthn.VerifyRegistrationAsync(http, options, request.Credential, request.Name);
        if (passkey is null) return ApiError.BadRequest("passkey.failed");
        await admins.AddAsync(passkey, http.RequestAborted);
        return Results.NoContent();
    }

    private static async Task<IResult> Remove(Guid id, HttpContext http, AdminStore admins)
    {
        if (!await admins.RemoveAsync(id, http.RequestAborted)) return ApiError.BadRequest("passkey.last");
        // the stamp is new, so other sessions have ended; this one goes on
        await AdminAuth.SignInAsync(http, admins);
        return Results.NoContent();
    }
}

using System.Text.Json;
using Borre3D.Api.Hosting;
using Borre3D.Api.Setup;
using Borre3D.Infrastructure.Setup;
using Microsoft.AspNetCore.Authentication;

namespace Borre3D.Api.Auth;

/// <summary>Signs in with a passkey.</summary>
/// <param name="Credential">The browser's answer.</param>
public sealed record SignInRequest(JsonElement Credential);

/// <summary>Who is signed in, signing in and signing out.</summary>
public static class SessionEndpoints
{
    private const string Purpose = "sign-in";

    /// <summary>Maps <c>/api/auth</c>.</summary>
    /// <param name="app">The route builder.</param>
    public static void MapSessionEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth");
        group.MapGet("/", async (HttpContext http, SetupGuard guard) =>
        {
            var setupOpen = await guard.StepAsync(http.RequestAborted) is not null;
            return Results.Ok(new { setupOpen, signedIn = !setupOpen && http.User.Identity?.IsAuthenticated == true });
        });
        group.MapPost("/options", (HttpContext http, WebAuthn webAuthn, PasskeyCeremonies ceremonies) =>
        {
            var options = webAuthn.SignInOptions(http.Request);
            ceremonies.Hold(http, Purpose, options);
            return Results.Content(options, "application/json");
        }).RequireRateLimiting(RateLimits.SignIn);
        group.MapPost("/sign-in", SignIn).RequireRateLimiting(RateLimits.SignIn);
        group.MapPost("/sign-out", async (HttpContext http) =>
        {
            await http.SignOutAsync(AdminAuth.Scheme);
            return Results.NoContent();
        });
    }

    private static async Task<IResult> SignIn(SignInRequest request, HttpContext http, WebAuthn webAuthn,
        PasskeyCeremonies ceremonies, AdminStore admins)
    {
        if (ceremonies.Take(http, Purpose) is not { } options) return ApiError.BadRequest("passkey.expired");
        var passkey = await webAuthn.VerifySignInAsync(http, options, request.Credential,
            id => admins.FindAsync(id, http.RequestAborted));
        if (passkey is null) return ApiError.BadRequest("passkey.failed");
        await admins.UsedAsync(passkey.Id, passkey.SignCount, http.RequestAborted);
        await AdminAuth.SignInAsync(http, admins);
        return Results.NoContent();
    }
}

using System.Text.Json;
using Borre3D.Api.Auth;
using Borre3D.Api.Hosting;
using Borre3D.Infrastructure.Persistence;
using Borre3D.Infrastructure.Setup;

namespace Borre3D.Api.Setup;

/// <summary>Starts registering the first passkey.</summary>
/// <param name="Code">The setup code, when it is needed.</param>
public sealed record SetupPasskeyStart(string? Code);

/// <summary>Finishes setup.</summary>
/// <param name="Code">The setup code, when it is needed.</param>
/// <param name="Name">A name for the passkey.</param>
/// <param name="Credential">The browser's answer.</param>
public sealed record SetupPasskeyFinish(string? Code, string? Name, JsonElement Credential);

/// <summary>
/// First-run setup at <c>/admin/setup</c>: first the MySQL details, then a passkey. Nothing has to be written in a
/// configuration file. When the passkey is registered, setup is closed for good.
/// </summary>
public static class SetupEndpoints
{
    /// <summary>What the passkey ceremony is for.</summary>
    private const string Purpose = "setup";

    /// <summary>Maps <c>/api/setup</c>.</summary>
    /// <param name="app">The route builder.</param>
    public static void MapSetupEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/setup").RequireRateLimiting(RateLimits.SignIn);
        group.MapGet("/", Status);
        group.MapPost("/database/test", TestDatabase);
        group.MapPost("/database", SaveDatabase);
        group.MapPost("/passkey/options", StartPasskey);
        group.MapPost("/passkey", FinishPasskey);
    }

    private static async Task<IResult> Status(HttpContext http, SetupGuard guard)
    {
        var step = await guard.StepAsync(http.RequestAborted);
        var codeRequired = step is not null && guard.CodeRequired(http);
        return Results.Ok(new { step, codeRequired, codeFile = codeRequired ? SetupCodeFile.Name : null });
    }

    private static async Task<IResult> TestDatabase(DatabaseSetupRequest request, HttpContext http, SetupGuard guard)
    {
        if (await guard.RefuseAsync(http, SetupGuard.Database, request.Code) is { } refused) return refused;
        if (request.Validate() is { } invalid) return ApiError.BadRequest(invalid);
        // with an administrator account the database may not exist yet, so only the server is tried
        var settings = request.HasAdmin ? request.SchemaOwner() with { Database = "" } : request.ToSettings();
        var result = await DatabaseProbe.TestAsync(settings, http.RequestAborted);
        return result.Ok ? Results.Ok(new { version = result.Version }) : Failed(result);
    }

    private static async Task<IResult> SaveDatabase(DatabaseSetupRequest request, HttpContext http, SetupGuard guard,
        DatabaseConnection connection, ILogger<SetupGuard> log)
    {
        if (await guard.RefuseAsync(http, SetupGuard.Database, request.Code) is { } refused) return refused;
        if (request.Validate() is { } invalid) return ApiError.BadRequest(invalid);
        var prepared = await DatabaseProbe.PrepareAsync(request.SchemaOwner(), request.HasAdmin, http.RequestAborted);
        if (!prepared.Ok) return Failed(prepared);
        if (request.HasAdmin && await DatabaseProbe.TestAsync(request.ToSettings(), http.RequestAborted) is { Ok: false } own)
        {
            return Failed(own);
        }

        connection.Save(request.ToSettings());
        log.LogInformation("Setup: using {Database} on MySQL {Version}.", request.ToSettings(), prepared.Version);
        return Results.NoContent();
    }

    private static async Task<IResult> StartPasskey(SetupPasskeyStart request, HttpContext http, SetupGuard guard,
        WebAuthn webAuthn, PasskeyCeremonies ceremonies)
    {
        if (await guard.RefuseAsync(http, SetupGuard.Passkey, request.Code) is { } refused) return refused;
        var options = webAuthn.RegistrationOptions(http.Request, []);
        ceremonies.Hold(http, Purpose, options);
        return Results.Content(options, "application/json");
    }

    private static async Task<IResult> FinishPasskey(SetupPasskeyFinish request, HttpContext http, SetupGuard guard,
        WebAuthn webAuthn, PasskeyCeremonies ceremonies, AdminStore admins, SetupCodeFile codeFile)
    {
        if (await guard.RefuseAsync(http, SetupGuard.Passkey, request.Code) is { } refused) return refused;
        if (ceremonies.Take(http, Purpose) is not { } options) return ApiError.BadRequest("passkey.expired");
        var passkey = await webAuthn.VerifyRegistrationAsync(http, options, request.Credential, request.Name);
        if (passkey is null) return ApiError.BadRequest("passkey.failed");
        if (!await admins.CloseSetupAsync(passkey, http.RequestAborted))
        {
            return ApiError.Status(StatusCodes.Status404NotFound, "setup.closed");
        }

        codeFile.Delete();
        await AdminAuth.SignInAsync(http, admins);
        return Results.NoContent();
    }

    private static IResult Failed(DatabaseProbeResult result) =>
        Results.Json(new ApiError(result.ErrorCode!, result.Version), statusCode: StatusCodes.Status400BadRequest);
}

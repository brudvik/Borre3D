using Borre3D.Api.Hosting;
using Borre3D.Infrastructure.Persistence;
using Borre3D.Infrastructure.Setup;
using Microsoft.Extensions.Options;

namespace Borre3D.Api.Setup;

/// <summary>Decides who may do setup, and which step is next.</summary>
/// <param name="connection">Tells whether a database is set.</param>
/// <param name="services">Gives the admin store, which only works when a database is set.</param>
/// <param name="setup">The setup code.</param>
/// <param name="options">The setup settings.</param>
/// <param name="time">The clock.</param>
public sealed class SetupGuard(DatabaseConnection connection, IServiceProvider services, SetupState setup,
    IOptions<SetupOptions> options, TimeProvider time)
{
    /// <summary>The step where the database is chosen.</summary>
    public const string Database = "database";

    /// <summary>The step where the administrator registers a passkey.</summary>
    public const string Passkey = "passkey";

    /// <summary>The next step, or null when setup is done.</summary>
    /// <param name="ct">Cancels the work.</param>
    /// <returns><see cref="Database"/>, <see cref="Passkey"/> or null.</returns>
    public async Task<string?> StepAsync(CancellationToken ct)
    {
        // a database that is down has settings, so it never opens this step again
        if (!connection.HasSettings) return Database;
        return await services.GetRequiredService<AdminStore>().StampAsync(ct) is null ? Passkey : null;
    }

    /// <summary>Whether this visitor must give the code from the server.</summary>
    /// <param name="http">The request.</param>
    /// <returns>False on this machine or the local network, during the first hour.</returns>
    public bool CodeRequired(HttpContext http)
    {
        ArgumentNullException.ThrowIfNull(http);
        return SetupAccess.CodeRequired(options.Value, setup.StartedAtUtc, time.GetUtcNow().UtcDateTime,
            http.Connection.RemoteIpAddress, ReverseProxy.HasUntrustedForwarding(http.Request));
    }

    /// <summary>Refuses a request for a step that is not next, or without the code when it is needed.</summary>
    /// <param name="http">The request.</param>
    /// <param name="step">The step the request belongs to.</param>
    /// <param name="code">The code that was given.</param>
    /// <returns>The refusal, or null when the request may go on.</returns>
    public async Task<IResult?> RefuseAsync(HttpContext http, string step, string? code)
    {
        ArgumentNullException.ThrowIfNull(http);
        if (await StepAsync(http.RequestAborted) != step) return ApiError.Status(StatusCodes.Status404NotFound, "setup.closed");
        return CodeRequired(http) && !setup.Matches(code) ? ApiError.BadRequest("setup.invalid_code") : null;
    }
}

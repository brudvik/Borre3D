using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

namespace Borre3D.Api.Hosting;

/// <summary>How often one address may try. The addresses are only kept in memory, never stored.</summary>
public static class RateLimits
{
    /// <summary>Setup and sign-in: 20 requests a minute.</summary>
    public const string SignIn = "sign-in";

    /// <summary>Sending something in: 10 times in ten minutes, enough for a classroom behind one address.</summary>
    public const string Submit = "submit";

    /// <summary>Adds the limits.</summary>
    /// <param name="services">The service collection.</param>
    /// <returns>The same collection.</returns>
    public static IServiceCollection AddRateLimits(this IServiceCollection services) => services.AddRateLimiter(o =>
    {
        o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        o.OnRejected = (context, ct) =>
            new ValueTask(context.HttpContext.Response.WriteAsJsonAsync(new ApiError("request.too_many"), ct));
        o.AddPolicy(SignIn, http => Window(http, 20, TimeSpan.FromMinutes(1)));
        o.AddPolicy(Submit, http => Window(http, 10, TimeSpan.FromMinutes(10)));
    });

    private static RateLimitPartition<string> Window(HttpContext http, int permits, TimeSpan window) =>
        RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = permits, Window = window });
}

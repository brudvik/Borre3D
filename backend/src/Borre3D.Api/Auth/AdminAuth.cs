using System.Security.Claims;
using Borre3D.Api.Hosting;
using Borre3D.Infrastructure.Setup;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace Borre3D.Api.Auth;

/// <summary>
/// The admin session: a cookie made after a passkey check. It carries the security stamp, so removing a passkey or
/// running <c>reset-admin</c> ends every session at once.
/// </summary>
public static class AdminAuth
{
    /// <summary>The authentication scheme and the policy.</summary>
    public const string Scheme = "admin";

    /// <summary>A header every change must carry. Another site cannot set it.</summary>
    public const string Header = "X-Borre3D-Admin";

    private const string StampClaim = "borre3d:stamp";

    /// <summary>Adds sign-in with passkeys.</summary>
    /// <param name="services">The service collection.</param>
    /// <returns>The same collection.</returns>
    public static IServiceCollection AddAdminAuth(this IServiceCollection services)
    {
        services.AddSingleton<WebAuthn>();
        services.AddSingleton<PasskeyCeremonies>();
        services.AddAuthentication(Scheme).AddCookie(Scheme, o =>
        {
            // __Host- ties the cookie to this exact address over https (browsers also accept localhost)
            o.Cookie.Name = "__Host-borre3d-admin";
            o.Cookie.HttpOnly = true;
            o.Cookie.SameSite = SameSiteMode.Strict;
            o.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            o.ExpireTimeSpan = TimeSpan.FromHours(12);
            o.SlidingExpiration = true;
            o.Events.OnRedirectToLogin = c => Answer(c, StatusCodes.Status401Unauthorized);
            o.Events.OnRedirectToAccessDenied = c => Answer(c, StatusCodes.Status403Forbidden);
            o.Events.OnValidatePrincipal = CheckStampAsync;
        });
        services.AddAuthorizationBuilder().AddPolicy(Scheme, p => p.RequireAuthenticatedUser());
        return services;
    }

    /// <summary>Starts a session.</summary>
    /// <param name="http">The request.</param>
    /// <param name="admins">Gives the stamp.</param>
    public static async Task SignInAsync(HttpContext http, AdminStore admins)
    {
        ArgumentNullException.ThrowIfNull(http);
        ArgumentNullException.ThrowIfNull(admins);
        var stamp = await admins.StampAsync(http.RequestAborted)
            ?? throw new InvalidOperationException("Nobody can sign in before setup is done.");
        var identity = new ClaimsIdentity([new Claim(ClaimTypes.Name, "admin"), new Claim(StampClaim, stamp)], Scheme);
        await http.SignInAsync(Scheme, new ClaimsPrincipal(identity));
    }

    /// <summary>Makes a route group for signed-in administrators only.</summary>
    /// <param name="app">The route builder.</param>
    /// <param name="prefix">The address.</param>
    /// <returns>The group.</returns>
    public static RouteGroupBuilder MapAdminGroup(this IEndpointRouteBuilder app, string prefix) =>
        app.MapGroup(prefix).RequireAuthorization(Scheme).AddEndpointFilter(RequireHeader);

    private static ValueTask<object?> RequireHeader(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var request = context.HttpContext.Request;
        return HttpMethods.IsGet(request.Method) || request.Headers.ContainsKey(Header)
            ? next(context)
            : ValueTask.FromResult<object?>(ApiError.BadRequest("request.invalid"));
    }

    private static async Task CheckStampAsync(CookieValidatePrincipalContext context)
    {
        var admins = context.HttpContext.RequestServices.GetRequiredService<AdminStore>();
        var stamp = await admins.StampAsync(context.HttpContext.RequestAborted);
        if (stamp is not null && context.Principal?.FindFirstValue(StampClaim) == stamp) return;
        context.RejectPrincipal();
        await context.HttpContext.SignOutAsync(Scheme);
    }

    private static Task Answer(RedirectContext<CookieAuthenticationOptions> context, int status)
    {
        context.Response.StatusCode = status;
        return context.Response.WriteAsJsonAsync(new ApiError("request.signed_out"));
    }
}

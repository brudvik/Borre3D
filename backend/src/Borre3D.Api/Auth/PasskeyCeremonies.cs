using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.DataProtection;

namespace Borre3D.Api.Auth;

/// <summary>
/// Carries the options of one WebAuthn ceremony from the first request to the second, sealed (encrypted and
/// signed) in a cookie for the browser to hold: valid five minutes, for one purpose, and usable once.
/// </summary>
/// <param name="protection">Data protection.</param>
public sealed class PasskeyCeremonies(IDataProtectionProvider protection)
{
    /// <summary>The cookie that holds the sealed options.</summary>
    public const string Cookie = "__Host-borre3d-passkey";

    private static readonly ConcurrentDictionary<string, DateTime> Used = new();

    private ITimeLimitedDataProtector Protector => protection.CreateProtector("borre3d.passkey").ToTimeLimitedDataProtector();

    /// <summary>Seals options for a purpose and puts them in the cookie.</summary>
    /// <param name="http">The request.</param>
    /// <param name="purpose">What the options are for, such as <c>setup</c> or <c>signin</c>.</param>
    /// <param name="options">The options, as JSON.</param>
    public void Hold(HttpContext http, string purpose, string options)
    {
        ArgumentNullException.ThrowIfNull(http);
        http.Response.Cookies.Append(Cookie, Protector.Protect(purpose + "\n" + options, TimeSpan.FromMinutes(5)), new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Strict,
            Secure = true,
            Path = "/",
            MaxAge = TimeSpan.FromMinutes(5),
        });
    }

    /// <summary>Takes the options from the cookie: null when missing, expired, for another purpose or used before.</summary>
    /// <param name="http">The request.</param>
    /// <param name="purpose">What the options must be for.</param>
    public string? Take(HttpContext http, string purpose)
    {
        ArgumentNullException.ThrowIfNull(http);
        var sealedOptions = http.Request.Cookies[Cookie];
        http.Response.Cookies.Delete(Cookie, new CookieOptions { Path = "/", Secure = true });
        if (string.IsNullOrEmpty(sealedOptions))
        {
            return null;
        }

        string text;
        try
        {
            text = Protector.Unprotect(sealedOptions);
        }
        catch (CryptographicException)
        {
            return null;
        }

        if (!text.StartsWith(purpose + "\n", StringComparison.Ordinal))
        {
            return null;
        }

        var now = DateTime.UtcNow;
        foreach (var (key, until) in Used)
        {
            if (until < now)
            {
                Used.TryRemove(key, out _);
            }
        }

        var id = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(sealedOptions)));
        return Used.TryAdd(id, now.AddMinutes(6)) ? text[(purpose.Length + 1)..] : null;
    }
}

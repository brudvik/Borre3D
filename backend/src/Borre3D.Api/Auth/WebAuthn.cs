using System.Text;
using System.Text.Json;
using Borre3D.Domain;
using Borre3D.Infrastructure.Persistence;
using Fido2NetLib;
using Fido2NetLib.Objects;

namespace Borre3D.Api.Auth;

/// <summary>
/// Passkeys with Fido2NetLib. The site's address comes from the <c>Origin</c> header, which the browser sets itself, so
/// no address has to be configured. That is safe because a passkey is bound to the address it was made for: the device
/// never signs for another one.
/// </summary>
/// <param name="log">The log.</param>
public sealed class WebAuthn(ILogger<WebAuthn> log)
{
    private const string SiteName = "Borre3D";

    private static readonly byte[] AdminHandle = Encoding.UTF8.GetBytes("borre3d-admin");

    /// <summary>Options for making a passkey.</summary>
    /// <param name="request">The request.</param>
    /// <param name="existing">Passkeys that exist, so that a device is not registered twice.</param>
    /// <returns>Options as JSON.</returns>
    public string RegistrationOptions(HttpRequest request, IEnumerable<AdminPasskey> existing)
    {
        var fido = For(request);
        return fido.RequestNewCredential(new RequestNewCredentialParams
        {
            User = new Fido2User { Id = AdminHandle, Name = "admin", DisplayName = "Borre3D admin" },
            ExcludeCredentials = existing.Select(p => new PublicKeyCredentialDescriptor(p.CredentialId)).ToList(),
            AuthenticatorSelection = new AuthenticatorSelection
            {
                ResidentKey = ResidentKeyRequirement.Required,
                UserVerification = UserVerificationRequirement.Required,
            },
            AttestationPreference = AttestationConveyancePreference.None,
        }).ToJson();
    }

    /// <summary>Checks a new passkey.</summary>
    /// <param name="http">The request.</param>
    /// <param name="options">The options that were sent.</param>
    /// <param name="credential">The browser's answer.</param>
    /// <param name="name">A name for the passkey.</param>
    /// <returns>The passkey, ready to be stored, or null when it is not valid.</returns>
    public async Task<AdminPasskey?> VerifyRegistrationAsync(
        HttpContext http, string options, JsonElement credential, string? name)
    {
        ArgumentNullException.ThrowIfNull(http);
        try
        {
            var made = await For(http.Request).MakeNewCredentialAsync(new MakeNewCredentialParams
            {
                AttestationResponse = Read<AuthenticatorAttestationRawResponse>(credential),
                OriginalOptions = CredentialCreateOptions.FromJson(options),
                IsCredentialIdUniqueToUserCallback = (_, _) => Task.FromResult(true), // the database has a unique index
            }, http.RequestAborted);
            var label = string.IsNullOrWhiteSpace(name) ? "Passnøkkel" : name.Trim();
            return new AdminPasskey
            {
                CredentialId = made.Id,
                PublicKey = made.PublicKey,
                SignCount = made.SignCount,
                Name = label.Length > 60 ? label[..60] : label,
                Host = AddressOf(http.Request).Host,
            };
        }
        catch (Exception e) when (e is Fido2VerificationException or JsonException)
        {
            log.LogWarning(e, "A new passkey was refused.");
            return null;
        }
    }

    /// <summary>Options for signing in. The browser offers the passkeys it has for this address.</summary>
    /// <param name="request">The request.</param>
    /// <returns>Options as JSON.</returns>
    public string SignInOptions(HttpRequest request) => For(request)
        .GetAssertionOptions(new GetAssertionOptionsParams { UserVerification = UserVerificationRequirement.Required }).ToJson();

    /// <summary>Checks a sign-in.</summary>
    /// <param name="http">The request.</param>
    /// <param name="options">The options that were sent.</param>
    /// <param name="credential">The browser's answer.</param>
    /// <param name="find">Finds a stored passkey by its credential id.</param>
    /// <returns>The passkey with its new counter, or null when the answer is not valid.</returns>
    public async Task<AdminPasskey?> VerifySignInAsync(
        HttpContext http, string options, JsonElement credential, Func<byte[], Task<AdminPasskey?>> find)
    {
        ArgumentNullException.ThrowIfNull(http);
        ArgumentNullException.ThrowIfNull(find);
        try
        {
            var answer = Read<AuthenticatorAssertionRawResponse>(credential);
            if (await find(answer.RawId) is not { } stored) return null;
            var result = await For(http.Request).MakeAssertionAsync(new MakeAssertionParams
            {
                AssertionResponse = answer,
                OriginalOptions = AssertionOptions.FromJson(options),
                StoredPublicKey = stored.PublicKey,
                StoredSignatureCounter = (uint)stored.SignCount,
                IsUserHandleOwnerOfCredentialIdCallback = (p, _) =>
                    Task.FromResult(p.UserHandle.AsSpan().SequenceEqual(AdminHandle)),
            }, http.RequestAborted);
            stored.SignCount = result.SignCount;
            return stored;
        }
        catch (Exception e) when (e is Fido2VerificationException or JsonException)
        {
            log.LogWarning(e, "A sign-in was refused.");
            return null;
        }
    }

    private static T Read<T>(JsonElement json) => json.Deserialize<T>() ?? throw new JsonException("The answer is empty.");

    private static Fido2 For(HttpRequest request)
    {
        var address = AddressOf(request);
        return new Fido2(new Fido2Configuration
        {
            RPID = address.Host,
            RPName = SiteName,
            Origins = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { address.GetLeftPart(UriPartial.Authority) },
        });
    }

    /// <summary>The address in the browser. Passkeys need https, except on localhost.</summary>
    private static Uri AddressOf(HttpRequest request)
    {
        if (!Uri.TryCreate(request.Headers.Origin.ToString(), UriKind.Absolute, out var address)
            || !(address.Scheme == Uri.UriSchemeHttps || address.Host == "localhost"))
        {
            throw new DomainException("passkey.needs_https");
        }

        return address;
    }
}

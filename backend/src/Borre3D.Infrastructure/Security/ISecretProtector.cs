using Microsoft.AspNetCore.DataProtection;

namespace Borre3D.Infrastructure.Security;

/// <summary>What a secret is for. A secret sealed for one purpose cannot be opened for another.</summary>
public static class SecretPurposes
{
    /// <summary>The database password in <c>database.json</c>.</summary>
    public const string DatabasePassword = "database-password";
}

/// <summary>Encrypts secrets that are kept on disk.</summary>
public interface ISecretProtector
{
    /// <summary>Encrypts a secret.</summary>
    /// <param name="purpose">One of <see cref="SecretPurposes"/>.</param>
    /// <param name="secret">The secret.</param>
    /// <returns>Text that can be stored.</returns>
    string Protect(string purpose, string secret);

    /// <summary>Decrypts a secret.</summary>
    /// <param name="purpose">The purpose it was sealed for.</param>
    /// <param name="protectedSecret">The stored text.</param>
    /// <returns>The secret.</returns>
    string Unprotect(string purpose, string protectedSecret);
}

/// <summary>Uses ASP.NET Core Data Protection. The keys are on disk, and tied to this machine on Windows.</summary>
/// <param name="provider">The provider.</param>
internal sealed class DataProtectionSecretProtector(IDataProtectionProvider provider) : ISecretProtector
{
    private const string Root = "Borre3D.Secrets";

    /// <inheritdoc />
    public string Protect(string purpose, string secret) => provider.CreateProtector(Root, purpose).Protect(secret);

    /// <inheritdoc />
    public string Unprotect(string purpose, string protectedSecret) =>
        provider.CreateProtector(Root, purpose).Unprotect(protectedSecret);
}

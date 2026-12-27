namespace Borre3D.Infrastructure.Persistence;

/// <summary>A passkey that opens the admin.</summary>
public sealed class AdminPasskey
{
    /// <summary>The id.</summary>
    public Guid Id { get; set; }

    /// <summary>The credential id from the device.</summary>
    public byte[] CredentialId { get; set; } = [];

    /// <summary>The public key, COSE encoded. The private key never leaves the device.</summary>
    public byte[] PublicKey { get; set; } = [];

    /// <summary>The signature counter, to notice a copied passkey.</summary>
    public long SignCount { get; set; }

    /// <summary>A name to tell the passkeys apart, such as «Laptop».</summary>
    public string Name { get; set; } = "";

    /// <summary>The host it was made for. A passkey only works on that address.</summary>
    public string Host { get; set; } = "";

    /// <summary>When it was registered, in UTC.</summary>
    public DateTime CreatedAtUtc { get; set; }

    /// <summary>When it was last used, in UTC.</summary>
    public DateTime? LastUsedAtUtc { get; set; }
}

/// <summary>
/// The single row that says setup is done. Its fixed key makes the database refuse a second one, so two people who
/// finish setup at the same moment cannot both become administrator.
/// </summary>
public sealed class AdminSecurity
{
    /// <summary>The only allowed key.</summary>
    public const int OnlyId = 1;

    /// <summary>Always <see cref="OnlyId"/>.</summary>
    public int Id { get; set; } = OnlyId;

    /// <summary>Part of every session. A new stamp ends all sessions at once.</summary>
    public string Stamp { get; set; } = "";
}

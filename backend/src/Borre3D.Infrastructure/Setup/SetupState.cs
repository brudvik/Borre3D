using System.Security.Cryptography;

namespace Borre3D.Infrastructure.Setup;

/// <summary>
/// First-run setup. While no administrator with a passkey exists, one can be created in the browser. From this
/// machine or the local network that needs nothing more during the first hour (see <see cref="SetupAccess"/>); otherwise
/// the setup code is required. The code is random, made at start-up and written to a file on the server and to the log,
/// so a stranger who finds the site first cannot take it over. Once an administrator exists, setup is closed
/// for good; lost passkeys are recovered on the server, never through setup.
/// </summary>
/// <param name="time">The clock; the system clock when omitted.</param>
public sealed class SetupState(TimeProvider? time = null)
{
    private const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I

    /// <summary>When this process started, which is when the no-code window for the local network begins.</summary>
    public DateTime StartedAtUtc { get; } = (time ?? TimeProvider.System).GetUtcNow().UtcDateTime;

    /// <summary>The one-time setup code for this process, for example <c>K7Q4-MX2P</c>.</summary>
    public string Code { get; } = NewCode();

    /// <summary>Compares a submitted code with <see cref="Code"/> in constant time, ignoring case, spaces and dashes.</summary>
    /// <param name="submitted">The code the person typed.</param>
    /// <returns><c>true</c> when it matches.</returns>
    public bool Matches(string? submitted)
    {
        static byte[] Norm(string s) => System.Text.Encoding.ASCII.GetBytes(
            new string(s.ToUpperInvariant().Where(char.IsLetterOrDigit).ToArray()));
        return submitted is not null && CryptographicOperations.FixedTimeEquals(Norm(submitted), Norm(Code));
    }

    private static string NewCode()
    {
        var chars = Enumerable.Range(0, 8).Select(_ => Alphabet[RandomNumberGenerator.GetInt32(Alphabet.Length)]).ToArray();
        return $"{new string(chars, 0, 4)}-{new string(chars, 4, 4)}";
    }
}

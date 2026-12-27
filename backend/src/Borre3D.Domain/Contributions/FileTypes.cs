using System.Text;

namespace Borre3D.Domain.Contributions;

/// <summary>
/// Which files are accepted. The extension must be on the list, and the first bytes must fit it, so a program or a web
/// page renamed to <c>.jpg</c> is refused.
/// </summary>
public static class FileTypes
{
    /// <summary>How many of the first bytes <see cref="Recognize"/> needs.</summary>
    public const int HeadBytes = 512;

    private static readonly Dictionary<string, (string ContentType, Func<byte[], bool> Fits)> Known =
        new(StringComparer.OrdinalIgnoreCase)
        {
            [".jpg"] = ("image/jpeg", h => Starts(h, 0xFF, 0xD8, 0xFF)),
            [".jpeg"] = ("image/jpeg", h => Starts(h, 0xFF, 0xD8, 0xFF)),
            [".png"] = ("image/png", h => Starts(h, 0x89, 0x50, 0x4E, 0x47)),
            [".webp"] = ("image/webp", h => Has(h, 0, "RIFF") && Has(h, 8, "WEBP")),
            [".heic"] = ("image/heic", IsIsoMedia),
            [".heif"] = ("image/heic", IsIsoMedia),
            [".tif"] = ("image/tiff", IsTiff),
            [".tiff"] = ("image/tiff", IsTiff),
            [".pdf"] = ("application/pdf", h => Has(h, 0, "%PDF")),
            [".docx"] = ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", IsZip),
            [".xlsx"] = ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", IsZip),
            [".odt"] = ("application/vnd.oasis.opendocument.text", IsZip),
            [".txt"] = ("text/plain", IsText),
            [".csv"] = ("text/csv", IsText),
            [".gpx"] = ("application/gpx+xml", IsText),
            [".kml"] = ("application/vnd.google-earth.kml+xml", IsText),
            [".geojson"] = ("application/geo+json", IsText),
            [".json"] = ("application/json", IsText),
            [".mp3"] = ("audio/mpeg", h => Has(h, 0, "ID3") || (h.Length > 1 && h[0] == 0xFF && (h[1] & 0xE0) == 0xE0)),
            [".m4a"] = ("audio/mp4", IsIsoMedia),
            [".wav"] = ("audio/wav", h => Has(h, 0, "RIFF") && Has(h, 8, "WAVE")),
            [".mp4"] = ("video/mp4", IsIsoMedia),
            [".mov"] = ("video/quicktime", IsIsoMedia),
        };

    /// <summary>Types a browser can show safely on the page. Everything else is only offered as a download.</summary>
    private static readonly HashSet<string> Showable = ["image/jpeg", "image/png", "image/webp"];

    /// <summary>The accepted extensions, for the form.</summary>
    public static IReadOnlyCollection<string> Extensions => Known.Keys;

    /// <summary>Finds the type of a file.</summary>
    /// <param name="fileName">The name, for its extension.</param>
    /// <param name="head">The first bytes, at most <see cref="HeadBytes"/>.</param>
    /// <returns>The content type, or null when the file is not accepted.</returns>
    public static string? Recognize(string fileName, byte[] head) =>
        Known.TryGetValue(Path.GetExtension(fileName), out var type) && type.Fits(head) ? type.ContentType : null;

    /// <summary>Whether the file may be shown as a picture in the admin.</summary>
    /// <param name="contentType">The type.</param>
    /// <returns>True for ordinary pictures.</returns>
    public static bool CanShow(string contentType) => Showable.Contains(contentType);

    private static bool Starts(byte[] head, params byte[] signature) => head.AsSpan().StartsWith(signature);

    private static bool Has(byte[] head, int offset, string text) =>
        head.Length >= offset + text.Length && Encoding.ASCII.GetString(head, offset, text.Length) == text;

    private static bool IsIsoMedia(byte[] head) => Has(head, 4, "ftyp");

    private static bool IsTiff(byte[] head) => Starts(head, 0x49, 0x49, 0x2A, 0) || Starts(head, 0x4D, 0x4D, 0, 0x2A);

    private static bool IsZip(byte[] head) => Starts(head, 0x50, 0x4B, 3, 4);

    private static bool IsText(byte[] head) => head.Length > 0 && !head.Contains((byte)0) && !Starts(head, 0x4D, 0x5A);
}

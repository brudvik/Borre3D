namespace Borre3D.Domain.Contributions;

/// <summary>A file that belongs to a contribution. The content is on disk, under a name we chose ourselves.</summary>
public sealed class ContributionFile
{
    private ContributionFile()
    {
    }

    /// <summary>Time-ordered id; also the name on disk.</summary>
    public Guid Id { get; private set; }

    /// <summary>The contribution it belongs to.</summary>
    public Guid ContributionId { get; private set; }

    /// <summary>The name the sender's file had. For showing only, never used as a path.</summary>
    public string FileName { get; private set; } = "";

    /// <summary>The type, decided from the content.</summary>
    public string ContentType { get; private set; } = "";

    /// <summary>Size in bytes.</summary>
    public long Size { get; private set; }

    /// <summary>SHA-256 of the content, to notice the same picture sent twice.</summary>
    public string Sha256 { get; private set; } = "";

    /// <summary>Describes a stored file.</summary>
    /// <param name="id">The id it was stored under.</param>
    /// <param name="contributionId">The contribution.</param>
    /// <param name="fileName">The original name, already cleaned by <see cref="CleanName"/>.</param>
    /// <param name="contentType">The type found by <see cref="FileTypes"/>.</param>
    /// <param name="size">Size in bytes.</param>
    /// <param name="sha256">SHA-256 in hexadecimal.</param>
    /// <returns>The file.</returns>
    public static ContributionFile Create(
        Guid id, Guid contributionId, string fileName, string contentType, long size, string sha256) => new()
    {
        Id = id,
        ContributionId = contributionId,
        FileName = fileName,
        ContentType = contentType,
        Size = size,
        Sha256 = sha256,
    };

    /// <summary>Keeps the last part of a name, without control characters, and shortens it before the extension.</summary>
    /// <param name="name">The name from the browser.</param>
    /// <returns>A name that is safe to show and to offer as a download.</returns>
    public static string CleanName(string? name)
    {
        var last = (name ?? "").Split('/', '\\')[^1];
        // format characters can turn text around, so that "exe.jpg" is shown as something else
        var clean = new string(last.Where(c => !char.IsControl(c) && char.GetUnicodeCategory(c)
            != System.Globalization.UnicodeCategory.Format).ToArray()).Trim();
        if (clean.Length == 0) return "fil";
        if (clean.Length <= ContributionLimits.FileName) return clean;
        var extension = Path.GetExtension(clean);
        if (extension.Length > 10) extension = "";
        return clean[..(ContributionLimits.FileName - extension.Length)] + extension;
    }
}

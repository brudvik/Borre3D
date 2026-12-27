namespace Borre3D.Application.Abstractions;

/// <summary>What was written to disk.</summary>
/// <param name="Size">Size in bytes.</param>
/// <param name="Sha256">SHA-256 in lower case hexadecimal.</param>
public sealed record StoredContent(long Size, string Sha256);

/// <summary>Keeps file contents outside the database and outside the web folder.</summary>
public interface IFileStore
{
    /// <summary>Whether there is room for more, with a margin for the rest of the server.</summary>
    /// <param name="bytes">How much is coming.</param>
    /// <returns>False when the disk is nearly full.</returns>
    bool HasRoomFor(long bytes);

    /// <summary>Writes a file. A half-written file is removed if it fails.</summary>
    /// <param name="id">The id it is stored under.</param>
    /// <param name="content">The content.</param>
    /// <param name="maxBytes">Stops when there is more than this.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>Size and checksum, or null when the content was larger than allowed.</returns>
    Task<StoredContent?> SaveAsync(Guid id, Stream content, long maxBytes, CancellationToken cancellationToken);

    /// <summary>Opens a file for reading.</summary>
    /// <param name="id">The id.</param>
    /// <returns>The content, or null when it is gone.</returns>
    Stream? Open(Guid id);

    /// <summary>Deletes a file for good. Does nothing if it is gone.</summary>
    /// <param name="id">The id.</param>
    void Delete(Guid id);
}

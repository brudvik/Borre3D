using System.Security.Cryptography;
using Borre3D.Application.Abstractions;

namespace Borre3D.Infrastructure.Files;

/// <summary>
/// Keeps contents in the data folder, outside the web folder. A file is named by its id and has no extension, so nothing
/// a visitor sends can be run or served by accident, and no name from outside is ever part of a path.
/// </summary>
/// <param name="folder">The folder.</param>
public sealed class DiskFileStore(string folder) : IFileStore
{
    /// <summary>What must always be left on the disk (2 GB).</summary>
    private const long Margin = 2L * 1024 * 1024 * 1024;

    /// <inheritdoc />
    public bool HasRoomFor(long bytes)
    {
        Directory.CreateDirectory(folder);
        return new DriveInfo(Path.GetFullPath(folder)).AvailableFreeSpace - bytes > Margin;
    }

    /// <inheritdoc />
    public async Task<StoredContent?> SaveAsync(Guid id, Stream content, long maxBytes, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(content);
        var path = PathOf(id);
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var complete = false;
        try
        {
            using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            long size = 0;
            await using (var file = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true))
            {
                var buffer = new byte[81920];
                for (int read; (read = await content.ReadAsync(buffer, cancellationToken)) > 0;)
                {
                    size += read;
                    if (size > maxBytes) return null;
                    hash.AppendData(buffer, 0, read);
                    await file.WriteAsync(buffer.AsMemory(0, read), cancellationToken);
                }
            }

            complete = true;
            return new StoredContent(size, Convert.ToHexStringLower(hash.GetHashAndReset()));
        }
        finally
        {
            if (!complete) Delete(id);
        }
    }

    /// <inheritdoc />
    public Stream? Open(Guid id)
    {
        var path = PathOf(id);
        return File.Exists(path) ? new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read, 81920, useAsync: true) : null;
    }

    /// <inheritdoc />
    public void Delete(Guid id)
    {
        var path = PathOf(id);
        if (File.Exists(path)) File.Delete(path);
    }

    /// <summary>Spreads the files over folders. The last digits of the id are random; the first are the time.</summary>
    private string PathOf(Guid id)
    {
        var name = id.ToString("N");
        return Path.Combine(folder, name[^2..], name);
    }
}

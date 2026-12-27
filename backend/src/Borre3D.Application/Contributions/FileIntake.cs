using Borre3D.Application.Abstractions;
using Borre3D.Domain;
using Borre3D.Domain.Contributions;

namespace Borre3D.Application.Contributions;

/// <summary>A file on its way in, from the form or from the admin.</summary>
/// <param name="Name">The name from the browser.</param>
/// <param name="Length">The size the browser gave.</param>
/// <param name="Open">Opens the content.</param>
public sealed record IncomingFile(string? Name, long Length, Func<Stream> Open);

/// <summary>Checks and stores files. The same rules apply to visitors and to the administrator.</summary>
/// <param name="store">Where the contents go.</param>
public sealed class FileIntake(IFileStore store)
{
    /// <summary>Checks all the files, then stores them. If one fails, those already stored are removed again.</summary>
    /// <param name="contributionId">The contribution they belong to.</param>
    /// <param name="files">The files.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The stored files.</returns>
    /// <exception cref="DomainException">Too many, too large, not an accepted type, or no room.</exception>
    public async Task<IReadOnlyList<ContributionFile>> StoreAsync(
        Guid contributionId, IReadOnlyList<IncomingFile> files, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(files);
        if (files.Count > ContributionLimits.Files) throw new DomainException("file.too_many");
        var total = files.Sum(f => f.Length);
        if (files.Any(f => f.Length > ContributionLimits.FileBytes) || total > ContributionLimits.TotalBytes)
        {
            throw new DomainException("file.too_large");
        }

        if (!store.HasRoomFor(total)) throw new DomainException("file.no_room");

        var stored = new List<ContributionFile>();
        try
        {
            foreach (var file in files) stored.Add(await StoreOneAsync(contributionId, file, cancellationToken));
            return stored;
        }
        catch
        {
            Discard(stored);
            throw;
        }
    }

    /// <summary>Removes stored contents, for example when the database could not be saved.</summary>
    /// <param name="files">The files.</param>
    public void Discard(IEnumerable<ContributionFile> files)
    {
        ArgumentNullException.ThrowIfNull(files);
        foreach (var file in files) store.Delete(file.Id);
    }

    private async Task<ContributionFile> StoreOneAsync(Guid contributionId, IncomingFile file, CancellationToken ct)
    {
        var name = ContributionFile.CleanName(file.Name);
        await using var content = file.Open();
        var head = new byte[FileTypes.HeadBytes];
        var read = await content.ReadAtLeastAsync(head, head.Length, throwOnEndOfStream: false, ct);
        if (read == 0) throw new DomainException("file.empty");
        var type = FileTypes.Recognize(name, head[..read]) ?? throw new DomainException("file.type_refused");
        content.Position = 0;

        var id = Guid.CreateVersion7();
        var saved = await store.SaveAsync(id, content, ContributionLimits.FileBytes, ct)
            ?? throw new DomainException("file.too_large");
        return ContributionFile.Create(id, contributionId, name, type, saved.Size, saved.Sha256);
    }
}

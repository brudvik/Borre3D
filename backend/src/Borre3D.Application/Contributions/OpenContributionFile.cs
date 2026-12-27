using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Contributions;

/// <summary>A file with its content, ready to be sent.</summary>
/// <param name="Content">The content; the receiver closes it.</param>
/// <param name="FileName">The sender's name for it.</param>
/// <param name="ContentType">The type.</param>
public sealed record OpenedFile(Stream Content, string FileName, string ContentType);

/// <summary>Opens a file for the administrator.</summary>
/// <param name="FileId">The file.</param>
public sealed record OpenContributionFile(Guid FileId) : IQuery<OpenedFile>;

/// <summary>Finds the file in the database and opens it on disk.</summary>
internal sealed class OpenContributionFileHandler(IBorreDb db, IFileStore store) : IQueryHandler<OpenContributionFile, OpenedFile>
{
    /// <inheritdoc />
    public async Task<OpenedFile> Handle(OpenContributionFile query, CancellationToken cancellationToken)
    {
        var file = await db.ContributionFiles.AsNoTracking().SingleOrDefaultAsync(f => f.Id == query.FileId, cancellationToken);
        return file is not null && store.Open(file.Id) is { } content
            ? new OpenedFile(content, file.FileName, file.ContentType)
            : throw new NotFoundException("file.not_found");
    }
}

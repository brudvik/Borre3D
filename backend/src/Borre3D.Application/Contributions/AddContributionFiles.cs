using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain;
using Borre3D.Domain.Contributions;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Contributions;

/// <summary>The administrator drops more files on a contribution, for example pictures that came by e-mail.</summary>
/// <param name="Id">The contribution.</param>
/// <param name="Files">The files.</param>
public sealed record AddContributionFiles(Guid Id, IReadOnlyList<IncomingFile> Files) : ICommand<int>;

/// <summary>Stores the files. The same rules apply as in the form.</summary>
internal sealed class AddContributionFilesHandler(IBorreDb db, FileIntake intake) : ICommandHandler<AddContributionFiles, int>
{
    /// <inheritdoc />
    public async Task<int> Handle(AddContributionFiles command, CancellationToken cancellationToken)
    {
        if (command.Files.Count == 0) throw new DomainException("file.none");
        if (!await db.Contributions.AnyAsync(c => c.Id == command.Id, cancellationToken))
        {
            throw new NotFoundException("contribution.not_found");
        }

        var files = await intake.StoreAsync(command.Id, command.Files, cancellationToken);
        try
        {
            db.ContributionFiles.AddRange(files);
            await db.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            intake.Discard(files);
            throw;
        }

        return files.Count;
    }
}

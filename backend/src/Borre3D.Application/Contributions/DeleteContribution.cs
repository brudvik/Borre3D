using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Contributions;

/// <summary>Deletes a contribution with its files for good, for example when the sender asks for it.</summary>
/// <param name="Id">The contribution.</param>
public sealed record DeleteContribution(Guid Id) : ICommand<Guid>;

/// <summary>Deletes the rows first, so a file that cannot be deleted never leaves a row that points at nothing.</summary>
internal sealed class DeleteContributionHandler(IBorreDb db, FileIntake intake) : ICommandHandler<DeleteContribution, Guid>
{
    /// <inheritdoc />
    public async Task<Guid> Handle(DeleteContribution command, CancellationToken cancellationToken)
    {
        var contribution = await db.Contributions.Include(c => c.Files)
            .SingleOrDefaultAsync(c => c.Id == command.Id, cancellationToken)
            ?? throw new NotFoundException("contribution.not_found");
        var files = contribution.Files.ToList();
        db.Contributions.Remove(contribution);
        await db.SaveChangesAsync(cancellationToken);
        intake.Discard(files);
        return command.Id;
    }
}

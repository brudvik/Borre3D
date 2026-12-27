using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain.Contributions;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Contributions;

/// <summary>The administrator changes status, house or note.</summary>
/// <param name="Id">The contribution.</param>
/// <param name="Status">The new status.</param>
/// <param name="HouseId">The house it is about.</param>
/// <param name="Note">The note.</param>
public sealed record ReviewContribution(Guid Id, ContributionStatus Status, string? HouseId, string? Note) : ICommand<Guid>;

/// <summary>Saves the review.</summary>
internal sealed class ReviewContributionHandler(IBorreDb db, TimeProvider time) : ICommandHandler<ReviewContribution, Guid>
{
    /// <inheritdoc />
    public async Task<Guid> Handle(ReviewContribution command, CancellationToken cancellationToken)
    {
        var contribution = await db.Contributions.SingleOrDefaultAsync(c => c.Id == command.Id, cancellationToken)
            ?? throw new NotFoundException("contribution.not_found");
        contribution.Review(command.Status, command.HouseId, command.Note, time.GetUtcNow().UtcDateTime);
        await db.SaveChangesAsync(cancellationToken);
        return contribution.Id;
    }
}

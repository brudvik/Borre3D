using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain.Contributions;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Contributions;

/// <summary>A file, as the admin shows it.</summary>
/// <param name="Id">The id.</param>
/// <param name="FileName">The sender's name for it.</param>
/// <param name="ContentType">The type.</param>
/// <param name="Size">Size in bytes.</param>
/// <param name="CanShow">Whether it can be shown as a picture on the page.</param>
/// <param name="SentBefore">Whether exactly the same file also belongs to another contribution.</param>
public sealed record FileView(Guid Id, string FileName, string ContentType, long Size, bool CanShow, bool SentBefore);

/// <summary>A whole contribution, as the admin shows it.</summary>
/// <param name="Id">The id.</param>
/// <param name="Kind">What was sent in.</param>
/// <param name="Status">How far it has come.</param>
/// <param name="HouseId">The house.</param>
/// <param name="Place">The place, in the sender's words.</param>
/// <param name="Message">The message.</param>
/// <param name="Name">The sender.</param>
/// <param name="Contact">How to reach the sender.</param>
/// <param name="Credit">Who must be credited.</param>
/// <param name="Note">The administrator's note.</param>
/// <param name="SentAtUtc">When it was sent.</param>
/// <param name="ChangedAtUtc">When the administrator last changed it.</param>
/// <param name="Files">The files.</param>
public sealed record ContributionView(Guid Id, ContributionKind Kind, ContributionStatus Status, string? HouseId,
    string? Place, string Message, string? Name, string? Contact, string? Credit, string? Note, DateTime SentAtUtc,
    DateTime? ChangedAtUtc, IReadOnlyList<FileView> Files);

/// <summary>Reads one contribution.</summary>
/// <param name="Id">The id.</param>
public sealed record GetContribution(Guid Id) : IQuery<ContributionView>;

/// <summary>Reads the contribution and notices files that have been sent before.</summary>
internal sealed class GetContributionHandler(IBorreDb db) : IQueryHandler<GetContribution, ContributionView>
{
    /// <inheritdoc />
    public async Task<ContributionView> Handle(GetContribution query, CancellationToken cancellationToken)
    {
        var c = await db.Contributions.AsNoTracking().Include(x => x.Files)
            .SingleOrDefaultAsync(x => x.Id == query.Id, cancellationToken)
            ?? throw new NotFoundException("contribution.not_found");
        var sums = c.Files.Select(f => f.Sha256).ToList();
        var others = await db.ContributionFiles.AsNoTracking()
            .Where(f => f.ContributionId != c.Id && sums.Contains(f.Sha256))
            .Select(f => f.Sha256).ToListAsync(cancellationToken);
        var files = c.Files.OrderBy(f => f.Id)
            .Select(f => new FileView(f.Id, f.FileName, f.ContentType, f.Size, FileTypes.CanShow(f.ContentType),
                others.Contains(f.Sha256)))
            .ToList();
        return new ContributionView(c.Id, c.Kind, c.Status, c.HouseId, c.Place, c.Message, c.Name, c.Contact, c.Credit,
            c.Note, c.SentAtUtc, c.ChangedAtUtc, files);
    }
}

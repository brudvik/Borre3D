using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain.Contributions;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Contributions;

/// <summary>One line in the inbox.</summary>
/// <param name="Id">The id.</param>
/// <param name="Kind">What was sent in.</param>
/// <param name="Status">How far it has come.</param>
/// <param name="HouseId">The house.</param>
/// <param name="Place">The place, in the sender's words.</param>
/// <param name="Excerpt">The start of the message.</param>
/// <param name="Name">The sender.</param>
/// <param name="SentAtUtc">When it was sent.</param>
/// <param name="FileCount">Number of files.</param>
public sealed record ContributionLine(Guid Id, ContributionKind Kind, ContributionStatus Status, string? HouseId,
    string? Place, string Excerpt, string? Name, DateTime SentAtUtc, int FileCount);

/// <summary>A page of the inbox.</summary>
/// <param name="Items">The lines, newest first.</param>
/// <param name="Total">How many match.</param>
/// <param name="Counts">Number of contributions with each status, whatever the filter is.</param>
public sealed record ContributionPage(
    IReadOnlyList<ContributionLine> Items, int Total, IReadOnlyDictionary<ContributionStatus, int> Counts);

/// <summary>Lists what has been sent in.</summary>
/// <param name="Status">Only this status, or null for all.</param>
/// <param name="Search">Text to look for in message, place, name and house number.</param>
/// <param name="Page">Page number, from 1.</param>
public sealed record ListContributions(ContributionStatus? Status, string? Search, int Page) : IQuery<ContributionPage>
{
    /// <summary>Lines on one page.</summary>
    public const int PageSize = 25;
}

/// <summary>Reads the inbox. Written with plain joins and counts, because MySQL 5.7 has no window functions.</summary>
internal sealed class ListContributionsHandler(IBorreDb db) : IQueryHandler<ListContributions, ContributionPage>
{
    private const int ExcerptLength = 180;

    /// <inheritdoc />
    public async Task<ContributionPage> Handle(ListContributions query, CancellationToken cancellationToken)
    {
        var counts = await db.Contributions.AsNoTracking().GroupBy(c => c.Status)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(g => g.Key, g => g.Count, cancellationToken);

        var matching = db.Contributions.AsNoTracking();
        if (query.Status is { } status) matching = matching.Where(c => c.Status == status);
        if (query.Search?.Trim() is { Length: > 0 } text)
        {
            matching = matching.Where(c => c.Message.Contains(text) || c.Place!.Contains(text)
                || c.Name!.Contains(text) || c.HouseId!.Contains(text));
        }

        var total = await matching.CountAsync(cancellationToken);
        var page = Math.Clamp(query.Page, 1, 100_000);
        var items = await matching
            .OrderByDescending(c => c.SentAtUtc).ThenByDescending(c => c.Id)
            .Skip((page - 1) * ListContributions.PageSize).Take(ListContributions.PageSize)
            .Select(c => new ContributionLine(c.Id, c.Kind, c.Status, c.HouseId, c.Place,
                c.Message.Substring(0, ExcerptLength), c.Name, c.SentAtUtc,
                db.ContributionFiles.Count(f => f.ContributionId == c.Id)))
            .ToListAsync(cancellationToken);
        return new ContributionPage(items, total, counts);
    }
}

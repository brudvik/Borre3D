using Borre3D.Domain.Contributions;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Application.Abstractions;

/// <summary>The part of the database the handlers use.</summary>
public interface IBorreDb
{
    /// <summary>What visitors have sent in.</summary>
    DbSet<Contribution> Contributions { get; }

    /// <summary>The files that came with it.</summary>
    DbSet<ContributionFile> ContributionFiles { get; }

    /// <summary>Saves the changes in one transaction.</summary>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The number of changed rows.</returns>
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

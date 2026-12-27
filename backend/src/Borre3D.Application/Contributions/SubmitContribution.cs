using Borre3D.Application.Abstractions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain.Contributions;

namespace Borre3D.Application.Contributions;

/// <summary>A visitor sends in something from the form in the model.</summary>
/// <param name="Details">What was filled in.</param>
/// <param name="Files">The files.</param>
public sealed record SubmitContribution(ContributionDetails Details, IReadOnlyList<IncomingFile> Files) : ICommand<Guid>;

/// <summary>Stores the files, then the contribution.</summary>
internal sealed class SubmitContributionHandler(IBorreDb db, FileIntake intake, TimeProvider time)
    : ICommandHandler<SubmitContribution, Guid>
{
    /// <inheritdoc />
    public async Task<Guid> Handle(SubmitContribution command, CancellationToken cancellationToken)
    {
        // the text is checked first, so that nothing is written to disk for a form that is refused
        var contribution = Contribution.Create(command.Details, command.Files.Count > 0, time.GetUtcNow().UtcDateTime);
        var files = await intake.StoreAsync(contribution.Id, command.Files, cancellationToken);
        try
        {
            foreach (var file in files) contribution.Add(file);
            db.Contributions.Add(contribution);
            await db.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            intake.Discard(files);
            throw;
        }

        return contribution.Id;
    }
}

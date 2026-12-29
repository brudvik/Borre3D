using System.Text.RegularExpressions;

namespace Borre3D.Domain.Contributions;

/// <summary>One sending from a visitor: a message, files, or both.</summary>
public sealed partial class Contribution
{
    private readonly List<ContributionFile> _files = [];

    private Contribution()
    {
    }

    /// <summary>Time-ordered id (UUID version 7).</summary>
    public Guid Id { get; private set; }

    /// <summary>What was sent in.</summary>
    public ContributionKind Kind { get; private set; }

    /// <summary>The house it is about, such as <c>BORRE-009</c> or <c>AASGAARDSTRAND-001</c>. The numbers are permanent.</summary>
    public string? HouseId { get; private set; }

    /// <summary>Free text about the place.</summary>
    public string? Place { get; private set; }

    /// <summary>The message; empty when only files were sent.</summary>
    public string Message { get; private set; } = "";

    /// <summary>The sender's name.</summary>
    public string? Name { get; private set; }

    /// <summary>How to reach the sender with questions.</summary>
    public string? Contact { get; private set; }

    /// <summary>Who must be credited.</summary>
    public string? Credit { get; private set; }

    /// <summary>When it was sent, in UTC.</summary>
    public DateTime SentAtUtc { get; private set; }

    /// <summary>How far the administrator has come.</summary>
    public ContributionStatus Status { get; private set; }

    /// <summary>The administrator's own note.</summary>
    public string? Note { get; private set; }

    /// <summary>When the administrator last changed it, in UTC.</summary>
    public DateTime? ChangedAtUtc { get; private set; }

    /// <summary>The files.</summary>
    public IReadOnlyList<ContributionFile> Files => _files;

    /// <summary>Makes a contribution from the form.</summary>
    /// <param name="details">What the visitor filled in.</param>
    /// <param name="hasFiles">Whether files come with it; a message is then not needed.</param>
    /// <param name="nowUtc">The time.</param>
    /// <returns>The new contribution.</returns>
    /// <exception cref="DomainException">Something is missing, too long or not allowed.</exception>
    public static Contribution Create(ContributionDetails details, bool hasFiles, DateTime nowUtc)
    {
        ArgumentNullException.ThrowIfNull(details);
        if (!details.MayUse) throw new DomainException("contribution.permission_needed");
        if (!Enum.IsDefined(details.Kind)) throw new DomainException("contribution.kind_invalid");
        var message = details.Message?.Trim() ?? "";
        if (message.Length == 0 && !hasFiles) throw new DomainException("contribution.empty");
        if (message.Length > ContributionLimits.Message) throw new DomainException("contribution.too_long");
        return new Contribution
        {
            Id = Guid.CreateVersion7(),
            Kind = details.Kind,
            HouseId = CheckHouse(details.HouseId),
            Place = Short(details.Place),
            Message = message,
            Name = Short(details.Name),
            Contact = Short(details.Contact),
            Credit = Short(details.Credit),
            SentAtUtc = nowUtc,
        };
    }

    /// <summary>Adds a stored file.</summary>
    /// <param name="file">The file.</param>
    public void Add(ContributionFile file) => _files.Add(file);

    /// <summary>Changes what the administrator decides.</summary>
    /// <param name="status">The new status.</param>
    /// <param name="houseId">The house it is about, corrected if needed.</param>
    /// <param name="note">The administrator's note.</param>
    /// <param name="nowUtc">The time.</param>
    /// <exception cref="DomainException">A value is not allowed.</exception>
    public void Review(ContributionStatus status, string? houseId, string? note, DateTime nowUtc)
    {
        if (!Enum.IsDefined(status)) throw new DomainException("contribution.status_invalid");
        if (note?.Length > ContributionLimits.Message) throw new DomainException("contribution.too_long");
        HouseId = CheckHouse(houseId);
        Status = status;
        Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
        ChangedAtUtc = nowUtc;
    }

    [GeneratedRegex(@"^(BORRE|AASGAARDSTRAND|HORTEN|MOSS)-\d{3}\z")]
    private static partial Regex HouseNumber();

    private static string? CheckHouse(string? houseId)
    {
        if (string.IsNullOrWhiteSpace(houseId)) return null;
        var id = houseId.Trim().ToUpperInvariant();
        return HouseNumber().IsMatch(id) ? id : throw new DomainException("contribution.house_invalid");
    }

    private static string? Short(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;
        var trimmed = text.Trim();
        return trimmed.Length <= ContributionLimits.ShortText ? trimmed : throw new DomainException("contribution.too_long");
    }
}

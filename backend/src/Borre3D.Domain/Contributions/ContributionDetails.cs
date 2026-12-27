namespace Borre3D.Domain.Contributions;

/// <summary>What the visitor fills in.</summary>
/// <param name="Kind">What is sent in.</param>
/// <param name="HouseId">The house it is about, such as <c>BORRE-009</c>, or null.</param>
/// <param name="Place">Free text about the place, when it is not a numbered house.</param>
/// <param name="Message">The message.</param>
/// <param name="Name">The sender's name.</param>
/// <param name="Contact">E-mail address or telephone number, for questions only.</param>
/// <param name="Credit">Who took or owns the pictures.</param>
/// <param name="MayUse">The sender may share this, and allows it to be used in the model.</param>
public sealed record ContributionDetails(
    ContributionKind Kind,
    string? HouseId,
    string? Place,
    string? Message,
    string? Name,
    string? Contact,
    string? Credit,
    bool MayUse);

namespace Borre3D.Domain.Contributions;

/// <summary>How far the administrator has come with a contribution.</summary>
public enum ContributionStatus
{
    /// <summary>Nobody has looked at it yet.</summary>
    New,

    /// <summary>It is being checked.</summary>
    Reviewing,

    /// <summary>It has been used in the model or the register.</summary>
    Used,

    /// <summary>It is not going to be used.</summary>
    Declined,
}

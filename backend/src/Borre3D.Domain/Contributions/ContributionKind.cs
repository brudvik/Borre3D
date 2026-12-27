namespace Borre3D.Domain.Contributions;

/// <summary>What a visitor sends in.</summary>
public enum ContributionKind
{
    /// <summary>Facts about a house or a place.</summary>
    Information,

    /// <summary>Something in the model is wrong.</summary>
    Correction,

    /// <summary>Photos, drawings or other files.</summary>
    Picture,

    /// <summary>A memory or a story.</summary>
    Memory,
}

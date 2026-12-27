namespace Borre3D.Domain;

/// <summary>A broken rule. The API answers 400 with <see cref="Code"/>, which the pages turn into Norwegian text.</summary>
/// <param name="code">A key such as <c>contribution.empty</c>, never text for the visitor.</param>
public sealed class DomainException(string code) : Exception(code)
{
    /// <summary>The key of the broken rule.</summary>
    public string Code { get; } = code;
}

namespace Borre3D.Application;

/// <summary>What was asked for does not exist. The API answers 404.</summary>
/// <param name="code">A key such as <c>contribution.not_found</c>.</param>
public sealed class NotFoundException(string code) : Exception(code)
{
    /// <summary>The key.</summary>
    public string Code { get; } = code;
}

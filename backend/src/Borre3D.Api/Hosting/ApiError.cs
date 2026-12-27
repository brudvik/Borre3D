namespace Borre3D.Api.Hosting;

/// <summary>The body of every error. The pages turn the code into Norwegian text.</summary>
/// <param name="Code">A key such as <c>file.too_large</c>.</param>
/// <param name="Version">The MySQL version that was found, when that is what is wrong.</param>
public sealed record ApiError(string Code, string? Version = null)
{
    /// <summary>An answer with a status and a key.</summary>
    /// <param name="status">The HTTP status.</param>
    /// <param name="code">The key.</param>
    /// <returns>The result.</returns>
    public static IResult Status(int status, string code) => Results.Json(new ApiError(code), statusCode: status);

    /// <summary>A 400 answer with a key.</summary>
    /// <param name="code">The key.</param>
    /// <returns>The result.</returns>
    public static IResult BadRequest(string code) => Status(StatusCodes.Status400BadRequest, code);
}

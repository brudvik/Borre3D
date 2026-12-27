using Borre3D.Application.Contributions;
using Borre3D.Domain.Contributions;
using Microsoft.AspNetCore.Mvc;

namespace Borre3D.Api.Contributions;

/// <summary>Helps the endpoints that take files.</summary>
internal static class UploadedFiles
{
    /// <summary>Room for the text fields and the multipart headers, in addition to the files.</summary>
    public const long RequestBytes = ContributionLimits.TotalBytes + (8 * 1024 * 1024);

    /// <summary>Lets an endpoint take large requests. The ordinary limit is 30 MB.</summary>
    /// <param name="endpoint">The endpoint.</param>
    /// <returns>The same endpoint.</returns>
    public static RouteHandlerBuilder TakesFiles(this RouteHandlerBuilder endpoint) => endpoint
        // cross-site requests are stopped by the session cookie and the admin header, or need no protection
        .DisableAntiforgery()
        .WithMetadata(new RequestSizeLimitAttribute(RequestBytes));

    /// <summary>The files of a form.</summary>
    /// <param name="form">The form.</param>
    /// <returns>The files, not yet checked.</returns>
    public static IReadOnlyList<IncomingFile> From(IFormCollection form) =>
        form.Files.Select(f => new IncomingFile(f.FileName, f.Length, f.OpenReadStream)).ToList();
}

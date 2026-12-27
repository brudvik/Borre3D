using Borre3D.Api.Auth;
using Borre3D.Api.Hosting;
using Borre3D.Application.Contributions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain.Contributions;

namespace Borre3D.Api.Contributions;

/// <summary>What the administrator can change on a contribution.</summary>
/// <param name="Status">The status.</param>
/// <param name="HouseId">The house.</param>
/// <param name="Note">The note.</param>
public sealed record ReviewRequest(ContributionStatus Status, string? HouseId, string? Note);

/// <summary>The inbox. Every endpoint sends one command or query; the rules are in the application layer.</summary>
public static class AdminEndpoints
{
    /// <summary>Maps <c>/api/admin/contributions</c> and <c>/api/admin/files</c>.</summary>
    /// <param name="app">The route builder.</param>
    public static void MapAdminEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapAdminGroup("/api/admin/contributions");
        group.MapGet("/", List);
        group.MapGet("/{id:guid}", (Guid id, IDispatcher dispatcher, CancellationToken ct) =>
            dispatcher.Query(new GetContribution(id), ct));
        group.MapPut("/{id:guid}", async (Guid id, ReviewRequest review, IDispatcher dispatcher, CancellationToken ct) =>
        {
            await dispatcher.Send(new ReviewContribution(id, review.Status, review.HouseId, review.Note), ct);
            return Results.NoContent();
        });
        group.MapDelete("/{id:guid}", async (Guid id, IDispatcher dispatcher, CancellationToken ct) =>
        {
            await dispatcher.Send(new DeleteContribution(id), ct);
            return Results.NoContent();
        });
        group.MapPost("/{id:guid}/files", AddFiles).TakesFiles();
        app.MapAdminGroup("/api/admin/files").MapGet("/{id:guid}", SendFile);
    }

    /// <summary>The status is read here, because enums in an address are otherwise case-sensitive.</summary>
    private static async Task<IResult> List(string? status, string? search, int? page, IDispatcher dispatcher, CancellationToken ct)
    {
        ContributionStatus? wanted = null;
        if (!string.IsNullOrEmpty(status))
        {
            if (!Enum.TryParse<ContributionStatus>(status, ignoreCase: true, out var parsed))
            {
                return ApiError.BadRequest("contribution.status_invalid");
            }

            wanted = parsed;
        }

        return Results.Ok(await dispatcher.Query(new ListContributions(wanted, search, page ?? 1), ct));
    }

    private static async Task<IResult> AddFiles(Guid id, HttpContext http, IDispatcher dispatcher)
    {
        if (!http.Request.HasFormContentType) return ApiError.BadRequest("request.invalid");
        var form = await http.Request.ReadFormAsync(http.RequestAborted);
        await dispatcher.Send(new AddContributionFiles(id, UploadedFiles.From(form)), http.RequestAborted);
        return Results.NoContent();
    }

    /// <summary>
    /// Sends a file from a visitor. Only ordinary pictures are shown in the browser; everything else is downloaded, and
    /// nothing in the file can run on this site.
    /// </summary>
    private static async Task<IResult> SendFile(Guid id, bool? show, HttpContext http, IDispatcher dispatcher)
    {
        var file = await dispatcher.Query(new OpenContributionFile(id), http.RequestAborted);
        http.Response.Headers.ContentSecurityPolicy = "default-src 'none'; sandbox";
        var shown = show == true && FileTypes.CanShow(file.ContentType);
        return Results.File(file.Content, file.ContentType, shown ? null : file.FileName, enableRangeProcessing: true);
    }
}

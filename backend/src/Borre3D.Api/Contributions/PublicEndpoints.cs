using Borre3D.Api.Hosting;
using Borre3D.Api.Setup;
using Borre3D.Application.Contributions;
using Borre3D.Application.Cqrs;
using Borre3D.Domain.Contributions;

namespace Borre3D.Api.Contributions;

/// <summary>What the form in the model uses. Open to everybody; nothing that was sent in can be read here.</summary>
public static class PublicEndpoints
{
    /// <summary>Maps <c>/api/contributions</c>.</summary>
    /// <param name="app">The route builder.</param>
    public static void MapPublicEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/contributions");
        group.MapGet("/options", Options);
        group.MapPost("/", Submit).TakesFiles().RequireRateLimiting(RateLimits.Submit);
    }

    /// <summary>The limits, or 404 while the site is not ready to receive anything. The model then hides the form.</summary>
    private static async Task<IResult> Options(HttpContext http, SetupGuard guard) =>
        await guard.StepAsync(http.RequestAborted) is not null
            ? ApiError.Status(StatusCodes.Status404NotFound, "setup.open")
            : Results.Ok(new
            {
                maxFiles = ContributionLimits.Files,
                maxFileBytes = ContributionLimits.FileBytes,
                maxTotalBytes = ContributionLimits.TotalBytes,
                extensions = FileTypes.Extensions,
            });

    private static async Task<IResult> Submit(HttpContext http, SetupGuard guard, IDispatcher dispatcher)
    {
        // nobody could read it yet
        if (await guard.StepAsync(http.RequestAborted) is not null)
        {
            return ApiError.Status(StatusCodes.Status404NotFound, "setup.open");
        }

        if (!http.Request.HasFormContentType) return ApiError.BadRequest("request.invalid");
        var form = await http.Request.ReadFormAsync(http.RequestAborted);
        // people never see this field; programs that fill in everything do. They are told that all went well.
        if (!string.IsNullOrEmpty(form["website"])) return Results.StatusCode(StatusCodes.Status201Created);

        if (!Enum.TryParse<ContributionKind>(form["kind"], ignoreCase: true, out var kind))
        {
            return ApiError.BadRequest("contribution.kind_invalid");
        }

        var details = new ContributionDetails(kind, form["houseId"], form["place"], form["message"], form["name"],
            form["contact"], form["credit"], form["mayUse"] == "true");
        await dispatcher.Send(new SubmitContribution(details, UploadedFiles.From(form)), http.RequestAborted);
        return Results.StatusCode(StatusCodes.Status201Created);
    }
}

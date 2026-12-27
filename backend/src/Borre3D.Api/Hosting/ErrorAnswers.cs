using Borre3D.Application;
using Borre3D.Domain;
using Borre3D.Infrastructure.Persistence;
using MySqlConnector;

namespace Borre3D.Api.Hosting;

/// <summary>Turns known exceptions into <see cref="ApiError"/>. Unknown ones are logged and give 500.</summary>
public static class ErrorAnswers
{
    /// <summary>Adds the middleware. It must come before authentication, which reads the database.</summary>
    /// <param name="app">The application.</param>
    /// <returns>The same application.</returns>
    public static IApplicationBuilder UseErrorAnswers(this IApplicationBuilder app) => app.Use(async (http, next) =>
    {
        try
        {
            await next(http);
        }
        catch (Exception e) when (!http.Response.HasStarted && Answer(e) is { } answer)
        {
            if (answer.Status >= 500)
            {
                http.RequestServices.GetRequiredService<ILogger<ApiError>>().LogWarning("Database problem: {Code}", answer.Code);
            }

            http.Response.StatusCode = answer.Status;
            await http.Response.WriteAsJsonAsync(new ApiError(answer.Code));
        }
    });

    /// <summary>The database problem behind an exception, if there is one.</summary>
    /// <param name="error">The exception.</param>
    /// <returns>A key under <c>database.</c>, or null.</returns>
    public static string? DatabaseProblem(Exception? error)
    {
        for (; error is not null; error = error.InnerException)
        {
            if (error is DatabaseNotConfiguredException) return "database.not_configured";
            if (error is MySqlException mysql && DatabaseProbe.ErrorCode(mysql) is var code && code != "database.failed") return code;
        }

        return null;
    }

    private static (int Status, string Code)? Answer(Exception error) => error switch
    {
        DomainException e => (StatusCodes.Status400BadRequest, e.Code),
        NotFoundException e => (StatusCodes.Status404NotFound, e.Code),
        BadHttpRequestException { StatusCode: StatusCodes.Status413PayloadTooLarge } => (413, "file.too_large"),
        BadHttpRequestException e => (e.StatusCode, "request.invalid"),
        // the visitor gets one key; which problem it is, is written to the log and shown in setup
        _ => DatabaseProblem(error) is { } code
            ? (503, code == "database.not_configured" ? code : "database.unavailable")
            : null,
    };
}

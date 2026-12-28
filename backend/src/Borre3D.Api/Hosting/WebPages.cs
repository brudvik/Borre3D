namespace Borre3D.Api.Hosting;

/// <summary>Serves the model at <c>/</c> and the admin at <c>/admin</c>, when they are in <c>wwwroot</c>.</summary>
public static class WebPages
{
    /// <summary>Serves the files. Comes before authentication, so the model works even when the database is down.</summary>
    /// <param name="app">The application.</param>
    public static void UseWebPages(this WebApplication app)
    {
        ArgumentNullException.ThrowIfNull(app);
        app.UseDefaultFiles();
        app.UseStaticFiles(new StaticFileOptions
        {
            // pages must be fetched again after an update; the other files have a checksum in their name
            OnPrepareResponse = c => c.Context.Response.Headers.CacheControl =
                c.File.Name.EndsWith(".html", StringComparison.OrdinalIgnoreCase)
                    ? "no-cache"
                    : HasChecksum(c.Context.Request.Path) ? "public, max-age=31536000, immutable" : "public, max-age=3600",
        });
    }

    private static bool HasChecksum(PathString path) => path.StartsWithSegments("/admin") || path.StartsWithSegments("/assets");

    /// <summary>Lets the admin handle its own addresses, such as <c>/admin/setup</c>.</summary>
    /// <param name="app">The application.</param>
    public static void MapWebPages(this WebApplication app)
    {
        ArgumentNullException.ThrowIfNull(app);
        app.MapFallback("/api/{**rest}", () => ApiError.Status(StatusCodes.Status404NotFound, "request.not_found"));
        if (app.Environment.WebRootFileProvider.GetFileInfo("admin/index.html").Exists)
        {
            app.MapFallbackToFile("/admin/{**path:nonfile}", "admin/index.html");
        }
    }
}

namespace Borre3D.Api.Hosting;

/// <summary>
/// Security headers on every answer. The admin and the API can never be shown inside another site. The model itself can,
/// so that for example the local history society may embed it.
/// </summary>
public static class SecurityHeaders
{
    /// <summary>Adds the middleware. It comes first, so that errors get the headers too.</summary>
    /// <param name="app">The application.</param>
    /// <returns>The same application.</returns>
    public static WebApplication UseSecurityHeaders(this WebApplication app)
    {
        ArgumentNullException.ThrowIfNull(app);
        app.Use((http, next) =>
        {
            var headers = http.Response.Headers;
            var closed = http.Request.Path.StartsWithSegments("/admin") || http.Request.Path.StartsWithSegments("/api");
            headers.XContentTypeOptions = "nosniff";
            headers["Referrer-Policy"] = "no-referrer";
            headers.ContentSecurityPolicy = "base-uri 'self'; object-src 'none'; form-action 'self'"
                + (closed ? "; frame-ancestors 'none'" : "");
            if (closed) headers.XFrameOptions = "DENY";
            if (http.Request.Path.StartsWithSegments("/api")) headers.CacheControl = "no-store";
            if (http.Request.IsHttps && !app.Environment.IsDevelopment())
            {
                headers.StrictTransportSecurity = "max-age=31536000";
            }

            return next(http);
        });
        return app;
    }
}

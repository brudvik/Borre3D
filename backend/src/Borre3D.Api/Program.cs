using System.Text.Json;
using System.Text.Json.Serialization;
using Borre3D.Api;
using Borre3D.Api.Auth;
using Borre3D.Api.Contributions;
using Borre3D.Api.Hosting;
using Borre3D.Api.Setup;
using Borre3D.Application;
using Borre3D.Infrastructure;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.ResponseCompression;

// Borre3D: serves the model, takes what visitors send in, and has an admin for reading it.
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddAdminAuth();
builder.Services.AddRateLimits();
builder.Services.AddReverseProxy(builder.Configuration);
// The scene is a large script. Only pages, scripts and styles are compressed; they hold nothing secret.
builder.Services.AddResponseCompression(o =>
{
    o.EnableForHttps = true;
    o.MimeTypes = ["text/html", "text/css", "text/javascript"];
    o.Providers.Add<BrotliCompressionProvider>();
    o.Providers.Add<GzipCompressionProvider>();
});
builder.Services.AddSingleton<SetupCodeFile>();
builder.Services.AddScoped<SetupGuard>();
builder.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = UploadedFiles.RequestBytes);
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase)));

var app = builder.Build();
if (args.Contains(ResetAdmin.Command)) return await ResetAdmin.RunAsync(app.Services);
await StartupTasks.RunAsync(app);

app.UseForwardedHeaders();
app.UseSecurityHeaders();
app.UseResponseCompression();
app.UseWebPages();
app.UseErrorAnswers();
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapSetupEndpoints();
app.MapSessionEndpoints();
app.MapPasskeyEndpoints();
app.MapPublicEndpoints();
app.MapAdminEndpoints();
app.MapWebPages();

await app.RunAsync();
return 0;

/// <summary>The entry point; public so that the tests can start the site.</summary>
public partial class Program;

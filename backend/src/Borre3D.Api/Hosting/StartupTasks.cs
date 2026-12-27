using Borre3D.Api.Setup;
using Borre3D.Infrastructure.Persistence;
using Borre3D.Infrastructure.Setup;
using MySqlConnector;

namespace Borre3D.Api.Hosting;

/// <summary>Work done once, before the first request.</summary>
public static class StartupTasks
{
    /// <summary>
    /// Brings the tables up to date after an upgrade, and announces setup while there is no administrator. If the
    /// database does not answer, the site starts anyway: the model works, and the form is hidden.
    /// </summary>
    /// <param name="app">The application.</param>
    public static async Task RunAsync(WebApplication app)
    {
        ArgumentNullException.ThrowIfNull(app);
        var connection = app.Services.GetRequiredService<DatabaseConnection>();
        var codeFile = app.Services.GetRequiredService<SetupCodeFile>();
        try
        {
            if (connection.Current is { } current)
            {
                var version = await MySqlSupport.VersionAsync(current, CancellationToken.None);
                if (!MySqlSupport.IsSupported(version)) throw new InvalidOperationException($"MySQL {version} is not supported.");
                await DatabaseProbe.MigrateAsync(current, CancellationToken.None);
                await using var scope = app.Services.CreateAsyncScope();
                if (await scope.ServiceProvider.GetRequiredService<AdminStore>().StampAsync(CancellationToken.None) is not null)
                {
                    codeFile.Delete();
                    return;
                }
            }
            else if (connection.HasSettings)
            {
                app.Logger.LogError("The database settings could not be read. Delete database.json in the data folder to set up again.");
                return;
            }
        }
        catch (MySqlException e)
        {
            app.Logger.LogError(e, "The database is not available. The model works, but nothing can be sent in.");
            return;
        }

        codeFile.Write(app.Services.GetRequiredService<SetupState>().Code);
        app.Logger.LogWarning("Open /admin/setup to finish the installation. From another network, or after an hour, the page "
            + "asks for the code in {CodeFile}.", codeFile.FullPath);
    }
}

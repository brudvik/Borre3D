using Microsoft.EntityFrameworkCore;
using MySqlConnector;

namespace Borre3D.Infrastructure.Persistence;

/// <summary>The result of trying a database.</summary>
/// <param name="Version">The server version, when the connection worked.</param>
/// <param name="ErrorCode">A key such as <c>database.access_denied</c>, when something is wrong.</param>
public sealed record DatabaseProbeResult(string? Version, string? ErrorCode)
{
    /// <summary>Whether the database can be used.</summary>
    public bool Ok => ErrorCode is null;
}

/// <summary>Tries the settings from first-run setup, and gets the database ready.</summary>
public static class DatabaseProbe
{
    /// <summary>Connects and checks the server version.</summary>
    /// <param name="settings">The settings to try.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The version, or what is wrong.</returns>
    public static async Task<DatabaseProbeResult> TestAsync(DatabaseSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(settings);
        try
        {
            return Check(await MySqlSupport.VersionAsync(settings.ToConnectionString(), cancellationToken));
        }
        catch (MySqlException e)
        {
            return new DatabaseProbeResult(null, ErrorCode(e));
        }
    }

    /// <summary>
    /// Creates the database if it is missing (only with an administrator account), and makes the tables. The
    /// program's own account then only needs to read and write rows.
    /// </summary>
    /// <param name="owner">The account that makes the tables.</param>
    /// <param name="createDatabase">Whether to create the database.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The version, or what went wrong.</returns>
    public static async Task<DatabaseProbeResult> PrepareAsync(
        DatabaseSettings owner, bool createDatabase, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(owner);
        try
        {
            var withoutDatabase = new MySqlConnectionStringBuilder(owner.ToConnectionString()) { Database = "" };
            var target = createDatabase ? withoutDatabase.ConnectionString : owner.ToConnectionString();
            // the version is checked before anything is written, so that a wrong server is never changed
            var checkedServer = Check(await MySqlSupport.VersionAsync(target, cancellationToken));
            if (!checkedServer.Ok) return checkedServer;
            if (createDatabase) await CreateDatabaseAsync(withoutDatabase.ConnectionString, owner.Database, cancellationToken);
            await MigrateAsync(owner.ToConnectionString(), cancellationToken);
            return checkedServer;
        }
        catch (MySqlException e)
        {
            return new DatabaseProbeResult(null, ErrorCode(e));
        }
    }

    /// <summary>Brings the tables up to date.</summary>
    /// <param name="connectionString">An account that may change tables.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    public static async Task MigrateAsync(string connectionString, CancellationToken cancellationToken)
    {
        var options = new DbContextOptionsBuilder<BorreDbContext>();
        options.UseBorreMySql(connectionString);
        await using var db = new BorreDbContext(options.Options);
        await db.Database.MigrateAsync(cancellationToken);
    }

    /// <summary>Turns MySQL's error into a key the page can explain.</summary>
    /// <param name="error">The error.</param>
    /// <returns>A key under <c>database.</c></returns>
    public static string ErrorCode(MySqlException error)
    {
        ArgumentNullException.ThrowIfNull(error);
        return error.ErrorCode switch
        {
            MySqlErrorCode.UnableToConnectToHost => "database.unreachable",
            MySqlErrorCode.DatabaseAccessDenied or MySqlErrorCode.AccessDenied => "database.access_denied",
            MySqlErrorCode.UnknownDatabase => "database.unknown_database",
            MySqlErrorCode.TableAccessDenied or (MySqlErrorCode)1227 => "database.not_allowed",
            _ => "database.failed",
        };
    }

    private static DatabaseProbeResult Check(string version) =>
        new(version, MySqlSupport.IsSupported(version) ? null : "database.wrong_version");

    private static async Task CreateDatabaseAsync(string connectionString, string database, CancellationToken cancellationToken)
    {
        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);
        var name = database.Replace("`", "``", StringComparison.Ordinal);
        await using var command = new MySqlCommand(
            $"CREATE DATABASE IF NOT EXISTS `{name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci", connection);
        await command.ExecuteNonQueryAsync(cancellationToken);
    }
}

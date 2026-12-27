using Microsoft.EntityFrameworkCore;
using MySqlConnector;

namespace Borre3D.Infrastructure.Persistence;

/// <summary>Which MySQL versions work, and how EF Core talks to them.</summary>
public static class MySqlSupport
{
    /// <summary>The oldest version that works, and the one all SQL is written for.</summary>
    public static readonly Version Oldest = new(5, 7);

    /// <summary>
    /// The version EF Core writes SQL for. It is fixed instead of detected, so the same SQL runs on 5.7 and on 8.x, and
    /// the server can be upgraded without a new release of this program.
    /// </summary>
    private static readonly ServerVersion Target = new MySqlServerVersion(new Version(5, 7, 44));

    /// <summary>Connects a context to MySQL.</summary>
    /// <param name="options">The options.</param>
    /// <param name="connectionString">The connection string.</param>
    /// <returns>The same options.</returns>
    public static DbContextOptionsBuilder UseBorreMySql(this DbContextOptionsBuilder options, string connectionString) =>
        options.UseMySql(connectionString, Target);

    /// <summary>Whether a server version works. MariaDB calls itself 10.x, but is not the same and is refused.</summary>
    /// <param name="version">The answer to <c>SELECT VERSION()</c>, such as <c>5.7.44-log</c>.</param>
    /// <returns>True for MySQL 5.7 and later.</returns>
    public static bool IsSupported(string version)
    {
        ArgumentNullException.ThrowIfNull(version);
        return !version.Contains("MariaDB", StringComparison.OrdinalIgnoreCase)
            && Version.TryParse(version.Split('-')[0], out var parsed) && parsed >= Oldest;
    }

    /// <summary>Asks a server for its version.</summary>
    /// <param name="connectionString">The connection string.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The version.</returns>
    public static async Task<string> VersionAsync(string connectionString, CancellationToken cancellationToken)
    {
        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);
        await using var command = new MySqlCommand("SELECT VERSION()", connection);
        return (string)(await command.ExecuteScalarAsync(cancellationToken))!;
    }
}

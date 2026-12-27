using MySqlConnector;
using Testcontainers.MySql;

namespace Borre3D.Tests.Site;

/// <summary>One MySQL server in Docker, shared by the tests in a collection. Each site gets a database of its own.</summary>
public abstract class MySqlServer(string image) : IAsyncLifetime
{
    private readonly MySqlContainer _container =
        new MySqlBuilder(image).WithUsername("root").WithPassword("only-for-tests").Build();

    /// <summary>The port on this machine.</summary>
    public int Port => _container.GetMappedPublicPort(3306);

    /// <summary>The password of root.</summary>
    public string Password => "only-for-tests";

    /// <inheritdoc />
    public Task InitializeAsync() => _container.StartAsync();

    /// <inheritdoc />
    public Task DisposeAsync() => _container.DisposeAsync().AsTask();

    /// <summary>Runs a statement as root.</summary>
    public async Task RunAsync(string sql)
    {
        await using var connection = new MySqlConnection(
            $"Server=127.0.0.1;Port={Port};User ID=root;Password={Password};AllowPublicKeyRetrieval=true");
        await connection.OpenAsync();
        await using var command = new MySqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }
}

/// <summary>The version the site is made for.</summary>
public sealed class MySql57() : MySqlServer("mysql:5.7.44");

/// <summary>The version the server may be upgraded to.</summary>
public sealed class MySql84() : MySqlServer("mysql:8.4");

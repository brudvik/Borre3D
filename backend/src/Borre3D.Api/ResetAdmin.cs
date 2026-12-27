using Borre3D.Infrastructure.Setup;

namespace Borre3D.Api;

/// <summary>
/// The command <c>dotnet Borre3D.Api.dll reset-admin</c>, for when every passkey is lost. It can only be run on the
/// server. What visitors have sent in, is kept.
/// </summary>
public static class ResetAdmin
{
    /// <summary>The name of the command.</summary>
    public const string Command = "reset-admin";

    /// <summary>Removes the passkeys, so that /admin/setup asks for a new one.</summary>
    /// <param name="services">The application's services.</param>
    /// <returns>The exit code.</returns>
    public static async Task<int> RunAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var removed = await scope.ServiceProvider.GetRequiredService<AdminStore>().ResetAsync(CancellationToken.None);
        Console.WriteLine($"Fjernet {removed} passnøkler. Start nettstedet på nytt, og åpne /admin/setup.");
        return 0;
    }
}

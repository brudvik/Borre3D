using Borre3D.Application.Abstractions;
using Borre3D.Infrastructure.Files;
using Borre3D.Infrastructure.Persistence;
using Borre3D.Infrastructure.Security;
using Borre3D.Infrastructure.Setup;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;

namespace Borre3D.Infrastructure;

/// <summary>Registers the database, the files, the secrets and the setup state.</summary>
public static class InfrastructureRegistration
{
    /// <summary>Adds the infrastructure. It works without a database: first-run setup asks for one.</summary>
    /// <param name="services">The service collection.</param>
    /// <param name="configuration">
    /// Reads <c>Borre3D:DataPath</c>, <c>ConnectionStrings:Borre3D</c> and <c>Setup</c>. All of them are optional.
    /// </param>
    /// <returns>The same collection.</returns>
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);
        var data = DataPath(configuration);
        var protection = services.AddDataProtection().SetApplicationName("Borre3D")
            .PersistKeysToFileSystem(new DirectoryInfo(Path.Combine(data, "keys")));
        // machine-wide, because an IIS application pool often has no user profile to keep keys in
        if (OperatingSystem.IsWindows()) protection.ProtectKeysWithDpapi(protectToLocalMachine: true);

        services.AddSingleton<ISecretProtector, DataProtectionSecretProtector>();
        services.AddSingleton(sp => new DatabaseSettingsStore(
            Path.Combine(data, "database.json"), sp.GetRequiredService<ISecretProtector>()));
        services.AddSingleton(sp => new DatabaseConnection(configuration.GetConnectionString("Borre3D"),
            sp.GetRequiredService<DatabaseSettingsStore>(), sp.GetRequiredService<ILogger<DatabaseConnection>>()));
        // built for each request, so a database saved in setup is used at once
        services.AddDbContext<BorreDbContext>((sp, o) => o.UseBorreMySql(
            sp.GetRequiredService<DatabaseConnection>().Current ?? throw new DatabaseNotConfiguredException()));
        services.AddScoped<IBorreDb>(sp => sp.GetRequiredService<BorreDbContext>());
        services.AddSingleton<IFileStore>(new DiskFileStore(Path.Combine(data, "files")));

        services.TryAddSingleton(TimeProvider.System);
        services.Configure<SetupOptions>(configuration.GetSection("Setup"));
        services.AddSingleton<SetupState>();
        services.AddScoped<AdminStore>();
        return services;
    }

    /// <summary>The data folder: database settings, keys and files from visitors. Default <c>App_Data</c>.</summary>
    /// <param name="configuration">The configuration.</param>
    /// <returns>The full path.</returns>
    public static string DataPath(IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);
        return Path.GetFullPath(Path.Combine(
            configuration["contentRoot"] ?? AppContext.BaseDirectory, configuration["Borre3D:DataPath"] ?? "App_Data"));
    }
}

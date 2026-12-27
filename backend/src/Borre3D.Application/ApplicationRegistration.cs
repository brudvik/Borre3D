using Borre3D.Application.Contributions;
using Borre3D.Application.Cqrs;
using Microsoft.Extensions.DependencyInjection;

namespace Borre3D.Application;

/// <summary>Registers the application layer.</summary>
public static class ApplicationRegistration
{
    /// <summary>Adds the dispatcher and every handler in this assembly.</summary>
    /// <param name="services">The service collection.</param>
    /// <returns>The same collection.</returns>
    public static IServiceCollection AddApplication(this IServiceCollection services) =>
        services.AddCqrsHandlers(typeof(ApplicationRegistration).Assembly).AddScoped<FileIntake>();
}

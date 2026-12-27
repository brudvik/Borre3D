using System.Reflection;
using Microsoft.Extensions.DependencyInjection;

namespace Borre3D.Application.Cqrs;

/// <summary>Registers the dispatcher and every handler found in an assembly.</summary>
public static class CqrsRegistration
{
    /// <summary>
    /// Adds <see cref="IDispatcher"/> and registers each non-abstract class implementing
    /// <see cref="ICommandHandler{TCommand,TResult}"/> or <see cref="IQueryHandler{TQuery,TResult}"/> as scoped.
    /// </summary>
    /// <param name="services">The service collection.</param>
    /// <param name="assembly">The assembly to scan.</param>
    /// <returns>The same collection.</returns>
    /// <exception cref="InvalidOperationException">When two handlers serve the same request.</exception>
    public static IServiceCollection AddCqrsHandlers(this IServiceCollection services, Assembly assembly)
    {
        ArgumentNullException.ThrowIfNull(assembly);
        services.AddScoped<IDispatcher, Dispatcher>();
        var seen = new HashSet<Type>();
        var handlers = assembly.GetTypes()
            .Where(t => t is { IsClass: true, IsAbstract: false, IsGenericTypeDefinition: false })
            .SelectMany(t => t.GetInterfaces().Select(i => (Type: t, Interface: i)))
            .Where(x => x.Interface.IsGenericType && IsHandler(x.Interface.GetGenericTypeDefinition()));
        foreach (var (type, contract) in handlers)
        {
            if (!seen.Add(contract))
            {
                throw new InvalidOperationException($"More than one handler serves {contract}.");
            }

            services.AddScoped(contract, type);
        }

        return services;
    }

    private static bool IsHandler(Type definition) =>
        definition == typeof(ICommandHandler<,>) || definition == typeof(IQueryHandler<,>);
}

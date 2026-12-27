using System.Collections.Concurrent;
using Microsoft.Extensions.DependencyInjection;

namespace Borre3D.Application.Cqrs;

/// <summary>
/// Our own dispatcher, used instead of MediatR. It finds the handler for a request's runtime type
/// in the service provider. The generic glue for each request type is built once and cached, so a
/// call costs one dictionary lookup and one service resolution, without reflection invoke.
/// </summary>
/// <param name="services">The scoped service provider of the current request.</param>
public sealed class Dispatcher(IServiceProvider services) : IDispatcher
{
    private static readonly ConcurrentDictionary<(Type Request, Type Result), object> Invokers = new();

    /// <inheritdoc />
    public Task<TResult> Send<TResult>(ICommand<TResult> command, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);
        var invoker = (Invoker<TResult>)Invokers.GetOrAdd(
            (command.GetType(), typeof(TResult)),
            key => Activator.CreateInstance(typeof(CommandInvoker<,>).MakeGenericType(key.Request, key.Result))!);
        return invoker.Invoke(services, command, cancellationToken);
    }

    /// <inheritdoc />
    public Task<TResult> Query<TResult>(IQuery<TResult> query, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);
        var invoker = (Invoker<TResult>)Invokers.GetOrAdd(
            (query.GetType(), typeof(TResult)),
            key => Activator.CreateInstance(typeof(QueryInvoker<,>).MakeGenericType(key.Request, key.Result))!);
        return invoker.Invoke(services, query, cancellationToken);
    }

    /// <summary>Calls the handler of one request type, hiding the request's static type.</summary>
    /// <typeparam name="TResult">The result type.</typeparam>
    private abstract class Invoker<TResult>
    {
        public abstract Task<TResult> Invoke(IServiceProvider services, object request, CancellationToken cancellationToken);
    }

    private sealed class CommandInvoker<TCommand, TResult> : Invoker<TResult>
        where TCommand : ICommand<TResult>
    {
        public override Task<TResult> Invoke(IServiceProvider services, object request, CancellationToken cancellationToken) =>
            services.GetRequiredService<ICommandHandler<TCommand, TResult>>().Handle((TCommand)request, cancellationToken);
    }

    private sealed class QueryInvoker<TQuery, TResult> : Invoker<TResult>
        where TQuery : IQuery<TResult>
    {
        public override Task<TResult> Invoke(IServiceProvider services, object request, CancellationToken cancellationToken) =>
            services.GetRequiredService<IQueryHandler<TQuery, TResult>>().Handle((TQuery)request, cancellationToken);
    }
}

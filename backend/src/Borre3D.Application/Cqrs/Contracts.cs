namespace Borre3D.Application.Cqrs;

/// <summary>A request that changes something and returns <typeparamref name="TResult"/>.</summary>
/// <typeparam name="TResult">What the command answers with.</typeparam>
public interface ICommand<TResult>;

/// <summary>A request that only reads and returns <typeparamref name="TResult"/>.</summary>
/// <typeparam name="TResult">What the query answers with.</typeparam>
public interface IQuery<TResult>;

/// <summary>Carries out one kind of command.</summary>
/// <typeparam name="TCommand">The command type.</typeparam>
/// <typeparam name="TResult">The result type.</typeparam>
public interface ICommandHandler<in TCommand, TResult>
    where TCommand : ICommand<TResult>
{
    /// <summary>Handles the command.</summary>
    /// <param name="command">The command.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    Task<TResult> Handle(TCommand command, CancellationToken cancellationToken);
}

/// <summary>Answers one kind of query.</summary>
/// <typeparam name="TQuery">The query type.</typeparam>
/// <typeparam name="TResult">The result type.</typeparam>
public interface IQueryHandler<in TQuery, TResult>
    where TQuery : IQuery<TResult>
{
    /// <summary>Handles the query.</summary>
    /// <param name="query">The query.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    Task<TResult> Handle(TQuery query, CancellationToken cancellationToken);
}

/// <summary>
/// Sends commands and queries to their single handler. Callers depend on this instead of on the
/// handlers, so endpoints stay thin and handlers can be tested alone.
/// </summary>
public interface IDispatcher
{
    /// <summary>Sends a command to its handler.</summary>
    /// <typeparam name="TResult">The result type.</typeparam>
    /// <param name="command">The command.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    Task<TResult> Send<TResult>(ICommand<TResult> command, CancellationToken cancellationToken = default);

    /// <summary>Sends a query to its handler.</summary>
    /// <typeparam name="TResult">The result type.</typeparam>
    /// <param name="query">The query.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    Task<TResult> Query<TResult>(IQuery<TResult> query, CancellationToken cancellationToken = default);
}

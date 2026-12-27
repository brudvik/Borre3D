using Borre3D.Application;
using Borre3D.Application.Cqrs;
using Borre3D.Domain;

namespace Borre3D.Tests.Rules;

/// <summary>
/// Guards the layers and CQRS. File size, line length and language are guarded for the whole repository by
/// <c>pilot/tests/unit/code-rules.test.mjs</c>, and the compiler refuses undocumented code in <c>src</c>.
/// </summary>
public sealed class ArchitectureTests
{
    private static readonly Type[] Application = typeof(ApplicationRegistration).Assembly.GetTypes();

    private static bool Is(Type type, params Type[] contracts) =>
        type.GetInterfaces().Any(i => i.IsGenericType && contracts.Contains(i.GetGenericTypeDefinition()));

    /// <summary>The inner layers know nothing about the outer ones.</summary>
    [Fact]
    public void Inner_layers_do_not_know_the_outer_ones()
    {
        static string[] Uses(Type type) => type.Assembly.GetReferencedAssemblies().Select(a => a.Name!).ToArray();
        Assert.All(Uses(typeof(DomainException)), name => Assert.StartsWith("System", name));
        Assert.DoesNotContain(Uses(typeof(ApplicationRegistration)), name => name.Contains("MySql", StringComparison.Ordinal)
            || name.StartsWith("Microsoft.AspNetCore", StringComparison.Ordinal) || name == "Borre3D.Infrastructure");
    }

    /// <summary>Every command and query is a sealed record with one hidden handler.</summary>
    [Fact]
    public void Every_request_has_one_hidden_handler()
    {
        var requests = Application.Where(t => !t.IsAbstract && Is(t, typeof(ICommand<>), typeof(IQuery<>))).ToList();
        var handlers = Application.Where(t => !t.IsAbstract && Is(t, typeof(ICommandHandler<,>), typeof(IQueryHandler<,>))).ToList();
        Assert.NotEmpty(requests);
        Assert.All(requests, r => Assert.True(r.IsSealed && r.GetMethod("<Clone>$") is not null, $"{r.Name} must be a sealed record"));
        Assert.All(handlers, h => Assert.True(h is { IsSealed: true, IsPublic: false }, $"{h.Name} must be internal and sealed"));
        Assert.Equal(requests.Select(r => r.Name + "Handler").Order(), handlers.Select(h => h.Name).Order());
    }
}

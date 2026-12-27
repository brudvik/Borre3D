using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Borre3D.Infrastructure.Persistence;

/// <summary>Lets <c>dotnet ef migrations add</c> work without a running server.</summary>
public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<BorreDbContext>
{
    /// <inheritdoc />
    public BorreDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<BorreDbContext>();
        options.UseBorreMySql("Server=localhost;Database=borre3d");
        return new BorreDbContext(options.Options);
    }
}

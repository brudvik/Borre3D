using Borre3D.Application.Abstractions;
using Borre3D.Domain.Contributions;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Infrastructure.Persistence;

/// <summary>
/// The database, on MySQL 5.7 or later. Text columns in an index stay below 191 characters, and the collation is one
/// that both 5.7 and 8.x have.
/// </summary>
/// <param name="options">The options from <see cref="MySqlSupport"/>.</param>
public sealed class BorreDbContext(DbContextOptions<BorreDbContext> options) : DbContext(options), IBorreDb
{
    /// <inheritdoc />
    public DbSet<Contribution> Contributions => Set<Contribution>();

    /// <inheritdoc />
    public DbSet<ContributionFile> ContributionFiles => Set<ContributionFile>();

    /// <summary>The administrator's passkeys.</summary>
    public DbSet<AdminPasskey> AdminPasskeys => Set<AdminPasskey>();

    /// <summary>The single row that says setup is done.</summary>
    public DbSet<AdminSecurity> AdminSecurity => Set<AdminSecurity>();

    /// <inheritdoc />
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        ArgumentNullException.ThrowIfNull(configurationBuilder);
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>().HaveColumnType("datetime(6)");
    }

    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ArgumentNullException.ThrowIfNull(modelBuilder);
        modelBuilder.HasCharSet("utf8mb4").UseCollation("utf8mb4_unicode_ci");
        ConfigureContributions(modelBuilder);
        ConfigureAdmin(modelBuilder);
    }

    private static void ConfigureContributions(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Contribution>(e =>
        {
            e.ToTable("contributions");
            e.HasKey(c => c.Id);
            e.Property(c => c.Id).ValueGeneratedNever();
            // names instead of numbers, so that the table can be read without the code
            e.Property(c => c.Kind).HasConversion<string>().HasMaxLength(20);
            e.Property(c => c.Status).HasConversion<string>().HasMaxLength(20);
            e.Property(c => c.HouseId).HasMaxLength(24);
            e.Property(c => c.Place).HasMaxLength(ContributionLimits.ShortText);
            e.Property(c => c.Name).HasMaxLength(ContributionLimits.ShortText);
            e.Property(c => c.Contact).HasMaxLength(ContributionLimits.ShortText);
            e.Property(c => c.Credit).HasMaxLength(ContributionLimits.ShortText);
            e.Property(c => c.Message).HasColumnType("mediumtext").IsRequired();
            e.Property(c => c.Note).HasColumnType("mediumtext");
            e.HasIndex(c => new { c.Status, c.SentAtUtc });
            e.HasIndex(c => c.SentAtUtc);
            e.HasIndex(c => c.HouseId);
            e.HasMany(c => c.Files).WithOne().HasForeignKey(f => f.ContributionId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<ContributionFile>(e =>
        {
            e.ToTable("contribution_files");
            e.HasKey(f => f.Id);
            e.Property(f => f.Id).ValueGeneratedNever();
            e.Property(f => f.FileName).HasMaxLength(ContributionLimits.FileName).IsRequired();
            e.Property(f => f.ContentType).HasMaxLength(100).IsRequired();
            e.Property(f => f.Sha256).HasMaxLength(64).IsRequired();
            e.HasIndex(f => f.Sha256);
        });
    }

    private static void ConfigureAdmin(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AdminPasskey>(e =>
        {
            e.ToTable("admin_passkeys");
            e.HasKey(p => p.Id);
            e.Property(p => p.Id).ValueGeneratedNever();
            // WebAuthn allows 1023 bytes, which is too long for an index in 5.7; real ones are far shorter
            e.Property(p => p.CredentialId).HasColumnType("varbinary(255)").IsRequired();
            e.Property(p => p.PublicKey).HasColumnType("blob").IsRequired();
            e.Property(p => p.Name).HasMaxLength(60).IsRequired();
            e.Property(p => p.Host).HasMaxLength(190).IsRequired();
            e.HasIndex(p => p.CredentialId).IsUnique();
        });
        modelBuilder.Entity<AdminSecurity>(e =>
        {
            e.ToTable("admin_security");
            e.HasKey(s => s.Id);
            e.Property(s => s.Id).ValueGeneratedNever();
            e.Property(s => s.Stamp).HasMaxLength(64).IsRequired();
        });
    }
}

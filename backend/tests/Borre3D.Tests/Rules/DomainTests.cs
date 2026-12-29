using System.Net;
using Borre3D.Domain;
using Borre3D.Domain.Contributions;
using Borre3D.Infrastructure.Persistence;
using Borre3D.Infrastructure.Setup;

namespace Borre3D.Tests.Rules;

/// <summary>Small rules that need no server.</summary>
public sealed class DomainTests
{
    /// <summary>Names from visitors are only for showing.</summary>
    [Theory]
    [InlineData(@"C:\bilder\hus.jpg", "hus.jpg")]
    [InlineData("../../etc/passwd", "passwd")]
    [InlineData("a\u202Egpj.exe", "agpj.exe")]
    [InlineData(" \n ", "fil")]
    [InlineData(null, "fil")]
    public void File_names_are_cleaned(string? given, string expected) =>
        Assert.Equal(expected, ContributionFile.CleanName(given));

    /// <summary>Long names keep their extension.</summary>
    [Fact]
    public void Long_file_names_keep_the_extension()
    {
        var name = ContributionFile.CleanName(new string('a', 400) + ".jpeg");
        Assert.Equal(ContributionLimits.FileName, name.Length);
        Assert.EndsWith(".jpeg", name);
    }

    /// <summary>The house number must be one of ours.</summary>
    [Theory]
    [InlineData("borre-009", true)]
    [InlineData("aasgaardstrand-001", true)]
    [InlineData("", true)]
    [InlineData("horten-001", true)]
    [InlineData("MOSS-001", true)]
    [InlineData("OSLO-001", false)]
    [InlineData("BORRE-9", false)]
    [InlineData("BORRE-009\n<b>", false)]
    public void House_numbers_are_checked(string id, bool allowed)
    {
        var details = new ContributionDetails(ContributionKind.Memory, id, null, "Hei", null, null, null, true);
        if (allowed) Contribution.Create(details, false, DateTime.UtcNow);
        else Assert.Throws<DomainException>(() => Contribution.Create(details, false, DateTime.UtcNow));
    }

    /// <summary>MySQL 5.7 is the oldest that works, and MariaDB is something else.</summary>
    [Theory]
    [InlineData("5.7.44-log", true)]
    [InlineData("8.4.3", true)]
    [InlineData("5.6.51", false)]
    [InlineData("10.11.6-MariaDB", false)]
    public void Database_versions_are_checked(string version, bool works) => Assert.Equal(works, MySqlSupport.IsSupported(version));

    /// <summary>Only somebody near the server gets through setup without the code, and only at first.</summary>
    [Theory]
    [InlineData("127.0.0.1", 5, false, false)]
    [InlineData("192.168.1.20", 5, false, false)]
    [InlineData("192.168.1.20", 90, false, true)]
    [InlineData("8.8.8.8", 5, false, true)]
    [InlineData("127.0.0.1", 5, true, true)]
    public void Setup_asks_strangers_for_the_code(string address, int minutes, bool throughProxy, bool codeRequired)
    {
        var start = new DateTime(2027, 1, 1, 0, 0, 0, DateTimeKind.Utc);
        Assert.Equal(codeRequired, SetupAccess.CodeRequired(
            new SetupOptions(), start, start.AddMinutes(minutes), IPAddress.Parse(address), throughProxy));
    }
}

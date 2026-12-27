namespace Borre3D.Domain.Contributions;

/// <summary>Limits for one contribution. The form gets them from the API, so they are written down only here.</summary>
public static class ContributionLimits
{
    /// <summary>Most files in one sending.</summary>
    public const int Files = 20;

    /// <summary>Most bytes in one file (50 MB).</summary>
    public const long FileBytes = 50L * 1024 * 1024;

    /// <summary>Most bytes in one sending (200 MB). <c>web.config</c> must allow a little more than this.</summary>
    public const long TotalBytes = 200L * 1024 * 1024;

    /// <summary>Longest message.</summary>
    public const int Message = 10_000;

    /// <summary>Longest name, contact, credit or place.</summary>
    public const int ShortText = 160;

    /// <summary>Longest original file name that is kept.</summary>
    public const int FileName = 180;
}

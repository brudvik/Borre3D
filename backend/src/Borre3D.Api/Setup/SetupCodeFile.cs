using Borre3D.Infrastructure;

namespace Borre3D.Api.Setup;

/// <summary>
/// Writes the setup code to a file in the data folder, so that whoever has access to the server can find it. IIS has no
/// console to show it in. The file is never served, and is deleted when setup is done.
/// </summary>
/// <param name="configuration">Gives the data folder.</param>
/// <param name="log">The log.</param>
public sealed class SetupCodeFile(IConfiguration configuration, ILogger<SetupCodeFile> log)
{
    /// <summary>The name of the file. The page shows only this, not where the server keeps its files.</summary>
    public const string Name = "App_Data/setup-code.txt";

    /// <summary>The full path, for the log.</summary>
    public string FullPath { get; } = Path.Combine(InfrastructureRegistration.DataPath(configuration), "setup-code.txt");

    /// <summary>Writes the code.</summary>
    /// <param name="code">The code.</param>
    public void Write(string code)
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(FullPath)!);
            File.WriteAllText(FullPath, code + Environment.NewLine);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            log.LogError(e, "The site must be able to write to {Folder}.", Path.GetDirectoryName(FullPath));
        }
    }

    /// <summary>Deletes the file.</summary>
    public void Delete()
    {
        try
        {
            File.Delete(FullPath);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            log.LogWarning(e, "Delete {Path} by hand.", FullPath);
        }
    }
}

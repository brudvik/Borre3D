using System.Security.Cryptography;
using Borre3D.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Borre3D.Infrastructure.Setup;

/// <summary>The administrator's passkeys, and whether setup is done.</summary>
/// <param name="db">The database.</param>
/// <param name="time">The clock.</param>
public sealed class AdminStore(BorreDbContext db, TimeProvider time)
{
    /// <summary>The current security stamp, or null while there is no administrator, which means setup is open.</summary>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The stamp or null.</returns>
    public Task<string?> StampAsync(CancellationToken cancellationToken) =>
        db.AdminSecurity.AsNoTracking().Select(s => (string?)s.Stamp).SingleOrDefaultAsync(cancellationToken);

    /// <summary>The passkeys, oldest first.</summary>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The passkeys.</returns>
    public Task<List<AdminPasskey>> PasskeysAsync(CancellationToken cancellationToken) =>
        db.AdminPasskeys.AsNoTracking().OrderBy(p => p.CreatedAtUtc).ToListAsync(cancellationToken);

    /// <summary>Finds a passkey by the id from the device.</summary>
    /// <param name="credentialId">The credential id.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>The passkey or null.</returns>
    public Task<AdminPasskey?> FindAsync(byte[] credentialId, CancellationToken cancellationToken) =>
        db.AdminPasskeys.AsNoTracking().SingleOrDefaultAsync(p => p.CredentialId == credentialId, cancellationToken);

    /// <summary>Registers the first passkey and closes setup, in one transaction.</summary>
    /// <param name="passkey">The passkey.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>False when somebody else finished setup first.</returns>
    public async Task<bool> CloseSetupAsync(AdminPasskey passkey, CancellationToken cancellationToken)
    {
        db.AdminSecurity.Add(new AdminSecurity { Stamp = NewStamp() });
        db.AdminPasskeys.Add(Prepared(passkey));
        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateException)
        {
            db.ChangeTracker.Clear();
            if (await StampAsync(cancellationToken) is null) throw;
            return false;
        }
    }

    /// <summary>Registers one more passkey, for example on the telephone.</summary>
    /// <param name="passkey">The passkey.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    public async Task AddAsync(AdminPasskey passkey, CancellationToken cancellationToken)
    {
        db.AdminPasskeys.Add(Prepared(passkey));
        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Notes that a passkey was used.</summary>
    /// <param name="id">The passkey.</param>
    /// <param name="signCount">The new signature counter.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    public Task UsedAsync(Guid id, long signCount, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow().UtcDateTime;
        return db.AdminPasskeys.Where(p => p.Id == id).ExecuteUpdateAsync(
            s => s.SetProperty(p => p.SignCount, signCount).SetProperty(p => p.LastUsedAtUtc, now), cancellationToken);
    }

    /// <summary>Removes a passkey and ends every session. The last one is never removed.</summary>
    /// <param name="id">The passkey.</param>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>False when it is the last one, or does not exist.</returns>
    public async Task<bool> RemoveAsync(Guid id, CancellationToken cancellationToken)
    {
        // changing the security row first locks it, so two removals at the same time cannot remove both passkeys
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var stamp = NewStamp();
        await db.AdminSecurity.ExecuteUpdateAsync(s => s.SetProperty(x => x.Stamp, stamp), cancellationToken);
        if (await db.AdminPasskeys.CountAsync(cancellationToken) < 2) return false;
        var removed = await db.AdminPasskeys.Where(p => p.Id == id).ExecuteDeleteAsync(cancellationToken);
        if (removed == 0) return false;
        await transaction.CommitAsync(cancellationToken);
        return true;
    }

    /// <summary>Removes every passkey, which ends all sessions and opens setup again. Only from the command line.</summary>
    /// <param name="cancellationToken">Cancels the work.</param>
    /// <returns>How many passkeys were removed.</returns>
    public async Task<int> ResetAsync(CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.AdminSecurity.ExecuteDeleteAsync(cancellationToken);
        var removed = await db.AdminPasskeys.ExecuteDeleteAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return removed;
    }

    private static string NewStamp() => Convert.ToHexString(RandomNumberGenerator.GetBytes(24));

    private AdminPasskey Prepared(AdminPasskey passkey)
    {
        ArgumentNullException.ThrowIfNull(passkey);
        passkey.Id = Guid.CreateVersion7();
        passkey.CreatedAtUtc = time.GetUtcNow().UtcDateTime;
        return passkey;
    }
}

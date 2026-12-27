using System.Buffers.Binary;
using System.Formats.Cbor;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.WebUtilities;

namespace Borre3D.Tests.Site;

/// <summary>A passkey device in code: makes one key and signs with it, so the real checks in the site are used.</summary>
public sealed class SoftwareAuthenticator(string origin)
{
    private const byte UserPresentAndVerified = 0x05;
    private const byte HasKey = 0x40;

    private readonly ECDsa _key = ECDsa.Create(ECCurve.NamedCurves.nistP256);
    private readonly byte[] _id = RandomNumberGenerator.GetBytes(32);
    private string? _userHandle;
    private uint _count;

    /// <summary>What the browser says it shows. Change it to act as a false site.</summary>
    public string Origin { get; set; } = origin;

    /// <summary>Answers <c>navigator.credentials.create</c>.</summary>
    public JsonNode Create(string optionsJson)
    {
        var options = JsonNode.Parse(optionsJson)!;
        _userHandle = (string)options["user"]!["id"]!;
        var writer = new CborWriter();
        writer.WriteStartMap(3);
        writer.WriteTextString("fmt");
        writer.WriteTextString("none");
        writer.WriteTextString("attStmt");
        writer.WriteStartMap(0);
        writer.WriteEndMap();
        writer.WriteTextString("authData");
        writer.WriteByteString([.. Data((string)options["rp"]!["id"]!, HasKey), .. KeyData()]);
        writer.WriteEndMap();
        return Answer(new JsonObject
        {
            ["attestationObject"] = Text(writer.Encode()),
            ["clientDataJSON"] = Text(Client("webauthn.create", options)),
            ["transports"] = new JsonArray(),
        });
    }

    /// <summary>Answers <c>navigator.credentials.get</c>.</summary>
    public JsonNode Get(string optionsJson)
    {
        var options = JsonNode.Parse(optionsJson)!;
        _count++;
        var data = Data((string)options["rpId"]!, 0);
        var client = Client("webauthn.get", options);
        var signature = _key.SignData(
            [.. data, .. SHA256.HashData(client)], HashAlgorithmName.SHA256, DSASignatureFormat.Rfc3279DerSequence);
        return Answer(new JsonObject
        {
            ["authenticatorData"] = Text(data),
            ["clientDataJSON"] = Text(client),
            ["signature"] = Text(signature),
            ["userHandle"] = _userHandle,
        });
    }

    private static string Text(byte[] bytes) => WebEncoders.Base64UrlEncode(bytes);

    private JsonObject Answer(JsonObject response) => new()
    {
        ["id"] = Text(_id),
        ["rawId"] = Text(_id),
        ["type"] = "public-key",
        ["clientExtensionResults"] = new JsonObject(),
        ["response"] = response,
    };

    private byte[] Client(string type, JsonNode options) => JsonSerializer.SerializeToUtf8Bytes(
        new { type, challenge = (string)options["challenge"]!, origin = Origin, crossOrigin = false });

    private byte[] Data(string site, byte flags)
    {
        var count = new byte[4];
        BinaryPrimitives.WriteUInt32BigEndian(count, _count);
        return [.. SHA256.HashData(Encoding.UTF8.GetBytes(site)), (byte)(UserPresentAndVerified | flags), .. count];
    }

    /// <summary>Device model (16 zeros), the id, and the public key as COSE: ES256 on the P-256 curve.</summary>
    private byte[] KeyData()
    {
        var point = _key.ExportParameters(false).Q;
        var writer = new CborWriter(CborConformanceMode.Ctap2Canonical);
        writer.WriteStartMap(5);
        foreach (var (key, value) in new[] { (1, 2), (3, -7), (-1, 1) })
        {
            writer.WriteInt32(key);
            writer.WriteInt32(value);
        }

        writer.WriteInt32(-2);
        writer.WriteByteString(point.X!);
        writer.WriteInt32(-3);
        writer.WriteByteString(point.Y!);
        writer.WriteEndMap();
        return [.. new byte[16], 0, (byte)_id.Length, .. _id, .. writer.Encode()];
    }
}

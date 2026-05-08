const crypto = require("crypto");

function createSeedRng(seed, namespace, version) {
  let counter = 0;
  const seedKey = `${namespace}:${version}:${seed}`;

  return (length) => {
    const chunks = [];
    let total = 0;

    while (total < length) {
      const hmac = crypto.createHmac("sha256", seedKey);
      hmac.update(String(counter));
      const digest = hmac.digest();
      chunks.push(digest);
      total += digest.length;
      counter += 1;
    }

    return Buffer.concat(chunks).subarray(0, length);
  };
}

function bytesToGuid(bytes) {
  const buffer = Buffer.from(bytes);
  buffer[6] = (buffer[6] & 0x0f) | 0x40;
  buffer[8] = (buffer[8] & 0x3f) | 0x80;

  const hex = buffer.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function bytesToMac(bytes) {
  const buffer = Buffer.from(bytes);
  buffer[0] = (buffer[0] | 0x02) & 0xfe;
  return [...buffer].map((value) => value.toString(16).padStart(2, "0")).join(":");
}

function bytesToDigits(bytes, count) {
  const digits = [];
  let index = 0;

  while (digits.length < count) {
    const value = bytes[index % bytes.length];
    digits.push(String(value % 10));
    index += 1;
  }

  return digits.join("");
}

function bytesToProductId(bytes) {
  const digits = bytesToDigits(bytes, 20);
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}-${digits.slice(8, 15)}-${digits.slice(15, 20)}`;
}

function deriveIdentifiers(seed, version) {
  const rng = createSeedRng(seed, "zeroday", version || 1);

  const machineGuid = bytesToGuid(rng(16));
  const productId = bytesToProductId(rng(16));
  const sqmId = bytesToGuid(rng(16));
  const macAddresses = [bytesToMac(rng(6))];

  const appStorageIds = {
    machineId: bytesToGuid(rng(16)),
    devDeviceId: bytesToGuid(rng(16)),
    deviceId: bytesToGuid(rng(16)),
    installationId: bytesToGuid(rng(16)),
    sqmId: bytesToGuid(rng(16))
  };

  return {
    machineGuid,
    productId,
    sqmId,
    macAddresses,
    appStorageIds
  };
}

module.exports = {
  createSeedRng,
  bytesToGuid,
  bytesToMac,
  bytesToProductId,
  deriveIdentifiers
};

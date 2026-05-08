const test = require("node:test");
const assert = require("node:assert/strict");
const { deriveIdentifiers } = require("../utils/seed");

const GUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const MAC_REGEX = /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/;
const PRODUCT_ID_REGEX = /^\d{5}-\d{3}-\d{7}-\d{5}$/;

test("deriveIdentifiers is deterministic for the same seed and version", () => {
  const first = deriveIdentifiers("known-seed", 1);
  const second = deriveIdentifiers("known-seed", 1);
  const different = deriveIdentifiers("different-seed", 1);

  assert.deepEqual(first, second);
  assert.notDeepEqual(first, different);
});

test("deriveIdentifiers returns sane identifier formats", () => {
  const identifiers = deriveIdentifiers("known-seed", 1);
  const mac = identifiers.macAddresses[0];
  const firstMacOctet = Number.parseInt(mac.slice(0, 2), 16);

  assert.match(identifiers.machineGuid, GUID_V4_REGEX);
  assert.match(identifiers.sqmId, GUID_V4_REGEX);
  assert.match(identifiers.productId, PRODUCT_ID_REGEX);
  assert.match(mac, MAC_REGEX);
  assert.equal(firstMacOctet & 0x02, 0x02);
  assert.equal(firstMacOctet & 0x01, 0x00);
  assert.match(identifiers.appStorageIds.machineId, GUID_V4_REGEX);
  assert.match(identifiers.appStorageIds.devDeviceId, GUID_V4_REGEX);
  assert.match(identifiers.appStorageIds.deviceId, GUID_V4_REGEX);
  assert.match(identifiers.appStorageIds.installationId, GUID_V4_REGEX);
  assert.match(identifiers.appStorageIds.sqmId, GUID_V4_REGEX);
});

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { OperationJournal } = require("../utils/journal");

function makeJournal() {
  const journalDir = fs.mkdtempSync(path.join(os.tmpdir(), "zeroday-journal-test-"));
  const logger = {
    info() {},
    warn() {},
    error() {},
    debug() {}
  };

  return {
    journalDir,
    journal: new OperationJournal({ journalDir, logger })
  };
}

function readJournalFile(journalDir, id) {
  const filePath = path.join(journalDir, `${id}.journal.json`);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

test("OperationJournal writes begin, step, and commit state", () => {
  const { journalDir, journal } = makeJournal();
  const started = journal.begin("test-operation", { seedId: "seed-1" });

  journal.addStep("prepare", { ok: true });
  journal.commit({ ok: true });

  const written = readJournalFile(journalDir, started.id);
  assert.equal(written.operation, "test-operation");
  assert.equal(written.status, "committed");
  assert.equal(written.metadata.seedId, "seed-1");
  assert.equal(written.steps.length, 1);
  assert.equal(written.steps[0].name, "prepare");
  assert.equal(written.result.ok, true);
  assert.ok(written.closedAt);
});

test("OperationJournal writes rollback state", () => {
  const { journalDir, journal } = makeJournal();
  const started = journal.begin("test-operation", null);

  journal.rollback("failed safely");

  const written = readJournalFile(journalDir, started.id);
  assert.equal(written.status, "rolled-back");
  assert.equal(written.rollbackReason, "failed safely");
  assert.ok(written.closedAt);
});

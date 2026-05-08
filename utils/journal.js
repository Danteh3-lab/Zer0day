const path = require("path");
const crypto = require("crypto");
const { ensureDir, writeJsonAtomic } = require("./helpers");

class OperationJournal {
  constructor({ journalDir, logger }) {
    this.journalDir = journalDir;
    this.logger = logger;
    this.current = null;
  }

  begin(operation, metadata) {
    const id = `${Date.now()}-${crypto.randomUUID()}`;
    this.current = {
      id,
      operation,
      status: "in-progress",
      createdAt: new Date().toISOString(),
      metadata: metadata || {},
      steps: []
    };

    this._writeCurrent();
    return this.current;
  }

  addStep(name, data) {
    if (!this.current) {
      throw new Error("No active journal.");
    }

    this.current.steps.push({
      name,
      timestamp: new Date().toISOString(),
      data: data || {}
    });

    this._writeCurrent();
  }

  commit(result) {
    if (!this.current) {
      throw new Error("No active journal.");
    }

    this.current.status = "committed";
    this.current.result = result || {};
    this.current.closedAt = new Date().toISOString();
    this._writeCurrent();
    this.current = null;
  }

  rollback(reason) {
    if (!this.current) {
      throw new Error("No active journal.");
    }

    this.current.status = "rolled-back";
    this.current.rollbackReason = reason || "";
    this.current.closedAt = new Date().toISOString();
    this._writeCurrent();
    this.current = null;
  }

  _writeCurrent() {
    ensureDir(this.journalDir);
    const filePath = path.join(this.journalDir, `${this.current.id}.journal.json`);
    writeJsonAtomic(filePath, this.current);
  }
}

module.exports = {
  OperationJournal
};

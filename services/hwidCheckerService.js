function createHwidCheckerService({ dataRoot, logger }) {
  async function check(seedId) {
    return {
      ok: false,
      status: "not_implemented",
      seedId,
      expected: null,
      actual: null,
      mismatches: []
    };
  }

  return {
    check
  };
}

module.exports = {
  createHwidCheckerService
};

function createOneClickService({ dataRoot, logger }) {
  async function run(seedId) {
    return {
      ok: false,
      status: "not_implemented",
      seedId,
      steps: [
        { name: "registry", status: "skipped" },
        { name: "appdata", status: "skipped" },
        { name: "network", status: "skipped" },
        { name: "telemetry", status: "skipped" },
        { name: "browser", status: "skipped" },
        { name: "temp", status: "skipped" }
      ]
    };
  }

  return {
    run
  };
}

module.exports = {
  createOneClickService
};

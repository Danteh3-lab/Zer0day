const mutationUi = window.createMutationUiState({ root: document });
const logOutput = document.querySelector("#terminal");
const seedList = document.querySelector("#seed-list");
const seedSelectOneClick = document.querySelector("#seed-select-oneclick");
const seedSelectCheck = document.querySelector("#seed-select-check");
const statusText = document.querySelector("#status-text");
const appVersion = document.querySelector("#app-version");

function log(message, level) {
  if (!logOutput) {
    return;
  }

  const line = document.createElement("div");
  line.className = `log-line log-${level || "info"}`;
  line.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  logOutput.appendChild(line);
  logOutput.scrollTop = logOutput.scrollHeight;
}

function setStatus(text) {
  if (statusText) {
    statusText.textContent = text;
  }
}

function setActivePage(pageId) {
  document.querySelectorAll("[data-page]").forEach((page) => {
    page.classList.toggle("is-active", page.dataset.page === pageId);
  });

  document.querySelectorAll("[data-nav]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.nav === pageId);
  });
}

async function refreshSeeds() {
  const seeds = await window.zeroday.seed.list();
  seedList.innerHTML = "";
  const selects = [seedSelectOneClick, seedSelectCheck].filter(Boolean);
  selects.forEach((select) => {
    select.innerHTML = "";
  });

  if (!seeds.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No seeds yet. Create one to begin.";
    seedList.appendChild(empty);

    selects.forEach((select) => {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No seeds available";
      select.appendChild(option);
      select.disabled = true;
    });
    return;
  }

  selects.forEach((select) => {
    select.disabled = false;
  });

  seeds.forEach((seed) => {
    const card = document.createElement("div");
    card.className = "seed-card";

    const title = document.createElement("div");
    title.className = "seed-title";
    title.textContent = seed.name;

    const idMeta = document.createElement("div");
    idMeta.className = "seed-meta";
    idMeta.textContent = seed.id;

    const createdMeta = document.createElement("div");
    createdMeta.className = "seed-meta";
    createdMeta.textContent = new Date(seed.createdAt).toLocaleString();

    card.append(title, idMeta, createdMeta);
    seedList.appendChild(card);

    selects.forEach((select) => {
      const option = document.createElement("option");
      option.value = seed.id;
      option.textContent = seed.name;
      select.appendChild(option);
    });
  });
}

async function loadAppInfo() {
  const info = await window.zeroday.app.getInfo();
  if (appVersion) {
    appVersion.textContent = info.version;
  }
}

function bindNav() {
  document.querySelectorAll("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      setActivePage(button.dataset.nav);
    });
  });
}

function bindWindowControls() {
  const minBtn = document.querySelector("[data-window='minimize']");
  const maxBtn = document.querySelector("[data-window='maximize']");
  const closeBtn = document.querySelector("[data-window='close']");

  if (minBtn) {
    minBtn.addEventListener("click", () => window.zeroday.windowControl.minimize());
  }
  if (maxBtn) {
    maxBtn.addEventListener("click", () => window.zeroday.windowControl.toggleMaximize());
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", () => window.zeroday.windowControl.close());
  }
}

function bindSeedCreate() {
  const createButton = document.querySelector("#create-seed");
  if (!createButton) {
    return;
  }

  createButton.addEventListener("click", () => {
    const nameInput = document.querySelector("#seed-name");
    const valueInput = document.querySelector("#seed-value");
    const notesInput = document.querySelector("#seed-notes");

    const payload = {
      name: nameInput.value.trim(),
      seed: valueInput.value.trim(),
      notes: notesInput.value.trim()
    };

    mutationUi.wrap(
      window.zeroday.seed
        .create(payload)
        .then(() => {
          log("Seed created.");
          nameInput.value = "";
          valueInput.value = "";
          notesInput.value = "";
          return refreshSeeds();
        })
        .catch((error) => {
          log(error.message || "Failed to create seed.", "error");
        })
    );
  });
}

function bindOneClick() {
  const runButton = document.querySelector("#run-oneclick");
  if (!runButton) {
    return;
  }

  runButton.addEventListener("click", () => {
    const seedId = seedSelectOneClick && seedSelectOneClick.value;
    if (!seedId) {
      log("Select a seed first.", "warn");
      return;
    }

    setStatus("Running one-click flow...");
    mutationUi.wrap(
      window.zeroday.oneClick
        .run(seedId)
        .then((result) => {
          log(`One-click status: ${result.status}`);
        })
        .catch((error) => {
          log(error.message || "One-click failed.", "error");
        })
        .finally(() => setStatus("Idle"))
    );
  });
}

function bindHwidCheck() {
  const checkButton = document.querySelector("#run-check");
  const results = document.querySelector("#check-results");
  if (!checkButton || !results) {
    return;
  }

  checkButton.addEventListener("click", () => {
    const seedId = seedSelectCheck && seedSelectCheck.value;
    if (!seedId) {
      log("Select a seed first.", "warn");
      return;
    }

    setStatus("Checking HWID...");
    mutationUi.wrap(
      window.zeroday.hwid
        .check(seedId)
        .then((result) => {
          results.textContent = JSON.stringify(result, null, 2);
          log(`HWID check status: ${result.status}`);
        })
        .catch((error) => {
          log(error.message || "HWID check failed.", "error");
        })
        .finally(() => setStatus("Idle"))
    );
  });
}

function bootstrap() {
  bindNav();
  bindWindowControls();
  bindSeedCreate();
  bindOneClick();
  bindHwidCheck();

  loadAppInfo()
    .then(refreshSeeds)
    .catch((error) => log(error.message || "Bootstrap failed.", "error"));
}

document.addEventListener("DOMContentLoaded", bootstrap);

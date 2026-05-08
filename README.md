# Zeroday

Zeroday is a Windows-focused Electron app scaffold for *seed-based, deterministic device-identity emulation* with transactional safety patterns (journal/atomic writes) and a simple UI shell.

> Note: This repository is intentionally in an early scaffold stage. “One Click” and “HWID Checker” are wired in the UI/IPC but not yet implemented in the backend services.

## Status

Implemented now:
- Electron main/renderer split + `preload` IPC bridge
- IPC sender trust guard (basic hardening)
- Seed manager (create/list) with encryption-at-rest for stored seeds
- Deterministic derivation (from seed) for:
  - Registry-style IDs (GUIDs / ProductId-style)
  - MAC-style addresses
  - App storage IDs (Cursor/VS Code/Windsurf-style)
- UI shell: sidebar navigation + terminal/log panel

Stubbed (not implemented yet):
- `oneClick:run` orchestration
- `hwid:check` live-state comparison

## Requirements

- Windows 10/11
- Node.js (LTS recommended)

## Install

From the project directory:

- `npm install`

## Run (Dev)

- `npm run dev`

## Run Tests

- `npm test`

(Uses Node’s built-in test runner; see the `test` script in `package.json`.)

## Project Layout (high level)

- `main.js` — Electron bootstrap (window + IPC handler registration)
- `index.html` — UI shell (sidebar pages)
- `renderer/` — renderer logic + UI mutation locking
- `services/` — IPC handlers and backend services
- `utils/` — journaling, seed derivation, seed vault, helpers
- `config/constants.js` — shared constants and safe defaults

## Seed system

Seeds are stored locally with encryption at rest. Derived identifiers are deterministic: the same seed + version yields the same derived outputs.

Implementation notes:
- Seed storage prefers Electron `safeStorage` when available.
- When `safeStorage` is unavailable, Zeroday falls back to AES-256-GCM with a scrypt-derived local key.
- Set `ZERODAY_VAULT_FORCE_FALLBACK=1` to force the fallback path, including when running the Node test suite outside Electron.
- Derivation uses an HMAC-based stream (SHA-256) to produce stable bytes.
- GUID outputs are formatted as RFC4122 v4-compatible.
- MAC outputs are locally-administered and unicast.
- A seed `version` exists so future derivation changes can be introduced without breaking reproducibility for older stored seeds.

## “Safe cleanup” rule (browser)

The one-click flow is intended to support cleanup without removing accounts or passwords.

When implementing browser cleanup, Zeroday should **exclude** credential stores (e.g., Chrome/Edge `Login Data`, Firefox `logins.json`, etc.) and limit deletion targets to cache-like directories.

## Acceptable use

Zeroday is for authorized testing, device lab workflows, and privacy-oriented resets on machines you own/manage. Do not use it to bypass access controls, evade bans, or violate terms of service.

## Next implementation milestones

- Implement `hwidCheckerService` (read live identifiers + compare to derived seed)
- Implement one-click pipeline orchestration with journaling + rollback
- Add core unit tests for seed determinism, vault encryption/decryption, and journal behavior

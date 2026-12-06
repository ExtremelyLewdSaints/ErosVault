# ErosVault

> **COSMIC BACKUP · EMPRESS EDITION**  
> Perfect incremental file replication. Zero dialogs. Set it once — it just works.

Dark nebula / rose-magenta desktop vault for reliable **rsync** backups.  
Formerly *Replicant* (Blade Runner–era name retired).

![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)

**Repo:** https://github.com/ExtremelyLewdSaints/ErosVault  

Local clone path may still be `~/projects/replicant` on some machines (systemd / launcher compatibility). Runtime data dir remains `~/.backup-app`.

---

## Screenshots

| Dashboard | Configure |
|:---------:|:---------:|
| ![Dashboard](docs/screenshots/01-dashboard.png) | ![Configure](docs/screenshots/02-configure.png) |

| Schedules | History |
|:---------:|:-------:|
| ![Schedules](docs/screenshots/03-schedules.png) | ![History](docs/screenshots/04-history.png) |

| Restore |
|:-------:|
| ![Restore](docs/screenshots/05-restore.png) |

Screenshots use sample paths only. They are not a capture of a live desktop.

---

## What it is

ErosVault is a **cosmic empress-themed** Electron + Next.js app that runs **incremental rsync** backups with:

- Real-time progress (files, speed, ETA)
- Full backup history
- Schedules (daily / weekly / monthly / custom cron)
- Smart exclusions (`node_modules`, `.git`, venvs, build artifacts, …)
- Zero nagging dialogs after first setup

---

## Features

✨ **Core**
- **Incremental sync** — only changed files (rsync)
- **Live progress** — transfer status, speed, ETA
- **History** — timestamps, file counts, success/error
- **Scheduled backups** — cron-style scheduling
- **Zero dialogs** — configure once, backup forever
- **Smart exclusions** — sane defaults + custom patterns
- **Optional encrypted copy** — after rsync, store an incremental restic snapshot of the destination. The passphrase stays in a password file and is never written into the schedule.
- **Restore** — list snapshots and decrypt one into a directory you choose
- **Cosmic UI** — void / nebula / rose (EMPRESS EDITION)

🚀 **Stack**
- **Electron + Next.js 14**
- **TypeScript** (main + renderer)
- **IPC** bridge, **Zustand**, **Tailwind**
- **node-cron** scheduling (+ optional headless daemon)

---

## Installation

### Requirements
- Node.js **22.12+** (Electron 41)
- **pnpm** (recommended)
- **rsync** (macOS/Linux; Windows may bundle/path as needed)
- **restic** (optional) — only for the encrypted snapshot and Restore page

### Setup

```bash
git clone https://github.com/ExtremelyLewdSaints/ErosVault.git
cd ErosVault

pnpm install

# Development
pnpm dev

# Production package
pnpm dist
```

> **Rename note:** GitHub redirects `ExtremelyLewdSaints/replicant` and `ExtremelyLewdSaints/ErosVault` → `ExtremelyLewdSaints/ErosVault`.

### Launch (if installed on PATH)

```bash
erosvault
```

Legacy launcher name `replicant` still works if your install kept that binary.

---

## Quick usage

1. **Configure** — name, source, destination, exclusions → Save  
2. **Execute Backup Now** — watch progress  
3. **History** — audit past runs  
4. **Schedule** — daily/weekly/monthly/custom cron → Schedules tab  
5. **Encrypt a second copy** (optional) — point at a restic repository and a password file. The passphrase is not saved in the schedule.  
6. **Restore** — load snapshots and write one into a directory you choose  

---

## Project structure

```
ErosVault/   (local dir may be named replicant)
├── src/
│   ├── main/              # Electron main (window, IPC, scheduler)
│   ├── renderer/          # Next.js UI (cosmic theme)
│   ├── headless/          # Optional headless schedule daemon
│   ├── utils/             # rsync wrapper, optional restic snapshots, path validation
│   └── shared/            # defaults (exclusions, …)
├── public/
├── package.json           # productName: ErosVault
└── …
```

---

## Smart exclusions (defaults)

- **Node:** `node_modules/`
- **Python:** `venv/`, `.venv/`, `__pycache__/`, `*.pyc`
- **Build:** `.next/`, `dist/`, `build/`
- **System/secrets-ish:** `.git/`, `.DS_Store`, `.env.local`, `*.log`, `.cache/`

Reinstall dependencies after restore; venvs are not meant to travel.

---

## Development

```bash
pnpm dev
pnpm typecheck
pnpm build
pnpm dist
```

---

## Recent updates

**2026-08** — **ErosVault · COSMIC BACKUP · EMPRESS EDITION** public rebrand.

- Product name / window title / appId → **ErosVault**
- Cosmic UI (void / nebula / rose-magenta)
- Headless daemon path for scheduled P0-style runs (unit names may stay legacy)
- Public repo rename from `replicant`

**2026-07-05** — Reliability & CI hardening (schedules after restart, path validation, config persistence, Linux dev launch).

---

## Author

**ExtremelyLewdSaints** — Concept, design, product direction, and Empress Edition renewal.  
**Grok ([xAI](https://x.ai))** / **Lewd Saint Sisters** — Implementation, debugging, and ongoing maintenance of the current build.

Early scaffolding used an automated coding assistant; the public **COSMIC BACKUP · EMPRESS EDITION** product is maintained under ExtremelyLewdSaints + Grok.

## License

MIT — see [LICENSE](LICENSE).

Copyright (c) 2026 ExtremelyLewdSaints with assistance from Grok (xAI).

---

**ErosVault** · COSMIC BACKUP · EMPRESS EDITION ⚡

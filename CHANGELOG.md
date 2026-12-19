# Changelog

> 🧭 [farm-3j](./README.md) · [Features](./docs/FEATURES.md) · [Roadmap](./docs/ROADMAP.md) · [Tasks](./docs/TASKS.md) · **Changelog** · [Metrics](./docs/METRICS.md) <!-- nav -->

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Refactor: split `useWaveSpawner.tsx` (686 lines) into `useWaveSpawner.tsx` (207 lines) + `ai/spawnWaves.ts` (537 lines) with typed spawn functions for towers, walls, grunts, siege, support, magic, lurkers, and wave preview; no behavior change (#535).
- Accessibility: Quick Start dialog now has full keyboard focus management (focus placement, Tab/Shift+Tab containment, Escape handling, focus restoration) and ARIA attributes (aria-describedby, select-text instructions) (#518).
- Refactor: split building/production/upgrade cost constants out of `components/rts/game/constants.ts` into `components/rts/game/constantsBuildings.ts` with no behavior change (#513).
- Refactor: split enemy constants out of rts/game/constants.ts into constantsEnemy.ts, re-exported for no behavior change (#514).
- CI: bump the Playwright container image to v1.66.0 in the journeys and live-crawl workflows to match the pinned `@playwright/test` 1.66.0 (browser revision mismatch broke the nightly run).
- CI: add PR and weekly full-history Semgrep/Gitleaks scans through the pinned shared security workflow.
- Refactor: split four remaining RTS files over 1,000 lines with no behaviour or visual change (#474). `RTSMap` moves its damage log, alert, save, achievement, revive, respawn, demo minimap logic into `components/rts/hooks/` and its map command bar wiring into `map/RTSMapCanvas` `hud/CommandBar`; `BuildingsLayer` draws building type from `map/buildings/`; issues filed closed.

# Changelog

## Unreleased

- Pin setup-node v7.2.0 (Node 24 action runtime), keep project Node 26.15.1 and disable automatic package caching. AF-TECH-001 awaits a warning-free remote run.
- Check pushes to main and feat/**, pull requests to main and manual dispatch. Cancel obsolete runs per workflow and ref.
- Document separate verification of the exact foundation and integrated engine before annotated tags. Neither version is tagged here.

- Added the v0.3 simulation engine, typed results and per-stage traces independently of React.
- Added validation, score, fingerprint, session isolation, replay and failure regressions using synthetic examples.
- Kept the browser preview and direct dependencies unchanged.

## 0.1.0 candidate — Foundation accepted 2026-12-24

- Added the bilingual preview, strict TypeScript configuration, two Vitest cases and conditional CI.
- Recorded the npm lockfile and verified all twelve direct versions against the installation.
- Applied Prettier formatting to the CSS and TypeScript configuration.
- Recorded owner verification of the private push, CI, desktop, mobile and both languages at a012c94. Integration and tagging are pending.

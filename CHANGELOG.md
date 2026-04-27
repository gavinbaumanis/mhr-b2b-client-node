# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] — 2026-05-01

### Added

- npm workspace layout at the repository root (`src`, `src/pdf`) with root **`package.json`** scripts: **`postinstall`** and **`pretest`** run **`npm rebuild libxmljs2`**; **`npm run test:smoke`** runs that rebuild then **`scripts/smoke-test.js`**; **`npm run rebuild:native`** aliases the rebuild; **`setup`**, **`test`**, **`verify:deps`**, **`audit:scripts`** as documented in the README. **`src/package.json`** includes its own **`postinstall`** **`npm rebuild libxmljs2`** so installing only under **`src/`** still matches the active Node ABI.
- `src/date-util.js` helpers using **date-fns** for HL7-style and ISO date formatting.
- Automated tests under `tests/` (`node:test`): date utilities, CDA generation samples, HL7 helpers, MIME multipart parsing; `scripts/run-tests.js` discovers `*.test.js`.
- `scripts/smoke-test.js` and `npm run test:smoke` for async pathology and diagnostic imaging CDA checks.
- `npm run verify:deps` to match third-party `require()` usage under `src/` with `src/package.json` dependencies.
- `npm run audit:scripts` to review install-time lifecycle scripts under `node_modules`.
- `CHANGELOG.md` (this file).
- `SECURITY.md` and README security pointer for public hosting.
- `.gitattributes` and `.editorconfig` so text files use consistent **LF** line endings on Windows, macOS, and Linux.
- Tests

### Changed

- Date and time handling uses **date-fns** instead of Moment.js (`src/date-util.js` and call sites).
- HTTP client paths use Node **`https`** instead of the deprecated **`request`** package where applicable.
- Target **Node.js 24.x** (`engines`: `>=24 <25`; `.nvmrc` pins **24.15.0**).
- README and bundled font README rewritten for clearer, natural-language onboarding (certificates, Quick Start, native addon notes).
- **`.gitignore`:** secrets and env patterns, OS cruft, logs/coverage, Node artefacts (e.g. `.eslintcache`, `dist/`, pnpm logs); dropped the NuGet **`**/packages/\*`** rule so a future JavaScript **`packages/`\*\* workspace layout would not be ignored by mistake.
- Workspace lockfiles hoisted to the repository root **`package-lock.json`**; per-workspace **`src/package-lock.json`** and **`src/pdf/package-lock.json`** removed in favour of the single root lockfile.

### Fixed

- **libxmljs2** ABI mismatches when switching Node versions: lifecycle scripts rebuild the addon automatically in normal workflows (details under **Added** above).

### Removed

- Misconfigured `src/sample/.npmrc` (invalid `cafile` path; not required for documented workflows).
- Unused Open Sans vendor files `.travis.yml` and `requirements.txt` under `src/pdf/fonts/opensans/`.
- Unused direct dependencies trimmed from **`src/package.json`** where nothing under **`src/`** imported them (**`ws`**, **`memfs`**, **`http-message-parser`**, **`atob`**)

### Security

- Dependency tree audited and cleaned toward a minimal direct set; run `npm audit` after install for current advisories.

## [1.0.0]

Initial version

# My Health Record B2B Client (Node.js)

**Current release: 2.0.0**

This repo is an example Node.js library for integrating with Australia’s My Health Record (B2B) and for generating CDA documents. Treat it as sample and test code rather than a hardened production service.

## Prerequisites

### 1. Git

[Git downloads](https://git-scm.com/downloads). Clone this repository.

### 2. Node.js 24.x and npm

- Install Node **24.x** from [nodejs.org](https://nodejs.org/) **or** use a version manager:
  - **Unix / macOS:** [nvm](https://github.com/nvm-sh/nvm) — from the repo root, **`24.15.0`** is pinned in **`.nvmrc`**; run `nvm install` then `nvm use`, then **`node -v`** should show **`v24.15.0`** (or another **24.x**).
  - **Windows:** [nvm-windows](https://github.com/coreybutler/nvm-windows) — install the same **`.nvmrc`** line if you use it.

If **`node -v`** is not a **24.x** release, fix your **`PATH`** (another Node install may win) or switch versions with your version manager.

### 3. Native build tools (`libxmljs2`)

The **`myhealthrecord`** workspace depends on **`libxmljs2`**, a **native addon**. **`npm install`** runs **`npm rebuild libxmljs2`** in **`postinstall`**. That invokes **node-gyp** and a **C++ toolchain**. You need the pieces below **on the machine where you run `npm install`**, not only on CI.

| OS | Install before `npm install` |
|----|-------------------------------|
| **Windows** | Install [**Visual Studio Build Tools**](https://visualstudio.microsoft.com/visual-cpp-build-tools/) (or full Visual Studio) with workload **Desktop development with C++** (MSVC, Windows SDK). Install [**Python 3**](https://www.python.org/downloads/) (64-bit) and ensure **`python`** or **`py`** is on **`PATH`**—node-gyp expects it. |
| **macOS** | Install **Xcode Command Line Tools:** `xcode-select --install` |
| **Linux** (Debian/Ubuntu-style) | `sudo apt update && sudo apt install -y build-essential python3`. If compile errors mention **libxml** or missing headers, also install **`libxml2-dev`** (package name may differ on Fedora/RHEL). |

After installing the toolchain, from the **repository root** run:

```bash
npm install
```

Do **not** use **`npm install --ignore-scripts`** for a normal setup; that skips **`postinstall`** and leaves **libxmljs2** in a bad state.

You only need **OpenSSL** on the machine if you convert certificates for **live** integration (see [Certificates](#certificates)), not for **`npm install`**.

## Quick Start

From the repository root:

```bash
npm install
npm test
npm run test:smoke
```

Or install workspaces explicitly, then run the same checks:

```bash
npm run setup
npm test
npm run test:smoke
```

After a successful run, **`npm test`** finishes with exit code **0** and prints test output from Node’s built-in runner. **`npm run test:smoke`** ends with:

```text
smoke ok
```

Together, those steps confirm dependencies are installed, automated tests pass, and the sample async CDA generation path works (`scripts/smoke-test.js`).

To scan dependency packages for install-time scripts that deserve a quick review, run **`npm run audit:scripts`** after **`npm install`**.

### Running from a copied `src/` folder only

Third-party packages are listed in **`src/package.json`** (including **pdfkit**, which PDF generation under **`src/pdf/`** needs). You can copy **`src/`** elsewhere and run **`npm install --omit=dev`** inside it without the separate **`pdf`** workspace package. Installing from the **repo root** still uses npm workspaces (**`src`** and **`src/pdf`**) and hoists dependencies as npm normally does.

To check that every non-relative `require()` under **`src/`** has a matching dependency entry, run **`npm run verify:deps`** after install.

### Native XML library (`libxmljs2`)

**libxmljs2** must match your Node version. After **`npm install`**, **`postinstall`** runs **`npm rebuild libxmljs2`**. The same hook exists in **`src/package.json`** when you install **only** the **`src/`** tree.

**`npm test`** and **`npm run test:smoke`** run **`npm rebuild libxmljs2`** again before executing, so after **`nvm use`** you still get the right binary without a full reinstall.

If **`npm install` fails during `postinstall`**, complete **step 3** under [Prerequisites (fresh machine)](#prerequisites-fresh-machine) first.

If loads fail with **NODE_MODULE_VERSION** / wrong Node: align **`node -v`** with **`.nvmrc`**, avoid **`npm install --ignore-scripts`**, run **`npm run rebuild:native`**, or delete **`node_modules`** and run **`npm install`** again.

## What `npm test` covers

- **`src/date-util.js`** — date formatting helpers (`tests/date-util.test.js`)
- Pathology and diagnostic imaging CDA XML plus metadata using sample data (`tests/cda-generation.test.js`)
- HL7 XON/XCN helpers (`tests/hl7.test.js`)
- MIME multipart attachment parsing (`tests/mime-multipart.test.js`)

Tests are run with **`node --test`** via **`scripts/run-tests.js`**.

## What `npm run test:smoke` covers

The smoke script loads the library and sample documents from **`src/sample/entities/documents.js`**, generates pathology and diagnostic imaging CDAs asynchronously, and checks that both produce non-empty XML (`scripts/smoke-test.js`). It assumes **`npm install`** completed successfully; missing native modules fail as soon as something tries to load them.

## Certificates

### Local smoke and testing

No certificates are required. The project uses safe placeholders so local flows work without real PEM files.

### Live external integration

Use real NASH certificates. Example commands to extract PEM material from a PKCS#12 bundle (adjust paths and **`-passin`** for your `.p12`):

```bash
openssl pkcs12 -in fac_sign.p12 -out fac_sign_nash_org_with_attributes.public.pem -clcerts -nokeys -passin pass:Pass-123
openssl pkcs12 -in fac_sign.p12 -out fac_sign_nash_org_with_attributes.private.pem -nocerts -nodes -passin pass:Pass-123
```

Optionally you can normalize to another filename (not used by the default samples), for example:

`openssl x509 -in fac_sign_nash_org_with_attributes.public.pem -out fac_sign_nash_org.public.pem`

Put files here:

- `src/sample/entities/certificates/`
- `src/sample/entities/certificates/certificate_authorities/`

Filenames expected by the sample configuration:

- `src/sample/entities/certificates/fac_sign_nash_org_with_attributes.private.pem`
- `src/sample/entities/certificates/fac_sign_nash_org_with_attributes.public.pem`
- `src/sample/entities/certificates/certificate_authorities/certificates_chain.pem`

## Configuration files you may edit

- `src/sample/entities/product/index.js`
- `src/sample/entities/user/index.js`
- `src/sample/entities/provider-organisations.js`

## TODO

- [open] More filtering options on `getDocumentList`
- [open] Implement remove document flow
- [open] Improve MIME multipart support for MTOM/XOP
- [open] Broaden support for additional upload document types
- [open] Filter document-based views from document list responses
- [open] Permit date filters as parameters for `getView`
- [open] Support HRO
- [open] Support client-selected view response types (for stylesheet-driven XML rendering)
- [resolved] Replace `request` with native `https`
- [resolved] Replace `moment` with `date-fns` (see `src/date-util.js`)

## Security

Do not commit real NASH keys, live certificates, or production patient data. See **[`SECURITY.md`](SECURITY.md)** for expectations and vulnerability reporting.

## License

See **`LICENSE.txt`**.

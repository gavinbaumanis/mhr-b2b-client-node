# Security

## Reporting vulnerabilities

Please report security issues responsibly through your organisation’s usual channel with the Australian Digital Health Agency / maintainers of this repository, rather than filing a public issue that discloses exploitation details before a fix exists.

For general defects (not sensitive), use GitHub issues per [CONTRIBUTING.md](CONTRIBUTING.md).

## Credentials and certificates

This repository intentionally uses **sample data**, **placeholder PEM strings**, and **public test CA chains** where needed for local smoke flows. Do **not** replace placeholders with production NASH keys, IHIs, real patient data, or live organisation certificates and commit them to git.

Treat `openssl` examples in [README.md](README.md) as templates: use your own passwords and paths locally; do not paste secrets into docs or sample files.

# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 0.1.x / `main` | Yes |

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Instead, report vulnerabilities privately via:
- GitHub **Security Advisories** (Private Vulnerability Reporting) on `amrholmes/wardfolio-lab`, or
- Email: `raizeletrama84@gmail.com`

Please include steps to reproduce, affected files, and potential impact. We aim to acknowledge reports within 72 hours.

## Security Scope & Boundaries

- **Local-first design:** The server binds to `127.0.0.1:4160` by default.
- **Secret handling:** Provider credentials such as `XAI_API_KEY` must remain server-side and must never be transmitted to the browser.
- **Educational & synthetic data only:** `wardfolio-lab` is for software development, LLM citation evaluation, and educational prototypes using synthetic cases only. Do not deploy with real patient data (PHI) or use for clinical decision-making.

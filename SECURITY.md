# Security Policy

## Supported versions

Security fixes are evaluated against the latest source on the project's default branch. No binary release is currently designated as supported.

## Reporting a vulnerability

Please do not report security vulnerabilities in a public issue. If GitHub private vulnerability reporting is enabled for this repository, use it. Otherwise contact the maintainer through one of the GHOST GAMING profiles linked in the README and request a private security contact route. Do not post exploit details or credentials publicly.

Include the affected version or commit, impact, reproduction steps, and any suggested mitigation. Do not attach API tokens, `.env` files, private user data, or copyrighted media.

## Credential handling

- Keep `.env` local; Git ignores it.
- Use `.env.example` only as a placeholder template.
- If a credential was committed or shared, revoke and replace it immediately. Removing it from the latest revision does not remove it from Git history.
- Do not place secrets in screenshots, issue reports, source code, or build artifacts intended for distribution.

## Scope

Report vulnerabilities in the desktop application, its Electron IPC boundary, local file handling, downloads, or credential handling. Issues in third-party services should be reported to their respective maintainers.

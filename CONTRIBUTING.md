# Contributing to GHOST CINEMA

Thanks for your interest in contributing. GHOST CINEMA is licensed under the MIT License. Contributions are accepted under the same terms unless stated otherwise.

## Before making a change

1. Open an issue describing the bug or improvement, or coordinate with the maintainer.
2. Keep the existing Electron, React, and Vite architecture unless a change has a clear technical need.
3. Do not include API tokens, `.env` files, private data, unauthorized media links, or media assets you do not have rights to distribute.
4. Keep renderer access to Electron capabilities behind the existing preload bridge and validated IPC.

## Development

Requirements: Windows x64, Node.js LTS, and npm.

```powershell
npm install
Copy-Item .env.example .env
```

Set your own `TMDB_READ_ACCESS_TOKEN` in `.env`, then run:

```powershell
npm run dev
```

Before submitting, run `npm run build` and describe what you checked. Do not include build output or `node_modules` in a change.

## Pull requests

- Keep each change focused and explain its user-facing effect.
- Include steps to reproduce and verify bug fixes.
- Add genuine screenshots for visible UI changes where useful; remove private or sensitive information first.
- Note any known limitations and avoid claiming support for features not implemented.

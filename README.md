# GHOST CINEMA

![Windows](https://img.shields.io/badge/platform-Windows%20x64-0078D4?logo=windows&logoColor=white) ![Electron](https://img.shields.io/badge/Electron-33-47848F?logo=electron&logoColor=white) ![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white) [![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**GHOST CINEMA** is a Windows desktop movie discovery and personal media library application created by **GHOST GAMING**. It brings catalogue browsing, title search, watchlists, Kenya streaming availability, local video playback, and download management into one Electron app.

GHOST CINEMA is licensed under the MIT License. You may use, modify, distribute, and commercially use the project under the terms in [LICENSE](LICENSE).

## Screenshots

Screenshots are not included yet. Add genuine application screenshots to [`screenshots/`](screenshots/) before publishing, and update this section with the filenames and captions. Do not include API credentials, personal data, or content you do not have rights to share.

## Features

- Browse the Home and Discover catalogue and search movie and TV metadata through TMDB.
- View title information and save or remove titles from a persistent watchlist.
- Check TMDB-reported streaming availability for Kenya and follow the availability link to JustWatch.
- Choose a local folder, scan compatible video files, and play local media in the built-in player.
- Use playback controls including seeking, volume, playback speed, fullscreen, and subtitle tracks where supported by the media file.
- Save local playback progress and resume playback.
- Manage downloads and playback of managed downloaded files.
- Keep application data in Electron's per-user writable data directory when packaged.

**Streaming availability is informational.** TMDB does not provide movie streams. The app does not scrape subscription services or bypass DRM. Remote streaming requires a source that the user is authorized to access and a supported integration.

## Technology

| Area | Technology |
| --- | --- |
| Desktop runtime | Electron 33 |
| User interface | React 18, JavaScript, CSS |
| Frontend build | Vite 6 |
| Catalogue metadata | TMDB API |
| Icons | Lucide React |
| Packaging | electron-builder, Windows NSIS and portable targets |
| Supporting tools | dotenv, concurrently, wait-on |

Versions are declared in [`package.json`](package.json) and [`package-lock.json`](package-lock.json).

## Architecture

- `electron/main.cjs` owns the desktop window, filesystem operations, TMDB requests, library scanning, and download management.
- `electron/preload.cjs` exposes a narrow `window.ghostCinema` API with `contextBridge` and named IPC calls.
- `src/` contains the React renderer and interface.
- Vite emits the frontend into `dist/`; electron-builder packages the app for Windows.
- Packaged user data is stored under Electron `app.getPath('userData')`, outside the installation directory and ASAR archive.

The renderer is expected to run with Electron's context isolation enabled and Node integration disabled. Review the current Electron configuration and security notes before distributing builds.

## Requirements

For running from source:

- Windows x64
- Node.js LTS and npm
- A TMDB Read Access Token for catalogue requests

The packaged application is intended to include Electron and does not require Node.js on the target computer. Installer and portable binaries are not currently committed or verified; build them locally using the instructions below.

## Install and run from source

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` and set `TMDB_READ_ACCESS_TOKEN` to your own TMDB Read Access Token, then launch the development app:

```powershell
npm run dev
```

Never put a real token in source code or commit `.env`. If you do not configure the token, catalogue and provider requests will return configuration errors. Local media features do not use TMDB.

## TMDB configuration

The app reads `TMDB_READ_ACCESS_TOKEN` from the development `.env` file. In packaged builds it looks for a user-provided `.env` in Electron's user data directory. See [`.env.example`](.env.example) for the placeholder format.

TMDB attribution notice:

> This product uses the TMDB API but is not endorsed or certified by TMDB.

See TMDB's [API FAQ and attribution requirements](https://developer.themoviedb.org/docs/faq) and [logo and attribution guidance](https://www.themoviedb.org/about/logos-attribution). TMDB owns its service, API, logos, and supplied data and images. The required notice should also appear in an appropriate in-app credits/about location before distribution.

## Windows installer and portable app

The repository currently contains no completed installer or portable executable. To create them, use a Windows x64 development machine with network access available to Electron Builder's required packaging downloads:

```powershell
npm run dist
npm run dist:portable
```

The expected outputs are written to `release/`. The installer is configured as an NSIS installer with a selectable install directory, shortcuts, an uninstaller, and a launch-after-install option. The portable build runs without installation. Neither binary has been verified as a release artifact yet.

## Build from source

```powershell
npm install
npm run build
```

To package both Windows targets in one run:

```powershell
npm run dist:all
```

Build output in `dist/` and `release/` is intentionally excluded from Git. A first packaging run may need to download Electron Builder tooling.

## Project layout

```text
.
├── build/                 # Windows application icon and build resources
├── electron/              # Electron main process and preload bridge
├── screenshots/           # Add genuine screenshots before publication
├── src/                   # React renderer and styles
├── .env.example           # Safe TMDB environment variable template
├── index.html             # Vite renderer entry point
├── package.json           # Scripts, dependencies, and packaging config
└── vite.config.js          # Vite configuration
```

## Developer

GHOST CINEMA is created by **GHOST GAMING**. GHOST GAMING creates software, gaming, and technology projects.

### Connect with GHOST GAMING

- [Instagram](https://www.instagram.com/williamjinx49/)
- [TikTok](https://www.tiktok.com/@williamtheghost1)
- [YouTube](https://www.youtube.com/@WilliamJinx)
- [X](https://x.com/willia37729)
- [Threads](https://www.threads.com/@williamjinx49)

These links were taken from the application source.

## Third-party acknowledgements

Direct third-party packages in `package.json` carry their own licenses:

| Component | License / terms |
| --- | --- |
| Electron, React, React DOM, Vite, electron-builder, concurrently, wait-on | MIT |
| Lucide React | ISC |
| dotenv | BSD 2-Clause |
| TMDB API and supplied catalogue data/images | TMDB API terms and attribution requirements; not a software package |
| Google Fonts used by the interface | Font-specific licenses and Google Fonts service terms |

- [Electron](https://www.electronjs.org/), [React](https://react.dev/), [Vite](https://vite.dev/), [Lucide](https://lucide.dev/), [dotenv](https://github.com/motdotla/dotenv), [electron-builder](https://www.electron.build/), [concurrently](https://github.com/open-cli-tools/concurrently), and [wait-on](https://github.com/jeffbski/wait-on) are third-party projects; their upstream notices and licenses apply.
- [TMDB](https://www.themoviedb.org/) supplies catalogue metadata and provider availability through its API. This product is not endorsed or certified by TMDB. See the [API FAQ and attribution requirements](https://developer.themoviedb.org/docs/faq).

Names, marks, artwork, and media remain the property of their respective owners. The GHOST CINEMA license applies only to original project content licensed by GHOST GAMING; it does not relicense third-party packages, APIs, fonts, trademarks, artwork, or media. Consult their original license files and terms when redistributing them.

## Contributing

Contributions are welcome under the project's MIT License. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. Keep credentials out of commits and do not add unauthorized media sources, DRM circumvention, or copyrighted media assets.

## Bug reports

Report reproducible issues through the GitHub repository's Issues page once the project has been published. Include Windows version, app version or commit, steps to reproduce, expected behavior, and relevant sanitized logs. Never attach `.env` files, tokens, private user data, or copyrighted media.

## Security

Please read [SECURITY.md](SECURITY.md) before reporting a vulnerability. Do not include credentials or private media in public reports.

## License

GHOST CINEMA original code is licensed under the MIT License. The license permits use, modification, distribution, and commercial use, subject to its notice and warranty terms. Third-party dependencies and services retain their own licenses and terms; this project license does not replace them. See [Third-party acknowledgements](#third-party-acknowledgements).

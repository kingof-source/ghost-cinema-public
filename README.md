# GHOST CINEMA — starter build

A Windows desktop movie-discovery application built with Electron, React and Vite.

## Requirements
- Windows 10/11, 64-bit
- Node.js LTS (includes npm)
- A TMDB API Read Access Token for live search

## Run locally
1. Extract this project.
2. Open PowerShell in the `GHOST-CINEMA` folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Add your TMDB Read Access Token to `.env`.
6. Run `npm run dev`.

Without a token, the interface still opens and displays sample titles, but live search will show a configuration message.

## Build the Windows installer
Run `npm run dist:win`. The installer will be created in the `release` folder.

## Current implementation
- Electron desktop shell with context isolation and sandboxing.
- React discovery interface.
- TMDB multi-search for movies and TV shows.
- Sample catalog fallback for UI development.

## Next implementation stages
1. Add movie detail endpoints, genres, trending and recommendations.
2. Add Watchmode provider availability with country selection and official provider links.
3. Add SQLite watchlist and viewing history.
4. Add a curated catalog of authorized free video sources and playback.
5. Add permitted offline downloads, progress tracking and download management.
6. Add settings, app icon, error handling and installer testing.

## API and content notes
TMDB and Watchmode require their own API credentials and are subject to their respective terms, attribution and usage restrictions. Watchmode reports where a title is available; it does not provide the video stream. Only integrate playback and downloads for content that is public domain, creator-authorized, or otherwise licensed for that use.

Do not commit `.env` or publish API credentials in the application source. This starter uses a local development environment variable; a public release should use an appropriate backend or secure credential strategy.

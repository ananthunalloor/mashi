# Mashi

Mashi is an offline app for voice notes and Markdown notes.
The name comes from the Malayalam word for "ink".

Stack: Tauri v2, React, TypeScript, Vite, Tailwind CSS v4.

## Requirements

- Node.js 22.12 or later
- Rust 1.85 or later (install with `rustup`)
- The Tauri system packages for your computer: <https://tauri.app/start/prerequisites/>

## Commands

| Command               | Result                                |
| --------------------- | ------------------------------------- |
| `npm ci`              | Installs the dependencies.            |
| `npm run tauri dev`   | Starts the desktop app for tests.     |
| `npm run build`       | Checks the types and builds the UI.   |
| `npm run tauri build` | Makes a release build of the app.     |

The Android project is not in the repository yet.

## Folders

| Folder                    | Contents                          |
| ------------------------- | --------------------------------- |
| `src/`                    | React user interface              |
| `src/components/`         | Shared UI components              |
| `src/styles/tokens.css`   | Colors, fonts, type and radius    |
| `src-tauri/`              | Rust core and Tauri configuration |
| `docs/`                   | Specifications and product backlog |

See [BACKLOG.md](BACKLOG.md) for the changes needed and made.

## Rules

- The app does not load files from the internet at run time. Put fonts and icons in the app.
- The only network use is the model download at first launch (not made yet).
- Tailwind CSS v4 needs Android System WebView 111 or later.

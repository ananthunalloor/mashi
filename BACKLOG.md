# Mashi change backlog

This file records the changes that are necessary and the changes that are made.
For feature ideas and their priority, see [the product backlog](docs/mashi_product_backlog.md).

## How to use this file

- Each patch must update this file.
- Status: `Open`, `In progress`, `Blocked`.
- When a change is complete, move its row to **Changes made**. Add the date.
- Add new problems and requests to **Fixes and requests**.
- Do not use an ID number again.

## Changes needed

### Fixes and requests

| ID  | Change                                                                    | Status |
| --- | ------------------------------------------------------------------------- | ------ |
| F-2 | Add the v3 design system and the HTML screen designs to `docs/`.          | Open   |
| F-3 | Replace the default Tauri app icon (part of T-25).                        | Open   |
| F-5  | Desktop builds use the processor functions of the build computer. Set a portable target before release. | Open |
| F-6  | Test the Windows setup and build scripts on a Windows computer.           | Open   |
| F-7  | Note cards: swipe left to delete, swipe right to share (with T-10).        | Open   |
| F-8  | Note cards: show "Voice Note" and "AI Fixed" badges (with T-17).           | Open   |
| F-9  | Search: highlight the found words and use SQLite FTS5 (product backlog P1). | Open |
| F-10 | Editor: a typed line that starts with `# ` or `1. ` (for example, pasted text) opens as a heading or list. | Open |
| F-11 | Editor: test on Android that the keyboard does not cover the cursor.       | Open   |

### Tasks

Do the tasks in this order.

| ID   | Task                                                                                | Status |
| ---- | ----------------------------------------------------------------------------------- | ------ |
| T-9  | Editor toolbar: bold, bullet list, checklist                                        | Open   |
| T-10 | Share as plain text                                                                 | Open   |
| T-11 | Export and share as `.md` or `.txt` file (Android `FileProvider`)                   | Open   |
| T-12 | Read aloud: TTS, remove Markdown symbols, playback bar                              | Open   |
| T-13 | Model manager: download, resume, SHA-256 check, progress                            | Open   |
| T-14 | First-launch screen with "Skip for now"                                             | Open   |
| T-15 | Grammar fix engine: load, unload, text chunks                                       | Open   |
| T-16 | "Fix Grammar" button and "Undo AI Fix"                                              | Open   |
| T-17 | Revision history: Copy Raw, Copy Fixed, Restore                                     | Open   |
| T-18 | Audio capture (16 kHz mono) and microphone permission                               | Open   |
| T-19 | Capture Raw mode with Whisper                                                       | Open   |
| T-20 | Voice activity detection and Live Fix mode                                          | Open   |
| T-21 | Deep link `mashi://record`                                                          | Open   |
| T-22 | Home screen widget                                                                  | Open   |
| T-23 | Settings screen                                                                     | Open   |
| T-24 | Reliability: audio recovery, custom words, RAM checks, error states                 | Open   |
| T-25 | App icon, release build and signing                                                 | Open   |

## Changes made

| Date       | ID  | Change |
| ---------- | --- | ------ |
| 2026-12-28 | T-1 | Project setup: Tauri v2, React, TypeScript, Tailwind CSS v4, design tokens, offline fonts, app shell. |
| 2026-12-28 | -   | Added this backlog file. |
| 2026-12-28 | F-1 | README: added the Linux system packages. |
| 2026-12-28 | T-2 | Added the Android project and the Android steps in the README (APK not yet built). |
| 2026-12-28 | T-3 | Added both AI engines and a temporary status view. Linux test passed. |
| 2026-12-28 | T-4 | SQLite database `mashi.db`, first migration, note and revision functions with tests. |
| 2026-12-29 | T-2 | Debug APK built in WSL, installed and tested on an Android phone. |
| 2026-12-29 | T-3 | The build with both AI engines works on Android. |
| 2026-12-29 | F-4 | Linux and Windows packages include the speech library (tested on Linux only). |
| 2026-12-29 | -   | Added setup and build scripts for Linux, WSL, Android and Windows. |
| 2026-12-29 | T-5 | Button, icon button and card. Lucide icons. Theme button (system, light, dark). |
| 2026-12-29 | T-6 | Home screen with note list, new note and delete. Removed the temporary engine status view. |
| 2026-12-29 | T-7 | Search in note titles and text on the home screen. |
| 2026-12-29 | T-8 | TipTap Markdown editor with title, word count and autosave. The Android back button closes a note. |

## Decisions

| Date       | Decision |
| ---------- | -------- |
| 2026-12-28 | The UI framework is React. |
| 2026-12-28 | Colors and fonts come from the v3 design system (burnt orange and emerald). |
| 2026-12-28 | The speech engine is a separate library (`mashi-stt`). The grammar engine is linked into the app. |

## Risks

- `whisper-rs` and `llama-cpp-2` contain different versions of `ggml` (confirmed: the link fails). The separate speech library solves this on Linux and Android. It is not tested on Windows.

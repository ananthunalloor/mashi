# Mashi

Mashi is an offline app for voice notes and Markdown notes.
The name comes from the Malayalam word for "ink".

Stack: Tauri v2, React, TypeScript, Vite, Tailwind CSS v4.

## Requirements

- Node.js 22.13 or later
- Rust 1.85 or later (install with `rustup`)
- The Tauri system packages for your computer: <https://tauri.app/start/prerequisites/>

### Linux system packages

Without these packages, the Rust build fails (for example, `gobject-2.0` not found).

Ubuntu or Debian:

```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev \
  cmake clang libclang-dev
```

Fedora:

```bash
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file \
  libappindicator-gtk3-devel librsvg2-devel libxdo-devel
sudo dnf install cmake clang clang-devel
sudo dnf group install "c-development"
```

Arch or Manjaro:

```bash
sudo pacman -S --needed webkit2gtk-4.1 base-devel curl wget file openssl \
  appmenu-gtk-module libappindicator-gtk3 librsvg cmake clang
```

## Setup and build scripts

| System          | Setup (one time)                    | Build                              | Result          |
| --------------- | ----------------------------------- | ---------------------------------- | --------------- |
| Linux desktop   | `./scripts/setup-linux.sh`          | `./scripts/build-linux.sh`         | `.deb` package  |
| Android (Linux, WSL) | `./scripts/setup-linux.sh --android` | `./scripts/build-linux.sh android` | Debug APK   |
| Windows desktop | `scripts\setup-windows.ps1`        | `scripts\build-windows.ps1`        | `.exe` installer |

Run a PowerShell script with this command:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1
```

- For a different Linux package, run `./scripts/build-linux.sh desktop --bundles rpm`.
- Use the scripts for desktop packages. A plain `npm run tauri build` does not put the speech library in the package.
- A desktop build uses the processor functions of the computer that builds it. It can fail to run on an older computer.
- Linux needs Node.js 22.13 or later before the setup.

## Commands

| Command               | Result                                |
| --------------------- | ------------------------------------- |
| `npm ci`              | Installs the dependencies.            |
| `npm run tauri dev`   | Starts the desktop app for tests.     |
| `npm test`            | Runs the user interface tests.        |
| `npm run build`       | Checks the types and builds the UI.   |
| `npm run tauri build` | Makes a release build of the app.     |

## Android

The Android project is in `src-tauri/gen/android`. Do not run `tauri android init` again.

### Setup (one time)

1. Install Android Studio.
2. In the SDK Manager, install: Android SDK Platform 37, Platform-Tools, Build-Tools,
   Command-line Tools and NDK (Side by side).
3. Set the environment variables. This example is for Linux:

   ```bash
   export JAVA_HOME=/opt/android-studio/jbr
   export ANDROID_HOME="$HOME/Android/Sdk"
   export NDK_HOME="$ANDROID_HOME/ndk/$(ls -1 "$ANDROID_HOME/ndk" | sort -V | tail -1)"
   export ANDROID_NDK="$NDK_HOME"
   export ANDROID_NDK_HOME="$NDK_HOME"
   ```

4. Add the Rust targets:

   ```bash
   rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
   ```

5. Install the tool that builds the speech library. Your computer also needs
   CMake and Clang (see the Linux system packages).

   ```bash
   cargo install cargo-ndk --locked
   ```

### Run

Connect a phone with USB debugging set to on, then:

```bash
npm ci
npm run tauri android dev
```

To make a debug APK for a 64-bit ARM phone:

```bash
npm run tauri android build -- --debug --apk --target aarch64
```

The first build compiles the two AI libraries and can take many minutes.
If the Tauri tool stops while it waits for the dev server, run the command again.

## AI engines

| Engine  | Library                  | Location                      |
| ------- | ------------------------ | ----------------------------- |
| Grammar | llama.cpp (`llama-cpp-2`) | Linked into the app           |
| Speech  | whisper.cpp (`whisper-rs`) | Separate library, `mashi-stt` |

The two libraries contain different versions of `ggml`, so one binary cannot
link both. `scripts/build-stt.mjs` builds `mashi-stt` before each Tauri build.

To test on your computer:

```bash
cd src-tauri
cargo build -p mashi-stt
cargo test -p mashi
```

## Folders

| Folder                    | Contents                          |
| ------------------------- | --------------------------------- |
| `src/`                    | React user interface              |
| `src/components/`         | Shared UI components              |
| `src/theme/`              | Light, dark and system theme      |
| `src/db/`                 | Database functions for notes      |
| `src/editor/`             | Markdown editor and autosave      |
| `src/notes/`              | Home screen and note cards        |
| `src-tauri/migrations/`   | Database schema changes           |
| `src/styles/tokens.css`   | Colors, fonts, type and radius    |
| `src-tauri/`              | Rust core and Tauri configuration |
| `src-tauri/gen/android/`  | Android project                   |
| `src-tauri/stt/`          | Speech library (whisper.cpp)      |
| `scripts/`                | Build scripts                     |
| `docs/`                   | Specifications and product backlog |

See [BACKLOG.md](BACKLOG.md) for the changes needed and made.

## Rules

- The app does not load files from the internet at run time. Put fonts and icons in the app.
- The only network use is the model download at first launch (not made yet).
- Tailwind CSS v4 needs Android System WebView 111 or later.

#!/usr/bin/env bash
# Installs the tools to build Mashi on Linux or WSL.
# Usage: ./scripts/setup-linux.sh [--android]
set -euo pipefail

NDK_VERSION="29.0.14206865"
CMDLINE_TOOLS_ZIP="commandlinetools-linux-15859902_latest.zip"

android=false
case "${1:-}" in
  "") ;;
  --android) android=true ;;
  *) echo "Usage: $0 [--android]" >&2; exit 2 ;;
esac

say() { printf '\n==> %s\n' "$*"; }

say "Installing system packages"
if command -v apt-get >/dev/null; then
  sudo apt-get update
  sudo apt-get install -y libwebkit2gtk-4.1-dev build-essential curl wget file unzip \
    libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev cmake clang libclang-dev
  if $android; then sudo apt-get install -y openjdk-21-jdk; fi
elif command -v dnf >/dev/null; then
  sudo dnf install -y webkit2gtk4.1-devel openssl-devel curl wget file unzip rpm-build \
    libappindicator-gtk3-devel librsvg2-devel libxdo-devel cmake clang clang-devel
  sudo dnf group install -y "c-development"
  if $android; then sudo dnf install -y java-21-openjdk-devel; fi
elif command -v pacman >/dev/null; then
  sudo pacman -Syu --needed --noconfirm webkit2gtk-4.1 base-devel curl wget file unzip openssl \
    appmenu-gtk-module libappindicator-gtk3 librsvg cmake clang
  if $android; then sudo pacman -S --needed --noconfirm jdk21-openjdk; fi
else
  echo "This script supports apt, dnf and pacman only. See README.md." >&2
  exit 1
fi

say "Checking Rust"
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env"
if ! command -v rustup >/dev/null; then
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
  . "$HOME/.cargo/env"
fi

say "Checking Node.js"
if ! node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)' 2>/dev/null; then
  echo "Install Node.js 22.13 or later (for example with nvm), then run this script again." >&2
  exit 1
fi

if $android; then
  say "Installing the Android tools"
  export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
  JAVA_HOME="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"
  # Use Java 21 when the computer has more than one Java version.
  for dir in /usr/lib/jvm/*21*; do
    if [ -x "$dir/bin/javac" ]; then JAVA_HOME="$dir"; break; fi
  done
  export JAVA_HOME

  sdkmanager="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
  if [ ! -x "$sdkmanager" ]; then
    tmp="$(mktemp -d)"
    wget -O "$tmp/tools.zip" "https://dl.google.com/android/repository/$CMDLINE_TOOLS_ZIP"
    unzip -q "$tmp/tools.zip" -d "$tmp"
    mkdir -p "$ANDROID_HOME/cmdline-tools"
    mv "$tmp/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest"
    rm -rf "$tmp"
  fi
  "$sdkmanager" --licenses
  "$sdkmanager" "platform-tools" "ndk;$NDK_VERSION"

  rustup target add aarch64-linux-android armv7-linux-androideabi \
    i686-linux-android x86_64-linux-android
  command -v cargo-ndk >/dev/null || cargo install cargo-ndk --locked

  env_file="$HOME/.config/mashi/android-env.sh"
  mkdir -p "$(dirname "$env_file")"
  cat >"$env_file" <<EOF
export JAVA_HOME="$JAVA_HOME"
export ANDROID_HOME="$ANDROID_HOME"
export NDK_HOME="$ANDROID_HOME/ndk/$NDK_VERSION"
export ANDROID_NDK="$ANDROID_HOME/ndk/$NDK_VERSION"
export ANDROID_NDK_HOME="$ANDROID_HOME/ndk/$NDK_VERSION"
export PATH="\$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools"
EOF

  case "${SHELL:-}" in
    */zsh) rc="${ZDOTDIR:-$HOME}/.zshrc" ;;
    *) rc="$HOME/.bashrc" ;;
  esac
  line='[ -f "$HOME/.config/mashi/android-env.sh" ] && . "$HOME/.config/mashi/android-env.sh"'
  grep -qxF "$line" "$rc" 2>/dev/null || printf '\n%s\n' "$line" >>"$rc"
  echo "Added the Android variables to $rc"
fi

say "Setup is complete. Open a new terminal, then run ./scripts/build-linux.sh"

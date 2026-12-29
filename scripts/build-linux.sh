#!/usr/bin/env bash
# Builds Mashi on Linux or WSL.
# Usage: ./scripts/build-linux.sh [desktop|android] [more "tauri build" options]
set -euo pipefail
cd "$(dirname "$0")/.."

target="${1:-desktop}"
[ $# -gt 0 ] && shift

[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env"
# The bundle configuration expects the default Rust output folder.
unset CARGO_TARGET_DIR

case "$target" in
  desktop)
    npm ci
    # The default is a .deb package. To change it, add: --bundles rpm
    [ $# -gt 0 ] || set -- --bundles deb
    npm run tauri build -- --config src-tauri/bundle/linux.json "$@"
    echo "Packages: src-tauri/target/release/bundle/"
    ;;
  android)
    env_file="$HOME/.config/mashi/android-env.sh"
    # shellcheck source=/dev/null
    [ -f "$env_file" ] && . "$env_file"
    : "${NDK_HOME:?Run ./scripts/setup-linux.sh --android first}"
    export ANDROID_NDK="${ANDROID_NDK:-$NDK_HOME}"
    export ANDROID_NDK_HOME="${ANDROID_NDK_HOME:-$NDK_HOME}"
    # A limit on parallel jobs prevents memory problems, mainly in WSL.
    export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-4}"
    npm ci
    npm run tauri android build -- --debug --apk --target aarch64 "$@"
    echo "APK files:"
    find src-tauri/gen/android/app/build/outputs/apk -name '*.apk'
    ;;
  *)
    echo "Usage: $0 [desktop|android]" >&2
    exit 2
    ;;
esac

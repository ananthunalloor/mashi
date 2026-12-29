// Builds the speech library (src-tauri/stt). Tauri runs this before each build.
import { spawnSync } from "node:child_process";

const release = process.argv.includes("--release");
const android = process.env.TAURI_ENV_PLATFORM === "android";

const abis = {
  aarch64: "arm64-v8a",
  armv7: "armeabi-v7a",
  x86_64: "x86_64",
  i686: "x86",
};

const args = ["build", "--package", "mashi-stt"];
if (release || android) args.push("--release");

if (android) {
  const abi =
    process.env.MASHI_ANDROID_ABI ?? abis[process.env.TAURI_ENV_ARCH] ?? "arm64-v8a";
  args.unshift(
    "ndk",
    "--target", abi,
    "--platform", "24",
    "--link-libcxx-shared",
    "--output-dir", "gen/android/app/src/main/jniLibs",
  );
}

const result = spawnSync("cargo", args, { cwd: "src-tauri", stdio: "inherit" });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);

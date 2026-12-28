# Mashi — Technical Architecture & Feature Specification
**Tauri v2 Offline AI Voice & Markdown Note App**

## 1. System Overview & Stack Summary
* **Project Name:** **Mashi**
* **Package / Bundle Identifier:** `app.mashi.notes` (or `com.mashi.notes`)
* **Custom Deep Link Scheme:** `mashi://` (e.g., `mashi://record`)
* **Application Framework:** **Tauri v2** (Rust core + native OS WebView frontend).
* **Target Platforms:**
  * **Phase 1:** Android (`aarch64-linux-android` via Android NDK).
  * **Phase 2:** Windows (`x86_64-pc-windows-msvc`) and Linux (`x86_64-unknown-linux-gnu`).
* **Frontend Stack:** React / SvelteKit / SolidJS + Tailwind CSS + **TipTap** (configured with `tiptap-markdown` for hybrid WYSIWYG Markdown editing).
* **Local Persistence:** SQLite via **`tauri-plugin-sql`** (`mashi.db`).
* **100% Offline Execution:** All Speech-to-Text (STT), Text-to-Speech (TTS), and Grammar/Spelling correction run locally on device hardware with zero external cloud API dependencies.

---

## 2. Core AI & Audio Engines (Rust Backend)

### 2.1. Offline Grammar & Spelling Correction (`llama-cpp-2`)
* **Rust Crate:** `llama-cpp-2` (Rust bindings to `llama.cpp`).
* **Recommended Models (4-bit Quantized GGUF):**
  * **Primary Mobile Default:** `Gemma 3 1B` (`Q4_K_M`, ~600–700 MB) or `Qwen 2.5 1.5B Instruct` (`Q4_K_M`, ~900 MB).
  * **Optional Desktop / High-RAM Tier:** `Qwen 3.5 4B` or `Gemma 4 E4B` (~2.5 GB).
* **Inference Configuration:**
  * **Temperature:** `0.1` (deterministic editing, prevents hallucinations).
  * **System Prompt:**
    > *"You are a copy editor for Mashi, an offline note app. Fix all spelling, grammar, and punctuation errors in the user's text while preserving the original meaning, tone, and all Markdown formatting (headings, lists, bold, checklists). Output ONLY the corrected text with no introductory or closing commentary."*
* **Memory & Thermal Management:**
  * Keep model weights unloaded at startup; load lazily on first AI action or when toggling Real-Time Mode.
  * Drop/unload the model context after 3–5 minutes of inactivity to prevent Android OS low-memory kills.
  * Chunk notes exceeding ~500 words by paragraph boundaries before running inference.

### 2.2. Offline Speech-to-Text (`whisper-rs` + VAD)
* **Audio Capture:** `tauri-plugin-mic-recorder` or native `cpal` audio stream capturing 16 kHz mono PCM audio.
* **Voice Activity Detection (VAD):** `silero-vad` or `webrtc-vad` in Rust to detect speech boundaries and natural pauses (~800 ms silence).
* **Transcription Crate:** `whisper-rs` (Rust bindings to `whisper.cpp`).
* **Recommended Models (GGML):**
  * `ggml-tiny.en.bin` (~75 MB) for ultra-fast mobile response.
  * `ggml-base.en.bin` (~145 MB) or multilingual `ggml-base.bin` as a user-selectable accuracy upgrade.

### 2.3. Native Text-to-Speech (TTS)
* **Plugin / API:** `tauri-plugin-tts` (or platform-native bindings).
* **Platform Backends:**
  * **Android:** `android.speech.tts.TextToSpeech`
  * **Windows:** Windows.Media.SpeechSynthesis (WinRT) / SAPI
  * **Linux:** `speech-dispatcher`
* **Preprocessing:** Strip Markdown syntax tokens (`#`, `**`, `- [ ]`, backticks) in Rust/JS before passing clean prose to the OS TTS engine. Expose playback rate (`0.8x`–`1.5x`) and stop/pause controls.

---

## 3. Dual-Mode Dictation Pipeline

### 3.1. Mode A: Capture Raw First, Fix Later
1. User initiates recording (from Editor Mic button or Android Home Screen Widget).
2. Audio records to a temporary WAV/PCM buffer; `whisper-rs` transcribes segments into raw text and appends them to the editor immediately.
3. A `voice_raw` entry is logged in `note_revisions`.
4. When the user taps **Fix Grammar** (or finishes dictation if auto-polish is enabled), `llama-cpp-2` processes the text, updates the note, and records both `raw_text` and `fixed_text` in `note_revisions`.

### 3.2. Mode B: Real-Time Speech-to-Fixed-Text
1. User toggles **Live Fix Mode** ON -> `llama-cpp-2` model context is pre-warmed in RAM with the system prompt cached in `kv_cache`.
2. Microphone streams 16 kHz PCM frames into a Rust ring buffer monitored by **VAD**.
3. Upon detecting a sentence pause (~800 ms of silence), the completed audio chunk is dispatched to `whisper-rs`.
4. The resulting raw sentence is immediately piped into `llama-cpp-2` (~300–500 ms latency on modern ARM64 CPUs).
5. Corrected text streams back to the frontend via Tauri IPC (`tauri::ipc::Channel`), and the `(raw_text, fixed_text)` pair is committed to `note_revisions`.

---

## 4. Local Database Schema (`tauri-plugin-sql` / `mashi.db`)

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT 'Untitled Note',
    current_markdown TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS note_revisions (
    id TEXT PRIMARY KEY,
    note_id TEXT NOT NULL,
    source_type TEXT NOT NULL CHECK(source_type IN ('voice_raw', 'voice_live_fix', 'ai_grammar_fix', 'manual_restore')),
    raw_text TEXT,
    fixed_text TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_revisions_note_id ON note_revisions(note_id, created_at DESC);
```

---

## 5. First-Launch Model Manager
* **Storage Location:** `app.path().app_data_dir()/models/`
* **Download Pipeline:** Rust `reqwest` streaming client with SHA-256 checksum verification, resumable download support, and progress events emitted to the frontend (`model-download-progress`).
* **Bundled Footprint:** Base APK/installer ships without model weights (~12–18 MB total app size) and fetches required GGUF/GGML binaries on first launch.

---

## 6. Android-Specific Integrations (Kotlin + Tauri Mobile Plugin)

### 6.1. Home Screen Tap-to-Speak Widget
* **Deep Link Setup:** Configure `tauri-plugin-deep-link` with custom URI scheme `mashi://record`.
* **Native Widget (`src-tauri/gen/android/app/src/main/java/app/mashi/notes/`):**
  * Implement `MashiQuickRecordWidget : AppWidgetProvider()` in Kotlin.
  * Attach a `PendingIntent` launching `MainActivity` with `Intent.ACTION_VIEW` and `Uri.parse("mashi://record")`.
  * Register `<receiver android:name=".MashiQuickRecordWidget">` and `appwidget-provider` metadata in `AndroidManifest.xml`.
* **Cold & Warm Start Handling:** Frontend checks `getCurrent()` on initial mount *and* subscribes to `onOpenUrl` so tapping the widget starts recording immediately regardless of whether **Mashi** was closed or backgrounded.

### 6.2. Native Sharing (Text & Note File)
* **Share as Plain Text:** Uses Web Share API (`navigator.share({ title, text })`) on Android/Windows, falling back to `tauri-plugin-clipboard-manager` (`writeText`) on Linux environments without Web Share support.
* **Share as Note File (`.md` / `.txt`):**
  * Frontend/Rust writes the note to `appCacheDir()` (`<sanitized-title>.md` or `.txt`).
  * **Android:** Custom Kotlin plugin method resolves a secure `content://` URI via `androidx.core.content.FileProvider` (`app.mashi.notes.fileprovider`) and invokes `Intent.createChooser(Intent(Intent.ACTION_SEND), "Share Note")`.
  * **Windows / Linux:** Opens a native save dialog via `tauri-plugin-dialog` (`save()`).

### 6.3. Revision History Clipboard Actions
* Uses **`tauri-plugin-clipboard-manager`** (`writeText`) for individual **`Copy Raw`** and **`Copy Fixed`** buttons on each revision entry to ensure reliable cross-platform clipboard writes without WebView permission prompts.

---

## 7. Build & Cross-Compilation Requirements
* **Android NDK:** Configure `ANDROID_NDK_HOME` and CMake toolchain (`aarch64-linux-android`) so `llama-cpp-2` and `whisper-rs` compile C/C++ sources with ARM NEON SIMD optimizations enabled.
* **Desktop Acceleration (Phase 2):** Enable Vulkan or CUDA/OpenBLAS feature flags conditionally in `Cargo.toml` for Windows and Linux builds.
* **Tauri Capabilities (`src-tauri/capabilities/default.json`):** Explicitly grant permissions for `sql:default`, `fs:default`, `clipboard-manager:allow-write-text`, `deep-link:default`, `dialog:default`, and custom mobile share/audio commands.

# Mashi — Product & Engineering Backlog
**Offline AI Voice & Markdown Note App**

This backlog organizes future improvements, polish items, and post-MVP features for **Mashi** across **Priority Tiers (P0 -> P3)** so you can ship a fast, reliable Android v1 first and expand smoothly to Windows, Linux, and advanced AI workflows.

---

## P0 — Critical Polish & Reliability (Pre-Launch / v1.0)
*Essential safeguards to prevent crashes, audio loss, or bad AI behavior on mobile devices.*

- [ ] **Crash-Safe Audio & Transcript Recovery**
  - Stream PCM audio chunks and partial Whisper transcripts to a temporary cache file while recording so a phone call, low battery, or accidental swipe never loses a long voice note.
- [ ] **Custom Vocabulary / Personal Dictionary Prompting**
  - Allow users to add custom names, technical terms, or regional words (e.g., Malayalam/Indian names, local place names, jargon) that get injected into Whisper's `initial_prompt` and Llama's system prompt so AI grammar fixes never "correct" proper nouns into wrong words.
- [ ] **Smart Thermal & RAM Guardrails**
  - Detect device available RAM on first launch (`sysinfo` crate in Rust) to automatically pick the safest quantization (`Q4_K_M` 1B vs. 1.5B) and auto-unload the LLM after 3 minutes of inactivity.
- [ ] **One-Tap Undo for Inline Grammar Fixes**
  - When a user taps **Fix Grammar** directly in the editor, show a temporary floating `"Undo AI Fix"` pill for 5 seconds in addition to logging the snapshot in Revision History.
- [ ] **Offline Empty-State & Permission Prompts**
  - Graceful UI states when microphone permission is denied, storage is low during model download, or a user taps **Fix Grammar** before the model finishes downloading.

---

## P1 — High-Impact UX & AI Enhancements (v1.1 – v1.3)
*Features that elevate daily note-taking speed, organization, and AI usefulness.*

- [ ] **AI Rewrite & Tone Presets (Beyond Grammar Fix)**
  - Add quick action chips next to **Fix Grammar**:
    - *Fix Grammar & Spelling* (default)
    - *Clean Up & Remove Filler Words* ("um", "like", repeated phrases)
    - *Convert to Bullet Points* (turns rambling voice brain-dumps into structured Markdown lists)
    - *Make Concise / Professional*
- [ ] **Auto-Generated Note Titles & Tags**
  - Automatically generate a 3–5 word title from the first spoken paragraph using the local LLM when a note is created via the **Mashi** Android home screen widget.
- [ ] **Android Quick Settings Tile & Lock-Screen Shortcut**
  - Reuse the `mashi://record` deep link to add a native Android Quick Settings Tile (`TileService`) and app launcher long-press shortcut (*"New Voice Note"*).
- [ ] **Multilingual Speech & Grammar Support**
  - Allow users to download multilingual Whisper (`ggml-base.bin`) and multilingual-capable LLMs (e.g., Qwen 2.5 / Gemma 3) with a quick language switcher in the dictation bar.
- [ ] **Diff Highlighting in Revision History**
  - Add an optional toggle in the History Drawer to highlight added/corrected words in green and removed typos in red strikethrough between **Spoken (Raw)** and **AI Fixed**.
- [ ] **Full-Text Search with Snippets (SQLite FTS5)**
  - Upgrade the SQLite `notes` table in `mashi.db` with an `FTS5` virtual index so searching across hundreds of notes highlights matching keywords inside both titles and note bodies instantaneously.

---

## P2 — Desktop Expansion & Cross-Device Workflows (v2.0)
*Expanding Mashi from Android to Windows and Linux while keeping data 100% user-owned.*

- [ ] **Windows & Linux Desktop Builds (Tauri v2)**
  - Responsive two-pane layout (collapsible notes sidebar + wide Markdown editor).
  - Global system-wide hotkey (e.g., `Ctrl+Shift+Space` via `tauri-plugin-global-shortcut`) to pop open a mini floating **Mashi** voice capture bar from anywhere on the desktop.
  - Hardware GPU acceleration toggles (Vulkan / CUDA on desktop; OpenCL / Vulkan on supported Android SoCs).
- [ ] **Folder / Local Vault Sync (Plain `.md` Files)**
  - Option to mirror notes as standard `.md` files inside a user-chosen folder (e.g., `Documents/Mashi/`), making it seamless to sync via Syncthing, Nextcloud, Google Drive, or open directly in Obsidian/VS Code.
- [ ] **Pinning, Folders / Tags & Archive**
  - Pin important notes to the top, organize with `#tags` parsed automatically from Markdown text, and move old notes to Trash/Archive with 30-day auto-cleanup.
- [ ] **Audio Attachment Retention Toggle**
  - Optional setting to keep the compressed `.ogg`/`.opus` voice recording attached to the note alongside the transcript, with a mini audio player in the editor.

---

## P3 — Future / Nice-to-Have Exploration (v2.5+)
*Experimental ideas once core stability and cross-platform parity are complete.*

- [ ] **Encrypted / Biometric-Locked Private Notes**
  - Lock sensitive notes behind Android BiometricPrompt / Windows Hello (`tauri-plugin-biometric`) and encrypt note contents at rest using SQLCipher.
- [ ] **Batch Note Cleanup & Daily Digest**
  - Select multiple quick voice notes from the day and ask the local LLM to merge and summarize them into a single structured daily journal entry.
- [ ] **Neural Offline Text-to-Speech Upgrade**
  - Offer an optional downloadable **Piper TTS** / **Kokoro** neural voice model (~30–60 MB) in Rust for users on Linux or older Android devices whose built-in system TTS voices sound robotic.
- [ ] **Home Screen "Recent Note" & "Pinned Checklist" Widgets**
  - Additional Android widgets allowing users to view or check off items on a pinned Markdown checklist directly from their home screen.

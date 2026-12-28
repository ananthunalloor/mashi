# Mashi — Product & UI/UX Design Specification
**Offline AI Voice & Markdown Note App**

## 1. Product Vision & Overview
**App Name:** **Mashi** *(inspired by the Malayalam word മഷി meaning "ink" — turning spoken words into clean digital ink)*  
**Concept:** A fast, privacy-first, 100% offline note-taking application designed around effortless voice capture, instant AI grammar/spelling repair, and text-to-speech playback.  
**Target Platforms:** Android (Primary / Phase 1), Windows & Linux Desktop (Phase 2).  
**Core Value Proposition:** Users can speak naturally without worrying about punctuation, filler words, or typos—either capturing raw voice notes instantly via a home screen widget to polish later, or watching their spoken sentences get cleaned up in real time.

---

## 2. Target User & Design Principles
* **Speed Over Chrome:** Opening **Mashi** or tapping the home screen widget must get the user into recording or typing within milliseconds.
* **Thumb-Friendly Mobile Ergonomics:** Primary actions (Record, Fix Grammar, Read Aloud, Share) must be reachable with one thumb on Android phones.
* **Transparency & Trust:** Users should never feel like AI silently overwrote their words. Every AI edit preserves the original spoken transcript in a clear, accessible History view.
* **Responsive Cross-Platform Layout:** Clean single-column layout with bottom action bars on Android; adaptive two-pane (sidebar + editor) layout on Windows and Linux.

---

## 3. Core User Flows & Screen Specifications

### 3.1. First-Launch Onboarding & Offline Model Setup
Because all AI in **Mashi** runs locally on the device without cloud servers, the app downloads lightweight AI models on first launch.
* **Screen Elements:**
  * Welcome screen explaining 100% offline privacy ("Your voice and notes never leave your device").
  * **Model Setup Progress Card:** Clear download progress bars for the Speech-to-Text model (~75–150 MB) and Grammar Correction model (~600–900 MB), showing total storage required and Wi-Fi recommendation.
  * **"Skip for Now" option:** Allows immediate plain-text note-taking while models download in the background.

### 3.2. Home Screen (Notes Library)
* **Header:** **Mashi** wordmark/logo, search bar (instant keyword search across titles and body text), and Settings gear icon.
* **Notes List / Grid:**
  * Card-based layout displaying **Note Title**, **2-line Markdown preview**, **Last Edited timestamp**, and subtle status badges (e.g., *Voice Note*, *AI Fixed*).
  * Swipe actions on mobile: Swipe left to Delete, swipe right to Share.
* **Primary Floating Action Button (FAB) Cluster (Bottom Right):**
  * **Primary Large Mic Button:** Tap to create a new voice note immediately.
  * **Secondary Pen Button:** Tap to create a blank text note.

### 3.3. Note Editor (Hybrid Markdown)
A distraction-free writing surface that looks like clean rich text (headings, bold, bullet lists, checklists) while storing lightweight Markdown underneath.
* **Top Bar:**
  * Back button.
  * **History Clock Icon:** Opens the Raw vs. Fixed Revision History drawer.
  * **Share Icon:** Opens the Share modal/sheet.
  * **Overflow Menu (`⋮`):** Export, Delete, Model Info.
* **Editor Canvas:**
  * Editable large **Note Title** field.
  * Clean body area supporting live Markdown formatting (headings, bold, italics, bullet lists, interactive checklists).
* **Floating Bottom Action Toolbar (Above Keyboard):**
  * **Formatting Controls:** Bold (`B`), Bullet List, Checklist.
  * **Voice Input Button (Mic):** Opens the Voice Capture sheet/bar (supports switching between *Capture Raw* and *Real-Time Fix* modes).
  * **Read Aloud Button (Speaker / TTS):** Plays back the note using native Text-to-Speech.
  * **Fix Grammar Button (Sparkle / Wand):** Runs offline AI grammar and spelling correction on the current note (or selected text).

### 3.4. Dual-Mode Voice Dictation Interface
When the user taps the Mic button (or launches from the Android Widget), a dedicated voice bar/sheet appears:
* **Mode Toggle Pill:**
  1. **Capture Raw (Fast Mode):** Transcribes spoken words immediately into the note as raw text so the user can keep talking uninterrupted and tap **Fix Grammar** later.
  2. **Live Fix (Real-Time Mode):** Listens phrase-by-phrase; as soon as the user pauses (~0.8s), the spoken sentence appears and is automatically corrected for spelling, punctuation, and grammar in real time.
* **Visual Feedback:**
  * Live audio waveform visualizer reacting to voice volume.
  * Subtle status indicator: *"Listening..."* -> *"Transcribing..."* -> *"Polishing grammar..."*.
  * Clear **Stop / Done** button and **Pause** button.

### 3.5. Android Home Screen Widget (Tap-to-Speak)
* **Widget Sizes:**
  * `1x1` Compact Circular/Rounded **Mashi** Mic Icon ("Quick Voice Note").
  * `2x1` or `4x1` Pill Widget featuring a Mic button ("Tap to Speak") + a secondary Pen icon ("New Text Note").
* **Interaction Flow:**
  * Tapping the widget's Mic icon deep-links directly into a new note in **Mashi** with recording already active—zero extra taps required.

### 3.6. Text-to-Speech (TTS) Playback Bar
When the user taps **Read Aloud**:
* A compact audio player bar docks cleanly at the bottom of the editor.
* **Controls:** Play / Pause, Stop, Playback Speed toggle (`0.8x`, `1.0x`, `1.25x`, `1.5x`), and Voice selector.
* **Visual Highlighting (Nice-to-Have):** Highlights the active paragraph or sentence currently being read aloud.

### 3.7. Revision History Drawer (Raw Spoken vs. AI Fixed)
Accessible from the top bar of any note, displaying a chronological timeline of every voice capture and AI grammar pass.
* **Revision Card Anatomy (Stacked on Mobile, Side-by-Side on Desktop):**
  * **Timestamp & Source Badge:** e.g., *"Today, 2:15 PM • Live Voice Fix"*.
  * **Block 1 — Spoken (Raw):** Displays the exact unedited speech-to-text transcript in a muted container with an individual **`Copy Raw`** button.
  * **Block 2 — AI Fixed:** Displays the grammar- and spelling-corrected output in a highlighted container with an individual **`Copy Fixed`** button and a **`Restore`** button (replaces current note text with this version).
  * **Copy Feedback:** Tapping either copy button changes its label/icon to **`✓ Copied`** for 1.5 seconds.

### 3.8. Share Sheet & Export Options
Tapping the **Share** button presents two clear, one-tap choices before launching the native OS Share Sheet:
1. **Share as Plain Text:** Sends clean, formatted text directly to WhatsApp, Telegram, SMS, Email, or clipboard.
2. **Share as Note File (`.md` or `.txt`):** Exports the note as an attachable Markdown or plain-text file.

---

## 4. Brand Identity & Design Tokens (Guidance for Designer / AI)
* **Brand Motif ("Digital Ink"):** Subtle fountain-pen nib or fluid ink-wave iconography merged with a microphone/soundwave mark for the **Mashi** app icon.
* **Theme Support:** First-class **Dark Mode** (OLED-friendly deep ink-charcoal `#121212` / `#18181B`) and crisp **Light Mode** (warm paper `#FAFAFA` / `#FFFFFF`).
* **Color Semantics:**
  * **Primary Accent:** Rich Ink Indigo or Emerald (`#6366F1` or `#10B981`) for active AI fix states and primary CTAs.
  * **Recording State:** Warm Coral/Red (`#EF4444`) with subtle pulsing ring for active microphone capture.
  * **Raw vs. Fixed Differentiation:** Neutral slate/gray surface for *Spoken (Raw)* blocks; subtle tinted accent border/surface for *AI Fixed* blocks.
* **Typography:**
  * Clean sans-serif UI font (e.g., *Inter* or system default *Roboto* / *Segoe UI*).
  * Generous line height (`1.6`) and comfortable reading width (`max-width: 68ch` on desktop) in the note editor.

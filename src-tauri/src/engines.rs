//! Checks that the two native AI engines load in one process.

use std::ffi::{CStr, c_char};
use std::path::PathBuf;
use std::sync::OnceLock;

use libloading::{Library, Symbol, library_filename};
use llama_cpp_2::llama_backend::LlamaBackend;
use serde::Serialize;

#[derive(Serialize)]
pub struct EngineStatus {
    ok: bool,
    detail: String,
}

#[derive(Serialize)]
pub struct EngineInfo {
    grammar: EngineStatus,
    speech: EngineStatus,
}

impl From<Result<String, String>> for EngineStatus {
    fn from(result: Result<String, String>) -> Self {
        match result {
            Ok(detail) => Self { ok: true, detail },
            Err(detail) => Self { ok: false, detail },
        }
    }
}

/// llama.cpp permits only one backend for each process.
fn grammar_engine() -> Result<String, String> {
    static BACKEND: OnceLock<Result<LlamaBackend, String>> = OnceLock::new();
    BACKEND
        .get_or_init(|| LlamaBackend::init().map_err(|e| e.to_string()))
        .as_ref()
        .map(|backend| format!("llama.cpp ready (mmap: {})", backend.supports_mmap()))
        .map_err(Clone::clone)
}

/// Android finds the library by name. On a desktop, look in these folders.
fn speech_library_path() -> PathBuf {
    let name = PathBuf::from(library_filename("mashi_stt"));
    if cfg!(target_os = "android") {
        return name;
    }
    let exe = std::env::current_exe().unwrap_or_default();
    let Some(exe_dir) = exe.parent() else {
        return name;
    };
    [
        // Development build and Windows installer: next to the program.
        exe_dir.join(&name),
        // Test programs are one folder below the library (target/<profile>/deps).
        exe_dir.join("..").join(&name),
        // Linux packages: /usr/bin/mashi and /usr/lib/Mashi/.
        exe_dir.join("../lib/Mashi").join(&name),
    ]
    .into_iter()
    .find(|path| path.exists())
    .unwrap_or(name)
}

fn speech_library() -> Result<&'static Library, String> {
    static LIBRARY: OnceLock<Result<Library, String>> = OnceLock::new();
    LIBRARY
        .get_or_init(|| {
            // SAFETY: the library is our own and has no load-time side effects.
            unsafe { Library::new(speech_library_path()) }.map_err(|e| e.to_string())
        })
        .as_ref()
        .map_err(Clone::clone)
}

fn speech_engine() -> Result<String, String> {
    type InfoFn = unsafe extern "C" fn() -> *const c_char;
    let library = speech_library()?;
    // SAFETY: the signature agrees with `mashi_stt_info` in the `stt` crate,
    // and the returned text stays valid while the library is loaded.
    unsafe {
        let info: Symbol<InfoFn> = library.get(b"mashi_stt_info").map_err(|e| e.to_string())?;
        Ok(CStr::from_ptr(info()).to_string_lossy().into_owned())
    }
}

#[tauri::command(async)]
pub fn engine_info() -> EngineInfo {
    EngineInfo {
        grammar: grammar_engine().into(),
        speech: speech_engine().into(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Run `cargo build -p mashi-stt` first.
    #[test]
    fn both_engines_load_in_one_process() {
        let info = engine_info();
        println!("{}\n{}", info.grammar.detail, info.speech.detail);
        assert!(info.grammar.ok, "{}", info.grammar.detail);
        assert!(info.speech.ok, "{}", info.speech.detail);
    }
}

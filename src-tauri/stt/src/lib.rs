use std::ffi::{CString, c_char};
use std::sync::OnceLock;

/// Returns a description of the speech engine. The text lives as long as the library.
#[unsafe(no_mangle)]
pub extern "C" fn mashi_stt_info() -> *const c_char {
    static INFO: OnceLock<CString> = OnceLock::new();
    INFO.get_or_init(|| {
        let text = format!(
            "whisper.cpp {} | {}",
            whisper_rs::get_whisper_version(),
            whisper_rs::print_system_info()
        );
        CString::new(text).unwrap_or_default()
    })
    .as_ptr()
}

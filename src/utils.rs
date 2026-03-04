use web_sys::console;

/// Log a message to the browser console
#[allow(dead_code)]
pub fn console_log(s: &str) {
    console::log_1(&s.into());
}

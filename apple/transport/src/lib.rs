use serde_json::{json, Value};
use std::ffi::{c_char, CStr, CString};
mod socket {
    include!(concat!(env!("OUT_DIR"), "/transport.rs"));
}

fn call(body: &Value) -> Result<Value, String> {
    let args = &body["args"];
    let string = |k: &str| args[k].as_str().map(String::from).ok_or("参数无效");
    match body["cmd"].as_str() {
        Some("stop_nearby") => {
            socket::stop_nearby();
            Ok(Value::Null)
        }
        Some("offer_nearby") => socket::offer_nearby(string("packet")?).map(Value::String),
        Some("receive_nearby") => socket::receive_nearby(string("address")?).map(Value::String),
        Some("open_pair") => socket::open_pair(string("packet")?).map(Value::String),
        Some("poll_pair") => socket::poll_pair(string("approve")?),
        Some("pair_block") => {
            let req = serde_json::from_value(args["request"].clone()).map_err(|_| "数据块无效")?;
            socket::pair_block(string("address")?, req).map(Value::String)
        }
        _ => Err("未知的传输操作".into()),
    }
}
/// The caller retains input and releases the returned JSON with campus_free.
/// # Safety
/// Input must be valid UTF-8 in a NUL-terminated buffer for this call.
#[no_mangle]
pub unsafe extern "C" fn campus_nearby(input: *const c_char) -> *mut c_char {
    let reply = serde_json::from_slice(unsafe { CStr::from_ptr(input) }.to_bytes())
        .map_err(|_| "请求格式错误".to_owned())
        .and_then(|b| call(&b));
    let json = match reply {
        Ok(v) => json!({"value":v}),
        Err(e) => json!({"error":e}),
    };
    CString::new(json.to_string()).unwrap().into_raw()
}
/// # Safety
/// Pass only a live pointer from campus_nearby, once.
#[no_mangle]
pub unsafe extern "C" fn campus_free(ptr: *mut c_char) {
    drop(unsafe { CString::from_raw(ptr) });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn session() {
        assert!(call(&json!({"cmd":"receive_nearby","args":{"address":"127.0.0.1:443"}})).is_err());
        assert!(call(&json!({"cmd":"poll_pair","args":{"approve":""}})).is_err());
        let req = CString::new(r#"{"cmd":"stop_nearby","args":{}}"#).unwrap();
        unsafe {
            let result = campus_nearby(req.as_ptr());
            assert_eq!(CStr::from_ptr(result).to_bytes(), br#"{"value":null}"#);
            campus_free(result)
        }
    }
}

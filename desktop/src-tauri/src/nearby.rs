// The WebView encrypts the selected paper or word list before sharing.
// No file paths, HTTP endpoints or remote commands are accepted here.
use std::{
    io::{Read, Write},
    net::{Ipv4Addr, SocketAddr, SocketAddrV4, TcpListener, TcpStream, UdpSocket},
    sync::atomic::{AtomicU64, Ordering},
    time::{Duration, Instant},
};
static SESSION: AtomicU64 = AtomicU64::new(0);
const LIMIT: usize = 24 * 1024 * 1024;
const MAGIC: &[u8] = b"CampusDesk/70\n";

#[tauri::command]
pub fn stop_nearby() {
    SESSION.fetch_add(1, Ordering::SeqCst);
}

#[tauri::command]
pub fn offer_nearby(packet: String) -> Result<String, String> {
    if packet.is_empty() || packet.len() > LIMIT || !packet.is_ascii() {
        return Err("单次传输最多约 18 MB，请拆卷后再传".into());
    }
    let net_err = |_| "请连接同一个 Wi-Fi 并允许本地网络访问".to_string();
    let probe = UdpSocket::bind("0.0.0.0:0").map_err(net_err)?;
    // Route selection only. No datagrams are sent.
    probe.connect("192.168.1.1:9").map_err(net_err)?;
    let ip = match probe.local_addr().map_err(net_err)? {
        SocketAddr::V4(a) if a.ip().is_private() => *a.ip(),
        _ => return Err("未找到局域网 IPv4 地址".into()),
    };
    let listener = TcpListener::bind((ip, 0)).map_err(net_err)?;
    let addr = listener.local_addr().map_err(net_err)?;
    listener.set_nonblocking(true).map_err(net_err)?;
    let id = SESSION.fetch_add(1, Ordering::SeqCst) + 1;
    std::thread::spawn(move || {
        let end = Instant::now() + Duration::from_secs(180);
        let enabled = || SESSION.load(Ordering::SeqCst) == id && Instant::now() < end;
        while enabled() {
            if let Ok((mut stream, SocketAddr::V4(from))) = listener.accept() {
                if !from.ip().is_private() {continue}
                let _ = stream.set_nonblocking(false);
                let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
                let _ = stream.set_write_timeout(Some(Duration::from_secs(5)));
                let mut greeting = [0; MAGIC.len()];
                if stream.read_exact(&mut greeting).is_ok() && greeting == MAGIC && enabled() {
                    let len = packet.len() as u32;
                    if stream.write_all(&len.to_be_bytes()).is_err(){continue}
                    for chunk in packet.as_bytes().chunks(65536) {
                        if !enabled() || stream.write_all(chunk).is_err(){break}
                    }
                }
            }
            std::thread::sleep(Duration::from_millis(100));
        }
    });
    Ok(addr.to_string())
}

#[tauri::command]
pub async fn receive_nearby(address: String) -> Result<String, String> {
    let host: SocketAddrV4 = address.parse().map_err(|_| "请核对地址和端口")?;
    if !Ipv4Addr::is_private(host.ip()) || host.port() < 1024 {
        return Err("只接受应用显示的局域网地址".into());
    }
    tauri::async_runtime::spawn_blocking(move || -> std::io::Result<String> {
        let mut conn = TcpStream::connect_timeout(&SocketAddr::V4(host), Duration::from_secs(6))?;
        conn.set_read_timeout(Some(Duration::from_secs(8)))?;
        conn.set_write_timeout(Some(Duration::from_secs(4)))?;
        conn.write_all(MAGIC)?;
        let mut len = [0;4];
        conn.read_exact(&mut len)?;
        let n = u32::from_be_bytes(len) as usize;
        if n == 0 || n > LIMIT {return Err(std::io::ErrorKind::InvalidData.into())}
        let mut data = vec![0;n];
        let deadline = Instant::now()+Duration::from_secs(60);
        for chunk in data.chunks_mut(65536) {
            if Instant::now() > deadline {return Err(std::io::ErrorKind::TimedOut.into())}
            conn.read_exact(chunk)?;
        }
        String::from_utf8(data).map_err(|_| std::io::ErrorKind::InvalidData.into())
    }).await.map_err(|_| "接收已中断")?.map_err(|_| "连接失败，请检查 Wi-Fi、地址和发送倒计时".to_string())
}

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

// Paired protocol. The native layer handles only ciphertext. A short-lived
// session binds the first private peer and waits for a local user decision.
use std::sync::Mutex;
const BLOCK: usize = 192 * 1024;
static PAIR: Mutex<Option<Pair>> = Mutex::new(None);
struct Pair {
    generation: u64,
    expires: Instant,
    peer: Option<(Ipv4Addr, String)>,
    approved: bool,
    upload: bool,
    packet: String,
    total: usize,
    offset: usize,
}

#[derive(serde::Deserialize, serde::Serialize)]
pub struct BlockRequest {
    pin: String,
    offset: usize,
    total: usize,
    data: String,
}

fn live_pair(p: &Pair) -> bool {
    p.generation == SESSION.load(Ordering::SeqCst) && Instant::now() < p.expires
}

fn process_block(peer: Ipv4Addr, generation: u64, req: BlockRequest) -> Option<String> {
    if req.pin.len() != 6 || !req.pin.bytes().all(|v| v.is_ascii_digit())
        || req.data.len() > BLOCK || !req.data.is_ascii() || req.total > LIMIT {
        return None;
    }
    let mut lock = PAIR.lock().ok()?;
    let p = lock.as_mut()?;
    if !live_pair(p) || p.generation != generation { return None; }
    let id = (peer,req.pin);
    if p.peer.get_or_insert_with(||id.clone()) != &id { return None; }
    if !p.approved { return Some("WAIT".into()); }
    if p.upload {
        if req.total == 0 || (p.total > 0 && p.total != req.total) { return None; }
        p.total=req.total;
        if req.offset == p.packet.len() && p.packet.len()+req.data.len() <= p.total {
            p.packet.push_str(&req.data);
        }
        p.offset=p.packet.len();
        Some(format!("{}",p.offset))
    } else {
        if req.offset > p.total { return None; }
        let end = (req.offset+BLOCK).min(p.total);
        p.offset=end;
        Some(format!("{}:{}",p.total,&p.packet[req.offset..end]))
    }
}

fn read_frame(stream: &mut TcpStream) -> std::io::Result<Vec<u8>> {
    let mut size=[0;4];
    stream.read_exact(&mut size)?;
    let n=u32::from_be_bytes(size) as usize;
    if n==0 || n>BLOCK+2048 {return Err(std::io::ErrorKind::InvalidData.into())}
    let mut bytes=vec![0;n];
    stream.read_exact(&mut bytes)?;
    Ok(bytes)
}
fn write_frame(stream: &mut TcpStream, bytes: &[u8]) -> std::io::Result<()> {
    stream.write_all(&(bytes.len() as u32).to_be_bytes())?;
    stream.write_all(bytes)
}

#[tauri::command]
pub fn open_pair(packet: String) -> Result<String,String> {
    if !packet.is_ascii() || packet.len()>LIMIT {return Err("资料过大".into())}
    let net_err = |_| "请连接同一 Wi-Fi 并允许本地网络访问".to_string();
    let probe=UdpSocket::bind("0.0.0.0:0").map_err(net_err)?;
    probe.connect("192.168.1.1:9").map_err(net_err)?;
    let ip=match probe.local_addr().map_err(net_err)? {
        SocketAddr::V4(a) if a.ip().is_private()=>*a.ip(),
        _=>return Err("未找到局域网 IPv4 地址".into()),
    };
    let listener=TcpListener::bind((ip,0)).map_err(net_err)?;
    let address=listener.local_addr().map_err(net_err)?;
    listener.set_nonblocking(true).map_err(net_err)?;
    let generation=SESSION.fetch_add(1,Ordering::SeqCst)+1;
    let expires=Instant::now()+Duration::from_secs(180);
    *PAIR.lock().map_err(|_|"配对不可用")?=Some(Pair {
        generation,expires,peer:None,approved:false,upload:packet.is_empty(),total:packet.len(),packet,offset:0
    });
    std::thread::spawn(move || {
        while generation==SESSION.load(Ordering::SeqCst) && Instant::now()<expires {
            if let Ok((mut stream,SocketAddr::V4(peer)))=listener.accept() {
                if !peer.ip().is_private() {continue}
                let _=stream.set_nonblocking(false);
                let _=stream.set_read_timeout(Some(Duration::from_secs(3)));
                let _=stream.set_write_timeout(Some(Duration::from_secs(4)));
                if let Ok(bytes)=read_frame(&mut stream) {
                    if let Ok(req)=serde_json::from_slice::<BlockRequest>(&bytes) {
                        if let Some(response)=process_block(*peer.ip(),generation,req) {
                            let _=write_frame(&mut stream,response.as_bytes());
                        }
                    }
                }
            } else { std::thread::sleep(Duration::from_millis(25)); }
        }
        if let Ok(mut lock)=PAIR.lock() {
            if lock.as_ref().is_some_and(|p| p.generation==generation) { *lock=None; }
        }
    });
    Ok(address.to_string())
}

#[tauri::command]
pub fn poll_pair(approve:String) -> Result<serde_json::Value,String> {
    let mut lock=PAIR.lock().map_err(|_|"服务不可用")?;
    let p=lock.as_mut().filter(|p|live_pair(p)).ok_or("配对已失效")?;
    let pin=p.peer.as_ref().map(|x|x.1.as_str()).unwrap_or("");
    if !approve.is_empty() && approve==pin { p.approved=true; }
    let data=if p.approved && p.upload && p.total>0 && p.offset==p.total {p.packet.as_str()}else{""};
    Ok(serde_json::json!({"pin":pin,"ready":p.approved,"offset":p.offset,"total":p.total,"data":data}))
}

#[tauri::command]
pub async fn pair_block(address:String,request:BlockRequest) -> Result<String,String> {
    let host:SocketAddrV4=address.parse().map_err(|_|"地址无效")?;
    if !host.ip().is_private() || host.port()<1024 || request.data.len()>BLOCK {
        return Err("仅限局域网传输".into());
    }
    tauri::async_runtime::spawn_blocking(move || -> std::io::Result<String>{
        let mut stream=TcpStream::connect_timeout(&SocketAddr::V4(host),Duration::from_secs(5))?;
        stream.set_read_timeout(Some(Duration::from_secs(6)))?;
        stream.set_write_timeout(Some(Duration::from_secs(6)))?;
        let data=serde_json::to_vec(&request).map_err(|_|std::io::ErrorKind::InvalidData)?;
        write_frame(&mut stream,&data)?;
        String::from_utf8(read_frame(&mut stream)?).map_err(|_|std::io::ErrorKind::InvalidData.into())
    }).await.map_err(|_|"传输中断")?.map_err(|_|"无法连接，检查 Wi-Fi 或配对有效期".into())
}

// CI-only delegate extension, never linked into a distribution product.
#import "../Native/Campus.m"

@implementation Campus (SmokeTest)
- (void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation {
    if (webView != self.browser) return;
    NSString *script =
        @"for(let i=0; i<150&&!document.querySelector('.xplan'); i++)await new Promise(r=>setTimeout(r,100));"
        @"if(!document.querySelector('.xplan')||!window.campusDesk?.isApp)throw Error('startup');"
        @"if(!crypto?.subtle||!indexedDB||!window.isSecureContext)throw Error('storage');"
        @"const call=window.__TAURI_INTERNALS__.invoke;"
        @"const permission=await call('notify_permission');"
        @"if(!['default','denied','granted'].includes(permission))throw Error('permission');"
        @"await call('stop_nearby');"
        @"const test=new File(['Campus Desk'], 'smoke.pdf',{type:'application/pdf'});"
        @"const fileID=await window.storePaper60(test);"
        @"const stored=await new Promise((ok,fail)=>{const db=indexedDB.open('desk-reading-60');"
        @"db.onsuccess=()=>{const q=db.result.transaction('files').objectStore('files').get(fileID);"
        @"q.onsuccess=()=>ok(q.result);q.onerror=fail};db.onerror=fail});"
        @"if(new TextDecoder().decode(stored.bytes)!=='Campus Desk')throw Error('IndexedDB');"
        @"let blocked=false;try{await call('net_fetch',{request:{method:'GET',url:'http://example.invalid'}})}"
        @"catch{blocked=true}if(!blocked)throw Error('insecure request');"
#if CAMPUS_IOS
        @"await call('save_export',{name:'export.txt',data:btoa('Campus Desk')});"
#endif
        @"return 'PASS';";
    [webView callAsyncJavaScript:script arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld
       completionHandler:^(id result, NSError *error) {
        NSString *log = error ? error.description : [result description];
        NSString *path = NSProcessInfo.processInfo.environment[@"CAMPUS_SMOKE"] ?: [NSTemporaryDirectory() stringByAppendingPathComponent:@"CampusDeskSmoke.txt"];
        [log writeToFile:path atomically:YES encoding:NSUTF8StringEncoding error:NULL];
    }];
}
@end

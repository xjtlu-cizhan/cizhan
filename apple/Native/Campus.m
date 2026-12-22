// The packaged site is the only document allowed to use this WebKit bridge.
#ifdef CAMPUS_CROSS
#import "PublicInterfaces.h"
#else
#import <Foundation/Foundation.h>
#import <WebKit/WebKit.h>
#import <UserNotifications/UserNotifications.h>
#if CAMPUS_IOS
#import <UIKit/UIKit.h>
#else
#import <AppKit/AppKit.h>
#endif
#endif

extern char *campus_nearby(const char *);
extern void campus_free(char *);
typedef void (^Answer)(id, NSString *);

static NSURL *resource(NSString *name) {
    return [[NSBundle mainBundle] URLForResource:name withExtension:@"html" subdirectory:@"site"];
}
static BOOL isPage(NSURL *url, NSString *page) {
    return url.isFileURL && [url.URLByResolvingSymlinksInPath.path
        isEqualToString:resource(page).URLByResolvingSymlinksInPath.path];
}
static NSString *string(id value) {
    return [value isKindOfClass:[NSString class]] ? value : @"";
}
static void finish(Answer reply,id result,NSString *error) {
    dispatch_async(dispatch_get_main_queue(), ^{ reply(result ?: [NSNull null],error); });
}
static NSString *permission(UNAuthorizationStatus status) {
    if (status == UNAuthorizationStatusAuthorized || status == UNAuthorizationStatusProvisional)
        return @"granted";
    return status == UNAuthorizationStatusDenied ? @"denied" : @"default";
}

#if CAMPUS_IOS
@interface Campus : UIResponder <UIApplicationDelegate, WKUIDelegate, WKNavigationDelegate,
    WKScriptMessageHandlerWithReply, UNUserNotificationCenterDelegate, NSURLSessionTaskDelegate>
@property(nonatomic,strong) UIWindow *window;
@property(nonatomic,strong) UIViewController *root;
#else
@interface Campus : NSObject <NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate,
    WKScriptMessageHandlerWithReply, UNUserNotificationCenterDelegate, NSURLSessionTaskDelegate>
@property(nonatomic,strong) NSWindow *window;
@property(nonatomic,strong) NSWindow *widget;
#endif
@property(nonatomic,strong) WKWebView *browser;
@property(nonatomic,strong) NSURLSession *session;
@end

@implementation Campus
- (WKWebView *)page:(NSString *)name {
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    WKUserContentController *controller = config.userContentController;
    [controller addScriptMessageHandlerWithReply:self contentWorld:WKContentWorld.pageWorld name:@"campus"];
#if CAMPUS_IOS
    [controller addUserScript:[[WKUserScript alloc] initWithSource:@"window.__CAMPUS_IOS__=true"
        injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
#endif
    WKWebView *view = [[WKWebView alloc] initWithFrame:CGRectZero configuration:config];
    view.navigationDelegate = self;
    view.UIDelegate = self;
    NSURL *url = resource(name);
    [view loadFileURL:url allowingReadAccessToURL:url.URLByDeletingLastPathComponent];
    return view;
}
- (void)start {
    NSURLSessionConfiguration *config = NSURLSessionConfiguration.ephemeralSessionConfiguration;
    config.HTTPShouldSetCookies = NO;
    config.URLCredentialStorage = nil;
    self.session = [NSURLSession sessionWithConfiguration:config delegate:self delegateQueue:nil];
    UNUserNotificationCenter.currentNotificationCenter.delegate = self;
    self.browser = [self page:@"index"];
}
- (void)webView:(WKWebView *)view decidePolicyForNavigationAction:(WKNavigationAction *)action
 decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    NSURL *url = action.request.URL;
    BOOL allow = action.targetFrame.isMainFrame &&
        (isPage(url,@"index") || isPage(url,@"today"));
    if (!allow && action.navigationType == WKNavigationTypeLinkActivated &&
        [url.scheme.lowercaseString isEqualToString:@"https"]) {
#if CAMPUS_IOS
        [UIApplication.sharedApplication openURL:url options:[NSDictionary dictionary] completionHandler:nil];
#else
        [NSWorkspace.sharedWorkspace openURL:url];
#endif
    }
    decide(allow ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    [view reload];
}
- (void)URLSession:(NSURLSession *)session task:(NSURLSessionTask *)task
 willPerformHTTPRedirection:(NSHTTPURLResponse *)response newRequest:(NSURLRequest *)request
 completionHandler:(void (^)(NSURLRequest *))decision {
    NSURL *initial = task.originalRequest.URL, *next = request.URL;
    BOOL safe = [next.scheme.lowercaseString isEqualToString:@"https"] &&
        [next.host.lowercaseString isEqualToString:initial.host.lowercaseString] &&
        (next.port.integerValue ?: 443) == (initial.port.integerValue ?: 443);
    decision(safe ? request : nil);
}
- (void)fetch:(NSDictionary *)request answer:(Answer)reply {
    NSURL *url = [NSURL URLWithString:string(request[@"url"])];
    NSString *method = string(request[@"method"]).uppercaseString;
    if (![url.scheme.lowercaseString isEqualToString:@"https"] || !url.host.length ||
        url.user || url.password || ![@[@"GET",@"POST",@"HEAD",@"PUT",@"PROPFIND",@"MKCOL",@"DELETE",@"OPTIONS",@"MOVE",@"PATCH"] containsObject:method]) {
        reply(nil,@"需要有效的 HTTPS 地址和请求方法");return;
    }
    NSMutableURLRequest *r=[NSMutableURLRequest requestWithURL:url];
    r.HTTPMethod=method;
    id ms=request[@"timeout_ms"];
    double timeout=[ms isKindOfClass:NSNumber.class]?[ms doubleValue]/1000:45;
    r.timeoutInterval=timeout<1?1:(timeout>180?180:timeout);
    NSDictionary *headers=request[@"headers"];
    if ([headers isKindOfClass:NSDictionary.class]) {
        [headers enumerateKeysAndObjectsUsingBlock:^(id key,id value,BOOL *stop) {
            NSString *k=string(key),*v=string(value);
            if (!k.length || [@[@"host",@"connection",@"cookie",@"content-length",@"transfer-encoding"] containsObject:k.lowercaseString]) return;
            if ([k containsString:@"\r"] || [k containsString:@"\n"] ||
                [v containsString:@"\r"] || [v containsString:@"\n"]) return;
            [r setValue:v forHTTPHeaderField:k];
        }];
    }
    if ([request[@"body_base64"] isKindOfClass:NSString.class]) {
        r.HTTPBody=[[NSData alloc] initWithBase64EncodedString:request[@"body_base64"] options:0];
        if (!r.HTTPBody) {reply(nil,@"无效的请求内容");return;}
    }
    [[self.session dataTaskWithRequest:r completionHandler:^(NSData *bytes,NSURLResponse *res,NSError *err) {
        if (err || ![res isKindOfClass:NSHTTPURLResponse.class]) {
            finish(reply,nil,err.localizedDescription ?: @"连接失败");return;
        }
        NSHTTPURLResponse *http=(NSHTTPURLResponse *)res;
        NSMutableDictionary *fields=[NSMutableDictionary dictionary];
        [http.allHeaderFields enumerateKeysAndObjectsUsingBlock:^(id key,id value,BOOL *stop) {
            fields[string(key).lowercaseString]=[value description];
        }];
        finish(reply,@{@"status":@(http.statusCode),@"headers":fields,
                       @"body_base64":[bytes base64EncodedStringWithOptions:0] ?: @""},nil);
    }] resume];
}
- (void)save:(NSDictionary *)args answer:(Answer)reply {
    NSString *name=string(args[@"name"]).lastPathComponent;
    if (!name.length || [name hasPrefix:@"."] || [name containsString:@"/"]) name=@"CampusDesk.json";
    NSData *data=[[NSData alloc] initWithBase64EncodedString:string(args[@"data"]) options:0];
    if (!data) {reply(nil,@"无法读取导出内容");return;}
#if CAMPUS_IOS
    NSURL *folder=[[NSFileManager.defaultManager URLsForDirectory:NSDocumentDirectory inDomains:NSUserDomainMask] firstObject];
    if (!folder) {reply(nil,@"无法打开“文件”目录");return;}
    dispatch_async(dispatch_get_global_queue(0,0), ^{
        for (NSInteger i=0;i<1000;i++) {
            NSString *file=name;
            if (i) {
                file=[NSString stringWithFormat:@"%@ (%ld)",name.stringByDeletingPathExtension,(long)i];
                if (name.pathExtension.length) file=[file stringByAppendingPathExtension:name.pathExtension];
            }
            NSError *error=nil;
            NSURL *dest=[folder URLByAppendingPathComponent:file];
            if ([data writeToURL:dest options:NSDataWritingWithoutOverwriting error:&error]) {
                finish(reply, [@"文件 / Campus Desk / " stringByAppendingString:file],nil);return;
            }
            if (error.code != NSFileWriteFileExistsError) {
                finish(reply,nil,error.localizedDescription ?: @"保存失败");return;
            }
        }
        finish(reply,nil,@"同名文件太多，请整理导出目录");
    });
#else
    NSSavePanel *panel=[NSSavePanel savePanel];
    panel.nameFieldStringValue=name;
    [panel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result) {
        if (result!=NSModalResponseOK) {reply([NSNull null],nil);return;}
        NSError *error=nil;
        BOOL ok=[data writeToURL:panel.URL options:NSDataWritingAtomic error:&error];
        reply(ok?panel.URL.lastPathComponent:nil,ok?nil:(error.localizedDescription?:@"保存失败"));
    }];
#endif
}
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
 willPresentNotification:(UNNotification *)notification
 withCompletionHandler:(void (^)(UNNotificationPresentationOptions))done {
    done(UNNotificationPresentationOptionBanner|UNNotificationPresentationOptionSound);
}
- (void)userContentController:(WKUserContentController *)controller
 didReceiveScriptMessage:(WKScriptMessage *)message replyHandler:(Answer)reply {
    NSURL *url=message.frameInfo.request.URL;
    if (!message.frameInfo.isMainFrame || ![message.body isKindOfClass:NSDictionary.class]) {
        reply(nil,@"只允许本机页面发起请求");return;
    }
    NSDictionary *body=message.body;
    NSString *cmd=string(body[@"cmd"]);
    NSDictionary *args=[body[@"args"] isKindOfClass:NSDictionary.class]?body[@"args"]:[NSDictionary dictionary];
#if !CAMPUS_IOS
    if ([cmd isEqualToString:@"desk_widget"] && (isPage(url,@"index")||isPage(url,@"today"))) {
        [self showWidget:[args[@"open"] isKindOfClass:NSNumber.class] && [args[@"open"] boolValue]];reply(@YES,nil);return;
    }
#endif
    if (!isPage(url,@"index")) {reply(nil,@"仅允许 Campus Desk 本机界面");return;}
    if ([cmd isEqualToString:@"save_export"]) {[self save:args answer:reply];return;}
    if ([cmd isEqualToString:@"net_fetch"] && [args[@"request"] isKindOfClass:NSDictionary.class]) {
        [self fetch:args[@"request"] answer:reply];return;
    }
    UNUserNotificationCenter *center=UNUserNotificationCenter.currentNotificationCenter;
    if ([cmd isEqualToString:@"notify_permission"]) {
        [center getNotificationSettingsWithCompletionHandler:^(UNNotificationSettings *s) {
            finish(reply,permission(s.authorizationStatus),nil);
        }];return;
    }
    if ([cmd isEqualToString:@"notify_request"]) {
        [center requestAuthorizationWithOptions:UNAuthorizationOptionAlert|UNAuthorizationOptionSound
            completionHandler:^(BOOL granted,NSError *error) {
                finish(reply,granted?@"granted":@"denied",nil);
            }];return;
    }
    if ([cmd isEqualToString:@"notify_send"] || [cmd isEqualToString:@"focus"]) {
        BOOL focus=[cmd isEqualToString:@"focus"];
        NSString *key=focus?@"desk.focus":NSUUID.UUID.UUIDString;
        UNTimeIntervalNotificationTrigger *trigger=nil;
        if (focus) {
            [center removePendingNotificationRequestsWithIdentifiers:@[key]];
            double delay=([args[@"end"] isKindOfClass:NSNumber.class] ? [args[@"end"] doubleValue] : 0)/1000-NSDate.date.timeIntervalSince1970;
            if (delay<1) {reply(@YES,nil);return;}
            trigger=[UNTimeIntervalNotificationTrigger triggerWithTimeInterval:delay repeats:NO];
        }
        UNMutableNotificationContent *content=[UNMutableNotificationContent new];
        content.title=focus?@"Campus Desk":string(args[@"title"]);
        content.body=focus?@"计时结束 · Timer finished":string(args[@"body"]);
        content.sound=UNNotificationSound.defaultSound;
        [center addNotificationRequest:[UNNotificationRequest requestWithIdentifier:key content:content trigger:trigger]
            withCompletionHandler:^(NSError *error){finish(reply,@YES,error.localizedDescription);}];return;
    }
    if ([@[@"offer_nearby",@"receive_nearby",@"stop_nearby",@"open_pair",@"poll_pair",@"pair_block"] containsObject:cmd]) {
        dispatch_async(dispatch_get_global_queue(0,0), ^{
            NSData *data=[NSJSONSerialization dataWithJSONObject:body options:0 error:NULL];
            NSString *request=[[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
            if (!request) {finish(reply,nil,@"请求格式错误");return;}
            char *answer=campus_nearby(request.UTF8String);
            NSData *response=[[NSString stringWithUTF8String:answer] dataUsingEncoding:NSUTF8StringEncoding];
            campus_free(answer);
            NSDictionary *v=[NSJSONSerialization JSONObjectWithData:response options:0 error:NULL];
            finish(reply,v[@"value"],v?v[@"error"]:@"传输失败");
        });return;
    }
    reply(nil,@"不支持的操作");
}


#if CAMPUS_IOS
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)options {
    self.window=[[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
    self.root=[UIViewController new];
    self.root.view.backgroundColor=UIColor.systemBackgroundColor;
    self.window.rootViewController=self.root;
    [self start];
    self.browser.translatesAutoresizingMaskIntoConstraints=NO;
    [self.root.view addSubview:self.browser];
    UILayoutGuide *safe=self.root.view.safeAreaLayoutGuide;
    [self.browser.topAnchor constraintEqualToAnchor:safe.topAnchor].active=YES;
    [self.browser.bottomAnchor constraintEqualToAnchor:safe.bottomAnchor].active=YES;
    [self.browser.leadingAnchor constraintEqualToAnchor:safe.leadingAnchor].active=YES;
    [self.browser.trailingAnchor constraintEqualToAnchor:safe.trailingAnchor].active=YES;
    [self.window makeKeyAndVisible];
    return YES;
}
#else
- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    [NSApplication.sharedApplication setActivationPolicy:NSApplicationActivationPolicyRegular];
    NSMenu *bar=[NSMenu new];
    NSMenu *appMenu=[NSMenu new];
    NSMenu *edit=[NSMenu new];
    [bar addItemWithTitle:@"Campus Desk" action:NULL keyEquivalent:@""].submenu=appMenu;
    [appMenu addItemWithTitle:@"隐藏 Campus Desk" action:@selector(hide:) keyEquivalent:@"h"];
    [appMenu addItemWithTitle:@"最小化" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    [appMenu addItemWithTitle:@"关闭窗口" action:@selector(performClose:) keyEquivalent:@"w"];
    [appMenu addItemWithTitle:@"退出 Campus Desk" action:@selector(terminate:) keyEquivalent:@"q"];
    [bar addItemWithTitle:@"编辑" action:NULL keyEquivalent:@""].submenu=edit;
    [edit addItemWithTitle:@"撤销" action:@selector(undo:) keyEquivalent:@"z"];
    [edit addItemWithTitle:@"重做" action:@selector(redo:) keyEquivalent:@"Z"];
    [edit addItemWithTitle:@"剪切" action:@selector(cut:) keyEquivalent:@"x"];
    [edit addItemWithTitle:@"拷贝" action:@selector(copy:) keyEquivalent:@"c"];
    [edit addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
    [edit addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];
    NSApplication.sharedApplication.mainMenu=bar;
    [self start];
    self.window=[[NSWindow alloc] initWithContentRect:CGRectMake(0,0,1180,780)
        styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskResizable|NSWindowStyleMaskMiniaturizable
        backing:NSBackingStoreBuffered defer:NO];
    self.window.title=@"Campus Desk · 工作台";
    self.window.releasedWhenClosed=NO;
    self.window.contentView=self.browser;
    self.window.minSize=CGSizeMake(390,570);
    [self.window center];
    [self.window setFrameAutosaveName:@"CampusDeskMain"];
    [self.window makeKeyAndOrderFront:nil];
    [NSApplication.sharedApplication activateIgnoringOtherApps:YES];
}
- (BOOL)applicationShouldHandleReopen:(NSApplication *)app hasVisibleWindows:(BOOL)visible {
    [self.window makeKeyAndOrderFront:nil];
    return YES;
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app { return YES; }
- (void)showWidget:(BOOL)open {
    if (!open) {
        [self.widget orderOut:nil];
        [self.window makeKeyAndOrderFront:nil];return;
    }
    if (!self.widget) {
        self.widget=[[NSWindow alloc] initWithContentRect:CGRectMake(0,0,320,304)
            styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskResizable
            backing:NSBackingStoreBuffered defer:NO];
        self.widget.title=@"Campus Desk · 今日";
        self.widget.releasedWhenClosed=NO;
        self.widget.level=NSFloatingWindowLevel;
        self.widget.contentView=[self page:@"today"];
        [self.widget center];
    }
    [self.widget makeKeyAndOrderFront:nil];
}
- (void)webView:(WKWebView *)view runOpenPanelWithParameters:(WKOpenPanelParameters *)parameters
 initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(NSArray *))done {
    NSOpenPanel *panel=[NSOpenPanel openPanel];
    panel.allowsMultipleSelection=parameters.allowsMultipleSelection;
    panel.canChooseDirectories=NO;
    [panel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result) {
        done(result==NSModalResponseOK?panel.URLs:nil);
    }];
}
#endif
// WKWebView suppresses JavaScript prompts unless the host implements these.
- (void)ask:(NSString *)message cancel:(BOOL)cancel prompt:(NSString *)initial
 answer:(void (^)(BOOL,NSString *))answer {
#if CAMPUS_IOS
    if (self.root.presentedViewController) {answer(NO,nil);return;}
    UIAlertController *alert=[UIAlertController alertControllerWithTitle:@"Campus Desk" message:message preferredStyle:UIAlertControllerStyleAlert];
    if (initial) [alert addTextFieldWithConfigurationHandler:^(UITextField *field){field.text=initial;}];
    if (cancel) [alert addAction:[UIAlertAction actionWithTitle:@"取消 / Cancel" style:UIAlertActionStyleCancel handler:^(UIAlertAction *a){
        answer(NO,nil);
    }]];
    UITextField *field=alert.textFields.firstObject;
    [alert addAction:[UIAlertAction actionWithTitle:@"确定 / OK" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a){
        answer(YES,field.text);
    }]];
    [self.root presentViewController:alert animated:YES completion:nil];
#else
    NSAlert *alert=[NSAlert new];
    alert.messageText=@"Campus Desk";
    alert.informativeText=message;
    [alert addButtonWithTitle:@"确定 / OK"];
    if (cancel) [alert addButtonWithTitle:@"取消 / Cancel"];
    NSTextField *input=nil;
    if (initial) {
        input=[[NSTextField alloc] initWithFrame:CGRectMake(0,0,340,27)];
        input.stringValue=initial;
        alert.accessoryView=input;
        alert.window.initialFirstResponder=input;
    }
    [alert beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result) {
        answer(result==NSAlertFirstButtonReturn,input.stringValue);
    }];
#endif
}
- (void)webView:(WKWebView *)view runJavaScriptAlertPanelWithMessage:(NSString *)message
 initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(void))done {
    [self ask:message cancel:NO prompt:nil answer:^(BOOL ok,NSString *s){done();}];
}
- (void)webView:(WKWebView *)view runJavaScriptConfirmPanelWithMessage:(NSString *)message
 initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(BOOL))done {
    [self ask:message cancel:YES prompt:nil answer:^(BOOL ok,NSString *s){done(ok);}];
}
- (void)webView:(WKWebView *)view runJavaScriptTextInputPanelWithPrompt:(NSString *)prompt
 defaultText:(NSString *)initial initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(NSString *))done {
    [self ask:prompt cancel:YES prompt:initial?:@"" answer:^(BOOL ok,NSString *s){done(ok?s:nil);}];
}
@end

int main(int argc, char **argv) {
    @autoreleasepool {
#if CAMPUS_IOS
        return UIApplicationMain(argc,argv,nil,NSStringFromClass(Campus.class));
#else
        NSApplication *application=NSApplication.sharedApplication;
        __attribute__((objc_precise_lifetime)) Campus *delegate=[Campus new];
        application.delegate=delegate;
        [application run];
        return 0;
#endif
    }
}

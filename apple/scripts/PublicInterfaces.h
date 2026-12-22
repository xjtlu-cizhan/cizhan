// Minimal 64-bit ABI declarations used only by the SDK-free Clang smoke build.
// The Xcode build instead includes and type checks against the system headers.
typedef long NSInteger;
typedef unsigned long NSUInteger;
typedef __INT8_TYPE__ int8_t;
#if defined(__arm64__)
typedef _Bool BOOL;
#else
typedef signed char BOOL;
#endif
#define YES __objc_yes
#define NO __objc_no
#define nil ((id)0)
#define NULL ((void *)0)
typedef struct CGPoint {double x,y;} CGPoint;
typedef struct CGSize {double width,height;} CGSize;
typedef struct CGRect {CGPoint origin; CGSize size;} CGRect;
#define CGRectMake(x,y,w,h) ((CGRect){{x,y},{w,h}})
#define CGRectZero CGRectMake(0,0,0,0)
#define CGSizeMake(w,h) ((CGSize){w,h})
enum { NSUTF8StringEncoding=4, NSDocumentDirectory=9, NSUserDomainMask=1, NSDataWritingAtomic=1,
       NSDataWritingWithoutOverwriting=2, NSFileWriteFileExistsError=516 };
typedef void *dispatch_queue_t;
extern void *_dispatch_main_q;
#define dispatch_get_main_queue() ((dispatch_queue_t)&_dispatch_main_q)
extern void dispatch_async(dispatch_queue_t, void (^)(void));
extern dispatch_queue_t dispatch_get_global_queue(long,unsigned long);
@class NSString,NSData,NSURL,NSError,NSDictionary,NSArray,NSURLRequest,NSURLSessionDataTask,NSURLResponse,NSWindow;
__attribute__((objc_root_class)) @interface NSObject
+ (instancetype)alloc;
+ (instancetype)new;
+ (Class)class;
- (instancetype)init;
- (BOOL)isKindOfClass:(Class)c;
- (NSString *)description;
@end
@interface NSNull : NSObject
+ (NSNull *)null;
@end
@interface NSString : NSObject
@property(readonly) NSUInteger length;
@property(readonly) const char *UTF8String;
@property(readonly) NSString *lowercaseString,*uppercaseString,*stringByDeletingPathExtension,*pathExtension,*lastPathComponent;
+ (instancetype)stringWithFormat:(NSString *)format,...;
+ (instancetype)stringWithUTF8String:(const char *)s;
- (instancetype)initWithData:(NSData *)data encoding:(NSUInteger)n;
- (NSData *)dataUsingEncoding:(NSUInteger)n;
- (BOOL)isEqualToString:(NSString *)s;
- (BOOL)hasPrefix:(NSString *)s;
- (BOOL)containsString:(NSString *)s;
- (NSString *)stringByAppendingString:(NSString *)s;
- (NSString *)stringByAppendingPathExtension:(NSString *)s;
@end
@interface NSNumber : NSObject
+ (NSNumber *)numberWithLong:(long)v;
+ (NSNumber *)numberWithInteger:(NSInteger)v;
+ (NSNumber *)numberWithBool:(BOOL)v;
@property(readonly) BOOL boolValue;
@property(readonly) double doubleValue;
@property(readonly) NSInteger integerValue;
@end
@interface NSUUID : NSObject
+ (NSUUID *)UUID;
@property(readonly) NSString *UUIDString;
@end
@interface NSDate : NSObject
+ (NSDate *)date;
@property(readonly) double timeIntervalSince1970;
@end
@interface NSData : NSObject
- (instancetype)initWithBase64EncodedString:(NSString *)s options:(NSUInteger)o;
- (NSString *)base64EncodedStringWithOptions:(NSUInteger)o;
- (BOOL)writeToURL:(NSURL *)url options:(NSUInteger)o error:(NSError **)e;
@end
@interface NSDictionary : NSObject
+ (instancetype)dictionary;
+ (instancetype)dictionaryWithObjects:(const id [])objects forKeys:(const id [])keys count:(NSUInteger)n;
- (id)objectForKeyedSubscript:(id)key;
- (void)enumerateKeysAndObjectsUsingBlock:(void (^)(id,id,BOOL *))block;
@end
@interface NSMutableDictionary : NSDictionary
+ (instancetype)dictionary;
- (void)setObject:(id)obj forKeyedSubscript:(id)key;
@end
@interface NSArray : NSObject
+ (instancetype)arrayWithObjects:(const id [])list count:(NSUInteger)n;
- (BOOL)containsObject:(id)v;
@property(readonly) id firstObject;
@end
@interface NSError : NSObject
@property(readonly) NSString *localizedDescription;
@property(readonly) NSInteger code;
@end
@interface NSURL : NSObject
+ (instancetype)URLWithString:(NSString *)s;
@property(readonly) BOOL isFileURL;
@property(readonly) NSURL *URLByDeletingLastPathComponent,*URLByResolvingSymlinksInPath;
@property(readonly) NSString *scheme,*host,*path,*user,*password,*lastPathComponent;
@property(readonly) NSNumber *port;
- (NSURL *)URLByAppendingPathComponent:(NSString *)p;
@end
@interface NSBundle : NSObject
+ (NSBundle *)mainBundle;
- (NSURL *)URLForResource:(NSString *)file withExtension:(NSString *)ext subdirectory:(NSString *)dir;
@end
@interface NSFileManager : NSObject
+ (NSFileManager *)defaultManager;
- (NSArray *)URLsForDirectory:(NSUInteger)dir inDomains:(NSUInteger)domains;
@end
@interface NSJSONSerialization : NSObject
+ (NSData *)dataWithJSONObject:(id)o options:(NSUInteger)opt error:(NSError **)e;
+ (id)JSONObjectWithData:(NSData *)data options:(NSUInteger)opt error:(NSError **)e;
@end
@protocol NSURLSessionTaskDelegate @end
@interface NSURLRequest : NSObject
@property(readonly) NSURL *URL;
@end
@interface NSMutableURLRequest : NSURLRequest
+ (instancetype)requestWithURL:(NSURL *)url;
@property(copy) NSString *HTTPMethod;
@property double timeoutInterval;
@property(copy) NSData *HTTPBody;
- (void)setValue:(NSString *)v forHTTPHeaderField:(NSString *)k;
@end
@interface NSURLSessionConfiguration : NSObject
+ (instancetype)ephemeralSessionConfiguration;
@property BOOL HTTPShouldSetCookies;
@property(strong) id URLCredentialStorage;
@end
@interface NSURLResponse : NSObject @end
@interface NSHTTPURLResponse : NSURLResponse
@property(readonly) NSInteger statusCode;
@property(readonly) NSDictionary *allHeaderFields;
@end
@interface NSURLSessionTask : NSObject
@property(readonly) NSURLRequest *originalRequest;
- (void)resume;
@end
@interface NSURLSession : NSObject
+ (instancetype)sessionWithConfiguration:(NSURLSessionConfiguration *)c delegate:(id)d delegateQueue:(id)q;
- (NSURLSessionTask *)dataTaskWithRequest:(NSURLRequest *)r completionHandler:(void (^)(NSData *,NSURLResponse *,NSError *))handler;
@end
@interface NSNotification : NSObject @end
@interface NSLayoutConstraint : NSObject
@property BOOL active;
@end
@interface NSLayoutAnchor : NSObject
- (NSLayoutConstraint *)constraintEqualToAnchor:(NSLayoutAnchor *)a;
@end
typedef NSInteger UNAuthorizationStatus;
typedef NSUInteger UNNotificationPresentationOptions;
enum {UNAuthorizationStatusDenied=1,UNAuthorizationStatusAuthorized=2,UNAuthorizationStatusProvisional=3,
      UNAuthorizationOptionSound=2,UNAuthorizationOptionAlert=4,
      UNNotificationPresentationOptionSound=2,UNNotificationPresentationOptionBanner=16};
@protocol UNUserNotificationCenterDelegate @end
@interface UNNotification : NSObject @end
@interface UNNotificationSettings : NSObject
@property(readonly) UNAuthorizationStatus authorizationStatus;
@end
@interface UNNotificationSound : NSObject
+ (instancetype)defaultSound;
@end
@interface UNMutableNotificationContent : NSObject
@property(copy) NSString *title,*body;
@property(strong) UNNotificationSound *sound;
@end
@interface UNTimeIntervalNotificationTrigger : NSObject
+ (instancetype)triggerWithTimeInterval:(double)interval repeats:(BOOL)b;
@end
@interface UNNotificationRequest : NSObject
+ (instancetype)requestWithIdentifier:(NSString *)key content:(UNMutableNotificationContent *)content trigger:(id)t;
@end
@interface UNUserNotificationCenter : NSObject
+ (instancetype)currentNotificationCenter;
@property(weak) id delegate;
- (void)getNotificationSettingsWithCompletionHandler:(void (^)(UNNotificationSettings *))block;
- (void)requestAuthorizationWithOptions:(NSUInteger)opts completionHandler:(void (^)(BOOL,NSError *))block;
- (void)addNotificationRequest:(UNNotificationRequest *)req withCompletionHandler:(void (^)(NSError *))block;
- (void)removePendingNotificationRequestsWithIdentifiers:(NSArray *)keys;
@end
@protocol WKUIDelegate @end
@protocol WKNavigationDelegate @end
@protocol WKScriptMessageHandlerWithReply @end
typedef NSInteger WKNavigationActionPolicy;
enum {WKNavigationActionPolicyAllow=1,WKNavigationActionPolicyCancel=0,WKNavigationTypeLinkActivated=0,WKUserScriptInjectionTimeAtDocumentStart=0};
@interface WKFrameInfo : NSObject
@property(readonly) BOOL isMainFrame;
@property(readonly) NSURLRequest *request;
@end
@interface WKScriptMessage : NSObject
@property(readonly) WKFrameInfo *frameInfo;
@property(readonly) id body;
@end
@interface WKUserScript : NSObject
- (instancetype)initWithSource:(NSString *)js injectionTime:(NSInteger)time forMainFrameOnly:(BOOL)main;
@end
@interface WKContentWorld : NSObject
+ (instancetype)pageWorld;
@end
@interface WKUserContentController : NSObject
- (void)addScriptMessageHandlerWithReply:(id)h contentWorld:(WKContentWorld *)w name:(NSString *)n;
- (void)addUserScript:(WKUserScript *)script;
@end
@interface WKWebViewConfiguration : NSObject
@property(readonly) WKUserContentController *userContentController;
@end
@interface WKNavigationAction : NSObject
@property(readonly) WKFrameInfo *targetFrame;
@property(readonly) NSURLRequest *request;
@property(readonly) NSInteger navigationType;
@end
@interface WKWebView : NSObject
- (instancetype)initWithFrame:(CGRect)frame configuration:(WKWebViewConfiguration *)config;
- (id)loadFileURL:(NSURL *)file allowingReadAccessToURL:(NSURL *)dir;
- (id)reload;
@property(weak) id UIDelegate,navigationDelegate;
@property BOOL translatesAutoresizingMaskIntoConstraints;
@property(readonly) NSLayoutAnchor *topAnchor,*bottomAnchor,*leadingAnchor,*trailingAnchor;
@end
#if CAMPUS_IOS
enum {UIAlertControllerStyleAlert=1,UIAlertActionStyleCancel=1,UIAlertActionStyleDefault=0};
@protocol UIApplicationDelegate @end
@class UIViewController;
@interface UIResponder : NSObject @end
@interface UIScreen : NSObject
+ (instancetype)mainScreen;
@property(readonly) CGRect bounds;
@end
@interface UIWindow : NSObject
- (instancetype)initWithFrame:(CGRect)f;
@property(strong) UIViewController *rootViewController;
- (void)makeKeyAndVisible;
@end
@interface UIColor : NSObject
+ (instancetype)systemBackgroundColor;
@end
@interface UILayoutGuide : NSObject
@property(readonly) NSLayoutAnchor *topAnchor,*bottomAnchor,*leadingAnchor,*trailingAnchor;
@end
@interface UIView : NSObject
@property(strong) UIColor *backgroundColor;
@property(readonly) UILayoutGuide *safeAreaLayoutGuide;
- (void)addSubview:(id)view;
@end
@interface UIViewController : UIResponder
@property(readonly) UIView *view;
@property(readonly) UIViewController *presentedViewController;
- (void)presentViewController:(UIViewController *)v animated:(BOOL)b completion:(void (^)(void))block;
@end
@interface UIApplication : UIResponder
+ (instancetype)sharedApplication;
- (void)openURL:(NSURL *)url options:(NSDictionary *)opts completionHandler:(void (^)(BOOL))handler;
@end
@interface UITextField : UIView
@property(copy) NSString *text;
@end
@interface UIAlertAction : NSObject
+ (instancetype)actionWithTitle:(NSString *)t style:(NSInteger)s handler:(void (^)(UIAlertAction *))b;
@end
@interface UIAlertController : UIViewController
+ (instancetype)alertControllerWithTitle:(NSString *)t message:(NSString *)m preferredStyle:(NSInteger)s;
- (void)addTextFieldWithConfigurationHandler:(void (^)(UITextField *))handler;
- (void)addAction:(UIAlertAction *)action;
@property(readonly) NSArray *textFields;
@end
extern int UIApplicationMain(int,char **,NSString *,NSString *);
extern NSString *NSStringFromClass(Class);
#else
@protocol NSApplicationDelegate @end
typedef NSInteger NSModalResponse;
enum {NSModalResponseOK=1,NSAlertFirstButtonReturn=1000,NSApplicationActivationPolicyRegular=0,
 NSWindowStyleMaskTitled=1,NSWindowStyleMaskClosable=2,NSWindowStyleMaskMiniaturizable=4,
 NSWindowStyleMaskResizable=8,NSBackingStoreBuffered=2,NSFloatingWindowLevel=3};
@interface WKOpenPanelParameters : NSObject
@property(readonly) BOOL allowsMultipleSelection;
@end
@interface NSWorkspace : NSObject
+ (instancetype)sharedWorkspace;
- (BOOL)openURL:(NSURL *)url;
@end
@interface NSMenuItem : NSObject
@property(strong) id submenu;
@end
@interface NSMenu : NSObject
- (NSMenuItem *)addItemWithTitle:(NSString *)name action:(SEL)action keyEquivalent:(NSString *)key;
@end
@interface NSApplication : NSObject
+ (instancetype)sharedApplication;
@property(strong) NSMenu *mainMenu;
@property(weak) id delegate;
- (BOOL)setActivationPolicy:(NSInteger)policy;
- (void)activateIgnoringOtherApps:(BOOL)v;
- (void)run;
@end
@interface NSWindow : NSObject
- (instancetype)initWithContentRect:(CGRect)rc styleMask:(NSUInteger)mask backing:(NSUInteger)type defer:(BOOL)defer;
@property(copy) NSString *title;
@property BOOL releasedWhenClosed;
@property(strong) id contentView;
@property(weak) id initialFirstResponder;
@property CGSize minSize;
@property NSInteger level;
- (void)center;
- (BOOL)setFrameAutosaveName:(NSString *)name;
- (void)makeKeyAndOrderFront:(id)sender;
- (void)orderOut:(id)sender;
@end
@interface NSTextField : NSObject
- (instancetype)initWithFrame:(CGRect)frame;
@property(copy) NSString *stringValue;
@end
@interface NSAlert : NSObject
@property(copy) NSString *messageText,*informativeText;
@property(strong) id accessoryView;
@property(readonly) NSWindow *window;
- (id)addButtonWithTitle:(NSString *)title;
- (void)beginSheetModalForWindow:(NSWindow *)window completionHandler:(void (^)(NSModalResponse))done;
@end
@interface NSSavePanel : NSObject
+ (instancetype)savePanel;
@property(copy) NSString *nameFieldStringValue;
@property(readonly) NSURL *URL;
- (void)beginSheetModalForWindow:(NSWindow *)window completionHandler:(void (^)(NSModalResponse))done;
@end
@interface NSOpenPanel : NSSavePanel
+ (instancetype)openPanel;
@property BOOL allowsMultipleSelection,canChooseDirectories;
@property(readonly) NSArray *URLs;
@end
#endif

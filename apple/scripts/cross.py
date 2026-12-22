"""Cross-compile unsigned Mach-O development builds with LLVM, no Apple SDK.
The generated link descriptions specify public system imports, not code.
Use build.py on a Mac for an SDK-validated build.
"""
from pathlib import Path
import subprocess
from shutil import which

SYSTEM = """
__Block_object_assign __Block_object_dispose __NSConcreteStackBlock __NSConcreteGlobalBlock
__Unwind_Backtrace __Unwind_GetDataRelBase __Unwind_GetIP __Unwind_GetIPInfo
__Unwind_GetLanguageSpecificData __Unwind_GetRegionStart __Unwind_GetTextRelBase
__Unwind_Resume __Unwind_SetGR __Unwind_SetIP ___error ___stack_chk_fail ___stack_chk_guard
__dispatch_main_q __dyld_get_image_header __dyld_get_image_name __dyld_get_image_vmaddr_slide
__dyld_image_count __tlv_atexit __tlv_bootstrap _abort _accept _bind _bzero _calloc
_clock_gettime _close _closedir _connect _dirfd _dispatch_async _dispatch_get_global_queue
_dispatch_release _dispatch_semaphore_create _dispatch_semaphore_signal _dispatch_semaphore_wait
_free _freeaddrinfo _fstat _fstat$INODE64 _gai_strerror _getaddrinfo _getcwd _getenv
_getsockname _getsockopt _ioctl _listen _malloc _memcmp _memcpy _memmove _memset _mmap
_munmap _nanosleep _open _opendir _opendir$INODE64 _poll _posix_memalign _pthread_attr_destroy
_pthread_attr_init _pthread_attr_setstacksize _pthread_create _pthread_detach
_pthread_mutex_destroy _pthread_mutex_init _pthread_mutex_lock _pthread_mutex_trylock
_pthread_mutex_unlock _pthread_mutexattr_destroy _pthread_mutexattr_init
_pthread_mutexattr_settype _pthread_setname_np _readdir_r _readdir_r$INODE64 _realloc
_recv _send _setsockopt _socket _strerror_r _strlen _sysconf _write _writev
_CCRandomGenerateBytes _arc4random_buf _getentropy _mach_absolute_time _mach_timebase_info
___bzero _close$NOCANCEL _mprotect _pthread_get_stackaddr_np _pthread_get_stacksize_np _pthread_self _sigaltstack
""".split()
OBJC = """
__objc_empty_cache _objc_alloc _objc_alloc_init _objc_autoreleasePoolPop _objc_autoreleasePoolPush
_objc_autoreleaseReturnValue _objc_msgSend _objc_release _objc_retain _objc_retainAutoreleasedReturnValue
_objc_storeStrong _objc_unsafeClaimAutoreleasedReturnValue _objc_retainBlock _objc_retainAutorelease
_objc_retainAutoreleaseReturnValue _objc_opt_class _objc_opt_isKindOfClass _objc_opt_new _objc_claimAutoreleasedReturnValue
""".split()

def framework(name,ios):
    if name.startswith('/'):return name
    root='/System/Library/Frameworks/'+name+'.framework/'
    return root+('' if ios else ('Versions/C/' if name in ['Foundation','AppKit'] else 'Versions/A/'))+name

def interfaces(ios):
    classes={
        'Foundation':'NSArray NSBundle NSData NSDate NSDictionary NSFileManager NSHTTPURLResponse NSJSONSerialization NSMutableDictionary NSMutableURLRequest NSNull NSNumber NSString NSURL NSURLSession NSURLSessionConfiguration NSUUID',
        'WebKit':'WKContentWorld WKUserScript WKWebView WKWebViewConfiguration',
        'UserNotifications':'UNMutableNotificationContent UNNotificationRequest UNNotificationSound UNTimeIntervalNotificationTrigger UNUserNotificationCenter',
        '/usr/lib/libobjc.A.dylib':'NSObject',
    }
    if ios:classes['UIKit']='UIAlertAction UIAlertController UIApplication UIColor UIResponder UIScreen UIViewController UIWindow NSLayoutConstraint'
    else:classes['AppKit']='NSAlert NSApplication NSMenu NSOpenPanel NSSavePanel NSTextField NSWindow NSWorkspace'
    symbols={k:[s+c for c in v.split() for s in ('_OBJC_CLASS_$_','_OBJC_METACLASS_$_')] for k,v in classes.items()}
    symbols['/usr/lib/libSystem.B.dylib']=SYSTEM
    symbols['/usr/lib/libobjc.A.dylib']+=OBJC
    symbols['CoreFoundation']=['___CFConstantStringClassReference']
    symbols['Foundation']+=['_NSStringFromClass']
    if ios:symbols['UIKit']+=['_UIApplicationMain']
    return symbols

def build(target,arch,system,minimum,static,out):
    run=lambda *args:subprocess.run(args,check=True)
    folder=out.parent/(target+'-interfaces')
    folder.mkdir(parents=True,exist_ok=True)
    ios=system!='macos'
    platform='ios-simulator' if system=='ios-simulator' else system
    triple=arch+'-apple-'+('ios' if ios else 'macos')+minimum+('-simulator' if system=='ios-simulator' else '')
    obj=folder/'Campus.o'
    run('clang','-target',triple,'-fobjc-arc','-fblocks','-Os','-Werror','-DCAMPUS_CROSS=1',
        '-DCAMPUS_IOS='+str(int(ios)),'-I','scripts','-c','Native/Campus.m','-o',obj)
    desc=[]
    for key,exports in interfaces(ios).items():
        dst=folder/(Path(key).name+'.tbd')
        desc.append(dst)
        label=arch+'-'+platform
        text='--- !tapi-tbd\ntbd-version: 4\ntargets: [ '+label+' ]\n'
        text+="install-name: '"+framework(key,ios)+"'\nexports:\n  - targets: [ "+label+" ]\n"
        text+="    symbols: [ "+', '.join("'"+s+"'" for s in exports)+" ]\n...\n"
        dst.write_text(text)
    run('ld64.lld','-arch',arch,'-platform_version',platform,minimum,minimum,
        '-dead_strip','-no_adhoc_codesign','-o',out,obj,static,*desc)

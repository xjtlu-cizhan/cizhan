# Add native resources to the disposable Tauri Android project after android init.
from pathlib import Path
import re, shutil
src=Path(__file__).resolve().parent
root=src.parents[1]/'src-tauri/gen/android/app/src/main'
def install():
    manifest=root/'AndroidManifest.xml'
    if not manifest.exists():return
    activity=next(root.rglob('MainActivity.kt'))
    code=activity.read_text()
    if 'StudyBridge.bind' not in code:
        code,n=re.subn(r'(class MainActivity\s*:\s*TauriActivity\(\)\s*\{)',r'\1\n    override fun onPostResume() { super.onPostResume(); com.cizhan.campusdesk.StudyBridge.bind(this) }',code,count=1)
        if not n:raise ValueError('Expected Tauri MainActivity')
        activity.write_text(code)
    for java in src.glob('*.java'):shutil.copyfile(java,activity.parent/java.name)
    s=manifest.read_text()
    # WebView renders our text. AndroidX's optional downloadable emoji font
    # keeps a provider dependency on GMS during startup. A provider restart
    # then kills the activity on Android 14 (REASON_DEPENDENCY_DIED).
    if 'androidx.emoji2.text.EmojiCompatInitializer' not in s:
        s=s.replace('</application>','''<provider xmlns:tools="http://schemas.android.com/tools"
            android:name="androidx.startup.InitializationProvider"
            android:authorities="${applicationId}.androidx-startup"
            android:exported="false" tools:node="merge">
            <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/>
        </provider>
    </application>''')
        manifest.write_text(s)
    if 'com.cizhan.campusdesk.StudyVoice' not in s:
        s=s.replace('<application','''<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK"/>
    <queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries>
    <application''',1)
        s=s.replace('</application>','''<service android:name="com.cizhan.campusdesk.StudyVoice" android:exported="false" android:foregroundServiceType="mediaPlayback"/>
        <receiver android:name="com.cizhan.campusdesk.StudyWidget" android:exported="false" android:label="Campus Desk">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/study_widget"/>
        </receiver>
    </application>''')
        manifest.write_text(s)
    if 'com.cizhan.campusdesk.FocusAlarm' not in s:
        s=s.replace('<application','<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>\n    <application',1)
        s=s.replace('</application>','<receiver android:name="com.cizhan.campusdesk.FocusAlarm" android:exported="false"/>\n    </application>')
        manifest.write_text(s)
    for folder in ('xml','layout'):(root/'res'/folder).mkdir(exist_ok=True,parents=True)
    (root/'res/xml/study_widget.xml').write_text('''<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android" android:minWidth="215dp" android:minHeight="110dp" android:initialLayout="@layout/study_today" android:updatePeriodMillis="0" android:resizeMode="horizontal|vertical" android:widgetCategory="home_screen"/>''')
    (root/'res/layout/study_today.xml').write_text('''<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/study_widget" android:layout_width="match_parent" android:layout_height="match_parent" android:background="#E3F5EF" android:gravity="center_vertical" android:padding="14dp" android:orientation="vertical">
        <TextView android:id="@+id/study_title" android:text="Campus Desk" android:textColor="#096853" android:textStyle="bold" android:textSize="16sp" android:layout_width="match_parent" android:layout_height="wrap_content"/>
        <ProgressBar android:id="@+id/study_progress" style="?android:attr/progressBarStyleHorizontal" android:layout_width="match_parent" android:layout_height="12dp"/>
        <TextView android:id="@+id/study_summary" android:textColor="#192B32" android:textSize="14sp" android:layout_width="match_parent" android:layout_height="wrap_content"/>
    </LinearLayout>''')
    print('Android study widget and speech service installed')
install()

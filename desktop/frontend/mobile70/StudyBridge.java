package com.cizhan.campusdesk;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.WebView;
import android.widget.*;
import org.json.*;

// No JavaScript interface is exported. Only read explicit controls from the local application.
public final class StudyBridge {
    static WebView web(View v){
        if(v instanceof WebView)return (WebView)v;
        if(v instanceof ViewGroup){
            ViewGroup g=(ViewGroup)v;
            for(int i=0;i<g.getChildCount();i++){
                WebView w=web(g.getChildAt(i)); if(w!=null)return w;
            }
        }
        return null;
    }
    static int generation;
    public static void bind(Activity a){
        int epoch=++generation;
        Handler handler=new Handler(Looper.getMainLooper());
        handler.postDelayed(new Runnable(){
            String last="", lastTimer=null;
            public void run(){
                if(epoch!=generation||a.isFinishing()||a.isDestroyed())return;
                View root=a.getWindow().getDecorView();
                if(!root.isShown()){handler.postDelayed(this,1500);return;}
                WebView w=web(root);
                if(w!=null && w.getUrl()!=null && "tauri.localhost".equals(Uri.parse(w.getUrl()).getHost())){
                    w.evaluateJavascript("(function(){var r=window.studyAudio70;window.studyAudio70=null;return {timer:localStorage.getItem('desk40.clock100'),stats:localStorage.getItem('desk40.widget70'),audio:r}})()",s->{
                        try{
                            JSONObject o=new JSONObject(s);
                            String timer=o.optString("timer","");
                            if(!timer.equals(lastTimer)){
                                FocusAlarm.sync(a,timer);
                                lastTimer=timer;
                            }
                            String stats=o.optString("stats","");
                            if(stats.startsWith("{")&&!stats.equals(last)&&stats.length()<1024){
                                last=stats;
                                a.getSharedPreferences("today70",0).edit().putString("stats",stats).apply();
                                StudyWidget.refresh(a);
                            }
                            if(o.has("audio")&&!o.isNull("audio")){
                                String list=o.getString("audio");
                                Intent intent=new Intent(a,StudyVoice.class);
                                if(list.equals("stop"))a.stopService(intent);
                                else if(list.length()<48000){
                                    intent.putExtra("words",list);
                                    if(Build.VERSION.SDK_INT>=26)a.startForegroundService(intent);else a.startService(intent);
                                }
                            }
                        }catch(Exception e){Toast.makeText(a,"请在前台打开工作台，检查语音服务",Toast.LENGTH_SHORT).show();}
                    });
                }
                handler.postDelayed(this,900);
            }
        },350);
    }
}

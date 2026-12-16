package com.cizhan.campusdesk;
import android.app.*;
import android.content.*;
import android.media.*;
import android.os.*;
import android.speech.tts.*;
import android.widget.Toast;
import java.util.Locale;
import org.json.*;

public final class StudyVoice extends Service {
    static final String CHANNEL="study_listening";
    private TextToSpeech tts;
    private JSONArray words;
    private int index,epoch;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private AudioManager manager;
    private final AudioManager.OnAudioFocusChangeListener focus=c->{if(c<0)stopSelf();};
    public IBinder onBind(Intent i){return null;}
    @SuppressWarnings("deprecation")
    private Notification notification(){
        Notification.Builder b;
        if(Build.VERSION.SDK_INT>=26){
            NotificationManager m=getSystemService(NotificationManager.class);
            m.createNotificationChannel(new NotificationChannel(CHANNEL,"后台听词",NotificationManager.IMPORTANCE_LOW));
            b=new Notification.Builder(this,CHANNEL);
        }else b=new Notification.Builder(this);
        PendingIntent stop=PendingIntent.getService(this,1,new Intent(this,StudyVoice.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        return b.setSmallIcon(android.R.drawable.ic_media_play).setContentTitle("Campus Desk · 后台听词")
           .setContentText("正在播放所选单词").setOngoing(true).addAction(android.R.drawable.ic_media_pause,"停止",stop).build();
    }
    private void fail(){
        Toast.makeText(this,"无法播放，请检查音频权限和中英文语音包",Toast.LENGTH_LONG).show();stopSelf();
    }
    private void play(int current){
        if(epoch!=current||tts==null)return;
        if(index>=words.length()*2){stopSelf();return;}
        JSONArray pair=words.optJSONArray(index/2);
        if(pair==null){stopSelf();return;}
        String text=pair.optString(index%2,"");
        if(text.isEmpty()){index++;handler.post(()->play(current));return;}
        if(tts.setLanguage(index%2==0?Locale.US:Locale.SIMPLIFIED_CHINESE)<0 ||
           tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,"word-"+index)==TextToSpeech.ERROR)fail();
    }
    @SuppressWarnings("deprecation")
    public int onStartCommand(Intent i,int flags,int startId){
        if(i==null||"stop".equals(i.getAction())){stopSelf();return START_NOT_STICKY;}
        startForeground(7092,notification());
        int current=++epoch;
        try{
            words=new JSONArray(i.getStringExtra("words"));
            if(words.length()>80)throw new IllegalArgumentException();
            manager=(AudioManager)getSystemService(AUDIO_SERVICE);
            if(manager.requestAudioFocus(focus,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED)throw new IllegalStateException();
            index=0;
            if(tts!=null){tts.stop();tts.shutdown();}
            tts=new TextToSpeech(this,status->handler.post(()->{
                if(epoch!=current)return;
                if(status!=TextToSpeech.SUCCESS){fail();return;}
                tts.setSpeechRate(.90f);
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                    public void onStart(String id){}
                    public void onDone(String id){handler.postDelayed(()->{if(epoch==current){index++;play(current);}},600);}
                    public void onError(String id){handler.post(()->{if(epoch==current)fail();});}
                });
                play(current);
            }));
        }catch(Exception e){fail();}
        return START_NOT_STICKY;
    }
    @SuppressWarnings("deprecation")
    public void onDestroy(){
        epoch++;handler.removeCallbacksAndMessages(null);
        if(tts!=null){tts.stop();tts.shutdown();}
        if(manager!=null)manager.abandonAudioFocus(focus);
        stopForeground(true);super.onDestroy();
    }
}

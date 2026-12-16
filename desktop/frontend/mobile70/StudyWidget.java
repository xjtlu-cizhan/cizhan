package com.cizhan.campusdesk;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import org.json.*;

public final class StudyWidget extends AppWidgetProvider {
    public static void refresh(Context c){
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        if(m==null)return;
        int[] ids=m.getAppWidgetIds(new ComponentName(c,StudyWidget.class));
        if(ids.length>0)new StudyWidget().onUpdate(c,m,ids);
    }
    public void onUpdate(Context c,AppWidgetManager m,int[] ids){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.study_today);
        try{
            JSONObject s=new JSONObject(c.getSharedPreferences("today70",0).getString("stats","{}"));
            v.setTextViewText(R.id.study_title,"今日学习   "+s.optString("date",""));
            v.setTextViewText(R.id.study_summary,s.optString("text","点击打开工作台"));
            v.setProgressBar(R.id.study_progress,100,s.optInt("pct",0),false);
        }catch(Exception ignored){}
        Intent i=c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if(i!=null)v.setOnClickPendingIntent(R.id.study_widget,PendingIntent.getActivity(c,0,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
        m.updateAppWidget(ids,v);
    }
}

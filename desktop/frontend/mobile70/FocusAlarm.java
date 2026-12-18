package com.cizhan.campusdesk;

import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.JSONObject;

// System alarm survives suspension of WebView timers. No study material leaves the device.
public final class FocusAlarm extends BroadcastReceiver {
    private static final String CHANNEL = "study-clock";
    private static final int ID = 7100;

    static void sync(Context ctx, String json) throws Exception {
        AlarmManager alarms = (AlarmManager)ctx.getSystemService(Context.ALARM_SERVICE);
        Intent intent = new Intent(ctx, FocusAlarm.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        JSONObject timer = json.startsWith("{") ? new JSONObject(json) : new JSONObject();
        long end = timer.optLong("end");
        PendingIntent pending = PendingIntent.getBroadcast(ctx, ID, intent.putExtra("end", end), flags);
        alarms.cancel(pending);
        ctx.getSharedPreferences(CHANNEL,0).edit().putLong("end", end).apply();
        if (end <= System.currentTimeMillis()) return;
        if (Build.VERSION.SDK_INT >= 23)
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pending);
        else alarms.set(AlarmManager.RTC_WAKEUP, end, pending);
    }

    @Override public void onReceive(Context ctx, Intent intent) {
        long end = intent.getLongExtra("end",0);
        if (end <= 0 || end != ctx.getSharedPreferences(CHANNEL,0).getLong("end",0)) return;
        NotificationManager nm = (NotificationManager)ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL,"学习计时",NotificationManager.IMPORTANCE_HIGH));
            builder = new Notification.Builder(ctx, CHANNEL);
        } else builder = new Notification.Builder(ctx);
        Intent launch = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (launch != null) builder.setContentIntent(PendingIntent.getActivity(ctx, ID, launch,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        try {
            nm.notify(ID, builder.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentTitle("Campus Desk").setContentText("计时结束，点击返回查看学习进度")
                    .setAutoCancel(true).build());
        } catch (SecurityException ignored) { /* Notifications may be disabled. */ }
    }
}

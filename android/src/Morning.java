package id.qreativa.jeda;

import android.app.*;
import android.content.*;
import android.graphics.Color;
import org.json.*;
import java.time.ZonedDateTime;

public final class Morning extends BroadcastReceiver {
    static final String CHANNEL="morning", ACTION="id.qreativa.jeda.MORNING";
    static final int ID=701;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("morning",Context.MODE_PRIVATE);}

    static NotificationManager manager(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        NotificationChannel channel=new NotificationChannel(CHANNEL,"Progres harian",NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription("Ringkasan waktu bertahan di Jeda");
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        nm.createNotificationChannel(channel);
        return nm;
    }
    static boolean allowed(Context c){
        NotificationManager nm=manager(c);
        return nm.areNotificationsEnabled() && nm.getNotificationChannel(CHANNEL).getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }
    static void update(Context c,String account,JSONArray items,boolean enabled,boolean names,int minute) throws JSONException{
        SharedPreferences p=prefs(c);
        if(account.isEmpty()||items.length()==0||!enabled){
            p.edit().remove("account").remove("items").remove("names").remove("minute").remove("last").apply();
            manager(c).cancel(ID);
            schedule(c);
            return;
        }
        JSONArray minimal=new JSONArray();
        for(int i=0;i<items.length();i++){
            JSONObject src=items.getJSONObject(i);
            long start=src.getLong("start");
            JSONObject item=new JSONObject().put("start",start);
            if(names)item.put("name",src.getString("name"));
            minimal.put(item);
        }
        String data=minimal.toString();
        if(!data.equals(p.getString("items",""))||names!=p.getBoolean("names",false))manager(c).cancel(ID);
        boolean changed=minute!=p.getInt("minute",-1)||!account.equals(p.getString("account",""));
        p.edit().putString("account",account).putString("items",data).putInt("minute",minute).putBoolean("names",names).apply();
        if(changed)schedule(c);
    }
    static void restoreIfMissing(Context c){
        SharedPreferences p=prefs(c);
        if(!p.contains("items"))return;
        PendingIntent existing=PendingIntent.getBroadcast(c,ID,new Intent(c,Morning.class).setAction(ACTION),
            PendingIntent.FLAG_NO_CREATE|PendingIntent.FLAG_IMMUTABLE);
        // Avoid replacing today's alarm while Android may still be deferring it.
        if(existing==null || p.getLong("scheduledAt",0L)<System.currentTimeMillis()-18000000L)
            schedule(c);
    }
    static void schedule(Context c){
        SharedPreferences p=prefs(c);
        AlarmManager am=c.getSystemService(AlarmManager.class);
        PendingIntent alarm=PendingIntent.getBroadcast(c,ID,new Intent(c,Morning.class).setAction(ACTION),
            PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        if(!p.contains("items")){am.cancel(alarm);alarm.cancel();p.edit().remove("scheduledAt").apply();return;}
        long when=Progress.next(ZonedDateTime.now(),p.getInt("minute",420)).toInstant().toEpochMilli();
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,alarm);
        p.edit().putLong("scheduledAt",when).apply();
    }
    @Override public void onReceive(Context c,Intent intent){
        SharedPreferences p=prefs(c);
        if(!p.contains("items"))return;
        schedule(c);
        if(!ACTION.equals(intent.getAction()))return;
        ZonedDateTime now=ZonedDateTime.now();
        String date=now.toLocalDate().toString();
        if(date.equals(p.getString("last",""))||now.getHour()*60+now.getMinute()<p.getInt("minute",420))return;
        try{
            if(send(c,new JSONArray(p.getString("items","[]")),p.getBoolean("names",false)))
                p.edit().putString("last",date).apply();
        }catch(JSONException ignored){}
    }
    static boolean send(Context c,JSONArray items,boolean names) throws JSONException {
        if(items.length()==0||!allowed(c))return false;
        long now=System.currentTimeMillis();
        StringBuilder body=new StringBuilder();
        for(int i=0;i<Math.min(6,items.length());i++){
            JSONObject h=items.getJSONObject(i);
            String time=Progress.duration(h.getLong("start"),now);
            String label=names?h.optString("name",""):"";
            if(items.length()==1){
                body.append("Selamat, Anda sudah bertahan ").append(time).append("! Teruskan langkah kecil ini.");
                if(!label.isEmpty())body.append("\n").append(label);
            }else {
                if(i>0)body.append("\n");
                body.append(label.isEmpty()?"Kebiasaan "+(i+1):label).append(" · ").append(time);
            }
        }
        if(items.length()>6)body.append("\n+ ").append(items.length()-6).append(" kebiasaan lainnya");
        PendingIntent open=PendingIntent.getActivity(c,ID,new Intent(c,MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification pub=new Notification.Builder(c,CHANNEL).setSmallIcon(R.drawable.notify)
            .setContentTitle("Jeda").setContentText("Ringkasan harian Anda sudah siap.").build();
        String title=items.length()==1?"Selamat pagi 🌱":"Selamat, Anda terus bertahan! 🌱";
        Notification n=new Notification.Builder(c,CHANNEL).setContentTitle(title)
            .setContentText(body.toString().split("\n")[0]).setStyle(new Notification.BigTextStyle().bigText(body.toString()))
            .setLargeIcon(android.graphics.drawable.Icon.createWithResource(c,R.drawable.badge))
            .setSmallIcon(R.drawable.notify).setColor(Color.rgb(26,157,133)).setVisibility(Notification.VISIBILITY_PRIVATE)
            .setPublicVersion(pub).setContentIntent(open).setAutoCancel(true).build();
        try{manager(c).notify(ID,n);return true;}catch(SecurityException e){return false;}
    }
}

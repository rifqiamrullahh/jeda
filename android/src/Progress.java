package id.qreativa.jeda;

import java.time.ZonedDateTime;

final class Progress {
    static String duration(long start,long now){
        long minutes=Math.max(0L,now-start)/60000L;
        if(minutes<1)return "kurang dari 1 menit";
        long days=minutes/1440,hours=(minutes/60)%24;
        if(days>0)return days+" hari"+(hours>0?" "+hours+" jam":"");
        if(hours>0)return hours+" jam"+(minutes%60>0?" "+minutes%60+" menit":"");
        return minutes+" menit";
    }
    static ZonedDateTime next(ZonedDateTime now,int minute){
        ZonedDateTime target=now.withHour(minute/60).withMinute(minute%60).withSecond(0).withNano(0);
        return target.isAfter(now)?target:target.plusDays(1);
    }
}

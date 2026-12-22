package id.qreativa.jeda;
import java.time.ZonedDateTime;
public final class ProgressTest{
    public static void main(String[] args){
        long n=1234567890123L;
        assert Progress.duration(n-74*3600000L,n).equals("3 hari 2 jam");
        assert Progress.duration(n-24*3600000L,n).equals("1 hari");
        assert Progress.duration(n-61*60000L,n).equals("1 jam 1 menit");
        assert Progress.duration(n-7*60000L,n).equals("7 menit");
        assert Progress.duration(n,n).equals("kurang dari 1 menit");
        ZonedDateTime morning=ZonedDateTime.parse("2026-12-22T07:00:00+07:00[Asia/Jakarta]");
        assert Progress.next(morning.minusMinutes(1),420).equals(morning);
        assert Progress.next(morning,420).equals(morning.plusDays(1));
        assert Progress.next(morning.plusHours(13),420).equals(morning.plusDays(1));
        assert Progress.next(morning,485).equals(morning.plusMinutes(65));
        System.out.println("PASS");
    }
}

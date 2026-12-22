package id.qreativa.jeda;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import android.widget.*;

public final class MainActivity extends Activity {
    private static final String HOME = "https://jeda-mu.vercel.app/";
    private static final int NIGHT=0xff080f1c, MINT=0xff62e9c6;
    private WebView web;
    private LinearLayout cover;
    private TextView status;
    private ProgressBar spinner;
    private Button retry;
    private boolean failed;
    private int dp(int n) { return Math.round(n*getResources().getDisplayMetrics().density); }
    private final Runnable timeout=()->{
        if (cover.getVisibility()==View.VISIBLE && !failed) {
            web.stopLoading();
            error();
        }
    };

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(NIGHT);
        if(Build.VERSION.SDK_INT>=30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,w)->{
                Insets s=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(s.left,s.top,s.right,s.bottom);
                return w;
            });
        } else root.setFitsSystemWindows(true);
        web=new WebView(this);
        web.setBackgroundColor(NIGHT);
        root.addView(web);
        cover=new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setGravity(Gravity.CENTER);
        cover.setBackgroundColor(NIGHT);
        cover.setPadding(dp(24),0,dp(24),0);
        ImageView mark=new ImageView(this);
        mark.setImageResource(R.drawable.launcher);
        cover.addView(mark,dp(112),dp(112));
        TextView title=new TextView(this);
        title.setText("Jeda");
        title.setTextSize(31);
        title.setTextColor(0xffffffff);
        cover.addView(title);
        status=new TextView(this);
        status.setTextSize(16);
        status.setTextColor(0xffcbd7ef);
        status.setGravity(Gravity.CENTER);
        status.setPadding(0,dp(14),0,dp(26));
        cover.addView(status);
        spinner=new ProgressBar(this);
        cover.addView(spinner,dp(30),dp(30));
        retry=new Button(this);
        retry.setText("Coba lagi");
        retry.setAllCaps(false);
        retry.setTextColor(NIGHT);
        GradientDrawable bg=new GradientDrawable();
        bg.setCornerRadius(dp(14)); bg.setColor(MINT);
        retry.setBackground(bg);
        retry.setOnClickListener(v->load());
        cover.addView(retry,dp(155),dp(50));
        root.addView(cover);
        setContentView(root);
        WebSettings prefs=web.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(false);
        prefs.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                Uri u=r.getUrl();
                return !"https".equals(u.getScheme())||!"jeda-mu.vercel.app".equals(u.getEncodedAuthority());
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
                if(r.isForMainFrame()) error();
            }
            @Override public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse e){
                if(r.isForMainFrame()) error();
            }
            @Override public void onPageFinished(WebView v,String url){
                if(!failed && HOME.equals(url)) checkReady();
            }
        });
        load();
    }
    private WebMessagePort channel;
    private String account="";
    private org.json.JSONArray items=new org.json.JSONArray();
    private boolean offered;
    private Runnable afterPermission;

    private void connectReminders(){
        if(channel!=null)channel.close();
        WebMessagePort[] ports=web.createWebMessageChannel();
        channel=ports[0];
        channel.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
            @Override public void onMessage(WebMessagePort port,WebMessage message){
                if(port!=channel || !HOME.equals(web.getUrl()) || isFinishing() || isDestroyed())return;
                String data=message.getData();
                if("settings".equals(data)){settings();return;}
                try{
                    org.json.JSONObject snapshot=new org.json.JSONObject(data);
                    items=snapshot.getJSONArray("items");
                    account=snapshot.getString("account");
                    android.content.SharedPreferences p=Morning.prefs(MainActivity.this);
                    boolean enabled=!account.isEmpty()&&account.equals(p.getString("account",""));
                    Morning.update(MainActivity.this,account,items,enabled,p.getBoolean("names",false),p.getInt("minute",420));
                    if(!offered&&!account.isEmpty()&&items.length()>0&&!enabled&&!p.getBoolean("asked",false)){
                        offered=true;
                        p.edit().putBoolean("asked",true).apply();
                        settings();
                    }
                }catch(org.json.JSONException ignored){}
            }
        });
        web.postWebMessage(new WebMessage("jeda:android:1",new WebMessagePort[]{ports[1]}),Uri.parse(HOME));
    }
    private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
    private void settings(){
        if(account.isEmpty()||items.length()==0){toast("Masuk dan tambahkan kebiasaan untuk menerima notifikasi.");return;}
        android.content.SharedPreferences p=Morning.prefs(this);
        int minute=p.getInt("minute",420);
        LinearLayout layout=new LinearLayout(this);
        layout.setPadding(dp(22),dp(10),dp(22),dp(8));
        layout.setOrientation(LinearLayout.VERTICAL);
        TextView info=new TextView(this);
        info.setText("Terima progres harian dari data terakhir di HP ini. Waktu pengiriman mengikuti jam lokal dan bisa tertunda oleh Android.");
        info.setTextSize(15);
        layout.addView(info);
        TimePicker clock=new TimePicker(this,null,android.R.attr.timePickerStyle);
        clock.setIs24HourView(true);
        clock.setHour(minute/60);
        clock.setMinute(minute%60);
        layout.addView(clock);
        CheckBox names=new CheckBox(this);
        names.setText("Tampilkan nama kebiasaan");
        names.setChecked(p.getBoolean("names",false));
        layout.addView(names);
        Button test=new Button(this);
        test.setText("Coba notifikasi");
        test.setOnClickListener(v->authorize(()->{
            try{
                if(Morning.send(this,items,names.isChecked()))toast("Periksa panel notifikasi.");
            }catch(org.json.JSONException ignored){}
        }));
        layout.addView(test);
        ScrollView scroll=new ScrollView(this);
        scroll.addView(layout);
        android.app.AlertDialog.Builder dialog=new android.app.AlertDialog.Builder(this)
            .setTitle("Notifikasi pagi").setView(scroll)
            .setPositiveButton(p.contains("items")?"Simpan":"Aktifkan",(d,w)->{
                int at=clock.getHour()*60+clock.getMinute();
                authorize(()->{
                    try{
                        Morning.update(this,account,items,true,names.isChecked(),at);
                        toast(String.format(java.util.Locale.US,"Notifikasi harian aktif sekitar %02d.%02d",at/60,at%60));
                    }catch(org.json.JSONException ignored){}
                });
            }).setNegativeButton("Batal",null);
        if(p.contains("items"))dialog.setNeutralButton("Matikan",(d,w)->{
            try{Morning.update(this,account,items,false,false,420);toast("Notifikasi dimatikan.");}catch(org.json.JSONException ignored){}
        });
        dialog.show();
    }
    private void authorize(Runnable action){
        Morning.manager(this);
        if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED){
            afterPermission=action;
            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},77);
        }else if(Morning.allowed(this))action.run();
        else permissionsHelp();
    }
    private void permissionsHelp(){
        new android.app.AlertDialog.Builder(this).setTitle("Notifikasi belum diizinkan")
            .setMessage("Izinkan notifikasi Jeda di Android, lalu aktifkan kembali dari Pengaturan di Jeda.")
            .setNegativeButton("Batal",null)
            .setPositiveButton("Buka pengaturan",(d,w)->startActivity(new android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName())))
            .show();
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
        super.onRequestPermissionsResult(request,permissions,results);
        if(request==77){
            Runnable action=afterPermission;
            afterPermission=null;
            if(action!=null && Morning.allowed(this))action.run();else permissionsHelp();
        }
    }
    private void checkReady(){
        if(failed || isFinishing() || isDestroyed()) return;
        web.evaluateJavascript("!!document.querySelector('main .hero')", result->{
            if(failed || isFinishing() || isDestroyed())return;
            if("true".equals(result)) {
                cover.removeCallbacks(timeout);
                cover.setVisibility(View.GONE);
                web.requestFocus();
                connectReminders();
            } else cover.postDelayed(this::checkReady,250);
        });
    }
    private void load(){
        failed=false;
        cover.setVisibility(View.VISIBLE);
        status.setText("Memuat perjalananmu…");
        retry.setVisibility(View.GONE);
        spinner.setVisibility(View.VISIBLE);
        cover.postDelayed(timeout,30000);
        web.loadUrl(HOME);
    }
    private void error(){
        failed=true;
        cover.removeCallbacks(timeout);
        status.setText("Jeda belum bisa dimuat. Periksa koneksi internet lalu coba lagi.");
        spinner.setVisibility(View.GONE);
        retry.setVisibility(View.VISIBLE);
        cover.setVisibility(View.VISIBLE);
    }
    @Override public void onBackPressed(){
        if(cover.getVisibility()==View.VISIBLE){finish();return;}
        web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.dispatchEvent(new Event('cancel',{cancelable:true}));return true}const b=document.querySelector('nav button');if(b&&!b.classList.contains('active')){b.click();return true}return false})()",r->{
            if(!"true".equals(r))moveTaskToBack(true);
        });
    }
    @Override protected void onPause(){web.onPause();CookieManager.getInstance().flush();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();Morning.restoreIfMissing(this);}
    @Override protected void onDestroy(){
        cover.removeCallbacks(timeout);
        ((ViewGroup)web.getParent()).removeView(web);
        if(channel!=null)channel.close();
        web.destroy();
        super.onDestroy();
    }
}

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
        mark.setImageResource(R.drawable.waves);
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
    private void checkReady(){
        if(failed || isFinishing() || isDestroyed()) return;
        web.evaluateJavascript("!!document.querySelector('main .hero')", result->{
            if(failed || isFinishing() || isDestroyed())return;
            if("true".equals(result)) {
                cover.removeCallbacks(timeout);
                cover.setVisibility(View.GONE);
                web.requestFocus();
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
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){
        cover.removeCallbacks(timeout);
        ((ViewGroup)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}

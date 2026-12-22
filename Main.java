package kr.practice.kiosk;
import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.view.View;
import android.widget.FrameLayout;
import android.webkit.JavascriptInterface;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private WebView view;

    public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        FrameLayout root = new FrameLayout(this);
        root.addView(view);
        int layout = getResources().getIdentifier("loading", "layout", getPackageName());
        View loading = getLayoutInflater().inflate(layout, root, false);
        root.addView(loading);
        setContentView(root);
        view.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView browser, String url) {
                loading.animate().alpha(0f).setDuration(160)
                    .withEndAction(() -> root.removeView(loading)).start();
            }
        });
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setBlockNetworkLoads(true);
        view.addJavascriptInterface(this, "KioskDisplay");
        view.loadUrl("file:///android_asset/index.html");
    }

    @JavascriptInterface
    public void tableMode(boolean enabled) {
        runOnUiThread(() -> setRequestedOrientation(enabled
            ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            : ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT));
    }

    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(5894);
    }

    public void onBackPressed() {
        view.evaluateJavascript("typeof s==='undefined'||s.page==='launcher'", result -> {
            if ("true".equals(result)) finish();
            else view.evaluateJavascript("back()", null);
        });
    }
}

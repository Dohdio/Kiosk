package kr.practice.kiosk;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private WebView view;

    public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        setContentView(view);
        view.setWebViewClient(new WebViewClient());
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setBlockNetworkLoads(true);
        view.loadUrl("file:///android_asset/index.html");
    }

    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(5894);
    }

    public void onBackPressed() {
        view.evaluateJavascript("typeof s==='undefined'||s.page==='home'", result -> {
            if ("true".equals(result)) finish();
            else view.evaluateJavascript("back()", null);
        });
    }
}

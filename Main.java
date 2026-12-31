package kr.practice.kiosk;
import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.webkit.JavascriptInterface;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private WebView view;
    private boolean landscape;
    private int originalWidth, originalHeight;

    private final class KioskFrame extends FrameLayout {
        KioskFrame() {
            super(Main.this);
            setBackgroundColor(android.graphics.Color.BLACK);
            addView(view, new LayoutParams(LayoutParams.MATCH_PARENT,
                LayoutParams.MATCH_PARENT, Gravity.CENTER));
        }

        @Override protected void onMeasure(int widthSpec, int heightSpec) {
            // Some windows keep their original bounds despite an orientation request.
            int width = MeasureSpec.getSize(widthSpec);
            int height = MeasureSpec.getSize(heightSpec);
            boolean rotate = width > 0 && height > 0 && (landscape ? width < height : width > height);
            LayoutParams params = (LayoutParams) view.getLayoutParams();
            int availableWidth = rotate ? height : width;
            int availableHeight = rotate ? width : height;
            float scale = 1f;
            if (originalWidth > 0 && originalHeight > 0 && width > 0 && height > 0) {
                // Keep the landscape CSS viewport intact. Only scale the rendered surface.
                params.width = originalWidth;
                params.height = originalHeight;
                scale = Math.min((float) availableWidth / originalWidth,
                                 (float) availableHeight / originalHeight);
            } else {
                params.width = rotate ? height : LayoutParams.MATCH_PARENT;
                params.height = rotate ? width : LayoutParams.MATCH_PARENT;
            }
            view.setScaleX(scale);
            view.setScaleY(scale);
            view.setRotation(rotate ? (landscape ? 90f : -90f) : 0f);
            super.onMeasure(widthSpec, heightSpec);
        }
    }

    public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        FrameLayout root = new KioskFrame();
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
    public void tableMode(boolean enabled, boolean letterbox) {
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            if (landscape == enabled && letterbox == (originalWidth > 0)) return;
            if (!letterbox) {
                originalWidth = originalHeight = 0;
            } else if (originalWidth == 0) {
                originalWidth = Math.max(view.getWidth(), view.getHeight());
                originalHeight = Math.min(view.getWidth(), view.getHeight());
            }
            landscape = enabled;
            setRequestedOrientation(enabled
                ? ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
                : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
            view.requestLayout();
        });
    }

    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(5894);
    }

    public void onBackPressed() {
        // Check the current page and navigate in the same WebView turn.
        view.evaluateJavascript("(()=>{if(typeof s==='undefined'||!s||s.page==='launcher')return true;back();return false})()", result -> {
            if ("true".equals(result) && !isDestroyed() && !isFinishing()) finish();
        });
    }

    @Override protected void onPause() {
        view.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        view.onResume();
    }

    @Override protected void onDestroy() {
        view.removeJavascriptInterface("KioskDisplay");
        if (view.getParent() instanceof ViewGroup) ((ViewGroup) view.getParent()).removeView(view);
        view.destroy();
        super.onDestroy();
    }
}

package io.github.dkrcatovich.dogdash;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** One full-screen browser view showing the web game, whose files are packed inside the app. */
public class MainActivity extends Activity {
    // A made-up address Google reserves for apps' own files. Nothing is fetched from the internet.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final String LAST_PAGE = "lastPage";

    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setDecorFitsSystemWindows(false);

        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.letterbox));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);   // localStorage: best scores and the saved run
        settings.setTextZoom(100);
        // engine/game.js looks for this word to turn on its in-app behavior.
        settings.setUserAgentString(settings.getUserAgentString() + " DogDashApp");
        web.setWebViewClient(new PackedFiles());

        FrameLayout frame = new FrameLayout(this);
        frame.addView(web);
        // Keep clear of camera cutouts and of any system bar the car won't let us hide.
        frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
        });
        setContentView(frame);
        hideSystemBars();

        // Reopen on the dog that was being played; the page itself restores the run.
        web.loadUrl(prefs().getString(LAST_PAGE, HOME));
    }

    @Override
    protected void onPause() {
        // Driving started, or the player left: silence and save the game right away.
        web.evaluateJavascript("window.pauseForApp && pauseForApp()", null);
        String url = web.getUrl();
        if (url != null && HOST.equals(Uri.parse(url).getHost())) {
            prefs().edit().putString(LAST_PAGE, url).apply();
        }
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        String url = web.getUrl();
        if (url != null && url.contains("/dogs/")) web.loadUrl(HOME);
        else super.onBackPressed();
    }

    private void hideSystemBars() {
        WindowInsetsController bars = getWindow().getInsetsController();
        if (bars == null) return;
        bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsets.Type.systemBars());
    }

    private SharedPreferences prefs() {
        return getPreferences(MODE_PRIVATE);
    }

    /** Answers the page's requests from the app's assets folder, like a tiny built-in web server. */
    private class PackedFiles extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) return null;
            String path = url.getPath().substring(1);
            if (path.isEmpty() || path.endsWith("/")) path += "index.html";
            try {
                return new WebResourceResponse(typeOf(path), "utf-8", getAssets().open("www/" + path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();   // the browser part was closed to free memory; start it again
            return true;
        }

        private String typeOf(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".js")) return "text/javascript";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".png")) return "image/png";
            return "application/json";
        }
    }
}

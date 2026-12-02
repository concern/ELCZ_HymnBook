package zw.co.elcz.hymns;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private class HymnDataBridge {
        @JavascriptInterface
        public void shareText(String title, String text) {
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("text/plain");
            send.putExtra(Intent.EXTRA_SUBJECT, title);
            send.putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(send, "Share hymn lyrics"));
        }

        @JavascriptInterface
        public String getHymnsJson() {
            try (InputStream input = getAssets().open("hymns.json");
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                return output.toString(StandardCharsets.UTF_8.name());
            } catch (IOException e) {
                throw new RuntimeException("Unable to read hymns.json", e);
            }
        }
    }

    @Override
    public void onCreate(Bundle b) {
        super.onCreate(b);

        WebView w = new WebView(this);
        w.setBackgroundColor(Color.WHITE);
        w.setWebViewClient(new WebViewClient());

        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);

        w.addJavascriptInterface(new HymnDataBridge(), "AndroidHymns");
        setContentView(w);

        // Show the church emblem on white for three seconds before opening the hymn book.
        w.loadUrl("file:///android_asset/splash.html");
        w.postDelayed(() -> w.loadUrl("file:///android_asset/index.html"), 3000);
    }

    @Override
    public void onBackPressed() {
        super.onBackPressed();
    }
}

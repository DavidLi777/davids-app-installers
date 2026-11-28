package com.davidsapplicationstore.wrapper;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Shows the live website. Pages, scripts, pictures and sounds are saved on the phone as they load, and the
 * app carries a saved copy of the site, so it opens and works with no internet. Sign-in, purchases and
 * syncing pick up again once the connection is back.
 */
public class MainActivity extends Activity {
    private static final int FILE_REQ = 41, PERM_REQ = 42;
    private static final long MAX_FILE = 80L * 1024 * 1024;
    private WebView web;
    private Uri start;
    private File cacheDir;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingPermission;
    private View fullscreenView;
    private WebChromeClient.CustomViewCallback fullscreenCallback;
    private WebChromeClient chrome;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        start = Uri.parse(BuildConfig.START_URL);
        cacheDir = new File(getFilesDir(), "offline");
        cacheDir.mkdirs();
        int bg = Color.BLACK;
        try { bg = Color.parseColor(BuildConfig.THEME_COLOR); } catch (Exception ignored) {}
        Window w = getWindow();
        w.setStatusBarColor(bg);
        w.setNavigationBarColor(bg);

        web = new WebView(this);
        web.setBackgroundColor(bg);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setUserAgentString(s.getUserAgentString().replace("; wv", ""));
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                String scheme = u.getScheme() == null ? "" : u.getScheme();
                if (scheme.equals("http") || scheme.equals("https")) {
                    if (isInside(u.getHost())) return false;
                }
                openOutside(u);
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return intercept(req);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                CookieManager.getInstance().flush();
            }
        });

        chrome = new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                try { startActivityForResult(p.createIntent(), FILE_REQ); }
                catch (ActivityNotFoundException e) { fileCallback = null; return false; }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    pendingPermission = request;
                    boolean cam = false, mic = false;
                    for (String r : request.getResources()) {
                        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) cam = true;
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) mic = true;
                    }
                    java.util.ArrayList<String> need = new java.util.ArrayList<>();
                    if (cam && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.CAMERA);
                    if (mic && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.RECORD_AUDIO);
                    if (need.isEmpty()) { request.grant(request.getResources()); pendingPermission = null; }
                    else requestPermissions(need.toArray(new String[0]), PERM_REQ);
                });
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback cb) {
                fullscreenView = view; fullscreenCallback = cb;
                ((FrameLayout) getWindow().getDecorView()).addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
            }

            @Override
            public void onHideCustomView() {
                if (fullscreenView != null) ((FrameLayout) getWindow().getDecorView()).removeView(fullscreenView);
                fullscreenView = null;
                web.setVisibility(View.VISIBLE);
                if (fullscreenCallback != null) fullscreenCallback.onCustomViewHidden();
            }
        };
        web.setWebChromeClient(chrome);

        if (saved != null) web.restoreState(saved);
        else {
            Uri deep = getIntent() != null ? getIntent().getData() : null;
            web.loadUrl(deep != null && isInside(deep.getHost()) ? deep.toString() : start.toString());
        }
    }

    private boolean isInside(String host) {
        if (host == null) return false;
        return host.equals(start.getHost()) || host.endsWith(".base44.app") || host.equals("base44.app") || host.endsWith(".base44.com")
                || host.endsWith("davidsapplicationstore.com") || host.endsWith("stripe.com") || host.equals("accounts.google.com")
                || host.equals("appleid.apple.com");
    }

    private void openOutside(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
    }

    private boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            return nc != null && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (Exception e) { return true; }
    }

    // ---------- saved copies ----------
    private static String keyOf(String url) {
        try {
            int h = url.indexOf('#');
            if (h >= 0) url = url.substring(0, h);
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            byte[] d = md.digest(url.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : d) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) { return ""; }
    }

    private WebResourceResponse fromSaved(String url) {
        String k = keyOf(url);
        try {
            File meta = new File(cacheDir, k + ".json"), body = new File(cacheDir, k + ".bin");
            if (meta.exists() && body.exists()) return build(new JSONObject(readAll(new FileInputStream(meta))), new FileInputStream(body));
        } catch (Exception ignored) {}
        try {
            JSONObject m = new JSONObject(readAll(getAssets().open("snapshot/" + k + ".json")));
            return build(m, getAssets().open("snapshot/" + k + ".bin"));
        } catch (Exception ignored) {}
        return null;
    }

    private static WebResourceResponse build(JSONObject meta, InputStream body) {
        JSONObject hs = meta.optJSONObject("headers");
        Map<String, String> headers = new HashMap<>();
        String type = "application/octet-stream";
        if (hs != null) {
            java.util.Iterator<String> it = hs.keys();
            while (it.hasNext()) { String n = it.next(); headers.put(n, hs.optString(n)); }
            type = hs.optString("content-type", type);
        }
        headers.put("Access-Control-Allow-Origin", "*");
        String mime = type.split(";")[0].trim();
        String enc = type.toLowerCase().contains("charset=") ? type.substring(type.toLowerCase().indexOf("charset=") + 8).trim() : "utf-8";
        return new WebResourceResponse(mime, enc, 200, "OK", headers, body);
    }

    private static String readAll(InputStream in) throws IOException {
        try (InputStream i = in) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[16384]; int n;
            while ((n = i.read(buf)) > 0) o.write(buf, 0, n);
            return o.toString("UTF-8");
        }
    }

    private boolean cacheable(WebResourceRequest req) {
        if (!"GET".equals(req.getMethod())) return false;
        Uri u = req.getUrl();
        if (!"https".equals(u.getScheme())) return false;
        String path = u.getPath() == null ? "" : u.getPath();
        if (path.startsWith("/api/") && !path.startsWith("/api/apps/")) return false; // live data stays live
        Map<String, String> h = req.getRequestHeaders();
        if (h != null) for (String n : h.keySet()) if (n.equalsIgnoreCase("range") || n.equalsIgnoreCase("authorization")) return false;
        String host = u.getHost() == null ? "" : u.getHost();
        return host.equals(start.getHost()) || host.endsWith("base44.app") || host.endsWith("base44.com") || host.endsWith("davidsapplicationstore.com")
                || host.endsWith("googleapis.com") || host.endsWith("gstatic.com") || host.endsWith("jsdelivr.net") || host.endsWith("unpkg.com") || host.endsWith("cloudflare.com");
    }

    private WebResourceResponse intercept(WebResourceRequest req) {
        if (!cacheable(req)) return null;
        String url = req.getUrl().toString();
        if (online()) {
            try { return fetchAndSave(req, url); } catch (Exception e) { /* fall through to the saved copy */ }
        }
        WebResourceResponse saved = fromSaved(url);
        if (saved != null) return saved;
        if (req.isForMainFrame() && start.getHost().equals(req.getUrl().getHost())) {
            WebResourceResponse home = fromSaved(start.toString());
            if (home != null) return home;
            String html = "<!doctype html><meta name=viewport content='width=device-width'><body style='font:16px sans-serif;text-align:center;padding:40px'>"
                    + "<p>This page needs the internet the first time it opens.<br>Connect once and it will work offline from then on.</p>"
                    + "<button onclick='location.reload()'>Try again</button>";
            return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(html.getBytes(StandardCharsets.UTF_8)));
        }
        return null;
    }

    private WebResourceResponse fetchAndSave(WebResourceRequest req, String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(8000);
        c.setReadTimeout(20000);
        Map<String, String> rh = req.getRequestHeaders();
        if (rh != null) for (Map.Entry<String, String> e : rh.entrySet()) c.setRequestProperty(e.getKey(), e.getValue());
        String cookie = CookieManager.getInstance().getCookie(url);
        if (cookie != null) c.setRequestProperty("Cookie", cookie);
        int status = c.getResponseCode();
        Map<String, List<String>> fields = c.getHeaderFields();
        List<String> setCookies = fields.get("Set-Cookie");
        if (setCookies != null) for (String sc : setCookies) CookieManager.getInstance().setCookie(url, sc);
        if (status >= 300 && status < 400) { c.disconnect(); return null; } // let the WebView follow cross-site redirects itself
        String type = c.getContentType() == null ? "application/octet-stream" : c.getContentType();
        Map<String, String> headers = new HashMap<>();
        JSONObject keep = new JSONObject();
        for (Map.Entry<String, List<String>> e : fields.entrySet()) {
            if (e.getKey() == null || e.getValue() == null || e.getValue().isEmpty()) continue;
            String n = e.getKey().toLowerCase();
            if (n.equals("content-encoding") || n.equals("content-length") || n.equals("transfer-encoding") || n.equals("set-cookie") || n.equals("connection")) continue;
            headers.put(e.getKey(), e.getValue().get(0));
            if (n.equals("content-type") || n.equals("cache-control") || n.equals("access-control-allow-origin") || n.equals("etag") || n.equals("last-modified"))
                try { keep.put(n, e.getValue().get(0)); } catch (Exception ignored) {}
        }
        InputStream body = status >= 400 ? c.getErrorStream() : c.getInputStream();
        if (body == null) body = new ByteArrayInputStream(new byte[0]);
        String mime = type.split(";")[0].trim();
        String enc = type.toLowerCase().contains("charset=") ? type.substring(type.toLowerCase().indexOf("charset=") + 8).trim() : "utf-8";
        String reason = c.getResponseMessage() == null || c.getResponseMessage().isEmpty() ? "OK" : c.getResponseMessage();
        if (status == 200 && c.getContentLengthLong() <= MAX_FILE) {
            try {
                JSONObject meta = new JSONObject();
                meta.put("url", url); meta.put("status", 200); meta.put("headers", keep);
                body = new SaveWhileReading(body, cacheDir, keyOf(url), meta.toString());
            } catch (Exception ignored) {}
        }
        return new WebResourceResponse(mime, enc, status, reason, headers, body);
    }

    /** Passes the download through to the page and keeps a copy on the phone once it has fully arrived. */
    private static class SaveWhileReading extends FilterInputStream {
        private final File dir, tmp; private final String key, meta; private OutputStream out; private long total; private boolean done;
        SaveWhileReading(InputStream in, File dir, String key, String meta) throws IOException {
            super(in); this.dir = dir; this.key = key; this.meta = meta;
            tmp = new File(dir, key + ".part" + System.nanoTime());
            out = new FileOutputStream(tmp);
        }
        @Override public int read() throws IOException { int b = super.read(); if (b >= 0) write(new byte[]{(byte) b}, 0, 1); else finish(); return b; }
        @Override public int read(byte[] b, int off, int len) throws IOException { int n = super.read(b, off, len); if (n > 0) write(b, off, n); else if (n < 0) finish(); return n; }
        private void write(byte[] b, int off, int n) { if (out == null) return; try { total += n; if (total > MAX_FILE) abort(); else out.write(b, off, n); } catch (IOException e) { abort(); } }
        private void abort() { try { if (out != null) out.close(); } catch (IOException ignored) {} out = null; tmp.delete(); }
        private void finish() {
            if (done || out == null) return; done = true;
            try { out.close(); out = null;
                File bin = new File(dir, key + ".bin");
                if (tmp.renameTo(bin)) try (FileOutputStream m = new FileOutputStream(new File(dir, key + ".json"))) { m.write(meta.getBytes(StandardCharsets.UTF_8)); }
            } catch (IOException e) { tmp.delete(); }
        }
        @Override public void close() throws IOException { if (!done) abort(); super.close(); }
    }

    // ---------- activity plumbing ----------
    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == FILE_REQ && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            fileCallback = null;
        } else super.onActivityResult(req, res, data);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] results) {
        if (req == PERM_REQ && pendingPermission != null) {
            boolean ok = true;
            for (int r : results) if (r != PackageManager.PERMISSION_GRANTED) ok = false;
            if (ok) pendingPermission.grant(pendingPermission.getResources()); else pendingPermission.deny();
            pendingPermission = null;
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        Uri deep = intent.getData();
        if (deep != null && isInside(deep.getHost())) web.loadUrl(deep.toString());
    }

    @Override
    public void onBackPressed() {
        if (fullscreenView != null) { chrome.onHideCustomView(); return; }
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }
}

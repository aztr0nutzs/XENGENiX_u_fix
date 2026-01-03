# WebView Hardening Spec

## Entry and Asset Routing
- Appassets base URL: https://appassets.androidplatform.net/assets/
- index.html path: /assets/www/index.html (release adds ?v=VERSION_CODE)
- Asset path rules: all HTML/CSS/JS/imgs referenced via relative paths under /assets/www (no ../ paths outside).

## Logging
- WebChromeClient console/error logging: Logcat tag XGWebView with source line + overlay for JS errors.
- WebViewClient load failure logging: Logcat page start/finish, onReceivedError, onReceivedHttpError with URL.

## Cache Strategy
- Debug behavior: LOAD_NO_CACHE + clearCache(true) and clearHistory on launch.
- Release behavior: LOAD_DEFAULT with cache-busting index URL (?v=VERSION_CODE).

## Settings
- JavaScript: enabled.
- DOM storage: enabled.
- Mixed content: NEVER_ALLOW (HTTPS-only CDN usage).
- File/content access: disabled; no file:// or universal access flags enabled.

## Lifecycle
- onCreate/onResume/onPause behavior: configure settings/clients once; webView.onResume/onPause called.
- Reload/reset rules: restore WebView state when available; only load entry URL on first create.

## Navigation
- Back handling: if webView.canGoBack() -> goBack(), else finish().
- History clearing rules: debug build clears history on launch to avoid stale stacks.

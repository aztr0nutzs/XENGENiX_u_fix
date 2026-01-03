# WebView Failure Playbook

## Blank Screen / Popup
- Check Logcat for XGWebView console errors and page start/finish logs.
- Verify index.html is loading from appassets URL.
- Confirm no unexpected window.open by checking console logs.

## Missing Assets
- Scan HTML/CSS/JS for relative paths under /assets/www.
- Confirm referenced files exist in app/src/main/assets/www.
- Watch Logcat for HTTP error logs (status code + URL).
- If slot screen is black, confirm xen_slot.png exists or provide the asset.

## Old UI / Stale Cache
- Debug: ensure LOAD_NO_CACHE and clearCache(true) ran on launch.
- Release: confirm ?v=VERSION_CODE appended to index.html.

## Back Button Broken
- Verify onBackPressed uses webView.canGoBack() -> goBack(), else finish().
- Confirm WebView state restoration isn't forcing reload loops.

## Random Reloads
- Confirm WebView state restore path vs initial load is correct.
- Check for repeated onCreate loads (savedInstanceState should restore).

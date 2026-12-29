/** Where this visitor first came from: an ad tag, another site, or direct. Kept for 30 days in this browser. */
export function visitSource(): string {
  try {
    const KEY = "cb_src", now = Date.now();
    const q = new URLSearchParams(location.search);
    const ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    const fresh =
      q.get("utm_source") ? [q.get("utm_source"), q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join(" / ")
      : q.has("fbclid") ? "facebook / ad" : q.has("gclid") ? "google / ad" : q.has("ttclid") ? "tiktok / ad"
      : ref && ref !== location.hostname ? ref : "";
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { v: string; t: number } | null;
    if (saved && now - saved.t < 30 * 86_400_000) return saved.v;
    const v = (fresh || "direct").slice(0, 80);
    localStorage.setItem(KEY, JSON.stringify({ v, t: now }));
    return v;
  } catch { return ""; }
}

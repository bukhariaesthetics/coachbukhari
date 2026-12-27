/** Turns a YouTube, Vimeo or direct .mp4 link into something the page can play. */
export function parseVideo(url: string): { kind: "embed" | "file"; src: string } | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^(www|m)\./, "");
  const parts = u.pathname.split("/").filter(Boolean);
  if (host === "youtu.be" || host === "youtube.com") {
    const id = host === "youtu.be" ? parts[0] : u.searchParams.get("v") ?? parts[1];
    return id && /^[\w-]{11}$/.test(id)
      ? { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1` } : null;
  }
  if (host === "vimeo.com") {
    if (!/^\d+$/.test(parts[0] ?? "")) return null;
    const h = /^[0-9a-f]+$/i.test(parts[1] ?? "") ? `?h=${parts[1]}` : "";
    return { kind: "embed", src: `https://player.vimeo.com/video/${parts[0]}${h}` };
  }
  return /\.(mp4|webm)$/i.test(u.pathname) ? { kind: "file", src: u.href } : null;
}

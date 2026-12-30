"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { visitSource } from "@/lib/source";

export type NavLink = { id: string; label: string };

function Logo() {
  return <Link href="/" className="brand"><img src="/logo-mark.png" alt="" width={30} height={30} className="mark" /><span>Coach Bukhari</span></Link>;
}

/** Floating pill: sits at the top over the hero, then docks to the bottom with the current section marked. */
export function Nav({ links }: { links: NavLink[] }) {
  const [docked, setDocked] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => { visitSource(); }, []); // remember the ad or site they came from
  useEffect(() => {
    const onScroll = () => setDocked(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((l) => { const el = document.getElementById(l.id); if (el) io.observe(el); });
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, [links]);
  return (
    <>
      <nav className={docked ? "pill docked" : "pill"} aria-label="Main">
        <Logo />
        <div className="links">{links.map((l) => <a key={l.id} href={`#${l.id}`} className={active === l.id ? "on" : undefined}>{l.label}</a>)}</div>
        <a href="/book" className="cta">Book free call</a>
        {links.length > 0 && <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /><i /></button>}
      </nav>
      {open && <div className="drawer" onClick={() => setOpen(false)}>{links.map((l) => <a key={l.id} href={`#${l.id}`}>{l.label}</a>)}<a href="/book" className="btn">Book your free call</a></div>}
    </>
  );
}

/** Shows a thumbnail with a play button and loads the player only when tapped. */
export function VideoCard({ src, kind, thumb }: { src: string; kind: "embed" | "file"; thumb: string | null }) {
  const [play, setPlay] = useState(!thumb);
  if (kind === "file") return <div className="vcard"><video src={src} controls playsInline preload="metadata" /></div>;
  return (
    <div className="vcard">
      {play ? <iframe src={src + (thumb ? "&autoplay=1" : "")} title="How the coaching works" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : <button className="thumb" onClick={() => setPlay(true)} aria-label="Play video"><img src={thumb!} alt="" onError={(e) => { const i = e.currentTarget; if (i.src.includes("maxresdefault")) i.src = i.src.replace("maxresdefault", "hqdefault"); }} /><span className="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span></button>}
    </div>
  );
}

/** Opens booking in a pop-up for any link to /book on this page. The /book page still works on its own. */
export function BookingModal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const open = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href="/book"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      setN((x) => x + 1); // fresh form each time
      ref.current?.showModal();
    };
    document.addEventListener("click", open);
    if (location.hash === "#book") ref.current?.showModal();
    return () => document.removeEventListener("click", open);
  }, []);
  return (
    <dialog ref={ref} className="modal" onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="sheet">
        <button className="x" aria-label="Close" onClick={() => ref.current?.close()}>×</button>
        <div key={n}>{children}</div>
      </div>
    </dialog>
  );
}

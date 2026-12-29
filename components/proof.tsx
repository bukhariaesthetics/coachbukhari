"use client";
import { useCallback, useEffect, useState } from "react";
import { KG_LOST, RESULTS, REVIEWS, TRANSFORMATIONS, photo, shot } from "@/lib/proof";

type Slide = { src: string; caption: string };

function useLightbox() {
  const [set, setSet] = useState<Slide[]>([]);
  const [i, setI] = useState(-1);
  const open = useCallback((s: Slide[], at: number) => { setSet(s); setI(at); }, []);
  const close = useCallback(() => setI(-1), []);
  const go = useCallback((d: number) => setI((x) => (x + d + set.length) % set.length), [set.length]);
  useEffect(() => {
    if (i < 0) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [i, go, close]);
  const box = i >= 0 && set[i] ? (
    <div className="lb" role="dialog" aria-modal="true" aria-label={set[i].caption} onClick={close}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={set[i].src} alt={set[i].caption} />
        <figcaption>{set[i].caption}<span>{i + 1} / {set.length}</span></figcaption>
      </figure>
      <button className="lb-x" aria-label="Close" onClick={close}>×</button>
      {set.length > 1 && <>
        <button className="lb-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1); }}>‹</button>
        <button className="lb-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1); }}>›</button>
      </>}
    </div>
  ) : null;
  return { open, box };
}

function More({ shown, total, step, set, label }: { shown: number; total: number; step: number; set: (n: number) => void; label: string }) {
  if (shown >= total) return null;
  return <div className="more"><button className="btn quiet" onClick={() => set(Math.min(total, shown + step))}>See {Math.min(step, total - shown)} more {label}</button><p className="fine">{shown} of {total} shown</p></div>;
}

export default function Proof() {
  const { open, box } = useLightbox();
  const [tN, setTN] = useState(8);
  const [rN, setRN] = useState(9);
  const [vN, setVN] = useState(6);

  const tSlides = TRANSFORMATIONS.map((t) => ({ src: photo(t.id), caption: t.caption ? `Client transformation · ${t.caption}` : "Client transformation" }));
  const rSlides = RESULTS.flatMap((r) => r.shots.map((s) => ({ src: shot(s), caption: `${r.name} · ${r.outcome}` })));
  const rStart = RESULTS.map((_, k) => RESULTS.slice(0, k).reduce((a, r) => a + r.shots.length, 0));
  const vSlides = REVIEWS.flatMap((r) => r.shots.map((s) => ({ src: shot(s), caption: `${r.name} · ${r.note}` })));
  const vStart = REVIEWS.map((_, k) => REVIEWS.slice(0, k).reduce((a, r) => a + r.shots.length, 0));

  return (
    <>
      <div className="pband">
        <p><b className="cond grad">{KG_LOST}+ KG</b><span>lost by the clients below</span></p>
        <p><b className="cond grad">{TRANSFORMATIONS.length}</b><span>before and after photos</span></p>
        <p><b className="cond grad">{RESULTS.length + REVIEWS.length}</b><span>clients in their own words</span></p>
      </div>

      <h3 className="psub">Before and after</h3>
      <div className="tgal">
        {TRANSFORMATIONS.slice(0, tN).map((t, k) => (
          <button key={t.id} className="tph" onClick={() => open(tSlides, k)} aria-label={`Open transformation ${k + 1}`}>
            <img src={photo(t.id)} alt={tSlides[k].caption} loading="lazy" />
            {t.caption && <span>{t.caption}</span>}
          </button>
        ))}
      </div>
      <More shown={tN} total={TRANSFORMATIONS.length} step={12} set={setTN} label="transformations" />

      <h3 className="psub">Results, straight from the chat</h3>
      <div className="rgrid">
        {RESULTS.slice(0, rN).map((r, k) => (
          <article key={r.name} className="rcard">
            <button className="rshot" onClick={() => open(rSlides, rStart[k])} aria-label={`Read ${r.name}'s messages`}>
              <img src={shot(r.shots[0])} alt={`${r.name}'s message`} loading="lazy" />
              {r.shots.length > 1 && <span>+{r.shots.length - 1}</span>}
            </button>
            <div className="rbody">
              <b className="cond grad">{r.stat}</b>
              <p className="rout">{r.outcome}</p>
              {r.quote && <blockquote>“{r.quote}”</blockquote>}
              <p className="who">{r.name}</p>
            </div>
          </article>
        ))}
      </div>
      <More shown={rN} total={RESULTS.length} step={9} set={setRN} label="results" />

      <h3 className="psub">What clients say</h3>
      <div className="vwall">
        {REVIEWS.slice(0, vN).map((r, k) => (
          <button key={r.name} className="vcardp" onClick={() => open(vSlides, vStart[k])} aria-label={`Read ${r.name}'s review`}>
            <img src={shot(r.shots[0])} alt={`${r.name}'s review`} loading="lazy" />
            <span><b>{r.name}</b>{r.note}</span>
          </button>
        ))}
      </div>
      <More shown={vN} total={REVIEWS.length} step={6} set={setVN} label="reviews" />
      <p className="fine pnote">Real screenshots, shared with each client&apos;s permission. Tap any one to read it full size. Results vary from person to person.</p>
      {box}
    </>
  );
}

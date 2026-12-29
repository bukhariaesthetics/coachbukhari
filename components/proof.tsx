"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { KG_LOST, RESULTS, REVIEWS, TRANSFORMATIONS, photo, shot } from "@/lib/proof";

type Slide = { src: string; caption: string };

export function useLightbox() {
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
  return { open, box, isOpen: i >= 0 };
}

const TABS = ["Before & after", "Results", "Reviews"] as const;

export default function Proof() {
  const { open, box, isOpen } = useLightbox();
  const [tab, setTab] = useState(0);
  const [grid, setGrid] = useState(false);
  useEffect(() => {
    if (!grid) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !isOpen) setGrid(false); };
    document.addEventListener("keydown", k);
    document.documentElement.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.documentElement.style.overflow = ""; };
  }, [grid, isOpen]);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { row.current?.scrollTo({ left: 0 }); }, [tab]);
  const slide = (d: number) => { const r = row.current; if (r) r.scrollBy({ left: d * r.clientWidth * 0.8, behavior: "smooth" }); };

  const tSlides = TRANSFORMATIONS.map((t) => ({ src: photo(t.id), caption: t.caption ? `Client transformation · ${t.caption}` : "Client transformation" }));
  const rSlides = RESULTS.flatMap((r) => r.shots.map((s) => ({ src: shot(s), caption: `${r.name} · ${r.outcome}` })));
  const rStart = RESULTS.map((_, k) => RESULTS.slice(0, k).reduce((a, r) => a + r.shots.length, 0));
  const vSlides = REVIEWS.flatMap((r) => r.shots.map((s) => ({ src: shot(s), caption: `${r.name} · ${r.note}` })));
  const vStart = REVIEWS.map((_, k) => REVIEWS.slice(0, k).reduce((a, r) => a + r.shots.length, 0));
  const counts = [TRANSFORMATIONS.length, RESULTS.length, REVIEWS.length];
  const all = [tSlides, rSlides, vSlides][tab];

  return (
    <>
      <div className="pband">
        <p><b className="cond grad">{KG_LOST}+ KG</b><span>lost by the clients below</span></p>
        <p><b className="cond grad">{TRANSFORMATIONS.length}</b><span>before and after photos</span></p>
        <p><b className="cond grad">{RESULTS.length + REVIEWS.length}</b><span>clients in their own words</span></p>
      </div>

      <div className="ptabs" role="tablist" aria-label="Client proof">
        {TABS.map((t, i) => <button key={t} role="tab" aria-selected={i === tab} className={i === tab ? "on" : ""} onClick={() => setTab(i)}>{t}</button>)}
      </div>

      <div className="prow" ref={row} key={tab}>
        {tab === 0 && TRANSFORMATIONS.map((t, k) => (
          <button key={t.id} className="tph" onClick={() => open(tSlides, k)} aria-label={`Open transformation ${k + 1}`}>
            <img src={photo(t.id)} alt={tSlides[k].caption} loading="lazy" />
          </button>
        ))}
        {tab === 1 && RESULTS.map((r, k) => (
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
        {tab === 2 && REVIEWS.map((r, k) => (
          <button key={r.name} className="vcardp" onClick={() => open(vSlides, vStart[k])} aria-label={`Read ${r.name}'s review`}>
            <img src={shot(r.shots[0])} alt={`${r.name}'s review`} loading="lazy" />
            <span><b>{r.name}</b>{r.note}</span>
          </button>
        ))}
      </div>
      <div className="phint">
        <span className="parrows"><button aria-label="Previous" onClick={() => slide(-1)}>‹</button><button aria-label="Next" onClick={() => slide(1)}>›</button></span>
        <span className="fine">Swipe for more</span>
        <button className="btn quiet" onClick={() => setGrid(true)}>See all {counts[tab]}</button>
      </div>
      <p className="fine pnote">Real screenshots, shared with each client&apos;s permission. Tap any one to read it full size. Results vary from person to person.</p>
      {grid && (
        <div className="gall" role="dialog" aria-modal="true" aria-label={`All ${TABS[tab]}`}>
          <header className="gallhead">
            <div className="gallwrap gallrow">
              <div>
                <p className="galleye">Client proof</p>
                <h2 className="cond">{counts[tab]} {["before & afters", "client results", "client reviews"][tab]}</h2>
              </div>
              <button className="gallx" aria-label="Close gallery" onClick={() => setGrid(false)}>×</button>
            </div>
            <div className="gallwrap">
              <div className="galltabs" role="tablist">
                {TABS.map((t, i) => <button key={t} role="tab" aria-selected={i === tab} className={i === tab ? "on" : ""} onClick={() => setTab(i)}>{t}<span>{counts[i]}</span></button>)}
              </div>
            </div>
          </header>
          <div className="gallwrap">
            <div className={tab === 0 ? "gallgrid photos" : "gallgrid shots"} key={tab}>
              {all.map((x, k) => {
                const [who, what] = x.caption.split(" · ");
                return (
                  <button key={x.src + k} className="gtile" style={{ animationDelay: `${Math.min(k, 12) * 30}ms` }} onClick={() => open(all, k)} aria-label={`Enlarge: ${x.caption}`}>
                    <span className="gimg"><img src={x.src} alt={x.caption} loading="lazy" /></span>
                    {tab !== 0 && <span className="gcap"><b>{who}</b>{what && <small>{what}</small>}</span>}
                  </button>
                );
              })}
            </div>
            <p className="gallnote">Real photos and screenshots, shared with each client&apos;s permission. Results vary from person to person.</p>
          </div>
          <div className="gallcta">
            <div className="gallwrap gallrow"><p><b>Ready to be next?</b><span>Start with a free 30-minute call.</span></p><a href="/book" className="btn">Book your free call</a></div>
          </div>
        </div>
      )}
      {box}
    </>
  );
}

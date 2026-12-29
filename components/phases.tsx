"use client";
import { useState } from "react";
import { PHASES } from "@/lib/content";

/** Four phases: tabs on phones, one row on wider screens. */
export default function Phases({ dishes }: { dishes: number }) {
  const [on, setOn] = useState(0);
  return (
    <>
      <div className="systabs" role="tablist" aria-label="Phases">
        {PHASES.map((p, i) => <button key={p.word} role="tab" aria-selected={i === on} className={i === on ? "on" : ""} onClick={() => setOn(i)}>{i + 1} {p.word}</button>)}
      </div>
      <div className="sysgrid">
        {PHASES.map((p, i) => (
          <div key={p.word} className={`sysph${i === on ? " on" : ""}`}>
            <span className="sysdot cond">{i + 1}</span>
            <div className="syshead"><b className="sysword cond">{p.word}</b><span className="syschip">{p.when}</span></div>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <div className="sysproof"><b>{p.stat.replace("{dishes}", String(dishes))}</b>{p.proof}</div>
          </div>
        ))}
      </div>
    </>
  );
}

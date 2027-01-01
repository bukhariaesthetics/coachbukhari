"use client";
import { useLightbox } from "./proof";

const CERTS = [
  { id: "life-elite", title: "Elite Fitness Coach", by: "LIFE, 2025" },
  { id: "life-nutrition", title: "Nutrition Coach", by: "LIFE, 2025" },
  { id: "life-training", title: "Training Coach", by: "LIFE, 2025" },
  { id: "life-supplements", title: "Supplements Coach", by: "LIFE, 2025" },
  { id: "fitness-academy", title: "Certified Fitness Trainer", by: "Fitness Academy (IFCA), 2023" },
  { id: "doctors-place", title: "Diet & Workout Lifestyle", by: "Doctor's Place Academy, 2024" },
];

export default function Certs() {
  const { open, box } = useLightbox();
  const slides = CERTS.map((c) => ({ src: `/certs/${c.id}.webp`, caption: `${c.title} · ${c.by}` }));
  return (
    <div className="certs">
      <p className="certhead">Certifications <span>{CERTS.length} · tap any one to view</span></p>
      <div className="certlist">
        {CERTS.map((c, i) => (
          <button key={c.id} className="cert" onClick={() => open(slides, i)} aria-label={`View certificate: ${c.title}`}>
            <span className="certimg"><img src={`/certs/${c.id}.webp`} alt="" loading="lazy" /></span>
            <span className="certtxt"><b>{c.title}</b><small>{c.by}</small></span>
            <span className="certview" aria-hidden="true">View</span>
          </button>
        ))}
      </div>
      {box}
    </div>
  );
}

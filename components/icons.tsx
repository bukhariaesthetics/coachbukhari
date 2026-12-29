const P: Record<string, string> = {
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  food: "M4 11h16a8 8 0 0 1-16 0Zm4-3c0-2 2-2 2-4m4 4c0-2 2-2 2-4",
  dumbbell: "M6 7v10M3 9v6m15-8v10m3-8v6M6 12h12",
  check: "M4 12l5 5L20 6",
  chat: "M4 5h16v11H9l-5 4z",
  ig: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  x: "M6 6l12 12M18 6 6 18",
  trend: "M3 7l6 6 4-4 8 8m0 0v-6m0 6h-6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2",
};
export function Icon({ name, className }: { name: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
}

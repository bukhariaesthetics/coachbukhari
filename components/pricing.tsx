"use client";
import { useState } from "react";
import type { Meal } from "@/lib/meals";

export type PlanOption = { id: string; duration: string; price: number; months: number; featured: boolean };
export type Plan = { name: string; tagline: string; features: { title: string; desc: string; bonus: boolean }[]; outcomes: string[]; options: PlanOption[] };

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

function Meals({ meals, plan }: { meals: Meal[]; plan: string }) {
  const [n, setN] = useState(8);
  return (
    <div className="meals">
      <div className="mhead"><h3 className="cond">What you&apos;ll eat on {plan}</h3><p>Real dishes from client meal plans, with the macros for each plate.</p></div>
      <div className="mgrid mrow">
        {meals.map((x, i) => (
          <figure key={x.id} className={i < n ? "meal" : "meal rest"}>
            <img src={`/meals/${x.id}.webp`} alt={x.name} width={640} height={640} loading="lazy" />
            <figcaption>
              <b>{x.name}</b>
              <span className="kcal cond">{x.kcal}<small> kcal</small></span>
              <span className="mac"><i>P {x.p}g</i><i>C {x.c}g</i><i>F {x.f}g</i></span>
            </figcaption>
          </figure>
        ))}
      </div>
      {n < meals.length && <div className="more"><button className="btn quiet" onClick={() => setN(meals.length)}>See all {meals.length} dishes</button></div>}
      <p className="fine mswipe">Swipe to see all {meals.length} dishes →</p>
    </div>
  );
}

export default function Pricing({ plans, meals = [], mealsFor, children }: { plans: Plan[]; meals?: Meal[]; mealsFor?: string; children?: React.ReactNode }) {
  // Open on the most complete plan; cheaper plans get a nudge towards it.
  const top = plans.reduce((b, p, i) => (Math.max(...p.options.map((o) => o.price)) > Math.max(...plans[b].options.map((o) => o.price)) ? i : b), 0);
  const [pi, setPi] = useState(top);
  const plan = plans[pi];
  const [oi, setOi] = useState<number[]>(plans.map((p) => Math.max(0, p.options.findIndex((o) => o.featured))));
  const sel = plan.options[oi[pi]] ?? plan.options[0];
  // Savings against paying the shortest plan month by month.
  const base = [...plan.options].sort((a, b) => a.months - b.months)[0];
  const perMonth = base && base.months ? base.price / base.months : 0;
  const save = (o: PlanOption) => (perMonth && o.months > base.months ? Math.round(perMonth * o.months - o.price) : 0);

  return (
    <>
      {plans.length > 1 && (
        <div className="plantabs" role="tablist" aria-label="Plans">
          {plans.map((p, i) => <button key={p.name} role="tab" aria-selected={i === pi} className={i === pi ? "on" : ""} onClick={() => setPi(i)}>{p.name}</button>)}
        </div>
      )}
      <div className="offer">
        <div className="stack-list">
          {plans.length > 1 && <p className="planhead"><b className="cond">{plan.name}</b>{plan.tagline && <span>{plan.tagline}</span>}</p>}
          {plan.features.map((x, i) => (
            <div key={x.title} className="item">
              <span className="inum cond">{String(i + 1).padStart(2, "0")}</span>
              <div><h3>{x.title}{x.bonus && <em>Bonus</em>}</h3>{x.desc && <p>{x.desc}</p>}</div>
            </div>
          ))}
          {pi !== top && <p className="upsell">Want daily check-ins and 24/7 support? <button onClick={() => setPi(top)}>Upgrade to {plans[top].name} →</button></p>}
        </div>
        <div className="total">
          <small>Choose your length</small>
          <div className="durs" role="radiogroup" aria-label="Subscription length">
            {plan.options.map((o, i) => (
              <button key={o.id} role="radio" aria-checked={o === sel} className={o === sel ? "on" : ""} onClick={() => setOi((a) => a.map((v, k) => (k === pi ? i : v)))}>
                {o.featured && <i>Recommended</i>}
                <b>{o.duration}</b>
                <span>{pkr(o.price)}</span>
              </button>
            ))}
          </div>
          <small>Your investment</small>
          <p className="price cond"><span>PKR</span>{sel.price.toLocaleString("en-US")}</p>
          <p className="dur">{sel.duration}{sel.months > 1 && <> · {pkr(Math.round(sel.price / sel.months))} a month</>}</p>
          {save(sel) > 0 && <p className="save">You save {pkr(save(sel))}</p>}
          {plan.outcomes.length > 0 && <ul className="ticks">{plan.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>}
          <a href="/book" className="btn wide">Book your free call</a>
          <p className="fine paynote">Start with a free call. You only pay once you&apos;ve spoken with the coach and are sure.</p>
          <p className="paywith"><span>Pay by</span><i>Bank transfer</i><i>JazzCash</i><i>Easypaisa</i></p>
          {children}
        </div>
      </div>
      {meals.length > 0 && plan.name === mealsFor && <Meals meals={meals} plan={plan.name} />}
    </>
  );
}

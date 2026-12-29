import BookingForm from "./book/form";
import { Icon } from "@/components/icons";
import { BookingModal, Nav, VideoCard, type NavLink } from "@/components/landing";
import { Footer, Pixel, Preview, WaFloat, igHandle, waLink } from "@/components/site";
import { FAQ, INSIDE, NOT_FOR, PROBLEMS, STEPS, WHO, parseFeature } from "@/lib/content";
import { db, getSettings, getSlots, isLive, mediaUrl, must, type Package, type Result } from "@/lib/db";
import { fmtDay, fmtPkr, fmtTime } from "@/lib/slots";
import { parseVideo } from "@/lib/video";
import Proof from "@/components/proof";
import Phases from "@/components/phases";
import Certs from "@/components/certs";
import { KG_LOST, TRANSFORMATIONS, photo } from "@/lib/proof";
import Pricing, { type Plan } from "@/components/pricing";
import { MEALS } from "@/lib/meals";
import { RESULTS as PROOF } from "@/lib/proof";

export const dynamic = "force-dynamic";

const Eyebrow = ({ children }: { children: string }) => (
  <p className="eyebrow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19 12 4l9 15h-5l-4-7-4 7z" fill="currentColor" /></svg>{children}</p>
);
const Title = ({ a, b }: { a: string; b: string }) => <h2 className="t2">{a}<br /><span>{b}</span></h2>;

function Spots({ left, total, light }: { left: number; total: number; light?: boolean }) {
  if (!total) return null;
  const pct = Math.max(4, Math.min(100, ((total - left) / total) * 100));
  return (
    <div className={light ? "spots light" : "spots"}>
      <p><b>{left} of {total} spots left</b><span>this month</span></p>
      <div className="track"><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export default async function Home() {
  const s = await getSettings();
  const [packages, results, days] = isLive()
    ? await Promise.all([
        db().from("packages").select("*").eq("active", true).order("sort").then((r) => must(r) as Package[]),
        db().from("results").select("*").order("created_at", { ascending: false }).limit(9).then((r) => must(r) as Result[]),
        getSlots(),
      ])
    : [[], [], []];
  const view = days.map((d) => ({ date: d.date, label: fmtDay(d.slots[0]), slots: d.slots.map((iso) => ({ iso, label: fmtTime(iso) })) }));
  const video = parseVideo(s.video_url);
  const ytId = video?.src.match(/embed\/([\w-]{11})/)?.[1];
  const ig = igHandle(s.instagram_url);
  // Packages that share a name are one plan sold in several lengths (1, 3, 6 months...).
  const plans: Plan[] = [];
  for (const p of packages.filter((p) => p.price_pkr)) {
    let g = plans.find((x) => x.name === p.name);
    if (!g) plans.push(g = { name: p.name, tagline: p.summary, features: [], outcomes: [], options: [] });
    if (!g.features.length && p.features.length) g.features = p.features.map(parseFeature);
    if (!g.outcomes.length && p.outcomes.length) g.outcomes = p.outcomes;
    g.options.push({ id: p.id, duration: p.duration, price: p.price_pkr!, months: Number(p.duration.match(/\d+/)?.[0] ?? 1), featured: p.featured });
  }
  plans.forEach((g) => g.options.sort((a, b) => a.months - b.months));
  const dbStats = results.filter((r) => r.stat || r.outcome).slice(0, 3);
  const stats = dbStats.length ? dbStats.map((r) => ({ key: r.id, big: r.stat || r.outcome, small: r.stat ? r.outcome || r.client_name : r.client_name }))
    : PROOF.slice(0, 3).map((r) => ({ key: r.name, big: r.stat, small: r.name }));
  const badge = s.hero_badge || (view[0] ? `Next free call: ${view[0].label}, ${view[0].slots[0].label}` : "Free 30-minute coaching call");
  const spotsNote = s.spots_total ? `${s.spots_left} of ${s.spots_total} spots left this month` : undefined;

  const links: NavLink[] = [
    { id: "results", label: "Results" },
    { id: "program", label: "Program" },
    { id: "coach", label: "Coach" },
    ...(plans.length ? [{ id: "pricing", label: "Pricing" }] : []),
    { id: "faq", label: "FAQ" },
  ];

  return (
    <>
      <Preview />
      <Nav links={links} />

      <section id="top" className="hero dark">
        <div className="wrap center">
          <p className="badge"><i />{badge}</p>
          <h1 className="t1">Get in shape without giving up taste.</h1>
          <p className="sub">Real coaching. Real food. <span className="grad">Real results.</span></p>
          <p className="intro">One-on-one online coaching for men and women. No boring diets, no guesswork. {video ? "Watch the video, then book a free call." : "Book a free call to get started."}</p>
          {video ? <VideoCard src={video.src} kind={video.kind} thumb={ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null} />
            : <a href="#results" className="heroproof">
                <span className="hpgrid">{TRANSFORMATIONS.slice(0, 3).map((t) => <img key={t.id} src={photo(t.id)} alt="Client before and after" />)}</span>
                <span className="hpcap"><b className="cond grad">{KG_LOST}+ kg</b> lost by real clients<em>See all {TRANSFORMATIONS.length} transformations <Icon name="arrow" /></em></span>
              </a>}
          <div className="ctas">
            <a href="/book" className="btn">Book your free call <Icon name="arrow" /></a>
            {links[0].id === "results" && <a href="#results" className="btn ghost">See the results</a>}
          </div>
          <p className="trust">Free 30-min call · No payment to book · Daily 6–9 pm</p>
          <Spots left={s.spots_left} total={s.spots_total} />
          {stats.length > 0 && <div className="stats">{stats.map((r) => <p key={r.key}><b>{r.big}</b><span>{r.small}</span></p>)}</div>}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Eyebrow>What you get</Eyebrow>
          <Title a="Everything you need." b="Nothing you'll hate." />
          <div className="inside">{INSIDE.map((x) => {
            const big = x.big.replace("{kg}", String(KG_LOST)).replace("{dishes}", String(MEALS.length));
            const body = <><span className="ic"><Icon name={x.icon} /></span><b className="cond">{big}</b><p>{x.text}</p></>;
            return x.href ? <a key={x.icon} href={x.href} className="card">{body}</a> : <div key={x.icon} className="card">{body}</div>;
          })}</div>
        </div>
      </section>

      {(
        <section id="results" className="sec">
          <div className="wrap">
            <Eyebrow>Proof, not promises</Eyebrow>
            <Title a="Real people. Real kitchens." b="Real results." />
            <p className="lede">Clients who followed the plan, in their own words.</p>
            <Proof />
            {results.length > 0 && <div className="proof">
              {results.map((r, i) => (
                <article key={r.id} className={i === 0 ? "res wide" : "res"}>
                  <div className="res-text">
                    {(r.stat || r.outcome) && <b className="big grad cond">{r.stat || r.outcome}</b>}
                    {r.stat && r.outcome && <p className="res-out">{r.outcome}</p>}
                    <blockquote>{r.quote}</blockquote>
                    <p className="who">{r.client_name}</p>
                  </div>
                  {r.photo_path && <img src={mediaUrl(r.photo_path)} alt={`${r.client_name}'s result`} loading="lazy" />}
                </article>
              ))}
            </div>}
            {ig && (
              <div className="igcard">
                <p className="ighead"><Icon name="ig" /> Instagram</p>
                <div className="igrow">
                  {s.coach_photo ? <img src={mediaUrl(s.coach_photo)} alt="" className="avatar" /> : <span className="avatar blank">CB</span>}
                  <div><b>{ig}</b>{s.ig_name && <p className="ign">{s.ig_name}</p>}
                    <div className="igstats">{s.ig_posts && <p><b>{s.ig_posts}</b>posts</p>}{s.ig_followers && <p><b>{s.ig_followers}</b>followers</p>}{s.ig_following && <p><b>{s.ig_following}</b>following</p>}</div></div>
                </div>
                <div className="igbtns"><a href={s.instagram_url} className="igf">Follow</a><a href={s.instagram_url} className="igm">Message</a></div>
                <a href={s.instagram_url} className="igmore">See the results on Instagram <Icon name="arrow" /></a>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="sec">
        <div className="wrap">
          <Eyebrow>Why most people never stick with it</Eyebrow>
          <Title a="Most diets fail." b="Here's what we do differently." />
          <div className="probs">{PROBLEMS.map((p) => (
            <div key={p.title} className="card prob">
              <div className="pbad"><span className="pic no"><Icon name="x" /></span><div><h3>{p.title}</h3><p>{p.text}</p></div></div>
              <div className="pfix"><span className="pic yes"><Icon name="check" /></span><p>{p.fix}</p></div>
            </div>
          ))}</div>
        </div>
      </section>

      <section id="program" className="sec dark">
        <div className="wrap">
          <Eyebrow>The coaching system</Eyebrow>
          <Title a="Four phases." b="From day one to results you keep." />
          <Phases dishes={MEALS.length} />
          <div className="sysfoot"><p><b>3 months</b> takes you through Adapt. <b>6 months</b> covers all four.</p><a href="/book" className="btn">Start with a free call <Icon name="arrow" /></a></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Eyebrow>Who it's for</Eyebrow>
          <Title a="If you're ready to show up," b="there's a spot for you." />
          <div className="who-chips">{WHO.map((w) => <span key={w}><Icon name="check" />{w}</span>)}</div>
          <div className="notfor"><b>Not for you if you</b><ul>{NOT_FOR.map((n) => <li key={n}><Icon name="x" />{n}</li>)}</ul></div>
        </div>
      </section>

      <section id="coach" className="sec dark">
        <div className="wrap mentor">
          <img src="/coach.webp" alt={s.coach_name} className="mphoto" width={900} height={956} loading="lazy" />
          <div>
            <Eyebrow>You're not doing this alone</Eyebrow>
            <Title a={s.coach_name} b="works with you personally." />
            <div className="cstats"><p><b className="cond grad">8+ years</b><span>coaching experience</span></p><p><b className="cond grad">2,000+</b><span>people coached worldwide</span></p></div>
            {s.coach_bio && <p className="lede pre">{s.coach_bio}</p>}
            <Certs />
            <div className="msteps">{STEPS.map((x) => <div key={x.word}><small>{x.label}</small><b className="cond">{x.word}</b><p>{x.text}</p></div>)}</div>
            {s.coach_quote && <p className="quote">&ldquo;{s.coach_quote}&rdquo;</p>}
          </div>
        </div>
      </section>

      {plans.length > 0 && (
        <section id="pricing" className="sec dark">
          <div className="wrap">
            <Eyebrow>Pricing</Eyebrow>
            {plans.length === 1 ? <Title a={`${plans[0].name}.`} b={plans[0].tagline || "Everything you need."} /> : <Title a="Choose your plan." b="Start with a free call." />}
            <Pricing plans={plans} meals={MEALS} mealsFor={plans.find((p) => /hybrid/i.test(p.name))?.name}><Spots left={s.spots_left} total={s.spots_total} light /></Pricing>
          </div>
        </section>
      )}

      <section id="faq" className="sec">
        <div className="wrap">
          <Eyebrow>Before you ask</Eyebrow>
          <Title a="Questions," b="answered." />
          <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          {s.whatsapp && <div className="faqmore"><p>Still have a question?</p><a href={waLink(s.whatsapp, "Hi, I have a question about coaching.")} className="btn green">Ask on WhatsApp</a></div>}
        </div>
      </section>

      <section className="sec dark final">
        <div className="wrap center">
          <h2 className="t2">A few months from now,<br /><span>you&apos;ll be glad you started.</span></h2>
          <div className="ctas">
            <a href="/book" className="btn">Book your free call</a>
            {s.whatsapp && <a href={waLink(s.whatsapp, "Hi, I'm interested in coaching.")} className="btn green">Ask on WhatsApp</a>}
          </div>
          <p className="fine">Free {s.call_minutes}-minute call · No payment to book · Pakistan time</p>
        </div>
      </section>

      <Footer s={s} />
      <WaFloat s={s} />
      <BookingModal><BookingForm days={view} minutes={s.call_minutes} intro note={spotsNote} /></BookingModal>
      <Pixel id={s.meta_pixel_id} />
    </>
  );
}

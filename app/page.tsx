import BookingForm from "./book/form";
import { Icon } from "@/components/icons";
import { BookingModal, Nav, VideoCard, type NavLink } from "@/components/landing";
import { Footer, Pixel, Preview, WaFloat, igHandle, waLink } from "@/components/site";
import { FAQ, INSIDE, NOT_FOR, PHASES, PROBLEMS, STEPS, WHO, parseFeature } from "@/lib/content";
import { db, getSettings, getSlots, isLive, mediaUrl, must, type Package, type Result } from "@/lib/db";
import { fmtDay, fmtPkr, fmtTime } from "@/lib/slots";
import { parseVideo } from "@/lib/video";
import Proof from "@/components/proof";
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
  const offer = packages.find((p) => p.featured) ?? packages[0];
  const others = packages.filter((p) => p !== offer);
  const items = offer?.features.map(parseFeature) ?? [];
  const total = items.length && items.every((i) => i.value) ? items.reduce((a, i) => a + i.value!, 0) : 0;
  const dbStats = results.filter((r) => r.stat || r.outcome).slice(0, 3);
  const stats = dbStats.length ? dbStats.map((r) => ({ key: r.id, big: r.stat || r.outcome, small: r.stat ? r.outcome || r.client_name : r.client_name }))
    : PROOF.slice(0, 3).map((r) => ({ key: r.name, big: r.stat, small: r.name }));
  const badge = s.hero_badge || (view[0] ? `Next free call: ${view[0].label}, ${view[0].slots[0].label}` : "Free 30-minute coaching call");
  const spotsNote = s.spots_total ? `${s.spots_left} of ${s.spots_total} spots left this month` : undefined;

  const links: NavLink[] = [
    { id: "results", label: "Results" },
    { id: "program", label: "Program" },
    { id: "coach", label: "Coach" },
    ...(offer ? [{ id: "pricing", label: "Pricing" }] : []),
    { id: "faq", label: "FAQ" },
  ];

  return (
    <>
      <Preview />
      <Nav links={links} />

      <section id="top" className="hero dark">
        <div className="wrap center">
          <p className="badge"><i />{badge}</p>
          <h1 className="t1">Get in shape without giving up roti.</h1>
          <p className="sub"><span className="grad">Coaching built for desi homes</span> for men and women.</p>
          <p className="intro">One-on-one online fitness coaching with {s.coach_name}. Your food, your timings, your body. Watch the video, then book a free call.</p>
          {video ? <VideoCard src={video.src} kind={video.kind} thumb={ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null} />
            : <div className="vcard empty"><span className="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span><p>The coaching video goes here</p></div>}
          <div className="ctas">
            <a href="/book" className="btn">Book your free call <Icon name="arrow" /></a>
            {links[0].id === "results" && <a href="#results" className="btn ghost">See the results</a>}
          </div>
          <Spots left={s.spots_left} total={s.spots_total} />
          {stats.length > 0 && <div className="stats">{stats.map((r) => <p key={r.key}><b>{r.big}</b><span>{r.small}</span></p>)}</div>}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Eyebrow>What you get</Eyebrow>
          <div className="inside">{INSIDE.map((x) => <div key={x.big} className="card"><span className="ic"><Icon name={x.icon} /></span><b className="cond">{x.big}</b><p>{x.text}</p></div>)}</div>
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
          <Title a="Diet charts are everywhere." b="A plan that fits isn't." />
          <div className="probs">{PROBLEMS.map((p, i) => <div key={p.title} className="card"><b className="num cond">0{i + 1}</b><h3>{p.title}</h3><p>{p.text}</p></div>)}</div>
        </div>
      </section>

      <section id="program" className="sec dark">
        <div className="wrap">
          <Eyebrow>The coaching system</Eyebrow>
          <Title a="Four phases." b="In the right order." />
          <p className="lede">You don't jump into a crash diet. You start with a plan that fits your life, then build on it.</p>
          <div className="phases">{PHASES.map((p) => (
            <div key={p.word} className="phase">
              <div><small>{p.label}</small><b className="cond">{p.word}</b></div>
              <div><h3>{p.title}</h3><p>{p.text}</p></div>
              <div className="get"><small>You get</small><p>{p.get}</p></div>
            </div>
          ))}</div>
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
          {s.coach_photo ? <img src={mediaUrl(s.coach_photo)} alt={s.coach_name} className="mphoto" /> : <div className="mphoto blank">Coach photo</div>}
          <div>
            <Eyebrow>You're not doing this alone</Eyebrow>
            <Title a={s.coach_name} b="works with you personally." />
            {s.coach_bio && <p className="lede pre">{s.coach_bio}</p>}
            <div className="msteps">{STEPS.map((x) => <div key={x.word}><small>{x.label}</small><b className="cond">{x.word}</b><p>{x.text}</p></div>)}</div>
            {s.coach_quote && <p className="quote">&ldquo;{s.coach_quote}&rdquo;</p>}
          </div>
        </div>
      </section>

      {offer && (
        <section id="pricing" className="sec dark">
          <div className="wrap">
            <Eyebrow>Everything you get</Eyebrow>
            {total && offer.price_pkr ? <Title a={`${fmtPkr(total)} of value.`} b="A fraction of the price." /> : <Title a={`${offer.name}.`} b="Everything you need." />}
            <div className="offer">
              <div className="stack-list">
                {items.length ? items.map((x) => (
                  <div key={x.title} className="item">
                    <div><h3>{x.title}{x.bonus && <em>Bonus</em>}</h3>{x.desc && <p>{x.desc}</p>}</div>
                    {x.value && <div className="val"><small>Value</small><b className="cond">{fmtPkr(x.value)}</b></div>}
                  </div>
                )) : <div className="item"><div><h3>{offer.name}</h3><p>{offer.summary}</p></div></div>}
              </div>
              <div className="total">
                {total > 0 && <><small>Total value</small><s className="cond">{fmtPkr(total)}</s></>}
                <small>{offer.price_pkr ? "Your investment" : offer.name}</small>
                <p className="price cond">{offer.price_pkr ? <><span>PKR</span>{offer.price_pkr.toLocaleString("en-US")}</> : "On the call"}</p>
                {offer.duration && <p className="dur">{offer.duration}</p>}
                {total > 0 && offer.price_pkr && offer.price_pkr < total && <p className="dur">{Math.round((offer.price_pkr / total) * 100)}% of the total value</p>}
                {offer.outcomes.length > 0 && <ul className="ticks">{offer.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>}
                <a href="/book" className="btn wide">Book your free call</a>
                <Spots left={s.spots_left} total={s.spots_total} light />
              </div>
            </div>
            {others.length > 0 && (
              <div className="others">
                <h3>Other plans</h3>
                <div>{others.map((p) => <div key={p.id} className="mini"><b>{p.name}</b>{p.summary && <p>{p.summary}</p>}<p className="cond mp">{p.price_pkr ? fmtPkr(p.price_pkr) : "On the call"}{p.duration && <span> {p.duration}</span>}</p></div>)}</div>
              </div>
            )}
          </div>
        </section>
      )}

      <section id="faq" className="sec">
        <div className="wrap">
          <Eyebrow>Before you ask</Eyebrow>
          <Title a="Questions," b="answered." />
          <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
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

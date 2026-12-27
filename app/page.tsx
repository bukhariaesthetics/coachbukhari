import Link from "next/link";
import { Shell, waLink } from "@/components/site";
import { db, getSettings, isLive, must, type Package, type Result } from "@/lib/db";
import { fmtPkr } from "@/lib/slots";
import { parseVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

const FAQ = [
  ["Is the call really free?", "Yes. We talk about your goal, your routine and whether coaching suits you. You don't pay anything to book, and you can say no."],
  ["Do I need a gym?", "No. Tell us on the call whether you train at home or at a gym, and the plan is built around what you have."],
  ["Will I have to give up desi food?", "No. The plan works with the food your family already cooks. We adjust portions and protein before we take anything away."],
  ["How do I pay?", "By bank transfer, JazzCash or Easypaisa. If you decide to join after the call, we send you a private payment link."],
  ["I have an injury or a health condition. Can I join?", "Mention it when you book and check with your doctor first. We'll tell you on the call if coaching isn't the right fit."],
];

export default async function Home() {
  const s = await getSettings();
  const [packages, results] = isLive()
    ? await Promise.all([
        db().from("packages").select("*").eq("active", true).order("sort").then((r) => must(r) as Package[]),
        db().from("results").select("*").order("created_at", { ascending: false }).limit(9).then((r) => must(r) as Result[]),
      ])
    : [[], []];
  const video = parseVideo(s.video_url);

  return (
    <Shell s={s}>
      <section className="hero">
        <div className="wrap">
          <h1>Get in shape without giving up&nbsp;roti.</h1>
          <p className="lead">One-on-one online coaching for men and women in Pakistan, built around your kitchen, your timings and your body. Watch the video, then book a free call.</p>
          <div className="video">
            {video?.kind === "embed" && <iframe src={video.src} title="How the coaching works" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
            {video?.kind === "file" && <video src={video.src} controls playsInline preload="metadata" />}
            {!video && <p>The coaching video goes here</p>}
          </div>
          <Link href="/book" className="btn big">Book a free call</Link>
          <p className="under">{s.call_minutes} minutes. No payment needed.</p>
        </div>
      </section>

      <section className="wrap band">
        <h2>You don't need more willpower. You need a plan that fits.</h2>
        <p className="lead">Does any of this sound familiar?</p>
        <ul className="signs">
          <li>You start strong on Monday and by Thursday it's over.</li>
          <li>Your diet chart lists foods nobody in your house cooks.</li>
          <li>You lost weight once, then it all came back.</li>
          <li>You go to the gym but don't know if you're doing it right.</li>
          <li>One dawat ruins the week, so you give up on the month.</li>
        </ul>
      </section>

      <section className="wrap band flush">
        <h2>A plan you can follow in a Pakistani home</h2>
        <div className="day">
          <div><b>Your food</b><p>Daal, chawal, salan and roti stay on the table. You learn how much, and what to add so you stay full.</p></div>
          <div><b>Your training</b><p>Sessions that match your level and your equipment, at home or in a gym. You always know what to do next.</p></div>
          <div><b>Your week</b><p>Late office, shaadi season, Ramzan, load shedding. The plan changes when your week does.</p></div>
        </div>
      </section>

      <section className="tint">
        <div className="wrap band">
          <h2>What happens after you book</h2>
          <ol className="steps">
            <li><b>Tell us about you</b><p>Answer a few short questions and pick a time that suits you.</p></li>
            <li><b>We talk</b><p>You explain your goal and what has gone wrong before. We tell you honestly what it will take.</p></li>
            <li><b>You decide</b><p>If it's a fit, choose a package and start. If it isn't, you've lost nothing.</p></li>
          </ol>
        </div>
      </section>

      <section className="wrap band fit">
        <div><h2>This is for you if</h2><ul>
          <li>you want one coach who knows your situation</li>
          <li>you can give training a few hours a week</li>
          <li>you'll be honest in your check-ins, even after a bad week</li>
        </ul></div>
        <div><h2>It isn't if</h2><ul>
          <li>you want a crash diet before an event</li>
          <li>you want a guaranteed number on the scale</li>
          <li>you need medical treatment rather than coaching</li>
        </ul></div>
      </section>

      {s.coach_bio && (
        <section className="tint"><div className="wrap band">
          <h2>Your coach</h2><p className="lead pre">{s.coach_bio}</p>
        </div></section>
      )}

      {results.length > 0 && (
        <section className="wrap band">
          <h2>From people we've coached</h2>
          <div className="quotes">
            {results.map((r) => (
              <figure key={r.id}>
                {r.outcome && <strong>{r.outcome}</strong>}
                <blockquote>{r.quote}</blockquote>
                <figcaption>{r.client_name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {packages.length > 0 && (
        <section className="wrap band" id="packages">
          <h2>Coaching packages</h2>
          <p>Not sure which one? Book the free call and we'll work it out together.</p>
          <div className="packs">
            {packages.map((p) => (
              <article key={p.id} className={p.featured ? "pack top" : "pack"}>
                <h3>{p.name}</h3>
                {p.summary && <p>{p.summary}</p>}
                <p className="price">{p.price_pkr ? fmtPkr(p.price_pkr) : "Price on the call"}{p.duration && <span>{p.duration}</span>}</p>
                {p.features.length > 0 && <ul>{p.features.map((x) => <li key={x}>{x}</li>)}</ul>}
                <Link href="/book" className={p.featured ? "btn" : "btn quiet"}>Book a free call</Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="wrap band faq">
        <h2>Questions people ask first</h2>
        <div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>

      <section className="hero end">
        <div className="wrap">
          <h2>Start with one honest conversation.</h2>
          <Link href="/book" className="btn big">Book a free call</Link>
          {s.whatsapp && <p className="under">Or <a href={waLink(s.whatsapp, "Hi, I'm interested in coaching.")}>ask a question on WhatsApp</a></p>}
        </div>
      </section>
    </Shell>
  );
}

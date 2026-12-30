import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DownloadIcon } from "@/components/home/icons";
import { DOCTORS as d } from "@/lib/doctors-content";
import { SITE_URL } from "@/lib/constants";
import s from "./doctors.module.css";

// Linked from the doctor emails only: noindex and left out of the sitemap, so it doesn't compete with the guide.
export const metadata: Metadata = {
  title: d.meta.title,
  description: d.meta.description,
  alternates: { canonical: `${SITE_URL}/doctors` },
  robots: { index: false, follow: true },
  openGraph: { title: d.meta.title, description: d.meta.description, url: `${SITE_URL}/doctors`, siteName: "Nawah" },
};

const PDF = "/docs/nawah-for-doctors.pdf";
const weeks = (a: number, b: number) => (a === b ? `${a}` : `${a}–${b}`);
const pct = (n: number) => `${n * 100}%`;

const Ref = ({ n }: { n: number }) => (
  <sup>
    <a href={`#source-${n}`} aria-label={`Source ${n}`}>
      {n}
    </a>
  </sup>
);

const Actions = () => (
  <div className={s.actions}>
    <a href="/go/doctors" rel="nofollow" className={`${s.btn} ${s.btnMain}`}>
      {d.tryApp}
    </a>
    <a href={PDF} download className={`${s.btn} ${s.btnLine}`}>
      {d.pdf}
      <DownloadIcon />
    </a>
  </div>
);

export default function DoctorsPage() {
  return (
    <div className={s.page}>
      <header className={`${s.wrap} ${s.top}`}>
        <Link href="/en" aria-label="Nawah home">
          <Image src="/home/lockup-light.svg" alt="Nawah" width={1954} height={965} priority className={s.logo} />
        </Link>
        <p>{d.audience}</p>
      </header>

      <main>
        <section className={`${s.wrap} ${s.hero}`}>
          <div>
            <h1>{d.title}</h1>
            <p className={s.lead}>{d.intro}</p>
            <Actions />
          </div>
          <Image src="/docs/doctors/c_expecting.webp" alt={d.coupleAlt} width={543} height={525} priority />
        </section>

        <section className={s.wrap} aria-label={d.phones.title}>
          <div className={s.phones}>
            {[d.phones.her, d.phones.him].map((side, i) => (
              <div key={side.title} className={`${s.phone} ${i ? s.him : s.her}`}>
                <p className={s.hello} aria-hidden="true">
                  Hello, <span lang="ar">{side.hello}</span>
                </p>
                <h2>{side.title}</h2>
                <ul>
                  {side.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className={s.both}>
              <h2>{d.phones.both.title}</h2>
              <ul>
                {d.phones.both.items.map(([b, x]) => (
                  <li key={b}>
                    <strong>{b}</strong> {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={s.wrap}>
          <h2 className={s.h2}>{d.dialects.title}</h2>
          <div className={s.dialects}>
            {d.dialects.lines.map(([ar, name]) => (
              <div key={name}>
                <p lang="ar" dir="rtl">
                  {ar}
                </p>
                <span>{name}</span>
              </div>
            ))}
          </div>
          <p className={s.note}>{d.dialects.note}</p>
        </section>

        <section className={s.wrap}>
          <h2 className={s.h2}>{d.summary.title}</h2>
          <div className={s.flow}>
            <ul>
              {d.summary.inputs.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
              {d.summary.inputs.map((x, i) => {
                const y = 25 + i * 50;
                const end = 143 + i * 3;
                return <path key={x} d={`M0 ${y}C50 ${y} 45 ${end} 100 ${end}`} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            <figure>
              <Image src="/docs/doctors/summary.webp" alt={d.summary.alt} width={908} height={728} />
              <figcaption className={s.note}>{d.summary.note}</figcaption>
            </figure>
          </div>
        </section>

        <section className={s.wrap}>
          <h2 className={s.h2}>{d.visits.title}</h2>
          <div className={s.visits}>
            <div className={s.trimesters} aria-hidden="true">
              {d.visits.trimesters.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <ol>
              {d.visits.items.map(([name, a, b]) => (
                <li key={name} style={{ "--from": a, "--to": b } as React.CSSProperties}>
                  <span className={s.visitName}>{name}</span>
                  <i aria-hidden="true" />
                  <span className={s.visitWeek}>
                    <span className={s.weekWord}>{a === b ? "Week " : "Weeks "}</span>
                    {weeks(a, b)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <p className={s.note}>
            {d.visits.note}
            <Ref n={1} />
          </p>
        </section>

        <section className={s.evidence}>
          <div className={s.wrap}>
            <div>
              <h2 className={s.h2}>{d.evidence.title}</h2>
              <p>
                {d.evidence.label}
                <Ref n={2} />
              </p>
              <dl className={s.forest}>
                {d.evidence.rows.map(([name, or, lo, hi]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <i style={{ insetInlineStart: pct(lo), width: pct(hi - lo) }} aria-hidden="true" />
                      <b style={{ insetInlineStart: pct(or) }} aria-hidden="true" />
                      <span style={{ insetInlineStart: pct(hi) }}>
                        {or}
                        <span className={s.sr}>
                          , 95% CI {lo} to {hi}
                        </span>
                      </span>
                    </dd>
                  </div>
                ))}
                <div aria-hidden="true" className={s.axis}>
                  <span />
                  <p>
                    <span>0</span>
                    <span>0.5</span>
                    <span>{d.evidence.noDifference}</span>
                  </p>
                </div>
              </dl>
              <p className={s.fine}>{d.evidence.note}</p>
            </div>
            <div>
              <blockquote>{d.evidence.quote}</blockquote>
              <p>
                {d.evidence.quoteNote}
                <Ref n={3} />
              </p>
            </div>
          </div>
        </section>

        <section className={`${s.wrap} ${s.end}`}>
          <div>
            <h2 className={s.h2}>{d.limits.title}</h2>
            <p>{d.limits.body}</p>
          </div>
          <div>
            <h2 className={s.h2}>{d.cta.title}</h2>
            <p>
              {d.cta.body} <a href={`mailto:${d.cta.email}`}>{d.cta.email}</a>
            </p>
            <Actions />
          </div>
        </section>
      </main>

      <footer className={`${s.wrap} ${s.sources}`}>
        <h2>{d.sourcesTitle}</h2>
        <ol>
          {d.sources.map(([name, url], i) => (
            <li key={url} id={`source-${i + 1}`}>
              <a href={url}>{name}</a>
            </li>
          ))}
        </ol>
        <p>
          <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/support">Support</Link>
        </p>
      </footer>
    </div>
  );
}

import Link from "next/link";
import { getContent } from "@/lib/store";
import { getReviews } from "@/lib/reviews";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import BeforeAfter from "@/components/BeforeAfter";
import Split from "@/components/Split";
import { IArrow, ICheck } from "@/components/Icons";
import type { Photo } from "@/lib/types";

export const revalidate = 300;

function columns(photos: Photo[], cols: number, perMin = 5) {
  if (!photos.length) return [];
  const per = Math.max(perMin, Math.ceil(photos.length / cols));
  const out: Photo[][] = [];
  let k = 0;
  for (let c = 0; c < cols; c++) {
    const col: Photo[] = [];
    for (let i = 0; i < per; i++) col.push(photos[k++ % photos.length]);
    out.push(col);
  }
  return out;
}

const n2 = (i: number) => String(i + 1).padStart(2, "0");

export default async function Home() {
  const c = await getContent();
  const rv = await getReviews(c);
  const digits = c.business.phone.replace(/\D/g, "");

  const heroPool = c.photos.filter((p) => p.hero);
  const featured = c.photos.filter((p) => p.featured);
  const reel = columns(heroPool.length >= 6 ? heroPool : featured.concat(heroPool), 3);
  const work = (featured.length ? featured : c.photos).slice(0, 24);
  const bigPhoto = heroPool[0] || featured[0] || c.photos[0];
  const cats = c.categories
    .map((cat) => {
      const inCat = c.photos.filter((p) => p.category === cat.id);
      return { ...cat, count: inCat.length, cover: cat.cover || inCat[0]?.thumb || inCat[0]?.url };
    })
    .filter((x) => x.count > 0);
  const strip = (p: Photo) => ({ id: p.id, url: p.url, thumb: p.thumb, caption: p.caption, category: p.category, w: p.w, h: p.h });
  const pairs = c.beforeAfter.filter((x) => x.before && x.after);
  const marquee = c.services.map((s) => s.title);

  return (
    <>
      <SiteHeader name={c.business.name} phone={c.business.phone} />
      <div className="intro" aria-hidden="true">
        <div className="intro-in">
          <span className="logo-mark">M</span>
          <b>{c.business.shortName || c.business.name}</b>
        </div>
      </div>
      <main>
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <div className="eyebrow" data-reveal="fade" style={{ "--d": "1.05s" } as React.CSSProperties}>{c.hero.eyebrow}</div>
              <h1 className="display hero-title">
                <Split text={c.hero.title} />
                <span className="sw">
                  <em style={{ "--i": c.hero.title.split(/\s+/).length } as React.CSSProperties}>{c.hero.titleAccent}</em>
                </span>
              </h1>
              <p className="lead" data-reveal="up" style={{ "--d": "1.5s" } as React.CSSProperties}>{c.hero.subtitle}</p>
              <div className="hero-actions" data-reveal="up" style={{ "--d": "1.65s" } as React.CSSProperties}>
                <Link className="btn btn-dark btn-mag" href="/book">
                  {c.hero.primaryCta} <IArrow />
                </Link>
                <Link className="btn btn-line" href="/portfolio">
                  {c.hero.secondaryCta}
                </Link>
              </div>
              {c.stats.length > 0 && (
                <div className="hero-stats" data-reveal="up" style={{ "--d": "1.8s" } as React.CSSProperties}>
                  {c.stats.map((s) => (
                    <div key={s.id}>
                      <b data-count={s.value}>{s.value}</b>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="hero-media" data-reveal="frame" style={{ "--d": "1s" } as React.CSSProperties}>
              <div className="reel" aria-hidden="true">
                {reel.map((col, ci) => (
                  <div className="reel-col" key={ci}>
                    {[...col, ...col].map((p, i) => (
                      <img key={ci + "-" + i} src={p.thumb || p.url} alt="" loading={i < 4 ? "eager" : "lazy"} decoding="async" />
                    ))}
                  </div>
                ))}
              </div>
              {rv.rating != null && (
                <div className="hero-badge">
                  <span className="stars">★★★★★</span> Rated {rv.rating.toFixed(1)} by clients
                </div>
              )}
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        {marquee.length > 0 && (
          <div className="marquee" aria-hidden="true">
            <div className="mq-row">
              <div className="mq-track">
                {[...marquee, ...marquee, ...marquee].map((t, i) => (
                  <span key={i} className={i % 2 ? "out" : ""}>{t}<i>✦</i></span>
                ))}
              </div>
            </div>
            <div className="mq-row back">
              <div className="mq-track">
                {[0, 1, 2].flatMap(() => [c.business.licenseLine || "Licensed & insured", "Metro Atlanta", "Itemized quotes", "Real photos", "Clean job sites"]).map((t, i) => (
                  <span key={i} className={i % 2 ? "" : "out"}>{t}<i>✦</i></span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* GROWING PHOTO SCENE */}
        {bigPhoto && (
          <section className="grow" data-sticky>
            <div className="grow-pin">
              <div className="grow-img">
                <img src={bigPhoto.url} alt={bigPhoto.caption || "Finished project"} loading="lazy" />
              </div>
              <div className="grow-copy">
                <div className="eyebrow light">Our work</div>
                <h2 className="display">{c.text.workSubtitle}</h2>
              </div>
            </div>
          </section>
        )}

        {/* CATEGORIES */}
        {cats.length > 0 && (
          <section className="sec" id="work">
            <div className="wrap">
              <div className="sec-head">
                <h2 className="display split" data-reveal="split"><Split text={c.text.categoriesTitle} /></h2>
                <Link className="link-arrow" href="/portfolio" data-reveal="fade">
                  Full portfolio <IArrow />
                </Link>
              </div>
              <div className="cats">
                {cats.map((cat, i) => (
                  <Link key={cat.id} className="cat" href={`/portfolio?c=${cat.id}`} data-reveal="wipe" style={{ "--d": `${i * 0.08}s` } as React.CSSProperties}>
                    <div className="cat-img">
                      {cat.cover && <img src={cat.cover} alt={cat.name} loading="lazy" />}
                      <span className="cat-count">{cat.count}</span>
                    </div>
                    <div className="cat-txt">
                      <div>
                        <b>{cat.name}</b>
                        <span>{cat.count} photo{cat.count === 1 ? "" : "s"}</span>
                      </div>
                      <span className="cat-go"><IArrow /></span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* LATEST WORK */}
        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="eyebrow" data-reveal="fade">Latest</div>
                <h2 className="display split" data-reveal="split"><Split text={c.text.workTitle} /></h2>
              </div>
            </div>
            <Gallery photos={work.map(strip)} categories={c.categories} filters={false} pageSize={24} moreHref="/portfolio" moreLabel={`See all ${c.photos.length} photos`} />
          </div>
        </section>

        {/* BEFORE & AFTER */}
        {pairs.length > 0 && (
          <section className="sec sec-alt">
            <div className="wrap">
              <div className="sec-head">
                <div>
                  <div className="eyebrow" data-reveal="fade">Drag the slider</div>
                  <h2 className="display split" data-reveal="split"><Split text="Before" /> <em className="sw"><span style={{ "--i": 1 } as React.CSSProperties}>&amp;</span></em> <Split text="after" start={2} /></h2>
                </div>
              </div>
              <div className={`ba-grid ${pairs.length === 1 ? "one" : ""}`}>
                {pairs.map((x) => (
                  <BeforeAfter key={x.id} before={x.before} after={x.after} caption={x.caption} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SERVICES — horizontal scroll scene */}
        {c.services.length > 0 && (
          <section className="hs" id="services" data-hs>
            <div className="hs-pin">
              <div className="wrap hs-head">
                <div>
                  <div className="eyebrow">What we do</div>
                  <h2 className="display">{c.text.servicesTitle}</h2>
                </div>
                <p>{c.text.servicesSubtitle}</p>
              </div>
              <div className="hs-track">
                {c.services.map((s, i) => (
                  <Link key={s.id} className="hs-card" href="/book">
                    <div className="hs-img">{s.image && <img src={s.image} alt={s.title} loading="lazy" />}</div>
                    <div className="hs-txt">
                      <span className="hs-n">{n2(i)}</span>
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                    </div>
                  </Link>
                ))}
                <Link className="hs-card hs-end" href="/book">
                  <h3>Something else?</h3>
                  <p>If it&apos;s in a house, we can probably build it or fix it.</p>
                  <span className="btn btn-accent">Book an estimate <IArrow /></span>
                </Link>
              </div>
              <div className="hs-bar"><span /></div>
            </div>
          </section>
        )}

        {/* REVIEWS */}
        <section className="sec sec-alt" id="reviews">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="eyebrow" data-reveal="fade">Reviews</div>
                <h2 className="display split" data-reveal="split"><Split text={c.text.reviewsTitle} /></h2>
              </div>
              {rv.rating != null && (
                <div className="rev-top" data-reveal="up">
                  <div className="rev-score" data-count={rv.rating.toFixed(1)}>{rv.rating.toFixed(1)}</div>
                  <div>
                    <div className="stars">★★★★★</div>
                    <div className="muted" style={{ fontSize: 14 }}>
                      {rv.count ? `${rv.count} review${rv.count === 1 ? "" : "s"}` : ""}
                      {rv.mapsUrl ? " on Google" : ""}
                    </div>
                  </div>
                </div>
              )}
            </div>
            {rv.reviews.length > 0 && (
              <div className="rev-row">
                {rv.reviews.map((r, i) => (
                  <article className="rev" key={r.id} data-reveal="up" style={{ "--d": `${Math.min(i, 5) * 0.1}s` } as React.CSSProperties}>
                    <div className="stars">{"★★★★★".slice(0, Math.max(1, Math.min(5, Math.round(r.rating))))}</div>
                    <p>“{r.text}”</p>
                    <div className="rev-who">
                      {r.avatar ? <img src={r.avatar} alt="" referrerPolicy="no-referrer" loading="lazy" /> : <span className="rev-av">{r.name.charAt(0)}</span>}
                      <div>
                        <b>{r.name}</b>
                        <small>
                          {r.when}
                          {r.source === "google" ? (r.when ? " · " : "") + "Google review" : ""}
                        </small>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="rev-cta" style={{ marginTop: 28 }} data-reveal="up">
              {c.business.googleReviewUrl && (
                <a className="btn btn-dark" href={c.business.googleReviewUrl} target="_blank" rel="noopener noreferrer">
                  Leave us a review on Google
                </a>
              )}
              {rv.mapsUrl && (
                <a className="btn btn-line" href={rv.mapsUrl} target="_blank" rel="noopener noreferrer">
                  See all on Google
                </a>
              )}
            </div>
          </div>
        </section>

        {/* INSURANCE */}
        {c.insurance.show && (
          <section className="sec">
            <div className="wrap">
              <div className="ins">
                <div className="ins-img" data-scroll>
                  {c.insurance.image && <img src={c.insurance.image} alt="" loading="lazy" />}
                </div>
                <div className="ins-in">
                  <div className="eyebrow" data-reveal="fade">{c.insurance.eyebrow}</div>
                  <h2 className="display split" data-reveal="split"><Split text={c.insurance.title} /></h2>
                  <p data-reveal="up">{c.insurance.text}</p>
                  {c.insurance.bullets.length > 0 && (
                    <ul className="ticks">
                      {c.insurance.bullets.map((b, i) => (
                        <li key={i} data-reveal="left" style={{ "--d": `${i * 0.08}s` } as React.CSSProperties}>
                          <ICheck />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link className="btn btn-dark" href="/book" data-reveal="up">
                    Start a repair request <IArrow />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PROCESS */}
        {c.process.length > 0 && (
          <section className="sec" style={{ paddingTop: 0 }}>
            <div className="wrap">
              <div className="sec-head">
                <div>
                  <div className="eyebrow" data-reveal="fade">The plan</div>
                  <h2 className="display split" data-reveal="split"><Split text={c.text.processTitle} /></h2>
                </div>
              </div>
              <div className="steps" data-reveal="line">
                {c.process.map((s, i) => (
                  <div className="step" key={s.id} data-reveal="up" style={{ "--d": `${0.15 + i * 0.12}s` } as React.CSSProperties}>
                    <b>{n2(i)}</b>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="cta" data-reveal="frame">
              <div className="cta-in">
                <h2 className="display split" data-reveal="split"><Split text={c.text.ctaTitle} /></h2>
                <p data-reveal="up">{c.text.ctaText}</p>
                <div className="row" data-reveal="up">
                  <Link className="btn btn-accent btn-mag" href="/book">
                    Book an estimate <IArrow />
                  </Link>
                  <a className="btn btn-line-w" href={`tel:+1${digits}`}>
                    Call now
                  </a>
                </div>
              </div>
              <div className="cta-img" data-scroll>{c.text.ctaImage && <img src={c.text.ctaImage} alt="" loading="lazy" />}</div>
            </div>
          </div>
        </section>

        {/* AREAS + FAQ */}
        <section className="sec" id="faq" style={{ paddingTop: 0 }}>
          <div className="wrap two">
            <div>
              <div className="eyebrow" data-reveal="fade">Service area</div>
              <h2 className="display split" data-reveal="split"><Split text={c.text.areasTitle} /></h2>
              <p className="muted" style={{ margin: "16px 0 24px", maxWidth: 440 }} data-reveal="up">{c.text.areasText}</p>
              <div className="towns">
                {c.areas.map((a, i) => (
                  <span className="town" key={a} data-reveal="pop" style={{ "--d": `${Math.min(i, 16) * 0.04}s` } as React.CSSProperties}>{a}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="eyebrow" data-reveal="fade">FAQ</div>
              <h2 className="display split" style={{ marginBottom: 24 }} data-reveal="split"><Split text={c.text.faqTitle} /></h2>
              {c.faq.map((f, i) => (
                <details className="qa" key={f.id} data-reveal="up" style={{ "--d": `${i * 0.06}s` } as React.CSSProperties}>
                  <summary>
                    {f.q}
                    <i>+</i>
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter c={c} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "GeneralContractor",
            name: c.business.name,
            telephone: "+1" + digits,
            email: c.business.email,
            url: "https://murillorenovationllc.com",
            image: work[0]?.url,
            address: { "@type": "PostalAddress", addressLocality: c.business.city, addressRegion: c.business.state, addressCountry: "US" },
            areaServed: c.areas,
            ...(rv.rating != null && rv.count ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rv.rating, reviewCount: rv.count } } : {}),
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}

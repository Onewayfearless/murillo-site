import Link from "next/link";
import { getContent } from "@/lib/store";
import { getReviews } from "@/lib/reviews";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import { IArrow, ICheck } from "@/components/Icons";
import type { Photo } from "@/lib/types";

export const revalidate = 300;

function wallColumns(photos: Photo[], cols: number) {
  const pool = photos.length ? photos : [];
  if (!pool.length) return [];
  const perCol = Math.max(5, Math.ceil(pool.length / cols));
  const out: Photo[][] = [];
  let k = 0;
  for (let c = 0; c < cols; c++) {
    const col: Photo[] = [];
    for (let i = 0; i < perCol; i++) col.push(pool[k++ % pool.length]);
    out.push(col);
  }
  return out;
}

export default async function Home() {
  const c = await getContent();
  const rv = await getReviews(c);
  const digits = c.business.phone.replace(/\D/g, "");

  const heroPool = c.photos.filter((p) => p.hero);
  const wall = wallColumns(heroPool.length >= 6 ? heroPool : c.photos.filter((p) => p.featured).concat(heroPool), 4);
  const featured = c.photos.filter((p) => p.featured);
  const work = (featured.length ? featured : c.photos).slice(0, 24);
  const cats = c.categories
    .map((cat) => {
      const inCat = c.photos.filter((p) => p.category === cat.id);
      return { ...cat, count: inCat.length, cover: cat.cover || inCat[0]?.thumb || inCat[0]?.url };
    })
    .filter((x) => x.count > 0);
  const strip = (p: Photo) => ({ id: p.id, url: p.url, thumb: p.thumb, caption: p.caption, category: p.category, w: p.w, h: p.h });

  const reviewUrl = c.business.googleReviewUrl;

  return (
    <>
      <SiteHeader name={c.business.name} phone={c.business.phone} />
      <main>
        {/* HERO — moving wall of real job photos */}
        <section className="hero">
          <div className="wall" aria-hidden="true">
            {wall.map((col, ci) => (
              <div className="wall-col" key={ci}>
                {[...col, ...col].map((p, i) => (
                  <img key={ci + "-" + i} src={p.thumb || p.url} alt="" loading={i < 4 ? "eager" : "lazy"} decoding="async" />
                ))}
              </div>
            ))}
          </div>
          <div className="hero-shade" />
          <div className="hero-copy">
            <div className="wrap reveal">
              <div className="eyebrow">{c.hero.eyebrow}</div>
              <h1 className="display">
                {c.hero.title} <span className="accent">{c.hero.titleAccent}</span>
              </h1>
              <div className="hero-row">
                <div>
                  <p>{c.hero.subtitle}</p>
                  <div className="hero-actions">
                    <Link className="btn btn-accent" href="/book">
                      {c.hero.primaryCta} <IArrow />
                    </Link>
                    <Link className="btn btn-line" href="/portfolio">
                      {c.hero.secondaryCta}
                    </Link>
                  </div>
                </div>
                {c.stats.length > 0 && (
                  <div className="hero-stats">
                    {c.stats.map((s) => (
                      <div key={s.id}>
                        <b>{s.value}</b>
                        <span>{s.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        {cats.length > 0 && (
          <section className="sec-tight" id="work">
            <div className="wrap">
              <div className="sec-head">
                <h2 className="display" style={{ fontSize: "clamp(34px,4vw,56px)", marginTop: 0 }}>{c.text.categoriesTitle}</h2>
                <Link className="link-arrow" href="/portfolio">
                  Full portfolio <IArrow />
                </Link>
              </div>
              <div className="cats">
                {cats.map((cat) => (
                  <Link key={cat.id} className="cat" href={`/portfolio?c=${cat.id}`}>
                    {cat.cover && <img src={cat.cover} alt={cat.name} loading="lazy" />}
                    <div className="cat-txt">
                      <div>
                        <b>{cat.name}</b>
                        <span>{cat.count} photos</span>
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
        <section className="sec" style={{ paddingTop: 40 }}>
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="eyebrow">Our work</div>
                <h2 className="display">{c.text.workTitle}</h2>
              </div>
              <p>{c.text.workSubtitle}</p>
            </div>
            <Gallery
              photos={work.map(strip)}
              categories={c.categories}
              filters={false}
              pageSize={24}
              moreHref="/portfolio"
              moreLabel={`See all ${c.photos.length} photos`}
            />
          </div>
        </section>

        {/* SERVICES */}
        {c.services.length > 0 && (
          <section className="sec" id="services" style={{ paddingTop: 20 }}>
            <div className="wrap">
              <div className="sec-head">
                <div>
                  <div className="eyebrow">What we do</div>
                  <h2 className="display">{c.text.servicesTitle}</h2>
                </div>
                <p>{c.text.servicesSubtitle}</p>
              </div>
              <div className="svc-grid">
                {c.services.map((s, i) => (
                  <Link key={s.id} className="svc" href="/book">
                    {s.image && <img src={s.image} alt={s.title} loading="lazy" />}
                    <span className="svc-n">{String(i + 1).padStart(2, "0")}</span>
                    <div className="svc-txt">
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* REVIEWS */}
        <section className="sec" id="reviews" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="eyebrow">Reviews</div>
                <h2 className="display">{c.text.reviewsTitle}</h2>
              </div>
              <div className="rev-top">
                {rv.rating != null && (
                  <>
                    <div className="rev-score">{rv.rating.toFixed(1)}</div>
                    <div>
                      <div className="stars">{"★★★★★".slice(0, Math.round(rv.rating))}</div>
                      <div className="muted" style={{ fontSize: 14 }}>
                        {rv.count ? `${rv.count} review${rv.count === 1 ? "" : "s"}` : ""}
                        {rv.mapsUrl ? " on Google" : ""}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            {rv.reviews.length > 0 && (
              <div className="rev-row">
                {rv.reviews.map((r) => (
                  <article className="rev" key={r.id}>
                    <div className="stars">{"★★★★★".slice(0, Math.max(1, Math.min(5, Math.round(r.rating))))}</div>
                    <p>“{r.text}”</p>
                    <div className="rev-who">
                      {r.avatar ? (
                        <img src={r.avatar} alt="" referrerPolicy="no-referrer" loading="lazy" />
                      ) : (
                        <span className="rev-av">{r.name.charAt(0)}</span>
                      )}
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
            <div className="rev-cta" style={{ marginTop: 26 }}>
              {reviewUrl && (
                <a className="btn btn-accent" href={reviewUrl} target="_blank" rel="noopener noreferrer">
                  Leave us a review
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
          <section className="sec" style={{ paddingTop: 20 }}>
            <div className="wrap">
              <div className="band">
                {c.insurance.image && <img src={c.insurance.image} alt="" loading="lazy" />}
                <div className="band-in">
                  <div className="eyebrow">{c.insurance.eyebrow}</div>
                  <h2 className="display">{c.insurance.title}</h2>
                  <p>{c.insurance.text}</p>
                  {c.insurance.bullets.length > 0 && (
                    <ul className="ticks">
                      {c.insurance.bullets.map((b, i) => (
                        <li key={i}>
                          <ICheck />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link className="btn btn-light" href="/book">
                    Start a repair request <IArrow />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PROCESS */}
        {c.process.length > 0 && (
          <section className="sec" style={{ paddingTop: 20 }}>
            <div className="wrap">
              <div className="sec-head">
                <div>
                  <div className="eyebrow">The plan</div>
                  <h2 className="display">{c.text.processTitle}</h2>
                </div>
              </div>
              <div className="steps">
                {c.process.map((s, i) => (
                  <div className="step" key={s.id}>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* BOOK CTA */}
        <section className="sec" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="cta">
              {c.text.ctaImage && <img src={c.text.ctaImage} alt="" loading="lazy" />}
              <div className="cta-in">
                <h2 className="display">{c.text.ctaTitle}</h2>
                <p>{c.text.ctaText}</p>
                <div className="row">
                  <Link className="btn btn-accent" href="/book">
                    Book an estimate <IArrow />
                  </Link>
                  <a className="btn btn-line" href={`tel:+1${digits}`}>
                    Call now
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AREAS + FAQ */}
        <section className="sec" id="faq" style={{ paddingTop: 20 }}>
          <div className="wrap two">
            <div>
              <div className="eyebrow">Service area</div>
              <h2 className="display">{c.text.areasTitle}</h2>
              <p className="muted" style={{ margin: "16px 0 24px", maxWidth: 440 }}>{c.text.areasText}</p>
              <div className="towns">
                {c.areas.map((a) => (
                  <span className="town" key={a}>{a}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2 className="display" style={{ marginBottom: 24 }}>{c.text.faqTitle}</h2>
              {c.faq.map((f) => (
                <details className="qa" key={f.id}>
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

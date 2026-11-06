import type { Metadata } from "next";
import { getContent } from "@/lib/store";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";

export const metadata: Metadata = {
  title: "Portfolio | Murillo Renovation LLC",
  description: "Photos of bathrooms, flooring, kitchens, decks and renovations by Murillo Renovation LLC in metro Atlanta.",
};

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const [c, sp] = await Promise.all([getContent(), searchParams]);
  const initial = sp.c && c.categories.some((x) => x.id === sp.c) ? sp.c : "all";
  return (
    <>
      <SiteHeader name={c.business.name} phone={c.business.phone} solid />
      <main>
        <section className="page-top">
          <div className="wrap reveal">
            <div className="eyebrow">{c.photos.length} photos</div>
            <h1 className="display">{c.text.portfolioTitle}</h1>
            <p>{c.text.portfolioSubtitle}</p>
          </div>
        </section>
        <section style={{ paddingBottom: 60 }}>
          <div className="wrap">
            <Gallery
              photos={c.photos.map((p) => ({ id: p.id, url: p.url, thumb: p.thumb, caption: p.caption, category: p.category, w: p.w, h: p.h }))}
              categories={c.categories}
              initialCat={initial}
              pageSize={40}
            />
          </div>
        </section>
      </main>
      <SiteFooter c={c} />
    </>
  );
}

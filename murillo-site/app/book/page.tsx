import type { Metadata } from "next";
import { getContent } from "@/lib/store";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BookingForm from "@/components/BookingForm";
import { IMail, IMsg, IPhone } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Book an Estimate | Murillo Renovation LLC",
  description: "Pick a day for an on-site estimate. Bathrooms, flooring, kitchens, decks, roofing and repairs in metro Atlanta.",
};

export default async function BookPage() {
  const c = await getContent();
  const digits = c.business.phone.replace(/\D/g, "");
  const pretty = digits.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
  const side = (c.photos.filter((p) => p.featured).length ? c.photos.filter((p) => p.featured) : c.photos).slice(0, 3);
  const services = [...c.services.map((s) => s.title), "Insurance / water damage", "Other"];
  return (
    <>
      <SiteHeader name={c.business.name} phone={c.business.phone} solid />
      <main>
        <section className="page-top" style={{ paddingBottom: 30 }}>
          <div className="wrap reveal">
            <div className="eyebrow">Free to ask</div>
            <h1 className="display">{c.text.bookTitle}</h1>
            <p>{c.text.bookSubtitle}</p>
          </div>
        </section>
        <section>
          <div className="wrap book-grid">
            <aside className="book-side">
              <div className="book-photos">
                {side.map((p) => (
                  <img key={p.id} src={p.thumb || p.url} alt={p.caption || "Project photo"} />
                ))}
              </div>
              <a className="contact-line" href={`tel:+1${digits}`}>
                <span className="ic"><IPhone /></span>
                <span><small>Rather talk? Call</small><b>{pretty}</b></span>
              </a>
              <a className="contact-line" href={`sms:+1${digits}`}>
                <span className="ic"><IMsg /></span>
                <span><small>Text photos</small><b>{pretty}</b></span>
              </a>
              <a className="contact-line" href={`mailto:${c.business.email}`}>
                <span className="ic"><IMail /></span>
                <span><small>Email</small><b style={{ fontSize: 15 }}>{c.business.email}</b></span>
              </a>
            </aside>
            <BookingForm
              services={services}
              windows={c.booking.windows}
              closedDays={c.booking.closedDays}
              daysAhead={c.booking.daysAhead}
              success={c.text.bookSuccess}
            />
          </div>
        </section>
      </main>
      <SiteFooter c={c} />
    </>
  );
}

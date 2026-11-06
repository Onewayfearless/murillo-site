import Link from "next/link";
import type { Content } from "@/lib/types";
import { IMsg, IPhone } from "./Icons";

export default function SiteFooter({ c }: { c: Content }) {
  const digits = c.business.phone.replace(/\D/g, "");
  const pretty = digits.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
  const words = c.business.name.replace(/\s+LLC$/i, "");
  return (
    <>
      <footer className="foot">
        <div className="wrap">
          <div className="foot-big">
            Ready when
            <br />
            you are.
            <br />
            <a href={`tel:+1${digits}`}>{pretty}</a>
          </div>
          <div className="foot-row">
            <div>
              <div className="logo" style={{ marginBottom: 16 }}>
                <span className="logo-mark">{words.charAt(0)}</span>
                <span className="logo-txt" style={{ color: "var(--text)" }}>
                  {words}
                  <small>{c.business.city}, {c.business.state}</small>
                </span>
              </div>
              <p style={{ maxWidth: 320 }}>{c.text.footerTagline}</p>
              {c.business.licenseLine && <p style={{ marginTop: 8 }}>{c.business.licenseLine}</p>}
            </div>
            <div>
              <h4>Explore</h4>
              <Link href="/portfolio">Portfolio</Link>
              <Link href="/#services">Services</Link>
              <Link href="/#reviews">Reviews</Link>
              <Link href="/book">Book an estimate</Link>
            </div>
            <div>
              <h4>Contact</h4>
              <a href={`tel:+1${digits}`}>{pretty}</a>
              <a href={`sms:+1${digits}`}>Text us</a>
              <a href={`mailto:${c.business.email}`}>Email</a>
              {c.business.hours && <span style={{ display: "block", paddingTop: 3 }}>{c.business.hours}</span>}
            </div>
            <div>
              <h4>Follow</h4>
              {c.business.googleReviewUrl && (
                <a href={c.business.googleReviewUrl} target="_blank" rel="noopener noreferrer">Review us on Google</a>
              )}
              {c.business.instagram && <a href={c.business.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
              {c.business.facebook && <a href={c.business.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>}
            </div>
          </div>
          <div className="copy">
            <span>© {new Date().getFullYear()} {c.business.name}. All rights reserved.</span>
            <span>{c.business.city}, Georgia</span>
          </div>
        </div>
      </footer>
      <div className="mbar" aria-label="Quick contact">
        <a href={`tel:+1${digits}`}><IPhone />Call</a>
        <a href={`sms:+1${digits}`}><IMsg />Text</a>
        <Link className="go" href="/book">Book estimate</Link>
      </div>
    </>
  );
}

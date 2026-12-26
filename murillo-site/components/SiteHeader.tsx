"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IMenu, IPhone, IX } from "./Icons";

export default function SiteHeader({ name, phone, solid = false }: { name: string; phone: string; solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 400);
        last = y;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  const pretty = phone.replace(/\D/g, "").replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
  const words = name.replace(/\s+LLC$/i, "");
  return (
    <>
      <header className={`hdr ${scrolled || solid || open ? "solid" : ""} ${hidden && !open ? "hide" : ""}`}>
        <div className="wrap hdr-in">
          <Link href="/" className="logo" aria-label={`${name} home`} onClick={() => setOpen(false)}>
            <span className="logo-mark">{words.charAt(0)}</span>
            <span className="logo-txt">
              {words}
              <small>Remodeling &amp; repair</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Main">
            <Link href="/portfolio">Portfolio</Link>
            <Link href="/#services">Services</Link>
            <Link href="/#reviews">Reviews</Link>
            <Link href="/#faq">FAQ</Link>
          </nav>
          <div className="hdr-r">
            <a className="hdr-phone" href={`tel:+1${phone.replace(/\D/g, "")}`}>
              <IPhone />
              {pretty}
            </a>
            <Link className="btn btn-dark btn-sm" href="/book">
              Book estimate
            </Link>
            <button className="menu-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? <IX /> : <IMenu />}
            </button>
          </div>
        </div>
      </header>
      <nav className={`mnav ${open ? "on" : ""}`} aria-label="Mobile" onClick={() => setOpen(false)}>
        <Link className="big" href="/portfolio">Portfolio</Link>
        <Link className="big" href="/#services">Services</Link>
        <Link className="big" href="/#reviews">Reviews</Link>
        <Link className="big" href="/#faq">FAQ</Link>
        <Link className="btn btn-dark" href="/book">Book an estimate</Link>
        <a className="btn btn-line" href={`tel:+1${phone.replace(/\D/g, "")}`} style={{ marginTop: 10 }}>
          Call {pretty}
        </a>
      </nav>
    </>
  );
}

"use client";
import type { Content, Photo } from "@/lib/types";
import { uid } from "@/lib/client";
import { Area, Field, ImageField, LinesField, ListEditor, Patch, Toggle } from "./ui";

export default function HomeTab({ c, patch }: { c: Content; patch: Patch }) {
  const addPhotos = (ps: Photo[]) => patch((d) => { d.photos = [...ps, ...d.photos]; });
  const T = (key: keyof Content["text"], label: string, multi = false) =>
    multi ? (
      <Area key={key} label={label} value={c.text[key]} onChange={(v) => patch((d) => { d.text[key] = v; })} />
    ) : (
      <Field key={key} label={label} value={c.text[key]} onChange={(v) => patch((d) => { d.text[key] = v; })} />
    );

  return (
    <div>
      <div className="ad-h">Website text & sections</div>
      <p className="ad-sub">Change any words on the site. Hit Save at the top when you&apos;re done.</p>

      <div className="ad-card">
        <h3>Top of the homepage</h3>
        <div className="ad-grid">
          <Field full label="Small line above the title" value={c.hero.eyebrow} onChange={(v) => patch((d) => { d.hero.eyebrow = v; })} />
          <Field label="Big title" value={c.hero.title} onChange={(v) => patch((d) => { d.hero.title = v; })} />
          <Field label="Big title (colored part)" value={c.hero.titleAccent} onChange={(v) => patch((d) => { d.hero.titleAccent = v; })} />
          <Area label="Text under the title" value={c.hero.subtitle} onChange={(v) => patch((d) => { d.hero.subtitle = v; })} />
          <Field label="Main button" value={c.hero.primaryCta} onChange={(v) => patch((d) => { d.hero.primaryCta = v; })} />
          <Field label="Second button" value={c.hero.secondaryCta} onChange={(v) => patch((d) => { d.hero.secondaryCta = v; })} />
        </div>
        <p className="muted" style={{ fontSize: 13.5, marginTop: 12 }}>The moving photos come from Photos → mark photos as &quot;Top&quot;.</p>
      </div>

      <div className="ad-card">
        <h3>Numbers</h3>
        <ListEditor
          items={c.stats}
          onChange={(v) => patch((d) => { d.stats = v; })}
          make={() => ({ id: uid(), value: "10+", label: "Label" })}
          addLabel="Add number"
          itemLabel={(s) => `${s.value} ${s.label}`}
          render={(s, up) => (
            <>
              <Field label="Number" value={s.value} onChange={(v) => up({ value: v })} />
              <Field label="Label" value={s.label} onChange={(v) => up({ label: v })} />
            </>
          )}
        />
      </div>

      <div className="ad-card">
        <h3>Section titles</h3>
        <div className="ad-grid">
          {T("categoriesTitle", "Categories row title")}
          {T("workTitle", "Latest work title")}
          {T("workSubtitle", "Latest work text")}
          {T("servicesTitle", "Services title")}
          {T("servicesSubtitle", "Services text")}
          {T("reviewsTitle", "Reviews title")}
          {T("processTitle", "How it works title")}
          {T("areasTitle", "Service area title")}
          {T("areasText", "Service area text", true)}
          {T("faqTitle", "FAQ title")}
          {T("footerTagline", "Footer text")}
        </div>
      </div>

      <div className="ad-card">
        <h3>Before &amp; After</h3>
        <p className="muted" style={{ fontSize: 13.5, marginBottom: 12 }}>Add a before photo and an after photo of the same spot. Visitors drag a slider to see the change.</p>
        <ListEditor
          items={c.beforeAfter}
          onChange={(v) => patch((d) => { d.beforeAfter = v; })}
          make={() => ({ id: uid(), before: "", after: "", caption: "" })}
          addLabel="Add before & after"
          itemLabel={(x, i) => x.caption || `Before & after ${i + 1}`}
          render={(x, up) => (
            <>
              <Field full label="Caption (e.g. Guest bath – Tyrone)" value={x.caption} onChange={(v) => up({ caption: v })} />
              <ImageField label="BEFORE photo" value={x.before} onChange={(v) => up({ before: v })} photos={c.photos} onAddPhotos={addPhotos} />
              <ImageField label="AFTER photo" value={x.after} onChange={(v) => up({ after: v })} photos={c.photos} onAddPhotos={addPhotos} />
            </>
          )}
        />
      </div>

      <div className="ad-card">
        <h3>Services</h3>
        <ListEditor
          items={c.services}
          onChange={(v) => patch((d) => { d.services = v; })}
          make={() => ({ id: uid(), title: "New service", text: "", image: "" })}
          addLabel="Add service"
          itemLabel={(s, i) => `${i + 1}. ${s.title}`}
          render={(s, up) => (
            <>
              <Field full label="Name" value={s.title} onChange={(v) => up({ title: v })} />
              <Area label="Short description" value={s.text} onChange={(v) => up({ text: v })} rows={2} />
              <ImageField label="Photo" value={s.image} onChange={(v) => up({ image: v })} photos={c.photos} onAddPhotos={addPhotos} />
            </>
          )}
        />
      </div>

      <div className="ad-card">
        <h3>
          Insurance / water damage section
          <Toggle label="Show it" checked={c.insurance.show} onChange={(v) => patch((d) => { d.insurance.show = v; })} />
        </h3>
        <div className="ad-grid">
          <Field label="Small line" value={c.insurance.eyebrow} onChange={(v) => patch((d) => { d.insurance.eyebrow = v; })} />
          <Field label="Title" value={c.insurance.title} onChange={(v) => patch((d) => { d.insurance.title = v; })} />
          <Area label="Text" value={c.insurance.text} onChange={(v) => patch((d) => { d.insurance.text = v; })} />
          <LinesField label="Checkmark list" value={c.insurance.bullets} onChange={(v) => patch((d) => { d.insurance.bullets = v; })} />
          <ImageField label="Background photo" value={c.insurance.image} onChange={(v) => patch((d) => { d.insurance.image = v; })} photos={c.photos} onAddPhotos={addPhotos} />
        </div>
      </div>

      <div className="ad-card">
        <h3>How it works (steps)</h3>
        <ListEditor
          items={c.process}
          onChange={(v) => patch((d) => { d.process = v; })}
          make={() => ({ id: uid(), title: "Step", text: "" })}
          addLabel="Add step"
          itemLabel={(s, i) => `Step ${i + 1}`}
          render={(s, up) => (
            <>
              <Field label="Title" value={s.title} onChange={(v) => up({ title: v })} />
              <Field label="Text" value={s.text} onChange={(v) => up({ text: v })} />
            </>
          )}
        />
      </div>

      <div className="ad-card">
        <h3>Big &quot;book now&quot; banner</h3>
        <div className="ad-grid">
          {T("ctaTitle", "Title")}
          {T("ctaText", "Text", true)}
          <ImageField label="Background photo" value={c.text.ctaImage} onChange={(v) => patch((d) => { d.text.ctaImage = v; })} photos={c.photos} onAddPhotos={addPhotos} />
        </div>
      </div>

      <div className="ad-card">
        <h3>Service area</h3>
        <div className="ad-grid">
          <LinesField label="Towns" value={c.areas} onChange={(v) => patch((d) => { d.areas = v; })} />
        </div>
      </div>

      <div className="ad-card">
        <h3>FAQ</h3>
        <ListEditor
          items={c.faq}
          onChange={(v) => patch((d) => { d.faq = v; })}
          make={() => ({ id: uid(), q: "New question?", a: "" })}
          addLabel="Add question"
          itemLabel={(f, i) => `Q${i + 1}`}
          render={(f, up) => (
            <>
              <Field full label="Question" value={f.q} onChange={(v) => up({ q: v })} />
              <Area label="Answer" value={f.a} onChange={(v) => up({ a: v })} />
            </>
          )}
        />
      </div>

      <div className="ad-card">
        <h3>Other pages</h3>
        <div className="ad-grid">
          {T("portfolioTitle", "Portfolio page title")}
          {T("portfolioSubtitle", "Portfolio page text")}
          {T("bookTitle", "Booking page title")}
          {T("bookSubtitle", "Booking page text")}
          {T("bookSuccess", "Message after someone books", true)}
        </div>
      </div>
    </div>
  );
}

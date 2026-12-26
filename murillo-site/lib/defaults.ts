import type { Content, Photo } from "./types";

const B = "https://fdyz15xd7nxq57mk.public.blob.vercel-storage.com/portfolio/";

// Jack's existing job photos (already uploaded to Vercel Blob), sorted into the right categories.
const SEED: [string, string, string, boolean, boolean][] = [
  // [path, category, caption, featured, hero]
  ["kitchen-remodel/1777147240117-og-bQnzPQUxMjoWcg3fOsLQX5iv6BMC4d.jpg", "bathrooms", "Marble-look tile & double vanity", true, true],
  ["custom-build/1777255078344-yilxmvh6-whatsapp-image-2026-04-06-at-9.28.58-pm.jpeg", "bathrooms", "Walk-in shower, glass block window", true, true],
  ["bathroom-remodel/1777150466961-2355hjql-f1da1087-1c58-48f4-a64b-55ce5583337e.jpeg", "flooring", "LVP through the hallway", true, true],
  ["custom-build/1777255068746-toece797-4.jpg", "bathrooms", "Tub surround with tile niche", true, true],
  ["flooring-project/1777254852170-xnitscki-cuem7756.jpg", "kitchens", "Kitchen backsplash & range", true, true],
  ["custom-build/1777255062395-addv26yk-1.jpg", "bathrooms", "Wood-look tile bathroom", true, true],
  ["bathroom-remodel/1777150467657-uu56fxmp-e02aeae3-ed08-416b-963e-71a9e18bb773.jpeg", "flooring", "Wood floors, finished room", true, true],
  ["custom-build/1777255144755-w0nyif99-11.jpg", "outdoor", "Pergola build", true, true],
  ["repair-work/1777255184771-nz9thjck-6.jpg", "flooring", "Wood-look tile & trim", true, true],
  ["flooring-project/1777254868088-qe8714sq-notx3052.jpg", "bathrooms", "Shower pan & wall tile", true, true],
  ["repair-work/1777255174420-i5modphf-10.jpg", "outdoor", "Deck, railing & enclosure", true, true],
  ["flooring-project/1777254846778-7veg0tz7-arje2066.jpg", "bathrooms", "Vanity & fixture install", true, true],
  ["repair-work/1777255469614-4e9eolde-uwvw6310.jpg", "flooring", "Light oak LVP", true, false],
  ["flooring-project/1777254862846-qmo6jpoc-hyzq7386.jpg", "roofing", "Roof tear-off", true, false],
  ["bathroom-remodel/1777150467362-m8p2le6p-f7dddaea-7066-4364-b692-53844ccf9a85.jpeg", "outdoor", "New windows & house wrap", true, false],
  ["custom-build/1777255085331-6iuqm2cy-5.jpg", "progress", "Shower tile going up", true, false],
  ["kitchen-remodel/1777148089244-7-iovxcKqqPmqMTSAhdct5foYyNiqXQU.jpg", "progress", "Bathroom rebuild in progress", false, false],
  ["custom-build/1777255132345-g2mwafjy-9.jpg", "outdoor", "Framing & sheathing", false, false],
  ["repair-work/1777255462532-98di7wy4-rait6315.jpg", "outdoor", "Exterior repairs", false, false],
  ["bathroom-remodel/1777150468129-1xcjzxit-2ac86d4e-670b-42a9-a198-75e1e5285342.jpeg", "roofing", "Roof underlayment", false, false],
  ["flooring-project/1777254857421-y1u6i4pa-hkyj7873.jpg", "progress", "Flooring install", false, false],
  ["bathroom-remodel/1777150466582-i4nufje5-0d7125f9-2d05-4d6c-a5ea-7e9a54d48a63.jpeg", "progress", "Subfloor prep", false, false],
  ["repair-work/1777255485162-po6i0ic1-qoon6611.jpg", "outdoor", "Deck boards & stairs", false, false],
  ["bathroom-remodel/1777150466306-95bzqocq-0aef914d-52d5-4dba-bbc9-a806b80c8027.jpeg", "progress", "Framing in progress", false, false],
  ["flooring-project/1777254879663-tza7jx7w-whgl0332.jpg", "progress", "Protecting the home before work", false, false],
  ["repair-work/1777255511289-zbckvlld-lbcp3078.jpg", "progress", "Water-damaged floor tear-out", false, false],
  ["bathroom-remodel/1777150465389-5l9il71u-3a7de16d-0d39-465e-83ce-64890cafad60.jpeg", "outdoor", "House wrap", false, false],
  ["flooring-project/1777255045610-lb6gs0cd-xzxo6401.jpg", "outdoor", "Exterior work", false, false],
  ["bathroom-remodel/1777150465849-7eo9lq8y-17d6ae4d-7ab2-42e4-b014-bb5b29e94c8a.jpeg", "progress", "Underlayment install", false, false],
];

export const SEED_CATEGORY_BY_URL: Record<string, string> = Object.fromEntries(
  SEED.map(([p, c]) => [B + p, c])
);

export function seedPhotos(): Photo[] {
  const now = new Date().toISOString();
  return SEED.map(([p, category, caption, featured, hero], i) => ({
    id: "seed" + i,
    url: B + p,
    thumb: B + p,
    caption,
    category,
    featured,
    hero,
    createdAt: now,
  }));
}

const u = (p: string) => B + p;

export function defaultContent(): Content {
  return {
    business: {
      name: "Murillo Renovation LLC",
      shortName: "Murillo Renovation",
      phone: "4043893672",
      email: "pablomurillo1985@gmail.com",
      city: "Fairburn",
      state: "GA",
      hours: "Mon–Sat · 8am–6pm",
      licenseLine: "Licensed & insured",
      instagram: "",
      facebook: "",
      googleReviewUrl: "https://g.page/r/CWIt9gOciEwPEBM/review",
    },
    seo: {
      title: "Murillo Renovation LLC | Remodeling Contractor in Fairburn & Metro Atlanta",
      description:
        "Bathroom remodels, flooring, kitchens, decks, roofing and insurance repairs across metro Atlanta. Licensed & insured, 13+ years. Book an estimate online.",
    },
    theme: { accent: "#b8924f" },
    hero: {
      eyebrow: "Licensed & insured · Metro Atlanta",
      title: "We build it",
      titleAccent: "right.",
      subtitle:
        "Bathrooms, floors, kitchens, decks, roofing and full renovations. 13+ years doing it the right way out of Fairburn, GA.",
      primaryCta: "Book an estimate",
      secondaryCta: "See the work",
    },
    stats: [
      { id: "s1", value: "13+", label: "Years" },
      { id: "s2", value: "100+", label: "Projects" },
      { id: "s3", value: "5.0★", label: "Rating" },
    ],
    text: {
      categoriesTitle: "What we build",
      workTitle: "Latest work",
      workSubtitle: "Real jobs. Real photos. No stock pictures.",
      servicesTitle: "Services",
      servicesSubtitle: "Small repair or a full gut, same crew, same standard.",
      reviewsTitle: "What clients say",
      processTitle: "How it works",
      areasTitle: "Where we work",
      areasText: "Based in Fairburn and working all over metro Atlanta. Don't see your town? Call anyway.",
      faqTitle: "Questions",
      ctaTitle: "Let's look at your project.",
      ctaText: "Pick a day that works for you and we'll come out, measure, and give you an itemized quote.",
      ctaImage: u("kitchen-remodel/1777147240117-og-bQnzPQUxMjoWcg3fOsLQX5iv6BMC4d.jpg"),
      bookTitle: "Book an estimate",
      bookSubtitle: "Pick a day that works. We'll call to confirm the time.",
      bookSuccess: "We got your request and will call or text you to confirm the time.",
      footerTagline: "Residential remodeling & repair across metro Atlanta.",
      portfolioTitle: "Portfolio",
      portfolioSubtitle: "Every photo is from a Murillo Renovation job.",
    },
    insurance: {
      show: true,
      eyebrow: "Water damage & insurance",
      title: "Got a claim? We work from your adjuster's scope.",
      text: "Leaks, floods and storm damage are stressful enough. We measure, go over your insurance scope with you, and put the house back together.",
      bullets: [
        "Flood cuts, insulation & new drywall",
        "Floor replacement & hardwood refinishing",
        "Cabinet & countertop reset, plumbing reconnects",
        "Itemized quote you can send to your adjuster",
      ],
      image: u("repair-work/1777255511289-zbckvlld-lbcp3078.jpg"),
    },
    services: [
      { id: "sv1", title: "Bathrooms", text: "Tile showers, tub surrounds, vanities, fixtures and ADA conversions.", image: u("custom-build/1777255068746-toece797-4.jpg") },
      { id: "sv2", title: "Flooring", text: "LVP, tile, laminate, hardwood install and sand & refinish.", image: u("bathroom-remodel/1777150466961-2355hjql-f1da1087-1c58-48f4-a64b-55ce5583337e.jpeg") },
      { id: "sv3", title: "Kitchens", text: "Cabinets, countertops, backsplash, sinks and lighting.", image: u("flooring-project/1777254852170-xnitscki-cuem7756.jpg") },
      { id: "sv4", title: "Decks & outdoor", text: "PT and composite decks, railings, stairs and pergolas.", image: u("custom-build/1777255144755-w0nyif99-11.jpg") },
      { id: "sv5", title: "Roofing & exterior", text: "Roof replacements, repairs, house wrap and windows.", image: u("flooring-project/1777254862846-qmo6jpoc-hyzq7386.jpg") },
      { id: "sv6", title: "Paint, drywall & built-ins", text: "Interior painting, drywall, trim, doors, built-ins and punch lists.", image: u("repair-work/1777255184771-nz9thjck-6.jpg") },
    ],
    process: [
      { id: "p1", title: "Book", text: "Pick a day online or give us a call." },
      { id: "p2", title: "Visit", text: "We come out, measure and talk options." },
      { id: "p3", title: "Quote", text: "Itemized labor & materials. No vague totals." },
      { id: "p4", title: "Build", text: "Clean work area, updates as we go." },
      { id: "p5", title: "Walkthrough", text: "We walk it together before we call it done." },
    ],
    areas: [
      "Fairburn", "Atlanta", "Union City", "Palmetto", "South Fulton", "College Park", "East Point", "Tyrone",
      "Peachtree City", "Fayetteville", "Newnan", "Hogansville", "McDonough", "Stone Mountain", "Douglasville",
    ],
    faq: [
      { id: "f1", q: "Are you licensed and insured?", a: "Yes. We're happy to send proof before work starts." },
      { id: "f2", q: "How do estimates work?", a: "Book a day, we come out and measure, then you get a written, itemized quote with labor and materials broken out." },
      { id: "f3", q: "Do you work with insurance claims?", a: "Yes. We regularly do water damage and storm repairs and can work from your adjuster's scope." },
      { id: "f4", q: "Do you take small jobs?", a: "Yes. Punch lists, door swaps, sink repairs, patch and paint. We're glad to bundle several items into one visit." },
      { id: "f5", q: "What areas do you cover?", a: "We're based in Fairburn and work all over metro Atlanta." },
    ],
    categories: [
      { id: "bathrooms", name: "Bathrooms" },
      { id: "flooring", name: "Flooring" },
      { id: "kitchens", name: "Kitchens" },
      { id: "outdoor", name: "Decks & exterior" },
      { id: "roofing", name: "Roofing" },
      { id: "progress", name: "Behind the scenes" },
    ],
    photos: seedPhotos(),
    reviews: {
      showGoogle: true,
      placeId: "",
      hidden: [],
      manual: [
        {
          id: "r-seily",
          name: "Seily",
          rating: 5,
          text: "Good job, Pablo has amazing work. He recently did a bathroom renovation for me. I am super happy, I recommend him.",
          date: "2026-04-26",
        },
      ],
    },
    beforeAfter: [],
    booking: {
      alertPhones: ["4043893672"],
      autoTexts: false,
      customerText:
        "Hi {name}! This is Pablo with Murillo Renovation. Thanks for booking your estimate for {day} ({time}). We'll text or call to confirm the exact time. Questions? 404-389-3672. Reply STOP to opt out.",
      emailCustomer: true,
      closedDays: [0],
      windows: ["Morning (8am–12pm)", "Afternoon (12pm–4pm)", "Anytime"],
      daysAhead: 21,
      notifyEmail: "pablomurillo1985@gmail.com",
    },
  };
}

/** Fill in any fields missing from saved content (so new features never crash old saves). */
export function withDefaults(saved: Partial<Content> | null | undefined): Content {
  const d = defaultContent();
  if (!saved) return d;
  const merged = { ...d, ...saved } as Content;
  for (const key of ["business", "seo", "theme", "hero", "text", "insurance", "reviews", "booking"] as const) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (merged as any)[key] = { ...(d as any)[key], ...((saved as any)[key] || {}) };
  }
  return merged;
}

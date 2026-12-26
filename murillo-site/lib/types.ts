export type Photo = {
  id: string;
  url: string; // full size (max ~2000px)
  thumb: string; // small version for grids
  w?: number;
  h?: number;
  caption: string;
  category: string; // Category.id
  featured: boolean; // shows on the homepage
  hero: boolean; // shows in the moving photo wall at the top
  createdAt: string;
};

export type Category = { id: string; name: string; cover?: string };

export type Service = { id: string; title: string; text: string; image: string };
export type Step = { id: string; title: string; text: string };
export type Faq = { id: string; q: string; a: string };
export type Stat = { id: string; value: string; label: string };

export type BeforeAfter = { id: string; before: string; after: string; caption: string };

export type ManualReview = {
  id: string;
  name: string;
  rating: number;
  text: string;
  date: string;
  photo?: string;
};

export type Content = {
  business: {
    name: string;
    shortName: string;
    phone: string; // digits, e.g. 4043893672
    email: string;
    city: string;
    state: string;
    hours: string;
    licenseLine: string;
    instagram: string;
    facebook: string;
    googleReviewUrl: string;
  };
  seo: { title: string; description: string };
  theme: { accent: string };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
  };
  stats: Stat[];
  text: {
    categoriesTitle: string;
    workTitle: string;
    workSubtitle: string;
    servicesTitle: string;
    servicesSubtitle: string;
    reviewsTitle: string;
    processTitle: string;
    areasTitle: string;
    areasText: string;
    faqTitle: string;
    ctaTitle: string;
    ctaText: string;
    ctaImage: string;
    bookTitle: string;
    bookSubtitle: string;
    bookSuccess: string;
    footerTagline: string;
    portfolioTitle: string;
    portfolioSubtitle: string;
  };
  insurance: {
    show: boolean;
    eyebrow: string;
    title: string;
    text: string;
    bullets: string[];
    image: string;
  };
  services: Service[];
  process: Step[];
  areas: string[];
  faq: Faq[];
  categories: Category[];
  photos: Photo[];
  reviews: {
    showGoogle: boolean;
    placeId: string;
    hidden: string[];
    manual: ManualReview[];
  };
  beforeAfter: BeforeAfter[];
  booking: {
    alertPhones: string[]; // get a text for every booking (you, your dad…)
    autoTexts: boolean; // automatic texts through Twilio (paid). Off = free one-tap texts from your own phone
    customerText: string; // thank-you text to the customer ({name} {day} {time})
    emailCustomer: boolean;
    closedDays: number[]; // 0 = Sunday
    windows: string[];
    daysAhead: number;
    notifyEmail: string;
  };
  updatedAt?: string;
};

export type BookingStatus = "new" | "scheduled" | "done" | "archived";

export type Booking = {
  id: string;
  createdAt: string;
  status: BookingStatus;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  services: string[];
  day: string; // YYYY-MM-DD
  window: string;
  details: string;
  photos: string[];
  notes: string;
  alerts?: Record<string, string>;
  pathname?: string;
  url?: string;
};

export type Review = {
  id: string;
  name: string;
  rating: number;
  text: string;
  when: string;
  avatar?: string;
  link?: string;
  source: "google" | "site";
};

export type ReviewSummary = {
  rating: number | null;
  count: number | null;
  mapsUrl: string | null;
  reviews: Review[];
  googleError?: string;
};

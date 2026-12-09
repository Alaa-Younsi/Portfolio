import { type Project, projects } from "@/data/projects";

/**
 * Everything the /start page says, in three languages, plus the options the
 * brief is built from. The option ids are mirrored by `api/lead.ts` (the
 * server re-validates every submission); `api/lead.test.ts` fails if the two
 * ever drift apart.
 */

export const LANGS = ["en", "fr", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_META: Record<
  Lang,
  { label: string; name: string; dir: "ltr" | "rtl"; locale: string }
> = {
  en: { label: "EN", name: "English", dir: "ltr", locale: "en-GB" },
  fr: { label: "FR", name: "Français", dir: "ltr", locale: "fr-FR" },
  // ar-DZ keeps Latin digits, which is what Algerian visitors read every day.
  ar: { label: "عربي", name: "العربية", dir: "rtl", locale: "ar-DZ" },
};

export const OFFER_IDS = ["ecommerce", "vitrine", "software", "platform"] as const;
export type OfferId = (typeof OFFER_IDS)[number];

/**
 * One presentation video per offer, served from /public (16:9, H.264 MP4).
 * Leave `src` null until the video exists — the frame shows a placeholder.
 */
/**
 * Presentation video per offer: a 1080p file for wide screens, a 720p one for
 * phones (a 390-px-wide player gains nothing from 1080p but the bytes), each
 * in AV1 (~40 % smaller) with an H.264 fallback, and a poster shown before playback. `null` keeps the viewfinder placeholder.
 */
export type OfferVideo = { hd: string; sd: string; hdAv1: string; sdAv1: string; poster: string };

/** Bump after re-encoding: the files are cached for a week under the same name. */
const VIDEO_VERSION = 1;
const video = (id: OfferId): OfferVideo => ({
  hd: `/videos/${id}-1080.mp4?v=${VIDEO_VERSION}`,
  sd: `/videos/${id}-720.mp4?v=${VIDEO_VERSION}`,
  hdAv1: `/videos/${id}-1080.av1.mp4?v=${VIDEO_VERSION}`,
  sdAv1: `/videos/${id}-720.av1.mp4?v=${VIDEO_VERSION}`,
  poster: `/videos/${id}-poster.webp?v=${VIDEO_VERSION}`,
});

export const OFFER_VIDEOS: Record<OfferId, OfferVideo | null> = {
  ecommerce: video("ecommerce"),
  vitrine: video("vitrine"),
  software: video("software"),
  platform: video("platform"),
};

/** Titles from `src/data/projects.ts` shown under each offer, in this order. */
const SHOWCASE_TITLES: Record<OfferId, readonly string[]> = {
  ecommerce: ["Norlyn Coffee", "GSM Auto", "Apoteca", "Qays", "Kindo", "Laroche"],
  vitrine: ["MAT Enseigne", "Group Cam", "Engineering Studio", "Arcada"],
  software: ["Hotel Nelson", "Bab Dzira"],
  platform: ["The Driver", "The Algerian Institute", "SOS Plombrie"],
};

export type ShowcaseItem = Project & { readonly domain: string };

const toShowcase = (title: string): ShowcaseItem => {
  const project = projects.find((entry) => entry.title === title);
  if (!project) throw new Error(`Showcase lists "${title}", which is not in projects.ts`);
  return { ...project, domain: new URL(project.url).hostname.replace(/^www\./, "") };
};

export const SHOWCASE: Record<OfferId, readonly ShowcaseItem[]> = {
  ecommerce: SHOWCASE_TITLES.ecommerce.map(toShowcase),
  vitrine: SHOWCASE_TITLES.vitrine.map(toShowcase),
  software: SHOWCASE_TITLES.software.map(toShowcase),
  platform: SHOWCASE_TITLES.platform.map(toShowcase),
};

/**
 * Optional logo per showcase entry, keyed by project title: drop a file in
 * /public/work-logos and map it here, e.g. `"GSM Auto": "/work-logos/gsm-auto.svg"`.
 * Logos are tinted white to fit the page; entries without one show a wordmark.
 */
export const SHOWCASE_LOGOS: Readonly<Record<string, string>> = {};

export const CURRENCIES = ["dzd", "eur", "usd"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Budget tiers per currency: [from, to]. Ids are `${currency}-${tier}`. */
export const BUDGET_BOUNDS: Record<Currency, readonly (readonly [number | null, number | null])[]> =
  {
    dzd: [
      [null, 100_000],
      [100_000, 300_000],
      [300_000, 600_000],
      [600_000, 1_200_000],
      [1_200_000, null],
    ],
    eur: [
      [null, 700],
      [700, 2_000],
      [2_000, 4_000],
      [4_000, 8_000],
      [8_000, null],
    ],
    usd: [
      [null, 750],
      [750, 2_000],
      [2_000, 4_500],
      [4_500, 9_000],
      [9_000, null],
    ],
  };

export const budgetId = (currency: Currency, tier: number): string => `${currency}-${tier + 1}`;

/** Bookable meeting hours, in Algiers time (UTC+1 all year). */
export const SLOT_HOURS = [10, 11, 12, 14, 15, 16, 17, 18] as const;
export type SlotHour = (typeof SLOT_HOURS)[number];
/** How many days ahead a meeting can be booked, starting tomorrow. */
export const BOOKING_WINDOW_DAYS = 14;
export const NOTE_MAX = 1500;

export const WHATSAPP = { number: "213696281500", display: "+213 696 28 15 00" } as const;

type OfferCopy = { label: string; pitch: string };

export type Copy = {
  documentTitle: string;
  back: string;
  languageLegend: string;
  title: string;
  intro: string;
  steps: { offer: string; video: string; showcase: string; details: string };
  offers: Record<OfferId, OfferCopy>;
  videoSoon: string;
  showcaseEmpty: string;
  visit: (name: string) => string;
  fields: {
    name: string;
    namePlaceholder: string;
    phone: string;
    phoneHint: string;
    budget: string;
    currency: string;
    currencies: Record<Currency, string>;
    note: string;
    notePlaceholder: string;
    optional: string;
    meeting: string;
    meetingHint: string;
    day: string;
    time: string;
    timeZoneNote: (zone: string) => string;
    algiersTime: (time: string) => string;
  };
  errors: {
    name: string;
    phone: string;
    budget: string;
    slot: string;
    note: string;
    server: string;
    network: string;
    captcha: string;
  };
  submit: string;
  sending: string;
  successTitle: string;
  successBody: (name: string, slot: string) => string;
  whatsappCta: string;
  whatsappMessage: (offer: string) => string;
  budgetLess: (amount: string) => string;
  budgetMore: (amount: string) => string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    documentTitle: "Let's build your website — Alaa Younsi",
    back: "Home",
    languageLegend: "Language",
    title: "Let's build your unique website",
    intro:
      "Hello, I'm Alaa, a certified developer with over 5 years of experience. I build all kinds of custom websites, platforms & software. Tell me more about your project!",
    steps: {
      offer: "What are we building?",
      video: "Presentation",
      showcase: "Websites I built in this field",
      details: "Your project",
    },
    offers: {
      ecommerce: {
        label: "E-commerce platform",
        pitch: "Sell online: catalogue, cart, orders, delivery & payments — all in one place.",
      },
      vitrine: {
        label: "Showcase website",
        pitch: "Present your company, services & work, and turn visitors into clients.",
      },
      software: {
        label: "Software",
        pitch: "Management tools for your business: bookings, stock, billing, staff.",
      },
      platform: {
        label: "Custom platform",
        pitch: "Marketplaces, SaaS, client portals — built around your idea.",
      },
    },
    videoSoon: "Presentation video coming soon",
    showcaseEmpty:
      "Client projects in this field are private — I'll walk you through them during our call.",
    visit: (name) => `Visit ${name} (opens in a new tab)`,
    fields: {
      name: "Full name",
      namePlaceholder: "Your name",
      phone: "Phone number (WhatsApp)",
      phoneHint: "The number connected to your WhatsApp.",
      budget: "Estimated budget for this project",
      currency: "Currency",
      currencies: { dzd: "DA", eur: "€", usd: "$" },
      note: "Notes",
      notePlaceholder: "Your goals, features you need, websites you like, deadline…",
      optional: "optional",
      meeting: "Book a Google Meet call",
      meetingHint: "Pick a day (from tomorrow) and a time that suits you.",
      day: "Day",
      time: "Time",
      timeZoneNote: (zone) => `Times are shown in your time zone (${zone}).`,
      algiersTime: (time) => `${time} Algiers`,
    },
    errors: {
      name: "Please enter your name.",
      phone: "Enter a valid WhatsApp number, e.g. +213 6 00 00 00 00.",
      budget: "Please choose a budget range.",
      slot: "Please pick a day and a time for the call.",
      note: "Your note is too long.",
      server: "Something went wrong on my side. Please try again, or message me on WhatsApp.",
      network: "Connection problem. Check your internet and try again.",
      captcha: "Quick security check didn't pass. Please wait a second and send again.",
    },
    submit: "Send my request",
    sending: "Sending",
    successTitle: "Request received",
    successBody: (name, slot) =>
      `Thank you ${name}. I'll confirm our Google Meet for ${slot} on WhatsApp very soon.`,
    whatsappCta: "Prefer WhatsApp? Message me directly",
    whatsappMessage: (offer) =>
      `Hello Alaa, I'd like to talk about a project: ${offer.toLowerCase()}.`,
    budgetLess: (amount) => `Less than ${amount}`,
    budgetMore: (amount) => `More than ${amount}`,
  },

  fr: {
    documentTitle: "Construisons votre site — Alaa Younsi",
    back: "Accueil",
    languageLegend: "Langue",
    title: "Construisons votre site web unique",
    intro:
      "Bonjour, je suis Alaa, développeur certifié avec plus de 5 ans d'expérience. Je conçois toutes sortes de sites web, plateformes et logiciels sur mesure. Parlez-moi de votre projet !",
    steps: {
      offer: "Que construisons-nous ?",
      video: "Présentation",
      showcase: "Sites réalisés dans ce domaine",
      details: "Votre projet",
    },
    offers: {
      ecommerce: {
        label: "Plateforme e-commerce",
        pitch:
          "Vendez en ligne : catalogue, panier, commandes, livraison et paiement — tout au même endroit.",
      },
      vitrine: {
        label: "Site vitrine",
        pitch:
          "Présentez votre entreprise, vos services et vos réalisations, et transformez vos visiteurs en clients.",
      },
      software: {
        label: "Logiciel",
        pitch:
          "Des outils de gestion pour votre activité : réservations, stock, facturation, équipe.",
      },
      platform: {
        label: "Plateforme personnalisée",
        pitch: "Marketplaces, SaaS, espaces clients — construits autour de votre idée.",
      },
    },
    videoSoon: "Vidéo de présentation bientôt disponible",
    showcaseEmpty:
      "Les projets clients dans ce domaine sont privés — je vous les présenterai pendant notre appel.",
    visit: (name) => `Visiter ${name} (nouvel onglet)`,
    fields: {
      name: "Nom complet",
      namePlaceholder: "Votre nom",
      phone: "Numéro de téléphone (WhatsApp)",
      phoneHint: "Le numéro relié à votre WhatsApp.",
      budget: "Budget estimé pour ce projet",
      currency: "Devise",
      currencies: { dzd: "DA", eur: "€", usd: "$" },
      note: "Notes",
      notePlaceholder:
        "Vos objectifs, les fonctionnalités voulues, des sites que vous aimez, délai…",
      optional: "facultatif",
      meeting: "Réservez un appel Google Meet",
      meetingHint: "Choisissez un jour (à partir de demain) et une heure qui vous conviennent.",
      day: "Jour",
      time: "Heure",
      timeZoneNote: (zone) => `Les heures sont affichées dans votre fuseau horaire (${zone}).`,
      algiersTime: (time) => `${time} à Alger`,
    },
    errors: {
      name: "Veuillez indiquer votre nom.",
      phone: "Entrez un numéro WhatsApp valide, ex. +213 6 00 00 00 00.",
      budget: "Veuillez choisir une fourchette de budget.",
      slot: "Veuillez choisir un jour et une heure pour l'appel.",
      note: "Votre note est trop longue.",
      server:
        "Un problème est survenu de mon côté. Réessayez, ou écrivez-moi directement sur WhatsApp.",
      network: "Problème de connexion. Vérifiez votre internet et réessayez.",
      captcha: "La vérification de sécurité n'a pas abouti. Patientez une seconde et renvoyez.",
    },
    submit: "Envoyer ma demande",
    sending: "Envoi",
    successTitle: "Demande reçue",
    successBody: (name, slot) =>
      `Merci ${name}. Je vous confirme très vite notre appel Google Meet du ${slot} sur WhatsApp.`,
    whatsappCta: "Vous préférez WhatsApp ? Écrivez-moi directement",
    whatsappMessage: (offer) =>
      `Bonjour Alaa, j'aimerais parler d'un projet : ${offer.toLowerCase()}.`,
    budgetLess: (amount) => `Moins de ${amount}`,
    budgetMore: (amount) => `Plus de ${amount}`,
  },

  ar: {
    documentTitle: "لنبنِ موقعك — علاء يونسي",
    back: "الرئيسية",
    languageLegend: "اللغة",
    title: "لنبنِ موقعك الإلكتروني الفريد",
    intro:
      "مرحبًا، أنا علاء، مطوّر معتمد بخبرة تفوق 5 سنوات. أصمّم وأطوّر جميع أنواع المواقع والمنصّات والبرمجيات حسب الطلب. حدّثني أكثر عن مشروعك!",
    steps: {
      offer: "ماذا سنبني؟",
      video: "العرض",
      showcase: "مواقع أنجزتها في هذا المجال",
      details: "مشروعك",
    },
    offers: {
      ecommerce: {
        label: "متجر إلكتروني",
        pitch: "بِع عبر الإنترنت: كتالوج، سلّة، طلبات، توصيل ودفع — كل شيء في مكان واحد.",
      },
      vitrine: {
        label: "موقع تعريفي",
        pitch: "قدّم شركتك وخدماتك وأعمالك، وحوّل الزوّار إلى عملاء.",
      },
      software: {
        label: "برمجيات",
        pitch: "أدوات تسيير لنشاطك: الحجوزات، المخزون، الفوترة، والموظفين.",
      },
      platform: {
        label: "منصّة مخصّصة",
        pitch: "أسواق إلكترونية، منصّات SaaS، فضاءات للعملاء — مبنيّة حول فكرتك.",
      },
    },
    videoSoon: "فيديو العرض قريبًا",
    showcaseEmpty: "مشاريع العملاء في هذا المجال خاصّة — سأعرضها عليك خلال مكالمتنا.",
    visit: (name) => `زيارة ${name} (في علامة تبويب جديدة)`,
    fields: {
      name: "الاسم الكامل",
      namePlaceholder: "اسمك",
      phone: "رقم الهاتف (واتساب)",
      phoneHint: "الرقم المرتبط بحسابك على واتساب.",
      budget: "الميزانية التقديرية لهذا المشروع",
      currency: "العملة",
      currencies: { dzd: "دج", eur: "€", usd: "$" },
      note: "ملاحظات",
      notePlaceholder: "أهدافك، الميزات التي تحتاجها، مواقع تعجبك، الآجال…",
      optional: "اختياري",
      meeting: "احجز مكالمة Google Meet",
      meetingHint: "اختر يومًا (ابتداءً من الغد) وساعة تناسبك.",
      day: "اليوم",
      time: "الساعة",
      timeZoneNote: (zone) => `الأوقات معروضة حسب منطقتك الزمنية (${zone}).`,
      algiersTime: (time) => `${time} بتوقيت الجزائر`,
    },
    errors: {
      name: "يرجى إدخال اسمك.",
      phone: "أدخل رقم واتساب صالحًا، مثال: \u2066+213 6 00 00 00 00\u2069.",
      budget: "يرجى اختيار نطاق الميزانية.",
      slot: "يرجى اختيار يوم وساعة للمكالمة.",
      note: "ملاحظتك طويلة جدًا.",
      server: "حدث خطأ من جهتي. حاول مرة أخرى، أو راسلني مباشرة على واتساب.",
      network: "مشكلة في الاتصال. تحقّق من الإنترنت وحاول مجددًا.",
      captcha: "لم ينجح التحقق الأمني. انتظر لحظة وأعد الإرسال.",
    },
    submit: "أرسل طلبي",
    sending: "جارٍ الإرسال",
    successTitle: "تم استلام طلبك",
    successBody: (name, slot) =>
      `شكرًا ${name}. سأؤكّد لك موعد مكالمتنا على Google Meet يوم ${slot} عبر واتساب قريبًا.`,
    whatsappCta: "تفضّل واتساب؟ راسلني مباشرة",
    whatsappMessage: (offer) => `مرحبًا علاء، أودّ التحدث عن مشروع: ${offer}.`,
    budgetLess: (amount) => `أقل من ${amount}`,
    budgetMore: (amount) => `أكثر من ${amount}`,
  },
};

/** "100 000 DA", "2 000 €", "$750" — formatted for the visitor's language. */
export function formatAmount(lang: Lang, currency: Currency, value: number): string {
  const number = new Intl.NumberFormat(LANG_META[lang].locale, {
    maximumFractionDigits: 0,
  }).format(value);
  if (currency === "usd") return `$${number}`;
  if (currency === "eur") return `${number} €`;
  return `${number} ${COPY[lang].fields.currencies.dzd}`;
}

export function budgetLabel(lang: Lang, currency: Currency, tier: number): string {
  const bounds = BUDGET_BOUNDS[currency][tier];
  if (!bounds) return "";
  const [from, to] = bounds;
  const copy = COPY[lang];
  if (from === null && to !== null) return copy.budgetLess(formatAmount(lang, currency, to));
  if (to === null && from !== null) return copy.budgetMore(formatAmount(lang, currency, from));
  if (from !== null && to !== null) {
    return `${formatAmount(lang, currency, from)} – ${formatAmount(lang, currency, to)}`;
  }
  return "";
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(text)}`;
}

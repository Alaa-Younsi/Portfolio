import type { Lang, OfferId } from "@/data/brief";

/**
 * What each offer includes, shown under the intro on /start and switched by
 * the offer picked at the top of the page. Tool names are the same in every
 * language, so the stack lives once here; the prose is translated below.
 */

export const SERVICE_STACK: Record<OfferId, readonly string[]> = {
  ecommerce: [
    "React",
    "TypeScript",
    "Vite",
    "Tailwind CSS",
    "Supabase",
    "PostgreSQL",
    "Vercel",
    "Meta Pixel",
  ],
  vitrine: ["React", "TypeScript", "Vite", "Tailwind CSS", "GSAP", "Three.js", "Vercel"],
  software: [
    "React",
    "TypeScript",
    "Vite",
    "Tailwind CSS",
    "Supabase",
    "PostgreSQL",
    "PWA",
    "Vercel",
  ],
  platform: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Supabase",
    "PostgreSQL",
    "Resend",
    "Vercel",
  ],
};

export type ServiceGroup = "features" | "security" | "seo" | "performance";
export const SERVICE_GROUPS: readonly ServiceGroup[] = [
  "features",
  "security",
  "seo",
  "performance",
];

export type ServiceDetail = {
  /** One or two sentences: what the client gets. */
  summary: string;
} & Record<ServiceGroup, readonly string[]>;

export type ServiceCopy = {
  heading: (offer: string) => string;
  labels: Record<ServiceGroup | "stack", string>;
  offers: Record<OfferId, ServiceDetail>;
};

export const SERVICE_COPY: Record<Lang, ServiceCopy> = {
  en: {
    heading: (offer) => `What your ${offer.toLowerCase()} includes`,
    labels: {
      features: "Features",
      stack: "Stack",
      security: "Security",
      seo: "SEO",
      performance: "Performance",
    },
    offers: {
      ecommerce: {
        summary:
          "A complete online store designed around your brand, with an admin dashboard where you manage products, orders and deliveries yourself, no developer needed.",
        features: [
          "Catalogue with categories, variants (size, colour…) and stock",
          "Cart and fast checkout, cash on delivery or online payment",
          "Delivery prices per region (all 58 wilayas)",
          "Admin dashboard: orders, products, promotions, statistics",
          "Arabic, French and English, right-to-left ready",
          "Meta Pixel and conversion tracking for your ads",
        ],
        security: [
          "Prices and totals always calculated on the server, never trusted from the browser",
          "Database access rules per user and per role",
          "Anti-spam and anti-bot protection on orders",
          "HTTPS everywhere and hardened security headers",
          "Automatic backups of your data",
        ],
        seo: [
          "Each product has its own page, title and description for Google",
          "Product rich results (price, availability) with structured data",
          "Automatic sitemap and clean, readable URLs",
          "Optimised previews when shared on Facebook, Instagram and WhatsApp",
        ],
        performance: [
          "Images compressed to modern formats (WebP / AVIF) and resized per screen",
          "Pages load in about a second, even on 4G",
          "Served from a global CDN, close to your customers",
          "Built mobile first: most of your buyers shop on their phone",
        ],
      },
      vitrine: {
        summary:
          "A unique website that presents your company, services and work, designed to make a strong first impression and turn visitors into calls and messages.",
        features: [
          "Custom design, no templates, matching your brand",
          "Smooth animations and interactive sections",
          "Services, portfolio / gallery, testimonials and FAQ",
          "Contact form, WhatsApp button and Google Maps",
          "Multilingual: Arabic, French and English",
          "Leads sent straight to your email",
        ],
        security: [
          "HTTPS and hardened security headers",
          "Spam-protected contact forms",
          "No exposed admin panel or plugins to hack",
          "Your domain's email authenticated (SPF, DKIM, DMARC)",
        ],
        seo: [
          "Clean, semantic HTML that Google reads easily",
          "Titles, descriptions and keywords for every page",
          "Google Business and Search Console setup",
          "Structured data for your business (address, hours, services)",
          "Sitemap and language versions for each market",
        ],
        performance: [
          "Lightweight code with no heavy page builder",
          "Animations that stay smooth on phones",
          "Lazy-loaded images and videos",
          "Global CDN hosting with near-100% uptime",
        ],
      },
      software: {
        summary:
          "Software built around the way your business works: bookings, stock, billing and staff in one place, accessible from your computer, tablet or phone.",
        features: [
          "Dashboards with your key numbers in real time",
          "Bookings, stock, invoices and clients management",
          "Staff accounts with permissions per section",
          "Printable invoices, receipts and PDF exports",
          "Works on computer, tablet and phone, installable as an app",
          "Notifications by email or WhatsApp",
        ],
        security: [
          "Secure login and role-based access for each employee",
          "Permissions enforced in the database, not only in the interface",
          "Activity history: who changed what, and when",
          "Daily automatic backups",
          "Encrypted connections (HTTPS) and protected passwords",
        ],
        seo: [
          "Private by default: your internal tool stays out of Google",
          "A public page optimised for search if you want clients to find you",
          "Online booking pages that can rank and bring new customers",
        ],
        performance: [
          "Instant screens and search, even with thousands of records",
          "Fast database with indexes designed for your data",
          "Stays usable on a weak connection",
          "Grows with your business without slowing down",
        ],
      },
      platform: {
        summary:
          "A custom platform built around your idea: marketplace, SaaS, client portal or booking platform, from the first version to launch and growth.",
        features: [
          "User accounts, profiles and personal spaces",
          "Subscriptions, payments or commissions, depending on your model",
          "Admin back-office to manage users and content",
          "Messaging, notifications and automatic emails",
          "Search, filters and maps",
          "Built to add features step by step",
        ],
        security: [
          "Secure authentication (email, Google, magic links)",
          "Each user only sees their own data, enforced in the database",
          "Every input validated on the server",
          "Rate limiting and anti-bot protection",
          "Payments never touch the server: handled by certified providers",
        ],
        seo: [
          "Pages rendered on the server, so Google indexes every listing",
          "Search-friendly URLs, titles and descriptions generated automatically",
          "Structured data and dynamic sitemaps",
          "Fast page experience, which Google rewards",
        ],
        performance: [
          "Server rendering and caching for instant first loads",
          "Scalable database and hosting as your users grow",
          "Optimised images and code split per page",
          "Monitoring to catch problems before your users do",
        ],
      },
    },
  },

  fr: {
    heading: (offer) => `Ce que comprend votre ${offer.toLowerCase()}`,
    labels: {
      features: "Fonctionnalités",
      stack: "Technologies",
      security: "Sécurité",
      seo: "SEO",
      performance: "Performance",
    },
    offers: {
      ecommerce: {
        summary:
          "Une boutique en ligne complète, conçue autour de votre marque, avec un tableau de bord où vous gérez vous-même produits, commandes et livraisons, sans développeur.",
        features: [
          "Catalogue avec catégories, variantes (taille, couleur…) et stock",
          "Panier et commande rapide, paiement à la livraison ou en ligne",
          "Prix de livraison par région (les 58 wilayas)",
          "Tableau de bord : commandes, produits, promotions, statistiques",
          "Arabe, français et anglais, compatible droite-à-gauche",
          "Meta Pixel et suivi des conversions pour vos publicités",
        ],
        security: [
          "Prix et totaux toujours calculés sur le serveur, jamais par le navigateur",
          "Règles d'accès à la base de données par utilisateur et par rôle",
          "Protection anti-spam et anti-robots sur les commandes",
          "HTTPS partout et en-têtes de sécurité renforcés",
          "Sauvegardes automatiques de vos données",
        ],
        seo: [
          "Chaque produit a sa propre page, son titre et sa description pour Google",
          "Résultats enrichis (prix, disponibilité) grâce aux données structurées",
          "Sitemap automatique et URL propres et lisibles",
          "Aperçus optimisés lors du partage sur Facebook, Instagram et WhatsApp",
        ],
        performance: [
          "Images compressées aux formats modernes (WebP / AVIF) et adaptées à chaque écran",
          "Pages chargées en une seconde environ, même en 4G",
          "Hébergé sur un CDN mondial, au plus près de vos clients",
          "Pensé d'abord pour le mobile : la plupart de vos clients achètent sur téléphone",
        ],
      },
      vitrine: {
        summary:
          "Un site unique qui présente votre entreprise, vos services et vos réalisations, conçu pour faire forte impression et transformer les visiteurs en appels et messages.",
        features: [
          "Design sur mesure, sans template, fidèle à votre marque",
          "Animations fluides et sections interactives",
          "Services, portfolio / galerie, témoignages et FAQ",
          "Formulaire de contact, bouton WhatsApp et Google Maps",
          "Multilingue : arabe, français et anglais",
          "Demandes envoyées directement dans votre e-mail",
        ],
        security: [
          "HTTPS et en-têtes de sécurité renforcés",
          "Formulaires protégés contre le spam",
          "Aucun panneau d'administration ni plugin exposé aux pirates",
          "E-mails de votre domaine authentifiés (SPF, DKIM, DMARC)",
        ],
        seo: [
          "HTML propre et sémantique, facile à lire pour Google",
          "Titres, descriptions et mots-clés pour chaque page",
          "Configuration de Google Business et Search Console",
          "Données structurées pour votre entreprise (adresse, horaires, services)",
          "Sitemap et versions linguistiques pour chaque marché",
        ],
        performance: [
          "Code léger, sans constructeur de pages lourd",
          "Animations qui restent fluides sur téléphone",
          "Images et vidéos chargées à la demande",
          "Hébergement CDN mondial, disponible quasiment 100 % du temps",
        ],
      },
      software: {
        summary:
          "Un logiciel construit selon le fonctionnement de votre entreprise : réservations, stock, facturation et personnel au même endroit, accessible depuis ordinateur, tablette ou téléphone.",
        features: [
          "Tableaux de bord avec vos chiffres clés en temps réel",
          "Gestion des réservations, du stock, des factures et des clients",
          "Comptes employés avec permissions par section",
          "Factures, reçus imprimables et exports PDF",
          "Fonctionne sur ordinateur, tablette et téléphone, installable comme une application",
          "Notifications par e-mail ou WhatsApp",
        ],
        security: [
          "Connexion sécurisée et accès par rôle pour chaque employé",
          "Permissions appliquées dans la base de données, pas seulement dans l'interface",
          "Historique d'activité : qui a modifié quoi, et quand",
          "Sauvegardes automatiques quotidiennes",
          "Connexions chiffrées (HTTPS) et mots de passe protégés",
        ],
        seo: [
          "Privé par défaut : votre outil interne reste invisible sur Google",
          "Une page publique optimisée si vous voulez que vos clients vous trouvent",
          "Pages de réservation en ligne qui peuvent se positionner et attirer de nouveaux clients",
        ],
        performance: [
          "Écrans et recherche instantanés, même avec des milliers d'entrées",
          "Base de données rapide, avec des index pensés pour vos données",
          "Reste utilisable avec une connexion faible",
          "Évolue avec votre activité sans ralentir",
        ],
      },
      platform: {
        summary:
          "Une plateforme sur mesure construite autour de votre idée : marketplace, SaaS, espace client ou plateforme de réservation, de la première version au lancement et à la croissance.",
        features: [
          "Comptes utilisateurs, profils et espaces personnels",
          "Abonnements, paiements ou commissions selon votre modèle",
          "Back-office pour gérer les utilisateurs et le contenu",
          "Messagerie, notifications et e-mails automatiques",
          "Recherche, filtres et cartes",
          "Conçue pour ajouter des fonctionnalités étape par étape",
        ],
        security: [
          "Authentification sécurisée (e-mail, Google, liens magiques)",
          "Chaque utilisateur ne voit que ses propres données, garanti par la base de données",
          "Chaque saisie validée sur le serveur",
          "Limitation du débit et protection anti-robots",
          "Les paiements ne passent jamais par le serveur : gérés par des prestataires certifiés",
        ],
        seo: [
          "Pages rendues côté serveur : Google indexe chaque annonce",
          "URL, titres et descriptions optimisés générés automatiquement",
          "Données structurées et sitemaps dynamiques",
          "Expérience de page rapide, que Google récompense",
        ],
        performance: [
          "Rendu serveur et mise en cache pour un premier affichage instantané",
          "Base de données et hébergement qui suivent la croissance de vos utilisateurs",
          "Images optimisées et code découpé par page",
          "Surveillance pour détecter les problèmes avant vos utilisateurs",
        ],
      },
    },
  },

  ar: {
    heading: (offer) => `ما يتضمّنه مشروعك: ${offer}`,
    labels: {
      features: "المميّزات",
      stack: "التقنيات",
      security: "الأمان",
      seo: "تحسين محركات البحث (SEO)",
      performance: "الأداء",
    },
    offers: {
      ecommerce: {
        summary:
          "متجر إلكتروني متكامل مصمّم حول علامتك التجارية، مع لوحة تحكّم تدير منها المنتجات والطلبات والتوصيل بنفسك، دون الحاجة إلى مطوّر.",
        features: [
          "كتالوج بالأصناف والخيارات (المقاس، اللون…) والمخزون",
          "سلّة وطلب سريع، الدفع عند الاستلام أو عبر الإنترنت",
          "أسعار التوصيل حسب الولاية (58 ولاية)",
          "لوحة تحكّم: الطلبات، المنتجات، العروض، الإحصائيات",
          "العربية والفرنسية والإنجليزية، مع دعم الكتابة من اليمين إلى اليسار",
          "Meta Pixel وتتبّع التحويلات لإعلاناتك",
        ],
        security: [
          "الأسعار والمجاميع تُحسب دائمًا على الخادم، ولا يُعتمد على المتصفّح أبدًا",
          "قواعد وصول لقاعدة البيانات حسب كل مستخدم وكل دور",
          "حماية من الرسائل المزعجة والروبوتات في الطلبات",
          "HTTPS في كل مكان وترويسات أمان مشدّدة",
          "نسخ احتياطي تلقائي لبياناتك",
        ],
        seo: [
          "لكل منتج صفحته وعنوانه ووصفه الخاص لـ Google",
          "نتائج بحث غنية (السعر، التوفّر) بفضل البيانات المنظّمة",
          "خريطة موقع تلقائية وروابط واضحة ومقروءة",
          "معاينات محسّنة عند المشاركة على فيسبوك وإنستغرام وواتساب",
        ],
        performance: [
          "صور مضغوطة بصيغ حديثة (WebP / AVIF) ومُكيّفة لكل شاشة",
          "تُحمَّل الصفحات في حوالي ثانية، حتى على شبكة 4G",
          "استضافة على شبكة CDN عالمية، قريبة من زبائنك",
          "مصمّم للهاتف أوّلًا: معظم زبائنك يشترون من هواتفهم",
        ],
      },
      vitrine: {
        summary:
          "موقع فريد يعرّف بشركتك وخدماتك وأعمالك، مصمّم ليترك انطباعًا قويًّا ويحوّل الزوّار إلى مكالمات ورسائل.",
        features: [
          "تصميم حسب الطلب، دون قوالب جاهزة، يعكس هويّة علامتك",
          "حركات سلسة وأقسام تفاعلية",
          "الخدمات، معرض الأعمال، آراء العملاء والأسئلة الشائعة",
          "نموذج تواصل، زر واتساب وخرائط Google",
          "متعدّد اللغات: العربية والفرنسية والإنجليزية",
          "الطلبات تصلك مباشرة إلى بريدك الإلكتروني",
        ],
        security: [
          "HTTPS وترويسات أمان مشدّدة",
          "نماذج تواصل محميّة من الرسائل المزعجة",
          "لا لوحة إدارة ولا إضافات مكشوفة للاختراق",
          "بريد نطاقك موثّق (SPF، DKIM، DMARC)",
        ],
        seo: [
          "كود HTML نظيف ودلالي يسهل على Google قراءته",
          "عناوين وأوصاف وكلمات مفتاحية لكل صفحة",
          "إعداد Google Business و Search Console",
          "بيانات منظّمة لنشاطك (العنوان، أوقات العمل، الخدمات)",
          "خريطة موقع ونسخة لكل لغة وسوق",
        ],
        performance: [
          "كود خفيف دون منشئ صفحات ثقيل",
          "حركات تبقى سلسة على الهاتف",
          "تحميل الصور والفيديوهات عند الحاجة فقط",
          "استضافة CDN عالمية، متاحة تقريبًا 100٪ من الوقت",
        ],
      },
      software: {
        summary:
          "برنامج مبني حسب طريقة عمل نشاطك: الحجوزات والمخزون والفوترة والموظفون في مكان واحد، من الحاسوب أو اللوحة أو الهاتف.",
        features: [
          "لوحات تحكّم بأهمّ أرقامك في الوقت الفعلي",
          "تسيير الحجوزات والمخزون والفواتير والزبائن",
          "حسابات للموظفين مع صلاحيات لكل قسم",
          "فواتير ووصولات قابلة للطباعة وتصدير PDF",
          "يعمل على الحاسوب واللوحة والهاتف، ويُثبَّت كتطبيق",
          "إشعارات عبر البريد الإلكتروني أو واتساب",
        ],
        security: [
          "تسجيل دخول آمن وصلاحيات حسب دور كل موظف",
          "الصلاحيات مطبّقة في قاعدة البيانات، وليس في الواجهة فقط",
          "سجلّ النشاط: من غيّر ماذا ومتى",
          "نسخ احتياطي تلقائي يومي",
          "اتصالات مشفّرة (HTTPS) وكلمات مرور محميّة",
        ],
        seo: [
          "خاصّ افتراضيًّا: أداتك الداخلية لا تظهر في Google",
          "صفحة عامّة محسّنة للبحث إن أردت أن يجدك الزبائن",
          "صفحات حجز عبر الإنترنت يمكن أن تتصدّر النتائج وتجلب زبائن جددًا",
        ],
        performance: [
          "شاشات وبحث فوري، حتى مع آلاف السجلات",
          "قاعدة بيانات سريعة بفهارس مصمّمة لبياناتك",
          "يبقى قابلًا للاستعمال مع اتصال ضعيف",
          "يكبر مع نشاطك دون أن يبطؤ",
        ],
      },
      platform: {
        summary:
          "منصّة مخصّصة مبنيّة حول فكرتك: سوق إلكتروني، SaaS، فضاء للعملاء أو منصّة حجز، من النسخة الأولى إلى الإطلاق والنموّ.",
        features: [
          "حسابات المستخدمين، الملفّات الشخصية والفضاءات الخاصّة",
          "اشتراكات أو مدفوعات أو عمولات حسب نموذجك",
          "لوحة إدارة لتسيير المستخدمين والمحتوى",
          "مراسلة وإشعارات ورسائل بريد تلقائية",
          "بحث وفلاتر وخرائط",
          "مبنيّة لإضافة المميّزات خطوة بخطوة",
        ],
        security: [
          "تسجيل دخول آمن (البريد، Google، روابط سحرية)",
          "كل مستخدم يرى بياناته فقط، بضمان من قاعدة البيانات",
          "التحقّق من كل إدخال على الخادم",
          "تحديد معدّل الطلبات وحماية من الروبوتات",
          "المدفوعات لا تمرّ عبر الخادم: يتولّاها مزوّدون معتمدون",
        ],
        seo: [
          "صفحات تُعرض من الخادم، فيفهرس Google كل إعلان",
          "روابط وعناوين وأوصاف محسّنة تُنشأ تلقائيًّا",
          "بيانات منظّمة وخرائط موقع ديناميكية",
          "تجربة صفحة سريعة يكافئها Google",
        ],
        performance: [
          "عرض من الخادم وتخزين مؤقت لتحميل أوّل فوري",
          "قاعدة بيانات واستضافة تواكب نموّ مستخدميك",
          "صور محسّنة وكود مقسّم حسب الصفحة",
          "مراقبة لاكتشاف المشاكل قبل أن يلاحظها مستخدموك",
        ],
      },
    },
  },
};

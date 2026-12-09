import type { Lang } from "@/data/brief";

/**
 * The /legal page and the cookie banner on /start, in three languages.
 *
 * Only what is true of this site today: if a provider is added (a CAPTCHA,
 * analytics…) or removed, update the privacy and cookie sections with it.
 * No registration numbers are published on purpose.
 */

export const LEGAL_UPDATED = "2026-12-09";

export const LEGAL_SECTION_IDS = ["notice", "terms", "privacy", "cookies"] as const;
export type LegalSectionId = (typeof LEGAL_SECTION_IDS)[number];

export type LegalBlock = {
  heading?: string;
  paragraphs?: readonly string[];
  items?: readonly string[];
};

export type LegalSection = { title: string; blocks: readonly LegalBlock[] };

export type CookieRow = { name: string; provider: string; purpose: string; duration: string };

export type LegalCopy = {
  documentTitle: string;
  title: string;
  updated: (date: string) => string;
  backToBooking: string;
  contents: string;
  sections: Record<LegalSectionId, LegalSection>;
  cookieTable: {
    caption: string;
    headers: { name: string; provider: string; purpose: string; duration: string };
    rows: readonly CookieRow[];
  };
  changeChoice: string;
  banner: {
    label: string;
    text: string;
    accept: string;
    decline: string;
    more: string;
  };
  footer: { notice: string; terms: string; privacy: string; cookies: string; settings: string };
};

const WHATSAPP = "+213 696 28 15 00";
const VERCEL = "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA — vercel.com";

export const LEGAL_COPY: Record<Lang, LegalCopy> = {
  en: {
    documentTitle: "Legal notice, terms, privacy & cookies — Alaa Younsi",
    title: "Legal information",
    updated: (date) => `Last updated: ${date}`,
    backToBooking: "Back to booking",
    contents: "Contents",
    sections: {
      notice: {
        title: "Legal notice",
        blocks: [
          {
            heading: "Publisher",
            paragraphs: [
              "This website (ashv3il.me) is published by Alaa Younsi, web developer, working as a registered auto-entrepreneur in Algeria under Law No. 22-23 of 18 December 2022 on the status of the auto-entrepreneur, and holder of the national auto-entrepreneur card issued by the Agence Nationale de l'Auto-Entrepreneur (ANAE).",
              "The activity is carried out 100% legally, declared and taxed under the auto-entrepreneur regime in force in Algeria.",
            ],
          },
          {
            heading: "Contact",
            paragraphs: [`WhatsApp: ${WHATSAPP}, or the project form on the booking page.`],
          },
          { heading: "Hosting", paragraphs: [VERCEL] },
          {
            heading: "Intellectual property",
            paragraphs: [
              "The design, code, texts, videos and images of this website belong to Alaa Younsi, unless stated otherwise. Copying or reusing them without written permission is not allowed.",
              "Client websites, names and logos are shown as references of work carried out; they remain the property of their respective owners.",
            ],
          },
          {
            heading: "Liability",
            paragraphs: [
              "The information on this website is provided for general information and may change at any time. Links to external websites are offered for convenience; their content is the responsibility of their publishers.",
            ],
          },
          {
            heading: "Applicable law",
            paragraphs: [
              "This website and these terms are governed by Algerian law. Any dispute that cannot be settled amicably falls under the jurisdiction of the competent Algerian courts.",
            ],
          },
        ],
      },
      terms: {
        title: "Terms of service",
        blocks: [
          {
            heading: "Project requests and calls",
            paragraphs: [
              "Sending the project form and booking a Google Meet call are free and without commitment. A request is not an order and does not create a contract.",
            ],
          },
          {
            heading: "Quotes and contracts",
            paragraphs: [
              "Every project starts with a written quote describing the work, the price, the currency, the schedule and the payment terms. Work begins only once the quote is accepted and, where agreed, the deposit is paid.",
            ],
          },
          {
            heading: "Ownership of the delivered work",
            paragraphs: [
              "Once the project is paid in full, the client owns the website or software delivered for them, including its content and design. Open-source libraries used inside it stay under their own licences. Alaa Younsi may show the finished work as a reference, unless the client asks otherwise.",
            ],
          },
          {
            heading: "Client content",
            paragraphs: [
              "The client guarantees that the texts, images, logos and data they supply can be used legally, and remains responsible for them.",
            ],
          },
        ],
      },
      privacy: {
        title: "Privacy policy",
        blocks: [
          {
            heading: "Who is responsible",
            paragraphs: [
              "Alaa Younsi, publisher of this website, is responsible for the personal data described below, in line with Algerian Law No. 18-07 of 10 June 2018 on the protection of natural persons in the processing of personal data and, for visitors in the European Union, the GDPR.",
            ],
          },
          {
            heading: "What is collected",
            items: [
              "Through the project form: your name, WhatsApp number, estimated budget and currency, notes, the type of project, the chosen call slot, your language and time zone.",
              "Technical data needed to run and protect the site: IP address and browser type, used to block abuse and kept only briefly.",
              "On the booking page, if allowed (see Cookies): advertising measurement data from the Meta pixel.",
            ],
          },
          {
            heading: "Why",
            items: [
              "To answer your request, organise the call and prepare a quote (steps you ask for before a possible contract).",
              "To measure which ads bring requests, with your consent where the law requires it.",
              "To keep the website secure.",
            ],
          },
          {
            heading: "Who receives it",
            paragraphs: [
              "Your data is never sold. It is shared only with the services that make the website work:",
            ],
            items: [
              "Vercel (United States): hosting of the website and of the form.",
              "Resend (United States): delivery of your request by email to Alaa Younsi.",
              "Meta Platforms: advertising measurement. When you send the form, your phone number and name are sent to Meta only in hashed (irreversibly scrambled) form, to recognise that an ad led to a request.",
              "Google: the Google Meet video call, if one is scheduled.",
            ],
          },
          {
            heading: "Transfers outside your country",
            paragraphs: [
              "These providers may process data outside Algeria or the European Union, under their own data protection commitments.",
            ],
          },
          {
            heading: "How long",
            paragraphs: [
              "Requests are kept for as long as needed to follow up on them, and at most 3 years after the last contact if no project follows, unless the law requires keeping them longer (for example invoices).",
            ],
          },
          {
            heading: "Your rights",
            paragraphs: [
              `You can ask to access, correct or delete your data, object to its use, or withdraw your consent at any time, by writing on WhatsApp (${WHATSAPP}). You may also contact the Algerian data protection authority (ANPDP) or, in the European Union, your national authority (for example the CNIL in France).`,
            ],
          },
          {
            heading: "No sale of data, and Global Privacy Control",
            paragraphs: [
              "Your personal data is never sold. Sharing with Meta for advertising measurement only happens with your consent where the law requires it, and never if your browser sends the Global Privacy Control signal, which is treated as a refusal.",
            ],
          },
          {
            heading: "Security",
            paragraphs: [
              "The website is served only over HTTPS, the form is checked on the server, and access to requests is limited to Alaa Younsi.",
            ],
          },
        ],
      },
      cookies: {
        title: "Cookies",
        blocks: [
          {
            paragraphs: [
              "The website itself only remembers your language and your cookie choice. On the booking page, the Meta pixel can add advertising cookies.",
              "Visitors outside Algeria are asked first: Meta's cookies are only set if you click Accept, and refusing changes nothing else on the page. In Algeria, the Meta pixel is active on the booking page; you can block it with your browser's settings or an ad blocker. Wherever you are, if your browser sends the Global Privacy Control signal, the Meta pixel is never loaded.",
              "Meta may also use cookies on its own domains, as described in Meta's privacy policy.",
            ],
          },
        ],
      },
    },
    cookieTable: {
      caption: "What is stored on your device",
      headers: { name: "Name", provider: "Set by", purpose: "Purpose", duration: "Duration" },
      rows: [
        {
          name: "start-lang",
          provider: "This website",
          purpose: "Remembers your language (necessary)",
          duration: "Until you clear it",
        },
        {
          name: "ads-consent",
          provider: "This website",
          purpose: "Remembers your cookie choice (necessary)",
          duration: "6 months",
        },
        {
          name: "_fbp",
          provider: "Meta",
          purpose: "Advertising measurement",
          duration: "90 days",
        },
        {
          name: "_fbc",
          provider: "Meta",
          purpose: "Remembers the Meta ad you came from",
          duration: "90 days",
        },
      ],
    },
    changeChoice: "Change my cookie choice",
    banner: {
      label: "Cookies",
      text: "With your permission, this page uses Meta's advertising cookies to measure which ads bring project requests. Nothing else changes if you decline.",
      accept: "Accept",
      decline: "Decline",
      more: "Learn more",
    },
    footer: {
      notice: "Legal notice",
      terms: "Terms",
      privacy: "Privacy",
      cookies: "Cookies",
      settings: "Cookie settings",
    },
  },

  fr: {
    documentTitle: "Mentions légales, conditions, confidentialité et cookies — Alaa Younsi",
    title: "Informations légales",
    updated: (date) => `Dernière mise à jour : ${date}`,
    backToBooking: "Retour à la réservation",
    contents: "Sommaire",
    sections: {
      notice: {
        title: "Mentions légales",
        blocks: [
          {
            heading: "Éditeur",
            paragraphs: [
              "Ce site (ashv3il.me) est édité par Alaa Younsi, développeur web, exerçant en tant qu'auto-entrepreneur enregistré en Algérie conformément à la loi n° 22-23 du 18 décembre 2022 portant statut de l'auto-entrepreneur, titulaire de la carte nationale de l'auto-entrepreneur délivrée par l'Agence Nationale de l'Auto-Entrepreneur (ANAE).",
              "L'activité est exercée en toute légalité, déclarée et imposée selon le régime de l'auto-entrepreneur en vigueur en Algérie.",
            ],
          },
          {
            heading: "Contact",
            paragraphs: [
              `WhatsApp : ${WHATSAPP}, ou le formulaire de projet sur la page de réservation.`,
            ],
          },
          { heading: "Hébergement", paragraphs: [VERCEL] },
          {
            heading: "Propriété intellectuelle",
            paragraphs: [
              "Le design, le code, les textes, les vidéos et les images de ce site appartiennent à Alaa Younsi, sauf mention contraire. Toute copie ou réutilisation sans autorisation écrite est interdite.",
              "Les sites, noms et logos des clients sont présentés comme références de réalisations ; ils restent la propriété de leurs titulaires respectifs.",
            ],
          },
          {
            heading: "Responsabilité",
            paragraphs: [
              "Les informations de ce site sont fournies à titre indicatif et peuvent évoluer à tout moment. Les liens vers des sites externes sont proposés pour faciliter la navigation ; leur contenu relève de la responsabilité de leurs éditeurs.",
            ],
          },
          {
            heading: "Droit applicable",
            paragraphs: [
              "Ce site et les présentes conditions sont régis par le droit algérien. Tout litige ne pouvant être réglé à l'amiable relève de la compétence des juridictions algériennes compétentes.",
            ],
          },
        ],
      },
      terms: {
        title: "Conditions de service",
        blocks: [
          {
            heading: "Demandes de projet et appels",
            paragraphs: [
              "L'envoi du formulaire de projet et la réservation d'un appel Google Meet sont gratuits et sans engagement. Une demande n'est pas une commande et ne crée aucun contrat.",
            ],
          },
          {
            heading: "Devis et contrats",
            paragraphs: [
              "Chaque projet commence par un devis écrit précisant les travaux, le prix, la devise, le calendrier et les modalités de paiement. Les travaux ne débutent qu'après acceptation du devis et, le cas échéant, versement de l'acompte.",
            ],
          },
          {
            heading: "Propriété du travail livré",
            paragraphs: [
              "Une fois le projet entièrement payé, le client est propriétaire du site ou du logiciel réalisé pour lui, contenu et design compris. Les bibliothèques open source utilisées restent soumises à leurs propres licences. Alaa Younsi peut présenter le travail réalisé comme référence, sauf demande contraire du client.",
            ],
          },
          {
            heading: "Contenus du client",
            paragraphs: [
              "Le client garantit que les textes, images, logos et données qu'il fournit peuvent être utilisés légalement et en reste responsable.",
            ],
          },
        ],
      },
      privacy: {
        title: "Politique de confidentialité",
        blocks: [
          {
            heading: "Responsable du traitement",
            paragraphs: [
              "Alaa Younsi, éditeur de ce site, est responsable des données personnelles décrites ci-dessous, conformément à la loi algérienne n° 18-07 du 10 juin 2018 relative à la protection des personnes physiques dans le traitement des données à caractère personnel et, pour les visiteurs situés dans l'Union européenne, au RGPD.",
            ],
          },
          {
            heading: "Données collectées",
            items: [
              "Via le formulaire de projet : votre nom, numéro WhatsApp, budget estimé et devise, notes, type de projet, créneau d'appel choisi, langue et fuseau horaire.",
              "Données techniques nécessaires au fonctionnement et à la protection du site : adresse IP et type de navigateur, utilisés pour bloquer les abus et conservés brièvement.",
              "Sur la page de réservation, si vous l'autorisez (voir Cookies) : données de mesure publicitaire du pixel Meta.",
            ],
          },
          {
            heading: "Finalités",
            items: [
              "Répondre à votre demande, organiser l'appel et préparer un devis (démarches que vous demandez avant un éventuel contrat).",
              "Mesurer quelles publicités génèrent des demandes, avec votre consentement lorsque la loi l'exige.",
              "Assurer la sécurité du site.",
            ],
          },
          {
            heading: "Destinataires",
            paragraphs: [
              "Vos données ne sont jamais vendues. Elles sont partagées uniquement avec les services qui font fonctionner le site :",
            ],
            items: [
              "Vercel (États-Unis) : hébergement du site et du formulaire.",
              "Resend (États-Unis) : envoi de votre demande par e-mail à Alaa Younsi.",
              "Meta Platforms : mesure publicitaire. Lors de l'envoi du formulaire, votre numéro et votre nom sont transmis à Meta uniquement sous forme hachée (brouillée de façon irréversible), afin de savoir qu'une publicité a mené à une demande.",
              "Google : l'appel vidéo Google Meet, s'il est programmé.",
            ],
          },
          {
            heading: "Transferts hors de votre pays",
            paragraphs: [
              "Ces prestataires peuvent traiter des données hors d'Algérie ou de l'Union européenne, dans le cadre de leurs propres engagements de protection des données.",
            ],
          },
          {
            heading: "Durée de conservation",
            paragraphs: [
              "Les demandes sont conservées le temps nécessaire à leur suivi, et au plus 3 ans après le dernier contact si aucun projet n'aboutit, sauf obligation légale de conservation plus longue (factures par exemple).",
            ],
          },
          {
            heading: "Vos droits",
            paragraphs: [
              `Vous pouvez demander l'accès, la rectification ou la suppression de vos données, vous opposer à leur utilisation ou retirer votre consentement à tout moment, en écrivant sur WhatsApp (${WHATSAPP}). Vous pouvez aussi saisir l'Autorité nationale de protection des données à caractère personnel (ANPDP) en Algérie ou, dans l'Union européenne, votre autorité nationale (par exemple la CNIL en France).`,
            ],
          },
          {
            heading: "Aucune vente de données, et Global Privacy Control",
            paragraphs: [
              "Vos données personnelles ne sont jamais vendues. Le partage avec Meta pour la mesure publicitaire n'a lieu qu'avec votre consentement lorsque la loi l'exige, et jamais si votre navigateur envoie le signal Global Privacy Control, traité comme un refus.",
            ],
          },
          {
            heading: "Sécurité",
            paragraphs: [
              "Le site est servi uniquement en HTTPS, le formulaire est vérifié côté serveur, et l'accès aux demandes est limité à Alaa Younsi.",
            ],
          },
        ],
      },
      cookies: {
        title: "Cookies",
        blocks: [
          {
            paragraphs: [
              "Le site lui-même ne retient que votre langue et votre choix concernant les cookies. Sur la page de réservation, le pixel Meta peut ajouter des cookies publicitaires.",
              "Les visiteurs situés hors d'Algérie sont consultés d'abord : les cookies de Meta ne sont déposés que si vous cliquez sur Accepter, et un refus ne change rien d'autre sur la page. En Algérie, le pixel Meta est actif sur la page de réservation ; vous pouvez le bloquer via les réglages de votre navigateur ou un bloqueur de publicités. Où que vous soyez, si votre navigateur envoie le signal Global Privacy Control, le pixel Meta n'est jamais chargé.",
              "Meta peut aussi utiliser des cookies sur ses propres domaines, comme décrit dans sa politique de confidentialité.",
            ],
          },
        ],
      },
    },
    cookieTable: {
      caption: "Ce qui est enregistré sur votre appareil",
      headers: { name: "Nom", provider: "Déposé par", purpose: "Finalité", duration: "Durée" },
      rows: [
        {
          name: "start-lang",
          provider: "Ce site",
          purpose: "Retient votre langue (nécessaire)",
          duration: "Jusqu'à suppression",
        },
        {
          name: "ads-consent",
          provider: "Ce site",
          purpose: "Retient votre choix sur les cookies (nécessaire)",
          duration: "6 mois",
        },
        { name: "_fbp", provider: "Meta", purpose: "Mesure publicitaire", duration: "90 jours" },
        {
          name: "_fbc",
          provider: "Meta",
          purpose: "Retient la publicité Meta d'où vous venez",
          duration: "90 jours",
        },
      ],
    },
    changeChoice: "Modifier mon choix de cookies",
    banner: {
      label: "Cookies",
      text: "Avec votre accord, cette page utilise les cookies publicitaires de Meta pour mesurer quelles publicités génèrent des demandes. Rien d'autre ne change si vous refusez.",
      accept: "Accepter",
      decline: "Refuser",
      more: "En savoir plus",
    },
    footer: {
      notice: "Mentions légales",
      terms: "Conditions",
      privacy: "Confidentialité",
      cookies: "Cookies",
      settings: "Gérer les cookies",
    },
  },

  ar: {
    documentTitle: "الإشعار القانوني والشروط والخصوصية وملفات تعريف الارتباط — علاء يونسي",
    title: "المعلومات القانونية",
    updated: (date) => `آخر تحديث: ${date}`,
    backToBooking: "العودة إلى الحجز",
    contents: "المحتويات",
    sections: {
      notice: {
        title: "الإشعار القانوني",
        blocks: [
          {
            heading: "الناشر",
            paragraphs: [
              "يُنشر هذا الموقع (ashv3il.me) من طرف علاء يونسي، مطوّر مواقع، يمارس نشاطه بصفته مقاولًا ذاتيًا مسجّلًا في الجزائر وفقًا للقانون رقم 22-23 المؤرخ في 18 ديسمبر 2022 المتضمّن القانون الأساسي للمقاول الذاتي، وحاملًا للبطاقة الوطنية للمقاول الذاتي الصادرة عن الوكالة الوطنية للمقاول الذاتي (ANAE).",
              "يُمارَس النشاط بشكل قانوني 100٪، وهو مصرَّح به وخاضع للضريبة وفق نظام المقاول الذاتي المعمول به في الجزائر.",
            ],
          },
          {
            heading: "التواصل",
            paragraphs: [`واتساب: ${WHATSAPP}، أو نموذج المشروع في صفحة الحجز.`],
          },
          { heading: "الاستضافة", paragraphs: [VERCEL] },
          {
            heading: "الملكية الفكرية",
            paragraphs: [
              "التصميم والكود والنصوص والفيديوهات والصور في هذا الموقع ملك لعلاء يونسي ما لم يُذكر خلاف ذلك. يُمنع نسخها أو إعادة استعمالها دون إذن كتابي.",
              "مواقع العملاء وأسماؤهم وشعاراتهم معروضة كمراجع لأعمال منجزة، وتبقى ملكًا لأصحابها.",
            ],
          },
          {
            heading: "المسؤولية",
            paragraphs: [
              "المعلومات الواردة في هذا الموقع مقدّمة للإعلام العام وقد تتغيّر في أي وقت. الروابط نحو مواقع خارجية مقدّمة للتسهيل، ومحتواها من مسؤولية ناشريها.",
            ],
          },
          {
            heading: "القانون المطبّق",
            paragraphs: [
              "يخضع هذا الموقع وهذه الشروط للقانون الجزائري. وكل نزاع يتعذّر حلّه وديًّا يكون من اختصاص الجهات القضائية الجزائرية المختصة.",
            ],
          },
        ],
      },
      terms: {
        title: "شروط الخدمة",
        blocks: [
          {
            heading: "طلبات المشاريع والمكالمات",
            paragraphs: [
              "إرسال نموذج المشروع وحجز مكالمة Google Meet مجانيان ودون أي التزام. الطلب ليس أمرًا بالشراء ولا يُنشئ أي عقد.",
            ],
          },
          {
            heading: "عروض الأسعار والعقود",
            paragraphs: [
              "يبدأ كل مشروع بعرض سعر مكتوب يحدّد الأعمال والسعر والعملة والآجال وطريقة الدفع. لا تنطلق الأعمال إلا بعد قبول العرض، ودفع التسبيق إن تمّ الاتفاق عليه.",
            ],
          },
          {
            heading: "ملكية العمل المُسلَّم",
            paragraphs: [
              "بعد دفع كامل مبلغ المشروع، يصبح العميل مالكًا للموقع أو البرنامج المنجز له بما فيه المحتوى والتصميم. أما المكتبات مفتوحة المصدر المستعملة فيه فتبقى خاضعة لتراخيصها. يمكن لعلاء يونسي عرض العمل المنجز كمرجع، ما لم يطلب العميل خلاف ذلك.",
            ],
          },
          {
            heading: "محتوى العميل",
            paragraphs: [
              "يضمن العميل أن النصوص والصور والشعارات والبيانات التي يقدّمها يمكن استعمالها قانونيًا، ويبقى مسؤولًا عنها.",
            ],
          },
        ],
      },
      privacy: {
        title: "سياسة الخصوصية",
        blocks: [
          {
            heading: "المسؤول عن المعالجة",
            paragraphs: [
              "علاء يونسي، ناشر هذا الموقع، هو المسؤول عن المعطيات الشخصية المذكورة أدناه، وفقًا للقانون الجزائري رقم 18-07 المؤرخ في 10 يونيو 2018 المتعلق بحماية الأشخاص الطبيعيين في مجال معالجة المعطيات ذات الطابع الشخصي، وبالنسبة للزوّار المقيمين في الاتحاد الأوروبي، وفقًا للائحة العامة لحماية البيانات (RGPD).",
            ],
          },
          {
            heading: "المعطيات التي يتم جمعها",
            items: [
              "عبر نموذج المشروع: اسمك، رقم واتساب، الميزانية التقديرية والعملة، الملاحظات، نوع المشروع، موعد المكالمة المختار، لغتك ومنطقتك الزمنية.",
              "معطيات تقنية ضرورية لتشغيل الموقع وحمايته: عنوان IP ونوع المتصفح، تُستعمل لمنع التجاوزات وتُحفظ لمدة قصيرة.",
              "في صفحة الحجز، إذا سمحت بذلك (انظر ملفات تعريف الارتباط): معطيات قياس الإعلانات الخاصة ببكسل Meta.",
            ],
          },
          {
            heading: "الأغراض",
            items: [
              "الرد على طلبك وتنظيم المكالمة وإعداد عرض سعر (خطوات تطلبها قبل أي عقد محتمل).",
              "قياس الإعلانات التي تجلب الطلبات، بموافقتك عندما يشترط القانون ذلك.",
              "ضمان أمان الموقع.",
            ],
          },
          {
            heading: "الجهات المستقبِلة",
            paragraphs: ["لا تُباع معطياتك أبدًا. تتم مشاركتها فقط مع الخدمات التي يعمل بها الموقع:"],
            items: [
              "Vercel (الولايات المتحدة): استضافة الموقع والنموذج.",
              "Resend (الولايات المتحدة): إيصال طلبك عبر البريد الإلكتروني إلى علاء يونسي.",
              "Meta Platforms: قياس الإعلانات. عند إرسال النموذج، يُرسَل رقم هاتفك واسمك إلى Meta في شكل مُشفَّر بطريقة لا رجعة فيها فقط، لمعرفة أن إعلانًا ما أدّى إلى طلب.",
              "Google: مكالمة الفيديو عبر Google Meet، إن تمّت برمجتها.",
            ],
          },
          {
            heading: "النقل خارج بلدك",
            paragraphs: [
              "قد يعالج هؤلاء المزوّدون المعطيات خارج الجزائر أو الاتحاد الأوروبي، في إطار التزاماتهم الخاصة بحماية المعطيات.",
            ],
          },
          {
            heading: "مدة الحفظ",
            paragraphs: [
              "تُحفظ الطلبات طوال المدة اللازمة لمتابعتها، وبحد أقصى 3 سنوات بعد آخر تواصل إذا لم يُنجز أي مشروع، ما لم يفرض القانون مدة أطول (الفواتير مثلًا).",
            ],
          },
          {
            heading: "حقوقك",
            paragraphs: [
              `يمكنك طلب الاطلاع على معطياتك أو تصحيحها أو حذفها، أو الاعتراض على استعمالها، أو سحب موافقتك في أي وقت، بمراسلتنا على واتساب (${WHATSAPP}). كما يمكنك اللجوء إلى السلطة الوطنية لحماية المعطيات ذات الطابع الشخصي (ANPDP) في الجزائر، أو إلى السلطة الوطنية المختصة في بلدك داخل الاتحاد الأوروبي (مثل CNIL في فرنسا).`,
            ],
          },
          {
            heading: "لا بيع للمعطيات، واحترام إشارة Global Privacy Control",
            paragraphs: [
              "لا تُباع معطياتك الشخصية أبدًا. لا تتم مشاركتها مع Meta لقياس الإعلانات إلا بموافقتك عندما يشترط القانون ذلك، ولا تتم أبدًا إذا أرسل متصفحك إشارة Global Privacy Control، إذ تُعتبر رفضًا.",
            ],
          },
          {
            heading: "الأمان",
            paragraphs: [
              "يُقدَّم الموقع عبر HTTPS فقط، ويتم التحقق من النموذج على الخادم، ويقتصر الاطلاع على الطلبات على علاء يونسي.",
            ],
          },
        ],
      },
      cookies: {
        title: "ملفات تعريف الارتباط",
        blocks: [
          {
            paragraphs: [
              "لا يحفظ الموقع نفسه إلا لغتك واختيارك بشأن ملفات تعريف الارتباط. في صفحة الحجز، قد يضيف بكسل Meta ملفات تعريف ارتباط إعلانية.",
              "يُسأل الزوّار خارج الجزائر أولًا: لا تُوضع ملفات Meta إلا إذا نقرت على «قبول»، والرفض لا يغيّر أي شيء آخر في الصفحة. في الجزائر، يكون بكسل Meta مفعّلًا في صفحة الحجز، ويمكنك حظره من إعدادات متصفحك أو بأداة حظر الإعلانات. وأينما كنت، إذا أرسل متصفحك إشارة Global Privacy Control، فلن يتم تحميل بكسل Meta أبدًا.",
              "قد تستعمل Meta أيضًا ملفات تعريف ارتباط على نطاقاتها الخاصة، كما هو موضّح في سياسة الخصوصية الخاصة بها.",
            ],
          },
        ],
      },
    },
    cookieTable: {
      caption: "ما يُحفظ على جهازك",
      headers: { name: "الاسم", provider: "المصدر", purpose: "الغرض", duration: "المدة" },
      rows: [
        {
          name: "start-lang",
          provider: "هذا الموقع",
          purpose: "يحفظ لغتك (ضروري)",
          duration: "إلى أن تحذفه",
        },
        {
          name: "ads-consent",
          provider: "هذا الموقع",
          purpose: "يحفظ اختيارك بشأن ملفات تعريف الارتباط (ضروري)",
          duration: "6 أشهر",
        },
        { name: "_fbp", provider: "Meta", purpose: "قياس الإعلانات", duration: "90 يومًا" },
        {
          name: "_fbc",
          provider: "Meta",
          purpose: "يحفظ إعلان Meta الذي أتيت منه",
          duration: "90 يومًا",
        },
      ],
    },
    changeChoice: "تغيير اختياري بشأن ملفات تعريف الارتباط",
    banner: {
      label: "ملفات تعريف الارتباط",
      text: "بموافقتك، تستعمل هذه الصفحة ملفات تعريف الارتباط الإعلانية من Meta لقياس الإعلانات التي تجلب طلبات المشاريع. لا يتغيّر أي شيء آخر إذا رفضت.",
      accept: "قبول",
      decline: "رفض",
      more: "معرفة المزيد",
    },
    footer: {
      notice: "الإشعار القانوني",
      terms: "الشروط",
      privacy: "الخصوصية",
      cookies: "ملفات تعريف الارتباط",
      settings: "إعدادات ملفات تعريف الارتباط",
    },
  },
};

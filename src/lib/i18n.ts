import type { Project, Text } from "../data/schema";

export const langs = ["fr", "en"] as const;
export type Lang = (typeof langs)[number];

export function pick(text: Text, lang: Lang): string {
  return text[lang];
}

export function otherLang(lang: Lang): Lang {
  return lang === "fr" ? "en" : "fr";
}

export const ogLocale: Record<Lang, string> = { fr: "fr_FR", en: "en_US" };

const strings = {
  fr: {
    navLabel: "Navigation principale",
    langLabel: "Langue",
    nav: {
      services: "Services",
      projects: "Projets",
      career: "Parcours",
      testimonials: "Témoignages",
      notes: "Carnet de bord",
      contact: "Contact",
    },
    navCta: "Me contacter",
    heroTitle: "Votre application et son IA, de l'idée à la production.",
    heroFlowLabel: "Ma démarche",
    heroFlow: { scoping: "Besoin & cadrage", build: "Développement app & IA", delivery: "Mise en production" },
    heroProjectsCta: "Voir les projets",
    heroContactCta: "Me contacter",
    heroNote: "Projets à la une",
    servicesTitle: ["Du cadrage", "à la mise en production."],
    projectsTitle: ["Projets"],
    careerTitle: ["Expériences", "et formation."],
    testimonialsTitle: ["Ce qu'en disent", "mes clients."],
    notesTitle: ["Publié", "sur LinkedIn."],
    notesRead: "Lire sur LinkedIn",
    contactTitle: "Parlons de votre projet.",
    contactPhotoAlt: "Photo de",
    translatedFrom: { fr: "Traduit du français", en: "Traduit de l'anglais" },
    present: "aujourd'hui",
    kinds: { client: "Client", product: "Produit", open_source: "Open source", employer: "Poste salarié" },
    detail: {
      back: "Tous les projets",
      role: "Rôle",
      period: "Période",
      client: "Client",
      stack: "Stack",
      highlights: "Points clés",
      links: "Liens",
      next: "Projet suivant",
    },
  },
  en: {
    navLabel: "Main navigation",
    langLabel: "Language",
    nav: {
      services: "Services",
      projects: "Projects",
      career: "Career",
      testimonials: "Testimonials",
      notes: "Notes",
      contact: "Contact",
    },
    navCta: "Get in touch",
    heroTitle: "Your application and its AI, from idea to production.",
    heroFlowLabel: "How I work",
    heroFlow: { scoping: "Needs & scoping", build: "App & AI development", delivery: "Going to production" },
    heroProjectsCta: "See the projects",
    heroContactCta: "Get in touch",
    heroNote: "Featured projects",
    servicesTitle: ["From scoping", "to production."],
    projectsTitle: ["Projects"],
    careerTitle: ["Experience", "and education."],
    testimonialsTitle: ["What clients", "say."],
    notesTitle: ["Posted", "on LinkedIn."],
    notesRead: "Read on LinkedIn",
    contactTitle: "Let's talk about your project.",
    contactPhotoAlt: "Photo of",
    translatedFrom: { fr: "Translated from French", en: "Translated from English" },
    present: "present",
    kinds: { client: "Client", product: "Product", open_source: "Open source", employer: "Employment" },
    detail: {
      back: "All projects",
      role: "Role",
      period: "Period",
      client: "Client",
      stack: "Stack",
      highlights: "Highlights",
      links: "Links",
      next: "Next project",
    },
  },
} as const;

export type UiStrings = (typeof strings)[Lang];

export function ui(lang: Lang): UiStrings {
  return strings[lang];
}

export function kindLabel(kind: Project["kind"], lang: Lang): string {
  return strings[lang].kinds[kind];
}

const locales: Record<Lang, string> = { fr: "fr-FR", en: "en-GB" };

export function formatMonth(month: string, lang: Lang): string {
  const [year, monthIndex] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (monthIndex ?? 1) - 1, 1));
  return new Intl.DateTimeFormat(locales[lang], { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

export function formatPeriod(period: { start: string; end: string | null }, lang: Lang): string {
  const start = formatMonth(period.start, lang);
  const end = period.end === null ? strings[lang].present : formatMonth(period.end, lang);
  return start === end ? start : `${start} – ${end}`;
}

export function formatYears(period: { start: string; end: string | null }, lang: Lang): string {
  const start = period.start.slice(0, 4);
  if (period.end === null) return `${start} – ${strings[lang].present}`;
  const end = period.end.slice(0, 4);
  return start === end ? start : `${start} – ${end}`;
}

export function formatDate(date: string, lang: Lang): string {
  return new Intl.DateTimeFormat(locales[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

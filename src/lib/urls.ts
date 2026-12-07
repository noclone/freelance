import type { Lang } from "./i18n";

const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export function withBase(path: string): string {
  return `${base}${path.replace(/^\/+/, "")}`;
}

export function homePath(lang: Lang, hash?: string): string {
  const path = withBase(lang === "fr" ? "" : "en/");
  return hash ? `${path}#${hash}` : path;
}

export function projectPath(lang: Lang, slug: string): string {
  return withBase(lang === "fr" ? `projets/${slug}/` : `en/projects/${slug}/`);
}

export function absoluteUrl(path: string, site: URL | undefined): string {
  return site ? new URL(path, site).href : path;
}

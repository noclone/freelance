import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { imageMetadata } from "astro/assets/utils";
import type { Project } from "../data/schema";
import { type Lang, pick } from "./i18n";

export type SizedImage = { src: string; alt: string; width: number; height: number; portrait: boolean };
export type PatternName = "lab" | "grid" | "wave";
export type ProjectVisual =
  | { kind: "phones"; images: SizedImage[] }
  | { kind: "screens"; images: SizedImage[] }
  | { kind: "pattern"; pattern: PatternName };
export type GridSize = "feature" | "half" | "third";

const patterns: readonly PatternName[] = ["lab", "grid", "wave"];

export function sortProjects(projects: readonly Project[]): Project[] {
  return [...projects].sort((a, b) => a.order - b.order);
}

export function heroProjects(projects: readonly Project[], count = 4): Project[] {
  const sorted = sortProjects(projects);
  return [...sorted.filter((p) => p.featured), ...sorted.filter((p) => !p.featured)].slice(0, count);
}

export function clientDisplay(project: Project, lang: Lang): string | null {
  if (project.client === null) return null;
  return "name" in project.client ? project.client.name : pick(project.client.label, lang);
}

export function gridSizes(count: number): GridSize[] {
  if (count === 0) return [];
  const rest = count - 1;
  if (rest === 1) return ["feature", "feature"];
  const thirds = rest % 2 === 1 && rest >= 3 ? 3 : 0;
  const halves = rest - thirds;
  const sizes: GridSize[] = ["feature"];
  for (let i = 0; i < halves; i++) sizes.push("half");
  for (let i = 0; i < thirds; i++) sizes.push("third");
  return sizes;
}

export function splitLastClause(text: string): [string, string] {
  const index = text.lastIndexOf(", ");
  if (index === -1) return [text, ""];
  return [text.slice(0, index + 2), text.slice(index + 2)];
}

export function stackUnion(projects: readonly Project[]): string[] {
  return [...new Set(sortProjects(projects).flatMap((p) => p.stack))];
}

async function sizeImage(image: Project["images"][number], lang: Lang): Promise<SizedImage> {
  const bytes = readFileSync(resolve(process.cwd(), "public", image.src));
  const meta = await imageMetadata(bytes, image.src);
  return {
    src: image.src,
    alt: pick(image.alt, lang),
    width: meta.width,
    height: meta.height,
    portrait: meta.height > meta.width,
  };
}

export async function projectVisuals(projects: readonly Project[], lang: Lang): Promise<Map<string, ProjectVisual>> {
  const visuals = new Map<string, ProjectVisual>();
  let patternIndex = 0;
  for (const project of sortProjects(projects)) {
    if (project.images.length === 0) {
      visuals.set(project.slug, { kind: "pattern", pattern: patterns[patternIndex % patterns.length] ?? "lab" });
      patternIndex++;
      continue;
    }
    const images = await Promise.all(project.images.map((image) => sizeImage(image, lang)));
    visuals.set(project.slug, { kind: images.every((image) => image.portrait) ? "phones" : "screens", images });
  }
  return visuals;
}

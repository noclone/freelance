import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type Site, siteSchema } from "../data/schema";

const DEFAULT_DATA_PATH = "src/data/site.json";

export function siteDataPath(): string {
  const override = process.env["SITE_DATA"];
  return override && override.length > 0 ? override : resolve(process.cwd(), DEFAULT_DATA_PATH);
}

export function loadSite(): Site {
  const path = siteDataPath();
  const raw: unknown = JSON.parse(readFileSync(path, "utf8"));
  return siteSchema.parse(raw);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

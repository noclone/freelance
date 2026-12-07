import type { APIRoute } from "astro";
import { initials, loadSite } from "../lib/site";

export const GET: APIRoute = () => {
  const mark = initials(loadSite().profile.name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7bff"/><stop offset="1" stop-color="#3fe0c5"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#g)"/><text x="32" y="41" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="26" font-weight="700" fill="#07081a">${mark}</text></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};

import { z } from "astro/zod";

const text = z.object({ fr: z.string().min(1), en: z.string().min(1) }).strict();
const month = z.string().regex(/^\d{4}-\d{2}$/, "expected YYYY-MM");
const period = z.object({ start: month, end: month.nullable() }).strict();
const image = z.object({ src: z.string().min(1), alt: text }).strict();
const link = z.object({ label: text, url: z.url() }).strict();

const client = z.union([
  z.object({ name: z.string().min(1) }).strict(),
  z.object({ label: text }).strict(),
]);

const project = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: text,
    kind: z.enum(["client", "product", "open_source", "employer"]),
    client: client.nullable(),
    period,
    role: text,
    summary: text,
    body: text,
    stack: z.array(z.string().min(1)),
    highlights: z.array(text),
    images: z.array(image),
    links: z.array(link),
    featured: z.boolean(),
    order: z.number().int(),
  })
  .strict();

export const siteSchema = z
  .object({
    profile: z
      .object({
        name: z.string().min(1),
        photo: z.string().min(1),
        headline: text,
        pitch: text,
        location: text,
        themes: z.array(text).min(1),
        links: z
          .object({
            email: z.email(),
            linkedin: z.url(),
            github: z.url(),
            malt: z.url(),
          })
          .strict(),
      })
      .strict(),
    services: z.array(z.object({ id: z.string().min(1), title: text, description: text }).strict()),
    projects: z.array(project),
    career: z.array(
      z.object({ org: z.string().min(1), role: text, period, description: text }).strict(),
    ),
    testimonials: z.array(
      z
        .object({
          author: z.string().min(1),
          role: text,
          organisation: z.string().min(1),
          quote: text,
          original_language: z.enum(["fr", "en"]),
          date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          source: z.string().min(1),
        })
        .strict(),
    ),
    posts: z.array(
      z
        .object({
          date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          title: text,
          url: z.url(),
          language: z.enum(["fr", "en"]),
        })
        .strict(),
    ),
  })
  .strict()
  .superRefine((site, context) => {
    const slugs = new Set<string>();
    for (const [index, item] of site.projects.entries()) {
      if (slugs.has(item.slug)) {
        context.addIssue({ code: "custom", path: ["projects", index, "slug"], message: `duplicate slug ${item.slug}` });
      }
      slugs.add(item.slug);
    }
  });

export type Site = z.infer<typeof siteSchema>;
export type Project = Site["projects"][number];
export type Text = z.infer<typeof text>;

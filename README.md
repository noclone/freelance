# freelance

Portfolio site of Jean Fechter, freelance full-stack & AI engineer. Static site built with [Astro](https://astro.build), in French (`/`) and English (`/en/`), deployed to GitHub Pages at <https://noclone.github.io/freelance/>.

## Content

All content lives in `src/data/site.json` (profile, services, projects, career, testimonials, posts), with every text in French and English. The file is validated against the zod schema in `src/data/schema.ts` on every page render, so an invalid file fails the build.

Set the `SITE_DATA` environment variable to an absolute path to load another JSON file instead of `src/data/site.json`. The file is read again at each page render, so in `npm run dev` an edit to it shows up on the next page load without restarting the server. Adding or removing a project (a new slug) still needs a dev server restart, because Astro caches the list of project pages.

Project images are referenced relative to `public/` (for example `images/tessera/01_question.png`).

## Structure

- `src/pages/`: routes (`/`, `/en/`, `/projets/<slug>/`, `/en/projects/<slug>/`, `favicon.svg`)
- `src/components/`: Astro components
- `src/lib/`: data loading (`site.ts`), i18n strings and formatting (`i18n.ts`), project helpers (`projects.ts`), URLs (`urls.ts`)
- `src/scripts/`: client-side TypeScript (WebGL background, GSAP/Lenis animations)
- `src/styles/`: global and project page styles

Every internal URL goes through `import.meta.env.BASE_URL` (see `src/lib/urls.ts`); the base path is set once in `astro.config.mjs`.

## Commands

Requires Node 24.

| Command           | Action                                                     |
| ----------------- | ---------------------------------------------------------- |
| `npm install`     | Install dependencies                                       |
| `npm run dev`     | Dev server at <http://localhost:5333/freelance/>           |
| `npm run build`   | Type-check (`astro check`) and build to `dist/`            |
| `npm run preview` | Serve the built site at <http://localhost:5333/freelance/> |
| `npm run lint`    | Lint and format check with Biome                           |
| `npm run format`  | Format with Biome                                          |

## Deployment

`.github/workflows/deploy.yml` runs lint, build and deploy to GitHub Pages on every push to `main`, and can be started manually from the Actions tab. In the repository settings, Pages must use "GitHub Actions" as its source.

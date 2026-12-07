import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://noclone.github.io",
  base: "/freelance",
  trailingSlash: "always",
  output: "static",
  server: { port: 5333 },
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "en"],
    routing: { prefixDefaultLocale: false },
  },
});

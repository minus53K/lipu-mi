import { defineConfig } from "astro/config";
export default defineConfig({
  site: "https://minus53k.github.io",
  base: "/lipu-mi/",
  trailingSlash: "always",
  output: "static",
  build: { inlineStylesheets: "never" },
});

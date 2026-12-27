import { defineConfig } from "astro/config";

// The site is served from the root of its own hostname, so no `base` is needed.
export default defineConfig({
  output: "static",
  // Keep the CSS in its own file, so the demo also tests how the server handles /_astro/ assets.
  build: { inlineStylesheets: "never" },
  devToolbar: { enabled: false },
});

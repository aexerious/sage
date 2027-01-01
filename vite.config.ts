import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Puts the script and styles inside index.html. Browsers refuse separate module files on a page opened from disk. */
function singleFile(): Plugin {
  return {
    name: "single-file",
    apply: "build",
    enforce: "post",
    generateBundle: { order: "post", handler(_, bundle) {
      const page = bundle["index.html"];
      if (page?.type !== "asset") throw new Error("index.html is missing from the build");
      let html = String(page.source);
      for (const [name, file] of Object.entries(bundle)) {
        if (file === page) continue;
        if (file.type === "chunk") {
          const code = file.code.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
          html = html.replace(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/, () => `<script type="module">${code}</script>`);
        } else if (name.endsWith(".css")) {
          html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${file.source}</style>`);
        } else throw new Error(`${name} was not placed inside the page`);
        delete bundle[name];
      }
      if (html.includes("__VITE_")) throw new Error("Vite had not finished with the script when it was placed in the page");
      page.source = html;
    } },
  };
}

// The source is in src/. The build writes one finished file, index.html, to this folder.
export default defineConfig({
  root: here("./src"),
  base: "./",
  plugins: [react(), tailwindcss(), singleFile()],
  resolve: { alias: { "@": here("./src") } },
  build: {
    outDir: here("."),
    emptyOutDir: false, // this folder also holds the source
    assetsInlineLimit: 1_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});

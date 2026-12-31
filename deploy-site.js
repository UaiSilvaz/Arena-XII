import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
const files =
  "isometric.html,isometric.bundle.js,index.html,bundle.js,style.css,anton.woff2,barlow.woff2,condensed.woff2,hero.png,survivors.png,platform.png,meadow.png,trees.png,wildlife.png,cavern.png,fabric.png,licenses.txt,extra.png,materials.png".split(
    ",",
  );
mkdirSync("dist", { recursive: true });
for (const file of files) copyFileSync(file, "dist/" + file);
// Git metadata identifies exactly which public build is being served.
writeFileSync(
  "dist/version.json",
  JSON.stringify({
    commit: process.env.VERCEL_GIT_COMMIT_SHA || "local",
    release: "2026.12-canopy",
  }),
);

await import("./preview-assets.js");

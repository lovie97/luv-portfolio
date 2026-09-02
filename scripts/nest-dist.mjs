// After a base-path build, move the export under dist/<base-path>/ so a static
// host serving `dist` at its root exposes the site at /<base-path>/.
// Also adds a root redirect and a root 404 page for the host.
import fs from "node:fs";
import path from "node:path";

const sub = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/^\/+|\/+$/g, "");
const dist = path.resolve("dist");
if (!sub) {
  console.log("nest-dist: NEXT_PUBLIC_BASE_PATH not set; nothing to do.");
  process.exit(0);
}
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("nest-dist: dist/index.html not found — run `next build` first.");
  process.exit(1);
}
if (fs.existsSync(path.join(dist, sub, "index.html"))) {
  console.log(`nest-dist: dist/${sub} already nested; nothing to do.`);
  process.exit(0);
}
const staging = path.resolve(`.dist-nest-${process.pid}`);
fs.renameSync(dist, staging);
fs.mkdirSync(dist, { recursive: true });
fs.renameSync(staging, path.join(dist, sub));
fs.writeFileSync(path.join(dist, "_redirects"), `/  /${sub}/  302\n`);
fs.copyFileSync(path.join(dist, sub, "404.html"), path.join(dist, "404.html"));
console.log(`nest-dist: export moved to dist/${sub}/ (root redirects to /${sub}/)`);

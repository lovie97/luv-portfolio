import { test } from "node:test";
import assert from "node:assert";
import pkg from "../../package.json" with { type: "json" };

test("project: core dependencies are present", () => {
  for (const dep of ["next", "react", "react-dom", "framer-motion", "lucide-react", "wavesurfer.js"]) {
    assert.ok(pkg.dependencies[dep as keyof typeof pkg.dependencies], `${dep} should be a dependency`);
  }
  assert.ok(pkg.devDependencies["tailwindcss"], "tailwindcss should be installed");
});

test("project: stays on Next.js 15 with static export", async () => {
  assert.match(pkg.dependencies["next"], /^\^?15/);
  const { readFile } = await import("node:fs/promises");
  const config = await readFile(new URL("../../next.config.ts", import.meta.url), "utf8");
  assert.match(config, /output:\s*['"]export['"]/, "static export must stay enabled for Netlify");
  assert.match(config, /distDir:\s*['"]dist['"]/, "publish directory must remain dist");
});

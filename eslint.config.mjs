import { FlatCompat } from "@eslint/eslintrc";

// eslint-config-next 15.x ships eslintrc-style configs; bridge them into flat config.
const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      ".next/**",
      "dist/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // Vendored, pre-built Typewriter app
      "public/**",
      // Separate Express/yt-dlp service with its own package.json (CommonJS)
      "backend/**",
      // Playwright screenshots
      "e2e/output/**",
    ],
  },
];

export default eslintConfig;

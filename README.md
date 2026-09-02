# luvpatel.net

Personal site of Luv Patel — software engineer building web applications, AI agent systems, voice agents, automation and internal tools. Live at [luvpatel.net](https://luvpatel.net).

## Stack

- **Next.js 15** (App Router) exported as a fully static site (`output: "export"` → `dist/`)
- **React 19**, **TypeScript**, **Tailwind CSS 4** (design tokens live in `src/app/globals.css`)
- **Framer Motion** for entrance/scroll choreography, **lucide-react** icons
- **wavesurfer.js** for the Audio Studio waveform
- Fonts via `next/font`: Bricolage Grotesque (display), Geist (body), Geist Mono

## Scripts

```bash
npm run dev        # http://localhost:3000
npm run build      # static export to ./dist
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm test           # node --test (src/__tests__)
npm run test:e2e   # Playwright smoke + visitor journeys against a running site (see below)
npm run build:preview  # static export under /new-version, noindex (see Deployment)
```

### End-to-end checks

`e2e/smoke.mjs` verifies every route, link, title, canonical, the 404 page and the Typewriter app; `e2e/journey.mjs` walks the full visitor journey on desktop and mobile (nav, project CTAs, Audio Studio trim + export, URL shortener, Typewriter, contact). They run against a live URL:

```bash
npx playwright install chromium   # once
npm run dev                       # or: npx serve dist -l 3000
npm run test:e2e                  # E2E_BASE_URL=http://localhost:3000 by default
```

## Project layout

```
src/
  app/                     routes (static), metadata, sitemap.ts, robots.ts
    tools/                 /tools registry + one folder per tool
  components/
    site/                  navigation, footer, ambient background
    home/                  hero (canvas "order field"), work panels, about, capabilities, contact
    tools/                 ToolShell frame, registry, live micro-previews
    ui/, motion/           primitives: Button, Notice, Kicker, Reveal, Tilt, Magnetic, SplitText
  lib/
    site.ts                identity, links, primary navigation
    tools.ts               the tool registry — single source of truth for nav, /tools, sitemap
    projects.ts            featured work copy
    audio-utils.ts         Web Audio processing for the Audio Studio
    format.ts              formatting/validation helpers
public/
  typewriter/              vendored production build of the standalone Typewriter app (see below)
backend/                   Express + yt-dlp service for the YouTube Downloader (deployed on Render, see render.yaml)
```

## Tools

| Route | Runs where | Notes |
| --- | --- | --- |
| `/typewriter/` | Browser (standalone app) | Separate Vite/React build copied into `public/typewriter/`. Linked with plain anchors, not `<Link>`. |
| `/tools/url-shortener` | Browser + TinyURL API | History kept in `localStorage` under `shortened-links`. |
| `/tools/youtube-downloader` | Browser + `backend/` | Reads `NEXT_PUBLIC_API_URL` at build time. |
| `/tools/audio-editor` | Browser only | Decode, trim, cut, fades, undo/redo, WAV export. Nothing is uploaded. |

### Typewriter

The Typewriter's source lives in its own repository. `public/typewriter/` contains its compiled output so the route deploys with this site. To update it, rebuild that project and replace the folder with its `dist/` output.

Note: `next dev` does not serve directory indexes, so during local development open `/typewriter/index.html`. The exported site (and Netlify) serve `/typewriter/` normally — verify with `npx serve dist`.

## Environment

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | YouTube Downloader | Base URL of the download service. **Must be set at build time** on the host. Without it the build falls back to a local-network development address, and on any public hostname the tool shows a "temporarily offline" notice instead of attempting requests. |
| `ALLOWED_ORIGINS`, `PORT`, `PYTHON_PATH` | `backend/` | See `render.yaml` and `backend/server.js`. |

## Deployment

The site is a static export. Publish the `dist/` directory (Netlify). The 404 page is emitted as `dist/404.html`, and `/typewriter` resolves to the directory index at `/typewriter/`. The download backend deploys separately from `backend/` via `render.yaml`.

### Preview build (side by side with the current site)

`npm run build:preview` builds the site under the `/new-version` base path, marks every page `noindex`, disallows crawling in `robots.txt`, and nests the export as `dist/new-version/` (with a root redirect to it and a root `404.html`). Deploy that `dist` to a **second** Netlify site, then proxy it from the live site by adding this to the live site's `public/_redirects`:

```
/new-version      https://<preview-site>.netlify.app/new-version/          200
/new-version/*    https://<preview-site>.netlify.app/new-version/:splat    200
```

Visitors then see the current site at `luvpatel.net/` and the redesign at `luvpatel.net/new-version/`. Both builds need `NEXT_PUBLIC_API_URL`. Test the downloader through `luvpatel.net/new-version/`, not the raw `.netlify.app` URL, because the backend only allows the `luvpatel.net` origin.

### Promoting the redesign

1. Merge the redesign branch into the default branch.
2. Set the live site's build command back to `npm run build` (root deployment, indexable).
3. Remove the two `/new-version` lines from `public/_redirects` and delete the preview site.

The previous version stays recoverable from its git tag and from Netlify's deploy history ("Publish deploy" on any earlier deploy).

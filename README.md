# Marina Lamey Gendey — portfolio

Personal portfolio built with Next.js 16 (App Router), TypeScript, CSS Modules and GSAP.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks before deploying:

```bash
npx tsc --noEmit   # types
npm run lint       # ESLint
npm run build      # production build
```

## Where things live

| What | Where |
| --- | --- |
| All text, links, projects and experience | `src/content/profile.ts` (the only file to edit for content) |
| Design tokens (colours, type scale, spacing, easing) | `src/app/globals.css` |
| Sections | `src/components/sections/` |
| Header and mobile menu | `src/components/layout/SiteHeader.tsx` |
| GSAP setup (plugins registered once) | `src/lib/gsap.ts` |
| SEO: metadata, share image, icons, robots, sitemap | `src/app/layout.tsx`, `opengraph-image.tsx`, `icon.svg`, `apple-icon.tsx`, `robots.ts`, `sitemap.ts` |
| Portrait, screenshots, CV | `public/images/`, `public/Marina-Lamey-Gendey-CV.pdf` |

Unconfirmed copy is written as `todo("…")` in `profile.ts` and shows on the page as a striped
"To confirm" marker. Search for `todo(` to find them all before going live.

## Motion

- Hero: letter-by-letter headline (SplitText), glass cards that follow the cursor at different
  depths, and a stage that recedes as the next section slides over it.
- Section headings rise line by line (`RevealHeading`); CTAs are magnetic (`Magnetic`, mouse only).
- Pinned "Under the interface" layers, a pinned horizontal screenshot gallery (`Gallery`),
  scroll-focused lists in Approach and Experience (`ScrollFocus`) with a timeline rail that draws.
- Sections are stacked rounded sheets (`.sheet` in globals.css) with a static film grain on top.
  Hover and press states are CSS.
- Everything sits inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`, and
  `useGSAP` reverts tweens and ScrollTriggers on unmount. With reduced motion on, the page is
  fully static and nothing is hidden.
- The pinned sequence only runs at 961px and wider. Smaller screens get a static exploded stack
  and a plain list.

## Deploy to Vercel

1. Put the project on GitHub:
   ```bash
   git add -A
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/portfolio.git
   git push -u origin main
   ```
2. Go to https://vercel.com/new, sign in with GitHub, and import the repository.
   Vercel detects Next.js automatically; keep the default settings and click **Deploy**.
3. After the first deploy, copy the site address (for example `https://marina-lamey.vercel.app`)
   into `site.url` in `src/content/profile.ts`, commit and push. Vercel redeploys on every push,
   and the address is then used in the share image, canonical link and sitemap.
4. Optional: add a custom domain under **Project → Settings → Domains**.

To replace the portrait, CV or screenshots, overwrite the files in `public/` with the same names
(or update the paths and sizes in `profile.ts`).

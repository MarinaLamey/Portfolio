# Marina Lamey Gendey — portfolio

Personal portfolio built with Next.js 16 (App Router), TypeScript, three.js and CSS Modules.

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

## Negm Street

The whole page is one 3D street in Cairo, from sunset to the stars. Every section is a place on it, and a small
figure of Marina walks with the visitor. *Negm* is Arabic for star.

| Section | Place |
| --- | --- |
| Projects | A shop, a cinema and a studio |
| About | The billboard above the rooftops |
| Stack | A building without its front wall: six layers, six rooms, one lift |
| Experience | The bus stop |
| Certificates | A gallery with the real certificates on the wall |
| Contact | The end of the street, at night |

## Where things live

| What | Where |
| --- | --- |
| All text, links, projects and experience | `src/content/profile.ts` (the only file to edit for content) |
| Where the camera, the light and Marina are at each stop | `src/street/route.ts` |
| The buildings | `src/street/places.ts`, `works.ts` (the stack), `street.ts` (neighbours, road, horizon) |
| The figure of Marina | `src/street/marina.ts` |
| Rendering, time of day, quality | `src/street/world.ts` |
| Building blocks: windows, balconies, mashrabiya, palms | `src/street/kit.ts`, surfaces in `textures.ts` |
| The panels of text | `src/components/` |
| Colours, type and buttons | `src/app/globals.css` |

## How it stays fast and readable

- All text is ordinary HTML above the canvas. The street is decoration (`aria-hidden`), so the page reads the same
  without WebGL, and before the street has loaded.
- three.js loads after the text. The buildings are made of simple shapes in code; only screenshots are downloaded.
- Everything that stands still is merged by material, so hundreds of boxes become a few dozen draw calls.
- If frames get slow, the street is drawn with fewer pixels instead of fewer frames.
- With reduced motion on, each section shows one still picture: no travelling, no loops.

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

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

## The universe

The page floats over one 3D galaxy around a bright gold star: *Negm*, Arabic for star. Seen up close,
the stardust is made of code characters. Scrolling flies the camera through the galaxy, and every section
sits on frosted glass over it.

## Where things live

| What | Where |
| --- | --- |
| All text, links, projects and experience | `src/content/profile.ts` (the only file to edit for content) |
| The galaxy, the star and the camera's flight | `src/space/universe.ts` |
| The opening | `src/components/Hero.tsx` |
| The projects on a laptop and a phone | `src/components/Work.tsx`, pictures in `public/images/work/` |
| About, Stack, How I work, Experience, Contact | `src/components/Stops.tsx` |
| Colours, type, glass panels and buttons | `src/app/globals.css` |

## How it stays fast and readable

- All text is ordinary HTML above the canvas. The universe is decoration (`aria-hidden`), so the page reads the
  same without WebGL, and before it has loaded.
- three.js loads after the text. The whole galaxy is one draw call of points plus one for the star, and the glow is
  drawn in the shader, so there is no costly post-processing. Phones get fewer stars.
- With reduced motion on, the universe is a still picture that changes with the section: no flight, no twinkling.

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

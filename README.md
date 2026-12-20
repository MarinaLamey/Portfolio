# Marina Lamey Gendey — portfolio

Personal portfolio built with Next.js 16 (App Router), TypeScript and CSS Modules.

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
| Design tokens, buttons and the `.dark` / `.light` sections | `src/app/globals.css` |
| Sections, one component each | `src/components/` |
| The star of light (WebGL2, about 3 KB) | `src/components/drawStar.ts`, loaded by `Star.tsx` |
| SEO: metadata, share image, icons, robots, sitemap | `src/app/` |
| Portrait, screenshots, CV | `public/` |

## Motion

There is no animation library.

- **Opening:** the name, then the sentence, in CSS. It plays once per tab; `.opened` on `<html>` skips it.
- **Star:** thousands of points placed by a vertex shader. It loads after the text, stops off screen,
  and uses fewer points on phones. Without WebGL the page simply has no star.
- **Transitions:** `.portal` is a star-shaped cut-out. It opens into About and closes onto the last star.
- **Scroll effects** (header bar, counting numbers, About sentence, screens standing up): CSS scroll-driven animations.
  Browsers without them show the finished state.
- **Projects:** each is a full-screen scene (`Work.tsx`), sticky so the next slides over it. The screens
  are CSS 3D; `PointerTilt` only passes the mouse position to CSS.
- **Stack model:** six CSS 3D sheets; an IntersectionObserver marks the layer being read.
- With reduced motion on, nothing moves and nothing is hidden.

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

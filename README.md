# Umer.dev — Portfolio

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide icons.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Add your content (one file)

Everything personal lives in `src/data/site.ts`. Anything left as `null` shows a clean "coming soon" state, never a fake link.

| What | Where |
| --- | --- |
| Email, GitHub, LinkedIn | `site.email`, `site.socials[].url` |
| CV PDF | put it in `public/` (e.g. `public/Umer-Azan-Resume.pdf`) and set `site.resumeUrl = "/Umer-Azan-Resume.pdf"` |
| Project screenshots | put images in `public/images/projects/` and set `image` on each project |
| Live demo / source links | `liveUrl`, `repoUrl` on each project (Source Code button appears only when `repoUrl` is set) |
| Testimonials | add real entries to `testimonials` (carousel appears automatically) |

## Background

The animated orange slat background is React Bits **MicroSlats** (`npx shadcn@latest add @react-bits/MicroSlats-JS-CSS`, uses `ogl`). It lives in `src/components/MicroSlats.jsx` and is mounted once, fixed behind every page, by `src/components/SiteBackground.tsx`. Tweak colour, slat size, speed and dimming there. It respects reduced-motion settings.

## Animations

- **FoldText** (React Bits): hero heading folds open on load; every section title folds in on scroll (`src/components/FoldHeading.tsx`).
- **AnimatedContent** (React Bits): all scroll reveals go through `src/components/Reveal.tsx` (blur, tilt, slide, staggered skills).
- **AccordionGallery** (React Bits): projects showcase on tablet/desktop (`src/components/ProjectShowcase.tsx`); phones get stacked cards. Covers live in `public/images/projects/*-cover.svg` until real screenshots are added.
- Reflective glare and sheen on every card (`.card::after` in `globals.css`), Lenis smooth scrolling, a scroll progress bar, and scroll-linked hero parallax (`ScrollEffects.tsx`, `Hero.tsx`).
- React Bits files are in `src/components/rb/`. Everything respects reduced-motion settings.

## Contact form

The form posts to `/api/contact`, which validates on the server, blocks bots (honeypot + rate limit) and sends the message by email through [Resend](https://resend.com).
Copy `.env.example` to `.env.local` and set `RESEND_API_KEY` and `CONTACT_TO_EMAIL`. Until those are set, the form shows a clear error instead of pretending to send.

## Deploy

Push to GitHub and import the repo on Vercel. Add the same environment variables in the Vercel project settings.

## Structure

```
src/app            pages: / , /projects , /projects/[slug] , /api/contact , sitemap, robots
src/components     one component per section (Hero, About, Services, Skills, Projects, Journey, Testimonials, ResumeContact, Footer)
src/data/site.ts   all personal content
src/lib            validation, experience calculator, helpers
```

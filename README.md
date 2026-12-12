# Umer.dev — Portfolio

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · GSAP ScrollTrigger · Lenis · Lucide icons.

## Run it locally

Requires Node.js 20.9 or newer (tested with Node 22) and npm.

```bash
npm install                 # install dependencies
cp .env.example .env.local  # optional: contact form provider and site URL
npm run dev                 # development server on http://localhost:3000
```

## Build for production

```bash
npm run lint                # TypeScript check (tsc --noEmit)
npm run build               # production build
npm start                   # serve the production build on http://localhost:3000
```

The contact form needs a server (`/api/contact`), so deploy on a Node host such as Vercel (see Deploy below).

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

## Animations (scroll-driven)

All major motion is tied to scroll position with GSAP ScrollTrigger `scrub`, so it plays forward when scrolling down and reverses when scrolling up. Nothing large autoplays.

- **Hero** (`Hero.tsx`): intro text, portrait, orange shape, key light and the big "developer / portfolio" words move with scroll; the stat counters count up with scroll. Short CSS entrances play once on load.
- **Projects** (`ProjectsGallery.tsx`): on screens at least 1280px wide and 700px tall, the section pins and vertical scroll moves the projects sideways. Everywhere else (and with reduced motion) it is a native swipe carousel with snapping. Arrow buttons and a 01 / 03 counter work in both modes.
- **Experience / Education** (`ScrollTimeline.tsx`): the timeline line draws with scroll and entries brighten as it reaches them.
- **Skills** (`Skills.tsx`, `SkillsStrip.tsx`, `ScrubReveal.tsx`): skill cards settle in with scroll; a decorative two-row strip of the same skill names slides with scroll (hidden from screen readers; the card list is the accessible version).
- **About, Services, Contact, project pages** (`Reveal.tsx`): calm scroll-tied rise and fade.
- **Headings**: React Bits FoldText (`rb/FoldText.jsx`, `FoldHeading.tsx`).
- Lenis smooth scrolling and the scroll progress bar live in `ScrollEffects.tsx`.

Every effect is skipped with `prefers-reduced-motion: reduce`, and all content is visible without JavaScript.

## Fonts

Poppins (latin subset, weights 400 to 800) is self-hosted from `src/app/fonts/` through `next/font/local`, which preloads it and uses a size-matched fallback so text does not shift when the font loads.

## Contact form

The form posts to `/api/contact`, which validates on the server, blocks bots (honeypot + rate limit, 5 messages per 10 minutes per IP) and sends the message by email. Copy `.env.example` to `.env.local` and configure one provider:

- **Resend** (preferred): set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (optionally `CONTACT_FROM_EMAIL` with a verified sender).
- **Formspree**: set `FORMSPREE_FORM_ID`.

Until a provider is set, the form never pretends to send: it says it isn't connected yet and, once `email` is filled in `src/data/site.ts`, offers a direct mailto link. Delivery times out after 10 seconds. The API answers with a `code` (`validation`, `rate_limited`, `not_configured`, `provider_error`, `timeout`) that the form maps to a clear message.

## Missing content shows nothing, not placeholders

Values that are `null` in `src/data/site.ts` are simply not rendered: the resume card and resume buttons appear once `resumeUrl` is set, social icons once each profile URL is set, contact rows once email/profiles are set, project Live Demo / Source Code buttons once `liveUrl` / `repoUrl` are set, and the Testimonials section once `testimonials` has real entries.

## Progressive enhancement

Entrance animations only hide content while JavaScript is running (`html.js-motion`, set by an inline script). Without JavaScript, or if the app fails to start within 6 seconds, every section is shown in its final state.

## Deploy

Push to GitHub and import the repo on Vercel (framework preset: Next.js, build command `npm run build`). Add the same environment variables in the Vercel project settings, and set `NEXT_PUBLIC_SITE_URL` to the real domain so canonical URLs, Open Graph tags and the sitemap point to it.

## Structure

```
src/app            pages: / , /projects , /projects/[slug] , /api/contact , sitemap, robots
src/components     one component per section (Hero, About, Services, Skills, Projects, Journey, Testimonials, ResumeContact, Footer)
src/data/site.ts   all personal content
src/lib            validation, experience calculator, helpers
```

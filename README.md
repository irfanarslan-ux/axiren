# NexaFlow Pro

A premium SaaS landing page for a fictional product, built as a portfolio piece.
It's the rebuilt version of [NexaFlow](https://nexaflow-saas.vercel.app): same
product, but told the way high-end product sites are (huly.io-style): a story in
chapters, one big visual per section, a light band for rhythm and calm motion.
The before/after comparison lives at **`/case-study`**.

**Page order:** Hero (volumetric beam) → logo strip → Automation → *light band:*
Collaboration + Nexa AI bento → Planning → big quote → wall of reviews → Pricing → FAQ → lens-orb CTA.

**Stack:** Astro 7 · React 19 (islands, case study only) · Tailwind CSS 4 · vanilla TypeScript effects · Vercel

| Lighthouse (mobile) | Home | Case study |
| --- | --- | --- |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build → dist/
npm run preview    # serve the production build
```

Node 22.12 or newer.

## Project structure

```text
src/
├── components/        page sections (Hero, ChapterAutomation, ChapterCollab, BentoAI,
│   │                  ChapterPlanning, Quote, Pricing, FAQ, CTAOrb, …)
│   └── ui/            React + Tailwind components (CompareSlider; paste 21st.dev / shadcn pieces here)
├── data/
│   ├── site.ts        ← all links, credit and contact in one place
│   └── case-study.ts  ← numbers shown on /case-study
├── layouts/Layout.astro   head, SEO/social tags, fonts, effects bootstrap
├── pages/
│   ├── index.astro        the landing page
│   └── case-study.astro   before/after case study
├── scripts/effects.ts     effects runtime (~3 KB, no dependencies)
└── styles/
    ├── global.css         design tokens + base styles
    ├── effects.css        opt-in effects (data attributes)
    └── tailwind.css       Tailwind utilities (no reset, so it never fights global.css)
public/
├── media/             optional Flow video/stills (see SHOTLIST.md)
└── case-study/        before/after screenshots
```

## The effects kit (reusable on client sites)

Copy `src/styles/effects.css` + `src/scripts/effects.ts`, call `initEffects()` once,
then add attributes in markup:

| Attribute | Effect |
| --- | --- |
| `data-reveal` (+ `data-reveal-delay="0-8"`) | Fade and rise in on scroll |
| `data-split-words` | Headline resolves word by word from a blur |
| `data-spotlight-group` on a grid, `data-spotlight` on its cards | One pointer light shared by all cards (glowing borders) |
| `data-tilt="5"` (+ `data-tilt-area` on a parent) | Subtle 3D tilt toward the pointer |
| `data-count="4000" data-suffix="+"` | Number counts up when visible |
| `.marquee > .marquee-track` ×2 | Infinite logo strip, pauses on hover |
| `.glow-frame > .glow-frame-inner` (+ `--glow-a`, `--glow-b`) | Rim-lit product frame with coloured edge light |
| `.theme-light` / `.theme-dark` | Switch a section to the light band, or a card back to dark |
| `.chapter-heading` (+ `.is-center`) | Chapter title + intro text |
| `data-flashlight` on a dark section + `<HiddenUI layout="hero\|left\|right" />` inside it | Ghost UI hidden in the dark, revealed in a soft circle around the mouse |

Add `class="motion-ready"` to `<html>` from an inline script (see the layout), so
content is never hidden when JavaScript is off. Everything respects
`prefers-reduced-motion`.

The hero light pillar (spinning light strands, rising sparks, aura rings, rotating base ring) and the lens orb are pure CSS, in `Hero.astro` and `CTAOrb.astro`.

## The interactive demo (hero)

The product shot in the hero is a working mini-app, not a picture:

- Sidebar views: Home, My tasks, Inbox, Automations, Roadmap, and four projects
- Project tabs: Board (drag cards between columns, add tasks), Timeline, Docs, Automations
- Task drawer: status, checklist, comments, "Break it down with Nexa", mark complete
- Moving a card to **Review** fires the "Review handoff" automation (toast + Inbox item)
- Nexa AI: live "Draft status update" written from the board, and a chat that answers from the data
- ⌘K / Ctrl+K command palette; full keyboard support; phone layout with view pills

Code lives in `src/scripts/demo/`: `data.ts` (seed data), `views.ts` (HTML templates
used both at build time and in the browser) and `app.ts` (state + events). It's plain
TypeScript (~13 KB gzipped), so the landing page still ships no framework.

## Forms, sign-in and SEO

**Contact / waitlist form.** Every "Get started", "Book a demo", "Contact sales" and "Write to the team" button opens one dialog (`src/components/ContactDialog.astro`) with its own wording. It posts to [Web3Forms](https://web3forms.com) (free, no backend):

1. Go to web3forms.com, enter the email that should receive messages, and copy the access key they send you.
2. Paste it into `web3formsKey` in `src/data/site.ts`. The key is safe to publish; it can only send mail to you.
3. Until a key is set, the form runs in **demo mode**: it validates and shows the success screen but sends nothing, with a small note saying so.

Any page can open it with a link like `/?contact=demo` (start, demo, sales, question).

**Sign-in (`/signin`).** A realistic page for the portfolio. It never sends or stores anything: submitting clears the password and explains it's a demo. It's marked `noindex` and kept out of the sitemap.

**404.** `src/pages/404.astro`, served automatically by Vercel for unknown URLs.

**SEO.** `@astrojs/sitemap` builds `/sitemap-index.xml`; `/robots.txt` is generated from the site URL; the home page carries `SoftwareApplication` structured data (no ratings, since the reviews are fictional). Set `SITE_URL` (or edit `astro.config.mjs`) to the real domain once it's live.

## Optional AI media

See **[SHOTLIST.md](SHOTLIST.md)**: generate the team-call photo (and optionally a hero
still/loop) in Google Flow, drop the files into `public/media/`, rebuild, and the page
uses them automatically. Without them the page still looks complete.

## Deploy (free)

1. Create an empty repo **`nexaflow-pro`** on GitHub (account `irfanarslan-ux`).
2. In this folder:
   ```bash
   git init
   git add .
   git commit -m "NexaFlow Pro: premium effects upgrade"
   git branch -M main
   git remote add origin https://github.com/irfanarslan-ux/nexaflow-pro.git
   git push -u origin main
   ```
3. On Cloudflare: **Workers & Pages → Create → Import a repository** → pick
   `nexaflow-pro`. Keep the defaults: build command `npm run build`, deploy command
   `npx wrangler deploy`. `wrangler.jsonc` tells Cloudflare to serve `dist/` as a
   static site with the custom 404 page.
4. The live address is shown after the first deploy
   (`https://nexaflow-pro.<your-subdomain>.workers.dev`). Put it in `SITE_URL` in
   `astro.config.mjs` (or as a build variable under Settings → Build) and push.
   The sitemap, social previews, structured data and case-study links all follow it.

Every `git push` to `main` redeploys automatically.

Leave the original `nexaflow-saas` project online: the case study links to it.

## Second-opinion review (ChatGPT / Grok)

Paste this with a link to the deployed site:

> Review this SaaS landing page as a senior conversion copywriter and a senior
> product designer. List the 5 weakest lines of copy with a sharper rewrite for
> each, and the 3 biggest visual-hierarchy issues. Be specific and brief. Don't
> suggest adding more animation.

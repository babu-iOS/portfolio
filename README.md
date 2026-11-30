# Ponn Babu R — iOS Developer Portfolio

Apple-inspired personal portfolio built with **React 18 + TypeScript + Vite**, **Tailwind CSS**, **Framer Motion** and **Lucide** icons.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the production build
```

`dist/` is a fully static site.

### Deploy (GitHub Pages)

Every push to `main` builds the site and publishes it to **https://babu-ios.github.io/portfolio/** via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
One-time setup: on GitHub, open the repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**. You can also re-run a deploy from the **Actions** tab (“Deploy to GitHub Pages” → *Run workflow*).

## Editing content

**All website text lives in one file: [`src/content/content.json`](src/content/content.json).** Edit it, save, and the page updates (the dev server reloads instantly; run `npm run build` to publish).

- Wrap words in `**double asterisks**` to highlight them, e.g. `"I have **4+ years** of experience"`.
- `{name}` in `hero.greeting` is replaced with `profile.name`.
- Keep the JSON valid: strings in double quotes, commas between items, no trailing commas. If the build complains, it names the field that is wrong.

| Section on the page | Where in `content.json` |
| --- | --- |
| Name, email, phone, location, résumé, photo | `profile` |
| LinkedIn / GitHub (hidden while empty) | `profile.social` |
| Navbar links | `nav` |
| Hero greeting, headline, intro, buttons | `hero` |
| Stats strip under the hero | `stats` |
| Xcode window (heading, Swift code, file names, badges) | `xcode` — each line of code is one string in `xcode.code` |
| About me, principles, “My journey” | `about` |
| Skills heading / skill cards | `skillsSection` / `skills` |
| Experience heading / jobs | `experienceSection` / `experience` |
| Apps heading, intro, stats, disclaimer | `work` |
| Apps grouped by company (icons, screenshots, App Store links) | `companies` |
| Achievements heading / award / education | `achievementsSection` / `awards` / `education` |
| Contact heading, form labels, quick subjects | `contact` |

Files:

- **Résumé** — replace `public/Ponn_Babu_Resume.pdf` (or point `profile.resume` at a new file in `public/`).
- **Photo** — replace `public/profile.jpg` and `public/profile.webp`; the small round photo is `public/avatar.jpg`.

`src/data/profile.ts` only describes the shape of the JSON (TypeScript types) — you don't need to edit it unless you add a brand-new field.

## Features

Loading animation · floating glass navbar (Apple-style menu on phones) · four Xcode themes (remembered) · hero portrait with 3D app icons · Xcode window with typed Swift code and an iPhone preview · interactive bento skill cards · scroll-linked experience timeline · project cards with shared-element detail modal · validated contact form (opens the visitor's mail app — no backend needed) · copy-email button · SEO meta, Open Graph and JSON-LD Person schema · custom favicon · keyboard & screen-reader friendly, respects Reduce Motion.

App icons and screenshots are loaded from Apple's App Store CDN (`is1-ssl.mzstatic.com`) using the URLs from each app's public listing. If an image ever fails to load, a branded gradient placeholder is shown instead. To self-host them, download the URLs into `public/apps/` and point `icon` / `screenshots` at the local paths.

## Structure

```
src/
  content/content.json    ← ALL text & data — edit this
  data/profile.ts         ← TypeScript types for content.json
  data/themes.ts          ← the four Xcode themes (colours in themes.css)
  components/             ← one component per section + shared UI
  hooks/                  ← useTheme, useActiveSection
  lib/                    ← Swift syntax highlighter, embed flag
public/                   ← photo, avatar, résumé PDF, favicon, robots.txt
```

<div align="center">

# CodeLink Website

**Official website of CodeLink, a software company building websites, mobile apps and custom systems, and supporting engineering students with graduation projects and academic work.**

Bilingual (Arabic / English) · Static · Zero dependencies

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Internationalization](#internationalization)
- [SEO and GEO](#seo-and-geo)
- [Deployment](#deployment)
- [Browser Support](#browser-support)
- [License](#license)

---

## Overview

A fast, accessible, dependency-free static website that presents CodeLink's two service tracks:

- **Businesses**: websites and online stores, mobile apps, custom systems and APIs, professional portfolios.
- **Students and researchers**: graduation projects, assignment and course explanations, research and training, course and lab projects.

There is no build step, no framework and no package manager: open `index.html` and it runs.

## Features

- **Bilingual interface** with a one-click Arabic / English switcher, automatic RTL / LTR direction and per-language typography.
- **Persistent language choice** stored in `localStorage`.
- **Responsive, mobile-first layout** with a collapsible navigation menu and a connected process stepper that stacks on small screens.
- **Dark mode** via `prefers-color-scheme`.
- **Real-time 3D hero** (canvas particle field, wireframe shapes, card tilt) with graceful fallbacks: paused when off-screen, reduced on small devices, and fully static under `prefers-reduced-motion`.
- **Direct contact actions**: email (opens a ready-to-send message) and WhatsApp (pre-filled message in the active language), with a visible fallback if a device blocks them.
- **Accessible FAQ** built on native `<details>` elements.
- **Progressive enhancement**: the default Arabic content is plain HTML and stays readable without JavaScript.

## Tech Stack

| Layer      | Technology                                        |
| ---------- | ------------------------------------------------- |
| Markup     | HTML5 (semantic)                                  |
| Styling    | CSS3 (custom properties, Grid, Flexbox)           |
| Behavior   | Vanilla JavaScript (ES6+), Canvas 2D              |
| Typography | Cairo (Arabic), Inter (English) via Google Fonts  |
| Hosting    | Any static host (GitHub Pages, Cloudflare Pages)  |

## Project Structure

```
CodeLink/
├── index.html        # Page structure and default (Arabic) content
├── robots.txt        # Crawler directives (search and AI crawlers)
├── sitemap.xml       # Sitemap for search engines
├── llms.txt          # Plain-text summary of the company for AI assistants
├── README.md
├── css/
│   └── style.css     # Theming, dark mode, responsive layout
├── js/
│   ├── i18n.js       # ar / en dictionaries and language switching
│   ├── main.js       # Mobile menu, contact buttons, footer year
│   └── motion.js     # 3D hero, scroll reveal, card tilt
└── assets/
    └── images/       # Logos and static images
```

## Getting Started

```bash
git clone https://github.com/Zain-Wahbi/CodeLink.git
cd CodeLink
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). You can also open `index.html` directly in a browser.

> Fonts load from Google Fonts, so an internet connection is needed for the intended typography.

## Configuration

| What                   | Where                                             |
| ---------------------- | ------------------------------------------------- |
| WhatsApp number        | `WHATSAPP_NUMBER` in `js/main.js` (digits only, international format) |
| Contact email          | `EMAIL` in `js/main.js` and the `mailto:` links in `index.html`       |
| Site URL (canonical)   | `index.html` (`canonical`, `og:url`, JSON-LD), `sitemap.xml`, `robots.txt`, `llms.txt` |
| Texts and translations | `js/i18n.js`                                      |

## Internationalization

Every translatable string lives in `js/i18n.js` as two dictionaries, `ar` and `en`, and elements in `index.html` bind to them through attributes:

| Attribute                        | Purpose                                   |
| -------------------------------- | ----------------------------------------- |
| `data-i18n`                      | Replaces the element's text               |
| `data-i18n-html`                 | Replaces inner HTML (nested markup)       |
| `data-i18n-aria` / `-alt` / `-meta` | Localizes ARIA labels, alt text, meta tags |

**To add or edit a string:** add `data-i18n="your.key"` to the element, then define `your.key` in both dictionaries.

## SEO and GEO

- Localized `<title>`, meta description, Open Graph and Twitter Card tags.
- `canonical` URL and absolute social image URLs.
- JSON-LD structured data: `Organization`, `WebSite`, `ProfessionalService` (all services) and `FAQPage` (answers match the visible text).
- `robots.txt` and `sitemap.xml` for crawling and indexing.
- `llms.txt`: a concise, factual summary written for AI assistants and answer engines.
- Clear heading hierarchy, descriptive alt text, and self-contained, quotable definitions of what the company does.

After changing the site URL, update every file listed under [Configuration](#configuration) and resubmit the sitemap in Google Search Console.

## Deployment

The site is fully static: publish the repository root.

### Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select this repository, branch `main`.
3. Leave the build command and output directory empty.
4. Deploy. Every push to `main` redeploys automatically.

### GitHub Pages

**Settings → Pages → Deploy from a branch → `main` / `(root)`**.

## Browser Support

Latest versions of Chrome, Edge, Firefox and Safari, on desktop and mobile.

## License

© CodeLink. All rights reserved.
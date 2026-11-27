# CodeLink Website

The official website of **CodeLink**, a software company building tailored technical solutions and mentoring students on their graduation projects and career-readiness work.

A lightweight, bilingual (Arabic / English), dependency-free static site built with vanilla HTML, CSS, and JavaScript.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Internationalization (i18n)](#internationalization-i18n)
- [Deployment](#deployment)
- [Browser Support](#browser-support)
- [License](#license)

---

## Overview

The site presents CodeLink's services, answers common questions, and gives visitors a direct way to get in touch. It is designed to be fast, accessible, and easy to maintain: there is no build step, no framework, and no package manager required.

## Features

- **Bilingual interface**: full Arabic and English support with a one-click language switcher.
- **RTL / LTR handling**: document direction and typography switch automatically with the language.
- **Persistent preferences**: the selected language is stored in `localStorage` and restored on the next visit.
- **Responsive design**: mobile-first layout with a collapsible navigation menu.
- **Dark mode support**: theme-aware styling via CSS.
- **Progressive enhancement**: the default Arabic content is rendered in plain HTML, so the page stays readable even with JavaScript disabled.
- **SEO-ready**: localized meta tags, Open Graph and Twitter Card metadata, and JSON-LD structured data (Organization, WebSite, Services, FAQPage).
- **Zero dependencies**: no frameworks, bundlers, or runtime libraries.

## Tech Stack

| Layer      | Technology                                  |
| ---------- | ------------------------------------------- |
| Markup     | HTML5                                       |
| Styling    | CSS3 (custom properties, Flexbox, Grid)     |
| Behavior   | Vanilla JavaScript (ES6+)                   |
| Typography | Cairo (Arabic), Inter (English) via Google Fonts |

## Project Structure

```
codelink-website/
├── index.html            # Page structure and default (Arabic) content
├── robots.txt            # Crawler directives
├── README.md
├── css/
│   └── style.css         # Styles: theming, dark mode, responsive layout
├── js/
│   ├── i18n.js           # Translation dictionaries (ar / en) and language switching
│   └── main.js           # UI behavior: mobile menu, copy-to-clipboard, footer year
└── assets/
    └── images/           # Logos and static images
```

## Getting Started

No installation is required.

**Option 1: open directly**

Open `index.html` in any modern browser.

**Option 2: run a local server (recommended)**

```bash
# Python 3
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

> **Note:** Fonts are loaded from Google Fonts, so an internet connection is needed to render the intended typography.

## Internationalization (i18n)

All translatable strings live in `js/i18n.js` as two dictionaries, `ar` and `en`. Elements in `index.html` are bound to dictionary keys through `data-*` attributes:

| Attribute                                  | Purpose                                      |
| ------------------------------------------ | -------------------------------------------- |
| `data-i18n`                                | Replaces the element's text content          |
| `data-i18n-html`                           | Replaces inner HTML (for nested markup)      |
| `data-i18n-aria` / `data-i18n-alt` / `data-i18n-meta` | Localizes ARIA labels, image alt text, and meta tags |

### Adding or editing a translation

1. Add `data-i18n="your.key"` to the target element in `index.html`.
2. Define `your.key` in both the `ar` and `en` dictionaries in `js/i18n.js`.
3. Use `data-i18n-html` instead if the element contains inner markup.

Dynamic strings generated in `js/main.js` are refreshed whenever the `languagechange` event fires.

## Deployment

The site is fully static and can be hosted on any static hosting provider.

### GitHub Pages

1. Push the repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Source**, select **Deploy from a branch**, then choose `main` and `/ (root)`.
4. Save. The site will be available at `https://<username>.github.io/<repository>/`.

### Other options

Netlify, Vercel, Cloudflare Pages, or any web server capable of serving static files.

## Browser Support

Latest versions of Chrome, Edge, Firefox, and Safari, on desktop and mobile.

## License

© CodeLink. All rights reserved.
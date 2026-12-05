# CLAUDE.md

## Project overview

Static marketing site for Singularity Shift Ltd (`sshift.xyz`), a Cheltenham product studio with a local website and software service. The site uses semantic HTML, standalone CSS and a small progressive-enhancement script, with Vite for local development and build validation.

## Commands

- `npm install` — install development dependencies
- `npm run dev` — run the local Vite server
- `npm run build` — create and validate the production bundle

## Architecture

- `index.html` — SEO metadata, JSON-LD, content and semantic layout
- `styles.css` — design tokens, desktop/tablet/mobile layouts and reduced-motion handling
- `script.js` — current-year text, scrolled header state and intersection-based reveals
- `assets/` — logos, founder portrait and favicon

## Deployment

GitHub Pages publishes from `main`. Preserve the root `CNAME` file and ensure all production asset paths remain relative.

## Content rules

- Lead with the products and the Inferenco partnership. Give Cheltenham businesses a clear route to James, relevant work and an enquiry.
- Do not invent testimonials, client logos, awards or performance metrics.
- Describe Inferenco as the product partnership with Spielcrypto and link to `https://inferenco.com`. Credit Plyapp as a team we contribute to through Inferenco.
- Core services are full-stack development, Move development, mobile apps, desktop apps and custom software.
- Maintain accessible contrast, semantic landmarks, keyboard focus states and reduced-motion support.

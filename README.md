# BloomTracker: Floral Farm Management System

A clickable, front-end-only prototype of a record book for flower farms and traders in Bangladesh. It tracks workers and wages, harvest, stock and waste, buyers and orders, payments and dues, delivery, expenses and reports. Built to support **UN SDG 8.3** (decent work, productive activities and growth of small enterprises).

By Team Brookie, BRAC University. This repository is named Brookie-FloralFarm. Live demo: https://brooker.craftik.bd (self-hosted)

How to use it: see the [Manual Book](Manual%20Book.md).

## Features
- Role views: admin, manager, staff and farmer
- Dashboard, workforce and attendance, harvest, inventory, buyers, orders, payments and dues, delivery, expenses, reports and an activity log
- English and Bangla, light and dark mode, phone-first layout with a bottom bar, command search (Ctrl/Cmd+K)
- Undo toasts, form validation and gentle motion that respects Reduce Motion
- No backend: sample data is generated in the browser and saved in `localStorage`

## Self-hosted
The live demo is self-hosted: it runs from this repo in a Docker container (nginx serving the static `site/` folder) on our own server, with no third-party hosting platform or cloud backend.

## Run it
```bash
docker compose up -d      # then open http://localhost:8140
```
Or serve the `site/` folder with any static web server.

## Tech
Plain HTML, CSS and JavaScript. Fonts are self-hosted (Bricolage Grotesque, DM Sans, Inter, Noto Sans Bengali). Icons: Solar icon set. Smooth scrolling: Lenis. The SDG 8 icon is the United Nations' artwork (public domain on Wikimedia Commons); this project is not endorsed by the UN. The page uses a lily as its main flower, with gerbera, rose and chrysanthemum drawn as inline SVG.

## AI tools disclosure
This project was built with the help of Claude Code (Anthropic) for code, design and copy. The app makes no AI or external API calls at runtime.

## Licence
MIT, see `LICENSE`.

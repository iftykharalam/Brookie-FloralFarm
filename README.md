# BloomTracker: Floral Farm Management System

A working prototype of a record book for flower farms and traders in Bangladesh. It tracks workers and wages, harvest, stock and waste, buyers and orders, payments and dues, delivery, expenses and reports. Built to support **UN SDG 8.3** (decent work, productive activities and growth of small enterprises).

By Team Brookie, BRAC University. This repository is named Brookie-FloralFarm. Live demo: https://brooker.craftik.bd (self-hosted)

How to use it: see the [Manual Book](Manual%20Book.md).

## Features
- Role views: admin, manager, staff and farmer
- Dashboard, workforce and attendance, harvest, inventory, buyers, orders, payments and dues, delivery, expenses, reports and an activity log
- English and Bangla, light and dark mode, phone-first layout with a bottom bar, command search (Ctrl/Cmd+K)
- Undo toasts, form validation and gentle motion that respects Reduce Motion
- QR attendance: printable worker ID cards, a phone scanner, a "My ID card" page and a wall-mounted attendance signage (kiosk) view
- AI (Google Gemini), see below
- Sample data is generated in the browser and saved in `localStorage`; the only server part is the small AI proxy

## AI features (Gemini)
**Models (Google Gemini API):**

| Task | Model | Fallbacks if busy |
|---|---|---|
| Chat, morning briefing and snapshot cards in English | `gemini-3.5-flash-lite` | `gemini-3.1-flash-lite`, `gemini-2.5-flash-lite` |
| Anything in Bangla, AI insights, payment reminders, lender summary | `gemini-3.5-flash` | `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite` |
| Reading photos of paper registers and receipts | `gemini-3.5-flash` | `gemini-3.5-flash-lite` |

Bangla always uses `gemini-3.5-flash` because it writes clearly better Bangladeshi standard Bangla than the lite models. The models can be changed without code changes with the `AI_TEXT_MODELS`, `AI_SMART_MODELS` and `AI_VISION_MODELS` settings.

- **Ask BloomTracker:** an assistant that answers questions from the farm's own records in English or Bangla, by text or voice, and fills in records (harvest, expense, day labour, order, payment, check in or out) for the user to review and save.
- **Paper to records:** photograph a handwritten register, wage slip or receipt; the AI reads it into harvest, expense, labour and attendance records to tick and add.
- **Morning briefing** on the dashboard, **AI insights** on reports (prices, waste, seasonal planning, buyer risk, costs), **payment reminders** for buyers (copy or WhatsApp), and a **lender summary** on the Decent Work (SDG 8.3) page for access to finance.

How it stays within the free usage limits:
- The key stays on the server. `ai-api/server.js` is a small proxy with no dependencies; the browser never sees the key.
- Nothing calls the AI on its own: every call is a tap. Briefings and insights are cached for the day on the device.
- Only a compact, role-filtered summary of the records is sent (staff and farmers never send money data), with short outputs and minimal "thinking".
- Site-wide and per-visitor daily and per-minute caps, shown in the app as "AI uses left today", plus a shared answer cache.
- The light model handles most English requests; the stronger model is used only where it matters (Bangla, photos, longer write-ups).
- AI never saves anything by itself: every suggested record opens the normal form or a tick list for the user to confirm.

## Self-hosted
The live demo is self-hosted: it runs from this repo with Docker on our own server (nginx serving the `site/` folder, plus the small AI proxy), and that server is the main host. The only outside service is the Gemini API for the AI features.

Backup: if our server goes offline, a Cloudflare Worker (`cloudflare/fallback-worker.js`) serves the same site at the same address from a GitHub Pages copy (https://iftykharalam.github.io/Brookie-FloralFarm/), which GitHub rebuilds from `site/` on every push. The whole app still works from the backup, because demo data lives in the browser. The AI features need our server, so they pause until it is back.

## Run it
```bash
echo "YOUR_GEMINI_API_KEY" > ~/.config/gemini_key && chmod 600 ~/.config/gemini_key   # optional, for AI
docker compose up -d      # then open http://localhost:8140
```
Get a free key at https://aistudio.google.com. Never commit the key. Without it, serve the `site/` folder with any static web server and everything except AI works.

## Tech
Plain HTML, CSS and JavaScript. Fonts are self-hosted (Plus Jakarta Sans for English, Hind Siliguri for Bangla). Icons: Solar icon set. Smooth scrolling: Lenis. The SDG 8 icon is the United Nations' artwork (public domain on Wikimedia Commons); this project is not endorsed by the UN. The page uses a lily as its main flower, with gerbera, rose and chrysanthemum drawn as inline SVG.

## AI tools disclosure
This project was built with the help of Claude Code (Anthropic) for code, design and copy. At runtime the app's AI features call the Google Gemini API through the server proxy; AI answers can be wrong, so every AI-suggested record must be confirmed by a person.

## Licence
MIT, see `LICENSE`.

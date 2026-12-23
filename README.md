# HackAstra 1.0 — Full MERN Stack Guide

> **Kurukshetra of Code** (`कुरुक्षेत्र ऑफ कोड` · `विचार से हकीकत तक`)  
> **Organizers:** ELLUSION × GL Bajaj Group of Institutions · IEEE Student Branch `STB15661`  
> **Event Date:** Fri, 26 Feb 2027, 10:00 AM IST · Mathura, Uttar Pradesh  
> **Affiliation:** 100% Independent Hackathon

## Architecture (MERN)

- **MongoDB** (`server/src/models/`): 9 Mongoose collections (`EventConfig`, `Track`, `ScheduleItem`, `Sponsor`, `Person`, `Faq`, `Waitlist`, `SponsorInquiry`, `ContactMessage`).
- **Express.js** (`server/src/routes/`): Public read APIs (`/api/bootstrap`, `/api/tracks`, `/api/schedule`, `/api/sponsors`, `/api/people`, `/api/faqs`, `/api/health`), validated form endpoints (`POST /api/waitlist`, `/api/sponsors/inquire`, `/api/contact`), and `x-admin-key`-protected CRUD endpoints (`/api/admin/*`).
- **React + Vite** (`client/src/`): Full multi-page SPA (`react-router-dom`) preserving your exact paper-cut zine × antique-gold Arjuna logo theme.
- **Node.js** (`server/src/index.js`): Runs API with CORS, Helmet, rate limiting, and serves `client/dist` in production.

## Quick Start (Windows PowerShell)

```powershell
cd c:\Desktop\HackAstra

# 1. Copy your uploaded Arjuna logo, extract collage art from original index.html, and create server/.env
powershell -ExecutionPolicy Bypass -File .\setup_mern_assets.ps1

# 2. Install root, server, and client dependencies
npm run install:all

# 3. Edit server\.env with your MONGO_URI (local MongoDB or MongoDB Atlas) and a strong ADMIN_KEY!
notepad server\.env

# 4. Seed MongoDB with HackAstra 1.0 tracks, schedule, FAQs, and unified team placeholders
npm run seed

# 5. Start BOTH backend (http://localhost:5000) and React frontend (http://localhost:5173)
npm run dev
```

*(Even if MongoDB isn't running yet, the Express API automatically serves the built-in fallback dataset for public pages so the UI renders right away; form submissions and `/admin` require MongoDB to be connected.)*

## Routes

- `/` — Full landing page (Hero, blended Arjuna logo medallion, 3D flip clock, Marquee tapes, About/Stats/Co-hosts, 7 Tracks, Podium Prizes & Perks, Milestones, Sponsors, Team preview, Venue/Map, FAQ)
- `/team` — **Single unified contributors page** (Faculty & Patrons, Lead Organizers, ELLUSION, IEEE SB `STB15661`, Core Teams, Volunteers Wall, Mentors & Judges)
- `/tracks` — 7 tracks, searchable problem statements & 100-pt judging rubric
- `/sponsors` — Tiers, Prospectus button & live MongoDB sponsor inquiry form
- `/schedule` — Filterable 24h itinerary + `.ics` calendar export
- `/rules`, `/code-of-conduct`, `/privacy`, `/contact`
- `/admin` — Protected organizer portal (`ADMIN_KEY` from `server/.env`) to view submissions and add/delete Team, Volunteers & Sponsors live!

## Deploying to Production

- **Single server (Render / Railway / VPS):** Set build command to `npm run install:all && npm run build`, start command to `npm start`, and configure `MONGO_URI`, `ADMIN_KEY`, and `CLIENT_ORIGIN` env vars. Express serves both `/api/*` and the compiled React `client/dist`!
- **Split host (Vercel + Render):** Deploy `client/` on Vercel (with `VITE_API_URL=https://your-api.onrender.com/api`) and `server/` on Render (with `CLIENT_ORIGIN=https://hackastra.xyz`).

## Note on Earlier Files

- Your GitHub-pulled `index.html` is kept untouched at the repo root so `setup_mern_assets.ps1` can extract the embedded collage artwork safely.
- The earlier static prototype folder `website/` is unrelated to MERN and can be deleted once you verify the MERN app runs cleanly.

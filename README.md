# The Fluid Exchange — Currency Converter

A real-time currency converter that fetches live exchange rates from a public REST API and falls back gracefully to a local snapshot when offline. Built with **pure HTML, CSS, and Vanilla JavaScript** — no frameworks, no build step.

---

## Tech Stack

![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Native-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![REST API](https://img.shields.io/badge/REST_API-moneyconvert.net-00C853?style=for-the-badge&logo=json&logoColor=white)

---

## Features

- **50+ currencies** with country flag emojis and searchable custom dropdowns
- **Real-time conversion** — result updates instantly as you type (no button needed)
- **Live exchange rates** fetched from `cdn.moneyconvert.net/api/latest.json`
- **Offline fallback** — local `data/rates.json` snapshot is used if the API is unreachable
- **Swap currencies** — flip origin and destination with a single button click
- **Loading indicator** — spinner shown while rates are fetching
- **Conversion history** — last 10 conversions persisted in `localStorage`, collapsible panel
- **Error handling** — network errors display a status message in the UI (no alerts)
- **Responsive layout** — mobile-first design with Flexbox and CSS Grid

---

## Prerequisites

Just a modern web browser. No Node.js, no build tools required.

---

## How to Run

```bash
# Option 1 — Open directly in browser
# Double-click index.html

# Option 2 — Serve locally (required for fetch() to work without CORS issues in some browsers)
npx serve .
# Then open http://localhost:3000
```

> **Note:** Opening `index.html` directly via `file://` may block the external API fetch in some browsers due to CORS. Use a local server for the best experience.

---

## Project Structure

```
03-monedas/
├── index.html              # App markup (semantic HTML5, ARIA roles)
├── assets/
│   ├── css/
│   │   └── styles.css      # All styles (rem units, CSS custom properties)
│   └── js/
│       └── app.js          # Fetch logic, DOM manipulation, history management
├── data/
│   └── rates.json          # Offline fallback exchange rate snapshot
└── design/
    └── screen.png          # Original design reference
```

---

## API

| Field | Value |
|-------|-------|
| Endpoint | `https://cdn.moneyconvert.net/api/latest.json` |
| Auth required | No |
| Rate | Free, no key needed |

---

## What I Learned

This project focused on **consuming REST APIs and handling real-world network failures**:

- **Fetch API with async/await** — structuring async data loading and chaining UI state updates
- **Offline fallback strategy** — catching network errors and transparently serving a local JSON copy so the app remains usable without internet
- **Custom accessible dropdowns** — building a searchable `<ul>`-based listbox with ARIA attributes (`role="listbox"`, `aria-expanded`, `aria-haspopup`) without any UI library
- **`localStorage` for history** — serializing and deserializing structured data to persist the last 10 conversions across sessions
- **Real-time input handling** — debouncing `input` events and reacting to both amount and currency changes without a reactive framework

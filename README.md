# BELL — Beauty in Motion

Official brand documentation, live inventory ledger, storefront website, and **Chief Admin** portal for **BELL (Beauty in Motion)** — modern activewear curated for gym girls who want sculpted performance and effortless softgirl style.

---

## Quick Start

1. Open [index.html](index.html) directly in any modern browser (Chrome, Edge, Safari, Firefox), **or** serve the folder locally:
   ```powershell
   npx --yes serve "C:\Users\USER\Documents\bell project"
   ```
2. **Customer Storefront:** Browse collections, filter by category/color/availability, pick a colorway and size (`S`, `M`, `L`, `XL`), and immediately see live stock counts or clear **Out of Stock / Sold Out** labels when zero pieces remain.
3. **Chief Admin Portal:** Click **Chief Admin** in the top navigation bar (or open [admin.html](admin.html)) to update quantities, toggle sold-out status, adjust prices, or export/import inventory backups. Changes sync **instantly** to the storefront via `localStorage` (and can be exported to JSON).

> **Default Chief Admin PIN:** `2026` (changeable inside the Admin settings panel; note that client-side PIN protection is for convenience until connected to a live backend).

---

## Documentation Index

| File | Purpose |
| :--- | :--- |
| [BRAND.md](BRAND.md) | Brand identity, positioning, tone of voice, audience, slogans & campaign direction |
| [PRD.md](PRD.md) | Product requirements: storefront UX, live stock rules, out-of-stock handling & Chief Admin |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Visual language built from the two editorial templates (serif split hero + arched coffee-run hero) |
| [INVENTORY.md](INVENTORY.md) | Verified SKU-by-SKU stock ledger from `bell piictures .pdf` (101 summed / 105 cover-listed) |
| [ADMIN_GUIDE.md](ADMIN_GUIDE.md) | How the Chief updates stock, marks items sold out, manages prices & backs up data |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Technical architecture, data schema, live sync logic & backend migration roadmap |
| [CONTENT_ASSETS.md](CONTENT_ASSETS.md) | Complete index of all 14 campaign studio photos & 7 extracted PDF catalog images |

---

## Folder Structure

```text
bell project/
├── index.html                  # Editorial customer storefront
├── admin.html                  # Chief Admin stock & catalog dashboard
├── styles/
│   └── main.css                # Complete design system & responsive layouts
├── scripts/
│   ├── data.js                 # Initial verified inventory seed (from PDF)
│   ├── store.js                # Shared state, stock math, localStorage sync
│   ├── storefront.js           # Filtering, product modal, size stock, bag drawer
│   └── admin.js                # Chief Admin CRUD, bulk actions, import/export
├── assets/
│   ├── campaign/               # 14 BELL studio campaign photos (from "bell pictures/")
│   └── catalog/                # 7 high-res 1200x1200 product photos (extracted from PDF)
├── bell pictures/              # Original source campaign photos
├── bell piictures .pdf         # Original supplier order / stock PDF
└── *.md                        # Full brand & product documentation suite
```

---

## Current Stock Snapshot

- **7 Activewear Models:** `TZ5112-10`, `TZ5529`, `TZ5112-9`, `FLT2134-1`, `TZ5529-19`, `TZ8793-12`, `TZ5558`
- **Sizes:** `S`, `M`, `L`, `XL`
- **Detail-Table Verified Pieces:** **101** (`S: 28`, `M: 28`, `L: 27`, `XL: 18`)
- **PDF Cover Sheet Stated Total:** 105 (see discrepancy notes in [INVENTORY.md](INVENTORY.md))
- **Out-of-Stock Variants:** Every `0`-quantity color/size cell is locked and clearly labeled **Sold Out** on the storefront so customers can never order unavailable stock.

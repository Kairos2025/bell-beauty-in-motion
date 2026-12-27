# Product Requirements Document (PRD) — BELL Storefront & Chief Admin

## 1. Objective

Build a high-craft, editorial-grade e-commerce storefront and live inventory management console for **BELL — Beauty in Motion** so that:

1. **Customers** experience the brand through a luxury editorial aesthetic modeled on the two provided layout templates and populated with BELL's real studio campaign and catalog photos.
2. **Live Stock Transparency** ensures customers **immediately see when any item, color, or size is out of stock (`0` pieces)**—or running low (`1` piece)—directly on product cards, inside the quick-view/variant modal, and inside the shopping bag.
3. **The Chief (Admin)** can effortlessly update stock counts, mark colors/sizes sold out, adjust prices, and export/import backups from a dedicated **Chief Admin** dashboard without touching code.

---

## 2. Core User Flows

### A. Customer Storefront (`index.html`)
- **Editorial Hero (Template 1):** Full-bleed off-white split layout with oversized italic serif headline (*"Softgirls sweat too."*), editorial story copy, underlined `shop now` CTA, and full-height studio model photography.
- **Arched Campaign Banner (Template 2):** Warm cream/latte backdrop with curved SVG display text (*"THE ULTIMATE STUDIO DROP"*), centered hero visual, and script signature (*"BELL · Beauty in Motion"*).
- **Live Stock Filter Bar:** Filter by:
  - Category (`All`, `Zip Sets`, `Capri & Halter`, `Wide-Leg`, `Tennis Dress`)
  - Availability (`All Stock`, `In Stock Only`, `Low Stock (1 left)`, `Has Sold-Out Sizes`)
  - Size (`All Sizes`, `S`, `M`, `L`, `XL`) — **filters out or clearly badges models out of stock in the selected size**
  - Search by model code (e.g., `TZ5112-10`), color (e.g., `Noir`, `Bleu clair`), or name
- **Product Cards:**
  - Studio/catalog image with secondary hover view where available
  - Model SKU, editorial title, technology badge (`Seamless` / `Cut & Sew`), price
  - Interactive color swatches with live stock dot indicators
  - Inline **Size Matrix Preview (`S · M · L · XL`)** showing crossed-out / dimmed pills for **0-stock sizes**
  - Clear status badge: `In Stock`, `Low Stock`, or `Sold Out` (when total stock = 0)
- **Product Detail / Quick-View Modal:**
  - Full variant photo, SKU details, description
  - Color selector showing exact pieces remaining per colorway
  - Size selector showing exact count (`1 left`, `2 left`, or `Sold Out — None left`)
  - Disabled **Add to Bag** button whenever the chosen color+size has `0` stock
  - Optional **"Notify me on WhatsApp"** message copy/link when sold out
- **Shopping Bag Drawer:**
  - Quantity capped strictly by available live stock (cannot exceed what is in stock)
  - Live subtotal and one-click **Copy Order Summary / Send via WhatsApp** text formatted with SKU, color, size, and qty
- **Brand Lookbook Gallery:**
  - Curated editorial grid featuring **all 14 real studio photos** from `bell pictures/`

### B. Chief Admin Dashboard (`admin.html`)
- **PIN Gate:** Quick, friendly Chief login (default PIN `2026`, changeable in Settings).
- **Live KPI Bar:**
  - Total Pieces Remaining
  - In-Stock Variants
  - Low-Stock Variants (`1` left)
  - **Out-of-Stock Variants (`0` left)**
- **Interactive Stock Matrix:**
  - Every model (`TZ5112-10` … `TZ5558`) expandable or listed cleanly with each colorway row and editable `S`, `M`, `L`, `XL` numeric steppers (`-` / input / `+`).
  - One-click **"Mark Sold Out (0)"** per colorway or size.
  - One-click **"+1 Restock"** shortcut.
  - Inline **Price**, **Title**, and **Model Note** editing.
  - Search and filter (`Show Out-of-Stock Only`, `Show Low Stock`, filter by SKU).
- **Safety & Backup Controls:**
  - **Export Inventory JSON** (download backup)
  - **Import Inventory JSON** (restore backup)
  - **Reset to Original PDF Stock** (with confirmation dialog)
  - Instant **View Live Storefront** link so the Chief can verify updates immediately

---

## 3. Non-Functional Requirements

- **Zero-Build Portability:** Works immediately by opening `index.html` or serving statically with any web server.
- **Responsive Design:** Flawless UX on mobile (`375px+`), tablet (`768px+`), and desktop (`1280px+`).
- **Accessibility:** Semantic HTML, clear focus states, high-contrast typography, keyboard `Esc` closing for modals/drawers, ARIA labels on icon buttons.
- **Data Integrity:** No negative stock counts; shopping bag re-validates against live `localStorage` stock on load and checkout copy.

---

## 4. Known Data Discrepancy Flag

The supplier PDF (`bell piictures .pdf`) cover sheet reports **105 total pieces** (`S:28, M:28, L:28, XL:21`), while summing every individual model's color × size table equals **101 pieces** (`S:28, M:28, L:27, XL:18`). This storefront initializes with the **exact detail-table counts (101)** so customers never see phantom stock, and flags the 4-piece variance in [INVENTORY.md](INVENTORY.md) and inside Chief Admin for physical count verification.

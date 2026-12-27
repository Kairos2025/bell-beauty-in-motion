# Technical Architecture — BELL (Beauty in Motion)

## 1. Design Goals

- **Zero Setup:** Opens directly in any browser without Node build steps or database installs.
- **Single Source of Truth:** Both [index.html](index.html) and [admin.html](admin.html) share the same `scripts/data.js` seed and `scripts/store.js` state module.
- **Instant Live Sync:** Updates made in Chief Admin persist to `localStorage` and propagate via the browser `storage` event so even two side-by-side tabs (Storefront + Admin) update in real time.

---

## 2. Module Breakdown

| File | Responsibility |
| :--- | :--- |
| `scripts/data.js` | Immutable seed containing the 7 SKU models, exact PDF stock counts (101 pcs), color hex codes, campaign photo mappings, and store settings defaults. |
| `scripts/store.js` | State layer: reads/writes `bell_inventory_v1`, `bell_settings_v1`, `bell_bag_v1`, and `bell_admin_pin_v1` in `localStorage`. Exposes helper functions for total stock, per-size stock, low/out-of-stock classification, and JSON import/export. |
| `scripts/storefront.js` | Renders editorial hero/banner/lookbook, live stock filter bar, product grid, variant quick-view modal, size availability badges, and shopping bag drawer with WhatsApp order summary export. |
| `scripts/admin.js` | Renders PIN gate, KPI summary cards, searchable stock matrix with inline steppers, bulk mark-sold-out/restock buttons, price/title editors, settings panel, and backup controls. |
| `styles/main.css` | Shared design system implementing both visual templates, responsive CSS Grid/Flexbox layouts, stock badges, and modal/drawer transitions. |

---

## 3. Data Schema

```json
{
  "sku": "TZ5112-10",
  "name": "Zip Sculpt Shorts Set",
  "category": "Zip Sets",
  "technology": "Seamless · 无缝套装",
  "price": 45,
  "description": "High-neck zip jacket paired with sculpting bike shorts in breathable seamless knit.",
  "catalogImage": "assets/catalog/tz5112-10.jpeg",
  "hoverImage": "assets/campaign/trio-shorts-sets.jpg",
  "colors": [
    {
      "id": "bleu-clair",
      "name": "Bleu clair",
      "hex": "#4EB6EE",
      "sizes": { "S": 1, "M": 1, "L": 1, "XL": 0 }
    }
  ]
}
```

---

## 4. Stock Status Rules

| Condition | Label | Color Token | Can Add to Bag? |
| :--- | :--- | :--- | :---: |
| `qty === 0` | `Sold Out` / `None Left` | Rose Slate | **No (blocked)** |
| `qty === 1` | `Low Stock · 1 left` | Amber Ochre | Yes (max 1) |
| `qty >= 2` | `In Stock · N left` | Studio Sage | Yes (max `qty`) |

---

## 5. Production Backend Upgrade Path

When BELL is ready for online payments and multi-device public visitors:
1. Replace `scripts/store.js` storage reads/writes with **Supabase** or **Firebase Firestore** (keep the exact same schema above).
2. Move Chief Admin authentication from client PIN to proper email/password auth (Firebase Auth / Supabase Auth).
3. Add Stripe, Flutterwave, Paystack, or Mobile Money checkout webhooks that decrement `sizes[size]` atomically in a transaction.

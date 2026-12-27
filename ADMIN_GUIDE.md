# Chief Admin Guide — Updating BELL Stock

This guide explains how the **Chief (Owner / Manager)** updates inventory, marks items out of stock, adjusts prices, and keeps backups.

---

## 1. Opening the Admin Dashboard

1. Open [admin.html](admin.html) (or click **Chief Admin** in the top navigation bar of [index.html](index.html)).
2. Enter the Chief PIN:
   - **Default PIN:** `2026`
   - You can change the PIN anytime in the **Settings** bar inside the admin dashboard.

> [!NOTE]
> Because this website runs locally with zero server setup, changes are saved in your browser's `localStorage` and **immediately reflected** on the storefront in the same browser. For multi-device cloud sync, see the upgrade path in [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 2. Everyday Stock Updates

### Update a Single Size
1. Find the model (`TZ5112-10`, `TZ5529`, etc.).
2. Locate the color row (e.g., `Noir`, `Bleu clair`, `Bordeaux`).
3. Use the **−** / **+** buttons or type a number into the `S`, `M`, `L`, or `XL` field.
4. Changes auto-save immediately and update the live KPI bar at the top.

### Mark a Colorway Sold Out (0 Left)
- Click **Sold Out** on any color row to set `S`, `M`, `L`, and `XL` all to `0`.
- On the customer storefront, that colorway immediately shows **Out of Stock / None left** and disables **Add to Bag**.

### Restock a Colorway
- Click **+1 All** to add 1 unit to each size (`S`, `M`, `L`, `XL`), or edit individual sizes manually.

### Filter for Empty or Low Stock
- Use the filter chips at the top of the Admin dashboard:
  - **All Models**
  - **Has Out-of-Stock**
  - **Low Stock (1 left)**
  - **Completely Sold Out (0)**

---

## 3. Updating Prices & Display Details

- Each model header lets you update:
  - **Price** (currency symbol configurable in Settings, default `$` / editable to `USD`, `EUR`, `XOF`, `FCFA`, etc.)
  - **Product Title**
  - **Short Editorial Note**
- Changes instantly reflect on the storefront product cards and quick-view modal.

---

## 4. Backups & Safety

- **Export JSON:** Downloads a timestamped backup file (e.g., `bell-inventory-2026-12-27.json`) containing every SKU, price, color, and size count.
- **Import JSON:** Restores inventory from a previously exported backup file.
- **Reset to PDF Default:** Reverts all counts back to the original verified `bell piictures .pdf` inventory (101 pieces). A confirmation prompt prevents accidental resets.

# Design System — BELL (Beauty in Motion)

The visual direction translates **both** WhatsApp reference templates directly into a cohesive, responsive editorial storefront.

---

## 1. Template Translation

### Template 1 — *Softgirls sweat too* (Primary Editorial Split Hero)
- **Layout:** Asymmetric 2-column composition on pure soft studio white (`#F6F5F2`).
- **Typography:** Large high-contrast editorial **italic serif** headline (`Cormorant Garamond`, `font-style: italic`, tight `-0.03em` tracking, crisp `#141210` ink).
- **Body Copy:** Short, poetic italic serif paragraphs stacked neatly on the left, ending with a minimal **underlined lowercase CTA** (`shop now`).
- **Imagery:** Full-height studio model positioned on the right, seamlessly integrated into the light studio background.

### Template 2 — *The Ultimate Coffee Run* (Curved Editorial Campaign Banner)
- **Layout:** Centered showcase framed by a soft warm stone/latte studio gradient (`#EAE6DF` → `#DDD6CB`).
- **Typography:** Clean **arched SVG uppercase sans-serif** headline (`Plus Jakarta Sans` / `DM Sans`) wrapping over the top of the model, paired with a warm butter-vanilla accent word (`#F2E4B5`), bold tracked wordmark (`BELL`), and delicate script subtitle (*Beauty in Motion*).
- **Imagery:** Warm neutral studio photography centered underneath the typography arc.

---

## 2. Typography

```css
--font-sans:  'Montserrat', system-ui, -apple-system, sans-serif; /* Official Brand Book font */
--font-serif: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; /* Template 1 hero italic accent */
--font-mono:  'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
```

| Style | Font | Size | Weight | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Hero Display | Serif Italic | `clamp(3.2rem, 7vw, 6.2rem)` | 500 | Line-height `0.93`, tracking `-0.03em` |
| Arched Banner | Sans Uppercase | SVG path | 600–800 | Tracking `0.18em` |
| Section Title | Serif Italic | `clamp(2rem, 4vw, 3.2rem)` | 500 | Editorial contrast |
| Product Title | Sans | `0.98rem` | 600 | Crisp, scannable |
| SKU / Stock | Mono / Sans | `0.72rem` | 600 | Uppercase, tabular numerals |
| Body Copy | Serif Italic / Sans | `0.95–1.05rem` | 400 | Line-height `1.6` |

---

## 3. Color Tokens (Official Brand Book 2027)

- **Official Palette:**
  - `--bell-espresso: #4A2412` (logo, text, hero fabric, footer)
  - `--bell-cocoa: #8A5A3C` (accents)
  - `--bell-sand: #D9C3A5` (soft fabric, pattern, warm highlights)
  - `--bell-cream: #F3ECE2` (backgrounds)
  - `--bell-black: #141110` (performance basics)
- **Stock Semantic States (High Clarity):**
  - `--stock-in-bg: #E7F3EC`, `--stock-in-fg: #1D5C3B`
  - `--stock-low-bg: #FCF0DF`, `--stock-low-fg: #9A5512`
  - `--stock-out-bg: #F9E6E6`, `--stock-out-fg: #962626`

---

## 4. Out-of-Stock UI Standards

Never leave customers guessing whether an item is available:

1. **Out-of-Stock Size Pill:** Dashed border, muted `#F3F1ED` background, `#9B938A` text, **diagonal strikethrough** (`line-through`), and tooltip *"Sold out — 0 left"*.
2. **Sold-Out Colorway Badge:** Clear pill reading `0 left · Sold Out` inside the product modal and Chief Admin.
3. **Low Stock Indicator:** When `qty === 1`, display an amber dot and `1 left` badge so shoppers understand scarcity.
4. **Full Model Sold Out:** When all sizes across all colors hit `0`, the product image subtly softens (`opacity: 0.78`) and shows a crisp dark/rose `Sold Out` stamp across the top-left corner.
5. **Disabled CTA:** The `Add to Bag` button visually transitions to muted neutral reading `Out of Stock — None Left` and prevents adding zero-stock items.

---

## 5. Layout, Elevation & Motion

- **Max Container Width:** `1360px` with generous breathing room (`clamp(1rem, 4vw, 3rem)` side gutters).
- **Border Radius:** Minimal editorial geometry (`2px–4px` on photos/buttons, `999px` only on swatches, status pills, and icon chips).
- **Shadows:** Ultra-subtle ambient lift only on floating modals, drawers, and sticky nav bars.
- **Transitions:** Smooth `220ms cubic-bezier(0.22, 1, 0.36, 1)` on hover zoom, drawer slide-in, and modal reveal.

# BhotAala Tech — design contract

Horizon 4.5.0, customised for a dark, premium tech storefront (Pakistan, COD, PKR, mobile-first).
This file records the tokens and rules every change must follow. Values live in theme
settings, not in CSS. Where a value has no native Horizon setting, it lives in the
**Brand** or **WhatsApp** setting groups (`config/settings_schema.json`) and reaches CSS via
`snippets/brand-styles.liquid`.

## Success criterion

A first-time visitor on a mid-range Android phone understands within 3 seconds **what is
sold, what it costs, that Cash on Delivery is available, and how to order**.

## Colour tokens (light scheme, December 2026)

Clean white base, cool grey bands, deep-ink contrast bands, lime for every call to action.

| Token | Hex | Source setting | Use |
|---|---|---|---|
| Background | `#FFFFFF` | `color_palette.background` | Page, product cards, drawers, inputs |
| Surface | `#F3F5F7` | `color_palette.color1` | Hero and category bands, PDP trust box |
| Border | `#E4E7EB` | `color_palette.color2` | 1px card and divider lines |
| Ink | `#111315` | `color_palette.foreground` | Text; announcement bar, featured product, newsletter and footer bands |
| Muted text | `#5C6370` | `brand_muted_color` | Captions, subtitles, struck-through prices (6:1 on white) |
| **Accent** | `#A3FF12` | `brand_accent_color`, button settings | Primary buttons, trust band, heading pills, quick add, selected variant |
| Text on accent | `#111315` | `brand_on_accent_color` | Always dark text on lime |
| Accent text | `#3F6212` | `brand_accent_text_color` | Eyebrows, brand labels, highlighted heading word, sale price, focus ring |
| Sale badge | `#D7261E` / white | badge settings | Sale badges |
| Urgency / Success / Error | `#B45309` / `#15803D` / `#C81E1E` | Brand settings | Stock and form states |
| WhatsApp | `#25D366` + `#0A0A0A` text | WhatsApp settings | WhatsApp buttons only |

Lime is a fill colour only. As text on white it is 1.2:1, so lime-family text uses **Accent text**.
On ink bands, eyebrows use lime and headings skip the highlighted word.

## Typography

- Headings: **DM Sans 500** (`dm_sans_n5`), sentence case. H1 48 · H2 40 · H3 32 · H4 20.
  Mobile (with **Brand → Compact headings on mobile**): H1 36 · H2 28 · H3 22 · H4 18.
- Buttons / accent: **DM Sans 700** (`dm_sans_n7`), sentence case, pill shaped.
- Body: **Inter 400** (`inter_n4`), 16px. Eyebrows: subheading font, 12px uppercase, loose tracking.
- Prices: tabular numerals.

## Shape, spacing, motion

- Radius: buttons pill (40px); cards 10px (white, 1px border, 8px padding); inputs 8px; badges pill.
- Spacing: 8px scale; sections 64–96px desktop, 40–56px mobile.
- Motion: 150–200ms ease-out. Card hover = lift + second image; primary buttons carry a soft lime shadow.
  No auto-rotation on mobile. `prefers-reduced-motion` disables transitions.
- Only decoration allowed: optional 2–3px lime divider line.

## Content and claims rules

- Never write "Official", "Authorized dealer" or "Authorized Logitech retailer". Use **"100% Original"**.
- "Open parcel / check before pay" is opt-in only.
- No fake reviews, fake "sold today" counters or fake countdowns. Urgency only from real inventory
  or a merchant-set timer.
- All copy, images, links, products, collections and menus are editable in the theme editor.
- Prices always go through `| money`. "Save" amounts render only when positive.

## Accessibility

WCAG AA contrast (4.5:1 text), lime focus ring on every focusable element, `aria-label` on
icon-only buttons, 44px minimum tap targets, reduced-motion respected.

## Decisions made while building

- **Highlighted word:** make one word **bold** (or *italic*) inside a heading and it renders
  in the accent text colour (`brand-styles.liquid`). Use at most one per heading.
- **WhatsApp buttons:** `#25D366` with **dark text** (`#0A0A0A`, 9.98:1). White on WhatsApp green
  is only 1.98:1 and fails WCAG AA; the text colour is still a setting if you prefer white.
- **Featured product** sits on an ink band so the lime buttons are the brightest thing on screen.
- **Sticky add-to-cart** is mobile-only (Brand → setting); the floating WhatsApp button lifts above it.
- **Mobile headings** are compacted by a Brand setting because Horizon's fluid scale can't reach
  36px H1 on phones with a 40px H2.

## Custom building blocks (all editor-configurable)

| File | Purpose |
|---|---|
| `blocks/whatsapp-order.liquid` | WhatsApp button; prefilled product/variant/price/URL on products |
| `blocks/trust-badges.liquid` | COD / Original / Warranty (`custom.warranty`) / Replacement / Delivery |
| `blocks/savings.liquid` | "Save Rs. X" pill, only when compare-at > price |
| `blocks/countdown.liquid` | Optional real deal timer, off by default, self-removing |
| `blocks/key-features.liquid` | Bullets from `custom.key_features` |
| `blocks/spec-table.liquid` | Spec table from `custom.specs` (JSON or `Label: Value` lines) |
| `blocks/metafield-text.liquid` | Any product metafield by key; used for in-the-box, compatibility, card spec |
| `blocks/breadcrumb.liquid` | Home / Collection / Product |
| `snippets/brand-styles.liquid` | Brand CSS variables and global accent rules |
| `snippets/whatsapp-url.liquid`, `whatsapp-float.liquid`, `header-contact.liquid`, `cart-extras.liquid` | WhatsApp links, floating button, header/drawer contact, cart extras |
| `assets/variant-refresh.js`, `assets/countdown.js` | Variant-aware re-render; countdown ticker |

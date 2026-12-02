# BhotAala Tech — design contract

Horizon 4.5.0, customised for a dark, premium tech storefront (Pakistan, COD, PKR, mobile-first).
This file records the tokens and rules every change must follow. Values live in theme
settings, not in CSS. Where a value has no native Horizon setting, it lives in the
**Brand** or **WhatsApp** setting groups (`config/settings_schema.json`) and reaches CSS via
`snippets/brand-styles.liquid`.

## Success criterion

A first-time visitor on a mid-range Android phone understands within 3 seconds **what is
sold, what it costs, that Cash on Delivery is available, and how to order**.

## Colour tokens

| Token | Hex | Source setting | Use |
|---|---|---|---|
| Background | `#0A0A0A` | `color_palette.background` | Page background (never pure `#000`) |
| Surface 1 | `#141414` | `color_palette.color1` | Cards, product media, trust tiles |
| Surface 2 | `#1C1C1C` | `color_palette.color3` | Inputs, drawers, popovers |
| Border | `#2A2A2A` | `color_palette.color2` | 1px hairlines |
| Border strong | `#3A3A3A` | `color_palette.color4` | Secondary button border |
| Text primary | `#F5F5F5` | `color_palette.foreground` | Headings, body |
| Text secondary | `#A1A1A1` | (theme opacity tokens) | Meta, captions |
| Text muted | `#8A8A8A` | `brand_muted_color` | Minimum grey. Never darker |
| **Accent** | `#A3FF12` | `color_palette.color5` + `brand_accent_color` | Primary CTA, sale price, selected, focus ring |
| Accent hover | `#B8FF4D` | derived | + glow `0 0 24px rgba(163,255,18,.35)` |
| Text on accent | `#0A0A0A` | `brand_on_accent_color` | **Black on lime only** |
| Accent on light | `#4D7C0F` | — | Only if a light section is ever added |
| Urgency | `#FFB020` | `brand_urgency_color` | Low stock |
| Success | `#3DDC84` | `brand_success_color` | In stock |
| Error | `#FF4D4F` | `brand_error_color` | Errors |
| WhatsApp | `#25D366` | `whatsapp_color` | WhatsApp buttons only |

Lime covers ~5–10% of any screen. One lime word per headline at most.
Lime on white is 1.24:1 — never use it on a light background.

## Typography

- Headings: **Archivo 800** (`archivo_n8`). H1/H2 uppercase, tight tracking.
- Accent / buttons: **Archivo 700** (`archivo_n7`), 14px, uppercase.
- Body: **Inter 400** (`inter_n4`), 16px, line-height 1.6.
- Subheading / eyebrows: **Inter 600** (`inter_n6`), 12–13px uppercase, +0.12em (`.eyebrow` utility).
- Prices and specs: `font-variant-numeric: tabular-nums`.
- Scale (desktop): H1 56 · H2 40 · H3 32 · H4 20 · H5 14 · H6 12.
  Mobile (with **Brand → Compact headings on mobile**): H1 36 · H2 28 · H3 22 · H4 18.

## Shape, spacing, motion

- Radius: buttons **10px** everywhere; cards 12px; inputs 8px; badges pill; product media 12px on `#141414`.
- Spacing: 8px scale; sections 64–96px desktop, 40–56px mobile.
- Motion: 150–200ms ease-out. Card hover = 1px lime border + soft glow, second image on rollover.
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
  in lime (`brand-styles.liquid`). Use at most one per heading.
- **WhatsApp buttons:** `#25D366` with **dark text** (`#0A0A0A`, 9.98:1). White on WhatsApp green
  is only 1.98:1 and fails WCAG AA; the text colour is still a setting if you prefer white.
- **Deal of the week** uses a `#141414` band, not a lime band, so lime sale prices stay readable.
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

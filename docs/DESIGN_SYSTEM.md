# HARLEN WEST — frontend design system

## Brand assets

- `public/brand/source-wordmark-01.png`: the original uploaded composite wordmark asset.
- `public/brand/wordmark-navy.png`: pixel-exact **wordmark lettering crop** from the supplied composite, without the flag/device or lower strip.
- `public/brand/wordmark-ivory.png`: the same letterform alpha silhouette recoloured ivory for use over dark imagery. **The shapes are not re-typeset.**
- `public/brand/signature-device.png`: supplied separate device, unmodified.
- `public/brand/monogram-provisional.png`: supplied HW monogram source. The original `monogram-study.png` treatment appears in the Point of View editorial section. The supplied wordmark is the primary logo.

## Palette

| Name | HEX | Usage |
| --- | --- | --- |
| Midnight Navy | `#081F3A` | CTA, text, footer, feature panels |
| Deep Navy | `#071726` | Campaign overlay, footer |
| Warm Ivory | `#F7F2E8` | Primary light brand colour |
| Ivory Soft | `#FBF8F3` | Commerce page backgrounds |
| Gold | `#B68B58` | Subtle accent rules and typography |
| Oxblood | `#7A2131` | Occasional accent; signature device |
| Charcoal | `#2E2E30` | Secondary text |

## Type and spacing

Editorial display: **Cormorant Garamond** with Georgia fallback. Functional UI: **DM Sans** with Arial fallback. The production wordmark is supplied artwork and not generated from either font.

- Massive serif editorial headlines, few small supporting labels.
- Compact sans-serif labels and a restrained headline-to-action hierarchy.
- Generous ivory whitespace between retail-focused sections.
- Subtle 1px gold/divider accents, never decorative overload.
- Reduced-motion preference respected.

## Design intentions

The homepage is cinematic with a large shirt-focused image, while the shopping pages use calmer ivory surfaces. Five product families are organized as a curated assortment, with **one card per shirt design** and colourway swatches on the card. The header displays only the primary wordmark; no coloured line or device in the hero navigation.

## Accessibility and mobile

- Visible focus states, semantic links/buttons and real `aria-label`s on icon controls.
- Product colour buttons include readable names and selected state.
- Size is required explicitly before demo add-to-bag.
- Header/menu/search/bag overlays respond to Escape.
- Responsive layout targets 1440px and 390px first, with intermediate adaptation.

Before launch, complete WCAG AA audit, real smartphone browser checks and screen-reader testing in the deployed runtime.

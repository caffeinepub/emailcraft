# Design Brief

## Direction

EmailCraft — premium, mobile-first email composition tool with refined productivity focus and sophisticated depth treatment.

## Tone

Clean minimalism with intentional layering — every surface (header, card, footer) has deliberate elevation and visual separation to avoid flat, prototype-like appearance.

## Differentiation

Dual-theme parity (light/dark) with context-aware depth: white cards on white background use subtle 0.5px borders; dark theme uses elevated card shadows to create visual relief. Smooth, purposeful animations on interactive elements (tabs, buttons, compose actions).

## Color Palette

| Token      | OKLCH             | Role                           |
| ---------- | ----------------- | ------------------------------ |
| background | 0.99 0 0 / 0.13 0.025 255 | Light/dark mode base           |
| foreground | 0.13 0.025 255 / 0.96 0.008 250 | Text hierarchy                |
| card       | 0.98 0.004 250 / 0.17 0.025 258 | Elevated surfaces             |
| primary    | 0.26 0.075 258 / 0.65 0.13 258 | Deep navy (CTAs, nav, active) |
| accent     | 0.78 0.16 65 / 0.75 0.14 65 | Warm amber (highlights, focus) |
| muted      | 0.95 0.006 250 / 0.2 0.025 258 | Subtle backgrounds, disabled   |

## Typography

- Display: Bricolage Grotesque — hero headlines, section headers, bold accent type
- Body: Plus Jakarta Sans — all body copy, labels, interactions
- Scale: hero `text-4xl font-display font-700`, h2 `text-2xl font-display font-600`, label `text-sm font-body font-500`, body `text-base font-body font-400`

## Elevation & Depth

Light theme uses minimal shadows with 0.5px borders on cards; dark theme uses elevated shadows (`shadow-elevated`) to create depth between card and background. No blur orbs or decorative effects — depth is functional and restrained.

## Structural Zones

| Zone    | Light Background | Dark Background | Border                  | Notes                                  |
| ------- | ---------------- | --------------- | ----------------------- | -------------------------------------- |
| Header  | 0.99 0 0 (white) | 0.15 0.022 258  | `border-b` subtle       | Theme toggle, branding, sticky         |
| Content | 0.99 0 0 (white) | 0.13 0.025 255  | —                       | Section alternation via card/muted     |
| Cards   | 0.98 0.004 250   | 0.17 0.025 258  | Light: 0.91; Dark: 0.25 | Full elevation on dark mode            |
| Footer  | 0.95 0.006 250   | 0.15 0.022 258  | `border-t` subtle       | Attribution, timestamp, sticky mobile |

## Spacing & Rhythm

3-level spacing: macro (2rem section gaps), meso (1rem card padding), micro (0.5rem component internals). Alternating card backgrounds (white ↔ muted-50) create visual rhythm; mobile uses larger tap targets (min 44px), desktop uses denser layouts.

## Component Patterns

- Buttons: Primary (navy, white text, 0.3s smooth tap scale), Secondary (muted bg, dark text, outline on hover), Ghost (transparent, primary text, underline on hover)
- Cards: Rounded-lg, light shadow on light theme, elevated shadow on dark theme, consistent padding hierarchy (p-4 / p-6)
- Tabs: Bottom mobile bar with active pill (bg-primary/10), desktop sidebar with highlight bar on left edge

## Motion

- Entrance: Fade + 0.2s ease-out on card load, staggered 50ms per item
- Hover: Scale 1.02 + color shift on buttons (0.15s cubic-bezier), border/shadow enhancement on interactive cards
- Decorative: Smooth theme toggle (0.3s cross-fade), floating compose FAB pulse on mobile

## Constraints

- No gradients on text — use semantic color tokens only
- No arbitrary Tailwind colors — always use design system tokens
- Safe-area insets for iOS — padding-bottom env(safe-area-inset-bottom)
- Dark mode must maintain AA+ contrast; tune lightness, not opacity

## Signature Detail

Bottom navigation bar on mobile with labeled tabs and prominent active indicator pill — eliminates ambiguity about current location and reduces mental load in mobile-first UX.

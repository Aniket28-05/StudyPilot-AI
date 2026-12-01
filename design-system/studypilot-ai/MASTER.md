# StudyPilot AI — Master Design System

> **Precedence Rule:** When designing or updating a specific page, check `design-system/studypilot-ai/pages/[page-name].md` first.
> Page-level rules override this Master file where specified; all other tokens, components, and accessibility rules come from `MASTER.md`.

---

**Project:** StudyPilot AI (Smart Learning Companion for Students)  
**Design Direction:** Scholarly Editorial Workspace — Minimal, Flat Swiss Precision + Editorial Grid  
**Framework Stack:** React 19 + TypeScript + Tailwind CSS v4 + Lucide React  
**Last Updated:** 2026-12-01

---

## 1. Visual Identity & Core Principles

1. **Calm Academic Authority:** Warm, paper-like surfaces (`#F7F5EF`, `#FFFFFF`) reduce eye strain during long study sessions while Forest Green (`#233D32`) anchors focus and primary actions.
2. **Flat Structural Precision:** Use crisp `1px solid #E8E6DE` hairlines and subtle tonal separation (`#FAF8F3` vs `#FFFFFF`) instead of neon glows, dark-glass gradients, or heavy drop shadows.
3. **Zero Generic AI Chrome:** No decorative browser traffic-light dots, no random floating blobs, no multi-hue gradients, and no emoji icons in UI controls or badges.
4. **Restrained, Purposeful Motion:** Short `150ms–220ms` color/border/opacity transitions (`ease-out`) with zero layout-shifting hover scale/translate jumps and full `prefers-reduced-motion` compliance.

---

## 2. Color Palette & WCAG AA Contrast Matrix

### Core Palette Tokens

| Role | Name | Hex | CSS Variable | Approved Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas** | Warm Ivory | `#F7F5EF` | `--color-ivory` | Main app background, login/landing canvas |
| **Surface** | Pure White | `#FFFFFF` | `--color-surface` | Primary cards, sidebar, topbar, modals, inputs |
| **Subtle Surface** | Soft Paper | `#FAF8F3` | `--color-surface-subtle` | Secondary nested panels, table/list rows, empty states |
| **Sand Accent** | Soft Sand | `#E9DFC9` | `--color-sand` | Subtle pill backgrounds (`#F4EFE6`), chart tracks |
| **Primary Brand** | Forest Green | `#233D32` | `--color-forest` | Primary CTAs, active nav item, progress fills, key headers |
| **Primary Hover** | Deep Forest | `#304D3F` | `--color-forest-deep` | Primary button hover state |
| **Secondary Accent** | Sage Green | `#91A995` | `--color-sage` | Focus rings (`rgba(145,169,149,0.28)`), subtle hover borders, secondary chart bars (non-text only) |
| **Highlight Accent** | Terracotta | `#D98C68` | `--color-terracotta` | Notification dots, streak accents, exam/high-priority indicator borders/icons |
| **Terracotta Ink** | Deep Terracotta | `#A35733` | `--color-terracotta-ink` | Accessible text on `#FAF1EC` tint (`4.75:1`) |
| **Primary Text** | Charcoal Ink | `#252A27` | `--color-text-primary` | Headings, body copy, metric values, input text |
| **Secondary Text** | Muted Olive Slate | `#5B625A` | `--color-text-secondary` | Captions, timestamps, metadata, labels, inactive nav |
| **Hairline Border** | Warm Stone | `#E8E6DE` | `--color-border` | Card edges, dividers, input borders |

### Verified Contrast Guardrails (WCAG 2.1 AA)

* **Normal Text (`>= 4.5:1`):**
  * `#252A27` on `#FFFFFF` = **14.59:1** (AAA)
  * `#252A27` on `#F7F5EF` = **13.38:1** (AAA)
  * `#5B625A` on `#FFFFFF` = **6.29:1** (AA/AAA)
  * `#5B625A` on `#FAF8F3` = **5.92:1** (AA)
  * `#5B625A` on `#F7F5EF` = **5.77:1** (AA)
  * `#FFFFFF` on `#233D32` = **11.76:1** (AAA)
  * `#FFFFFF` on `#304D3F` = **9.30:1** (AAA)
  * `#233D32` on `#EBF0EC` = **10.20:1** (AAA)
  * `#A35733` on `#FAF1EC` = **4.75:1** (AA)
* **Forbidden Text Pairings:**
  * Never place `#FFFFFF` text on `#D98C68` (`2.66:1` — fails AA). Use `#FAF1EC` background with `#A35733` text/borders or `#252A27` ink on `#D98C68` (`5.49:1`).
  * Never use `#91A995` (Sage) for body text (`2.53:1` on white). Use `#91A995` strictly for borders, tracks, chart fills, and decorative strokes.

---

## 3. Typography System

* **Heading Font:** `'Plus Jakarta Sans', system-ui, sans-serif` (weights `600`, `700`, `800`)
* **Body & Interface Font:** `'Inter', system-ui, sans-serif` (weights `400`, `500`, `600`)
* **Monospace (Code & Formulas):** `ui-monospace, SFMono-Regular, Menlo, monospace`
* **Google Fonts Import:**
  `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap`

### Type Scale & Hierarchy

| Token / Role | Font | Size / Line-Height | Weight | Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | Plus Jakarta Sans | `32px–48px` / `1.15` | `800` | `-0.025em` | Landing hero headline only |
| **Page Title (`h1`/`h2`)** | Plus Jakarta Sans | `22px–24px` / `1.25` | `700` | `-0.02em` | Consistent `PageHeader` across modules |
| **Section Title (`h3`)** | Plus Jakarta Sans | `16px–18px` / `1.35` | `700` | `-0.015em` | Card headers & modal titles |
| **Card Subhead (`h4`)** | Plus Jakarta Sans | `14px` / `1.4` | `600` | `-0.01em` | Subsection headers & list titles |
| **Body & Inputs** | Inter | `14px` (`text-sm`) / `1.55` | `400–500` | `0` | Primary reading size for chat, tasks, forms |
| **Metadata / Labels** | Inter | `12px` (`text-xs`) / `1.4` | `500–600` | `0.01em` | Helper text, badges, timestamps (floor: `11px` only for compact calendar dots) |
| **KPI / Timer Numerals** | Plus Jakarta Sans | `24px–36px` / `1.1` | `700–800` | `-0.02em` | Always apply `tabular-nums` |

---

## 4. Spacing, Layout Grid & Responsive Breakpoints

### Spacing Scale

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-1` | `4px` (`0.25rem`) | Tight icon-text or label-input gaps |
| `--space-2` | `8px` (`0.5rem`) | Minimum gap between adjacent touch targets |
| `--space-3` | `12px` (`0.75rem`) | Compact row padding, pill groups |
| `--space-4` | `16px` (`1rem`) | Standard mobile padding, stack gap (`gap-4`) |
| `--space-6` | `24px` (`1.5rem`) | Card padding (`p-6`), desktop grid gaps (`gap-6`) |
| `--space-8` | `32px` (`2rem`) | Page container padding on desktop (`lg:p-8`) |

### Responsive Breakpoints & Shell Geometry

* **Breakpoints:** `375px` (mobile), `768px` (`md` tablet), `1024px` (`lg` laptop/sidebar reveal), `1440px` (`xl` max-width `1280px` / `max-w-7xl`).
* **App Shell:**
  * Desktop (`>= 1024px`): Fixed-height sticky left sidebar (`w-64`, `256px`), sticky topbar (`h-16`, `64px`), fluid content column with `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6`.
  * Mobile/Tablet (`< 1024px`): Hamburger-triggered slide-over drawer (`max-w-xs`, `288px`) with backdrop, `Escape` close support, and zero horizontal overflow (`overflow-x-hidden`).
* **Touch Target Rule:** All interactive buttons, icon triggers, checkboxes/toggles, and filter pills must provide at least `44x44px` hit area on mobile (or `min-h-[40px]` on dense desktop controls with `gap-2` spacing).

---

## 5. Standardized Component Specs

### Buttons
* **Primary (`.editorial-btn-primary`):** `bg-[#233D32] hover:bg-[#304D3F] text-white text-sm font-semibold px-4 py-2.5 min-h-[40px] rounded-xl transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5EF] disabled:opacity-50 disabled:cursor-not-allowed`.
* **Secondary (`.editorial-btn-secondary`):** `bg-white hover:bg-[#FAF8F3] text-[#252A27] border border-[#E8E6DE] hover:border-[#91A995] text-sm font-semibold px-4 py-2.5 min-h-[40px] rounded-xl transition-colors duration-150 cursor-pointer`.
* **Destructive / Caution:** `bg-[#FAF1EC] hover:bg-[#F5E3D8] text-[#A35733] border border-[#F0D5C7] text-sm font-semibold px-4 py-2.5 min-h-[40px] rounded-xl transition-colors duration-150 cursor-pointer`.
* **Icon Button:** Explicit `aria-label`, `min-w-[40px] min-h-[40px]` (`min-w-[44px] min-h-[44px]` on mobile), subtle `#FAF8F3` hover surface.

### Cards & Surfaces
* **Default Card:** `bg-white border border-[#E8E6DE] rounded-2xl p-6 shadow-[0_1px_2px_rgba(35,61,50,0.03)]`.
* **Interactive Card / Row:** Flat hover shift only (`hover:border-[#91A995] hover:bg-[#FAF8F3] transition-colors duration-150 cursor-pointer`). No `translateY` jumps. Must use `<button>`, `<Link>`, or `role="button" tabIndex={0}` with `onKeyDown` (`Enter`/`Space`).
* **Featured Banner Card:** Solid `#233D32` with `border-[#304D3F]` and `#FFFFFF` / `#E9DFC9` text.

### Form Controls & Labels
* Every `<input>`, `<select>`, and `<textarea>` must have an associated `<label htmlFor="...">` (or `aria-label`).
* **Input Style:** `min-h-[42px] px-3.5 py-2.5 text-sm bg-white border border-[#E8E6DE] rounded-xl text-[#252A27] placeholder-[#5B625A]/70 focus-visible:outline-none focus-visible:border-[#233D32] focus-visible:ring-2 focus-visible:ring-[#91A995]/40`.

### Badges & Status Pills
* **Neutral / Subject (`Sand`):** `bg-[#F4EFE6] text-[#5B625A] border border-[#E8E6DE]`
* **Active / Class (`Forest`):** `bg-[#EBF0EC] text-[#233D32] border border-[#D1DFD4]`
* **Alert / Exam / High Priority (`Terracotta`):** `bg-[#FAF1EC] text-[#A35733] border border-[#F0D5C7]`
* Use Lucide SVG icons (`h-3.5 w-3.5`) when an icon accompanies a badge; never use emojis.

### Modals, Drawers & Toasts
* **Confirmation Modal (`ConfirmModal`):** Replaces all browser `confirm()` calls. Backdrop `bg-[#252A27]/40`, card `bg-white border-[#E8E6DE] rounded-2xl p-6 max-w-md`, `role="dialog" aria-modal="true"`, closes on `Escape` or backdrop click, visible focus ring on Cancel/Confirm.
* **Toast Notifications (`ToastProvider`):** Replaces all browser `alert()` calls. Bottom-right non-blocking stack (`aria-live="polite"`), auto-dismisses after `3.5s` with manual close button.

---

## 6. Interaction, Motion & Accessibility Rules

* **Transitions:** `150ms–220ms cubic-bezier(0.16, 1, 0.3, 1)` on color, background, border-color, and opacity.
* **Reduced Motion:** Global `@media (prefers-reduced-motion: reduce)` rule in CSS disabling keyframe animations and reducing transitions to `0.01ms`.
* **Keyboard Focus:** Never apply `outline-none` without an explicit `focus-visible:ring-2 focus-visible:ring-[#233D32]`.
* **Touch Visibility:** Action buttons (like delete trash icons) must remain visible or accessible on touch devices (`opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100`).

---

## 7. Pre-Delivery Verification Checklist

- [ ] Zero emojis used as UI icons (all replaced with Lucide React SVGs)
- [ ] All text/background pairs verified at `>= 4.5:1` (`>= 3:1` for large headings)
- [ ] Zero `alert()` or `confirm()` browser dialogs anywhere in the app
- [ ] All clickable rows/cards keyboard-operable (`Enter`/`Space`) with visible `:focus-visible` rings
- [ ] All form controls paired with `<label htmlFor>` and `min-h-[42px]`
- [ ] `prefers-reduced-motion` respected globally
- [ ] Verified at `375px`, `768px`, `1024px`, and `1440px` with zero horizontal scroll
- [ ] `tsc -b`, `oxlint`, and `vite build` pass with zero errors

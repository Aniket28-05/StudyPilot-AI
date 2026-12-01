# Settings Page Overrides

> **Route:** `/settings` (`frontend/src/pages/Settings.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Components
* **Single-Column Editorial Settings (`max-w-3xl mx-auto`):**
  1. `PageHeader` ("Preferences & System Settings")
  2. Study Notifications & Reminders card
  3. AI Companion & Planner Preferences card
  4. Save Preferences action bar
  5. Sandbox Database Reset caution card

## Page-Specific Rules
* **Live Visual Atmosphere Integration:** Connect the Visual Atmosphere `<select>` (`editorial`, `minimal`, `academic`) to CSS custom properties on `document.documentElement` (`data-theme`) so selecting a preset visibly updates subtle surface/accent tokens while maintaining WCAG AA contrast. (Normalize legacy `'dark'` default gracefully to `'editorial'`.)
* **Unified Confirmation & Toasts:** Replace `alert()` on save/reset with `ToastProvider`, and replace `confirm()` on database reset with `ConfirmModal` (`role="dialog"`).
* **Accessible Controls:** Ensure all checkboxes, time input, and theme `<select>` have proper `<label htmlFor>` / `id` and `min-h-[42px]` sizing.

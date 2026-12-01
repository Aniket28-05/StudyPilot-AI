# Login & Registration Page Overrides

> **Route:** `/login` (`frontend/src/pages/Login.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Hierarchy
* **Centered Single-Column Canvas:** Warm Ivory (`#F7F5EF`) background, subtle top return bar (`Back to Home`), centered white editorial card (`max-w-md`, `p-6 sm:p-8`).
* **Preserve Auth Flows:** Keep `auth.signIn`, `auth.signUp`, and 1-click Demo Workspace login (`alex.mercer@university.edu`).

## Page-Specific Rules
* **Accessible Inputs:** Every field (`name`, `email`, `password`) must link `<label htmlFor>` to `id`, use `min-h-[44px]` and `text-sm` (`14px`), and show clear `:focus-visible` rings.
* **Inline Error Feedback:** Render validation/auth errors inside a `role="alert"` terracotta-tinted box (`bg-[#FAF1EC] border-[#F0D5C7] text-[#A35733]`).
* **Loading State:** Disable submit and demo buttons while `loading` is true (`disabled:opacity-50 disabled:cursor-not-allowed`).

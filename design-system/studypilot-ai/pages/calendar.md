# Academic Calendar Page Overrides

> **Route:** `/calendar` (`frontend/src/pages/Calendar.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Components
* **Consistent `PageHeader`:** Title ("Academic Calendar"), subtitle ("Manage exams, lectures, deadlines, and study sessions").
* **2-Column Workspace (`lg:grid-cols-3`):**
  - Left (`lg:col-span-1`): Schedule Academic Event form + Selected Date Agenda list.
  - Right (`lg:col-span-2`): Monthly grid (`Monday` start), month navigation (`Prev`, `Current`, `Next`), and category legend.

## Page-Specific Rules
* **Mobile Calendar Responsiveness (`< 640px`):**
  - Replace `h-24` text-pill cells on narrow mobile screens with compact `min-h-[48px]` cells displaying the day number + up to 3 color-coded dots (`Terracotta` exam, `Forest` class, `Sand` deadline, `Sage` study), keeping full event titles in the Day Agenda panel right below/above.
  - On `>= 640px` (`sm:`), show `sm:h-24` cells with event title pills.
* **Zero Emoji `<select>` Options:** Remove `🚨`, `📚`, `📖`, `⏰` from the Category `<select>`; use clean labels (`Exam / Quiz`, `Class / Lecture`, `Study Session`, `Assignment Deadline`).
* **Unified Confirmation & Toasts:** Replace `alert()` with `ToastProvider` and `confirm()` with `ConfirmModal`.
* **Keyboard Operability:** Day cells must be semantic `<button>` elements with `aria-pressed={isSelected}` and clear `:focus-visible` rings.

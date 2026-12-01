# AI Study Planner Page Overrides

> **Route:** `/planner` (`frontend/src/pages/StudyPlanner.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Components
* **Consistent `PageHeader`:** Title ("AI Study Planner"), subtitle ("Generate structured multi-week syllabi and track milestone progress"), and active plan count badge.
* **2-Column Workspace (`lg:grid-cols-3`):**
  - Left (`lg:col-span-1`): Curriculum Generator form + Active Study Curricula selector list.
  - Right (`lg:col-span-2`): Active syllabus header, completion summary, and week-by-week topic checklist grid (`sm:grid-cols-2`).

## Page-Specific Rules
* **Accessible Controls:** Pair all inputs (`subject`, `durationWeeks`, `dailyHours`, `startDate`) with `<label htmlFor>` and `min-h-[42px] text-sm`.
* **Keyboard-Operable Items:** Convert clickable curriculum cards and topic checklist rows from `<div>` to semantic `<button>` elements (with inner delete button separated cleanly as a sibling or action slot).
* **Non-Blocking Feedback & Unified Modal:** Replace plan-generation `alert()` with `ToastProvider`, and use the shared `ConfirmModal` for curriculum deletion.

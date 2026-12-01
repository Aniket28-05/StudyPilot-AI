# Smart To-Do Page Overrides

> **Route:** `/todo` (`frontend/src/pages/ToDoList.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Components
* **Consistent `PageHeader`:** Title ("Smart To-Do"), subtitle ("Prioritize study obligations by urgency, duration, and deadlines").
* **2-Column Workspace (`lg:grid-cols-3`):**
  - Left (`lg:col-span-1`): Add Study Task form + Completion Velocity summary card.
  - Right (`lg:col-span-2`): Checklist header with "AI Optimize Order" action, subject filter pills, pending tasks, and expandable completed tasks.

## Page-Specific Rules
* **Zero Emoji `<select>` Options:** Remove `🔴`, `🟡`, `🟢` emojis from the Priority selector; use clean text labels (`High Priority`, `Medium Priority`, `Low Priority`) and rely on semantic priority pills (`Terracotta`, `Sand`, `Sage`) in the list.
* **Non-Blocking Feedback:** Replace `alert("Task added...")` with `ToastProvider`.
* **Touch-Friendly Actions:** Task completion toggle buttons and delete buttons must meet `min-w-[40px] min-h-[40px]` and remain accessible without hover on touch devices.
* **Typography:** Task titles at `14px` (`text-sm font-semibold`), metadata (`subject`, `duration`, `dueDate`) at `12px` (`text-xs`).

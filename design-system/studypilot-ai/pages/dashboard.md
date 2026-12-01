# Dashboard Page Overrides

> **Route:** `/dashboard` (`frontend/src/pages/Dashboard.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Sections
1. **Welcome Banner (`#233D32` Forest card):** Personalized greeting, completed-task summary, quick CTAs (`Consult AI Coach` -> `/chat`, `Review Study Plans` -> `/planner`), and Streak / Level summary pills.
2. **4-Column KPI Strip (`grid-cols-2 md:grid-cols-4`):** Weekly Average, Tasks Done, Upcoming Events, XP Velocity (all numbers `tabular-nums`).
3. **Analytics + Focus Grid (`lg:grid-cols-3`):**
   - Left (`lg:col-span-2`): Weekly Study Allocation vertical bar chart (`#233D32` for goal met, `#91A995` for in-progress, `#F4EFE6` tracks) with accessible value tooltips on hover and focus.
   - Right (`lg:col-span-1`): Pomodoro Focus Station (25m Focus / 5m Rest tabs, SVG circular progress ring reflecting `timerProgress`, start/pause/reset controls, `+50 XP` reward note).
4. **Priority Tasks & Academic Schedule (`lg:grid-cols-2`):**
   - Left: Top 4 pending tasks sorted by priority, keyboard-operable completion toggle.
   - Right: Next 3 upcoming calendar events + Study Method of the Day insight box.

## Page-Specific Rules
* **True SVG Timer Ring:** Replace the static circular border around the Pomodoro countdown with an animated SVG `<circle>` progress stroke (`stroke-dashoffset`) bound to `timerProgress`.
* **Non-Blocking Feedback:** Replace Pomodoro completion `alert()` calls with `ToastProvider` notifications (`+50 XP earned`).
* **No Nested Interactive Elements:** In Priority Tasks, make the completion checkbox button the interactive trigger (or the whole row a single `<button>`), never a `<button>` inside a clickable `<div>`.
* **Readable Scale:** Task titles and event titles use `text-sm` (`14px`); metadata uses `text-xs` (`12px`).

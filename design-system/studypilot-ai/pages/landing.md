# Landing Page Overrides

> **Route:** `/` (`frontend/src/pages/Landing.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Sections
1. **Sticky Topbar (`h-16`):** Brand logo + Sign In (secondary) + Get Started (primary CTA).
2. **Hero Split (`max-w-7xl`, 2 columns on `lg`):**
   - Left: Editorial headline (`32px–48px`), concise subcopy (`16px` max-w-xl), primary CTA ("Start Learning Free"), secondary anchor CTA ("Explore Features"), and 2 trust notes.
   - Right: Live Workspace Preview card showcasing a real Study Coach math answer and today's priority tasks.
3. **Autonomous Agents (`4-column` desktop, `2-column` tablet, `1-column` mobile):** Planner, Scheduler, Learning, Productivity.
4. **Core Capabilities (`2x2` grid):** Feature cards with Lucide icon container, title, pill tag, and description.
5. **Bottom CTA Banner (`#233D32` Forest surface):** Single focused CTA to `/login`.
6. **Minimal Editorial Footer.**

## Page-Specific Fixes & Rules
* **No Raw LaTeX:** Format the sample calculus equation in clean Unicode/HTML (`lim(x → ∞) (2x² + 5) / (3x² − 1) = 2/3`)—never expose unrendered `\lim` or `\frac` strings.
* **No Generic Window Dots:** Remove decorative macOS traffic-light circles from the hero preview card header; replace with an editorial workspace label (`Live Session Preview`).
* **Hover Discipline:** Remove `translateY` jumps on agent cards; use border/surface transitions (`150ms–200ms`).

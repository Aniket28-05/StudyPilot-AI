# Profile & Badges Page Overrides

> **Route:** `/profile` (`frontend/src/pages/Profile.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Components
* **Consistent `PageHeader`:** Title ("Profile & Badges"), subtitle ("Academic identity, study velocity, and earned honors").
* **Sections:** Identity card (with inline Edit Profile form), 3-metric milestone strip (Tasks Completed, Curriculum Topics Mastered, Active Study Tracks), and Scholastic Badges showcase (Unlocked + Upcoming).

## Page-Specific Rules
* **SVG Badge Icons (No Emojis):** Map badge IDs/titles in UI rendering to crisp Lucide icons (`Moon`, `Clock`, `CalendarCheck`, `Trophy`, `Zap`, `ShieldCheck`, `Award`) inside clean `w-11 h-11 rounded-xl` containers—preserving `mockFirebase` data compatibility while removing literal emojis from the UI.
* **Accessible Edit Form:** Pair all 4 profile edit fields with `<label htmlFor>` and `min-h-[42px] text-sm`.
* **Non-Blocking Feedback:** Replace `alert("Profile details updated...")` with `ToastProvider`.

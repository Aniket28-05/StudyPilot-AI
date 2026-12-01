# AI Chat Assist Page Overrides

> **Route:** `/chat` (`frontend/src/pages/AIChat.tsx`)  
> **Inherits:** `design-system/studypilot-ai/MASTER.md`

---

## Layout & Components
* **Desktop Split (`lg:grid-cols-4`):**
  - Left (`lg:col-span-1`): Persona selector (Study Coach, Study Buddy, Academic Scholar), New Discussion CTA, and saved session list.
  - Right (`lg:col-span-3`): Active session header, scrollable message stream, quick-prompt chips, and composer bar.
* **Mobile/Tablet (`< lg`):** Replace rigid `h-[calc(100vh-140px)]` stacking with a toggleable Sessions drawer/panel or compact collapsible selector so the message thread remains comfortable on `375px` and `768px` screens.

## Page-Specific Rules
* **Rich Academic Message Formatting:** Support bold (`**text**`), italics (`*text*`), bulleted lists, inline code (`` `code` ``), and multi-line fenced code blocks (` ``` `) in `renderFormattedContent`.
* **Readable Body Copy:** Render chat message prose at `14px` (`text-sm leading-relaxed`), never `12px` on desktop.
* **Composer Accessibility:** Bind an `aria-label` to the message `<textarea>`, retain visible `:focus-visible` ring (`ring-2 ring-[#91A995]/40`), and ensure Send button is `min-w-[44px] min-h-[44px]`.
* **Touch-Visible Delete:** Session delete buttons must be visible/reachable without hover (`opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100`).
* **Reduced Motion:** Typing indicator dots must respect `prefers-reduced-motion`.

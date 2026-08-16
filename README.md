# Delivery Exception Management Dashboard

Internal operations tool for **GreyAtom Logistics Pvt. Ltd.** that lets ops managers log, track, filter, and resolve delivery exceptions (failed/problem deliveries) from a single dashboard.

Built as a **Frontend Assignment (Version 1)** using plain HTML, CSS, and JavaScript only — no frameworks, no backend, no libraries, no `localStorage`.

---

## Files

```
delivery-exception-dashboard/
├── index.html   # Page structure: form + table + filters
├── style.css    # Corporate white/grey/blue styling
├── script.js    # DOM manipulation, validation, filtering, actions
└── README.md    # This file
```

All three files must stay in the **same folder** — `index.html` links to `style.css` and `script.js` by relative path.

## How to run

No build step or server needed.

1. Download/copy all three files into one folder.
2. Double-click `index.html` (or right-click → Open with your browser).

That's it — everything runs client-side in memory.

## Features

**Report a delivery exception**
- Delivery ID, Customer Name (required text)
- Issue Type dropdown (required): Address Not Found, Customer Not Available, Payment Issue, Package Damaged
- Priority radio buttons (required): Low / Medium / High
- Notes textarea (optional)
- Inline validation with red error messages — no page reload on submit
- New exception is added to the table instantly

**Exceptions table**
- Columns: Delivery ID, Customer Name, Issue Type, Priority (color-coded badge), Status, Actions
- New issues default to `Open`

**Row actions**
- **Resolve** — flips status to `Resolved`, turns the row green, and disables the button so it can't be resolved twice
- **Delete** — asks for confirmation (`window.confirm`) before removing the row

**Filters**
- Filter by Issue Type and by Status (Open / Resolved)
- Filtering only hides/shows rows in the DOM (`display: none` via a CSS class) — the underlying data stays in memory, nothing is deleted by filtering

**Live stats**
- Header shows running counts of Total, Open, and Resolved issues, updated after every add/resolve/delete

## Tech notes

- Vanilla JS only: `querySelector`, `addEventListener`, `createElement`, `appendChild`, `classList`, form value reads, and **event delegation** for the Resolve/Delete buttons (one listener on `<tbody>` handles every row, including rows added after page load).
- Data lives in a single in-memory array (`exceptions`) in `script.js` — refreshing the page clears all data. This is by design: the assignment scope explicitly excludes `localStorage`, browser storage, and any persistence layer.
- No external libraries, no fetch/AJAX, no async code.
- Neutral corporate color palette (white / grey / blue) as specified in the brief.

## Possible next steps (out of scope for v1)

- Persist data (a real backend/API — not localStorage, per assignment constraints)
- Edit an existing exception
- Search box (free-text, in addition to the dropdown filters)
- Sort table columns
- Export to CSV

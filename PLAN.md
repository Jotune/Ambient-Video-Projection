# Ambivid 3.0.0 — Task Plan

Goal: modernize `Ambivid.js`, make stopping reliable, and integrate the player button into the YouTube control bar.

Read `AGENTS.md` first. Each task is self-contained. Do not read or edit other tasks other than the ones assigned.
Tasks run in order on `main`.

Owner decisions already made:

- One Esc press stops Ambivid completely, including leaving fullscreen.
- Stop only undoes the fullscreen state Ambivid itself started. F11 and user-started fullscreen are left alone.
- Config constants cover: animation intervals, canvas size and blur, control bar width, button icon size.
- Comments: remove commented-out code and dead code, rewrite French comments in English, fix grammar and spelling of kept comments.

---

## T1 — Clean up deprecated JS, dead code and comments

- Status: [x] DONE
- Depends on: none
- Files: `Ambivid.js`

Read `AGENTS.md` first.

**Goal:** `Ambivid.js` uses current JavaScript and contains no dead code or stale comments.

**Done when:**

- No deprecated keyboard event handling remains.
- Commented-out code and unreachable code are gone.
- Remaining comments are in English and accurate.
- The visual behavior is unchanged.

**Validation:** Rebuild and review the file. Owner confirms the effect still works on a watch page.

**Commit:** `refactor: modernize ambivid script`

---

## T2 — Extract config constants

- Status: [x] DONE
- Depends on: T1
- Files: `Ambivid.js`

Read `AGENTS.md` first.

**Goal:** Tunable values live in one global constant block at the top of the file.

**Done when:**

- One top-level constant block holds the animation intervals, canvas size and blur, control bar width and button icon size.
- Those values are no longer duplicated inline.
- Behavior is unchanged.

**Validation:** Rebuild and confirm the values resolve to the same behavior as before.

**Commit:** `refactor: extract ambivid config`

---

## T3 — Fix Esc and fullscreen restore on stop

- Status: [x] DONE
- Depends on: T2
- Files: `Ambivid.js`

Read `AGENTS.md` first.

**Goal:** Stopping always restores the page, whatever the fullscreen state.

**Done when:**

- A single Esc press stops Ambivid and restores the page, including while fullscreen.
- Stopping by clicking the Ambivid canvas gives the same result as Esc.
- Fullscreen is exited only when Ambivid entered it; F11 and user-started fullscreen are untouched.
- Esc while Ambivid is not running has no side effect.
- Start then stop leaves the player, page scroll and fullscreen state as before.

**Validation:** Rebuild and review the stop paths. Owner tests Esc, canvas click and F11 on a watch page.

**Commit:** `fix: stop ambivid on escape`

---

## T4 — Align the player button icon

- Status: [x] DONE
- Depends on: T3
- Files: `player.css`, `Ambivid.js`

Read `AGENTS.md` first.

**Goal:** The button and its icon are centered and aligned with the other player controls.

**Done when:**

- The button uses `display: block` and `text-align: center`.
- The icon uses `margin: auto` and `height: 24px`.
- No leftover margin or inline size overrides the icon.

**Validation:** Owner checks the button on a watch page, in theater and fullscreen.

**Commit:** `fix: align ambivid player button`

---

## T5 — Place the button after the fullscreen control

- Status: [ ] TODO
- Depends on: T4
- Files: `Ambivid.js`, `player.css`

Read `AGENTS.md` first.

**Goal:** The Ambivid button sits at the right of the fullscreen control, in the same container.

**Done when:**

- The button is the direct sibling after the fullscreen control.
- It is vertically aligned with the other controls and uses the same spacing.
- The button appears once per watch page and survives navigation and player re-render.
- Nothing else in the control bar changes.

**Validation:** Owner checks placement, spacing and alignment in normal, theater and fullscreen modes.

**Commit:** `fix: position ambivid button in player controls`

---

## T6 — Rework the Ambivid canvas container size

- Status: [ ] TODO
- Depends on: T5
- Files: `player.css`, `Ambivid.js`

Read `AGENTS.md` first.

**Goal:** The Ambivid canvas container has an explicit, adjustable size and stays centered over the player without the padding-bottom hack.

**Done when:**

- The container height no longer comes from `padding-bottom`. It is derived from the width (for example `aspect-ratio: 16 / 9`, which matches the current 66% × 9/16 = 37.125%) or set explicitly.
- The container width is a single tunable value that can be increased without recalculating a separate padding percentage.
- The duplicate `position` declaration on the container is removed.
- The container stays centered over the player in normal, theater and fullscreen modes.
- The canvas and player still fill the container, and the visual effect is unchanged at the current size.

**Validation:** Rebuild; owner checks the player/canvas size and centering on a watch page in normal, theater and fullscreen modes.

**Commit:** `fix: rework ambivid canvas container size`

---

## T7 — Validate and package

- Status: [ ] TODO
- Depends on: T1, T2, T3, T4, T5, T6
- Files: `build/`, `dist/`, `PLAN.md`; source only for blocker fixes

Read `AGENTS.md` first.

**Goal:** The three 3.0.0 packages build and pass the checklist.

**Done when:**

- `npm run build` succeeds and the three zips are regenerated.
- Structural manifest and zip checks from `AGENTS.md` pass.
- Owner browser checklist passes, including Esc, canvas click, F11, button placement, and canvas container sizing and centering.
- Results are recorded in this task.

**Validation:** Agent runs the structural checks. Browser checks are owner-performed; unavailable browsers are reported, not claimed as passed.

**Commit:** `test: validate ambivid controls`

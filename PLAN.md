# Ambivid 3.0.0 — Task Plan

Goal: ship Manifest V3 packages for Chrome, Opera and Firefox, one zip per browser, with no toolbar button and no API permissions.

Read `AGENTS.md` first. Each task is self-contained. Do not read or edit other tasks.

---

## T1 — Add MV3 manifests for Chrome, Opera and Firefox

- Status: [x] DONE
- Depends on: none
- Files: `manifest.json`, `manifests/`, `icon*.png`

Read `AGENTS.md` first.

**Goal:** Add three MV3 manifests in `manifests/` to replace the root MV2 manifest.

**Done when:**

- `manifests/chrome.json`, `manifests/opera.json` and `manifests/firefox.json` exist, are valid JSON and use `manifest_version: 3`.
- Version is `3.0.0` and the homepage is the GitHub repo URL.
- No `background`, `page_action`, `action`, `permissions` or `host_permissions` keys.
- The content script matches `*://*.youtube.com/*` and loads `Ambivid.js` and `player.css`.
- The player icon (`icon.png`) is exposed as a web-accessible resource scoped to YouTube.
- Manifest icons keep the existing sizes: 16, 32, 48, 64 and 128.
- All manifest-referenced icons exist and are tracked in the repository.
- Chrome and Opera manifests contain no Firefox-only keys.
- Firefox manifest has `browser_specific_settings.gecko.id = "ambivid@azurewebsites.net"`, `strict_min_version = "140.0"` and `data_collection_permissions.required = ["none"]`.

**Validation:** Parse all three manifests and compare their keys against this list.

**Commit:** `feat: add mv3 manifests`

---

## T2 — Build per-browser packages

- Status: [x] DONE
- Depends on: T1
- Files: `Gruntfile.js`, `manifests/`, `build/`, `dist/`

Read `AGENTS.md` first.

**Goal:** One Grunt command produces one unpacked build and one zip per browser.

**Done when:**

- `build/chrome/`, `build/opera/` and `build/firefox/` contain the matching manifest and only runtime files.
- `dist/Ambivid-3.0.0-chrome.zip`, `dist/Ambivid-3.0.0-opera.zip` and `dist/Ambivid-3.0.0-firefox.zip` exist.
- Zips have their files at the root and contain no `background.js` or development files.
- Every file referenced by each manifest is present in its package.

**Validation:** Inspect each build folder and zip. Load `build/chrome` unpacked to confirm the manifest and assets; runtime behavior is checked in T4.

**Commit:** `build: package per browser`

---

## T3 — Make the build reproducible and remove legacy files

- Status: [x] DONE
- Depends on: T2
- Files: `package.json`, `package-lock.json`, `.gitignore`, `background.js`, `release/`

Read `AGENTS.md` first.

**Goal:** A fresh checkout can install and build with npm, and no legacy MV2 files remain.

**Done when:**

- `package.json` and `package-lock.json` pin the Grunt toolchain, use version `3.0.0` and provide `npm run build`.
- A clean `npm install` followed by `npm run build` succeeds.
- `.gitignore` covers `node_modules/`, `build/`, `dist/` and `published/`.
- `background.js`, the root MV2 `manifest.json` and the old `release/` output are gone.
- The dead URL is absent from source, manifests and packages.

**Validation:** Clean install and build. Search source and manifests for the dead URL and MV2 files.

**Commit:** `chore: make build reproducible`

---

## T4 — Make the content script MV3-ready

- Status: [x] DONE
- Depends on: T1, T2
- Files: `Ambivid.js`, `player.css`

Read `AGENTS.md` first.

**Goal:** `Ambivid.js` runs under MV3 and the Ambivid button appears in the YouTube player without a toolbar action.

**Done when:**

- No MV2-only APIs remain (`chrome.extension.getURL`, `chrome.pageAction`, `chrome.declarativeContent`).
- The player icon is resolved with `chrome.runtime.getURL`.
- Dead background/popup messaging and stale website references are removed.
- On a YouTube watch page, the in-player button appears and starts/stops the effect (owner-verified).
- The Ambivid visual behavior is unchanged.

**Validation:** Rebuild and check source for MV2-only APIs and stale references. Agent cannot load unpacked extensions or test a real YouTube page; owner loads `build/chrome` and verifies the button.

**Commit:** `fix: update content script for mv3`

---

## T5 — Validate all three browsers and produce the release

- Status: [x] DONE
- Depends on: T1, T2, T3, T4
- Files: `build/`, `dist/`, `PLAN.md`; source files only for blocker fixes

Read `AGENTS.md` first.

**Goal:** Confirm the three packages work in their browsers and regenerate the final 3.0.0 artifacts.

**Done when:**

- Each package passes the structural manifest/zip checks from `AGENTS.md`.
- Browser checklist results are owner-verified.
- `dist/` contains the three final zips.
- Validation results are recorded in this task.
- Any blocker found is fixed or reported to the owner.

**Validation:** Agent runs structural checks and reports results. Browser checklist is performed by the owner; unavailable browsers are reported, not claimed as passed.

**Validation results (2026-11-26):**

- `npm run build` succeeded; the final `dist/Ambivid-3.0.0-chrome.zip`, `dist/Ambivid-3.0.0-opera.zip` and `dist/Ambivid-3.0.0-firefox.zip` were regenerated.
- All three manifests parse as valid MV3 JSON: version `3.0.0`, GitHub homepage URL, exactly one YouTube content script loading `Ambivid.js` and `player.css`, `icon.png` web-accessible and scoped to YouTube, and icon sizes 16/32/48/64/128 present. None has `background`, `page_action`, `action`, `permissions` or `host_permissions`.
- Firefox has `ambivid@azurewebsites.net`, `strict_min_version: 140.0` and `data_collection_permissions.required: ["none"]`. Chrome and Opera have no Firefox-only keys.
- Each zip contains exactly 9 files at the root, every manifest-referenced file, no nested folders, and no `background.js`, development files or legacy output.
- Source and packaged scripts have no MV2-only APIs, dead messaging or the dead-site URL; the player icon uses `chrome.runtime.getURL`.
- Browser checklist (no toolbar button, no extra permissions, in-player button, click/Esc behaviour, fullscreen and theater mode, Firefox add-on ID): pending owner verification. The agent cannot load unpacked extensions, so no browser is claimed as passed.
- Blocker found in the owner's Chrome check: `Unrecognized manifest key 'developer'`. Fixed with owner approval by removing the Firefox-only `developer` key from the Chrome and Opera manifests and setting Firefox's `developer.name` to `Jean-Charbel VANNIER`. All three packages were rebuilt and revalidated; all structural checks pass. Chrome still needs an owner re-check after this fix.

**Commit:** `test: validate browser packages` (or `fix: ...` if a blocker was fixed)

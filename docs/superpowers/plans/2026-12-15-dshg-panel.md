# DSHG Sidebar Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move dsh-glassbox out of the host settings dialog into a first-class `DSHG` sidebar page with Overview / Records / Flow / Dictionary / Settings tabs, styled like DSHC.

**Architecture:** Native React page registered in the host `main` slot plus a `sidebar.panellist` icon entry, mirroring dsh-costacean. The page reuses the existing settings store, record store, dictionary store, seam client and `PrivacyFlow`; only the registration moves and a page shell is added.

**Tech Stack:** React 18, TypeScript, tsdown (CJS client bundle), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-15-dshg-panel-design.md`

## Global Constraints

- No new runtime dependencies; `react` stays the only runtime import in the client half.
- No network requests; masked records only, never raw values.
- The client entry stays `src/client/index.ts` (tsdown entry).
- Page CSS lives in the existing `GLASSBOX_CSS` string in `src/client/ui/styles.ts`.
- All user-facing copy goes through the `t()` translator with `zh`/`en` entries.
- No Claude attribution in commit messages.

## Review Focus

- Missing session id (retained session unavailable): page must render global stats and empty record state, not crash.
- Corrupted / empty localStorage: settings and records fall back to defaults / empty lists.
- Dark theme: every page surface must flip with `body[data-ds-dark-theme]`.
- Narrow window (< 900px, < 620px): stat cards reflow, tabs scroll instead of overflowing.
- Unload: every new slot registration must be disposed by the existing effect cleanup.

---

### Task 1: Record store `listAll()`

**Files:**
- Modify: `src/client/store/records.ts`
- Test: `tests/store/records.test.ts`

**Interfaces:**
- Produces: `listAll(): RedactionRecord[]` on the record store return type, newest first, clones only, excludes nothing (callers filter `undone`).

- [ ] **Step 1: Write the failing test** — append two records in two sessions, call `listAll()`, expect both, newest first, and mutating the result does not mutate the store.
- [ ] **Step 2: Run it, expect failure** — `npx vitest run tests/store/records.test.ts`
- [ ] **Step 3: Implement `listAll()`** — map the internal array through `cloneRecord`, sort by `at` desc (reuse `compareSlotsNewestFirst` with indices).
- [ ] **Step 4: Run the store tests** — all pass.

### Task 2: Locale copy

**Files:**
- Modify: `src/client/locale/zh.ts`, `src/client/locale/en.ts`

**Interfaces:**
- Produces keys: `nav` (`DSHG`), `page.title` (`玻璃盒`), `page.subtitle`, `page.tab.overview|records|flow|dictionary|settings`, `page.overview.*`, `page.empty.*`.

- [ ] **Step 1: Add keys to both dictionaries** — same key set, Chinese and English copy.
- [ ] **Step 2: Run locale tests / typecheck** — `npm run typecheck` passes.

### Task 3: Page shell and tabs

**Files:**
- Create: `src/client/ui/GlassboxPage.tsx`
- Create: `src/client/ui/GlassboxLogo.tsx`
- Test: `tests/client/glassbox-page.test.tsx`

**Interfaces:**
- Consumes: `t`, `SettingsStore`, `RecordStore`, `DictionaryStore`, `SeamClient`.
- Produces: `<GlassboxPage props />`, `GlassboxIcon({ size, active })`.

- [ ] **Step 1: Write failing tests** — renders brand + five tabs; clicking a tab swaps content; no session id shows the global empty state; disabled settings renders the settings page.
- [ ] **Step 2: Implement logo + shell** — brand header, tablist with `role=tab`/`aria-selected`, page body switch.
- [ ] **Step 3: Implement Overview** — ring showing enabled category count, four stat cards (session actions, categories covered, record count, seam observations), recent five records, quick links.
- [ ] **Step 4: Implement Records** — current session timeline (or `listAll()` when no session), category filter chips, masked values only.
- [ ] **Step 5: Implement Flow** — observations for the session via `seams.get`, reuse `PrivacyFlow`, 4s poll with auto-refresh toggle.
- [ ] **Step 6: Implement Dictionary and Settings tabs** — reuse `DictionarySection`; settings controls inline (enabled, categories, style, records mode, clear, host observe).
- [ ] **Step 7: Add page CSS** — `dshgb-page-*` rules appended to `GLASSBOX_CSS`, responsive breakpoints, dark tokens inherited.
- [ ] **Step 8: Run page tests + typecheck** — pass.

### Task 4: Registration swap

**Files:**
- Modify: `src/client/index.ts`
- Modify: `tests/client/registration.test.ts`
- Modify: `tests/client/settings-section.test.tsx`, `tests/client/settings-facade.test.tsx` (render components directly)

**Interfaces:**
- Consumes: `GlassboxPage`, `GlassboxIcon` from Task 3; `listAll()` from Task 1.
- Produces: `main` registration key `dsh-glassbox`, `sidebar.panellist` id `dsh-glassbox`, no `settings.section`.

- [ ] **Step 1: Update tests** — assert both new slots, assert `settings.section` never injected, assert disposal.
- [ ] **Step 2: Run tests, expect failure.**
- [ ] **Step 3: Edit registration** — read `sessions` service for the retained session id, pass stores to `GlassboxPage`; remove settings registration; keep dock, badge and privacy-view registrations.
- [ ] **Step 4: Run client tests** — pass.

### Task 5: Build and smoke

**Files:** none.

- [ ] **Step 1: `npm test`** — all suites pass.
- [ ] **Step 2: `npm run typecheck`** — no errors.
- [ ] **Step 3: `npm run build`** — `lib/client.js` and `lib/index.js` produced.
- [ ] **Step 4: Install into the desktop profile and verify DSHG** — follow the local-install memory; confirm sidebar entry, five tabs, settings dialog no longer lists 玻璃盒, composer bar still appears.

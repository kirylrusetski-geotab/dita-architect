# DITA Architect — Project Instructions

## What This Is

A lightweight DITA editor (React + TypeScript + Vite + Lexical + Monaco) built by Kiryl Rusetski. A VS Code-style workbench (ADR-017): an activity bar and side panel on the left, the visual editor in the middle, an XML split that opens on demand, a column of metadata panels and a right rail; the visual editor and the XML sync between both. Integrates with any Heretto CMS instance (host + credentials in `~/heretto.json`) for browsing, opening, saving, and replacing topics.

**Current version:** 1.4.2 (2026-12-10)

---

## Governance

How a change gets from idea to merged is the **five-stage model** in [GOVERNANCE.md](./GOVERNANCE.md):
Capture → Triage → Shape → Build & Review → Anti-entropy. This is a shared model with Cadence
(`~/ai-projects/Cadence/`); much of it codifies what this project already does.

- **Quality gates:** [REVIEW-CRITERIA.md](./REVIEW-CRITERIA.md) — seven named gates (round-trip
  fidelity, Heretto-safe output, run-mode parity, strict build, test coverage, `originMap`
  integrity, and **Gate 7 — conceptual fit & reuse**). Previously implicit in the pipeline personas;
  now they govern direct work too.
- **Architectural decisions:** [future-state/decisions.md](./future-state/decisions.md) — the ADR
  log. Write an ADR (Stage 3) and apply Gate 7's deeper checks **only** when a change meets the
  **architectural trigger**: a new pattern, a new dependency, a data-model/contract change
  (`Tab`, `originMap`, the round-trip contract), or a new run-mode / API surface (`/api/*`,
  `window.__ditaApi`, a Swift route, a macOS menu surface). The Edit Mode rebuild (BUG-02 →
  FR-045/046) is the canonical example — see ADR-004.
- **Feature capture:** new FRs in [future-state/feature-requests.md](./future-state/feature-requests.md)
  open with the problem-first header (**Problem / Signal / Smallest slice / Serves**) above the
  existing rich body. The triage (Fix Now / Batch + model weight) and filing rules already live in
  "Filing Bugs and Feature Requests" below — unchanged.
- **Anti-entropy (Stage 5):** the session-start grooming check below, plus a **per-minor-version
  consolidation pass** — a `/code-review` + simplification sweep that **files debt as BACKLOG items**
  rather than fixing inline, so cleanup is scheduled, not impulsive.

---

## Session Start — Backlog Grooming Check

At the start of every session, after reading this file, scan `future-state/BACKLOG.md` and check these three things:

1. **Parked items** — for each row in the Parked/blocked section, does its unblock condition now appear to be met? (e.g. a dependency shipped, a feature landed that changes the calculus.) If yes, surface it — don't silently leave it parked.
2. **Chain ordering** — for the active feature chains (inline element insertion, edit-mode rebuild, macOS menu bar), does the current sequencing still make sense given what has shipped? Flag any chain where the dependency is now moot or the order should swap.
3. **Sweep-ready rot** — if 4 or more bugs have accumulated in the Sweep-ready lane, flag it: "N sweep-ready bugs — consider a sweep session before starting new features."

Report findings as a short bullet list before starting work. If nothing has changed, say so in one line and move on.

---

## Two Run Modes

| Mode | How to start | Port | Notes |
|---|---|---|---|
| **Native macOS app** | Open `DITA Architect.app` inside the dev source root | 3001 | Swift WKWebView shell; no terminal needed |
| **Vite dev server** | `npm run dev` | 3000 | Requires a running terminal |

The native app serves the built `dist/` via a custom `dita://` URL scheme. Built with `macos/build.sh` (bare `swiftc`, no SPM). Source at `macos/Sources/DITAArchitect/`.

Use port **3001** when running the native app, **3000** for dev server.

---

## Architecture

- **Parser:** `sync/parseXmlToLexical.ts` — DITA XML → Lexical node tree; stamps `originMap` with DITA element identity for every node
- **Serializer:** `sync/serializeLexicalToXml.ts` — Lexical node tree → DITA XML; uses `originMap` to reconstruct inline DITA elements correctly. Every visual edit patches a clone of the **load-time** master (`SyncManager.masterXmlRef`), not the last serialized XML.
- **Source spelling (ADR-012, BUG-31):** `sync/source-spelling.ts` — `restoreSourceSpelling` is the serializer's last step. The patched clone is written by one whole-document `XMLSerializer` pass, which re-spells everything (`<x></x>` → `<x/>`, `&#160;` → the character); this pass tokenizes the output and the source, aligns the tokens by meaning (prefix/suffix trim + Myers' diff), and writes the source's exact bytes for every unchanged run, plus the whitespace after the root element. It changes spelling only, never content; `setSourceSpellingObserver` is the test seam the edit fuzz uses to check that on every edit.
- **Loads are verbatim (ADR-012 amendment, BUG-45):** no load path (API load-content, dev-server load queue, Heretto open/refresh, local file) formats the XML; the tab's `xmlContent` and `savedXmlRef` are the source bytes, so an unedited save sends Heretto its own bytes. `formatXml` (`lib/xml-utils.ts`) runs only when the author asks (Format button, Format Document) and is content-safe: it re-indents only the children of a text-free element whose children are all in `BLOCK_ELEMENTS`, and copies every other element byte for byte. Never add a `formatXml` call to a load path.
- **Containers (ADR-009, ADR-011):** `<section>`, the troubleshooting containers, and block-child task sections flatten to body-level nodes stamped with `originMap.containerPath` (`section#2`, `troubleSolution#0/cause#0`). The walk matches each container group to the element with that ordinal, never removes a container mid-walk, steps past containers that produced no editor content (empty, conref'd), and removes a container in the final pass only by provenance (the parse produced content for it that is now gone). Author-created blocks (no `containerPath`, no parser `bodyIndex ≥ 0`) join the container of the block before them (`withInheritedContainers`); a typed h2 starts a new section. `DitaContainerBoundaryNode`'s visual-only `kind`s also include `list-break` (BUG-26): a bare, label-less marker the top-level body loop inserts between two source lists of the same Lexical `listType` with nothing between them, stopping `ListNode.transform()`'s own merge; the serializer drops it with no DOM counterpart expected (it carries no `containerPath`).
- **Mixed-content wrappers (ADR-009 amendment, BUG-29/BUG-40):** `<entry>`, `<stentry>`, and `<dd>` mix loose inline content with blocks. The parser stamps the wrapper's loose content apart from its `<p>`s (`cell-inline` in a cell, `dd` in a `<dd>`; a `<p>` is `p`) and parses cell blocks with the body's own cases (`CELL_BLOCK_TAGS`, `DD_BLOCK_TAGS`, exported for the serializer). `patchMixedContent` splits both sides into inline segments and block runs: when the patterns match, each run goes through the body walk (in a detached holder, so an added block lands before trailing loose text) and each segment through the reconciler; otherwise `writeMixedContent` rebuilds it, moving back any block that cannot be re-created (figure, opaque, `<note conkeyref>`).
- **Inline scanner + reconciler (ADR-010):** `sync/inline-units.ts` — the one scanner that turns a DOM element's inline children into atoms; the parser builds Lexical nodes from them and the serializer reads them, so the two cannot drift. `sync/inline-reconcile.ts` — `reconcileInline` keeps unchanged inline elements as anchors and splices only the changed run; `patchElementContent`, the table-cell direct-text branch, and `patchPWrapper` call it first and fall to the legacy text-diff path only on a bail (PI/comment inside the changed run, unsupported node). `setReconcileObserver` is the test seam.
- **Inline wrap (ADR-010 slice B):** `lib/inline-wrap.ts` — `$wrapSelectionInInlineTag` / `$unwrapInlineAtSelection` build the parser's exact node shape and never edit an existing key's `originMap` entry (undo safety). `components/InlineWrapPlugin.tsx` (mounted inside `SyncManager`) owns `WRAP_INLINE_COMMAND`, `UNWRAP_INLINE_COMMAND`, and the ⌘⇧U / ⌘⇧C shortcuts; the Toolbar's `Inline element` menu and `Insert Link` dispatch them; `SuggestionPlugin` blocks both.
- **Stamped-token display (BUG-39/43):** `lib/token-format-reset.ts` + `components/TokenFormatResetPlugin.tsx` (mounted inside `SyncManager`) clear a stamped token's presentational format from the selection the moment the caret lands on its boundary, so typed text there doesn't inherit it. `components/CascadeSeparatorPlugin.tsx` applies a CSS class to each `<menucascade>` step (`originMap.cascadeStep`, stamped in `inline-units.ts` from the scanner's `owner`); an adjacent-sibling CSS rule in `index.css` draws the separator, never as document text.
- **Post-sync structure check (FR-063):** `sync/structure-check.ts` — after every serialize (`SyncManager` both paths, Accept All) counts structure in the editor vs the XML and toasts when the XML has fewer. One-directional, throttled, advisory; runs even when the XML is unchanged.
- **Pre-save content-model validation (FR-067, ADR-014, v0.12.0):** `lib/content-model-validate.ts` — `validateContentModel(xml)` walks every parent→child edge against `constants/dita-content-model.ts`'s `isValidChild` (P2-36) and locates each violation (one regex tag-scan zipped against a DOM pre-order walk, sorted by location). Runs twice for two reasons: woven into `MonacoDitaEditor.tsx`'s `validateDita` as ordinary error-severity markers, so it is live in the existing error panel with no new `Tab` field (avoids racing that function's own debounced revalidation, which replaces `xmlErrors` wholesale); and again, synchronously, inside `handleHerettoSave`/`handleHerettoReplace` (`hooks/useHerettoCms.ts`) and `saveTab` (`lib/native-api-bridge.ts`) at the instant of write, since the live panel can be stale. No severity tiers — the table has none, so every finding is a hard block, never "Save anyway". `ContentModelViolationModal` is the blocking surface for Save (Replace reuses its own error display; the API returns `{error, details: violations[]}`).
- **Sync bridge:** `components/SyncManager.tsx` — coordinates bidirectional sync between Lexical and Monaco; update sources: `'visual'`, `'xml'`, `'api'`; sync suspends while a tab is in suggesting mode (`suspendSync`), buffering XML-side changes until marks are resolved
- **Tracked changes (FR-046, marks-as-data):** `components/TrackedTextNode.ts` — TextNode subclass carrying `{changeId, kind: insert|delete|split, author, date}`; `components/SuggestionPlugin.tsx` — suggesting-mode command interception + accept/reject-all lifecycle; `components/ChangeListPanel.tsx` — per-change review sidebar (rows keyed by changeId + kind; unsupported Heretto suggestions listed from the XML); `lib/tracked-changes/` — model/scan/mutations/edits/pi-carrier. `tab.documentMode: 'viewing'|'suggesting'|'editing'` replaces the old editMode boolean. See ADR-004.
- **Review carrier (ADR-015, FR-051 slice 3):** marks are Heretto's suggestion PIs in both directions. `lib/tracked-changes/pi-carrier.ts` is the pure mapping (`<?ezd-review-start CHANGE_ID:KIND:AUTHOR:TIMESTAMP_MS?> … <?ezd-review-end CHANGE_ID?>`; `ct-ins`/`ct-del`/`ct-split` ↔ insert/delete/split; the author is the Heretto account email, `sessionAuthor()`; the grammar is `future-state/heretto-review-pi-grammar.md`, observed raw, never inferred). The shared scanner (`sync/inline-units.ts`) turns a `ct-ins`/`ct-del` start PI + text nodes + its end PI into one `tracked` atom → `TrackedTextNode`, and a `ct-split` end PI at the head of a block whose start PI closes the previous element into a zero-width split marker; every other review PI (a `comment`, a pair straddling an element start — a format toggle, a pair around a whole element — a block insert, a pair holding an inline element) stays a fixed atom, byte-exact as before. The reconciler models a tracked unit as atomic across all its DOM nodes, so an unchanged carried suggestion is an anchor. The serializer writes a mark as `[start PI, text run, end PI]`; a split marker writes its end PI and `placeSplitStartPis` appends the start PI to the previous element (and removes a split start whose end is gone). In Suggesting mode `SyncManager` syncs Lexical → XML live (XML → Lexical stays suspended), so `xmlContent`, the dirty flag, Save, Replace, and the API's save all carry the suggestions; a topic that opens with marks switches its tab to Suggesting (`onCarriedMarks`). The FR-046 serializer tripwire is gone — a mark reaching the serializer is the contract. Never add a second code path that turns marks into PIs (or back) outside the scanner/serializer.
- **Workbench (ADR-017, v1.1.0):** seven regions, one state owner. `lib/workbench-layout.ts` is the pure model (`VIEW_IDS`, `PANEL_IDS` — `xml` first, then the six metadata aspects — defaults, the tolerant `parseStoredLayout`, reducers); `hooks/useWorkbenchLayout.ts` persists the whole layout as one versioned object (`dita-architect-workbench`, the v1.0 `ditaSplitWidth` migrated once), opens the XML split on the rising edge of a pending review (W3), and installs `⌘1`–`⌘4` / `⌘\` / `⌥⌘\` on `window` only outside the native app (the menu bar owns them under `dita:`). Components live in `components/workbench/`: `TitleBar` (brand + tabs), `ActivityBar` (views; Sessions, Heretto connection, Settings popovers), `SidePanel` + `views/ExplorerView` (Open Editors + the lazy tree in `hooks/useFolderTree.ts`, through `herettoFolderCache`) + `views/PlaceholderView`, `XmlSplit` (today's pane relocated: toolbar, per-tab Monaco stack kept mounted when closed, footer; `MonacoDitaEditor` untouched), `PanelColumn` (the stacked aspect panels, placeholders until Session 4/6), `RightRail`, `Popover` (the one anchored menu/popover), `panel-registry.ts` (names, icons, arrival releases). Rules: every panel is closed by default and **no load path may open one** (`tests/workbench/w2-load-paths.test.ts` pins that none of the loaders imports the layout); the XML is a split (a percentage of the editor-plus-XML width), the aspects stack in their own column; hiding the rail closes everything. The header dropdowns are gone — in browser mode every document command is in the Explorer's `…` menu; in the native app, in the menu bar.
- **Appearance and settings (ADR-018, v1.3.0):** the look is an **appearance profile** — `lib/appearance.ts`: `{ id, name, base, syntaxTheme, overrides, builtIn }`; the six themes are read-only built-ins (`builtin:<theme>`; Light pairs with Daylight, the rest with Material), plus built-in palettes that are a theme with overrides and no CSS block (`builtin:warm-paper`); custom profiles come from Duplicate, Import, or **Save as new profile** after editing a built-in (v1.3.1, FR-082: the first edit to a built-in starts an in-memory draft held by `useAppearance`, never stored; Done, Escape, switching, Duplicate and Import ask Save as new / Discard / Cancel, and the drawer drops a draft when it unmounts). `constants/appearance-vars.ts` is the registry of the 63 CSS variables (label, group, kind — two are not colours: the page shadow and border); `tests/appearance-registry.test.ts` keeps it equal to every block of `index.css`. The base values are read at run time from `index.css?raw` (`THEME_VALUES`, never a copy; `vitest.config.ts` lets that one CSS request through). Applying a profile is `data-theme = base` plus the overrides as inline custom properties, **on `<html>`** (`hooks/useAppearance.ts`, and once in `index.tsx` before render), so portals and `body` follow the theme. Values are checked before they are applied, stored or imported (hex/rgb/hsl/transparent for colours; no `url(`, `;`, braces, `<`, backslash). Export is a fixed-shape JSON file (byte-stable round trip); Import refuses the whole file and names every problem, including any variable this version lacks. Monaco follows the profile's `{base, syntaxTheme}` through `lib/monaco-themes.ts` (the token and background tables, shared with the drawer's preview); overrides do not reach the XML split (FR-081). **Settings store:** `lib/settings.ts` owns one `localStorage` value, `dita-architect-settings` (`{version: 1, workbench, appearance, editor: {wordWrap, openXmlTrayOnLoad, showSyncHint}, lastSeenVersion}`), parsed slice by slice; when it is absent the seven v1.2.0 keys migrate once (a theme pair no built-in matches becomes a custom profile of that pair, `geotab → navy` kept) and are removed only after a write and read-back. Nothing else may touch preference keys in `localStorage` (`tests/workbench/appearance-surfaces.test.tsx`); the connected map stays in its own key (ADR-013 session state). UI: the gear menu (Settings… · Appearance… · Keyboard Shortcuts · What's New), `components/SettingsModal.tsx` (General, Appearance, Heretto — the credentials form, `HerettoStatusModal` retired — Keyboard Shortcuts via the shared `components/ShortcutList.tsx`, About) and `components/AppearanceDrawer.tsx` (a `Modal` with a transparent overlay under the title row, so the app is the live preview). "Open the XML split when a topic opens" is the main component's one opt-in programmatic open (a new tab id appears), never a loader's. In the native app, `FileBridge.swift` answers `<input type=file>` with an open panel and the `ditaSaveFile` message (`lib/native-file.ts`) with a save panel, so Import/Export work there.
- **Document panels (ADR-019 amendment, v1.4.1):** Topic, Prolog and Conditions edit the topic's own XML, one byte-exact splice per edit. `lib/document-splice.ts` `scanXml` finds every element and attribute with exact offsets (comments, PIs, CDATA and a DOCTYPE internal subset hold none; malformed XML is refused, never guessed); `setAttribute` / `setText` / `insertChild` / `removeElement` replace exactly those bytes, keep an attribute's quote, take a sibling's indentation, and open a self-closing parent. `lib/document-fields.ts` builds the three models on the form model and resolves a field key (`topic.title`, `prolog.keyword.2`, `cond.audience`, …) against the **current** XML each time; every edit carries the value the panel showed and is refused if the document has something else there; every result must scan and must add no `validateContentModel` violation. New elements go where DITA 1.3 puts them (`TOPIC_HEAD_ORDER`, `PROLOG_ORDER`, `METADATA_ORDER`, `CRITDATES_ORDER`), ranked by **role** from the class attribute (`roleOf`: a glossentry's `<glossterm>` is its title; it has no shortdesc slot), because `isValidChild` has no opinion inside `<prolog>`. A title or other text holding markup or a DTD entity is read-only there. `hooks/useDocumentEdit.ts` commits an edit as `{xmlContent, lastUpdatedBy: 'code', syncTrigger + 1}` (the visual editor re-parses at once; `savedXmlRef` untouched), and runs nothing in Suggesting mode or while a `pendingReview` waits. Document text fields commit on blur or Enter (`commitOnBlur`), Escape reverts. Conditions edits the **root element only** (the caret half is FR-083: `originMap` positions are load-time and go stale).
- **Metadata panels (ADR-019, v1.4.0, FR-075 slice 1):** every right-rail metadata panel renders from one form model, `lib/metadata-panels.ts` (sections of fields `{key, label, kind, source: heretto | document | computed, value, original, …}`), drawn by `components/workbench/panels/PanelForm.tsx`; no panel component calls `fetch` or touches `xmlContent` (MD5, a source test). `PanelColumn` takes `renderContent(id)`; a panel with none keeps its placeholder (Topic, Prolog, Conditions until v1.4.1; AI until v1.6.0). **Heretto panel** (`HerettoPanel.tsx`): state lives in `hooks/useHerettoMetadata.ts`, per tab, never on `herettoFile` and never through `setTabs`, so no loader gains a fetch (W2) and a metadata save cannot move `xmlContent`/`savedXmlRef`/dirty flags (MD3); it loads only while the panel shows a Heretto-backed tab, and again after a content save. The write path is `lib/heretto-metadata.ts` `saveMetadata`, headless-heretto's `set-meta` ported: fresh read → refuse on someone else's lock (`lock-owner` meta or `…/lock`; an unreadable lock refuses) → refuse a field you edited that changed in Heretto since the panel loaded (Save anyway names the fields) → only changed fields → **backup first** (`POST /metadata-backup`, both shells; `lib/metadata-backup-file.ts` and `DITASchemeHandler.handleMetadataBackup`, `~/Library/Application Support/DITA Architect/backups/<uuid>/metadata-<stamp>.json`, headless-heretto's shape; no backup, no PUT) → `PUT …/metadata` → read back 3 × 1 s → report fields you did not name that moved. The protected (computed) set and the field-name rule are headless-heretto's. The status menu and Add field's suggestions come from one zero-row search (`lib/heretto-fields.ts`, `hooks/useTenantFields.ts`). Unsaved metadata dots the rail icon and makes tab close ask (`useTabManager`'s `hasUnsavedMetadataRef`). **Links panel** (`LinksPanel.tsx`, `lib/heretto-links.ts`, `hooks/useHerettoLinks.ts`): Used by from `…/links/inbound`, Depends on from `…/links/dependencies`, nothing else; a row's kind comes from its file name; anything but the expected element (including Heretto's empty 200 for an unknown UUID) is "Could not check", never an empty list (MD7); a map or topic row opens through `openHerettoFile` after `fetchFileRecord` reads its folder.
- **Heretto search (FR-072, ADR-013 amendment, v1.2.0):** `lib/heretto-search.ts` — the documented search API (CCMS API v1 guide rev. I, pp. 45–51) through the `/heretto-search` proxy. Pure body builders (`buildSearchBody`: one page size, `SEARCH_PAGE_SIZE` = 25, for every page; `buildFacetBody`: zero rows, counts for `status` / `content-type` / `Product`), response and facet parsers, and `runSearch`, which maps 401/403 to the credentials message. A search needs one folder as a database URI, `/db/organizations/{org}/repositories/` + the folder's `xmldb-uri`; `/rest` never returns {org}, the guide defines it as the host's subdomain (`organizationFromHost`). `components/workbench/views/SearchView.tsx` renders it. A file opened from a search hit or a map topicref gets its `ancestorUuids` from `lib/heretto-ancestry.ts` (`openableItem`: walk `parent-folder-id` up to the content root through the shared listing cache), so the import flow and the Heretto bar treat it like an Explorer open. The browser dialog (`HerettoBrowserModal`) is a picker for Save As and Replace only; the filename walk (`herettoSearch`) is the Explorer's "Search filenames in this folder".
- **Heretto integration:** `hooks/useHerettoCms.ts` — all CMS operations (browse, open, save, replace, connection check)
- **Connected map / key registry (ADR-013, v0.11.0):** `lib/heretto-path.ts` resolves a relative href against Heretto's folder tree (`parent-folder-id` for `..`, the `<children>` listing for names; found / missing / error; `fetchResourceFolder` for tabs that know only their file UUID). `lib/heretto-map-loader.ts` builds the registry — `@keys` on any element, `<mapref>`/`format="ditamap"` submaps, breadth-first DITA 1.3 precedence, no fixed depth (safety cap 10 levels / 300 maps). `hooks/useKeyRegistry.ts` holds one registry for the app (persists only the map's `{uuid, name}`, restores silently); `components/KeyRegistryContext.ts` feeds `DitaPhRefNode`, whose chip state (`lib/key-chip-state.ts`) is computed at render and never written into the editor. Chips cover every ref-carrying inline element with no text of its own and carry `refTag`, the element they serialize as (BUG-46). Insert Variable: `lib/variable-catalog.ts` + `components/VariablePickerModal.tsx` + `components/InsertVariablePlugin.tsx`. Cross-file xrefs: `lib/cross-file-xref.ts`, run by `InlineValidationPlugin` (mounted inside `SyncManager`); a failed fetch marks nothing. **v1.2.0 (ADR-013 amendment):** the walk also records every map's navigation tree (`KeyRegistry.maps`: `{name, folderUuid, nodes: MapNode[]}`, `MapNode` = topic / map / group with href, label, keys, children; a submap node carries the `mapUuid` it led to, or null), shown by `components/workbench/views/MapView.tsx` — submaps expand in place on demand, each visible href is resolved with `resolveHerettoPathResult` (missing is struck and not clickable; error is "could not check"), labels are `navtitle` or the file name. `keys` and the chip states are unchanged. Real map XML (verbatim, no personal data) for tests: `tests/fixtures/maps/`; fake tenant: `tests/helpers/fakeHeretto.ts`.
- **External load:** `hooks/useExternalLoad.ts` — polls `/api/pending-loads` in Vite mode; native mode uses JS bridge directly
- **Native API bridge:** `lib/native-api-bridge.ts` — registers `window.__ditaApi` on `dita:` protocol; Swift calls these via `callAsyncJavaScript`. This is the **only** transport for the tab API (ADR-007); the dev server has no browser→middleware channel, so port 3000 serves only the external-load queue.
- **Swift HTTP server:** `macos/Sources/DITAArchitect/HttpServer.swift` — `NWListener` on port 3001, routes to JS bridge
- **JS bridge:** `macos/Sources/DITAArchitect/JSBridge.swift` — routes Swift → JS via `callAsyncJavaScript`

---

## Key Files

| File | Purpose |
|---|---|
| `dita-architect.tsx` | Main component: the hooks, the modals, the title row, the workbench row (activity bar · side panel · editor + `XmlSplit` · `PanelColumn` · `RightRail`); `window.__ditaApi` registration via `registerNativeApiBridge` / `registerNativeMenuBridge` |
| `lib/workbench-layout.ts`, `hooks/useWorkbenchLayout.ts`, `components/workbench/` | ADR-017: the layout model, its one persisted owner, and the workbench's components (see Architecture) |
| `lib/settings.ts`, `lib/appearance.ts`, `constants/appearance-vars.ts`, `hooks/useAppearance.ts` | ADR-018: the one settings store (and the v1.2.0 key migration), the appearance profile model, the 63-variable registry, and the hook that applies the active profile to `<html>` |
| `constants/version.ts` | Version string + all release notes array |
| `constants/keyboard-shortcuts.ts` | Single-source shortcut registry (drives cheat sheet modal) |
| `constants/dita-content-model.ts` | DITA 1.3 `parent → validChildren` table (P2-36); `isValidChild`/`getValidChildren` — source of truth for the future `+` menu filtering (P2-37) and pre-save validation (Session 5) |
| `types/tab.ts` | `Tab` interface — all per-tab state |
| `vite.config.ts` | All Vite `/api/*` middleware endpoints |
| `future-state/BACKLOG.md` | Open work only: lanes, chains, parked items, scheduling model — read before starting any session |
| `future-state/HISTORY.md` | Shipped work by version + the dated changelog (split out of BACKLOG 2026-10-19) |
| `future-state/feature-requests.md` | Feature request detail and FR status |
| `future-state/decisions.md` | ADR log |
| `PROJECT_LOG.md` | Per-session implementation log (git-ignored; the multi-agent pipeline appends to it) |
| `API.md` | Full HTTP API reference |
| `bugreports/` | One file per filed bug (git-ignored); deleted at version-bump time once the bug ships and its resolution is in HISTORY.md |
| `textAnalysis.ts` | Flesch-Kincaid readability engine — powers the status bar score in `BottomToolbar.tsx`; also earmarked for the pending `GET /api/tabs/:id/stats` endpoint (FR) |
| `agents/run.ts` | Multi-agent pipeline entry point |
| `agents/orchestrator.ts` | Pipeline coordinator — runs all 9 steps, manages retries and checkpoints |
| `agents/shared/types.ts` | Shared types, team roster, `STAKEHOLDER_MESSAGE`, `COMPANY_CULTURE` |
| `agents/shared/file-comm.ts` | File-based inter-agent communication (reports, checkpoints, health) |
| `agents/shared/codebase-context.ts` | Generates a codebase snapshot injected into every agent prompt |
| `agents/agents/` | One file per agent persona |

---

## Obsidian Notes Folder (out-of-repo planning artifacts)

Longer-form planning and session artifacts live outside the repo in
`/Users/kirylrusetski/Documents/Obsidian/geotab-work/DITA Architect/`:

- **`Roadmap — DITA Architect (2026-07-18).md`** — the **roadmap of record** (milestone ladder to 1.0, cut/re-scoped items, build discipline, the milestone-session checklist, public-repo standing rules). Consult it when choosing the next feature session; update it at milestone boundaries.
- **`Execution Plan — Roadmap to 1.0 (2026-10-20).md`** — the ladder as eight sessions: which model to use, invariants to pin before code, steps, exit criteria, risks, and gap fillers. **Closed 2026-11-03 (1.0 reached)**; kept as the record of how the ladder was run.
- **`Roadmap — post-1.0 (2026-11-03).md`** — the roadmap of record since 1.0: the starting backlog, parked items, and the pointer to the current sequenced arc.
- **`Execution Plan — UI Overhaul, v1.1 to v1.6 (2026-11-16).md`** — the current arc: seven sessions (workbench and trays → Search and Map views → appearance profiles and settings → metadata tray → Source Control → session editors (a terminal as an attributed member, suggestions in the visual editor; added 2026-11-17) → the Electron Windows shell), v1.1.0 to v1.7.0, ADR-017 to ADR-022, with per-session model, probes, invariants, exit criteria, and the decisions left to Kiryl. The file name keeps "v1.1 to v1.6". **Read the current session's block at session start** and append to its status log at session end. Tracked in BACKLOG as the "UI overhaul (2026-11-16)" chain (FR-070 to FR-078, plus FR-058 and FR-060).
- **`Session Log — 4A Complete, 4B Model Weights (2026-07-17).md`** — the 2026-07-17 codebase-review and remediation record (v0.8.5 → v0.9.0 arc, incl. the BUG-20 post-mortem). The separate Remediation Plan note was folded into it and deleted 2026-10-19.
- **`Session Log — Session 2A Handoff, ADR-010 slice A (2026-10-20).md`** — the mid-session handoff written when Session 2A paused; superseded (2A shipped as v0.9.9 on 2026-10-21, and its design notes are now ADR-010's implementation note). Kept as a record of the method; nothing in it is still pending.
- **`Session Log — BUG-36 + BUG-29 Handoff (2026-10-22).md`** — the mid-session handoff written when context was cleared after the BUG-36/34 fix; completed the same day (v0.10.2). Kept as a record of the method (tests first, edit fuzz, the counting-fuzz comparison harness); nothing in it is still pending.
- **`Session Log — FR-057 Real-Scenario Context (2026-08-04).md`** — the three-attempt live authoring session that drove v0.9.2/v0.9.3; the FR-057 build plan was deleted 2026-10-19 (its reasoning is ADR-008).
- **`dita-architect-market-analysis.md`** — March 2026 competitive positioning; the roadmap's strategic lens is derived from it.

Session logs and plans that need to survive context-window limits are written there, not to the repo. `PROJECT_LOG.md` (in-repo) remains the per-session implementation log.

The Obsidian folder also contains **symlinks** to `future-state/BACKLOG.md` and `future-state/feature-requests.md` (created 2026-07-18) so they're readable from the vault. The repo copies are canonical and git-tracked (ADR-005); the symlinks are views, not duplicates — always edit via the repo paths.

---

## Multi-Agent Pipeline

A 9-step pipeline built on the Claude Agent SDK (`@anthropic-ai/claude-agent-sdk`). **It is a tool, not the default.** Every release since v0.8.5 was built directly with Gates 1–7 applied by hand. Its last run was the 2026-11-02 dry-run (all nine steps completed on a disposable one-test task after the persona model IDs were updated to `claude-opus-5-5` / `claude-sonnet-5-5`); that run found that every hard gate fails open on a report with no verdict token and that branch isolation falls back silently — fix both before trusting it on a milestone. See "When to use the pipeline vs. working directly" below for the rule.

### How to invoke

```bash
npx tsx agents/run.ts "Your development request"
```

The pipeline creates a `pipeline/<timestamp>` git branch before implementation so changes are isolated and diffable. It resumes from the last checkpoint if interrupted.

### Pipeline steps

| Step | Agent | Role | Gate |
|---|---|---|---|
| 1 | **Rafael Santos** (Eng Manager) | Kickoff brief — scopes the request, identifies risks | — |
| 2 | **Anna Sidorova** (Staff Engineer) | Architecture plan — files to change, approach, invariants | — |
| 3 | Code Discovery | Reads targeted files before implementation | — |
| 4 | **Jamie Okafor** (Senior Frontend) | Implementation | Retried if step 5, 7, or 8 fails |
| 5 | **Elena Vasquez** (Principal Engineer) | Code review — emits PASS/FAIL verdict | Hard gate; triggers Jamie retry on FAIL |
| 6 | **Maya Chen** (UX Engineer) | UX review — advisory only | Non-blocking |
| 7 | **Marcus Wren** (DevOps) | Build verification (`npm run build`) | Hard gate; triggers Jamie retry on BUILD FAIL |
| 8 | **Taylor Brooks** (QA Lead) | Test run — emits ALL PASS/FAILURES verdict | Hard gate; triggers Jamie retry on FAILURES |
| 9 | **Rafael Santos** | Wrapup — summary + appends to `PROJECT_LOG.md` | — |

Each step writes its output to a report file in `agents/.reports/` (not `agents/shared/`, which holds the pipeline's source helpers) via `file-comm.ts`; `pipeline-health.json` there records per-step status. The orchestrator reads these reports to feed context forward. The pipeline creates its branch but never commits, so inspect its result with `git status`, not `git diff main`.

### Engineering culture (baked into every agent prompt)

- WYSIWYG/DITA parity is the top acceptance criterion for every feature
- Writer experience wins over developer convenience
- TypeScript strict — no `any`, no unused variables, zero warnings
- Kiryl is the only maintainer — write code he can read and maintain alone
- Prefer editing existing files; follow existing patterns

### When to use the pipeline vs. working directly

*Rewritten 2026-10-20 to match how the project actually works.* The pipeline earns its overhead when you need **independent review**, not **breadth**. Breadth across Swift and TypeScript is held better by one Fable session, because the pipeline's hand-offs lose context between agents (that is why the Fable weight exists).

Use the pipeline when:
- The task is **well specified and mechanical across files** and the risk is sloppiness, not a wrong idea. A fixed list of items each needing a Swift selector and a bridge method, with a one-line exit test (the v0.14 menu bar), is the canonical case.
- You want a **reviewer who did not write the code**. Running only the Elena (review) step on a finished diff is the fresh-context adversarial review the roadmap requires for Fable milestones (v0.13, v0.14).
- It is the **per-minor anti-entropy consolidation pass** (GOVERNANCE Stage 5): a sweep for duplication that files debt as BACKLOG rows.
- You need **parallel investigation of independent subsystems**, like the 2026-07-17 codebase review.

Work directly (gates applied by hand) when:
- The **invariants are still being discovered** — serializer contract changes, tracked-changes machinery, anything where one wrong assumption ships silent corruption. One context must hold everything (v0.9.7's troubleshooting work changed design three times as live facts arrived).
- The work is **discovery**: probing the Heretto REST API, reading Lexical source, counting real occurrences.
- It is **Haiku or Sonnet weight**, a version bump, or a backlog/FR update.

Before any milestone use: run `npx tsx agents/run.ts` on a trivial, disposable request and confirm all nine steps complete, the reports land in `agents/.reports/`, and the `pipeline/<timestamp>` branch is created. Probe the persona model IDs first with `npx tsx agents/probe-model.ts <model>` — the SDK reports a refused model as a *successful* result whose text is the 403, which the orchestrator cannot see. The 2026-11-02 dry-run passed mechanically; its hand-off log (`agents/.reports/wrapup.md`, PROJECT_LOG) lists the gate defects (F3, F7, F9) to fix before the pipeline's verdicts can be trusted.

---

## HTTP API

[API.md](./API.md) is the contract: every endpoint, request/response shape, the `success` + `httpStatus` envelope, and worked examples. The three facts that shape any change here:

- **The tab API is native-only (port 3001)** — `/api/status`, `/api/tabs`, `/api/tabs/:id/*` reach live editor state only through the Swift↔JS bridge (`window.__ditaApi`, ADR-007). The dev server (port 3000) serves **only** `/api/load-content` + `/api/pending-loads`.
- **Writes propose, they do not apply** — `PUT /api/tabs/:id/content` and `POST /api/tabs/:id/insert-section` both stage a `pendingReview` that the author accepts or rejects in the XML pane (ADR-008); `POST /api/tabs/:id/save` is refused while a review is pending.
- No authentication; the listener is loopback-bound with a 30 s idle timeout.

---

## Heretto Credentials

Stored in `~/heretto.json` — `{ "host": "yourcompany.heretto.com", "rootUuid": "<content-folder-uuid>", "email": "...", "token": "..." }`. Both run modes read from this file. Settings ▸ Heretto can write it too. `host` is the Heretto instance hostname (scheme and trailing slash are stripped). `rootUuid` is the content folder the browser opens on and the connection probe hits; it lives in `useHerettoCms` state as `herettoRootUuid` (loaded from `/heretto-credentials` on mount) and is passed to `HerettoBrowserModal` as a prop. Nothing tenant-specific is hardcoded (FR-062 slices 1–2). In dev mode the Vite proxy target is fixed at startup, so a host change needs a dev-server restart. Two proxied prefixes, in both shells with the same Basic auth: `/heretto-api/…` → `https://<host>/rest/…` and (v1.2.0) `/heretto-search` → `https://<host>/ezdnxtgen/api/search`; `tests/heretto-search-proxy.test.ts` checks the two shells agree. Heretto's folder XML carries `parent-folder-id`; walking it upward from any folder reaches a parentless `master` folder, which is the discovery path for FR-062 slice 3.

**Important:** The Heretto connection indicator checks `res.ok` AND `content-type: application/xml`. An HTTP 200 with an HTML body (SPA fallback) does not set the green indicator.

**Metadata and links endpoints (ADR-019, read live 2026-11-20).** A file's metadata is read only from the file resource, `GET /rest/all-files/{uuid}`: every `<meta name>` (values padded with whitespace; empty fields present), `<owner>` as an element, `created`/`last-modified` as epoch-ms attributes. `GET …/metadata` answers **501**; `PUT …/metadata` with `<metadata><meta name="…">…</meta></metadata>` **merges** (an unsent field survives), accepts any name (a typo creates a stray field) and leaves the content checksum alone. **Heretto keeps no history of API metadata writes**: the app's backup is the only undo. `GET …/lock` is `<lock />` when free, `<lock locking-user="…"/>` when held; never POST a lock under another name. `GET …/links/inbound` lists `<link source-file-id source-file-uri link-target>`; `GET …/links/dependencies` lists `<resource id relative-uri checksum>`, the file itself included; **an unknown UUID answers 200 with an empty body** on both. A zero-row search's `facetResults` returns counts for every indexed field whatever was asked for, which is where the tenant's field names and `status` values come from (nine statuses on the live tenant, not three).

---

## Testing

```bash
npm test          # run all tests once
npm run test:watch  # watch mode
npm run test:coverage
```

Tests live in `tests/`. Key suites: `tests/sync/round-trip.test.ts` (XML→Lexical→XML fidelity), `tests/sync/byte-stability.test.ts` (Gate 1 corpus, incl. the FR-064 `sampled/` real topics), `tests/sync/inline-reconcile.test.ts` (ADR-010 R1–R6; R1 asserts zero false rewrites over the whole corpus), `tests/sync/inline-wrap.test.ts` (ADR-010 I1–I7: every wrap element × 13 contexts), `tests/inline-wrap-plugin.test.tsx` (wrap commands, shortcuts, and the Suggesting-mode block through the real component tree), `tests/sync/structure-check.test.tsx` (FR-063: zero false warnings over the corpus), `tests/sync/inline-containers.test.ts` (BUG-34/36/42: edits inside container inlines, C9 for a new run with nothing beside it), `tests/sync/table-cells.test.ts` (BUG-29 T1–T6 in both table kinds, BUG-40 `<dd>`), `tests/sync/format-element-splice.test.ts` (BUG-37: splicing inside a `<b>`/`<i>`/`<codeph>`), `tests/sync/mixed-format-element.test.ts` (BUG-44: a `<b>`/`<i>`/`<codeph>` with element children), `tests/sync/source-spelling.test.ts` (BUG-31/ADR-012: the source-spelling pass, incl. a seeded randomized case), `tests/sync/adjacent-lists.test.ts` (BUG-26: two same-type lists stay two lists), `tests/sync/serializer-metadata.test.ts` (BUG-30/41: no invented XML declaration, `@cols` rewritten only when it changed), `tests/token-format-reset.test.tsx` (BUG-39), `tests/cascade-separator.test.tsx` (BUG-43), `tests/xml-insert.test.ts` (FR-045 API insertion transform), `tests/xml-format.test.ts` (BUG-45: the real `formatXml` over every corpus fixture — same editor text, text-holding elements byte-identical, idempotent), `tests/bug45-load-verbatim.test.tsx` (BUG-45: every load path keeps the source bytes), `tests/sync/ref-chips.test.ts` (BUG-46: every ref-carrying inline element is a chip that serializes as its own element), `tests/heretto-map-loader.test.ts` (ADR-013 I1/I1b: the real Altitude maps, precedence, depth, caps, path resolution), `tests/key-registry.test.tsx` (I2/I3/I5: chip states change no byte; silent restore), `tests/cross-file-xref.test.tsx` (I6 + BUG-48's CSS rule), `tests/insert-variable.test.tsx` (FR-066 / I4), `tests/content-model-validate.test.ts` (FR-067/ADR-014 I1/I2: the corpus clean, the four P2-36 I3 constructs with element/parent/location), `tests/content-model-save-gate.test.tsx` (I3: a blocked Save/Replace never reaches `fetch` or touches `xmlContent`/`savedXmlRef`/dirty flags), `tests/native-api-bridge.test.ts` (ADR-008 + FR-067/ADR-014 I4: `saveTab`'s `{error, details}` contract), `tests/tracked-changes/pi-carrier.test.ts` (ADR-015 decision 1: the PI data ↔ mark mapping), `tests/sync/review-carrier.test.ts` (ADR-015 I1–I5: the corpus parses to no mark; suggest → save → reopen keeps the change list; Reject All / Accept All after a reopen are byte-exact; Heretto's own raw samples in `tests/sync/fixtures/review-carrier/` open as the right marks), `tests/sync/review-carrier-hardening.test.ts` (the adversarial review's six confirmed defects, each pinned), `tests/review-carrier-plugin.test.tsx` (live Lexical → XML sync in Suggesting mode, the open-in-Suggesting switch, the panel's rows and unsupported suggestions, Accept All through the plugin), `tests/native-menu-wiring.test.ts` (ADR-016 I1/I2: the Swift `MenuAction` table and `MENU_BRIDGE_METHODS` agree in both directions; the P2-39/P2-40 shortcuts, no collision with the cheat sheet; since ADR-018, no theme submenu or check-mark machinery, and the Settings… ⌘, and Appearance… rows), `tests/native-menu-bridge.test.ts` (every menu method calls its in-app handler and answers `{success, httpStatus}`; bad arguments are 400; the two registrars coexist; `exportFinished` toasts), `tests/native-messages.test.ts` (the `ditaPrint` and `ditaSaveFile` script messages), `tests/print-exporter-threading.test.ts` (v1.4.2: the print operation's `didRun` callback runs on AppKit's own thread, so it only hops to the main queue; a source check over `PrintExporter.swift`), `tests/appearance-registry.test.ts` (ADR-018 A1: the 63-variable registry equals every `index.css` block; the run-time base values are the CSS), `tests/appearance-profiles.test.ts` (A1/A3/A4: built-ins, applying without a leak, editing, deleting, export/import, the value check, the 42 stored theme pairs), `tests/settings-store.test.ts` (A2/ST1: a test per legacy key, migrate-once, a failed write keeps the old keys, slice-by-slice tolerance), `tests/use-appearance.test.tsx`, `tests/workbench/settings-modal.test.tsx` + `tests/workbench/appearance-drawer.test.tsx` (the modal's pages and the credentials form the Heretto Status modal hosted; the drawer over the real hook: live preview, read-only built-ins, import refusal), `tests/workbench/appearance-surfaces.test.tsx` (the retired theme controls stay gone, the opt-in XML open, `/api/status`'s profile, one owner of preference keys), `tests/workbench-layout.test.ts` + `tests/use-workbench-layout.test.tsx` (ADR-017 W1/W3/W7: the layout model and hook — defaults, round trip, every corrupt shape, the split-key migration, the review rising edge, browser-only key bindings), `tests/heretto-search.test.ts` + `tests/workbench/search-view.test.tsx` (FR-072 S1/S2: the request is the user's filters and nothing else, one page size, 401 in plain words; rows and opening), `tests/map-tree.test.ts` + `tests/workbench/map-view.test.tsx` (FR-071 M1–M3 over the real fixture maps: 33 top-level topicrefs and the Glossary submap's 17, keys unchanged, missing vs could-not-check, the view writes no tab), `tests/heretto-ancestry.test.ts`, `tests/heretto-search-proxy.test.ts`, `tests/workbench/*` (W4/W5/W7 at the component level: the title row without dropdowns under both protocols, the rail popovers, the Explorer's eleven-request path and open-topic shape, no Monaco remount across close/reopen; `w2-load-paths.test.ts` pins that no loader can reach the layout), `tests/p2-25-troubleshooting-template.test.tsx` (the troubleshooting template: empty title/shortdesc, real condition/cause/remedy shape, content-model clean, byte-stable round trip; `TopicTypeModal`'s `types` prop), `tests/bug47-decorator-export-json.test.ts` (all six decorator nodes export and import JSON; `editorState.toJSON()` and the clipboard-copy path no longer throw), `tests/bug51-stale-tab-state.test.ts` (a `setTabs`-timing harness that models React's real lag — unlike `tests/native-api-bridge.test.ts`'s synchronous one — proving a second API call in the same tick now sees the first's write), `tests/heretto-metadata.test.ts` (ADR-019 MD1/MD2: the record, the protected set, the Add-field name rule, the PUT body, and every outcome of `saveMetadata` against the fake tenant: locks, changed-since-loaded, no backup no PUT, three read-backs, a field that moved), `tests/heretto-links.test.ts` (MD7), `tests/heretto-fields.test.ts`, `tests/metadata-panels.test.ts` (the form model), `tests/metadata-backup.test.ts` (the backup file and the two shells' routes kept equal), `tests/use-heretto-metadata.test.tsx` (MD3 and the per-tab hooks), `tests/workbench/metadata-panels.test.tsx` (MD5, the panels' states, edit/add/save through the real hook), `tests/workbench/metadata-wiring.test.tsx` (MD6, the close question, W2 kept), `tests/document-splice.test.ts` (v1.4.1 MD4: the scanner agrees with the browser's parser on every corpus topic; each splice changes only its bytes; insert then remove is byte-identical), `tests/document-fields.test.ts` (MD4 over the corpus for every editable field of all three panels: the change sits inside one element and an edit plus its revert gives back the original bytes; every add in DITA order; glossentry roles), `tests/use-document-edit.test.tsx` (the commit, the no-op, the refusal, read-only in Suggesting mode and during a review), `tests/workbench/document-panels.test.tsx` (an unedited open-and-close of every panel over the corpus commits nothing; blur/Enter/Escape; MD6 with all six panels). The fake tenant (`tests/helpers/fakeHeretto.ts`) answers metadata, locks, links, a merging metadata PUT (with ignored fields, lagging reads and a concurrent writer on request) and the backup route.

**Opt-in edit fuzz:** `npm run test:edit-fuzz` (about 30 s, skipped in `npm test`) appends a word to every editable text node of every corpus fixture (1,422 edits, the five raw-Heretto review-carrier fixtures included) and fails on any lost, added, duplicated, or reordered content, any reconciler bail, or any edit whose source-spelling pass changed the document tree (ADR-012 B2), outside the causes it lists as already filed (`KNOWN_FIXTURES`, empty). Run it after any change to the parser, the serializer, `sync/inline-reconcile.ts`, or `sync/source-spelling.ts`; when a listed bug is fixed, remove its allowance.

**Byte-stability is exact:** since v0.10.4 `byte-stability.test.ts` compares byte for byte with no declared normalization (trailing whitespace at EOF included) and has no known failures.

Test-harness facts that cost time once: a non-headless Lexical editor with no mounted root rebuilds its selection from the (absent) DOM at the start of every update, so multi-update tests must re-select; register history *before* parsing, as the app's `HistoryPlugin` is; and mount a `ContentEditable` in component tests or Lexical will not commit updates.

---

## Current Backlog Summary

This file does not carry a copy of the backlog; copies go stale (the one that used to live here was two releases behind when it was removed on 2026-10-19). Read `future-state/BACKLOG.md` directly. The shape to expect: **Bugs** in three lanes (Blocking now / Sweep-ready / Larger) and **Features** in dependency chains plus Standalone, scheduled by the two-lane rule (**Fix Now** vs **Batch**); priority tiers P0–P3 are retired and old `P#-NN` IDs are stable labels only. The milestone order for feature sessions is in the Obsidian roadmap (see Versioning Policy below).

---

## macOS Native App — Menu Bar

The placement rule (menu bar vs in-app toolbar/header, dual-path, "File Options stops growing") is
**ADR-016 decision 1** in [`future-state/decisions.md`](./future-state/decisions.md) — read it there.
The shape it fixes (ADR-016 decisions 2–3): every bridge-backed menu item is **one row of the
`MenuAction` table** in `macos/Sources/DITAArchitect/AppDelegate.swift` (title, key, modifiers,
`__ditaApi` method, args; one shared selector) **plus one method** registered by
`lib/native-menu-bridge.ts` (`MENU_BRIDGE_METHODS`), which calls the same handler the in-app control
calls and answers `{success, httpStatus, …}`. `tests/native-menu-wiring.test.ts` reads both and fails
when they disagree, or when a menu shortcut collides with the cheat sheet
(`constants/keyboard-shortcuts.ts`, category `macOS menu (native app)`). Native-only items (About,
Open Local File… → `NSOpenPanel` → the existing `loadContent`) have no bridge half by design.
**ADR-017 (v1.1.0) retired both header dropdowns** (ADR-016 decision 1's "the Heretto dropdown stays in the header
permanently" is superseded): the File menu gained Convert Topic Type… and the map rows, the View menu the four
views (`⌘1`–`⌘4`), a Panels submenu (one `togglePanel(id)` row per rail panel; XML keeps `⌘\`) and Toggle Right Rail
(`⌥⌘\`); browser mode reaches the same command set through the Explorer view's `…` menu (Gate 3 by command set).
**ADR-018 (v1.3.0) retired the View menu's Theme and XML Syntax Theme submenus** (with their check marks, `menuNeedsUpdate`, the `UiState` cache and the `ditaUi` push): a fixed table cannot list custom profiles. In their place, **View ▸ Appearance…** (`openAppearance`) and **DITA Architect ▸ Settings… ⌘,** (`openSettings`); `setAppearanceProfile(id)` / `getAppearance()` replace `setTheme` / `setXmlTheme` / `getActiveTheme` for the smoke. In the browser, Settings and Appearance are reached through the gear (there is no browser binding for ⌘,, which Chrome keeps for its own settings). Export as
PDF is `PrintExporter.swift` (save panel → hidden print `WKWebView` → `printOperation(with:)` →
PDFKit page-number footers → `exportFinished` callback); the browser run mode keeps its print dialog —
the one accepted Gate 3 asymmetry, there being no save panel in a browser.

---

## Versioning Policy

DITA Architect uses **Semantic Versioning**: `MAJOR.MINOR.PATCH`

| Number | When to bump | Example |
|---|---|---|
| **MAJOR** | Reserved for 1.0.0 — the "shipped game". Not used yet. | `0.x.x → 1.0.0` |
| **MINOR** | A meaningful new capability that changes what the app can do | `0.8.x → 0.9.0` |
| **PATCH** | Bug fixes, polish, small additions that don't open a new capability | `0.8.1 → 0.8.2` |

**No four-part versions.** The old `0.9.6.1` / `0.9.3.1` style is retired. Every hotfix or urgent fix is the next patch number — `0.8.1 → 0.8.2`, never `0.8.1.1`.

**What counts as MINOR vs PATCH:**
- MINOR: new API endpoint surface, new editor capability (table editing, external load API, print/export, AI insert-section), significant new visual system (body element indicators, page-canvas layout)
- PATCH: bug fixes, UX copy, accessibility, theme tweaks, polish, extending an existing capability

**Roadmap:** the roadmap of record is the Obsidian note `Roadmap — DITA Architect (2026-07-18).md` (see "Obsidian Notes Folder" above). Summary as of 2026-10-20: `0.9.7` displaced items (P2-25 troubleshooting parser, FR-049 placeholders, FR-061 Navy theme) → `0.9.8` sampled corpus + grammar discovery → `0.9.9` ADR-010 slice A inline reconciler (fixes BUG-32/33) → `0.10.0` wrap-selection inline authoring (ADR-010 slice B) → `0.11.0` map-aware authoring → `0.12.0` validation → `0.13.0` review carrier → `0.14.0` native menu bar → `1.0.0` daily driver. Consult the note before choosing a feature session; update it at milestone boundaries.

**Version history mapping** (old four-part numbering → SemVer) lives in `future-state/HISTORY.md` under "Version numbering map".

---

## Filing Bugs and Feature Requests

`future-state/BACKLOG.md` is split into two lists — **Bugs** and **Features** — because they're handled differently. There are no priority tiers; schedule with the two-lane rule documented at the top of the backlog (**Fix Now** vs **Batch**). Numbering: new bugs are `BUG-NN`; new features keep their `FR-NNN` from `feature-requests.md`. Old `P#-NN` IDs are retained as stable labels only.

### Bugs

Triage every new bug in ~30 seconds and drop it into one subsection of the backlog's **Bugs** list — the subsection *is* the schedule signal:

| Subsection | Use when | What happens |
|---|---|---|
| 🔴 **Blocking now** | Blocks you from using the tool, or **corrupts data** (emits invalid XML Heretto rejects/mangles) | Fix immediately, on its own, ship a patch |
| 🟡 **Sweep-ready** | Small, contained (Haiku/Sonnet) | Batch — clear with the next bug sweep when ~4–6 pile up |
| 🔵 **Larger** | Architectural, spans layers, or root cause not fully known (Opus / Multi-agent) | Gets its own dedicated session |

The backlog row is the record — one to a few sentences covering what's broken, the file and rough line where it lives, the fix direction, and a **model weight** (table below). Do not fix a bug the moment it's filed unless it's Blocking now — batching is the point.

A `bugreports/` file is **only warranted when**:

- The investigation produces code-level detail that won't fit a table cell — specific line numbers, before/after snippets, the non-obvious reason existing tests missed it
- Multiple distinct root causes cluster under one symptom (e.g. four separate bugs all causing the same image-not-rendering failure)
- Someone other than the coder contributed analysis (UX review, external input) that should be preserved as a named artifact
- The root cause involves a subtle invariant or mechanism (e.g. Lexical format inheritance) that a future reader would not deduce from the fix alone

If none of those apply — backlog row only. Do not create a bugreport file for bugs that haven't been investigated yet; the file should document what was *found*, not speculate about what might be there. Name it `BUG-short-kebab-description.md` and link it from the backlog row.

| Weight | When to use |
|--------|-------------|
| **Haiku** | Mechanical one-liner fixes — a wrong constant, a missing condition, a copy change |
| **Sonnet** | Contained fixes requiring reasoning about one or two files — logic bugs, serialization edge cases, small new behaviors |
| **Opus** | Fixes requiring architectural understanding across multiple files, or where the root cause is not yet fully known |
| **Fable** | Reserve for work where the risk is *incomplete invariant tracking in a single context*: cross-cutting refactors of the round-trip contract, rebuilds of subtle stateful machinery (tracked changes), sessions where one wrong assumption ships silent data corruption. Also consider it as a replacement for Multi-agent when the driver was cross-language breadth rather than the need for independent review gates — one Fable session holding Swift + TypeScript together avoids the pipeline's cross-agent context loss (keep the build/review/test gates as checkpoints). |
| **Multi-agent** | Fixes that span Swift + TypeScript simultaneously, or require parallel investigation of independent subsystems; use `agents/run.ts`. Before choosing this, check whether the Fable row above fits better — Multi-agent earns its overhead when you need *independent* review perspectives, not just breadth. |

When in doubt, pick the weight that matches the complexity of the *investigation*, not just the eventual one-line fix — a subtle invariant that takes an hour to find is Opus even if the patch is small.

### Feature Requests

Feature requests go in `future-state/feature-requests.md` with a `**Status:** Open` field. Substantial features that graduate to active work also get a row in the **Features** list of `future-state/BACKLOG.md`, placed in the right dependency chain or under Standalone — the FR file holds the full design rationale and user story; the backlog row holds the dependency order, model weight, and execution criteria. Features are chosen deliberately, one at a time, top-down within a chain — pick one when you want new capability.

Update the FR `**Status:**` field to `Shipped (vX.Y.Z, YYYY-MM-DD)` at version bump time.

---

## Version Bump Checklist

When bumping the version in `constants/version.ts` and writing release notes:

1. Update the version string in `package.json` and add release notes entry at top of `RELEASE_NOTES` array in `constants/version.ts`
2. Move shipped backlog items from `future-state/BACKLOG.md` to the Completed section of `future-state/HISTORY.md`, and add a dated changelog bullet there
3. **Delete resolved bug reports** — scan `bugreports/` and remove any files for bugs that shipped in this release
4. **Update feature request statuses** — scan `future-state/feature-requests.md` and update the `**Status:**` field to `Shipped (vX.Y.Z, YYYY-MM-DD)` for any FRs that shipped in this release
5. **Sync `macos/Sources/DITAArchitect/Info.plist`** — update `CFBundleShortVersionString` to the new version
6. Run `macos/build.sh` (web bundle + Swift shell + Info.plist) — `npm run build:app` alone does not recompile Swift or refresh the bundled Info.plist
7. If the serializer or parser changed: confirm every fixture in `tests/sync/fixtures/` (including `sampled/`, FR-064) is still byte-stable, and add a fixture for any new structure the release handles
8. Relaunch the app and run the 10-minute smoke pass; record it in the HISTORY row
9. Commit, create an **annotated** tag (`git tag -a vX.Y.Z -m "…"`), `git push origin main --follow-tags`, confirm the tag on GitHub with `git ls-remote --tags origin`. `--follow-tags` pushes annotated tags only; a lightweight tag is silently left behind (v0.9.9 had to be pushed by name)

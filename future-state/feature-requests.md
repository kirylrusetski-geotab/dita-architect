# DITA Architect — Feature Requests

Feature requests are differentiated from action items and bugs. Items here are considered for future work based on priority and impact.

Each open FR opens with a **problem-first header** so the *why* is legible before the *how*:

- **Problem:** what's missing/wrong for the writer (not the solution)
- **Signal:** evidence it matters — who hit it, when, how often
- **Smallest slice:** the minimum shippable cut that relieves the Problem
- **Serves:** which acceptance criterion it advances (top criterion: WYSIWYG/DITA parity; writer experience over developer convenience)

Detailed sections below exist only for open items. Shipped items are fully recorded in the table.

---

## All Feature Requests

|     | ID                                                                                              | Title                                                                             | Requested  | Status                    |
| --- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------- | ------------------------- |
| 🟢  | FR-001                                                                                          | Add "Beautify" button to XML toolbar                                              | 2026-03-10 | Shipped v0.6.1            |
| 🔴  | [FR-002](##fr-002-release-notes-version-browser-in-whats-new-modal)                             | Release notes version browser in What's New modal                                 | 2026-03-12 | Open                      |
| 🟢  | FR-003                                                                                          | Empty states for Heretto file browser                                             | 2026-03-12 | Shipped v0.6.2            |
| 🟢  | FR-004                                                                                          | Inline validation hints in the visual editor                                      | 2026-03-12 | Shipped v0.9.0            |
| 🔴  | [FR-005](#fr-005-keyboard-shortcut-cheat-sheet)                                                 | Keyboard shortcut cheat sheet                                                     | 2026-03-12 | Open                      |
| 🟢  | FR-006                                                                                          | Hover element labels in visual editor                                             | 2026-03-13 | Shipped v0.6.0            |
| 🟢  | FR-007                                                                                          | Structural color bars for DITA body elements                                      | 2026-03-13 | Shipped v0.6.0            |
| 🟢  | FR-008                                                                                          | Light theme warmth refinement                                                     | 2026-03-13 | Shipped v0.6.0            |
| 🟢  | FR-009                                                                                          | Add aria-label to Format XML button                                               | 2026-03-13 | Shipped v0.6.2            |
| 🟢  | FR-010                                                                                          | Improve Format XML error toast specificity                                        | 2026-03-13 | Shipped v0.6.2            |
| 🟢  | FR-011                                                                                          | Refine external load toast copy                                                   | 2026-03-13 | Shipped v0.7.1            |
| 🟢  | FR-012                                                                                          | Improve HerettoReplaceModal recovery text                                         | 2026-03-13 | Shipped v0.7.2            |
| 🟢  | FR-013                                                                                          | Improve DiffViewer empty state copy                                               | 2026-03-13 | Shipped v0.7.2            |
| 🟢  | FR-014                                                                                          | Use contextual placeholder in HerettoStatusModal                                  | 2026-03-13 | Shipped v0.7.2            |
| 🟢  | FR-015                                                                                          | Rename `Commit` button to `Save to Heretto`                                       | 2026-03-13 | Shipped v0.9.1.1          |
| 🟢  | FR-016                                                                                          | Use writer-friendly vocabulary in Heretto status bar                              | 2026-03-13 | Shipped v0.9.1.1          |
| 🟢  | FR-017                                                                                          | Editor status API endpoint                                                        | 2026-03-16 | Shipped v0.7.3            |
| 🟢  | FR-018                                                                                          | List open tabs API endpoint                                                       | 2026-03-16 | Shipped v0.7.3            |
| 🟢  | FR-019                                                                                          | Read tab content API endpoint                                                     | 2026-03-16 | Shipped v0.7.3            |
| 🟢  | FR-020                                                                                          | Update tab content API endpoint                                                   | 2026-03-16 | Shipped v0.8.0            |
| 🟢  | FR-021                                                                                          | Save tab to Heretto API endpoint                                                  | 2026-03-16 | Shipped v0.8.0            |
| 🟢  | FR-022                                                                                          | Format tab XML API endpoint                                                       | 2026-03-16 | Shipped v0.8.0            |
| 🟢  | FR-023                                                                                          | Tab content statistics API endpoint                                               | 2026-03-16 | Shipped v0.8.0            |
| 🟢  | FR-024                                                                                          | Table context menu (insert/delete rows and columns)                               | 2026-03-16 | Shipped v0.7.2            |
| 🟢  | FR-025                                                                                          | Insert Table toolbar action                                                       | 2026-03-16 | Shipped v0.8.0            |
| 🔴  | [FR-026](#fr-026-table-context-menu-accessibility-aria-roles-and-keyboard-navigation)           | Table context menu accessibility (ARIA roles and keyboard navigation)             | 2026-03-16 | Open                      |
| 🟢  | FR-027                                                                                          | User feedback for prevented table operations                                      | 2026-03-16 | Shipped v0.9.1.1          |
| ⚫   | FR-028                                                                                          | Polish body element hover frame interaction                                       | 2026-03-16 | Superseded by FR-032      |
| 🟢  | FR-029                                                                                          | Page-view layout for the visual editor                                            | 2026-03-16 | Shipped v0.9.5            |
| 🟢  | FR-030                                                                                          | Render Heretto images in the visual editor                                        | 2026-03-27 | Shipped                   |
| 🟢  | FR-031                                                                                          | "Loaded from Heretto" status state for freshly opened topics                      | 2026-03-27 | Shipped                   |
| 🟢  | FR-032                                                                                          | Extend body element indicators to non-task topic types                            | 2026-03-27 | Shipped (P2-32/33/34/35)  |
| 🟢  | FR-033                                                                                          | Normalize separators in "Open from Heretto" search                                | 2026-03-30 | Shipped v0.9.1.1          |
| 🟢  | FR-034                                                                                          | Larger Replace in Heretto preview modal with fluid diff height                    | 2026-04-06 | Shipped v0.9.1.1          |
| 🟢  | [FR-035](#fr-035-connect-a-map--key-registry-keyref-validation-and-cross-file-xref-validation)  | "Connect a Map" — key registry, keyref validation, and cross-file xref validation | 2026-04-10 | Shipped v0.11.0 (2026-10-28, ADR-013) |
| 🔴  | [FR-036](#fr-036-map-discovery--surface-ditamaps-that-reference-the-current-topic)              | Map discovery — surface ditamaps that reference the current topic                 | 2026-04-10 | Open                      |
| 🔴  | [FR-037](#fr-037-general-discoverability--empty-states-onboarding-hints-and-feature-surfacing)  | General discoverability — empty states, onboarding hints, and feature surfacing   | 2026-04-13 | Open                      |
| 🟢  | FR-038                                                                                          | Base visual styling for xrefs in the visual editor                                | 2026-04-14 | Shipped v0.9.3            |
| 🟢  | [FR-039](#fr-039-macos-native-app--menu-bar-structure-and-item-placement-policy)                | macOS native app — menu bar structure and item placement policy                   | 2026-05-25 | Shipped v0.14.0 (2026-11-02, ADR-016) |
| 🔴  | [FR-040](#fr-040-element-insertion-mode--before-after-wrap-in-the--menu)                        | Element insertion mode — Before, After, Wrap in the `+` menu                      | 2026-05-25 | Open                      |
| 🟢  | FR-041                                                                                          | `POST /api/load-content` should accept an optional Heretto UUID                   | 2026-05-27 | Shipped v0.9.6.1          |
| 🟢  | FR-042                                                                                          | `insert-section` tracked changes must serialize back to DITA XML on accept        | 2026-05-27 | Shipped v0.9.6.1          |
| 🟢  | FR-043                                                                                          | `insert-section` should support block-level elements into flat `<conbody>` topics | 2026-05-27 | Shipped v0.9.6.1          |
| ⏸️  | [FR-044](#fr-044-altitude-by-geotab-theme)                                                      | Altitude by Geotab theme                                                          | 2026-06-02 | Parked — Rolled back 2026-07-20 |
| 🟢  | FR-045                                                                                          | Monaco-diff review surface for API insertions                                     | 2026-06-04 | Shipped v0.8.8            |
| 🟢  | FR-046                                                                                          | Marks-as-data tracked changes in Lexical (suggesting mode)                        | 2026-06-04 | Shipped v0.9.0            |
| 🟢  | [FR-047](#fr-047-byte-stability-test-corpus--shared-test-editor-factory)                        | Byte-stability test corpus + shared test editor factory                           | 2026-07-17 | Shipped v0.9.0 (`090d1d0`, 2026-07-17) |
| 🟢  | [FR-048](#fr-048-test-suite-triage--gate-5-artifacts)                                           | Test-suite triage — Gate 5 artifacts                                              | 2026-07-17 | Shipped v0.9.0 (`4b1ccc7`, 2026-07-17) |
| 🟢  | [FR-049](#fr-049-true-placeholders-for-template-titleshortdesc-empty-node--css-decoration)      | True placeholders for template title/shortdesc                                    | 2026-07-17 | Shipped v0.9.7            |
| 🟡  | [FR-050](#fr-050-native-pdf-export--print-fidelity-pass)                                        | Native PDF export + print fidelity pass                                           | 2026-07-17 | Slice 1 shipped v0.14.0 (2026-11-02, ADR-016); slice 2 parked |
| 🟡  | [FR-051](#fr-051-tracked-changes-v2--format-marks-block-merge-tracking-dita-round-trip-carrier) | Tracked changes v2 — format marks, block-merge tracking, DITA round-trip carrier  | 2026-07-17 | Carrier slice shipped v0.13.0 (2026-11-02, ADR-015); format marks, block merges, residuals open |
| 🟢  | FR-052                                                                                          | Markdown rendering in release notes                                               | 2026-07-20 | Shipped v0.9.1            |
| 🟢  | FR-053                                                                                          | Release notes modal — X button replaces Close button                              | 2026-07-20 | Shipped v0.9.1            |
| 🟢  | [FR-054](#fr-054-heretto-folder-tree-view-in-browser-modal)                                   | Heretto folder tree view in browser modal                                         | 2026-07-20 | Shipped v1.1.0 (2026-11-17, via FR-070, in the sidebar) |
| 🟢  | [FR-055](#fr-055-read-active-tab-content-api-endpoint)                                        | Read active tab content API endpoint                                              | 2026-07-30 | Closed 2026-10-20 — already shipped (`GET /api/tabs/:id/content`, v0.3.3) |
| 🟢  | FR-056                                                                                          | API content loads flush into suggesting mode                                      | 2026-08-04 | Shipped v0.9.2            |
| 🟢  | FR-057                                                                                          | API whole-document replace rendered as a reviewable diff                          | 2026-08-04 | Shipped v0.9.3            |
| 🔴  | [FR-058](#fr-058-ingest-api-whole-document-replace-as-tracked-marks)                           | Ingest API whole-document replace as tracked marks                                | 2026-08-04 | Open — re-sequenced 2026-11-17 into the UI Overhaul chain (slice 1 with FR-078, Session 6, v1.6.0; whole-document diff = slice 2, its own session) |
| 🔴  | [FR-059](#fr-059-expose-readability-score-via-api)                                             | Expose readability score via API                                                  | 2026-08-12 | Open                      |
| 🔴  | [FR-060](#fr-060-native-windows-and-linux-app-shells)                                          | Native Windows and Linux app shells                                               | 2026-10-19 | Open                      |
| 🟢  | [FR-061](#fr-061-rename-the-geotab-theme-to-navy)                                              | Rename the Geotab theme to Navy                                                   | 2026-10-19 | Shipped v0.9.7 |
| 🔴  | [FR-062](#fr-062-heretto-instance-agnosticism)                                                 | Heretto instance agnosticism — no hardcoded host, root folder, or tenant data    | 2026-10-19 | Open (slices 1–2 shipped v0.9.4/v0.9.6; slice 3 discovery open) |
| 🟢  | [FR-063](#fr-063-post-sync-structural-mismatch-warning)                                        | Post-sync structural mismatch warning (links vs. xrefs)                          | 2026-10-19 | Shipped v0.10.0 |
| 🟢  | [FR-064](#fr-064-sampled-real-topic-byte-stability-corpus)                                     | Sampled real-topic byte-stability corpus                                         | 2026-10-20 | Shipped v0.9.8 |
| 🟢  | [FR-065](#fr-065-heretto-suggestion-pi-grammar-discovery-prerequisite-for-v0130)               | Heretto suggestion-PI grammar discovery (v0.13.0 prerequisite)                   | 2026-10-20 | Shipped v0.9.8 (first pass; 4 gaps open) |
| 🟢  | [FR-066](#fr-066-insert-variable-from-the-connected-maps-key-registry)                         | Insert Variable from the connected map's key registry                            | 2026-10-27 | Shipped v0.11.0 (2026-10-28) |
| 🟢  | [FR-067](#fr-067-pre-save-content-model-validation)                                            | Pre-save content-model validation                                                | 2026-10-28 | Shipped v0.12.0 (2026-10-28, ADR-014) |
| 🔴  | [FR-068](#fr-068-visual-indicator-for-inline-elements-that-have-no-style)                      | Visual indicator for inline elements that have no style                          | 2026-10-21 | Open |
| 🟢  | [FR-069](#fr-069-retire-the-in-app-file-options-dropdown-in-the-native-app-once-the-menu-bar-carries-its-commands) | Retire the in-app File Options dropdown in the native app once the menu bar carries its commands | 2026-11-02 | Shipped v1.1.0 (2026-11-17, via FR-070) |
| 🟢  | [FR-070](#fr-070-workbench-layout--activity-bar-side-panel-right-trays-xml-tray-closed-by-default) | Workbench layout — activity bar, side panel, right trays, XML tray closed by default | 2026-11-16 | Shipped v1.1.0 (2026-11-17, ADR-017) |
| 🟢  | [FR-071](#fr-071-map-view--browse-the-connected-maps-topicref-tree-in-the-sidebar) | Map view — browse the connected map's topicref tree in the sidebar | 2026-11-16 | Shipped v1.2.0 (2026-11-19, ADR-013 amendment) |
| 🟢  | [FR-072](#fr-072-heretto-search-view-on-the-search-api) | Heretto search view on the search API | 2026-11-16 | Shipped v1.2.0 (2026-11-19, ADR-013 amendment) |
| 🟢  | [FR-073](#fr-073-appearance-profiles--personalised-themes-as-data-built-ins-migrated) | Appearance profiles — personalised themes as data, built-ins migrated | 2026-11-16 | Shipped v1.3.0 (2026-11-19, ADR-018) |
| 🟢  | [FR-074](#fr-074-settings-store-and-settings-modal) | Settings store and Settings modal | 2026-11-16 | Shipped v1.3.0 (2026-11-19, ADR-018) |
| 🟢  | [FR-075](#fr-075-metadata-panels--topic-heretto-slice-1-prolog-slice-2-conditions-links-on-the-right-rail) | Metadata panels — Topic, Heretto (slice 1), Prolog (slice 2), Conditions, Links on the right rail | 2026-11-16 | Shipped v1.4.0 (2026-12-03) + v1.4.1 (2026-12-04); caret Conditions cut to FR-083 |
| 🔴  | [FR-076](#fr-076-source-control--outgoing-incoming-and-proposed-change-sets-per-tab) | Source Control — outgoing, incoming, and proposed change sets per tab | 2026-11-16 | Open — Session 5, v1.5.0, ADR-020 |
| 🟡  | [FR-077](#fr-077-block-level-three-way-merge-for-source-control-conflicts) | Block-level three-way merge for Source Control conflicts | 2026-11-16 | Parked behind FR-076 |
| 🔴  | [FR-078](#fr-078-session-editors--a-terminal-as-an-attributed-member-suggestions-in-the-visual-editor) | Session editors — a terminal as an attributed member, suggestions in the visual editor | 2026-11-17 | Open — Session 6 of the UI Overhaul plan, v1.6.0, ADR-022 |
| 🔴  | [FR-079](#fr-079-map-editing--open-a-ditamap-as-a-document-and-edit-its-topicref-tree) | Map editing — open a ditamap as a document and edit its topicref tree | 2026-11-17 | Open — candidate after the UI Overhaul arc (after v1.7.0); own ADR |
| 🔴  | [FR-080](#fr-080-map-reading-view--the-maps-topics-in-sequence-on-one-page) | Map reading view — the map's topics in sequence on one page | 2026-11-19 | Open — parked next to FR-079 (after v1.7.0); own ADR |
| 🔴  | [FR-081](#fr-081-custom-xml-syntax-colours-in-an-appearance-profile) | Custom XML syntax colours in an appearance profile | 2026-11-19 | Open — not sequenced (filed from Session 3) |
| 🟢  | [FR-082](#fr-082-edit-a-built-in-appearance-profile-and-save-the-result-as-your-own) | Edit a built-in appearance profile and save the result as your own | 2026-11-19 | Shipped v1.3.1 (2026-11-19); amends ADR-018 decision 1 |
| 🔴  | [FR-083](#fr-083-conditions-on-the-element-at-the-caret) | Conditions on the element at the caret | 2026-12-03 | Open — cut from FR-075 at v1.4.1 (plan cut line); not sequenced |

---

## Open Feature Requests

## FR-002: Release notes version browser in What's New modal

**Requested:** 2026-03-12
**Status:** Open
**Priority:** Low
**Impact:** Low–Medium

**Problem:** The What's New modal shows only the latest release notes entry, so past versions become invisible to users unless they read the source code.
**Signal:** Raised by Maya Chen on 2026-03-12; she notes every release adds another entry that disappears, even though it's not yet urgent at two versions.
**Smallest slice:** A version list/dropdown in the modal populated from the existing `RELEASE_NOTES` array, defaulting to the latest version — no backend changes.
**Serves:** discoverability

### Description

The What's New modal currently displays only the latest release notes entry (`RELEASE_NOTES[0]`). As more versions ship, users lose access to past entries unless they read the source code. Add a version selector or scrollable list so users can browse release notes from any version.

### Suggested Approach

- Add a version list or dropdown to the left side of the modal, populated from the `RELEASE_NOTES` array in `constants/version.ts`.
- Default selection remains the latest version.
- Selecting a past version renders that entry's sections in the existing right-side layout.
- No backend changes needed — the `RELEASE_NOTES` array already contains all entries.

---

## FR-005: Keyboard shortcut cheat sheet

**Requested:** 2026-03-12
**Status:** Open
**Priority:** Low
**Impact:** Medium

**Problem:** The app has good keyboard shortcuts (bold, italic, save, edit mode toggle) but no way to discover them without reading source code.
**Signal:** Maya Chen flagged this on 2026-03-12, comparing the gap to GitHub's `?` and Figma's `Ctrl+Shift+?` discovery overlays.
**Smallest slice:** A shortcut overlay triggered by `?` or `Cmd+/` that lists grouped shortcuts for formatting, navigation, file operations, and edit mode.
**Serves:** discoverability

### Description

Add a discoverable keyboard shortcut overlay that displays all available shortcuts. Trigger via `?` or `Cmd+/` (when not focused in an editor). Show grouped shortcuts for formatting, navigation, file operations, and edit mode actions.

---

## FR-026: Table context menu accessibility (ARIA roles and keyboard navigation)

**Requested:** 2026-03-16
**Source:** Maya Chen UX review of FR-024 implementation
**Status:** Open
**Priority:** Medium
**Impact:** Medium

**Problem:** The FR-024 table context menu works for mouse users but is invisible to screen readers and inoperable by keyboard beyond ESC to dismiss.
**Signal:** Maya Chen's UX review of the FR-024 implementation (2026-03-16).
**Smallest slice:** Add `role="menu"`/`role="menuitem"`, an `aria-label`, arrow-key navigation, focus-on-open, and completion announcements.
**Serves:** accessibility

### Description

The table context menu shipped in FR-024 lacks proper accessibility attributes and keyboard navigation. Add ARIA roles, focus management, and keyboard interaction to bring the context menu up to accessibility standards.

### Required Changes

1. Add `role="menu"` to the context menu container and `role="menuitem"` to each menu item.
2. Add `aria-label="Table actions"` to the menu container.
3. Implement arrow key navigation (Up/Down) between menu items.
4. Move focus to the first menu item when the menu opens.
5. Add screen reader announcements when table operations complete (e.g., "Row inserted below").

## FR-035: "Connect a Map" — key registry, keyref validation, and cross-file xref validation

**Requested:** 2026-04-10
**Source:** Kiryl Rusetski, with engineering scoping by Rafael Santos and UX scoping by Maya Chen
**Status:** Shipped (v0.11.0, 2026-10-28) — as ADR-013, which replaced two of the scoping decisions below after every real map was read: no three-level cap (trees reach 5 levels; the whole tree is walked breadth-first with a 10-level / 300-map safety cap), and keys are read from `@keys` on any element, not only `<keydef>`/`<glossref>` (91% of real key definitions are a plain `<topicref keys>`).
**Priority:** P2 (tracked as P2-27 in BACKLOG.md)
**Impact:** High

**Problem:** Keyref chips all show in a neutral state with no indication of whether the key resolves, and cross-file xref targets (`href="other-file.dita#id"`) are unvalidated, so this content fails silently at build time.
**Signal:** Raised by Kiryl Rusetski with a formal 2026-04-10 scoping session (Rafael Santos engineering, Maya Chen UX); the Altitude User Guide has 18 keys across 2 ditamap levels.
**Smallest slice:** A `useDitamap` hook that loads a Heretto map by UUID, builds a key registry (3 levels of `<mapref>` recursion), and drives three distinct keyref chip states plus cross-file xref checking.
**Serves:** authoring-time validation

### Description

Writers currently see all keyref chips in a neutral state with no indication of whether the key resolves. Cross-file xref targets (`href="other-file.dita#id"`) are also unvalidated. This feature delivers the full ditamap-aware validation layer.

### Scoping decisions (2026-04-10)

**Entry point and naming**
- Action label: `"Connect a Map"` (not `"Load ditamap"` — too jargon-heavy for writers who don't think in maps)
- Lives in the Heretto dropdown for the current toolbar; future top-level menu bar redesign tracked separately

**Loader**
- Source: Heretto (by UUID), fetched via existing authenticated API. Local file upload deferred.
- Depth: 3 levels of `<mapref>` recursion. The Altitude warehouse hierarchy requires this: root → `Altitude_variables_within_variables.ditamap` → `Altitude_variables.ditamap`.
- Writers select the correct map manually — they know which map defines their keys. A map discovery tool is tracked separately as FR-036.
- Real-world key count (Altitude User Guide): 18 keys across 2 levels (1 root keydef `VARS` + 17 `GLOS-*` glossrefs via `Glossary_Altitude.ditamap`). Warehouse keys (`varsAltitude`, `varsAltitudeUI`, `varsAltitudeNotes`, `varsAltitudeNav`, `varsAltitudeXREF`) live in separate ditamaps and require connecting a different root map.

**Persistence**
- UUID written to `localStorage` automatically on successful connect; silently restored on next launch.
- No close-tab modal (browsers block `beforeunload`).
- Manual `"Reload map"` button in Heretto dropdown.
- Auto-refresh of the registry is a future feature request.

**Three chip states** (UX review, Kiryl)
All three states are visually distinct:
1. No map loaded: neutral chip + tooltip `"Load a ditamap to verify this key resolves"`
2. Map loaded, key not found: yellow highlight + tooltip `"Key not found in the loaded map"`
3. Map loaded, key resolved: neutral chip + tooltip `"Key found in [MapName.ditamap]"`

**Feedback**
- Success: toast — `"Connected [MapName.ditamap] — N key definitions loaded"`
- Failure (network error, bad UUID, malformed XML): modal with specific error message per failure type; keyrefs remain in their previous state on failure

**Cross-file xref validation (in scope for same item)**
- For `href` values referencing another file (`other-file.dita` or `other-file.dita#id`), fetch the target topic from Heretto and check that the fragment ID exists.
- Broken: red wavy underline (`dita-validation-broken-xref`, already styled).
- Same-document `#anchor` validation already shipped in v0.9.0 and is unaffected.

### Technical implementation sketch

- `useDitamap` hook: fetches root ditamap XML from Heretto, walks `<mapref>` elements recursively (max 3 levels), extracts `<keydef>` and `<glossref>` elements, builds `Map<string, { href: string; mapName: string }>` registry, persists UUID to `localStorage`
- `DitamapContext` or prop passed down to `InlineValidationPlugin`
- `InlineValidationPlugin` extended to validate `DitaPhRefNode` key values against registry (in addition to existing `LinkNode` href validation)
- Cross-file xref: parse `href` to separate file path from anchor, fetch target topic by path from Heretto, extract ID set, validate anchor presence

---

## FR-036: Map discovery — surface ditamaps that reference the current topic

**Requested:** 2026-04-10
**Source:** Kiryl Rusetski (emerged from FR-035 scoping session)
**Status:** Open
**Priority:** P3
**Impact:** Medium

**Problem:** To use "Connect a Map" (FR-035) a writer must already know which ditamap defines their keys; new writers unfamiliar with the publication structure don't, and must navigate the CMS manually.
**Signal:** Emerged from the 2026-04-10 FR-035 scoping session (Kiryl Rusetski); explicitly deferred from that item.
**Smallest slice:** A picker that surfaces ditamaps whose `<topicref>` hierarchy includes the current topic, each with name, folder path, and a connect button.
**Serves:** discoverability

### Description

When a writer opens a topic from Heretto and wants to use "Connect a Map" (FR-035), they need to know which ditamap to point the tool at. A discovery tool would surface ditamaps that include the currently open topic in their `<topicref>` hierarchy.

### Proposed approach

On open or on demand, query Heretto for all ditamap files accessible to the user. For each map, check whether the current topic's UUID appears as a `<topicref href>` at any depth. Surface matching maps in a `"Connect a Map"` picker panel with the map name, folder path, and a connect button.

### Constraints

- Heretto does not expose a "find maps referencing this topic" API directly — this would require fetching and parsing all ditamaps, which may be slow.
- Could be approximated by searching within known parent folders rather than the full CMS.
- Caching parsed maps between sessions would mitigate performance concerns.

### Notes

Explicitly deferred from FR-035. Writers know which map to connect in the current workflow. Discovery becomes more valuable as the tool is adopted by writers less familiar with the publication structure.

---

## FR-037: General discoverability — empty states, onboarding hints, and feature surfacing

**Requested:** 2026-04-13
**Source:** Maya Chen (UX Engineer, product review session)
**Status:** Open
**Priority:** P3
**Impact:** High for new users, low for experienced users

**Problem:** Nothing in the editor explains itself to new writers — they don't know `Ctrl+Enter` syncs the panes, what toolbar buttons do beyond their icons, or that the inline-element `+` menu exists.
**Signal:** Raised by Maya Chen in the 2026-04-13 product review session; she frames discoverability as a perspective, not one feature.
**Smallest slice:** A one-time empty-state coach mark explaining the two-view + `Ctrl+Enter` model, persisted in `localStorage`, as the first cut of a broader discoverability set.
**Serves:** discoverability

### Description

New writers open DITA Architect and see a visual editor on the right and XML on the left, but there's no moment where the tool explains itself.

### Proposed improvements

1. **Empty state coach mark** — First time a new tab opens, show a one-time hint: `"This editor has two views — edit here or in the XML pane on the left, then press Ctrl+Enter to sync"`. Dismiss after first sync or manual close. Persist in `localStorage`.
2. **Better placeholder copy** — `"Task title"` looks like real content. `"Click to add title"` or `"Enter your task title"` signal the action more clearly.
3. **Tooltip coverage audit** — Full toolbar pass to ensure every interactive element explains itself on hover. The topic type badge (`TASK`) has no tooltip; add `"Topic type: task"`.
4. **Out-of-sync banner** (P3-26) — When XML diverges without `Ctrl+Enter`, show: `"Visual editor is out of sync — press Ctrl+Enter to refresh"`.
5. **Success feedback for Connect a Map** (P2-27) — Toast: `"Connected [MapName.ditamap] — N key definitions loaded"`. Already scoped in P2-27; flagged here as a discoverability principle.
6. **Keyboard shortcut cheat sheet** (P3-9) — Overlay via `?` or `Cmd+/`. Already backlogged as FR-005.

### Notes (Maya Chen, 2026-04-13)

Discoverability isn't one feature — it's a perspective. Each new feature should ship with its success feedback, its tooltip, and its empty state built in — not as follow-on items.

## FR-039: macOS native app — menu bar structure and item placement policy

**Requested:** 2026-05-25
**Status:** Shipped in v0.14.0 (2026-11-02) — the placement principle is ADR-016 decision 1; the File, View, and app menus below are built as ADR-016 describes (one `MenuAction` row + one `lib/native-menu-bridge.ts` method per item). Deviations, recorded there: Open Local File… is a native `NSOpenPanel` feeding the existing `loadContent` (no `openLocalFile()` method); **Toggle Split View is not built** — the app has one layout with a collapsible XML pane, so it would duplicate Toggle XML Pane. FR-069 is the follow-up (retire the in-app File Options dropdown in the native app).
**Priority:** P2
**Impact:** High

**Problem:** The native macOS app has a minimal menu bar and buries document actions in in-app dropdowns, so `⌘N`/`⌘O`/`⌘S`/`⌘W` don't work and document-level commands are undiscoverable to keyboard users.
**Signal:** Raised 2026-05-25; as the native app grows there's a real risk of duplicating commands inconsistently and breaking macOS conventions.
**Smallest slice:** Establish the menu bar structure and placement policy — add File and View menus (with `⌘` shortcuts via the JS bridge) and a rule for where future items go.
**Serves:** discoverability

### Placement Principle

| Layer | Job |
|---|---|
| **macOS menu bar** | App-wide commands, document lifecycle, keyboard shortcuts |
| **In-app toolbar/header** | Active editing controls, view state, connection status |

**Decision rule:** If an action deserves a `⌘` shortcut or applies to the document as a whole → menu bar (or both). If it is a formatting control used mid-sentence or a view toggle → toolbar. If it shows connection status as much as it provides actions → header.

### Recommended Menu Bar Structure

**DITA Architect menu (expand from current)**

| Item | Shortcut | Action |
|---|---|---|
| About DITA Architect | — | Info panel (version, build) |
| What's New... | — | Opens release notes modal via JS bridge |
| Keyboard Shortcuts... | — | Opens shortcut modal via JS bridge |
| *(separator)* | | |
| Quit DITA Architect | `⌘Q` | Existing |

**File menu (new)**

| Item | Shortcut | Action |
|---|---|---|
| New Task | `⌘N` | Opens new task topic via JS bridge |
| New Concept | `⇧⌘N` | Opens new concept topic via JS bridge |
| New Reference | `⌥⌘N` | Opens new reference topic via JS bridge |
| *(separator)* | | |
| Open Local File... | `⌘O` | Opens file picker via JS bridge |
| Close Tab | `⌘W` | Closes the active tab via JS bridge |
| *(separator)* | | |
| Save to Heretto | `⌘S` | Saves active tab to Heretto via JS bridge |
| Replace in Heretto... | — | Opens replace workflow via JS bridge |
| Export as PDF... | — | Opens print/export via JS bridge |
| *(separator)* | | |
| Connect to Heretto... | — | Opens Heretto connection modal via JS bridge |
| Open from Heretto... | — | Opens Heretto browser modal via JS bridge |

**View menu (new)**

| Item | Shortcut | Action |
|---|---|---|
| Toggle XML Pane | `⌘\` | Show/hide the Monaco XML panel |
| Toggle Split View | — | Cycle view modes |
| *(separator)* | | |
| Theme | submenu | Lists all app themes |
| XML Syntax Theme | submenu | Lists all XML syntax themes |

### Technical Approach

Each menu item requires two things:

1. **Swift side (`AppDelegate.swift`):** An `NSMenuItem` with a target/action selector that calls into `jsBridge`.
2. **Web app side (`dita-architect.tsx`):** A `window.__ditaApi.methodName()` function exposed to the JS context that the bridge can call via `callAsyncJavaScript`.

### In-App Header — Policy Going Forward

- The **Heretto button/dropdown** stays in the header permanently — it is a connection status indicator. Its actions should appear in the File menu too (dual-path is acceptable), but the header button is not going away.
- The **File Options dropdown** should stop growing. Any new document-level action goes in the macOS File menu, not File Options.

---

## FR-040: Element insertion mode — Before, After, Wrap in the `+` menu

**Requested:** 2026-05-25
**Status:** Open
**Priority:** P3
**Impact:** High for authoring precision; low urgency until P2-28 (the `+` menu shell) ships
**Depends on:** P2-28

**Problem:** The `+` menu inserts at a fixed position relative to the cursor, so "insert paragraph" is ambiguous about before/after and wrapping a selection in `<ph>` is impossible in a single gesture.
**Signal:** Raised 2026-05-25 referencing Heretto CMS's insertion-mode selector.
**Smallest slice:** Add a four-option mode selector (Intelligently, Before, After, Wrap) above the search field in the `+` menu, persisted in `localStorage`.
**Serves:** WYSIWYG/DITA parity

### Description

The `+` menu (P2-28) currently inserts elements at a fixed position. Add an explicit insertion mode selector at the top of the panel:

- **Intelligently** — editor decides the best placement based on DITA content model context
- **Before** — insert immediately before the current block
- **After** — insert immediately after the current block
- **Wrap** — wrap the current selection (or current block if nothing is selected) inside the new element

### Suggested Approach

- Add a `mode` selector above the search field in the `+` menu. Four options: Intelligently, Before, After, Wrap. Default: Intelligently.
- Persist the selected mode in `localStorage` under `dita-architect-insert-mode`.
- **Before / After:** use Lexical's `insertBefore` / `insertAfter` on the nearest block ancestor.
- **Wrap:** use `$wrapNodes` or `$wrapLeafNodesInElements` from `@lexical/selection`.
- **Intelligently:** current default behavior — insert at cursor, let the DITA content model filter (P2-37) handle validity.
- Disable **Wrap** when nothing is selected and the insertion target is an inline-only element.

### Scope

- Does not change the element catalog (P2-29) or content model filtering (P2-37).
- The mode selector only appears in the modal `+` menu (P2-28), not in the block-level hover button (which always inserts after).

---

## FR-044: Altitude by Geotab theme

**Requested:** 2026-06-02
**Status:** ⏸️ Parked — Rolled back 2026-07-20
**Priority:** P3
**Impact:** Medium

**Problem:** Writers who author Altitude content all day open a dark or neutral editor that doesn't feel like it belongs to the same visual world as the Altitude docs, decks, and Help Center they work in.
**Signal:** Raised by Kiryl Rusetski on 2026-06-02; brand colors sourced from `workflow-altitude-docs`.
**Smallest slice:** Add a light-based `[data-theme="altitude"]` CSS block (~30 variables) using the Altitude red accent, plus a theme-dropdown label and a theme-name constant.
**Serves:** writer experience over developer convenience

### Implementation History

**2026-07-20 — Full implementation completed and rolled back (same day):**
- All 4 files modified: `index.css` (62-variable CSS block), `Toolbar.tsx` (dropdown + description), `useEditorUi.ts` (localStorage validation), `MonacoDitaEditor.tsx` (Monaco theming)
- Tests: all 16 theme tests passing, TypeScript clean, build successful
- **Rollback reason:** Product owner visual review — the rendered palette did not meet expectations
- **Unblock condition:** Explicit re-request with either a revised color palette or approval to re-apply the current implementation
- **Do not** pick up in future sprints without explicit instruction

### Brand Color Reference

| Role | Color | Hex |
|------|-------|-----|
| Primary accent | Red | `#FF0000` |
| Digital accent (text) | Dark Red | `#DB0000` |
| Body text | Dark Gray | `#3C3C41` |
| Border / dividers | Medium Gray | `#ACAFB2` |
| Surface / canvas | Light Gray | `#F2F2F2` |
| Content background | White | `#FFFFFF` |

### Suggested CSS Variable Mapping

| Variable | Value | Notes |
|---|---|---|
| `--app-bg` | `#F2F2F2` | Light Gray chrome / canvas |
| `--app-border` | `#ACAFB2` | Medium Gray |
| `--app-text` | `#3C3C41` | Dark Gray |
| `--app-text-muted` | `#ACAFB2` | Medium Gray |
| `--editor-bg` | `#FFFFFF` | White content surface |
| `--editor-page-bg` | `#FFFFFF` | White page |
| `--editor-canvas-bg` | `#F2F2F2` | Light Gray canvas behind page |
| `--color-dita-500` | `#DB0000` | Dark Red — xref link color |
| `--editor-quote-border` | `#FF0000` | Red — note element left border |
| `--editor-context-bar` | `#DB0000` | Dark Red — context element bar |
| `--editor-result-bar` | `#FF0000` | Red — result element bar |
| `--editor-prereq-bar` | `#ACAFB2` | Medium Gray — prereq bar |
| `--editor-postreq-bar` | `#ACAFB2` | Medium Gray — postreq bar |

Page elevation follows the light theme pattern: `box-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)`.

### Suggested Approach

Follow the same pattern as the Geotab theme (shipped v0.5.1): add a `[data-theme="altitude"]` block in `index.css` and add `"altitude"` to the theme selector in the toolbar. No behavioral changes. No new dependencies. Pure CSS — one new theme block (~30 variables).

## FR-047: Byte-stability test corpus + shared test editor factory

**Requested:** 2026-07-17
**Status:** Open
**Priority:** P1 — blocks BUG-04
**Impact:** High
**Model weight:** Sonnet

**Problem:** Gate 1's first bullet ("parse→serialize is byte-stable for unedited content") has no enforcement artifact — `tests/sync/round-trip.test.ts` asserts only `toContain`/`toMatch`, never byte-equality, so the serializer can delete ref-carrying notes, destroy section-nested `<dl>`s, and rewrite xref attributes on unedited round-trips while the entire suite stays green.
**Signal:** 2026-07-17 codebase review — BUG-04's S1/S3/S4 all pass CI today; the v0.8.4 test literally named "byte-stable" asserts only containment.
**Smallest slice:** One `expect(roundTrip(xml)).toBe(xml)` suite over a small corpus of real Heretto topics, with known failures marked `test.fails` keyed to BUG-04 S-IDs.
**Serves:** Round-trip fidelity (Gate 1), Heretto-safe output (Gate 2), test coverage (Gate 5)

### Deliverables

1. **`tests/sync/fixtures/`** — 8–12 real Heretto topics as fixture files: ref-carrying `<note conkeyref>`, section-nested `<dl>`, tables (CALS + simpletable), xrefs inside notes, a task with substeps and step `<info>`, mixed inline elements (`<filepath>`, `<menucascade>`, nested `<b><i>`). The Journey Definition topic (uuid `f0f00e9c-470d-4413-862a-c46f4680a3c7`) is a proven fixture — start there.
2. **`tests/sync/byte-stability.test.ts`** — for each fixture: parse → serialize with zero edits → `toBe(original)` modulo *declared* normalizations only (XML declaration, DOCTYPE). Fixtures that currently fail get `test.fails` with the BUG-04 S-ID in the test name.
3. **`tests/helpers/createTestEditor.ts`** — a single shared factory importing the production node list (export the array from `dita-architect.tsx`). Replaces the 16 hand-rolled `createEditor()` node lists across the suite.
4. **REVIEW-CRITERIA.md** — amend Gate 1 to name `tests/sync/byte-stability.test.ts` as the enforcement artifact.

### Sequencing

Must land **before** the BUG-04 sessions — the point is that all six S-bugs are red (or `test.fails`-tracked) tests before the serializer is touched. FR-048's `tests/sync/insert-section.test.ts` also depends on deliverable 3.

---

## FR-048: Test-suite triage — Gate 5 artifacts

**Requested:** 2026-07-17
**Status:** Open
**Priority:** P2
**Impact:** High
**Model weight:** Sonnet

**Problem:** The suite fails 113 tests across 18 files on code that is correct — ~21 suites are `readFileSync` source-grep tests asserting stale UI copy, release-note phrasing, and CSS strings. Meanwhile the artifacts Gate 5 names (`tests/api/`, `tests/sync/insert-section.test.ts`) were never created, and `hooks/useHerettoCms.ts` has zero executed coverage.
**Signal:** 2026-07-17 review test run: 113 failed / 1,266 passed / 3 skipped; CLAUDE.md and REVIEW-CRITERIA.md both cite suites verified not to exist.
**Smallest slice:** Delete the source-grep suites and add the jsdom `scrollTo` shim — the suite goes green and red regains meaning; the new Gate 5 suites follow.
**Serves:** Test coverage (Gate 5), run-mode parity (Gate 3), Heretto-safe output (Gate 2)

### Deliverables

1. **Delete/port the ~21 source-grep suites** (`writer-friendly-terminology`, `css-variable-consistency`, `elena-*`, `jamie-*`, `heretto-save-feedback-loop`, `shortdesc-plugin-body-elements`, etc.). Before deleting each: a 2-minute check for any genuinely behavioral assertion worth porting.
2. **`tests/setup.ts` fixes** — `Element.prototype.scrollTo` shim (unblocks the ReleaseNotesModal failure cascade); replace the stale `__APP_VERSION__ = '0.7.1'` stub with the package.json value.
3. **`tests/api/`** — real endpoint contract tests: extract the vite middleware handlers into testable functions. Cover: PUT 400-on-malformed, load-content/pending-loads queue atomicity, save contract.
4. **`tests/sync/insert-section.test.ts`** — the full block-injection pipeline: fragment → tracked green addition → Accept and Reject paths → serialize, with `TrackedDeletionNode` registered (needs FR-047's shared factory), including `replaceId` targeting and a `<fig>`/`<image>` fragment marked `test.fails` until BUG-04/S5 lands.
5. **`useHerettoCms` behavioral suite** — `renderHook` + mocked `fetch`: save → fetch-back → `compareXml` verification path, the connection indicator's `res.ok` + `content-type: application/xml` rule, error paths.

### Exit criteria

`npm test` fully green; suite count drops by ~20 files; CLAUDE.md and REVIEW-CRITERIA.md name only suites that exist.

---

## FR-049: True placeholders for template title/shortdesc (empty node + CSS decoration)

**Requested:** 2026-07-17
**Status:** Shipped (v0.9.7, 2026-10-20) — Option A as designed: empty `<title/>`/`<shortdesc/>` templates, `data-placeholder` + `::before` decoration in `ShortdescPlugin`, topic-type-aware prompts, parser detector deleted, conversion swap deleted, `INITIAL_DITA` made standalone. The optional save guard (item 6) was **not** built: `handleHerettoSave` is also the API `saveTab` path, and a confirm modal there would stall automated saves with a false success. File separately as a UI-only guard if wanted.
**Priority:** P2
**Impact:** High for first-run UX
**Model weight:** Sonnet

**Problem:** The template "placeholder" is real document text wearing a costume. `DITA_TEMPLATES` bakes `<title>Enter your task title</title>` into the topic; clicking and typing appends to the real text ("Enter your task title.qwerty"), the exact-match styling check fails, the styling drops, and the writer is left editing template prose. Untouched placeholder text also serializes and saves to Heretto verbatim.
**Signal:** Kiryl has "never been able to make it work" — 2026-07-17 screenshot showing appended text in both title and shortdesc.
**Smallest slice:** Empty `<title/>`/`<shortdesc/>` in the templates + `data-placeholder` CSS decoration on empty nodes.
**Serves:** Writer experience; Heretto-safe output (no template prose in saved topics)

### Design (Option A — placeholder-ness is a property of emptiness, not of text content)

1. **Templates** (`constants/dita.ts`): `<title></title>` and `<shortdesc></shortdesc>` — genuinely empty.
2. **Decoration** (`ShortdescPlugin.tsx`): when the node's text content is **empty**, set `data-placeholder="Enter your task title"` (topic-type-aware) and keep the placeholder CSS class; when non-empty, remove both.
3. **CSS** (`index.css`): `.dita-editor-placeholder-title::before { content: attr(data-placeholder); }` with the current muted-italic styling. Note Lexical renders a `<br>` inside empty elements — the `::before` approach works regardless (do not rely on `:empty`).
4. **Behavior achieved:** click into the field → node is actually blank, caret at position 0 → typing inserts real content and the decoration disappears the moment text exists. Delete everything → prompt returns.
5. **Round-trip safety:** verify empty `<title/>`/`<shortdesc/>` parse→serialize byte-stably (add a round-trip test; coordinate with FR-047's corpus). `<title></title>` is DTD-valid DITA.
6. **Save guard (optional but recommended):** Save to Heretto with an empty title → confirm dialog ("This topic has no title — save anyway?").
7. **Cleanup riding along:** delete the dead 19-pattern placeholder regex list in `parseXmlToLexical.ts:53-84`; unify the three drifted placeholder-string locations into the single constants module.
8. **Topic type conversion:** `convertDitaTopic` (`lib/xml-utils.ts`) currently swaps placeholder *text* between types — with empty nodes this simplifies to nothing.

### Out of scope

Rebuilding `INITIAL_DITA` (the demo widget topic) — it uses real sample prose, not placeholders. Body-level placeholders ("First step.", "Concept content goes here.") — file separately if wanted after title/shortdesc proves the pattern.

## FR-050: Native PDF export + print fidelity pass

**Requested:** 2026-07-17
**Status:** Slice 1 shipped in v0.14.0 (2026-11-02, ADR-016 decision 6): `PrintExporter.swift` — native save panel → dedicated hidden print `WKWebView` in an off-screen `NSWindow` → `printOperation(with:)` with `jobDisposition = .save` → PDFKit redraw with "Page N of M" footers → `window.__ditaApi.exportFinished` (saved / cancelled / failed; the success toast waits for the file). No temp HTML, no `NSWorkspace.open`. Slice 2 (print fidelity) stays parked — Heretto's PDF Generator is the publishing pipeline.
**Priority:** P2
**Impact:** Medium-high
**Model weight:** Sonnet (each slice)

**Problem:** "Export as PDF" never produces a PDF. Both run modes generate an HTML page (via `lib/dita-print.ts`) and hand it to a browser print dialog. The native app's `PrintBridge` writes the HTML to a temp file and opens it in the **default browser**, where the user must press ⌘P and choose Save as PDF. The print HTML also has fidelity gaps: conkeyref variables print as literal/empty text, Heretto images emit raw relative hrefs, block content inside `<note>` and table cells flattens to run-on text, and the `@page @bottom-center` page-number footer has never appeared (Paged-Media feature Chrome/Safari don't render).
**Signal:** `WebViewController.swift`'s own comment records that `WKWebView.printOperation` "consistently produces blank pages when called from inside the app's own WKWebView shell" — the standard dedicated-print-webview workaround was never attempted. Temp `dita-print-*.html` files also accumulate uncleaned, and a Swift write failure logs to console after the JS side already showed a success toast.
**Smallest slice:** Slice 1 alone — replace the temp-file body of `PrintBridge` with a real native render.
**Serves:** Writer experience; run-mode coherence

### Slice 1 — Native rendering (Swift, own small session)

Replace the body of `PrintBridge.userContentController` (`macos/Sources/DITAArchitect/WebViewController.swift:20-31`) with:

1. A **dedicated hidden print WKWebView** hosted in an off-screen `NSWindow` — the fix for the blank-page failure (that failure came from printing the shell webview; a dedicated webview loaded via `loadHTMLString` and printed from `navigationDelegate.didFinish` after a paint delay is the standard workaround).
2. `printOperation(with: NSPrintInfo)` — **not** `createPDF()` (which produces one continuous unpaginated page). `NSPrintInfo` with `jobDisposition = .save` writes the PDF directly via the native save panel.
3. **Page-number header/footer via `NSPrintInfo`** — retiring the dead `@page @bottom-center` counter.
4. Error propagation: a failed render/save must surface to the JS side so the user never sees a false success toast.
5. Cleanup: no more temp files; delete the `NSWorkspace.open` path.

Keeps unchanged: `generatePrintHtml` + `PRINT_CSS` as the input, `derivePrintTitle`, and the browser-mode hidden-iframe path (acceptable Gate 3 asymmetry — document it in API.md/CLAUDE.md).

### Slice 2 — Print fidelity pass (`lib/dita-print.ts`)

1. **conkeyref/keyref parity:** print should at minimum render the chip label the editor shows (`[conkeyref: key/path]`), and use resolved values when a map is connected (post-P2-27).
2. **Heretto images:** in browser mode resolve through the `/heretto-api/all-files/<uuid>/content` proxy; for the native print webview, embed as base64 data URIs at generation time.
3. **Block content in `<note>` and table `entry` cells:** `serializeInlineContent` flattens nested `<p>`/lists/codeblocks — route through the block serializer. Same for block content in `<dd>`.
4. **Fonts:** Google Fonts CDN links are an offline liability. Embed the fonts or fall back to system fonts in `PRINT_CSS`.
5. **Tests:** first-ever print tests — `generatePrintHtml` unit tests over the FR-047 fixture corpus asserting the gap cases above.

### Sequencing

Slices are independent; either can ship alone. Slice 1 is Swift-heavy with a one-line TS toast change. Slice 2 is pure TS.

---

## FR-054: Heretto folder tree view in browser modal

**Requested:** 2026-07-20
**Source:** Kiryl Rusetski — pain point with existing breadcrumb drill-down navigation
**Status:** Shipped in v1.1.0 (2026-11-17) via FR-070 — **built in the sidebar, not the modal**: the Explorer view's lazy tree (`hooks/useFolderTree.ts`, `components/workbench/views/ExplorerView.tsx`) through `herettoFolderCache`, with Open Editors above it; a topic click goes through the same import-verification flow as the modal. The browser modal keeps its breadcrumb view for Save As and Replace-target picking until Session 2. Originally: **sequenced into the UI Overhaul plan, Session 1 (v1.1.0), as the Explorer view of the new sidebar** (Obsidian: `Execution Plan — UI Overhaul, v1.1 to v1.6 (2026-11-16).md`). The "no persistent sidebar" exclusion below is lifted by ADR-017; the tree is built in the sidebar, and the browser modal shrinks to a folder picker in Session 2.
**Priority:** Medium (navigation polish, not a blocker)
**Impact:** Medium (touches every "Open from Heretto" session)
**Model weight:** Sonnet

**Problem:** The Heretto file browser uses a breadcrumb-trail modal with drill-down navigation. This requires many clicks to navigate deeply nested folder structures and makes it hard to see the overall repository shape at a glance.
**Signal:** Kiryl observed that folder navigation is messy and ungainly; writers spend time drilling and re-drilling to find files.
**Smallest slice:** Replace the breadcrumb view with a lazy-expanding indented tree (single-disclosure pattern, Finder-style) inside the existing browser modal. Read-only, no drag/drop or file operations.
**Serves:** Navigation speed and file discovery

### Scope

1. **Tree rendering** — indented disclosure tree (VS Code / Finder list-view pattern) showing folder hierarchy. Each folder has a disclosure chevron; click to expand children (fetches via existing `/heretto-api/all-files/{uuid}` endpoint if not cached). 
2. **Lazy loading** — fetch folder contents only on expand (not eager full-tree load). Reuse existing `herettoFolderCache` from `useHerettoCms.ts`. 
3. **File selection** — click a topic in the tree to open it (same behavior as the current breadcrumb modal). The selected file is highlighted.
4. **Keyboard navigation** — arrow keys traverse tree; Enter opens selected file. Optional `Cmd+K` / `Ctrl+K` filter/search (same live-search progress UI as current modal).
5. **Read-only** — no drag-to-reorder, no context menus, no file moves. This is navigation only.
6. **Refresh** — optional "Refresh folders" button (reuses the existing BFS cache-bust path from search retry).
7. **Location inside the modal** — a toggle (or automatic tab switch) between "Tree" and "Search" views within the same modal. Don't create a separate sidebar; keep it contained.

### Not in scope (phase 2 or later)

- File operations (move, rename, delete)
- ditamap support — this is a CMS folder tree, not a publication structure tree (see FR-035 for ditamap integration)
- Drag-and-drop
- Persistent sidebar (would require layout changes and surface-area ADR review)

### Technical approach

- Extend `hooks/useHerettoCms.ts` with a `buildFolderTree(uuid, cache)` helper that recursively builds a tree node array `{ uuid, name, children: [] }` structure (lazy children populated on expand).
- New component `components/FolderTreeView.tsx` with recursive node rendering, state management for expanded nodes, and click/keyboard handlers.
- Wire into `HerettoBrowserModal.tsx` as an alternative view alongside search (or replace breadcrumb view entirely if feedback confirms the tree is strictly better).
- Reuse `herettoFolderCache` and the existing folder fetch logic; no new API calls.

### Success criteria

- Writers can navigate a 10-folder-deep structure in < 5 clicks (vs current 10+).
- File discovery (scanning the tree for a topic name) is faster than search for shallow structures.
- Keyboard nav feels natural (arrow keys, Enter, Escape to close).
- Search remains available and preferred for named-target discovery.

---

## FR-055: Read active tab content API endpoint

**Requested:** 2026-07-30
**Source:** Kiryl Rusetski — hit when trying to review in-editor changes via GIA
**Status:** Closed 2026-10-20 — **already shipped.** `GET /api/tabs/:id/content` has returned the live XML of any open tab since the v0.3.3 read API (API.md, commit `051c9fc`, 2026-03-17) and was verified live on 2026-10-20 (`HTTP 200`, body `{ success, httpStatus, id, fileName, herettoFile, dirty, xmlErrors, xml }`). The two failures recorded below happened because the caller requested `/api/tab-content?tabId=…`, a URL that has never existed (404), rather than the documented path. No new endpoint is needed; the fix is on the caller side (point the skill/agent at API.md). If a 404 on the documented path ever recurs, check that the native app is the instance answering on 3001 (dev server port 3000 has no tab API — ADR-007).
**Priority:** P2
**Impact:** High for AI-assisted workflows

**Problem:** The Swift app API has no endpoint to read the current XML content of an open tab. `POST /api/load-content` and `GET /api/tabs` both work, but there is no way to pull the content back out — making it impossible for an external tool (GIA, a script, a review workflow) to read changes the writer has made in the editor without the writer manually copying and pasting.
**Signal:** Hit directly on 2026-07-30 while GIA attempted to review formatting changes in a release notes draft loaded via `/api/load-content`. The review had to be abandoned because the edited content could not be retrieved. **Recurred 2026-08-27** during the Altitude release notes workflow: GIA loaded an Aug 27 release draft into `Latest_Release_Notes.dita` (`tab-3`), the writer edited it in the visual editor (removed several bullet sections, reworded others), and `GET /api/tabs` confirmed `"dirty": true` on that tab — but GIA had no way to retrieve the edited XML to sync its own copy, verify the change, or proceed with downstream steps (archiving prior content, drafting the tracking ticket). The writer had to describe the changes via a screenshot instead.
**Smallest slice:** A `GET /api/tab-content?tabId=<id>` endpoint (or `GET /api/tabs/<id>/content`) that returns the current XML string of the specified tab — matching the shape of what was loaded in via `load-content`.
**Serves:** AI-assisted authoring workflows; round-trip verification

### Description

The existing `GET /api/tabs` endpoint lists open tabs with metadata (`id`, `fileName`, `dirty`, `xmlErrorCount`) but does not include content. The `POST /api/load-content` endpoint can push XML into a tab, but there is no paired read endpoint to pull the current XML back out.

This creates a one-way pipe: GIA can push a draft into DITA Architect, but after the writer edits it, GIA cannot retrieve the updated content for review, diff, or further processing without manual copy-paste.

### Proposed endpoint

```
GET /api/tab-content?tabId=<id>
```

Response:
```json
{
  "tabId": "tab-2",
  "fileName": "Latest_Release_Notes.dita",
  "xml": "<?xml version=\"1.0\"...>",
  "dirty": true
}
```

Alternatively as a path parameter: `GET /api/tabs/tab-2/content`.

### Use cases

1. **GIA formatting review** — load a draft, let the writer edit, then GIA reads back the XML to review for DITA conventions, formatting issues, or variable opportunities without the writer leaving the app.
2. **Round-trip verification** — confirm that a load-content → edit → save cycle produces the expected XML.
3. **Diff before save** — compare in-editor XML against the last-saved Heretto version before committing.

### Notes

- Should return the live Monaco/Lexical editor state, not the last-saved Heretto version.
- If no tab with the given ID exists, return a clear 404.
- Content does not need to be validated before returning — dirty/invalid XML is a valid response.

---

## FR-051: Tracked changes v2 — format marks, block-merge tracking, DITA round-trip carrier

**Requested:** 2026-07-17
**Source:** FR-046 v1 scope decisions (Kiryl) — the deliberate exclusions, filed at ship time
**Status:** Slice (3), the DITA round-trip carrier, **shipped (v0.13.0, 2026-11-02)** as ADR-015 (Execution Plan Session 6, Fable): suggestions survive Save, Close and Reopen, and appear in Heretto's editor as its own inline suggestions; Heretto's suggestions open in DITA Architect as marks. Slices (1), (2), and (4) stay open as the post-1.0 remainder, and so do the Heretto shapes the carrier does not model (a format toggle's straddling pair, a whole-element insert) — listed in the change panel as unsupported, never dropped.
**Priority:** P3
**Impact:** Medium
**Model weight:** Fable (the carrier touches the round-trip contract — Gate 1)

**Problem:** FR-046 v1 blocks formatting toggles, line breaks, block merges, drag-and-drop, decorator deletion, and IME composition in suggesting mode, and marks do not survive save/reload.
**Smallest slice:** Any one of the three independently: (1) format marks, (2) block-merge tracking, (3) the persistence carrier.
**Serves:** WYSIWYG/DITA parity

### Scope

1. **Tracked formatting** — a third mark kind `format` storing the previous format flags on the affected range, with its own accept/reject semantics (accept = keep new format, strip mark; reject = restore stored flags).
2. **Block-merge tracking** — backspace at a boundary between two original blocks records a merge marker (the inverse of FR-046's split marker); reject re-splits at the recorded position.
3. **DITA round-trip carrier** — serialize marks into the already-round-tripped Heretto review PIs (`<?ezd-review-start?>` / `<?ezd-review-end?>`) so tracked changes survive save/reload; the `TrackedMark` payload (changeId/author/date) is already shaped for it. This is the piece that makes suggesting mode multi-session and unlocks reviewing in Heretto itself.
4. **Smaller residuals:** IME composition tracking (currently toast-only), rich multi-block paste (currently flattened inline), bounded `resolvedUrlCache` in the image resolver (BUG-18 residual).

### Carrier slice — design decisions (2026-11-02, Session 6 shaping; see ADR-015)

- Built only from the grammar FR-065 observed raw (both passes): `insert`/`delete`/`split` ↔ `ct-ins`/`ct-del`/`ct-split`; author ↔ the Heretto account email; date ↔ epoch milliseconds.
- Read and write go through the one shared inline scanner (ADR-010), so a carried, untouched suggestion is an anchor and its bytes never change.
- Heretto shapes the carrier does not model (a format toggle's straddling pair, a whole-element insert, a `comment`) stay opaque and byte-exact exactly as today, and are listed in the change panel as unsupported suggestions rather than dropped. Modelling them is slices (1)/(2) above.
- In Suggesting mode, Lexical → XML sync runs live (the XML pane and `herettoDirty` tell the truth about unsaved suggestions); XML → Lexical stays suspended. A topic that opens with suggestions opens in Suggesting mode.


---

## FR-056: API content loads flush into suggesting mode without requiring a mode toggle

**Requested:** 2026-08-04
**Source:** Kiryl — discovered during Heretto workflow (loading a DITA draft via PUT /api/tabs/:id/content while tab was in suggesting mode)
**Status:** Shipped (v0.9.2, 2026-08-04)
**Priority:** P2
**Impact:** High — blocks the intended AI-drafts-human-reviews workflow
**Model weight:** Sonnet

**Problem:** When a tab is in suggesting mode, `PUT /api/tabs/:id/content` lands (returns 200, "Last update: API" shows in the header) but the content does not render in the visual editor or XML pane. Switching to Editing mode and back to Suggesting does not flush the buffered content — the tab remains blank. The only recovery is to close and re-open the tab in editing mode, then switch to suggesting mode.

**Signal:** Direct reproduction during TECHWR-6335 / TECHWR-6606 Heretto content workflow — the intended pattern was: (1) load blank topic, (2) enable suggesting mode, (3) AI injects draft via API, (4) human reviews tracked changes. Step 3 silently fails.

**Root cause (suspected):** `SyncManager.tsx` suspends the XML→Lexical sync direction while `tab.documentMode === 'suggesting'` (the `suspendSync` flag). A `PUT /api/tabs/:id/content` update arrives with `lastUpdatedBy: 'api'` and `syncTrigger` incremented, but the suspended sync bridge never processes it. When the user toggles back to editing mode, the sync effect fires but the `lastUpdatedBy` source is stale or the trigger has already been consumed, so the flush doesn't happen.

**Smallest slice:** When `lastUpdatedBy === 'api'` and the update source is `PUT /api/tabs/:id/content` (not a human keystroke), the sync bridge should **not** be suspended — it should flush immediately regardless of `documentMode`. Human keystrokes in suggesting mode still go through the mark-recording path; API replacements are whole-document replacements that should reset the base document, not be buffered.

**Serves:** The core AI-drafts-human-reviews workflow. Without this, the only way to use suggesting mode for API-driven content review is the `insert-section` pending-review path, which requires the tab to already have content and cannot be used for initial topic creation.

### Acceptance criteria

1. `PUT /api/tabs/:id/content` while tab is in suggesting mode renders the new XML in both the visual editor and XML pane immediately, without requiring a mode toggle.
2. The rendered content is treated as the new base document — subsequent human edits in suggesting mode are tracked as changes against it.
3. Existing suggesting-mode behaviour for human keystrokes is unaffected.
4. Existing `suspendSync` behaviour (buffering XML-side changes while marks are being resolved) is preserved for all non-API update sources.

---

## FR-057: API whole-document replace rendered as a reviewable diff

**Requested:** 2026-08-04
**Source:** Kiryl — follow-on to FR-056; discovered that PUT gives no diff surface for reviewing AI edits
**Status:** Shipped (v0.9.3, 2026-08-04)
**Priority:** P2
**Impact:** High — "Claude rewrites a Heretto topic, human reviews the changes" is the core intended workflow; FR-056 unblocks the delivery but not the review
**Model weight:** Sonnet (Option 1 only)

**Problem:** After FR-056, `PUT /api/tabs/:id/content` in suggesting mode renders the new document as the base — `trackedChangeCount` goes to 0, the ChangeListPanel is empty, and there is no indication of what the AI changed. The intended workflow ("AI drafts, human reviews each change") requires a diff surface, not a silent replace.

The `insert-section` / `pendingReview` path (FR-045, v0.8.8) already has exactly this: a red/green Monaco diff in the XML pane with an Accept/Reject bar. But it explicitly refuses to run while the tab is in suggesting mode (`native-api-bridge.ts:114-116`), and it operates on fragments, not whole documents.

**Smallest slice — Option 1 (recommended):** Extend the existing `pendingReview` surface to whole-document PUTs.

Instead of `PUT /api/tabs/:id/content` replacing `tab.xmlContent` immediately, it populates `tab.pendingReview` (the same `{ proposedXml, baseXml, sourceLabel? }` shape already on `Tab`). The existing `ReviewBar` and `DiffViewer` machinery renders in the XML pane. Accept commits the proposed XML; Reject discards it. `computeProposedXml` in `lib/xml-insert.ts` already produces a byte-exact proposed document — the PUT can reuse it directly.

Side benefit: once a PUT populates `pendingReview` rather than overwriting, the `insert-section` guard that refuses suggesting mode becomes moot — both routes go through the same review surface, so there is nothing to guard against.

**Option 2 (richer, more expensive):** Diff old vs new XML and synthesise `TrackedTextNode` marks so the AI's changes appear inline in the visual editor with the full suggesting-mode change list. Depends on FR-051's carrier work and requires a reliable XML diff algorithm. Not the first slice.

**Serves:** The core Heretto-AI-review loop. Without this, users must mentally diff two whole documents to understand what the AI changed.

### Acceptance criteria

1. `PUT /api/tabs/:id/content` (Option 1) populates `tab.pendingReview` instead of replacing `xmlContent` when the tab has existing content (non-empty body), giving the standard red/green Monaco diff + Accept/Reject bar.
2. Accept commits the AI's version byte-for-byte (no serializer round-trip) and clears `pendingReview`.
3. Reject discards the proposed version and restores the tab to its prior state.
4. A `PUT` into a blank tab (no prior content) bypasses `pendingReview` and renders immediately — there is nothing to diff against.
5. The `insert-section` guard on suggesting mode is removed now that both routes go through `pendingReview`.

---

## FR-058: Ingest API whole-document replace as tracked marks

**Requested:** 2026-08-04
**Source:** Kiryl — follow-on to FR-057; the Monaco diff surface is all-or-nothing; the intended end state is per-change review in the visual editor
**Status:** Open — **re-sequenced 2026-11-17 into the UI Overhaul chain.** Its FR-051 dependency is met (the carrier shipped as ADR-015, v0.13.0). **Slice 1, anchored suggestions** (`POST /api/tabs/:id/suggest` with `{anchor, find, replace}`, no diff algorithm) ships with FR-078 in **Session 6, v1.6.0**. **Slice 2**, the whole-document diff → marks described below, follows as its own session once slice 1 has been used in anger; the structure-aware diff is the hard part and is unchanged by FR-078.
**Priority:** P2
**Impact:** High — completes the "AI drafts, human reviews each change" workflow; FR-057 is a waypoint
**Model weight:** Fable (touches round-trip contract and tracked-changes machinery simultaneously)

**Problem:** FR-057 (v0.9.3) delivers a whole-document red/green diff with Accept/Reject. The writer can see what the AI produced, but must accept or reject the entire document at once. The intended end state is:

1. AI PUTs a revised document
2. Each change appears as a tracked insertion/deletion in the visual editor (green underline / red strikethrough)
3. Writer accepts or rejects individual changes via the ChangeListPanel — same UX as human-typed suggestions

**Smallest slice:** Diff the `baseXml` against `proposedXml`, and synthesise `TrackedTextNode` marks from the diff — treating every added run as a tracked insertion and every removed run as a tracked deletion. The tab transitions to suggesting mode with the diff pre-loaded as marks, and the writer uses the existing accept/reject UI.

**Dependencies:**
- **FR-051** (tracked-changes v2 carrier): marks are currently session-only. If the writer closes the tab or saves before resolving all marks, they are lost. FR-051's round-trip carrier (`<?ezd-review-start?>`/`<?ezd-review-end?>` PIs) is needed for marks to survive across sessions. FR-058 can ship without FR-051 if the writer resolves and saves in one sitting, but the limitation must be surfaced.
- A reliable **text-level XML diff algorithm**: standard Myers/LCS diff on the serialized XML text produces false positives at tag boundaries. A structure-aware diff (walk both DOM trees, identify matching subtrees, diff leaf text runs) is the right approach. This is the hard part — it is novel engineering, not configuration of existing machinery.

**Why Fable:** The diff synthesis touches both the parser/serializer round-trip contract (marks must be stamped with correct `originMap` entries so the serializer can reconstruct them) and the `TrackedTextNode` machinery (FR-046). A single context holding both simultaneously is the risk-mitigation argument from the model-weight scale.

### Acceptance criteria

1. After a PUT is staged and the writer clicks "Accept as suggestions" (a new button alongside the existing Accept/Reject bar), the tab transitions to suggesting mode with AI changes pre-loaded as `TrackedTextNode` marks.
2. Unchanged content carries no marks — the diff is minimal, not a whole-document replacement.
3. The writer can accept/reject individual AI changes via the existing ChangeListPanel.
4. The existing "Accept all / Reject all" Accept/Reject bar from FR-045 remains as the all-or-nothing shortcut.
5. If FR-051 has not shipped, a toast warns that marks are session-only.

---

## FR-059: Expose readability score via API

**Requested:** 2026-08-12
**Source:** Kiryl — surfaced during TECHWR-6606 GO Talk topic authoring workflow
**Status:** Open
**Priority:** P2
**Impact:** Medium — enables AI agents to measure and improve content quality without requiring human review of the score in the UI
**Model weight:** Sonnet

**Problem:** DITA Architect displays a readability score (e.g. Flesch-Kincaid or equivalent) in the editor UI for the active tab. This score is not currently accessible via the HTTP API on port 3001. When an AI agent drafts or revises a topic, it cannot read the score, evaluate whether it meets a target threshold, or iterate on the content autonomously to improve it.

**Use case that triggered this:** During the TECHWR-6606 Video Coaching User Guide Q3 update workflow, a concept topic (`GO_Talk_camera_speaker_integration.dita`) was drafted by an AI agent and loaded into DITA Architect via `POST /api/load-content`. The author observed a readability score of 35.6 in the UI. The agent had no way to see this score, could not assess whether it was acceptable, and could not offer to revise the content to improve it — the human had to flag the number manually. The intended workflow is: agent drafts → agent reads score → agent revises if below threshold → human reviews final content.

**Smallest slice:** Add the readability score to the response of `GET /api/tabs/:id/content` as an additional field alongside the existing `xml` and `xmlErrors` fields. Computing it server-side (Swift) or in the JS layer and surfacing it via the JSBridge is equivalent — whichever is simpler given the existing architecture.

**Serves:** The AI-drafts-human-reviews workflow. Without API access to the readability score, quality control on AI-generated content requires manual human inspection of the UI metric on every draft iteration.

### Acceptance criteria

1. `GET /api/tabs/:id/content` includes a `readabilityScore` field (number, same scale and algorithm as the UI display) in its JSON response.
2. If the score cannot be computed (e.g. empty topic, XML errors), `readabilityScore` is `null`.
3. The score reflects the current state of the tab at the time of the request — the same value the author sees in the UI.
4. No new endpoint is required — the score is added to the existing content response.

---

## FR-060: Native Windows and Linux app shells

**Requested:** 2026-10-19
**Source:** Kiryl — filed when the GitHub repos were made public; the project is no longer macOS-only in audience
**Status:** Open — **sequenced into the UI Overhaul plan, Session 7 (v1.7.0; was Session 6 / v1.6.0 until FR-078 was inserted on 2026-11-17), ADR-021: Electron shell for Windows (`.exe`), Swift shell kept on macOS; menu-bar and PDF parity included since Electron makes them cheap** (Obsidian: `Execution Plan — UI Overhaul, v1.1 to v1.6 (2026-11-16).md`). Linux (AppImage from the same build) is a Sonnet follow-up to file when Windows ships.
**Priority:** P3
**Impact:** Medium — the web frontend already runs anywhere Node does, but the native experience (no terminal, port-3001 tab API, `dita://` scheme, menu bar) exists only on macOS
**Model weight:** Opus, in two releases (reworked 2026-11-20; was Fable: a new run mode whose HTTP server, scheme handler and JS bridge contracts must match across platforms): **7a, v1.7.0** the Windows `.exe` with tab-API parity; **7b, v1.7.1** the menu bar and PDF export. ADR-021 required under the architectural trigger

**Problem:** The native app is a Swift `WKWebView` shell (`macos/`) that serves the built `dist/` over a custom `dita://` scheme, hosts the `NWListener` HTTP server on port 3001, and routes Swift → JS through `callAsyncJavaScript`. All of that is Apple-only API. On Windows and Linux the only option is the Vite dev server on port 3000, which per ADR-007 serves **only** `/api/load-content` and `/api/pending-loads` — so the tab API (`/api/status`, `/api/tabs/*`, insert-section, the FR-057 review flow) is unavailable to non-Mac users. The AI-review loop, which is the project's first moat, is therefore macOS-only today.

**Signal:** Repos made public 2026-10-19. Any non-Mac user who clones gets a strictly weaker product with no documentation of why.

**Smallest slice:** Pick one cross-platform shell and reach **native-mode parity for the tab API only** — not the menu bar, not print. Candidates, in rough order of fit:

1. **Tauri 2** (Rust shell, system WebView2 on Windows / WebKitGTK on Linux) — closest analogue to the current architecture (thin native shell, system webview, small binary). Custom URI scheme and IPC are first-class; an HTTP listener is a small Rust dependency. Would also be able to replace the Swift shell on macOS eventually, collapsing three shells into one.
2. **Electron** — heaviest, but the frontend needs zero changes and the Node side could host the port-3001 server directly; the JS bridge becomes an in-process call.
3. **A Node sidecar** (no native shell): `npm run app` starts a Node process that serves `dist/`, hosts port 3001, and opens the system browser. Cheapest; loses "feels like an app" but delivers the tab API everywhere. Could ship first as a stopgap while 1 or 2 is built.

Whichever is chosen, the existing contracts stay fixed: `window.__ditaApi` (`lib/native-api-bridge.ts`) is the only transport for the tab API (ADR-007); `/api/*` shapes in `API.md` do not change; the `dita:` protocol check that gates `__ditaApi` registration needs a platform-neutral replacement (e.g. an injected `window.__ditaNative` flag).

**Serves:** Moat 1 (AI-review loop) and moat 2 (local speed + native app) for anyone not on a Mac; also a prerequisite for the repos being meaningfully public.

**Not in scope for the first slice:** native menu bar parity (P2-39/40/41 are macOS-specific by design), FR-050 print, code signing / installers, auto-update.

### Acceptance criteria

1. An ADR records the shell choice, how `__ditaApi` is reached on each platform, and why the alternatives were rejected.
2. On Windows and Linux, a packaged or `npm`-launched app serves the built `dist/` without a Vite dev server and exposes the full port-3001 tab API with the same response shapes as macOS (`API.md` is the contract; `tests/native-api-bridge.test.ts` passes unchanged).
3. `POST /api/load-content`, `PUT /api/tabs/:id/content` (stages a review per ADR-008), and `POST /api/tabs/:id/save` work end-to-end against Heretto from a non-Mac machine, reading credentials from the user's home-directory `heretto.json`.
4. CLAUDE.md's "Two Run Modes" table and `README.md` gain the new platform rows; the macOS-only limitation is documented until parity lands.
5. The Swift shell is untouched; macOS behaviour has no regressions (`npm run build:app` and the native smoke pass still succeed).

---

## FR-061: Rename the Geotab theme to Navy

**Requested:** 2026-10-19
**Source:** Kiryl — filed when the repos went public; the theme is a colour palette, not an integration, and should not carry a company name
**Status:** Shipped (v0.9.7, 2026-10-20) — label `Navy`, tooltip `Deep blue-navy palette for low-light work`, CSS selector, Monaco key, API enum, README; `resolveStoredTheme` migrates a stored `geotab` to `navy` and rewrites localStorage; six theme test files updated, `tests/theme-migration.test.ts` added. Palette unchanged; release-note history not rewritten.
**Priority:** P3
**Impact:** Low — cosmetic, but it is user-visible in the theme dropdown, the API `theme` field, and `localStorage`
**Model weight:** Sonnet (one rename with a persisted-value migration and six test files to update)

**Problem:** The sixth app theme is called `geotab` (`[data-theme="geotab"]` in `index.css`, `{ value: 'geotab', label: 'Geotab' }` in `components/Toolbar.tsx`, description `Geotab brand colors`, Monaco `bgColors.geotab`, and the `GET /api/status` `theme` enum in `API.md`). It is a blue-navy dark palette. Now that the repository is public and the Heretto integration is instance-agnostic (FR-062), a company-named theme is the one remaining tenant-specific label in the product surface.

**Smallest slice:** Rename the theme to **Navy** everywhere it is user-visible or persisted, with a one-time migration for stored preferences:

- `index.css`: `[data-theme="geotab"]` → `[data-theme="navy"]` (palette values unchanged).
- `components/Toolbar.tsx`: `{ value: 'navy', label: 'Navy' }`. **The dropdown tooltip/description changes too:** `THEME_DESCRIPTIONS.geotab` currently reads `Geotab brand colors` (visible on hover over the `Geotab` entry); it becomes `THEME_DESCRIPTIONS.navy = 'Deep blue-navy palette for low-light work'` (keep the "what / for whom" pattern from v0.7.x). No user-visible string may keep the company name.
- `components/MonacoDitaEditor.tsx` `bgColors.navy`; `hooks/useEditorUi.ts` validator accepts `'navy'`, and **maps a stored `'geotab'` to `'navy'`** so existing users keep their theme (write the migrated value back to `localStorage`).
- `API.md` `theme` enum; `README.md` theme list.
- Tests: `tests/geotab-theme-integration.test.ts` (rename file to `navy-theme-integration.test.ts`), `tests/monaco-theme-config.test.ts`, `tests/theme-options.test.ts`, `tests/theme-validation.test.ts`, `tests/theme-descriptions-user-focused-update.test.ts`, `tests/light-theme-stone-color-conversion.test.ts` — update expectations; add one test for the `geotab → navy` localStorage migration.
- Release notes history in `constants/version.ts` is **not** rewritten — past entries keep the name they shipped with.

**Serves:** Moat-neutral hygiene for a public repo; also unblocks FR-044 (an "Altitude" theme) being re-evaluated without two company-named entries side by side.

### Acceptance criteria

1. The theme dropdown shows **Navy**, and hovering it shows `Deep blue-navy palette for low-light work` instead of `Geotab brand colors`; no user-visible string, CSS selector, or API value says `geotab`.
2. A user whose `localStorage` holds `dita-architect-theme = geotab` opens the app and gets Navy with no flash of the default theme; the stored value is rewritten to `navy`.
3. `GET /api/status` returns `theme: "navy"` when selected; `API.md` lists it.
4. All theme tests pass with the new name; the migration test is pinned.
5. The rendered palette is byte-identical to the current Geotab theme (CSS variables unchanged).

---

## FR-062: Heretto instance agnosticism

**Requested:** 2026-10-19
**Source:** Kiryl — "it can integrate with any Heretto instance provided it has the right credentials"; filed when the repos went public and a code audit showed that was not yet true
**Status:** Open — **slice 1 (configurable host) shipped v0.9.4, slice 2 (configurable root folder) shipped v0.9.6, fixture hygiene shipped v0.9.5 (all 2026-10-19)**; slice 3 (root discovery) open
**Priority:** P2
**Impact:** High for anyone outside the original tenant; without this the public repo advertises an integration that only works against one Heretto instance
**Model weight:** Sonnet (slice 2), Opus (slice 3 — touches browse/search/save navigation and the connection probe)

**Problem:** Three tenant-specific values were baked into the Heretto integration:

1. **Host.** `vite.config.ts` proxied `/heretto-api/*` to a hardcoded `https://<tenant>.heretto.com`, and `DITASchemeHandler.swift` built upstream URLs with the same literal host. **Fixed 2026-10-19:** both read `host` from `~/heretto.json`; the Settings modal has a Heretto host field; a PUT without `host` preserves the one on disk. The Vite proxy target is fixed at startup, so a host change in dev mode needs a restart (documented).
2. **Content root folder.** `constants/heretto.ts` exports `HERETTO_ROOT_UUID`, a single tenant's content-root folder UUID. It is used as the connection probe (`/heretto-api/all-files/<root>` on mount, on Test, and after saving credentials), as the starting breadcrumb for browse and search, and as the fallback ancestor when resolving image paths — about a dozen call sites in `hooks/useHerettoCms.ts` and `components/HerettoBrowserModal.tsx`. On any other instance the probe 404s, the connection indicator stays red, and the browser modal opens on a folder that does not exist.
3. **Tenant data in fixtures.** `tests/sync/fixtures/journey-definition.dita` is a byte-exact topic from the original tenant (it must stay byte-exact to be a valid Gate 1 fixture) and carries a real author email in `<prolog>`. Not a functional dependency, but it is personal data in a public repo.

**Slice 2 — configurable root (Sonnet):** ✅ **Shipped v0.9.6 (2026-10-19).** `rootUuid` in `~/heretto.json`; both `/heretto-credentials` handlers return it on GET and preserve it on a PUT that omits it; third field (`Content root folder UUID`) in the Settings modal. `HERETTO_ROOT_UUID` deleted from `constants/heretto.ts`; the value lives in `useHerettoCms` state (`herettoRootUuid`, loaded on mount) and reaches `HerettoBrowserModal` as a `rootUuid` prop. With no root configured: the mount probe is skipped, Test/Browse show `Set the Heretto content root folder UUID in Heretto Status first`, and Save reports `Credentials saved. Enter the content root folder UUID to connect.` **Probe endpoint finding (verified live 2026-10-19):** `/rest/all-files`, `/rest/files`, `/rest/root`, `/rest/whoami`, `/rest/user`, `/rest/content-root` all return HTTP 500, so there is no folder-independent probe; the probe still hits `/rest/all-files/<rootUuid>`. Three tests in `tests/heretto-verification-guards.test.tsx` (probe uses configured root; no root → no probe, disconnected; the constant no longer exists).

**Slice 3 — root discovery (Sonnet, optional):** Verified live 2026-10-19: every folder's XML carries `parent-folder-id`, and walking it upward from the content folder reaches a folder named `master` with **no** parent — the repository root. So discovery is possible from *any* known folder or file UUID (e.g. the UUID in a topic the writer already opened via `POST /api/load-content` with `herettoTargetUuid`): fetch, follow `parent-folder-id` until it is absent, then offer the `master` folder (or its `content` child) as the root. Only worth doing if slice 2 shows users struggle to find their root UUID.

**Fixture hygiene (any time, Haiku):** ✅ **Done in v0.9.5 (2026-10-19).** The author email in the Journey Definition fixture's `<prolog>` is now `author@example.com`. The byte-stability test compares the fixture against its own round-trip (`expect(roundTrip(xml)).toBe(xml)`), so no separate expected-output file needed regenerating. The fixture's value is its structure (nested `<dl>`, table, note, inline image), not its metadata.

**Serves:** The public repo's basic honesty; moat 3 (workflow glue) becomes portable to any Heretto tenant instead of one.

### Acceptance criteria

1. ✅ (shipped) `~/heretto.json` `host` drives both proxies; the Settings modal edits it; a missing host yields a clear 400 in native mode and a startup warning in dev mode; no literal Heretto hostname remains in `vite.config.ts`, `DITASchemeHandler.swift`, or the READMEs.
2. ✅ (shipped v0.9.6) `~/heretto.json` `rootUuid` drives browse/search/save navigation; `constants/heretto.ts` no longer exports a tenant UUID.
3. The connection indicator turns green against a second Heretto instance given only host, email, token (and `rootUuid` until slice 3). *Code path complete; not yet exercised against a second live tenant.*
4. ✅ (shipped v0.9.5) No real person's email address appears in any tracked file; byte-stability tests still pass.
5. ✅ (shipped v0.9.6) `README.md`, `macos/README.md`, and `CLAUDE.md` describe the full `heretto.json` shape.

---

## FR-063: Post-sync structural mismatch warning

**Requested:** 2026-10-19
**Source:** Salvaged from the deleted `bugreports/BUG-xref-not-serialized-from-visual-editor.md` (P1-13, shipped May 2026). The root-cause fix landed; the UX safety net proposed alongside it never did.
**Status:** Shipped (v0.10.0, 2026-10-21) — `sync/structure-check.ts`; its first corpus run found BUG-28's list loss
**Priority:** P3
**Impact:** Medium — turns the most dangerous serializer failure mode (silent structural drop) into a visible one
**Model weight:** Sonnet

**Problem:** When the visual editor → XML serializer drops structure, the author gets no signal. P1-13 was the canonical case: a link added in the visual editor looked like a link, the `Last update` indicator confirmed the sync ran, and the XML had no `<xref>`. The fix for that path shipped, but the class of failure remains possible for any future serializer gap (Gate 1 names it as the project's top harm). Today the only defence is tests.

**Signal:** Every serializer content-loss bug in the project's history (P1-13, BUG-04 S1–S6, the two BUG-01 exposures) was silent at the moment it happened and found later by inspection.

**Smallest slice:** After each Lexical → XML serialize, compare cheap structural counts between the Lexical tree and the resulting XML and toast on mismatch:

- `LinkNode` count vs `<xref>` count (the P1-13 case).
- `originMap` nodes stamped with an `inlineTag` vs occurrences of that tag in the output.
- Block-level counts per recognized body tag (`p`, `note`, `table`, `dl`, …) between the Lexical body and the serialized body.

Toast copy, per the P1-13 UX note: `1 link in the visual editor has no matching xref in the XML — check the source pane.` One toast per sync, throttled; never blocks the sync.

**Serves:** Gate 1 (round-trip fidelity) and Gate 2 (Heretto-safe output) by making violations visible to the author instead of only to the test suite. Writer experience: the tool stops confirming a sync that quietly lost their work.

**Not in scope:** fixing any mismatch automatically; running the check on the XML → Lexical direction (the parser direction is covered by the byte-stability corpus).

### Acceptance criteria

1. Adding a link in the visual editor and forcing a serializer path that drops it (test-only hook or fixture) produces the toast; the normal path produces none.
2. The check adds no measurable latency on the FR-047 byte-stability corpus (counts, not diffs).
3. No false positives across the byte-stability corpus and the round-trip suite (a pinned test asserts zero warnings for every fixture).
4. The warning is advisory: the sync still completes and the XML pane updates.

---

## FR-064: Sampled real-topic byte-stability corpus

**Requested:** 2026-10-20
**Source:** Kiryl / v0.9.7 retrospective — two serializer bugs (BUG-25, BUG-26) had existed since at least v0.8.3 because no fixture contained a pattern that appears in most real Heretto topics
**Status:** Shipped (v0.9.8, 2026-10-20) — 40 sampled real topics in `tests/sync/fixtures/sampled/`; see HISTORY.md
**Priority:** P1
**Impact:** High — Gate 1 is the project's top acceptance criterion and its enforcement is only as wide as the fixture corpus
**Model weight:** Sonnet (one short session; the enumeration script already exists in spirit from the 2026-10-20 session)

**Problem:** The FR-047 corpus has 10 fixtures, 2 of them real Heretto topics. Every other fixture is synthetic, written to pin a bug after it was found. Synthetic fixtures encode what the author already knows to worry about. `<p>text<ul>…</ul></p>` is how Heretto writes a paragraph that introduces a list; it is in most troubleshooting causes and many concept topics; it was in zero fixtures, and the unedited round-trip rewrote it as `<p>text</p><ul>` for months.

**Signal:** BUG-25 and BUG-26, both found on 2026-10-20 only because a troubleshooting fixture happened to contain the patterns. The repository has 4,255 resources; the live enumeration (39 s over 862 folders via `/rest/all-files/<uuid>`) classifies every one by `type` attribute.

**Smallest slice:** A script (`scripts/sample-heretto-corpus.py` or `.ts`, reading `~/heretto.json`) that:

1. Enumerates the repository and groups `.dita` resources by `type` (Concept 1406, Task 840, Reference 320, Topic 68, Troubleshooting Topic 22, Glossary Entry 46 as of 2026-10-20).
2. Samples **N per type** (default 5; seeded, so re-runs are stable) plus every topic that contains a structure not yet in the corpus (detect by tag set: `dl`, `simpletable`, `fig`, `choices`, `substeps`, `stepxmp`, `example`, nested `section`, `p` containing a block child, adjacent same-type lists, review PIs, `conref`/`conkeyref` on blocks).
3. **Scrubs personal data:** `<author>` content, any `@geotab.com` or other email, `<prolog>` metadata values; keeps structure and class attributes byte-exact.
4. Writes to `tests/sync/fixtures/sampled/<type>/<slug>.dita` with a `MANIFEST.md` (source UUID, type, structures present, scrub applied) so a fixture can be refreshed from Heretto.
5. `byte-stability.test.ts` iterates the `sampled/` directory automatically; new failures start as `it.fails` with a filed BUG id, exactly as FR-047 did.

**Serves:** Gate 1 (round-trip fidelity) and Gate 2 (Heretto-safe output). Moat 1 depends on the serializer never corrupting what the AI did not touch.

**Not in scope:** fixing whatever the corpus finds (file as bugs); publishing Geotab content — fixtures carry product documentation text; the repo is public, so **the sample must exclude anything the Content_Warehouses, DITAVALs, and internal-only folders hold, and the manifest should name which folders were sampled** so the choice is reviewable.

### Acceptance criteria

1. `npm run corpus:sample` (or equivalent) regenerates the sampled corpus deterministically from a seed, with the manifest.
2. No real person's name or email in any fixture (`git grep -E '@[a-z]+\.(com|ca)'` over `tests/sync/fixtures/` returns only `example.com`).
3. The byte-stability suite runs every sampled fixture; the first run's failures are filed as BUG rows before the fixtures are marked `it.fails`.
4. REVIEW-CRITERIA Gate 1 names the sampled corpus (done 2026-10-20) and the version-bump checklist gains "refresh the corpus if the serializer changed".

---

## FR-065: Heretto suggestion-PI grammar discovery (prerequisite for v0.13.0)

**Requested:** 2026-10-20 (the roadmap has said "file it" since 2026-07-18)
**Source:** Roadmap v0.13.0 prerequisite; pulled forward 2026-10-20 so the hardest remaining milestone starts from facts
**Status:** Shipped (v0.9.8, 2026-10-20) — first pass. `future-state/heretto-review-pi-grammar.md` has the grammar, two worked examples (insert+split sharing one changeId across a paragraph break; Accept All stripping every PI to plain committed XML), and a `TrackedMark` mapping table. Four gaps were named and left unresolved then, most importantly the delete kind's raw PI. **Second pass done 2026-11-02 (Session 6 shaping):** every gap the carrier depends on was closed with raw samples — `ct-del` keeps the struck text; a replace is a `ct-ins` + `ct-del` pair sharing one changeId; a bold toggle is a `ct-ins` pair straddling the element's start tag; Enter at a paragraph's end is a whole-element `ct-ins`, `ct-split` being the mid-paragraph case; Accept and Reject are clean inverses per kind. Still open (not needed by the carrier): two-author overlap, whole-element delete. ADR-015 was written from the samples, not from the first pass's inferences.
**Priority:** P2
**Impact:** High for v0.13.0 (review carrier); zero risk to the product — read-only investigation
**Model weight:** Sonnet, half-session

**Problem:** FR-051's carrier slice serializes `TrackedTextNode` marks into Heretto's review processing instructions so suggestions survive save/reload and appear in Heretto's Review tab. The *comment* grammar (`<?ezd-review-start …?>` / `<?ezd-review-end …?>`) already round-trips. The *suggestion* grammar (`<?ezd-review-change …?>` or whatever Heretto actually emits for insertions, deletions, and replacements) is not publicly documented and has never been observed in this project.

**Smallest slice:** Empirically derive and document it:

1. In a scratch topic in Heretto's editor, make one of each suggestion kind: insert text, delete text, replace text, split a paragraph, delete a whole element, insert a whole element, format toggle.
2. Fetch the raw XML via `GET /rest/all-files/<uuid>/content` after each, and diff.
3. Record the grammar in a new `future-state/heretto-review-pi-grammar.md`: PI names, attribute set (author, date, change id, kind), how a deletion keeps its text, how nested/overlapping suggestions nest, what accept and reject in Heretto do to the XML.
4. Note which of FR-046's `TrackedMark` fields map 1:1 and which need a translation.

**Serves:** Moat 1. Without this, v0.13.0 is designed from guesses about a grammar that owns the round-trip contract.

### Acceptance criteria

1. The grammar document exists with at least one raw XML sample per suggestion kind, scrubbed of personal data.
2. A table maps `TrackedMark {changeId, kind, author, date}` to the PI attributes, with gaps named.
3. The scratch topic is deleted from Heretto afterwards (or lives in a sandbox folder the manifest names).

---

## FR-066: Insert Variable from the connected map's key registry

**Requested:** 2026-10-27 (the roadmap has listed it as "NEW — file as FR" since 2026-07-18)
**Source:** Roadmap v0.11.0 (map-aware authoring); filed at the start of Execution Plan Session 4
**Status:** Shipped (v0.11.0, 2026-10-28)
**Priority:** P2
**Impact:** High — inserting a variable is the one authoring step the 1.0 acceptance script (step 2) still sends to the XML pane
**Model weight:** Sonnet, on top of P2-27/FR-035's registry (ADR-013)

**Problem:** A writer who wants a product name, a UI label, or a navigation path from the variable warehouses has to know the warehouse key and the element id by heart, switch to the XML pane, and type `<ph conkeyref="varsAltitudeUI/OptionsMenu"/>`. A wrong key or id is invisible until a build. Heretto's own insert menu lists elements, not variables.
**Signal:** Real topics lean on this constantly: the byte-stability corpus alone carries 107 `conkeyref`s across 16 keys (`varsProductnames` 34, `varsCamProdSKU` 22, `varsAltitudeXREF` 13, …). The variables skills (`heretto-variables`, `heretto-apply-variables`) exist because finding the right id by hand is slow.
**Smallest slice:** With a map connected (FR-035), a searchable picker lists the variables the registry can reach — each warehouse key's target topic is fetched on demand and every element with an `@id` becomes an entry (`key/id`, the element's text, its tag) — and Enter inserts the reference at the caret.
**Serves:** WYSIWYG/DITA parity and writer experience; the 1.0 acceptance script's "insert a conkeyref variable from the connected map's registry".

### Observed facts (2026-10-27, read from the live tenant — design from these, not from memory)

- A warehouse topic is a flat `<topic>` whose variables are `@id`-carrying elements: in five of the Altitude warehouses (Navigation, Notes, UI, Variable, XREF), 63 `<ph>` (some wrapping a `<wintitle>`, a `<menucascade>`, or an `<xref>`), 1 `<uicontrol>`, 1 `<wintitle>`, and 3 `<note>` (block). Product names in other warehouses are `<keyword>` (`<keyword conkeyref="varsProductnames/…"/>`, 37 in the corpus).
- DITA's conref rule makes the **referencing element match the target's type**: a `<uicontrol id>` target is referenced by `<uicontrol conkeyref>`, a `<keyword id>` by `<keyword conkeyref>`. The picker therefore takes the element from the target — the writer does not choose it — and a block target (`<note>`) is not offered for inline insertion.
- No map in the tenant defines a text-only key (`<keydef>` with `<keyword>` and no `href`: 0 of 1,878 key definitions across 449 maps), so "variables" here means conkeyref into warehouse topics, not `keyref` text keys.
- Today only `<ph>`/`<term>` with a ref become a visible chip; a `<keyword>`, `<uicontrol>`, or `<wintitle>` with `conkeyref` parses to an empty text node — it round-trips byte for byte but is **invisible** in the visual editor. An inserted variable must be visible, so ADR-013 extends the chip to every ref-carrying inline element.

### Acceptance criteria

1. The picker is disabled (with a tooltip pointing at Connect a Map) when no map is connected.
2. Inserting emits exactly `<tag conkeyref="key/id"/>` at the caret, `tag` being the target's element, and the rest of the document is byte-identical (ADR-013 I4).
3. The inserted variable shows as a resolved chip immediately.
4. Blocked in Suggesting mode with the same toast as the inline-wrap block.
5. Undo removes the insertion; redo restores it; both serialize to the matching state.

---

## FR-067: Pre-save content-model validation

**Requested:** 2026-10-28 (the roadmap has listed it as "NEW — file as FR" since 2026-07-18)
**Source:** Roadmap v0.12.0 (Validation); filed at the start of Execution Plan Session 5
**Status:** Shipped (v0.12.0, 2026-10-28) — as ADR-014. The check runs woven into the live error panel and, independently, at the instant of every write (Save, Replace, and the API's `saveTab`); `handleHerettoSaveNew` was left out and filed as debt.
**Priority:** P2
**Impact:** High — Gate 2 ("the app never emits XML Heretto rejects") is currently unenforced for structural violations; a `<fig>` inside `<cmd>` parses and serializes cleanly today and is only caught when Heretto's own schema rejects the save
**Model weight:** Sonnet (P2-36's content-model table already exists; this is a consumer of it plus a save-path gate and an API contract addition)

**Problem:** A structurally invalid document — `<fig>` directly inside `<cmd>`, `<section>` inside `<step>`, a bare `<ol>` inside `<remedy>` — parses and round-trips through DITA Architect without error, because the parser's own body-split code paths are more tolerant than the real DITA 1.3 grammar (documented as deviations/tolerance gaps in `constants/dita-content-model.ts`'s header). The author only discovers the problem when Heretto's PUT rejects it — after the save attempt, as a DTD-validation error string with no indication of *where* in the document the problem is.
**Signal:** P2-36 (Session 3) named this exact gap while building the content-model table ("that gap between 'the parser won't crash' and 'DITA/Heretto accepts it' is exactly what this table and Session 5's validator exist to surface"); the four constructs P2-36's I3 pinned (`<fig>` in `<cmd>`, `<section>` in `<step>`, bare `<ol>`/`<ul>` in `<remedy>`, `<steps>` in `<conbody>`) are concrete, known-real shapes the current parser tolerates silently.
**Smallest slice:** On Save to Heretto and Replace in Heretto, walk the document being written against `isValidChild` (`constants/dita-content-model.ts`); if any parent→child edge is invalid, block the write before it reaches Heretto and name every violation (element, parent, line, column). `POST /api/tabs/:id/save` gets the same gate (`details: violations[]` on its 400 response) — an AI-drafted document must not reach Heretto invalid either.
**Serves:** Gate 2 ("the app never emits XML Heretto rejects") — moves it from aspirational (relying on Heretto's own DTD) to executable (caught locally, with a location, before the network round-trip).

### Design decisions (2026-10-28, Session 5 shaping — see ADR-014)

- The content-model table is a flat parent→children set with no severity tiers, so every violation it reports is a hard block; "Save anyway" is never offered.
- The check runs twice for different reasons: woven into `MonacoDitaEditor`'s existing `validateDita` (so it is always live in the error panel the author already has — no new tab field, no race with Monaco's own debounced revalidation, which would silently clear anything written into a separately-merged field); and again, synchronously, at the instant of Save/Replace/the API save (Monaco's validation is debounced and can be stale at the exact moment the author clicks Save).
- `handleHerettoSaveNew` ("Save As" to a brand-new Heretto file) is the same risk and not in scope here — filed as debt rather than silently expanded into.

### Acceptance criteria

1. The four P2-36 I3 constructs each block a save with a message naming the element and its parent.
2. The whole byte-stability corpus (`sampled/` included) validates clean — zero false positives.
3. A blocked save leaves `xmlContent`, `savedXmlRef`, and every dirty flag untouched.
4. `POST /api/tabs/:id/save` returns `{ success: false, httpStatus: 400, error, details: violations[] }` for the same invalid input.

---

## FR-068: Visual indicator for inline elements that have no style

**Requested:** 2026-10-21
**Source:** Kiryl, during the v0.10.0 wrap-selection smoke in the native app. After wrapping `report file` in `<filepath>`, the visual editor showed it as plain text.
**Status:** Open
**Priority:** P2
**Impact:** Medium. A wrap the author cannot see reads as a wrap that did not happen, and an existing `<term>` or `<filepath>` from Heretto is just as invisible today.
**Model weight:** Sonnet

**Problem:** Four of the seven wrap-slice elements have a visual treatment in the editor: `<uicontrol>` (bold), `<wintitle>` (italic), `<codeph>` (code), `<xref>` (link). The other three, `<term>`, `<filepath>`, and a refless `<ph>`, and every other `inlineTag`-stamped element the parser preserves (`<cite>`, `<keyword>`, `<varname>`, `<cmdname>`, and so on), render as plain text. The only way to see them is the XML pane. v0.10.0 lets the author create them, so the gap became visible.

**Signal:** The v0.10.0 smoke (2026-10-21): the `<filepath>` wrap serialized correctly (`<filepath>report file</filepath>`, verified via the API) but looked unchanged on screen. The author had to check the XML pane to see whether the menu item worked.

**Smallest slice:** Give every `inlineTag`-stamped text node a DOM class carrying its tag (for example, `dita-inline dita-inline--filepath`) and a quiet default style: a dotted underline in the theme's muted accent, plus a tooltip naming the element (`<filepath>`). Keep the existing bold/italic for `uicontrol`/`wintitle`. The class must come from the token TextNode's DOM, not from the serialized XML, so it works mid-edit. Candidate mechanism: a node transform or mutation listener that reads `originMap` (inside `SyncManager`, like `InlineWrapPlugin`) and stamps the class on the node's DOM element. A custom TextNode subclass is the alternative, but it would touch the parser and the reconciler's type checks, so it needs an ADR.

**Serves:** Writer experience and WYSIWYG/DITA parity (the top acceptance criterion): the visual editor stops hiding structure the XML has.

**Presentational elements get their real look, not the indicator (added 2026-10-27):** in the v0.10.5 smoke Kiryl noticed `H<sub>2</sub>O` renders with a full-size "2" — the XML is correct (`<sub>` is a stamped inline token and round-trips byte for byte), but the visual editor gives it no style. For the highlighting-domain elements whose meaning *is* their presentation, the class should drive the real rendering instead of the dotted underline: `<sub>` / `<sup>` → subscript / superscript (`vertical-align` + smaller size), `<u>` → underline, `<tt>` → monospace, `<line-through>` / `<overline>` → the matching text decoration. Same mechanism as the rest of this FR (`components/CascadeSeparatorPlugin.tsx` already stamps a class from `originMap` this way, BUG-43), so it adds no serializer or parser change.

**Not in scope:** per-element colours, a legend, or styling container inlines (`<menucascade>`) as a group.

### Acceptance criteria

1. A wrapped `<term>`, `<filepath>`, or `<ph>`, and the same elements opened from the corpus fixtures, show the indicator and a tooltip naming the tag.
2. The indicator follows wrap, unwrap, undo, and redo without a reload.
3. No change to any serialized byte: the byte-stability corpus and the inline-reconcile suite are untouched.
4. All six themes keep a visible but quiet contrast for the indicator.

---

## FR-069: Retire the in-app File Options dropdown in the native app once the menu bar carries its commands

**Requested:** 2026-11-02
**Source:** Kiryl, during Session 7 (v0.14.0, the native menu bar), looking at the shell's bare menu bar (`DITA Architect · Edit · Window`) next to the header's two dropdowns: "would it make sense from a UI perspective to move the file options and heretto menu to the [menu] bar?"
**Status:** Shipped in v1.1.0 (2026-11-17) via FR-070, widened as ADR-017 decision 4 says: both header dropdowns are gone in both run modes; Convert Topic Type… and the map rows joined the File menu; the Heretto dropdown's status role is the activity bar's connection icon and popover; browser mode reaches every command through the Explorer `…` menu. Originally: sequenced after v0.14.0 (depends on ADR-016's File menu existing). **Absorbed and widened by the UI Overhaul plan, Session 1 (v1.1.0, ADR-017):** both header dropdowns are retired, not only File Options; the Heretto dropdown's status-indicator role moves to the activity bar's connection icon (Obsidian: `Execution Plan — UI Overhaul, v1.1 to v1.6 (2026-11-16).md`).
**Priority:** P2
**Impact:** Medium. Once the File menu exists, the header's File Options dropdown is a second copy of the same commands in a less conventional place; two homes for one command is the duplication FR-039 warned about.
**Model weight:** Sonnet

**Problem:** In the native app, document commands (New, Open, Save, Print/Export, Convert, Keyboard Shortcuts) live in a web-style "File Options" dropdown in the header, and Heretto's Open/Save/Replace/Connect-a-Map/Status live in a second dropdown beside it. A Mac user looks for these in the menu bar first. v0.14.0 (ADR-016) puts them there too, so after it ships the header carries a duplicate of the File menu.

**Signal:** Kiryl, 2026-11-02, with the menu bar on screen. FR-039 (2026-05-25) already set the rule: "the File Options dropdown should stop growing; new document-level actions go in the macOS File menu." ADR-016 decision 1 promotes that rule to a decision and names dual-path as acceptable — but *acceptable* is not *required*.

**Smallest slice:** In the native run mode only (`location.protocol === 'dita:'`), hide the **File Options** dropdown and move its one command that has no menu-bar home yet — **Convert** — into the File menu (one more `MenuAction` row + one bridge method, ADR-016 decision 2). Keep the **Heretto** dropdown: it is the connection-status indicator and the placement rule keeps it in the header permanently; its *actions* are already dual-pathed into the File menu by v0.14.0, so it may shrink to Status + map items later, but that is a separate judgement. In browser run mode (port 3000) nothing changes — there is no menu bar, so the header dropdown is the only home (Gate 3: the command set stays reachable in both modes; the *surface* differs by design, as ADR-016 already records for Export as PDF).

**Serves:** Writer experience — one conventional home per command on the Mac; discoverability (FR-037).

**Not in scope:** removing the Heretto button; changing the toolbar; any change in browser mode; the Edit menu's standard items.

### Acceptance criteria

1. In the native app, no File Options button is rendered; every command it offered is reachable from the menu bar (including Convert), and ⌘-shortcuts are unchanged from v0.14.0.
2. In browser mode the header is unchanged (a test renders the header under `http:` and `dita:` and asserts the difference).
3. The ADR-016 wiring test still passes with the Convert row (both halves present).
4. The Keyboard Shortcuts cheat sheet still lists every menu shortcut once.

---

## FR-070: Workbench layout — activity bar, side panel, right trays, XML tray closed by default

**Requested:** 2026-11-16
**Source:** Kiryl — the UI overhaul brief (four VS Code screenshots), planned in `Execution Plan — UI Overhaul, v1.1 to v1.6 (2026-11-16).md` (Obsidian), Session 1
**Status:** Shipped in v1.1.0 (2026-11-17) — Session 1 of the UI Overhaul plan, **ADR-017**. Built as the approved mock had it after two rounds: the XML is its own half-screen split (not one of the stacked panels), the six metadata aspects stack in a separate column, the Sessions slot is a traced terminal, the Heretto icon a grey or green circled H. The header's two dropdowns are gone; the Explorer `…` menu carries their commands in browser mode and the native menu gained Convert Topic Type, the map rows, View ▸ Explorer/Search/Map/Source Control (⌘1–⌘4), View ▸ Panels and Toggle Right Rail (⌥⌘\). W1–W7 pinned in `tests/workbench-layout.test.ts`, `tests/use-workbench-layout.test.tsx`, `tests/workbench/*`. Absorbs FR-054 and FR-069.
**Priority:** P1 (every later item in the arc mounts into it)
**Impact:** High — changes the app's layout model, retires the header dropdowns, changes the default view of every opened topic
**Model weight:** Fable or Opus (Kiryl's call at session start)

**Problem:** Every feature surface lives in a header dropdown, a toolbar, or a modal; there is no persistent place for browsing Heretto, a connected map, search, or review state, and the XML pane takes half the window for every topic whether the writer wants it or not. Adding the Map, Search, Source Control, and Metadata surfaces to this shell would mean four more modals or dropdowns.
**Signal:** Kiryl, 2026-11-16, with VS Code open beside the app: "DITA Architect will have a sidebar menu similar to this."
**Smallest slice:** An activity bar (Explorer, Search, Map, Source Control; bottom: Heretto connection, Settings), one side-panel host, a right rail of stackable panels, Photoshop-style (XML plus placeholder icons for the six metadata aspects of FR-075; all closed by default; any set open at once; collapse parity with today's XML pane and a Toggle Right Rail; a staged API proposal opens the XML panel so it is never invisible; widened 2026-11-17), the Explorer view (FR-054's lazy tree + Open Editors), the header shrunk to a title row carrying the tabs, both header dropdowns retired (FR-069 absorbed), browser-mode commands in the Explorer's `…` menu, `Convert`/map rows/`Toggle Metadata Tray` in the native menu. Search, Map, Source Control, and Metadata render placeholder panels in this release.
**Serves:** Writer experience; the home for FR-071/072/073/075/076.

### Acceptance criteria

The plan's invariants W1–W6: layout state persists and restores with safe defaults; no load path opens a tray; a pending review on the active tab opens the XML tray; every retired-dropdown command is reachable in both run modes (wiring test + header test under `dita:`/`http:`); the Explorer fetches lazily through `herettoFolderCache`; serializer and round-trip contract untouched. A mock approved by Kiryl precedes any component code.

---

## FR-071: Map view — browse the connected map's topicref tree in the sidebar

**Requested:** 2026-11-16
**Source:** Kiryl — UI overhaul brief ("a user can load up a map and look at all of the options"); supersedes the "ditamap integration" FR-054 pointed to FR-035 for
**Status:** Shipped in v1.2.0 (2026-11-19) — Session 2 of the UI Overhaul plan, ADR-013 amendment. The loader records each map's navigation tree (`KeyRegistry.maps`, submap nodes linked by UUID); the Map view shows it with submaps expanded in place, labels from `navtitle` or the file name (Kiryl, 2026-11-18: real titles would cost one request per topic), each href resolved when its row becomes visible (missing / could not check), a filterable Keys list, and Connect / Reload / Change / Disconnect. A topicref opens through the import flow with real folder ancestry. Resource-only keydefs and `<ditavalref>` are left out of the tree (their keys are in Keys); external links are shown, never resolved; a keyref-only topicref resolves through its key. Live: the User Guide root 32 navigation topicrefs at the top and 18 keys; the Help Center 84 maps, 284 keys.
**Priority:** P2
**Impact:** Medium — makes the connected map (ADR-013) visible as a structure, not only as chip states
**Model weight:** Opus (with FR-072 in the same session)

**Problem:** Connecting a map (v0.11.0) loads 300 maps' worth of keys into a registry the writer never sees; there is no way to browse the publication, open a topic from it, or see which submaps and keys it carries.
**Signal:** The brief's third item.
**Smallest slice:** `loadKeyRegistry` records the topicref tree it already walks (`{ tree: MapNode[] }` beside `keys`, no change to chips); a Map panel renders it with navtitles, submaps as expandable nodes, a key count per node, a Keys section, and Connect / Reload / Disconnect at the top; clicking a topicref resolves its href through `resolveHerettoPathResult` and opens the topic; an unresolvable href shows "missing", a network failure "could not check".
**Serves:** Map-aware authoring; a future home for P3-43 (map discovery) if it is ever unparked.

### Acceptance criteria

Plan invariants M1–M3: the real scrubbed maps in `tests/fixtures/maps/` produce the expected tree (Help Center: 84 map nodes) with `keys` unchanged from ADR-013 I1; connecting, reloading, disconnecting, or expanding changes no byte of any open topic; missing vs could-not-check are distinct states.

---

## FR-072: Heretto search view on the search API

**Requested:** 2026-11-16
**Source:** Kiryl — UI overhaul brief ("Heretto search will be moved to the side as well")
**Status:** Shipped in v1.2.0 (2026-11-19) — Session 2 of the UI Overhaul plan, ADR-013 amendment. `lib/heretto-search.ts` over the documented search API (CCMS API v1 guide rev. I, pp. 45–51) through the new `/heretto-search` proxy in both shells; the organization segment of the folder URI is the host's subdomain, as the guide defines it. Status, Type, Modified and Product filters with values and counts from a zero-row facet request; results grouped by folder; one page size (25) for every page; a 401/403 in the credentials' words. The browser dialog is now a picker for Save As and Replace; Open from Heretto shows the Search view; the filename walk lives in the Explorer as "Search filenames in this folder".
**Priority:** P2
**Impact:** Medium — replaces a filename-only folder walk with text search over the tenant
**Model weight:** Opus (with FR-071)

**Problem:** `herettoSearch` walks folders one request at a time and matches filenames only; it lives inside the Open modal. Heretto has a search API (`/ezdnxtgen/api/search`, keywords over text and titles, status/content-type/date filters, facets, paging) that `headless-heretto` has used since 2026-11-13, but the app's proxy forwards only `/heretto-api` → `/rest`.
**Signal:** The brief's fourth item; FR-054's own success criterion says "search remains available and preferred for named-target discovery".
**Smallest slice:** A `/heretto-search` proxy prefix in `DITASchemeHandler.swift` and `vite.config.ts` (same Basic auth); a Search panel with a query box and status / content-type / modified / product filters, results grouped by folder path with title, filename, status chip, modified time; paging with a fixed `limit` and an explicit `sort` (the rules headless-heretto recorded). The filename walk stays as "Search filenames in this folder" in the Explorer; the browser modal's search and breadcrumb view are removed and the modal becomes a Save As / Replace folder picker. **Probe first:** confirm the endpoint accepts Basic auth through the proxy and what its request body and hit fields are.
**Serves:** Navigation speed; removes the slowest interaction in the app.

### Acceptance criteria

Plan invariants S1–S2: one `POST` per search with only the filters set, `limit` constant across pages, 401/403 surfaced as a connection problem; fake-tenant results render and open the right UUID. Risk recorded: the search path is an internal one, less stable than `/rest`, hence the fallback.

---

## FR-073: Appearance profiles — personalised themes as data, built-ins migrated

**Requested:** 2026-11-16
**Source:** Kiryl — UI overhaul brief ("Appearance profiles will be completely overhauled to a modal… create their own personalized appearances, or load from defaults"); decision 2026-11-16: migrate the existing themes
**Status:** Shipped (v1.3.0, 2026-11-19) — Session 3 of the UI Overhaul plan, ADR-018 (with FR-074). Custom Monaco palettes stayed out of scope and are FR-081.
**Priority:** P2
**Impact:** Medium — every theme surface (CSS, Toolbar dropdown, Monaco, native View menu, `/api/status`, localStorage) changes shape
**Model weight:** Opus

**Problem:** Six fixed themes, each a 63-variable CSS block, chosen from a toolbar dropdown; a syntax theme chosen separately in the XML pane; the native menu mirrors both lists and a test asserts they stay equal. A writer cannot change one colour, and adding a palette (P3-46 was rolled back on visual grounds) means a CSS block and five code sites.
**Signal:** The brief's seventh item.
**Smallest slice:** `AppearanceProfile = { id, name, base, overrides, syntaxTheme, builtIn }` in `lib/appearance.ts`; the six themes become read-only built-ins; a variable registry (`constants/appearance-vars.ts`, 63 names with label + group) with a drift test against `index.css`; overrides applied as inline custom properties over `data-theme={base}`; an Appearance modal (profile list; name, base, syntax theme, grouped colour pickers, live preview; Duplicate / Rename / Delete / Reset / Export / Import JSON); migration of the stored theme + syntax-theme names (keeping `geotab → navy`); the Toolbar theme dropdown and XML-pane syntax dropdown removed; the native Theme submenus replaced by `View ▸ Appearance…` (bridge: `setAppearanceProfile(id)` / `getAppearance()`); `/api/status` keeps `theme` (the base) and adds `appearanceProfile`.
**Serves:** Personalisation; makes P3-46 (an Altitude palette) a JSON file rather than a code change.
**Not in scope:** custom Monaco palettes (pick from the 7; file an FR if wanted).

### Acceptance criteria

Plan invariants A1–A6: registry ↔ CSS drift test and no override leak; every legacy stored value lands on the right built-in, legacy keys removed, migration idempotent; one override renders over its base and deleting the active profile falls back; export/import round-trips and refuses unknown variable names; wiring test green with no theme submenu; Monaco follows the profile.

---

## FR-074: Settings store and Settings modal

**Requested:** 2026-11-16
**Source:** Kiryl — UI overhaul brief ("Settings will be moved to the bottom")
**Status:** Shipped (v1.3.0, 2026-11-19) — Session 3 of the UI Overhaul plan, ADR-018 (the store, decisions 7–8; the modal, decision 9). The credentials form's behaviour is tested in `tests/workbench/settings-modal.test.tsx`; `HerettoStatusModal` is retired.
**Priority:** P2
**Impact:** Medium — one persisted object replaces seven localStorage keys; the Heretto credentials form moves out of the status modal
**Model weight:** Opus (same session as FR-073)

**Problem:** Preferences are scattered localStorage keys (`ditaWordWrap`, `ditaSplitWidth`, two theme keys, `dita-architect-last-seen-version`, plus FR-070's layout keys), each read and written where it is used, with no migration story; Heretto credentials are edited inside the "Status" modal.
**Signal:** The brief's sixth item, and FR-073 needing a place to live.
**Smallest slice:** `lib/settings.ts`: one versioned object (`{ version, workbench, appearance, editor: { wordWrap, openXmlTrayOnLoad: false, showSyncHint }, lastSeenVersion }`) with one migration function and a test per legacy key; a Settings modal from the gear with General (editor toggles, including **Open the XML tray when a topic opens**, off by default), Appearance (opens FR-073's modal), Heretto (the credentials form, still writing `~/heretto.json`), Keyboard Shortcuts, About.
**Serves:** Discoverability; the opt-out for FR-070's closed-by-default tray.

### Acceptance criteria

Every legacy key migrates once and is removed; a missing or corrupt store yields defaults with no exception; the credentials form behaves exactly as `HerettoStatusModal`'s does today (its tests re-targeted, not deleted); the connection popover links to it.

---

## FR-075: Metadata panels — Topic, Heretto (slice 1), Prolog (slice 2), Conditions, Links on the right rail

**Requested:** 2026-11-16
**Source:** Kiryl — UI overhaul brief ("another tray on the right… DITA concept metadata that can be edited"); decision 2026-11-16: the editable set is what `headless-heretto` can edit
**Status:** **Shipped (v1.4.1, 2026-12-04)**: the Heretto panel and Links panel in v1.4.0 (ADR-019), the Topic, Prolog and Conditions panels in v1.4.1 (ADR-019 amendment), all on one form model. **Cut to FR-083:** Conditions on the element at the caret (the root only ships). Session 4 of the UI Overhaul plan, split 2026-11-20 into **4a (v1.4.0: form model, Heretto, Links)** and **4b (v1.4.1: Topic, Prolog, Conditions)**. **Widened 2026-11-17 from Kiryl's fourth brief (Photoshop's panel column):** the single Metadata tray becomes **aspect panels on the right rail**, Photoshop-style (an icon per aspect, any set open at once stacked vertically, collapsible sections holding the fields): **Topic** (id, type, title, shortdesc, `xml:lang`, root attributes), **Heretto** (slice 1 as below), **Prolog** (slice 2 as below), **Conditions** (`audience`/`platform`/`product`/`otherprops`/`props`/`rev` on the root and the element under the caret), **Links** (where used, dependencies; read-only), and an **AI** placeholder filled by FR-078. Every topic type, every tab (a local tab shows Topic, Prolog, Conditions; Heretto and Links after Save As). One form model (`lib/metadata-panels.ts`) renders every panel; document fields write by byte-exact string splice (`lib/document-splice.ts`), Heretto fields through `lib/heretto-metadata.ts`. Decisions and the full block are in the Obsidian plan (fourth brief; Session 4).
**Priority:** P2
**Impact:** High (a new Heretto write path with no server-side history, and three panels that edit the document by splice)
**Model weight:** Opus, in two sessions (reworked 2026-11-20; was Fable, before that Opus): **4a, v1.4.0** the form model, Heretto and Links; **4b, v1.4.1** Topic, Prolog and Conditions by splice. Split along the two write paths so no context has to hold the splice contract and the Heretto rules together

**Problem:** A topic's Heretto metadata (status, Product, custom fields, lock holder, validity) is invisible in the app, and its `<prolog>` is opaque bytes the parser never reads; setting a status means leaving for Heretto's UI or the CLI.
**Signal:** The brief's ninth item.
**Smallest slice (slice 1):** For a Heretto-backed tab, the right tray shows read-only computed fields (content type, title, word count, valid, checksum, last modified by/when, lock holder — the fields `set-meta` refuses) and editable `<meta>` fields (`status` as a select over the tenant's facet values, `Product`, tags, every other field the file has, plus "Add field…" with the tenant's known names and a case-collision warning). Saving metadata is its own Save via `PUT /rest/all-files/{uuid}/metadata` (merging), porting `headless-heretto`'s rules into `lib/heretto-metadata.ts`: refuse while a foreign lock is held (`lock-owner` meta and the lock endpoint), send only changed fields, read back and fail loudly on a value that did not stick or a field you did not name changing, back up the previous metadata before every write, treat a lagging read-back as "may have applied". `herettoFile` gains `metadata`.
**Slice 2 (optional, may be its own release):** a form over `<prolog>` (`author`, `critdates`, `keywords`, `audience`, `prodinfo`, `othermeta`) that edits `xmlContent` by a string splice of the prolog element only, committed as a `code` update; read-only in Suggesting mode.
**Serves:** Status changes without leaving the editor; the second right tray from the brief.
**Not in scope:** workflow semantics on `status` (the API runs none), folder metadata, editing `title`/`content-type` through metadata.

### Acceptance criteria

Plan invariants MD1–MD7: no computed, unchanged, or lock-blocked write ever reaches `fetch`; a read-back mismatch names field, values, and account and the backup exists; a metadata save leaves `xmlContent`, `savedXmlRef`, and dirty flags identical; every Topic, Prolog, or Conditions edit changes only the bytes of the element or attribute named (asserted over the corpus) and an unedited open-and-close changes nothing; no panel component touches `fetch` or `xmlContent` outside the form model; any subset of panels open, resize, restore, and a local tab's panel set grows after Save As; Links rows come from the two endpoints only and a failure shows "could not check". **Probe first** on the sandbox topic with Kiryl's go, restored afterwards.

---

## FR-076: Source Control — outgoing, incoming, and proposed change sets per tab

**Requested:** 2026-11-16
**Source:** Kiryl — UI overhaul brief ("users can see the incoming proposed changes and apply them to the local draft or merge them to Heretto"); decision 2026-11-16: incoming = the author's own Heretto copy changing, or a terminal/AI proposal; "merge to Heretto" = a REST save with a conflict check
**Status:** Open — Session 5 of the UI Overhaul plan, **v1.5.0**, **ADR-020**; **BUG-52 must be decided first** (Changes are computed from dirtiness). **Rewritten 2026-11-17 from Kiryl's third brief (a VS Code Source Control screenshot):** Source Control is a **local version history with Heretto as the remote**: explicit commits with a message (⌘Enter), one history per topic in DA's own store (not git), drafts autosaved and restored on launch, Push / Pull / **Sync Changes N↓ M↑**, a Graph per topic, and the Heretto context bar above the page retired in favour of a status-bar item. The Proposed row names the proposing session and reserves **Accept as suggestions** for FR-078/FR-058 slice 2; the store is also FR-078's ledger. Decisions and the full block are in the Obsidian plan (third brief table; Session 5).
**Priority:** P2
**Impact:** High — gives Save, Refresh, and the API review flow one model and one home
**Model weight:** Opus, in three releases (reworked 2026-11-20; was Fable for the Heretto write path, the ADR-008 review flow, dirty semantics and the review carrier in one context): **5a, v1.5.0** the store, drafts, the change-set table and Commit; **5b, v1.5.1** Push, Pull, Sync, the conflict rule and the Heretto bar's retirement; **5c, v1.5.2** Proposed moved into Source Control. Adversarial review mandatory for each

**Problem:** Three kinds of difference exist today with three unrelated surfaces: the dirty dot (local vs saved), the red "Updated in Heretto" dot from the remote poll (no way to see or merge it; a dirty tab shows "Changes in both locations" and nothing more), and the API's `pendingReview` (a `ReviewBar` inside the XML pane, invisible once FR-070 closes that tray).
**Signal:** The brief's fifth item; ADR-008's "two known rough edges".
**Smallest slice:** `lib/history-store.ts` (per topic: `commits.jsonl` with message, author, SHA-256 before/after, `pushed` checksum; `snapshots/`; `drafts/` autosaved and restored on launch) and `lib/change-sets.ts`, pure over `Tab` + the store + the polled remote copy: **Changes** (draft vs last commit: Commit, Discard, diff), **Outgoing ↑** (unpushed commits: Push = today's `handleHerettoSave` on the last commit's bytes, with verify), **Incoming ↓** (Heretto's copy vs the pushed base, plus newer editor revisions from `GET …/history` when it answers: Pull, recorded as a pull commit), **Proposed** (`pendingReview`: Apply, Reject, diff — the review's new home; the XML tray stops auto-opening). **Sync Changes N↓ M↑** per topic (Pull then Push; Commit & Sync when the draft is dirty). **Graph** per topic: commits newest first, `pushed` markers, Heretto editor revisions as remote-only nodes with Compare. **Conflict** (Outgoing or Changes + Incoming): Push, Pull, Sync disabled; three diffs; Keep mine (typed confirmation naming who last saved in Heretto, from FR-075's metadata), Take theirs (snapshots kept), Resolve in XML. **No automatic three-way merge** in v1 (FR-077). The Heretto bar above the page is retired: path and state become a status-bar item, its actions move to the view and the File menu (proposed: ⌘S = Commit, ⇧⌘S = Push). `PUT /api/tabs/:id/content` is unchanged (ADR-008); `POST …/save` records an implicit commit then pushes; a terminal that writes to Heretto directly shows up as Incoming on the next poll. `API.md` explains where each write appears.
**Serves:** The AI-review loop (moat 1) and safe collaboration with Heretto's own editor.

### Acceptance criteria

Plan invariants SC1–SC9: the change-set table is pure and exhaustive over (draft differs, unpushed commits, remote differs, pendingReview) with correct ↑/↓ counts; a commit's snapshot equals the bytes committed and a corrupt store line never throws; drafts restore byte-exact after a relaunch and are removed on close; Push behaves as today on the last commit's bytes, never pushes uncommitted changes, and never reaches `fetch` in a conflict; Pull is byte-exact, records a pull commit, and a suggestion-bearing copy opens in Suggesting mode; Keep mine / Take theirs / Resolve in XML do exactly what they say; a `PUT` lands as Proposed with the session name and Apply/Reject re-assert the ADR-008/FR-057 tests; every command the retired bar offered is reachable in both run modes and the bar is gone under `dita:` and `http:`; serializer and contract untouched. Re-check ADR-008's deferred "editor read-only while a review is pending".

---

## FR-077: Block-level three-way merge for Source Control conflicts

**Requested:** 2026-11-16
**Source:** Filed from FR-076's honest exclusion; `headless-heretto`'s `heretto_merge.py` is the reference (block-level, content-matched; about 33,000 random cases exact, with a mandatory human review of close-together edits, accepted by Kelly Hains 2026-11-12)
**Status:** Open — **parked behind FR-076**; unblock when a real conflict is hit more than occasionally
**Priority:** P3
**Impact:** Medium — turns FR-076's conflict choice into a proposed merge the writer reviews
**Model weight:** Opus, in two slices (reworked 2026-11-20; was Fable: a TypeScript port of a merge algorithm whose correctness was established statistically, plus its review protocol as UI). **Slice 1** ports `heretto_merge.py` (649 lines) to `lib/three-way-merge.ts` with no UI, and ports `test_auto_merge.py`'s random-case harness with it; a parity test runs the Python and the TypeScript on the same generated cases and requires identical results, refusals included, so the tests carry the statistical claim rather than one context. **Slice 2** adds Merge to the conflict UI, the close-together flags, and the review as a Proposed change set

**Problem:** FR-076 v1 resolves a conflict by choice (mine / theirs / by hand). When the writer's and Heretto's edits are in different blocks, a block-level merge can combine them, which headless-heretto proves on real topics.
**Signal:** FR-076's exclusion; headless-heretto's merge report format (`CLOSE-TOGETHER EDITS` review) shows what the UI must present.
**Smallest slice:** Port the block alignment and merge (not the CLI protocol) to `lib/three-way-merge.ts`; in a conflict offer **Merge** that produces a proposed document and a change list flagging adjacent edits; the writer reviews it as a Proposed change set (FR-076's existing surface) before Save. Never writes without review; the limitations headless-heretto lists (content-matched blocks, no entity expansion, single-topic files only) are refusals, not approximations.
**Serves:** Collaboration with writers using Heretto's editor at the same time.

### Acceptance criteria

Port the headless-heretto test corpus's shape (random non-overlapping block edits → exact result; overlapping → refusal); a close-together merge is flagged in the UI; a refused merge leaves FR-076's three choices available unchanged.

---

## FR-078: Session editors — a terminal as an attributed member, suggestions in the visual editor

**Requested:** 2026-11-17
**Source:** Kiryl — second UI-overhaul brief: a terminal session (Claude Code, GIA) as a connectable, disconnectable **member** of the editor with a floating avatar like the Heretto one, whose proposed edits appear in the Lexical editor as suggestions instead of only in the XML diff; `cli-chrome` named as the reference for the connection model. Decisions 2026-11-17 (eight questions answered; the table is in the Obsidian plan's "Second brief"): author = the Heretto login email; AI content marked with `otherprops="ai-authored"`; anchored suggestions first; atomic runs accepted in v1; placed after Source Control, before Electron; session id = label only; marker removed manually only; Suggesting mode while unresolved; `AI_assisted` metadata written by DA.
**Status:** Open — Session 6 of the UI Overhaul plan, **v1.6.0**, **ADR-022**; carries FR-058 slice 1
**Priority:** P2
**Impact:** High — the AI-review loop moves from the XML diff into the visual editor with per-change accept/reject and durable attribution; DA gains the audit trail Heretto's History does not keep for any REST write
**Model weight:** Opus, in two releases (reworked 2026-11-20; was Fable for the round-trip contract, the tracked-changes machinery and a new API surface in one context): **6a, v1.6.0** sessions, labels, the ledger, the Timeline and `AI_assisted`; **6b, v1.6.1** anchored suggestions, the own-ness guard and Mark as reviewed, shipped together. Adversarial review mandatory for each

**Problem:** An AI or CLI can only propose a whole document or a block as an XML diff (ADR-008), reviewed in Monaco, all or nothing; nothing in the app says who proposed it, and once FR-070 closes the XML tray the review is a badge away from invisible. Meanwhile Heretto's own audit layers cannot help: confirmed 2026-11-17 live and against the CCMS API v1 reference guide (rev. I, 2026-11-04), `PUT /rest/all-files/{uuid}/content` takes no parameters, creates no History revision and no Activity entry, and only moves `last-modified` / `__last_modified_by` to the token's account. Every DITA Architect save, human or terminal, is already invisible in Heretto's History tab.
**Signal:** The second brief; ADR-008's "FR-058 is the better end state"; FR-058's FR-051 dependency met since v0.13.0; the sandbox probes of 2026-11-17 (a REST-written `ct-ins` around `<ph otherprops="ai-authored">` is stored valid, rendered inline by Heretto with an "ai-authored" margin flag, and parsed by DA's existing scanner into a stamped insert mark whose Accept keeps the wrapper and whose Reject restores the bytes).
**Smallest slice:** (1) **Session identity**: `POST/GET/DELETE /api/sessions`, in-memory, label only; a Sessions avatar in the rail (slot reserved by FR-070) with a popover and Disconnect; writes carry `X-Dita-Session`, an unknown or missing id is "Unknown session", a disconnected id is refused. (2) **Anchored suggestions** (FR-058 slice 1): `POST /api/tabs/:id/suggest {anchor, find, replace}`; `anchor` = a DITA `id` or `{id, child: "p", nth}`; `find` must occur exactly once; the bridge splices Heretto's own `ct-del` / `ct-ins` PIs (one `CHANGE_ID` for a replace) with `<ph otherprops="ai-authored">` around the inserted text and `sessionAuthor()` as author, upstream of the scanner (ADR-015's one-path rule kept); refuses when `ph` is not a valid child or the result fails validation; commits as an `api` update so decision 6 switches the tab to Suggesting; Viewing tabs refuse. Block proposals stay on the XML Proposed path; `insert-section` adds `otherprops="ai-authored"` to the fragment's top-level elements when a session is attached. (3) **Own-ness guard**: an `ai-authored` run is never "own" for merge or retract. (4) **Mark as reviewed**: removes the token by a string splice; nothing removes it automatically. (5) **Ledger**: one JSON line per save/suggest/accept/reject/apply/pull per topic, surfaced in Source Control as a Timeline merged with Heretto's `GET …/history` revisions (undocumented; degrade to "unavailable") and `?revision=` compare. (6) **`AI_assisted`** metadata = whether the saved document contains an `ai-authored` token, written through FR-075's metadata path on every Heretto save; its failure never fails the content save. (7) `API.md` "Sessions", "Suggest", and "Where a write shows up".
**Serves:** The AI-review loop (moat 1): visible, attributable, per-change; honest audit where Heretto has none.
**Not in scope (honest exclusions, into ADR-022):** attributing deletions beyond the PI author; block inserts as marks (FR-051 remainder); editing inside an AI-authored run (atomic `<ph>`; follow-up FR for a spliceable `<ph>`); Heretto's Review panel carding REST suggestions (Heretto behaviour); Heretto's History showing DA saves (ask the CSM about the September 2026 commit API); the whole-document diff → marks (FR-058 slice 2).

### Acceptance criteria

Plan invariants SE1–SE8: sessions register, list, and disconnect with the stated refusals and labels while every existing route's tests pass unchanged; a suggest changes only the bytes it names and refuses a non-unique `find` with the count; the written document parses to exactly the marks returned, round-trips byte-identically, Accept keeps `<ph otherprops="ai-authored">`, Reject restores the pre-call bytes; typing at an AI run's edge never merges into it; Editing → Suggesting, Suggesting keeps live marks, Viewing refuses; Save verifies through `stripHerettoClassAttrs` when Heretto adds `class` and sets `AI_assisted` from the document; every event is one ledger row and a failing history endpoint shows "unavailable"; serializer, corpus, R1, fuzz unchanged. Smoke: one real suggest against the sandbox topic viewed in Heretto's editor through `cli-chrome`, restored afterwards.

---

## FR-079: Map editing — open a ditamap as a document and edit its topicref tree

**Requested:** 2026-11-17
**Source:** Kiryl — "will maps be supported? Is that in the roadmap or not?" during the UI-overhaul amendment. Until now every map capability was read-only: Connect a Map (FR-035 / ADR-013, v0.11.0) reads the mapref tree for keys and validation; the Map view (FR-071, Session 2) will browse it; P3-43 (map discovery) is parked. Nothing opened or edited a map, and `POST /api/load-content` rejects a ditamap.
**Status:** Open — **candidate for the session after the UI overhaul arc (after v1.7.0)**, not sequenced; needs its own ADR (a second document model next to the topic one)
**Priority:** P2
**Impact:** High for writers who maintain publications (today every topicref, navtitle, or key change means leaving for Heretto's map editor); extends the AI-review loop to structure, not only prose
**Model weight:** Fable (a new document model, a new serializer with byte-exact obligations outside the edited nodes, a new save path, and the API surface for it, in one context)

**Problem:** DITA Architect edits topics. A publication is a map, and the actions a writer takes on it most often (add a topic, reorder, rename a navtitle, define a key, point a topicref at the topic just written) are not possible in the app, so the writer's "finish a topic" workflow always ends in Heretto. A terminal session (FR-078) cannot propose a structural change for the same reason.
**Signal:** Kiryl's question of 2026-11-17; the Map view (FR-071) will put the whole tree on screen with no way to act on it.
**Smallest slice:** A **Map tab** (not Lexical): a tree editor over `<topicref>`/`<mapref>`/`<topichead>` with add, remove, reorder, `navtitle`, `href` chosen through the Explorer's folder picker, `keys`, and `format="ditamap"` for submaps; the serializer rewrites only the edited nodes and keeps every other byte (the ADR-012 source-spelling approach applied to a map, pinned by a map byte-stability corpus from `tests/fixtures/maps/`); Save and Replace through the existing REST path with verify-after-write and the content-model gate extended to map elements; `POST /api/load-content` accepts a map into a Map tab; the Map view's Connect/Reload/Disconnect gains **Edit**, which opens the connected map; an edited map that is the connected map refreshes the key registry on save. Source Control (FR-076) treats a map tab like any tab.
**Serves:** Publication maintenance without leaving the app; the second half of map-aware authoring.
**Not in scope (first slice):** `<reltable>`, `<ditavalref>`, map-level metadata beyond `<title>`, creating a submap, Lexical editing of a map's prose, and suggestions (tracked marks) on map structure, which Heretto's PI grammar does not model for topicrefs.

### Acceptance criteria

The map corpus round-trips byte-identically unedited; an edit changes only the bytes of the nodes it names (asserted over the Altitude Help Center and User Guide maps, scrubbed); a saved map is fetched back byte-identical except Heretto's own `class` additions; the key registry of a connected map reflects a saved key change without reconnecting; a terminal `POST /api/load-content` with a map opens a Map tab instead of 400. Decision for Kiryl at shaping time: whether a map edit goes through a review surface (Proposed change set) before save, as topic proposals do.

---

## FR-080: Map reading view — the map's topics in sequence on one page

**Requested:** 2026-11-19
**Source:** Kiryl, with Heretto's map editor beside the v1.2.0 Map view: in Heretto, opening the Altitude Help Center map stacks its topics in map order on one scrolling page ("Introduction to Altitude", then "Altitude data" directly below it, each its own card with its own status); he asked for "the sequenced topics to appear" the same way when a map loads.
**Status:** Open — filed 2026-11-19; **parked next to FR-079** (Kiryl, 2026-11-19): a candidate for after the UI overhaul arc (after v1.7.0), not sequenced. Needs its own ADR (a second editor surface: several topics on one canvas).
**Priority:** P2
**Impact:** High for reviewing a publication as a reader meets it: today the writer opens topics one tab at a time and loses the sequence
**Model weight:** Opus for the read-only slice; Fable for in-place editing (several Lexical editors sharing one canvas, each with its own sync, dirty state, suggestions and save)

**Problem:** The Map view (FR-071, v1.2.0) shows a map's structure, but reading the topics in order means opening each one in its own tab. Heretto's map editor shows the whole sequence on one page; DITA Architect cannot.
**Signal:** Kiryl, 2026-11-19, comparing the two apps on the same map.
**Smallest slice:** **Read-only.** From the Map view, "Read in sequence" (on the map card, and on any map or topic row for its subtree) opens a **Map reading tab**: every topicref in navigation order rendered by the existing parser as a read-only card (title bar with the file name, Heretto status, and an **Edit** button that opens the topic in its own tab, as today), loaded lazily as the page scrolls (a large map holds thousands of topics), headings indented by map depth, submaps inline. No serializer change, no writes: the cards are views, so the round-trip contract is untouched.
**Serves:** Reviewing and proofreading a publication in order; the reading half of map-aware authoring, ahead of FR-079's structural editing.
**Not in scope (first slice):** editing inside a card (slice 2, Fable: one editor per card, each with the existing per-tab state; a cross-card search and replace is out until then), suggestions on cards, reltables, conref resolution beyond what a single tab already does.

### Acceptance criteria

The reading tab shows the topics in exactly the Map view's navigation order (the same `MapNode` tree, ADR-013 amendment); a card is byte-for-byte the topic Heretto holds (no load path formats it, ADR-012); scrolling a large map (the Help Center) keeps a bounded number of topics fetched and rendered at once; Edit opens the same tab an Explorer open would; nothing in the reading tab can change any topic's bytes.

---

## FR-081: Custom XML syntax colours in an appearance profile

**Requested:** 2026-11-19
**Source:** Session 3 shaping (ADR-018): the plan asked Kiryl whether custom Monaco palettes were in scope for v1.3.0; he took the recommendation, "no — pick from the seven; file an FR".
**Status:** Open — filed 2026-11-19, not sequenced
**Priority:** P3
**Impact:** Low — the seven syntax themes cover the common pairings; a writer who changes the page colours a lot may want the XML split to follow
**Model weight:** Sonnet (one data extension and one editor section, over a model that already exists)

**Problem:** An appearance profile (v1.3.0) can change any of the 63 app colours, but the XML split's colours come only from one of seven fixed syntax themes, and its background follows the profile's base theme, never its overrides. A writer who makes a warm, paper-coloured page still gets the base theme's XML background and the chosen palette's token colours.
**Signal:** None yet from use; filed so the boundary ADR-018 drew is visible.
**Smallest slice:** A profile gains an optional `syntaxOverrides` (the five token colours `tag`, `attribute.name`, `attribute.value`, `comment`, `delimiter`, plus `editor.background`, `editor.lineHighlightBackground`, `editorLineNumber.foreground`, `editor.foreground`) layered over its syntax theme in `lib/monaco-themes.ts`'s `monacoThemeData`; the Appearance drawer gains an "XML split" group; export/import carries the field (format version 2, version-1 files still import); the drift test extends to the Monaco tables.
**Serves:** Personalisation, completing the "one profile = one look" decision.

### Acceptance criteria

A profile with one syntax override renders that colour in the XML split and every other from its syntax theme; switching profiles redefines the Monaco theme (A6 extended); a version-1 export imports unchanged; a version-2 export refuses an unknown token name by name, as A4 does for variables.

---

## FR-082: Edit a built-in appearance profile and save the result as your own

**Requested:** 2026-11-19
**Source:** Kiryl, reviewing the v1.3.0 Appearance drawer: "Users can make changes to the defaulted themes, which are then saved as custom themes. If they make a change and select Done, a modal loads with the option to save the edited theme as a custom one."
**Status:** Shipped (v1.3.1, 2026-11-19). Amends ADR-018 decision 1 ("the only way to make one is Duplicate or Import"): Save as new profile from an edited built-in is the third way.
**Priority:** P2
**Impact:** Medium — removes the extra step (Duplicate, then edit) between seeing a built-in and adjusting it, which is the common case
**Model weight:** Sonnet (one draft state and one modal over the existing model; the pure functions in `lib/appearance.ts` already do the work). Opus only if the draft must survive a relaunch.

**Problem:** In v1.3.0 a built-in profile is read-only: its colour fields are locked, and the writer must select Duplicate before changing anything. A writer who wants "Light, but with a warmer page" has to know that, and ends up with a copy named "Light copy" before deciding whether the change is worth keeping.
**Signal:** Kiryl, 2026-11-19, on first use of the drawer.
**Smallest slice:** On a built-in, the fields are editable. The first edit starts an **unsaved draft**: a custom profile in memory, based on that built-in (its base, syntax theme and overrides), applied live as today, shown in the list as "Light (edited)" with an unsaved marker; the built-in itself never changes (decision 1's reason holds: an app update can still improve it). **Done**, closing the drawer, Escape, or clicking another profile while a draft has changes opens a modal: **Save as new profile** (a name field, default "<built-in> custom", unique-ified as today) · **Discard changes** (back to the built-in) · **Cancel** (stay in the drawer). Saving turns the draft into an ordinary custom profile and makes it active; nothing is written to the store until then. Editing a custom profile keeps saving in place, as today; Duplicate and Import stay.
**Serves:** Personalisation with less ceremony; the drawer behaves the way a writer expects a theme editor to.

### Acceptance criteria

An edit on a built-in changes the app at once and stores nothing; Done with changes opens the modal, Done with none closes; Save as new adds exactly one custom profile with the draft's base, syntax theme and overrides and activates it; Discard restores the built-in exactly (no inline override left on `<html>`, A1's no-leak rule); Cancel keeps the draft and the drawer; switching profiles or closing with a draft asks the same question; a relaunch never shows a half-made draft; the built-in's own values are unchanged throughout (the registry and THEME_VALUES are untouched).

---

## FR-083: Conditions on the element at the caret

**Requested:** 2026-12-03
**Source:** Cut from FR-075 at v1.4.1 (Execution Plan — UI Overhaul, Session 4b), under the cut line the plan decided up front: "if mapping the caret needs a change to how `originMap` is built (not just a read of it), 4b ships Conditions for the root element only and files the caret half as its own row."
**Status:** Open — not sequenced. Session 6 (FR-078) will want it for Mark as reviewed on an AI-authored run's element.
**Priority:** P2
**Impact:** Medium — conditional text on a paragraph, list or note is the common case; the root is the rarer one
**Model weight:** Opus (a change to the parser's origin stamping, the serializer's identity contract, and the edit fuzz in one session); Fable-weight work by the old scale, so keep it narrow

**Problem:** The Conditions panel (v1.4.1) edits `audience`, `platform`, `product`, `otherprops`, `props` and `rev` on the topic's root element only. A writer usually wants them on the block they are in. The panel cannot find that block's element in the XML safely: `originMap` records a node's `bodyIndex` and `containerPath` from the **load-time** document, and after a visual edit (a paragraph inserted above, a list split) those positions no longer match `xmlContent`, so a splice by position could change the wrong element's attributes, which is silent corruption.
**Signal:** Found while building v1.4.1; the corpus has 44 `product`, 14 `props`, 12 `otherprops` and 8 `audience` attributes, almost all on body elements.
**Smallest slice:** Give each parsed block a stable identity that survives edits and can be found in the current XML (options to weigh: the element's own `id` where it has one; a per-parse identity re-derived on every Lexical → XML serialization from the patched clone; or the serializer reporting each node's element offset as it writes). Show the caret block's element (a stamped inline shows its own element) in a second Conditions section, editable only when the identity is confirmed in the current XML; anything else shows the root only, as now. The splice, the stale check and the read-only rules are v1.4.1's.
**Serves:** Multi-variant authoring (P3-42's first phase) and Session 6's Mark as reviewed.

### Acceptance criteria

The caret's element is found in the current `xmlContent` after any sequence of visual edits the edit fuzz makes (a fuzz extension that moves the caret and edits attributes); a position that cannot be confirmed edits nothing; an edit changes only that element's attribute bytes (MD4 over the corpus); the root section is unchanged.

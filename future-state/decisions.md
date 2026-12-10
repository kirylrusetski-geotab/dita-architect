# DITA Architect — Architecture Decision Records

A running log of architectural decisions. Stage 3 of [GOVERNANCE.md](../GOVERNANCE.md): an ADR is
written **only** when a change meets the architectural trigger — a new pattern, a new dependency, a
data-model/contract change, or a new run-mode / API surface. Routine bug-sweep work needs no ADR.

An ADR is short and immutable once accepted; if a later decision overrides it, add a new ADR and set
the old one's status to *Superseded by ADR-NNN*.

```
## ADR-NNN — <title>

**Date:** YYYY-MM-DD · **Status:** Accepted | Superseded by ADR-MMM | Proposed

**Context** — the forces and constraints in play.
**Decision** — what was chosen.
**Consequences** — what this makes easy, what it makes hard, what it rules out.
**Alternatives considered** — and why not.
```

The entries below are **back-filled** from decisions already embedded in the app — they record the
load-bearing choices so future changes have something to match against (Gate 7).

---

## ADR-001 — originMap-based serialization

**Date:** 2026-06-18 (back-filled) · **Status:** Accepted

**Context** — Lexical's node model is lossy with respect to DITA: many distinct DITA inline elements
(`ph`, `uicontrol`, `term`, `codeph`) would collapse to the same Lexical node type, and serializing
from node type alone cannot reconstruct the original element.

**Decision** — `parseXmlToLexical` stamps an `originMap` entry recording the DITA element identity
for every node it creates; `serializeLexicalToXml` reconstructs inline DITA elements from
`originMap`, not from Lexical node type.

**Consequences** — Enables byte-stable round-trips (REVIEW-CRITERIA Gates 1 & 6). Every new
node-creating code path must stamp `originMap`, and every serialization path must consult it —
forgetting either is the root of a class of content-loss bugs. Pragmatic extensions (e.g. the
definition-list `originMap`-paragraph approach in v0.8.3) build on this rather than around it.

**Alternatives considered** — Custom Lexical node types per DITA element (rejected at the time:
heavier; partially revisited case-by-case, e.g. `DitaImageNode`, `DitaInfoPreviewNode`).

---

## ADR-002 — Native shell: `dita://` scheme + bare `swiftc` (no SPM)

**Date:** 2026-06-18 (back-filled) · **Status:** Accepted

**Context** — DITA Architect ships as a native macOS app as well as a Vite dev app, serving the same
React frontend, with no terminal required for the native path.

**Decision** — A WKWebView shell loads the built `dist/` via a custom `dita://` URL scheme handler,
with an `NWListener` HTTP server on port 3001 and a JS bridge (`callAsyncJavaScript`). Built with
bare `swiftc` via `macos/build.sh` — no Swift Package Manager.

**Consequences** — Two run modes to keep at parity (REVIEW-CRITERIA Gate 3): every endpoint needs a
Vite middleware route *and* a Swift route + `window.__ditaApi` method. No SPM keeps the build
dependency-light and scriptable. Native-only features (menu bar) live behind the JS bridge.

**Alternatives considered** — Electron (rejected: weight); SPM (rejected: unnecessary for a
single-binary build).

---

## ADR-003 — Multi-agent pipeline as the harness for architectural / cross-file change

**Date:** 2026-06-18 (back-filled) · **Status:** Accepted

**Context** — Some changes span Swift + TypeScript or touch many files and benefit from
plan → implement → review → verify sequencing; others are one-file fixes where that overhead is waste.

**Decision** — A 9-step pipeline on the Claude Agent SDK (`agents/run.ts`) is the harness for
**Multi-agent**-weighted work; Haiku/Sonnet bugs, version bumps, and doc edits are done directly.
The pipeline branches `pipeline/<timestamp>` for isolation and enforces hard gates (Elena review,
Marcus build, Taylor tests).

**Consequences** — Heavy changes get adversarial review and isolation; light changes stay fast. The
pipeline personas *are* the enforcement mechanism for REVIEW-CRITERIA on pipeline work (see the
per-gate "Pipeline owner" notes).

**Alternatives considered** — Always-pipeline (rejected: overhead on trivial fixes); never-pipeline
(rejected: loses isolation/review on risky cross-layer work).

---

## ADR-004 — Edit Mode rebuild: marks-as-data, not diff-and-paint

**Date:** 2026-06-18 (back-filled) · **Status:** Accepted (both tracks implemented; promoted 2026-07-17 with v0.9.0)

**Context** — Edit Mode reconstructs tracked changes by diffing a frozen plain-text snapshot against
the live tree on every keystroke (diff-and-paint). This is the single root cause behind every
reported Edit Mode failure (blind to inline/attribute edits, node-key churn, the 50ms API-insert
race, accept-doesn't-persist). Prior fixes (FR-042/043, P1-16/17/18) were band-aids on this
foundation. Full analysis: `../bugreports/BUG-edit-mode-architecture.md` (bug report file deleted at v0.9.0 per the version-bump checklist; the analysis is summarised in ADR-004).

**Decision** — Rebuild as **marks-as-data** (the SuperDoc pattern): tracked changes are stored as
data on the model, not derived by diffing text. Two tracks: **FR-045** (Monaco-diff review for API
insertions — do first) then **FR-046** (marks-as-data tracked changes in Lexical).

**Consequences** — Not patchable incrementally; needs its own session(s). Until done, no further
band-aids on the diff-and-paint path (a Gate 7 / smallest-slice violation to add one). This ADR is
**Proposed** until the rebuild lands; promote to Accepted with the implementing version.

**Progress** — Track 1 (FR-045) implemented 2026-07-17 (v0.8.8): API insertions are now a
deterministic XML-level transform (`lib/xml-insert.ts`) reviewed in a Monaco diff with
whole-change Accept/Reject; the executor slot, the 50 ms race, and `SectionInsertPlugin` are
retired. Track 2 (FR-046) implemented 2026-07-17 (v0.9.0): human tracked changes are
marks-as-data on a `TrackedTextNode` (TextNode subclass carrying `{changeId, kind, author,
date}`); `documentMode: 'viewing'|'suggesting'|'editing'` replaces the editMode boolean
(also resolving P2-44); suggesting-mode gestures are recorded at interception time
(commands at CRITICAL priority + a capture-phase beforeinput closing Lexical's typing fast
path) — never derived by diffing; per-change and all accept/reject are atomic mutations
located by changeId scan; `EditModePlugin`, `TrackedChangesPlugin`, and
`TrackedDeletionNode` are deleted (BUG-13 absorbed). Marks are session-only in v1 — the
DITA round-trip carrier (ezd-review PIs) is a follow-up FR.

**Alternatives considered** — Continued incremental patching (rejected: the unreliability persists
regardless; see the bug report).

---

## ADR-005 — Beads skipped; markdown files are the tracker; SemVer (no four-part versions)

**Date:** 2026-06-18 (back-filled) · **Status:** Accepted

**Context** — The agentic approach offers `beads` for issue tracking; the project also accumulated a
four-part versioning style (`0.9.6.1`).

**Decision** — Skip beads — [`BACKLOG.md`](./BACKLOG.md) (Bugs + Features, two-lane scheduling) and
[`feature-requests.md`](./feature-requests.md) are the tracker. Use strict `MAJOR.MINOR.PATCH`
SemVer; the four-part style is retired (every hotfix is the next patch number).

**Consequences** — Zero tracker tooling; everything in git-tracked markdown. The old→new version
mapping table in CLAUDE.md is preserved for historical reference only.

**Alternatives considered** — Adopting beads (rejected: overhead exceeds value at single-maintainer
scale).

---

## ADR-006 — One body walk: patchBodyChildren subsumes the top-level serializer walk

**Date:** 2026-07-17 · **Status:** Accepted (implemented with BUG-04 Session 4A)

**Context** — `serializeLexicalToXml` had two parallel walk implementations doing the same job with
different capabilities: the inline top-level body walk knew about dl-runs and sections but had no
look-ahead; `patchBodyChildren` (used for sections and `<dd>` content) had look-ahead but no dl or
section awareness. Every capability gap was a live content-loss bug: a `<dl>` inside a `<section>`
was destroyed to bare `<p>`s (S4), a deleted paragraph at body level shifted identity onto the wrong
`id` (M9), and the mismatch paths deleted DOM elements whose Lexical counterparts cannot be
recreated — `<note conkeyref>` parsed to a `DitaPhRefNode` was simply removed from the output (S1).
The 2026-07-17 review identified this divergence (D1) as the root cause of BUG-04 and "the likely
site of the next three bugs."

**Decision** — There is exactly **one** walk: `patchBodyChildren`. It groups its Lexical nodes via
`groupBodyNodesForSections` (dl-runs, section groups, singles), handles the Heretto `<p><dl>`
wrapper, keeps look-ahead for deletions, and enforces a **non-recreatable node contract**: when
`createElementFromLexical` returns `null` for a Lexical node, the corresponding DOM element is
preserved in place, never removed (`note`↔`ditaphref` is an explicit preserve-as-is pairing). The
top-level serializer delegates its body patching to this walk. Callers that must not re-group
dl-flattened nodes (the `<dd>` walk inside `patchDlElement`, whose nodes all carry `dlEntryIndex`)
pass `{ groupDl: false }`. Additionally, `patchElementContent` detects "untouched" for elements
with block children using whitespace-collapsed text equality plus a **recursive** xref count —
because the parser's flatten-with-trim is whitespace-lossy by design, exact equality was a false
mismatch trigger that destroyed unedited notes (S3, including the real-topic `<dd>` variant).

**Consequences** — Byte-stability for unedited round-trips is enforceable (the FR-047 corpus is the
gate); dl/section/look-ahead behavior is identical at body level, in sections, and in `<dd>`.
Whitespace-only edits inside block-children notes are treated as no-ops (accepted trade). Any new
grouping concept (e.g. a future block type) is added in ONE place. The formatting-blindness of the
text-diff patch (S2) is *not* addressed here — that is 4B/FR-046 scope.

**Alternatives considered** — Patching S1/S3/S4 individually inside the existing two walks
(rejected: exactly the point-fix pattern that produced this bug class); rebuilding serialization
from scratch without the patch-against-master design (rejected: destroys the Heretto-attribute
preservation that patching exists to provide).

---

## ADR-007 — The tab API is native-only; the dev-server (port 3000) tab API is deleted

**Date:** 2026-07-17 · **Status:** Accepted (BUG-05; code implemented 2026-07-17, ships with next release)

**Context** — The read/write tab API (`GET /api/status` tab fields, `GET /api/tabs`,
`GET /api/tabs/:id/content`, `PUT /api/tabs/:id/content`, `POST /api/tabs/:id/save`) was implemented
twice: once natively (port 3001, via `HttpServer.swift` → `JSBridge` → `callAsyncJavaScript`, which
reaches the live browser realm directly) and once for the Vite dev server (port 3000, via
`lib/editor-state-bridge.ts` shared module state). The 2026-07-17 codebase review (BUG-05) found the
port-3000 path **structurally non-functional and dead since inception**:

- The browser realm (`dita-architect.tsx`) and the Vite Node process (`vite.config.ts`) each get
  their **own** module instance of `editor-state-bridge.ts`. The browser mutates its copy via
  `updateTabsState`/`updateEditorStatus`; the Node process serves `/api/*` from its copy. **No
  transport crosses the realm boundary**, so `/api/status` always reports `tabCount: 0` and every
  `/api/tabs/:id/*` 404s regardless of editor state.
- Write routes are additionally shadowed to 405: the `read-only-api` plugin registers
  `server.middlewares.use('/api/tabs', …)`, which matches all subpaths and never calls `next()` for
  non-GET methods, and it is registered before the `write-api` plugin.
- The API test suites pass only because **vitest runs both realms in one process**, so the shared
  module variable *is* shared there — Gate 3 (run-mode parity) and Gate 5 (test coverage) were both
  fooled into green.

Only the external-load queue (`POST /api/load-content` + `GET /api/pending-loads`) genuinely works
on port 3000, because it uses a Node-side `pendingLoads` array polled over HTTP by the browser
(`useExternalLoad`) — real transport, not shared module state.

**Decision** — Declare the tab API **native-only** (port 3001). Delete the dead port-3000 surface:
the `read-only-api` and `write-api` Vite plugins' tab routes, the Node-side `editorState` object and
its `setEditorStateReference` wiring, and `lib/editor-state-bridge.ts` itself; remove the now-dead
bridge calls from `dita-architect.tsx`. Keep `/api/load-content` + `/api/pending-loads` on port 3000
(the one dev-server API with real transport). Delete the test suites that asserted the dead behavior
(`read-only-api*.test.ts`, `write-api-endpoints.test.ts`, `api-sync-integration.test.ts`,
`elena-typescript-regression.test.ts`) rather than leave false Gate 5 confidence. Sweep API.md and
CLAUDE.md to state the tab API requires the native app on port 3001.

**Consequences** — One implementation of the tab API instead of two, aligned to the established
native-bridge transport (ADR-002). Removes a class of misleading green tests. The dev server keeps
exactly the endpoints that work (external load). If browser-based automation ever becomes a goal
(e.g. a web deployment with no Swift shell), a real browser→server channel — WebSocket/SSE — is a
new decision (its own ADR), not a resurrection of the shared-variable pattern. Run-mode parity
(Gate 3) is now honestly asymmetric by design: the tab API is a native-only capability, documented
as such, not a parity gap.

**Alternatives considered** — **(B)** Build a real browser→middleware state channel (WebSocket/SSE
or reverse-poll) so the full tab API works on port 3000 (rejected: adds a whole transport subsystem
to serve a use case — driving live editor tabs from the dev server — that has had zero consumers
since the feature shipped; the skills target port 3001; YAGNI). Leaving the dead code in place with
a doc note (rejected: the false-green tests actively mislead future Gate 3/5 checks).

---

## ADR-008 — `PUT /api/tabs/:id/content` proposes; it does not apply

**Date:** 2026-08-04 · **Status:** Accepted (implemented by FR-057, v0.9.3, 2026-08-04; promoted 2026-10-19)

**Context** — `PUT /api/tabs/:id/content` has always been write-through: it validates the incoming
XML and replaces `tab.xmlContent` immediately. That was adequate when the API's job was "put this
document in the editor." It is not adequate for the workflow the tool is now used for — an AI drafts
or revises a topic and a writer reviews the result before it reaches Heretto.

Three sessions against a live topic (TECHWR-6335, `Coaching_Effectiveness_tab.dita`; see
`Session Log — FR-057 Real-Scenario Context (2026-08-04)` in the Obsidian folder) established the
gap in stages:

- **Attempt 1** — loading the finished draft directly meant it arrived as the committed base
  document. Nothing to review. Suggesting mode has to be active *before* the content arrives.
- **Attempt 2** — with suggesting mode active, the PUT silently vanished: `SyncManager`'s
  `suspendSync` buffered it and nothing ever flushed the buffer. Filed as FR-056, fixed in v0.9.2.
- **Attempt 3** — the content now renders, but as plain committed text. `trackedChangeCount` is 0
  and the ChangeListPanel is empty. The writer can see the AI's output but not what it *changed*.

Meanwhile the review surface already exists and is proven: ADR-004 track 1 (FR-045, v0.8.8) built
`Tab.pendingReview` + `ReviewBar` + a read-only Monaco diff with Accept/Reject, and wired it to
`POST /api/tabs/:id/insert-section`. Two API routes that both deliver AI-authored content behave
inconsistently — one stages a review, the other overwrites the document.

A related asymmetry: `insertSection` refuses outright when `documentMode === 'suggesting'`, on the
reasoning that writing `xmlContent` would clobber live tracked marks. That guard is correct for a
write-through route and unnecessary for a staging one.

**Decision** — Make `PUT /api/tabs/:id/content` **stage a proposal rather than apply a change**. It
populates `tab.pendingReview = { proposedXml, baseXml, sourceLabel: 'AI draft' }` and leaves
`tab.xmlContent` untouched; the existing FR-045 surface renders the diff and the writer commits via
Accept. Specifically:

- **Always stage** when the incoming XML differs from `tab.xmlContent` — no heuristic exemptions,
  in any `documentMode`. A PUT identical to current content is a no-op (`status: 'no-change'`).
- **Remove** the `insertSection` suggesting-mode guard. Both API routes now stage rather than write,
  so the reason for it is gone. The "one pending review at a time" conflict check stays on both.
- **`POST /api/tabs/:id/save` refuses while a review is pending.** Since PUT no longer writes,
  save-after-PUT would otherwise push the pre-PUT document to Heretto silently.
- **Warn on Accept when marks are discarded.** `handleReviewAccept` commits with
  `lastUpdatedBy: 'api'`, which under the FR-056 bypass re-parses immediately and destroys live
  `TrackedTextNode` marks. Removing the `insertSection` guard makes that state reachable, so the
  discarded-count toast moves from `updateTabContent` into the accept path.
- **The FR-056 `suspendSync` bypass stays.** It is what makes Accept render in suggesting mode.

**Consequences** — One review model for every route that delivers AI-authored content: propose,
diff, accept. The writer always gets a chance to see what arrived before it becomes the document,
which is the behaviour the session log asks for.

The cost is a breaking contract change. Any caller that PUTs and then saves now persists stale
content unless the writer accepts first; the `saveTab` guard converts that from silent corruption
into a 400, and `API.md` (including the worked example and the "after writing via PUT, call save"
note at `:222`) must be corrected. No installed skill calls PUT today — the blast radius is ad-hoc
API use — but the contract is documented and must be re-documented, not just changed.

It also makes automated end-to-end writes deliberately impossible: a fully unattended
"draft → PUT → save to Heretto" pipeline can no longer complete without a human. That is the intent,
not a side effect. If an unattended path is ever needed it should be an explicit opt-out
(`?apply=1`) recorded as its own ADR, not a quiet return to write-through.

Two known rough edges accepted for this slice: while a review is pending the visual editor stays
live, so in **editing** mode a single keystroke drifts `xmlContent` and the accept-time drift guard
discards the proposal ("Re-send the request"); making the editor read-only while
`pendingReview` is set is the honest fix and is deferred. And the diff is **XML-level with
all-or-nothing Accept/Reject** — this decision does not deliver green insertions in the visual
editor or per-change review in the ChangeListPanel. That requires synthesising `TrackedTextNode`
marks from the diff (FR-058, dependent on FR-051's carrier) and is a separate decision.

**Alternatives considered** — **(B)** Keep PUT write-through and add opt-in review via `?review=1`
or a new `POST /api/tabs/:id/propose` (rejected: preserves the existing contract and needs no
`saveTab` guard, but makes the safe path the one you have to remember. The session log is explicit
that the writer should *always* get a review surface when AI content arrives; an opt-in flag means
the destructive default survives, and the route that skips review is the one an automated caller
reaches for first). **(C)** Stage a review only when the tab has content, applying immediately to a
blank tab (rejected — and it was the original FR-057 plan: the real workflow's base *is* a blank
skeleton, so the exemption removed the review surface from the primary use case. The proposed
`isBlankDocument` regex also matched every document, which would have made FR-057 a no-op; the
corrected regex would have been worse, correctly exempting exactly the scenario the feature exists
to serve. Heuristics about "is this document meaningful" earn their complexity nowhere here).
**(D)** Go straight to tracked marks (FR-058) and skip the diff surface (rejected for sequencing,
not merit: it is the better end state, but it depends on FR-051 and is Fable-weight, while this
reuses a surface that already ships. FR-058 supersedes the diff surface for whole-doc PUTs if and
when it lands).

---

## ADR-009 — Troubleshooting topics: flatten containers, group by `containerPath`, mark boundaries

**Date:** 2026-10-20 · **Status:** Accepted (implemented for P2-25 slice 1, ships in v0.9.7)

**Context** — DITA 1.3 troubleshooting topics nest body content two levels deeper than the other
three topic types: `<troublebody>` → `<condition>` and one or more `<troubleSolution>` wrappers, each
holding `<cause>` and `<remedy>`; `<remedy>` holds `<steps>`, `<steps-unordered>`, or
`<steps-informal>`. Verified against all 22 "Troubleshooting Topic" resources in the live Heretto
repository (2026-10-20); the backlog's `troubleshootingbody` never existed. The parser's body
selector (`taskbody, conbody, refbody, body`) did not match `troublebody`, so these topics opened
with an empty editor — silent data loss on the first keystroke-and-save.

The serializer (ADR-006) is a single parallel walk over DOM children and body-level Lexical nodes,
grouped where one DOM element maps to many Lexical nodes (`<section>` by its h2, `<dl>` by
`dlEntryIndex`). It has no notion of an element that both *contains* body-level content *and* has no
heading, nor of a wrapper (`<troubleSolution>`) that contains such elements.

Two pre-existing defects surfaced while building the fixtures, both invisible until now because no
fixture had the pattern:

- **BUG-25** — a `<p>` wrapping a block (`<p>text<ul>…</ul></p>`, which Heretto authors freely and
  which appears in most troubleshooting causes) was split on parse into a paragraph plus a list and
  then serialized as `<p>text</p><ul>`: wrapper attributes lost on an *unedited* round-trip. Only the
  `<p><dl>` special case was handled.
- **BUG-26** — Lexical merges adjacent same-type lists (`ListNode.transform()` →
  `mergeNextSiblingListIfSameType`, `@lexical/list` 0.16.0). A remedy's `<steps>` following another
  remedy's `<ol>` was swallowed on parse and re-emitted as an extra `<li>` of the first list.

**Decision**

1. **Flatten, don't nest.** `condition`, `troubleSolution`, `cause`, `remedy`, and `steps-informal`
   are parsed like `<section>`: their children become body-level Lexical nodes, an optional `<title>`
   becomes an h2. No new ElementNode containers in Lexical — the editor's flat body model, the
   ShortdescPlugin class mapping, and every existing plugin keep working unchanged.
2. **`originMap.containerPath`** records the chain of enclosing containers as `tag#ordinal`
   segments (`troubleSolution#1/remedy#0`), ordinal = index among same-tag siblings, merged onto
   each node's existing origin exactly like `dlEntryIndex`. The serializer groups consecutive nodes
   by the next path segment below the current base path and recurses into the matching DOM element
   (`patchContainer` → `patchBodyChildren` with the container's path as the new base). Container
   grouping takes precedence over h2/section and dl grouping, so a titled `<condition>` cannot
   swallow the following `<troubleSolution>`. Unconsumed container elements are **preserved, never
   deleted** — an empty `<cause/>` is legitimate authoring state and must round-trip byte-for-byte
   (consequence: deleting a whole cause in the visual editor does not propagate; use the XML pane).
3. **`DitaContainerBoundaryNode`** — a visual-only `DecoratorNode` emitted at the start of every
   `condition`/`cause`/`remedy` run. It renders the container's label (the author's only cue that a
   flattened structure exists), has `getTextContent() === ''`, is filtered out of every serializer
   walk, and — the structural reason it exists — sits between two lists so Lexical's merge transform
   never sees them as siblings (BUG-26 across containers). The class-level transform cannot be
   unregistered; a non-list sibling is the only reliable guard.
4. **`originMap.pWrapperId`** (BUG-25) — the block-split branch for `<p>` stamps every result with a
   per-parse unique id; the serializer groups the run and `patchPWrapper` partitions the DOM `<p>`
   into inline segments and block elements, patches blocks through the normal walk (wrapper grouping
   off, base path carried through), and rewrites an inline segment only when its whitespace-stripped
   text changed. If the Lexical run no longer matches the DOM shape (author restructured the
   paragraph) the wrapper is rebuilt from Lexical, keeping the `<p>`'s own attributes. `<p><dl>` keeps
   using the dl path (nodes carrying `dlEntryIndex` are excluded).
5. Supporting changes: `troubleshooting` accepted by `validateDitaXml`, the XML-pane root check, the
   tab-type badge, and the import-verification element lists; `steps-unordered` is a bullet list of
   `<step>`s in both directions; new lists created inside a `<remedy>` emit `<steps>`/
   `<steps-unordered>`, never `<ol>`/`<ul>`.

**Consequences** — Troubleshooting topics open, render with labelled Condition/Cause/Remedy
regions, and round-trip byte-stable (two fixtures: the smallest real Heretto topic and a synthetic
rich one with three solutions and all three step-list kinds). Edits land in the right container.
`<p>`-wrapped lists now survive in every topic type. The walk gained two grouping dimensions
(`containerPath`, `pWrapperId`) on top of `dlEntryIndex`; all three are "a run of body-level nodes
maps to one DOM element", and the pattern is now general enough that a fourth would be suspicious.

Known v1 limits (honest exclusions): deleting an entire container in the visual editor is not
propagated (preserved); `<responsibleParty>` and `<choices>` inside a remedy are preserved but not
rendered (unrecognized elements, 1 occurrence each in the repository); only paragraphs get the
container bar class — lists and tables inside a cause rely on the boundary label. (Two adjacent
same-type lists inside one container — BUG-26's general case — was fixed in v0.10.3, using the same
boundary-node device as decision 3's cross-container case, scoped to the one place the corpus showed
it: body level, not yet inside a container, since nothing in the corpus exercises that.)

**Alternatives considered** — **(B)** Custom Lexical ElementNodes for each container (rejected: every
plugin that walks `$getRoot().getChildren()` — ShortdescPlugin, SuggestionPlugin, the stats bar,
insert-section — assumes a flat body; nesting would be a rebuild of the body model for one topic
type). **(C)** Parse `troublebody` children only, treating containers as `DitaOpaqueNode`s
(rejected: that is the "visible but uneditable" failure mode the project left behind at v0.8; the
content *is* the point). **(D)** For BUG-26, subclass `ListNode` via node replacement to drop the
merge transform (rejected: Lexical registers the class transform under the node type, so the
original class's transform still runs for the same type; verified in `LexicalList.dev.mjs:1021`).
**(E)** For BUG-25, keep splitting and teach the serializer to re-wrap on the way out (rejected:
without an id tying the run to its source `<p>` there is no way to know which following blocks were
inside the wrapper versus after it).

**Amendment (2026-10-22, v0.10.2 — BUG-29) · Status: Accepted 2026-10-22 (Kiryl)** — `<entry>` and `<stentry>` are block
wrappers in the BUG-25 sense (decision 4). *Context:* two copies of `parseCellContent` (one per table
kind) model only `p, ul, ol, li, table, section, div` as cell blocks, so a `<note>`, `<dl>`, `<fig>`,
`<codeblock>`, or `<simpletable>` in a cell is flattened into the cell's inline paragraph; a cell `<p>`
gets no origin at all. The serializer pairs DOM `<p>` children with Lexical paragraphs **by position**,
and `CELL_WALK_TAGS` mirrors the parser's gap on purpose (BUG-35). The corpus has 13 such cells in 4 of
52 fixtures (`<image>`+`<p>` ×4, `<note>` ×4, `<p>`+`<dl>` ×3, `<p>`+`<note>` ×1, loose text+`<p>` ×1).
An unedited round trip writes the image into the `<p>` and drops its text; a cell note loses its `id`
and `<p>` on edit; edits to a cell `<dl>` or `<note>` are silently dropped (24 of 24 and 4 of 4 in the
edit fuzz). *Decision:* (1) **One cell parser** shared by both table kinds. Its blocks are
`p, ul, ol, note, dl, fig, codeblock, table, simpletable`, each parsed by the body's own
`traverseXmlElement` (so `<note>` → quote, `<dl>` → `dt`/`dd` paragraphs, `<fig>` → image node), plus the
legacy `li`/`div`, which stay opaque as before. A `<section>` in a cell is invalid DITA (0 in the corpus)
and its flatten has no identity in a cell, so it becomes an opaque node: preserved, not editable.
An inline `<image>` stays inline (a chip), as DITA allows it in an entry. (2) **Every cell paragraph is
stamped:** loose inline content → `{ tag: 'cell-inline' }`, a `<p>` → `{ tag: 'p' }`; an empty cell is one
`cell-inline` paragraph. (3) **One cell patcher** for both table kinds, modelled on `patchPWrapper`: the
DOM children split into inline segments and block runs (consecutive blocks, with the whitespace,
comments, and PIs between them), the Lexical children into `cell-inline` paragraphs and block runs. When
the two patterns match, each block run is walked by `patchBodyChildren` (note ↔ quote, dl grouping,
`<p>` wrappers, lists, codeblocks, and nested tables come for free, and blocks can be added or removed
inside a run) in a detached holder, so a new block lands before the following inline segment instead
of at the end of the cell; each inline segment is reconciled with the `segment` rules (ADR-010); a cell
that is a single inline run keeps today's fallback on a bail. When the patterns differ, the cell content
is rebuilt from Lexical, keeping the `<entry>`'s own attributes. As in the body, `<fig>` and opaque
blocks are preserved by the walk, not rewritten. (4) **Rebuild paths emit the same shape**
(`writeCellContent`, used by `buildRowEl`, `createTableFromLexical`, new simpletable rows, and the
rebuild above): `cell-inline` paragraphs as loose inline content, block runs through the walk on an empty
DOM (so a `<dl>` is re-created as a `<dl>`, not as `<p>`s), and a lone unstamped paragraph inline (today's
rule for new tables). (5) The `dt`/`dd` and note-type classes reach cell content too, so a cell `<dl>`
reads as a definition list. `CELL_WALK_TAGS` and the positional paragraph pairing are retired.
*Invariants* (`tests/sync/table-cells.test.ts`, written first): **T1** each shape above, unedited, is
byte-stable; **T2** an edit inside a cell block (note text, `dd` text, the `<p>` after an image, a
codeblock) changes only that text; **T3** an edit to loose inline text beside a block lands in place;
**T4** ordinary cells (one inline run; `<p>`s only; `<p>`+`<ul>`) are byte-identical edited and unedited;
**T5** `<stentry>` behaves as `<entry>`; **T6** a paragraph or list added to a cell is serialized, in
order, including before trailing loose text; plus BUG-35's S8, the mixed-content suite, the
byte-stability corpus, ADR-010 R1, FR-063, and the edit fuzz with its BUG-29 allowances removed.
*Alternatives:* (B) add the missing tags to `CELL_WALK_TAGS` and keep the positional pairing (rejected:
the pairing *is* the image + `<p>` bug — a chip paragraph is aligned with the `<p>`); (C) a new ADR-012
(rejected: this is decision 4's pattern applied to one more wrapper, and a new number would renumber the
Execution Plan's ADR-012–015).
*Implementation note (2026-10-22, v0.10.2).* (1) **`<dd>` is the same wrapper (BUG-40, found while
building this).** A `<p>` + `<dl>` cell exposed it: `patchDlElement` walked only a `<dd>`'s element
children, so a `<dd>` holding loose text gained a copy of that text as a new `<p>` on every serialize,
edited or not (`<dd>a1</dd>` → `<dd>a1<p>a1</p></dd>`), in any topic since ADR-006. No body-level fixture
had a text-only `<dd>`; the corpus's only 12 are in the BUG-29 cells. The parser also tagged a `<dd>`'s
loose text and a `<p>` in it alike (`dd`), the same ambiguity as cells. So the patcher is generic —
`patchMixedContent` / `writeMixedContent` over a `MixedWrapper` (the parser's block set, the inline-run
tag, and the walk with the wrapper's options) — used for `<entry>`/`<stentry>` (`CELL_BLOCK_TAGS`,
`cell-inline`) and `<dd>` (`DD_BLOCK_TAGS`, `dd`, `groupDl: false` + base path); a `<p>` in a `<dd>` is now
tagged `p`, and the `dd` class follows `dlEntryIndex`. `createDlFromLexical` writes `<dd>` content the
same way. (2) **Block runs, not single blocks, are the unit of alignment**, so adding or removing a block
inside a run is a walk, not a rebuild; the detached holder is what keeps an added block before trailing
loose text. (3) **Rebuild keeps non-recreatable blocks:** a figure, an opaque block, or a
`<note conkeyref>` is written by moving its source element back, matched by content (opaque XML, image
`href`, ref attribute), never by position. (4) **A block that parses to nothing** (an empty `<div>`)
becomes an opaque node, so both sides keep the same shape. *Verified:* `table-cells.test.ts` 99/99 (T1–T6
in both table kinds, plus BUG-40); full suite 69 files, 1689 passed, 4 skipped; edit fuzz on the same
1,405 edits 132 → 73 failures and 6 → 0 bails against the BUG-36 build (0 new, 59 fixed, 3 reduced to the
BUG-37 pattern), with the four BUG-29 allowances removed; the 73 left are BUG-26 (43) and the BUG-37
pattern (30). Byte-stability: the BUG-29 cells in all four fixtures round-trip; what remains is
re-attributed — `installing-the-go-anywhere` to BUG-30 alone, `altitude-notes-warehouse` to **BUG-41**
(`patchTableElement` rewrites `<tgroup cols>` from the first row on every serialize; that source says
`cols="1"` over two columns).

---

## ADR-010 — Inline reconciliation: patch inline content around preserved anchors

**Date:** 2026-10-20 · **Status:** Accepted 2026-10-20; **fully implemented** — slice A in **v0.9.9**,
slice B (the wrap UI) in **v0.10.0**, both 2026-10-21

**Context** — The Session 2 plan assumed the serializer "already consumes `originMap.inlineTag`
generically", so wrapping a selection would only need editor work. That is true only on the
*full-rewrite* paths (`createElementFromLexical`, `replaceElementContent` → `serializeInlineContent`).
The *patch* path — the one every existing element takes — decides whether an element changed from
three signals: normalized text, xref count, and the S2 format-run comparison, which deliberately
bails when any `inlineTag`-stamped sibling is present (`buildLexicalInlineRuns`). A wrap changes none
of the three. Probes run 2026-10-20 (throwaway tests, deleted; outputs recorded in the session):

- `<uicontrol>` wrap (split + token mode + stamp, exactly M1's parse shape) in a `<p>` and a `<cmd>`:
  **dropped** — output byte-identical to input, in all 9 cases tried (8 in a `<p>`, 1 in a `<cmd>`).
- `<xref>` wrap in a plain `<p>`: emitted, via the link-count mismatch → `replaceElementContent`.
- `<xref>` wrap — and the shipping **Insert Link** command, `$toggleLink` — in a `<p>` that also holds
  `<menucascade>` and `<ph keyref="prod" outputclass="x"/>`: emitted, but the full rewrite **deletes
  the `<menucascade>` wrapper and strips `outputclass`** (BUG-32, shipped behaviour today).
- `<xref>` wrap in a `<p>` containing an XML comment: **dropped** — `getNormalizedDomText` counts the
  comment's text, so the texts never match, and `patchInlineNodes` (which skips comments) then finds
  old = new and reports untouched (BUG-33).
- Typed text plus a wrap in the same element: text kept, wrap **dropped**.

The last case matters for the design: `SyncManager.masterXmlRef` is the *load-time* source, and every
visual edit patches a fresh clone of it. The serializer never sees "a wrap" in isolation — it sees the
cumulative difference between the load-time element and the current Lexical node, so "type a word,
then wrap it" must work. Table cells (`patchTableEntry`'s direct-text branch) and `<p>`-wrapper inline
segments (`patchPWrapper`, BUG-25) run their own text comparisons with the same blindness.

**Decision**

1. **One inline reconciler.** New module `sync/inline-reconcile.ts` exporting
   `reconcileInline(domParent, domNodes, lexicalNode, doc, originMap) → 'untouched' | 'patched' | 'bail'`.
   It replaces "decide whether changed, then rewrite everything" with "keep what still matches,
   rewrite only the changed run".
2. **Units.** Both sides become sequences of units with a *signature*:
   - Lexical inline children: plain text (no stamp, no b/i/code); stamped text (`inlineTag` +
     `inlineAttrs`); code-format text → `codeph`; bold/italic text → `b` / `i`; `LinkNode` → `xref`
     (URL + `inlineAttrs` + its own child units); `DitaPhRefNode` chip (ref type + value + text).
     Visual-only nodes are skipped, as everywhere else.
   - DOM children: text nodes (normalized exactly as the parser does — newline-run collapse, edge
     trim — with a normalized→raw offset map so splits land on raw bytes); inline elements; and
     **fixed points** that have no Lexical presence: PIs (Heretto review markers), comments, and the
     block-child boundaries of a `<note>` whose `<p>` children the parser concatenates.
   - An element's *expected units* come from one function, `expectedUnits(el)`, a mirror of
     `parseInlineElement`. This generalizes the mirror S2 already keeps (`buildDomInlineRuns`), which
     is retired in its favour.
3. **Anchors.** A longest-common-subsequence match between DOM elements (by expected units) and
   Lexical units (signature + text). Matched DOM elements are **anchors and are never touched** —
   that is what keeps `<menucascade>`, `<ph … outputclass>`, `<codeph outputclass>`, and every
   attribute the parser does not model byte-exact.
4. **Gaps.** Between anchors, if the Lexical units are plain text equal to the DOM gap's normalized
   text and the gap holds no unmatched element, the gap is untouched. Otherwise take the common prefix
   and suffix over units — text-node characters may be split at any offset; **element runs are
   atomic** (an edit inside `<uicontrol>Save</uicontrol>` replaces that one element, it never splits
   into two) — keep prefix and suffix raw bytes, and replace only the middle with
   `serializeInlineContent` output for the middle Lexical units. Adjacent DOM text nodes are merged
   afterwards, so wrap → unwrap returns the original bytes.
5. **Bail, loudly.** If a fixed point falls strictly inside the middle region, or the mirror disagrees
   with the Lexical text (drift), return `'bail'`: the existing path (`patchInlineNodes` /
   `replaceElementContent`) runs unchanged and a one-shot console warning fires (the
   `warnTrackedTextReachedSerializer` pattern). The legacy path survives **only** as the bail path; an
   anti-entropy BACKLOG row tracks retiring it once the bail cases are covered.
6. **Call sites.** `patchElementContent` runs the reconciler **before** its text-equality fast path
   (that fast path is what hides a wrap) for direct-inline elements — `p`, `cmd`, `li`, `dt`,
   `title`, `shortdesc`, the prereq family, a `<note>` (block boundaries as fixed points), `entry/p` —
   plus `patchTableEntry`'s direct-text branch and `patchPWrapper`'s inline segments.
7. **Editor representation (slice B).** A wrap produces exactly the tree the parser would produce for
   that element, so a later re-parse is a no-op: `uicontrol` = token + bold + stamp; `wintitle` =
   token + italic + stamp; `term`, `filepath`, refless `ph` = token + stamp; `codeph` = code format
   only, no stamp (identical to what the parser produces; the toolbar has no code toggle today, only
   Bold and Italic); `xref` = `LinkNode` + `inlineAttrs`
   `{format, scope}`. Code lives in `lib/inline-wrap.ts` and an `InlineWrapPlugin` mounted inside
   `SyncManager` (it needs `useSyncContext()`, as `InsertElementPlugin` does — the Toolbar renders
   outside the provider); the Toolbar and shortcuts dispatch `WRAP_INLINE_COMMAND` /
   `UNWRAP_INLINE_COMMAND`. **Wrap and unwrap always create new nodes and never delete or mutate an
   existing key's `originMap` entry**: undo restores old node keys, and their stamps must still be
   valid. Refused with a toast: collapsed selection, a selection crossing a block or overlapping an
   existing stamped run, link, or chip, mixed formats, inside a codeblock, and suggesting mode (I6).
8. **Sequencing.** Slice A (the reconciler, serializer-only) ships first as **v0.9.9**: it fixes
   BUG-32 and BUG-33, which exist today independent of the wrap UI. Slice B (the wrap UI) ships as
   **v0.10.0**.

**Invariants** (each a test, written before code)

- **R1** No false rewrites: the byte-stability corpus is unchanged — hand-written fixtures green, the
  sampled corpus' `KNOWN_FAILURES` set identical — and `reconcileInline` returns `'untouched'` for every
  inline-content element of every corpus fixture on an unedited parse (asserted directly, not only
  through the end-to-end round trip).
- **R2** `round-trip.test.ts` and the S2 suites stay green.
- **R3** BUG-32: Insert Link (`$toggleLink`) beside `<menucascade>` and `<ph keyref outputclass>`
  leaves both byte-identical.
- **R4** BUG-33: a link added in a paragraph holding a comment is emitted; the comment is kept in place.
- **R5** Typed text plus a wrap in the same element: both are emitted.
- **R6** A text edit inside `<uicontrol>` keeps one element with its attributes.
- Slice B: the plan's I1–I6, with I1 stated relative to the pre-wrap serialization ("the output equals
  the pre-wrap output with the selected substring replaced by `<tag>…</tag>`"), plus **I7** undo/redo
  of a wrap and an unwrap serializes to the matching state.

**Consequences** — Any inline structure change — wrap, unwrap, link insert/remove, formatting toggle,
and v0.11's Insert Variable (its I4) — serializes surgically, with unchanged neighbours byte-exact.
Intended behaviour change: a bold/italic toggle in a paragraph that also holds a stamped element now
serializes (today S2 bails and the toggle is lost). The mirror must track `parseInlineElement`; R1's
direct assertion over the corpus is the drift guard. Known limit: an edit *inside* a container inline
(the text of a `<uicontrol>` within `<menucascade>`) still flattens the container, as today — filed
as BUG-34. Rules out: wrapping a selection that crosses an existing inline element (content-model
territory, P2-29/P2-37).

**Alternatives considered** — **(B)** Detect any signature change, then rewrite the whole element
(rejected: the probe shows the full rewrite deleting `<menucascade>` and attributes; it would be
viable only after making `serializeInlineContent` lossless, a larger change). **(C)** Record wrap
operations and replay them at serialize (rejected: state outside the tree that must be replayed
against the load-time master on every serialize and survive undo/redo). **(D)** Parse-time identity
stamps (`originMap` remembers the source DOM child index) instead of a mirror (rejected for now:
format-only nodes — codeph, b, i — merge with neighbours and lose their keys, and it widens the
`originMap` contract; the mirror already exists for S2). **(E)** Splice only when the text is
unchanged (the first-cut option, rejected: the load-time master makes mixed text-plus-wrap edits the
common case).

**Implementation note (slice A, 2026-10-21)** — Two refinements over the text above. (1) Decision 2's
"mirror of `parseInlineElement`" became a **shared scanner**: `sync/inline-units.ts` produces atoms,
`parseTextNodes`/`parseInlineElement` build Lexical nodes from them, and the reconciler reads them, so
the expected units cannot drift from the parser by construction; R1's direct assertion still runs as
the guard for Lexical-normalization assumptions (merge of adjacent simple text, removal of empty
simple text) that the scanner reproduces by hand. (2) R1 asserts zero `patched` only for fixtures that
are byte-stable today; the one BUG-29 fixture already hands the reconciler a genuinely different pair
(`patchTableEntry` aligns a DOM `<p>` with the image-chip paragraph), which is the filed parser bug,
not a reconciler fault. The condition is computed, so R1 tightens as BUG-28/29/30/31 are fixed.

**Implementation note (slice B, 2026-10-21)** — Decision 7 as built, with what the build added. (1)
Refusals are a closed set with author-facing copy (`WRAP_REFUSAL_MESSAGES`): `collapsed`, `cross-block`,
`overlap` (any stamped run, link, chip, existing `<codeph>`, or non-plain node in the selection), and
`formatted` — v1 also refuses bold/italic text, because a wrap would silently drop that formatting.
(2) `Insert Link` is the `<xref>` wrap: it dispatches `WRAP_INLINE_COMMAND`, so format/scope land in
`originMap` and the same refusals apply; inside an existing link it retargets via `$toggleLink`
(previous behaviour) and leaves that link's format/scope alone, since changing them would edit an
existing key's entry. When only `scope` is given, `format` is inferred from the href so a scoped xref
always carries one. (3) The shortcut handler sits at `COMMAND_PRIORITY_HIGH` on `KEY_DOWN_COMMAND`:
Lexical's `isUnderline` ignores Shift, and `KEY_DOWN_COMMAND` is dispatched before its built-in key
checks, so claiming ⌘⇧U there is the only way to keep it from also underlining. (4) FR-063 shipped in
the same release as the user-visible guard for a reconciler bail; its check runs even when the XML did
not change, which is the shape a dropped wrap has. Known v1 limit beyond the ADR: `<term>`,
`<filepath>`, and refless `<ph>` render unstyled, so their wraps are invisible in the visual editor
(FR-068).

**Amendment (2026-10-22, v0.10.2 — BUG-34 + BUG-36)** — Decision 4 said element runs are atomic and a
container inline's units are clamped together, which the build implemented by splicing at the
**outermost container**. That was wrong in three ways, all content loss on ordinary edits: replacing one
`<uicontrol>` in a `<menucascade>` removed the whole cascade, including its *other* `<uicontrol>`, which
was an unchanged anchor outside the gap (BUG-34); text inserted inside an `<li><p>` that held an element
was placed after the `<p>` (words reordered); and the `<p>`'s attributes were lost (BUG-36). Corrected:
(1) **splice level** is the deepest node containing the parent of every changed item, so a change inside
one element of a container is spliced inside the container; (2) the clamp uses real DOM ancestry — a
partly covered element is taken whole *unless it contains the whole change*; (3) **never remove an element
that holds a node outside the changed run** (anchors or another gap's content) — bail instead;
(4) **gaps split per unit** when both sides have the same number of units of matching kinds, because
cumulative edits against the load-time master often put two independent changes in one gap;
(5) **insertions** go to the shallower level between two neighbours at different depths, except after
text, where they stay with the text (left-affine), and a pure insertion **slides left** across characters
equal to its last one so typing that continues a word stays in that word's element; (6) links anchor on
their **identity** (href + attributes) and a link whose text changed is reconciled *inside* its `<xref>`,
so its attributes stay byte-identical; a rebuilt link never writes an empty `href`. Verified by a new
opt-in edit fuzz over the corpus (1,405 edits: 0 new failures vs v0.10.1, 30 fixed). Residuals filed:
BUG-37 (`<b>`/`<i>`/`<codeph>` text is still an atomic element piece), BUG-29 (cell `<dl>`/`<note>`).
(7) **BUG-42** (found in the same release's native smoke, present since slice A): a pure insertion in a
gap that holds **no DOM item at all** — a run Lexical cannot merge into a neighbour, such as bold text
typed right after a `<uicontrol>`, between two anchors — had no neighbour to position against and was
appended at the end of the element (`…</menucascade> now.<b> As</b>`). Such a gap now takes the anchors
either side of it as its neighbours, with the same level rules; a gap that holds any item, or a `<note>`
block boundary, is unchanged (the fuzz's 73 failures and 0 bails are line-for-line identical). Pinned by
C9 in `inline-containers.test.ts`.

---

## ADR-011 — Sections are identity-carrying containers, matched by ordinal

**Date:** 2026-10-21 · **Status:** Accepted 2026-10-21 (Kiryl); **implemented in v0.10.1** (BUG-28 + BUG-35)

**Context** — `<section>` is the most common wrapper in real topics and the serializer has no identity
for it. The parser flattens a section's children to body-level nodes; a titled section's `<title>`
becomes an h2, and the serializer re-groups "an h2 plus every node until the next h2" into a section
group, matched to DOM sections **in order**. An untitled section leaves no trace at all. Probed
2026-10-21 (throwaway tests, deleted):

- **Untitled section** (`<section><table>…</table></section>`): the DOM section matches nothing, is
  deleted, and its table is recreated at body level — and the recreated table drops the list in its
  cell (BUG-35: `ul` 1 → 0). Three sampled real topics; `altitude-api-reuse.dita` loses 3 `<ul>`,
  11 `<li>`, and 12 `<p>` (13,088 → 6,777 chars) on an *unedited* round trip, which FR-063 now reports.
- **Titled sections, author deletes the first one** (title + body of `s1`): `s1`'s element is kept
  and `s2`'s content is patched into it; `s2` and its `id` are gone. Order, not identity.
- **Empty conref sections** (`reference/go10-regulatory-statements.dita`: seven
  `<section conref="…Regulatory_Statements.dita#…"/>`): no editor nodes, so the body is skipped and
  they survive only by accident. Adding one paragraph deletes all seven.

ADR-009 solved the same shape for troubleshooting containers (`condition`, `cause`, `remedy`,
`troubleSolution`, `steps-informal`; extended to `prereq`/`context`/`result`/`postreq` by BUG-27):
each produced node carries `originMap.containerPath` (`tag#ordinal` segments) and the serializer
groups by path and patches the preserved element in place. But it matches a group to the next DOM
child **with the same tag**, not the same ordinal, and it never deletes an unconsumed container — so
it shares the deletion problem in milder form (deleting a whole cause in the editor is not written
back, a documented ADR-009 limit).

**Decision**

1. **`<section>` joins the container set.** The parser flattens it like a troubleshooting container:
   every produced node gets a `containerPath` segment `section#N` (N = ordinal among the parent's
   `<section>` children), titled or not; the title stays an h2. `patchContainer` already patches an
   optional leading h2 into `<title>`, and `createContainerFromLexical` already writes one.
2. **Match containers by ordinal, not by tag.** Before the walk, map each direct container child of
   the parent to its `tag#ordinal` segment (computed on the untouched clone, so later removals cannot
   shift ordinals). A container group patches exactly the element its segment names. This applies to
   every container, so it also fixes the troubleshooting look-ahead's same-tag matching.
3. **Delete by provenance.** After the walk, an unconsumed container is **removed** when the parse
   produced editor nodes for it — some `originMap` entry carries its path or a descendant path (the map
   keeps entries for deleted nodes) — because then the author deleted all of its content. It is
   **preserved** when the parse produced nothing for it: empty `<cause/>`, a conref'd
   `<section conref/>`, a section holding only markup the parser ignores. This lifts ADR-009's
   "deleting a whole container does not propagate" limit for every container.
4. **New sections stay new.** An h2 the author types (no `containerPath`) still starts the legacy
   h2 section group, which now **stops at the first node that has a `containerPath`**, so a new
   heading can never swallow an existing section, and is always *created* rather than patched into an
   existing `<section>` element.
5. **Untitled sections get a boundary marker.** The `DitaContainerBoundaryNode` gains a `section`
   kind, emitted only for untitled sections: it is the author's only cue that a wrapper exists, and it
   keeps Lexical from merging a list at the end of one untitled section into a list at the start of
   the next (BUG-26's cross-container case, as for troubleshooting). Titled sections already show
   their h2.
6. **BUG-35 rides along.** Table cell serialization (`buildRowEl`, `createTableFromLexical`,
   `patchTableEntry`'s rewrite and `<p>`-parallel branches) emits non-paragraph cell children through
   `createElementFromLexical` instead of dropping them, so a cell list survives a rebuild and a list
   the author adds to a cell reaches the XML.
7. **Author-created blocks inherit their container.** *(Added at acceptance, found while writing the
   tests: without it, decision 1 would regress titled sections, because a paragraph the author adds
   inside one — Enter at the end of its last paragraph, or the block `+` menu — has no
   `containerPath` and would land outside the section, where the old h2 grouping happened to keep it
   inside. ADR-009 containers already had this gap.)* The parser stamps every top-level node it
   produces with its real `bodyIndex` (≥ 0; until now the field was declared but never set, and nothing
   reads it). In the walk, a top-level node with neither a `containerPath` nor a `bodyIndex ≥ 0` was
   created by the author, and it joins the container of the nearest preceding node that has one —
   unless it is an h2, which starts a new section (decision 4) that the following author-created nodes
   join. Grouping-only: no `originMap` entry is written, so undo needs nothing.

**Invariants** (each a test, written before code)

- **S1** Every corpus fixture that is byte-stable today stays byte-stable, and the inline-reconcile
  R1 and FR-063 corpus suites stay green.
- **S2** The three BUG-28 fixtures leave `KNOWN_FAILURES` or are re-attributed to a remaining bug
  with evidence; FR-063 reports nothing for them.
- **S3** An edit inside an untitled section lands in that section; its wrapper, `id`, and `class`
  are byte-identical.
- **S4** Deleting every node of one section removes exactly that section; other sections keep their
  ids and content (the `s1`/`s2` probe).
- **S5** Adding content anywhere in the go10 topic keeps all seven conref sections byte-identical;
  an empty `<cause/>` is still preserved.
- **S6** A new h2 typed before, between, or after existing sections creates a new `<section>` and
  leaves the existing ones byte-identical.
- **S7** Two adjacent untitled sections, the first ending and the second starting with a `<ul>`,
  round-trip as two lists in two sections.
- **S8** BUG-35: a cell list survives a forced table rebuild; a list added to a cell is serialized.
- **S9** Troubleshooting suites stay green; deleting a whole non-empty `<cause>` now removes it
  (ADR-009's limit lifted — the one intended behaviour change for existing containers).
- **S10** A paragraph the author adds after the last paragraph of a titled section, an untitled
  section, or a `<cause>` is written inside that container; a block added after a body-level
  paragraph stays at body level.

**Consequences** — Section edits become identity-safe in every topic type, and `<section>` stops
being special-cased in the walk: one mechanism (container + ordinal + provenance) covers sections,
troubleshooting containers, and the task-section wrappers. The legacy h2 section group survives only
for author-created headings. Deleting a whole container in the visual editor now propagates
everywhere. Risks: provenance depends on `originMap` keeping entries for deleted nodes (true today:
nothing prunes it; a future pruning change must keep container provenance); `<example>`,
`<sectiondiv>`, and `<bodydiv>` still have no identity (opaque or unparsed today — out of scope, to
be checked against the corpus).

**Alternatives considered** — **(B)** Give only untitled sections an identity and keep h2 grouping
for titled ones (rejected: the `s1`/`s2` probe shows titled sections have the same order-not-identity
flaw). **(C)** Keep "never delete a container" and add sections to it (rejected: deleting a section
in the editor would silently stop working — a regression from today for titled sections). **(D)**
Decide deletion from the DOM ("non-empty in source") instead of `originMap` provenance (rejected: a
section holding only markup the parser ignores is non-empty but produced no nodes, so it would be
deleted the first time anything else is edited). **(E)** Custom Lexical ElementNode for sections
(rejected for the reasons ADR-009 alternative B gives: every plugin assumes a flat body).

**Implementation note (2026-10-21, v0.10.1)** — Refinements the build and its tests forced, each caught
before release. (1) **Provenance ignores boundary markers**: the parser emits one for every
condition/cause/remedy, so an empty `<cause/>` looked like deleted content and was removed.
(2) **The walk steps past a container that produced no content** (empty, conref'd) instead of placing
groups before it; otherwise a paragraph after a nodeless container would be recreated in front of it
and the real one deleted. (3) **A task section is a container only in its block-child form**, decided by
the parser's own `BLOCK_CHILD_TAGS` (now exported) — a direct-text `<result>` treated as a container
was skipped and then duplicated. (4) **`patchDlElement` threads the base path into each `<dd>` walk**:
`<dd>` nodes carry the enclosing container's path, and at base `''` the walk re-wrapped them in a new
container — a latent ADR-009 bug for any `<dl>` in a cause or remedy. (5) **BUG-35's cell walk sees only
the blocks the cell parser models** (`p`, `ul`, `ol`, `table`, `section`); a `<note>` in a cell has no
node (BUG-29) and would otherwise be deleted as unconsumed, and the pre-existing paragraph-parallel path
is kept whenever neither side has a list. (6) Decision 5's boundary marker is emitted only for untitled
sections **with element children**, so empty and conref'd sections stay invisible as before. (7) The
order-based `patchSection` / `patchSectionFromHeading` were removed: every source section is a container
group, and a legacy h2 group is always new. Native smoke: untitled section kept `id`/`outputclass`,
Enter inside a titled section stayed inside, a cell list grew in place, a conref section survived, and
a titled section deleted heading-and-all was removed while its neighbours stayed byte-identical.

---

## ADR-012 — The serializer re-spells unchanged markup from the source

**Date:** 2026-10-27 · **Status:** Accepted 2026-10-27 (Kiryl); **implemented in v0.10.4** (BUG-31). Took the
next free number, as ADR-011 did: the Execution Plan's ADRs for Sessions 4–7 are now ADR-013–016.

**Context** — `serializeLexicalToXml` patches a clone of the load-time DOM and then writes the **whole**
document with one `XMLSerializer.serializeToString` pass. The DOM keeps the document's meaning but not
its spelling, so the serializer imposes its own spelling everywhere, including regions no edit touched.
Probed 2026-10-27 over the 8 sampled real topics that `byte-stability.test.ts` lists for BUG-31 (a
token-level diff of each unedited round trip, throwaway): exactly two kinds of drift, nothing else.

- **Empty elements**: `<keyword class="- topic/keyword "></keyword>` and `<prodname …></prodname>` in
  `<prolog><metadata>` come back as `<x/>` (7 topics, 1–5 places each). The parser never reads the
  prolog; nothing changed there but the bytes.
- **Character references**: `&#160;` in body text comes back as the literal character
  (`reference/platform-terms-and-definitions.dita`, one place, in a paragraph that was not edited).

The same mechanism also re-spells attribute quoting and spacing (`class='x'`, `<p  a="1" >`), CRLF
line ends, and `&gt;` / `>` choice — none in the corpus today, but common in hand-edited XML. Gate 1
("byte-stable for unedited content") is unreachable for any such topic while the final pass is a
whole-document serialize. No information is lost, so this was never Blocking-now; but every save of
an untouched topic shows the author (and Heretto's history) changes they did not make.

The original fix direction (BACKLOG) was to leave untouched regions as literal source substrings, as
FR-045's `lib/xml-insert.ts` string splice does. Tracking "untouched" through the patch functions would
mean every patch path reporting the DOM ranges it changed, with source offsets the DOM does not have
(`DOMParser` records none), and a missed report would duplicate or drop source text.

**Decision** — Keep the patch pipeline and the whole-document serialize exactly as they are, and add one
last pass, `restoreSourceSpelling(output, source)` in a new `sync/source-spelling.ts`, that puts the
source's spelling back wherever the markup is unchanged:

1. **Tokenize** both strings into markup tokens: start/empty tag, end tag, text run, comment, PI, CDATA,
   DOCTYPE. A tokenizer failure on either side (malformed markup the regexes do not model) returns the
   output unchanged.
2. **Canonicalize** each token to what it *means*: a tag is its name plus its attributes in order, with
   decoded, normalized values (order is kept because XMLSerializer keeps it, so a reordered tag is a
   real change to the output and keeps the serializer's spelling); `<x/>` is the two canonical
   tokens of `<x></x>`; a text run is its decoded text with CRLF folded to LF; a comment/PI/CDATA/DOCTYPE
   is its raw text with CRLF folded.
3. **Align** the two canonical streams: common prefix and suffix first (an unedited topic is one linear
   prefix match), Myers' O(ND) diff on the middle, with a cap on D past which the middle keeps the
   output's spelling.
4. **Emit**, walking the output's tokens: a run of output tokens whose canonical tokens align to a
   consecutive run of source canonical tokens covering **whole** source tokens is written as that exact
   source substring; anything else is written as the serializer wrote it. A source `<x/>` that gained
   content therefore cannot be emitted for the output's `<x>` (it covers only half of the source token),
   so new content is never written after a self-closed tag.
5. **End of file**: when the output ends on the source's last markup token, the source's trailing
   whitespace is appended (the DOM keeps no text after the root element). This removes byte-stability's
   one declared normalization.

The safety property is structural: anything emitted from the source is canonically equal to the output
token(s) it replaces, so the pass can change spelling, never content. A test seam
(`setSourceSpellingObserver`, the `setReconcileObserver` pattern) hands tests both strings.

**Invariants** (each a test, written before code)

- **B1** Every corpus fixture round-trips byte-identical unedited, including the 8 BUG-31 fixtures;
  `KNOWN_FAILURES` is empty and the EOF-whitespace normalization is removed from `byte-stability.test.ts`.
- **B2** The pass never changes the document: for every edit-fuzz edit, the output before and after
  the pass parse to the same tree (compared through `XMLSerializer`).
- **B3** After an edit elsewhere, untouched markup keeps its source spelling: a prolog `<keyword></keyword>`,
  an `&#160;` in another paragraph, an `&#160;` in an unedited text run of the edited paragraph, and the
  edited paragraph's own start tag (`<p  class='x' >`).
- **B4** An edited text run is written in the serializer's spelling (its `&#160;` becomes the
  character) — the documented limit, since a changed run has no source token to borrow from.
- **B5** Content added to a source-self-closed element is written as `<x>…</x>`, never `<x/>…`.
- **B6** Malformed or unmodelled input on either side leaves the serializer's output unchanged.

**Consequences** — Gate 1 becomes exact: unedited means byte-identical, with no declared normalization.
Edits show in a diff as only what changed, in Heretto's history too. The patch functions are unchanged,
so this cannot reintroduce any of the walk bugs ADR-006/009/010/011 fixed. Costs: a tokenize + canonicalize
of the output on every serialize (the source side is cached with the parsed DOM in `XmlMetaCache`), and
a diff whose cost grows with how much of the document differs from the load-time master (edits
accumulate against it). Limits: a changed text run, or a tag whose attributes changed, takes the
serializer's spelling; entities other than the five XML ones and numeric references are not decoded, so
a source using them keeps the serializer's spelling for that token (the parser would reject such a
document without its DTD in any case).

**Alternatives considered** — **(A)** Splice source substrings for untouched DOM subtrees (the BACKLOG
direction): needs source offsets per DOM node, which `DOMParser` does not provide, so it means a second,
offset-tracking XML parser kept in sync with the browser's — and every patch path reporting what it
touched. Rejected: far larger, and a missed report corrupts content instead of spelling. **(B)** A custom
XML serializer that remembers source spelling per node: same offset problem. **(C)** Targeted
post-processing (`<x/>` → `<x></x>` when the source did that; re-encode U+00A0 as `&#160;`): has to guess
per token and is wrong whenever source spelling is mixed (some `<x/>`, some `<x></x>`). Rejected: an
alignment against the source answers per token, so it never guesses.

**Implementation note (2026-10-27, v0.10.4)** — Built as decided; three refinements the tests forced.
(1) **Attributes stay in source order** in the canonical form (the draft sorted them): XMLSerializer keeps
order, so a sorted form made a reordered tag look unchanged and the B2 tree check (order-sensitive)
caught it. (2) **An alignment pair is used only when its two canonical entries are equal**, so the safety
property holds even against a bug in the diff. (3) **The diff keeps only the window of diagonals each
step reads** (O(D²) memory, not O(D·(N+M))). Measured: the pass ran on all 1,407 edit-fuzz edits and
re-spelled the output of 608, with the same tree every time (B2); a seeded randomized test (200
deletions, insertions, and content changes over mixed spellings) gets every byte outside the change from
the source; under 1 ms per pass on the largest real fixture (25.6 KB), about 3 ms on a 200 KB document,
8.9 ms with 620 of its 1,240 paragraphs edited (jsdom). **Scope found in the native smoke:** "the source"
here is the editor's master — the XML as loaded. Every load path runs `formatXml` before that point
(BUG-45), so the master is already a re-indented copy of what Heretto holds; this ADR makes the serializer
exact relative to the master, and BUG-45 is the remaining gap to Heretto's bytes.

**Amendment (2026-10-27, BUG-45 — accepted by Kiryl: "keep it verbatim")** — *A topic opens exactly as its
source has it.* Every load path (`lib/native-api-bridge.ts` load-content, `hooks/useExternalLoad.ts`,
`hooks/useHerettoCms.ts` open and refresh) used to run `formatXml` before the XML became the tab's content
and so the serializer's master. That was not cosmetic: measured over the corpus, the editor showed
different text for 7 of 52 fixtures (5 real topics — e.g. "refer to Installation overview." → "refer to
Installation overview  ."), and constructed cases showed "H<sub>2</sub>O" → "H 2 O", doubled spaces around
mid-sentence review PIs, and a `<codeblock>` losing its first-line indentation — all written back to
Heretto on save. Decisions: (1) **loading never formats**: the tab's content and `savedXmlRef` are the
source bytes, so with this ADR an unedited save sends Heretto its own bytes and an edited save differs
only by the edit; (2) **formatting is the author's action only** (Format button, Format Document), and
**`formatXml` is content-safe**: it moves whitespace only between the children of an element that holds
no text of its own and whose element children are all known block elements (an `<image placement="break">`
counts as one), copies every other element verbatim — preformatted elements and `xml:space="preserve"`
always — and returns malformed input unchanged. Accepted cost: Heretto topics often arrive as a few very
long lines; the XML pane's word-wrap toggle and the Format button cover it. Invariants (tests first, 31 of
them red): **B7** each of the four load paths keeps the source bytes in `xmlContent` and `savedXmlRef`;
**B8** for every corpus fixture `formatXml` leaves the editor's text unchanged, keeps every text-holding
element byte-identical, and is idempotent; **B9** it still lays block structure out one element per line;
**B10** an API insert into an unformatted topic changes only the insertion point. `compareXml`'s first
tier (`formatXml(a) === formatXml(b)` → "formatting only") becomes stricter, never looser: two documents
whose text differs can no longer format equal.

---

## ADR-013 — A connected map's key registry: the whole mapref tree, DITA precedence, view-only chips

**Date:** 2026-10-27 · **Status:** Accepted 2026-10-27 (Kiryl: whole tree, no three-level cap; the chip
extension is Session 4's first step, filed as BUG-46) — Execution Plan Session 4, P2-27/FR-035 + FR-066

**Context** — Keyref and conkeyref chips cannot say whether their key resolves, cross-file xrefs are
never checked, and inserting a variable means typing `<ph conkeyref="key/id"/>` in the XML pane. FR-035
scoped a fix on 2026-04-10 from the Altitude User Guide alone; before designing, every map in the live
tenant was read (2026-10-27, throwaway scripts, read-only: 899 folders, **449 maps**, 0 fetch or parse
errors). What the maps actually do, against what FR-035 assumed:

- **Keys live on any topicref-class element.** Of 1,878 key-defining elements, 133 are `<keydef>` and 33
  `<glossref>`; **1,707 (91%) are a plain `<topicref keys>`**, 5 a `<topicsetref>`. The User Guide root's
  18 keys include 2 `GLOS-*` keys on plain `<topicref>`s — a `<keydef>`/`<glossref>`-only loader finds 16.
  12 `@keys` values carry more than one name.
- **Every reference is a relative path.** All 726 submap references are relative hrefs (0 UUIDs, 0
  absolute); 2 are `<topicref format="ditamap">`, not `<mapref>`; 1,075 hrefs climb with `..`, often above
  the map's own folder (`../Data_Dictionary/…`). The REST API has no path lookup, but every folder's XML
  carries `parent-folder-id` and a `<children>` listing (name → UUID), and a resource's metadata carries its
  `folder-uuid` — so a path resolves one folder at a time.
- **Trees are deeper than three levels.** Submap depth below the connected map: 214 maps 0, 129 at 1, 67 at
  2, 24 at 3, **9 at 4, 6 at 5**. The production Altitude Help Center map is depth 5 (84 maps in its tree);
  the largest tree is 164 maps. FR-035's three-level cap came from one chain (root → variables-within-
  variables → variables) and would cut 15 real trees short, the Help Center among them. 0 cycles; 7
  referenced submaps do not exist (sandbox/archive leftovers).
- **Keys are defined more than once.** 10 trees define some key twice with different targets — the Help
  Center map 18 times (the `Altitude_Copy` warehouse redefines every Altitude key one level deeper). Which
  definition wins depends on traversal order, so the rule must be the spec's, not a guess.
- **Key scopes exist but are rare** — 5 `@keyscope`s in 2 maps; one map defines `checking-vehicle-eligibility`
  in each of its three scopes.
- **No text-only keys** (0 `<keydef>`s with `<keyword>` and no href). Variables are conkeyref targets in
  warehouse topics: `@id`-carrying `<ph>` mostly, also `<uicontrol>`, `<wintitle>`, `<keyword>`, `<note>`.
- **Most variable references are invisible today.** The scanner makes a chip only of `<ph>`/`<term>` with a
  ref; `<keyword conkeyref/>` (37 in the corpus), `<uicontrol conkeyref/>`, `<wintitle conkeyref/>` parse to
  an *empty* text node — byte-stable, kept on edit (probed), but nothing on screen. A chip state cannot be
  shown on them, and FR-066 would insert something the writer cannot see.

DITA 1.3 key precedence (spec, "Core concepts for working with keys"): the effective definition is the
first in a **breadth-first** traversal of the map tree — the shallowest map wins, document order within a
map — "so higher-level map authors can override keys defined in referenced submaps"; a child scope's keys
are addressable from the parent as `scope.key`.

**Decision**

1. **Path resolution — `lib/heretto-path.ts`.** `resolveHerettoPath(href, folderUuid)` → `{ uuid, name,
   folderUuid } | null`: drop the fragment, walk `..` through the folder's `parent-folder-id`, named
   segments through the folder's `<children>`, all listings through the existing `herettoFolderCache`
   (5-minute TTL). One resolver serves maps, conkeyref targets, and cross-file xrefs. (The image resolver
   keeps its breadcrumb-based `ancestorUuids` walk; moving it onto this resolver is filed as debt, not done
   here.)
2. **Loader — `lib/heretto-map-loader.ts`.** `loadKeyRegistry(mapUuid)` fetches the map's metadata (name,
   `folder-uuid`) and content, then walks the tree **breadth-first, level by level** (a level's maps fetched
   in parallel): every element with `@keys` defines each whitespace-separated name; every `<mapref>` or
   element with `format="ditamap"` and an `@href` is a submap, resolved against *its own map's* folder. No
   fixed level cap: a visited set stops cycles, and a safety cap of **10 levels and 300 maps** (twice the
   largest real tree) stops runaway structure — reaching it is reported, never silent. A submap that cannot
   be resolved or fetched is skipped and counted; only the connected map itself failing fails the connect.
3. **Precedence.** First definition in that breadth-first, document-order walk wins; later definitions of the
   same name are kept only as a count. Keys inside an element with `@keyscope` register as `scope.key` (how
   the parent scope addresses them) and also under the bare name when no unscoped definition exists, marked
   with the scope, so a topic inside the scope shows resolved. Keyscope-aware resolution per topic is out
   of scope (2 maps use it).
4. **Registry shape.** `KeyRegistry = { map: { uuid, name }, keys: Map<string, KeyDefinition>, mapsRead,
   mapsSkipped, capped }`, `KeyDefinition = { href: string | null, mapName, mapUuid, mapFolderUuid, scope? }`.
   The href stays as written (with its fragment); its target UUID is resolved lazily, when the picker or a
   validator needs it — connecting does not walk folders for 1,000+ targets.
5. **Where it lives — `hooks/useKeyRegistry.ts`**, beside `useHerettoCms` in `dita-architect.tsx`: one
   registry for the app (not per tab), exposed through a `KeyRegistryContext`. **Persistence:** only the map
   `{ uuid, name }` goes to `localStorage`; the registry is rebuilt on launch silently — success restores
   chips, failure leaves them in the no-map state with no toast and no modal. **Feedback:** connect success
   is a toast (`Connected X.ditamap — N key definitions loaded`, plus `, M submaps could not be read` when
   M > 0); connect failure is a modal with distinct language for network failure, not-found/bad UUID, and
   not-a-map/malformed XML, and the previous registry stays in force. "Connect a Map…" and "Reload map" go
   in the Heretto dropdown.
6. **Chips cover every ref-carrying inline element.** The scanner makes a chip of `<ph>`/`<term>` with a
   ref (unchanged) **and of any other inline element carrying `conkeyref`/`keyref`/`conref` with no text of
   its own** (`<keyword conkeyref/>`, `<uicontrol conkeyref/>`, …); an element with fallback text keeps
   today's stamped-text display. `DitaPhRefNode` gains **`refTag`** (the element name; JSON field defaults
   to `ph`, so existing serialized state imports unchanged); the reconciler's chip signature includes it,
   and a chip the author creates serializes as `<refTag refType="refValue"/>`, not always `<ph>`.
7. **Chip states are view-only.** The chip component reads `KeyRegistryContext` during render; it never
   calls `editor.update`, so connecting, reloading, or failing can change no byte of any document. Three
   states for `conkeyref`/`keyref` chips (the key is the part before `/`): **no map** (muted, dashed border,
   tooltip `Load a ditamap to verify this key resolves`), **unresolved** (the existing
   `--validation-unresolved-keyref` yellow, tooltip `Key not found in the loaded map`), **resolved**
   (normal text colour, solid border, tooltip `Key found in X.ditamap`). `conref` and image chips get no state.
8. **Cross-file xrefs.** For a tab opened from Heretto, an xref href with no scheme, not `#…`, and not
   `scope="external"`/`format="html"` resolves its path from the tab's `herettoFile.parentFolderUuid`; the
   target's XML is fetched once per UUID (TTL cache) and the fragment checked the DITA way (`#topicid` names
   a topic in the file; `#topicid/elementid` an `@id` inside it). Missing file or fragment → the existing
   broken-xref underline with a message naming which. A network error marks nothing (an error is not
   evidence of a broken link). Local-file tabs are not checked. Independent of the connected map.
9. **Insert Variable (FR-066)** reads the registry: a key's target topic is fetched on demand and every
   inline `@id` element listed; inserting creates a chip with `refTag` = the target's element, so the output
   is `<tag conkeyref="key/id"/>` — the conref rule, not the writer, picks the element.

**Invariants** (each a test, written before code)

- **I1** Against saved, scrubbed copies of the real maps: the User Guide root resolves exactly its 18 keys
  (`VARS` + 17 `GLOS-*`, including the 2 on plain `<topicref>`); `Altitude_variables.ditamap` resolves its 15,
  among them `varsAltitude`, `varsAltitudeUI`, `varsAltitudeNotes`, `varsAltitudeNav`, `varsAltitudeXREF`.
  (The plan's warehouse half named 5 keys; the map has grown to 15.)
- **I1b** Precedence: a key defined at level 1 and again at level 2 resolves to the level-1 definition even
  when the level-2 map comes first in document order; a five-level chain resolves its deepest key; a cycle
  terminates; a missing submap is skipped and counted.
- **I2** Connecting, reloading, or failing changes no byte of any open topic (serialize before and after).
- **I3** Exactly three chip states with the tooltips above; each state's class differs from the others.
- **I4** Insert Variable emits `<tag conkeyref="key/id"/>` at the caret; the document is otherwise
  byte-identical.
- **I5** A persisted map restores silently; a failed restore leaves chips in no-map state and shows nothing.
- **I6** Cross-file: a missing fragment in a fetched topic underlines; a present one does not;
  same-document `#anchor` validation is unchanged.
- **I7** The chip extension changes no byte: the byte-stability corpus is byte-identical, reconcile R1 is
  still zero false rewrites, and the edit fuzz has 0 failures (its edit count may fall: an empty text node
  that becomes a chip is no longer an editable text node — the new count is recorded).

**Consequences** — A writer connects any map in the tenant, including the Help Center, and gets its real
key set with the spec's precedence. Every variable reference in the corpus becomes visible. The resolver
gives later work (map discovery, P3-43; images) one path walk instead of two. Costs: a connect to a large
tree is up to ~300 map fetches plus folder listings (parallel per level; the folder cache shares the
listings); the chip extension touches the parser and reconciler, so Gate 1's full suite and the edit fuzz
gate it. Limits: keyscope resolution is approximate (decision 3); a key's target is not checked until
something asks for it, so a key whose href is broken still shows resolved (the key exists — the target is
the warehouse's problem); conkeyref element ids are not validated by the chip state (three states only).

**Alternatives considered** — **(A) FR-035's three-level cap** — simple, but measured to truncate 15 real
trees, the production Help Center among them, and a truncated tree shows real keys as unresolved. **(B)
Depth-first document order** — what a naive recursion does. Measured on the production Help Center tree, it
picks the `Altitude_Copy` definition for **12 of 282 keys**, all five `varsAltitude*` warehouses among them;
breadth-first picks the real warehouse for every one. **(C) Read only `<keydef>`/
`<glossref>`** (the FR sketch) — misses 91% of key definitions. **(D) Resolve hrefs by filename search**
(what the `read-map.py` skill does) — wrong whenever two folders hold the same filename, which the
`Altitude_Copy` tree guarantees. **(E) Store chip state in the node** (a `resolved` field set by an update)
— makes connecting an editor update, which risks I2 and pollutes undo history; render-time context cannot.

**Implementation note (2026-10-28, v0.11.0)** — Built as decided, tests first; four things the build and
the smoke added. (1) **Folder requests are shared while in flight**: a level's submaps resolve in
parallel, mostly through the same folders, and without it one folder was fetched once per reference (the
300-map test took 6 s). (2) **The resolver says why** (`resolveHerettoPathResult`: found / missing /
error), so a validator never calls a link broken on a failed fetch. (3) **Tabs that know only their file
UUID** — an API load (the AI-drafting flow), a dev-server load, a Replace — carry no `parentFolderUuid`;
`fetchResourceFolder` reads the file's `folder-uuid` so cross-file checks run for them too. (4) **BUG-48**:
the native smoke drew no underline on broken links although the plugin set the class — `.dita-editor-text-link`'s
`text-decoration` shorthand (P2-30, v0.9.3) overrode `.dita-validation-broken-xref` at equal specificity,
so the same-document indicator had been invisible since then too; a more specific rule fixes both. The
loader, run against the live tenant: User Guide root 18 keys, warehouse map 15, Help Center 282 keys from
84 maps in 3.8 s with every `varsAltitude*` key from the real warehouse, the largest tree 1,321 keys from
166 maps in 4.4 s. Limits as stated in Consequences; an Insert Variable search covers the selected key's
variables, not every key's at once.

**Amendment (2026-11-18, v1.2.0 — UI Overhaul Session 2: FR-071 Map view, FR-072 Heretto search view).**
Status of the amendment: Accepted (shipped in v1.2.0, 2026-11-19; see the review note below). Two additions, neither a new pattern, so no new ADR:

1. **The registry records the map tree it already walks.** `extractMapEntries` also returns `nodes`: every
   `<topicref>`-class element with an href or children, in document order, as `{kind: 'topic' | 'map' |
   'group', href, label, keys, children}` — a submap (`<mapref>` or `format="ditamap"`) is a `map` node, an
   href-less topichead or topicgroup a `group`. The label is `@navtitle`, else `<navtitle>` (direct or in
   `<topicmeta>`), else the href's file name without its extension and with underscores read as spaces
   (Kiryl, 2026-11-18: real topic titles would cost one request per topic; a later release may fetch them
   lazily). `KeyRegistry` gains `maps: Map<uuid, {name, folderUuid, nodes}>` for every map read and, on
   every `map` node, the resolved `mapUuid` (null when it was skipped), so the Map view renders the tree
   lazily, submap by submap, with no second walk and no cycle (a submap already read elsewhere points at the
   same entry; the view expands on demand, never recursively). `keys`, precedence and the chip states are
   unchanged, so I1 and I2 hold by construction; the Map view re-asserts I2 (M2).
2. **A second proxied path: `/heretto-search` → `https://<host>/ezdnxtgen/api/search`**, in
   `DITASchemeHandler.swift` and `vite.config.ts`, with the same Basic auth injection as `/heretto-api`. The
   API is documented in the CCMS API v1 guide rev. I (pp. 45–51): one folder URI per request, keywords
   prefix-matched, drilldowns OR-ed within a field and AND-ed across, date filters on `last_modified` and
   `created` only, thirteen sorts. The folder URI is `/db/organizations/{org}/repositories/` + the folder's
   `xmldb-uri`; `/rest` never returns the organization, and the guide defines the organization id as the
   subdomain used to reach Heretto, which `lib/heretto-search.ts` derives from the configured host (probed
   2026-11-18: a relative URI is 404, an org-less one 400). A 401/403 is reported in the connection
   popover's words. A results request is one POST with the user's filters and nothing else (S1); the
   filter popovers' values and counts come from a separate request with `endOffset: 0` and
   `facetRequests` for `status`, `content-type` and `Product`, sent only when the query or scope changes.
   Paging keeps one page size (25) for every page, so offsets past 1,000 stay multiples of it.

The `HerettoBrowserModal` loses its search and becomes a folder picker for Save As and Replace; Open from
Heretto focuses the Search view; the filename walk (`herettoSearch`) moves to the Explorer as "Search
filenames in this folder". A tab opened from a search hit or a map topicref gets its `ancestorUuids` by
walking `parent-folder-id` up to the content root through the shared listing cache.

*Review note (2026-11-19, before release).* A fresh-context reviewer could not falsify S2, M1 (the loader
matched HEAD's `keys`, `mapsRead`, `mapsSkipped`, `capped`, `duplicates` on every fixture and on synthetic
cycles, repeats and caps) or M2, and found four defects, all fixed and pinned: the scope folder's lookup
turned a 401 into "scope could not be read" (it now throws the credentials error); the picker reset and
aborted the Explorer's filename walk (it no longer touches that state); the facet and results requests
shared one abort controller, so a sort change cancelled the facets for good and a facet failure blocked
the results (separate controllers, facets best-effort). Weaknesses fixed: the tree now leaves out
resource-only non-submap entries and `<ditavalref>` (so the User Guide root shows 32 top-level rows, not
33), shows `external` links without resolving them (M3 had called them missing), and resolves a
keyref-only topicref through its key ("key not defined" when absent); the side panel and its views stay
mounted so Search keeps its state; Enter cancels the pending debounced run; a new query clears the old
results at once; Reload clears the listing cache and a generation counter drops resolutions from an older
registry; the tree is one tab stop with arrow / Home / End movement; date filters use the local day; the
folder-URI cache is keyed by host and shared while in flight; a filename result opens with the scope that
produced it; a search hit's scope-relative path is used as a fallback only from the root; Vite matches
`/heretto-search` exactly. Recorded, not changed: Replace has no filename search now (folder browsing
only), and a folder outside the content root opens with a one-folder ancestry.

---

## ADR-014 — Pre-save content-model validation: woven into the live panel, re-checked synchronously at write time

**Date:** 2026-10-28 · **Status:** Accepted (Execution Plan Session 5, P2-36/FR-067)

**Context** — P2-36 (Session 3) built `constants/dita-content-model.ts` (`isValidChild(parent, child)`, a flat
parent→children set, no severity tiers) and named the gap it exists to close: the parser's own body-split
code is more tolerant than real DITA (a `<fig>` inside `<cmd>` parses and round-trips cleanly), so an
invalid document is discovered only when Heretto's PUT rejects it — after the attempt, as a DTD-error
string with no location. The session's own architectural-trigger question ("write ADR-014 only if the API
`saveTab` path also gains the check") resolves yes: `saveTab` needs the check (Gate 2 — "the API must not
push invalid XML either"), and that means a new structured error shape (`details: violations[]`) on an
existing endpoint, plus a new step in the save/replace write contract — both are architectural triggers
per GOVERNANCE.md.

A naming detail worth recording: `constants/dita-content-model.ts`'s header comment paired this work with
"P2-37/FR-067", but P2-37 (context-aware `+`-menu insertion filtering) is a different, still-open feature
that happens to read the same table for a different reason (what the menu offers) — unrelated to validating
what is about to be saved. The comment is corrected to name FR-067 alone.

The surface this blocks on matters: `tab.xmlErrors` is NOT a quiet place to merge new findings into.
`MonacoDitaEditor.tsx`'s `validateDita` already owns it — called on mount, 500 ms after every keystroke, and
100 ms after every `value`-prop change — and each call **replaces** the array (`onValidation` →
`updateTab(id, { xmlErrors: errors })`). A violation merged into that array from outside `validateDita`
would be overwritten by Monaco's own next validation pass within roughly half a second, not a reliable "the
existing xmlErrors surface" the plan asks for.

**Decision**

1. **`lib/content-model-validate.ts`** — pure `validateContentModel(xml): ContentModelViolation[]`
   (`{ element, parent, line, column }`, tag spelling preserved as written). Walks `doc.documentElement` in
   pre-order checking every direct parent→child edge against `isValidChild`, exactly as P2-36's own I2 test
   does (`collectEdges` + the same filter) — this is the same comparison already proven against the whole
   corpus, not a new one. Location: one regex pass over the raw string collects every start-tag's `(tagName,
   offset)` in document order (skipping comments/CDATA/PIs/DOCTYPE, as `structure-check.ts` already does);
   zipped index-for-index against the DOM pre-order element list, which visits elements in the same linear
   order their start tags appear in source for ordinary (unnamespaced) XML. A tag-name mismatch at any zipped
   pair — the one case that would mean the zip assumption broke — abandons locations for the whole call
   (every violation gets `line: 1, column: 1` and a `console.warn`) rather than ever reporting a wrong one.
   Malformed XML (`parsererror`) returns `[]`: distinguishing malformed-XML handling is `validateDitaXml`'s
   job, not this validator's.
2. **Woven into `MonacoDitaEditor.tsx`'s `validateDita`** as additional `error`-severity markers, alongside
   the DOCTYPE/structural/xref checks already there. This is "the existing xmlErrors surface" literally: no
   new `Tab` field, no merge, no race with Monaco's own revalidation cycle — a violation is live in the
   bottom-left error indicator and panel the moment the author's content matches it, exactly like every
   other check that feeds those markers.
3. **Re-checked independently and synchronously at write time** — `handleHerettoSave`, `handleHerettoReplace`
   (`hooks/useHerettoCms.ts`) and `saveTab` (`lib/native-api-bridge.ts`) each call `validateContentModel`
   fresh on the exact string about to be PUT, never trusting the live panel's debounced, possibly-stale
   state. A violation returns before any `fetch`.
4. **No "Save anyway"** — the table has no severity tier (P2-36 built it as a flat valid/invalid set), so
   every finding here is a hard block, matching the plan's own instruction ("not offered for violations
   Heretto's DTD would reject").
5. **Presentation reuses what each write path already has, rather than adding one new UI piece per path:**
   `handleHerettoSave` has no existing feedback surface beyond a toast, so it gets a new, minimal
   `ContentModelViolationModal` listing every violation (element, parent, `line:column`); `handleHerettoReplace`
   returns `{ success: false, error: <one-line summary> }` through `HerettoReplaceModal`'s own existing error
   display (already a `Modal`) — no second overlay stacked on top of it; `saveTab` returns
   `{ success: false, httpStatus: 400, error, details: violations[] }` with no UI side effect (an API/AI
   caller gets a structured answer without a modal popping up under it; a human who later opens that tab
   still sees the same violations live, via decision 2).
6. **`handleHerettoSaveNew`** (Save As / create a new Heretto file) carries the identical risk and is **not**
   touched here — filed as an ADR-014 debt row rather than silently widened into.

**Invariants** (from FR-067's acceptance criteria, each a test written before the code)

- **I1** The whole byte-stability corpus (`sampled/` included) validates clean through
  `validateContentModel` — zero false positives, matching P2-36's own I2 result for `isValidChild` directly.
- **I2** The four P2-36 I3 constructs (`<fig>` in `<cmd>`, `<section>` in `<step>`, bare `<ol>`/`<ul>` in
  `<remedy>`, `<steps>` in `<conbody>`) each produce a violation naming the right element and parent, at a
  location that round-trips (re-slicing the source at `line:column` finds that element's own start tag).
- **I3** A blocked `handleHerettoSave`/`handleHerettoReplace` call never reaches `fetch`; `xmlContent`,
  `savedXmlRef.current`, and every Heretto dirty flag are the same object/value before and after the call.
- **I4** `POST /api/tabs/:id/save` returns `{ success: false, httpStatus: 400, error, details: violations[] }`
  for the same invalid input, and never calls `handleHerettoSave` when it does (no UI side effect from an
  API-only caller).

**Consequences** — Gate 2 becomes locally executable for structural shape, not just "Heretto will catch it
eventually": a `<fig>` inside `<cmd>` is named, with a location, before any network round-trip, in both the
human-authoring and the AI-drafting (API) paths. Costs: one more rule inside `validateDita` (a string scan
and a DOM walk per validation cycle — the same order of cost the existing checks there already pay) and one
more synchronous validation pass at the moment of every save/replace (negligible: the corpus's largest real
fixture is 25.6 KB). Limits: no severity tiers, so a future soft-warning kind of violation would need the
content-model table itself to grow one first, not a guess bolted on here; the location zip degrades to
`1,1` for any document shape that breaks the pre-order-matches-source-order assumption (not expected for
ordinary unnamespaced DITA XML, never observed in the corpus, but never silently wrong either way).

**Alternatives considered** — **(A) Merge violations into `tab.xmlErrors` from the save-path hook.** Simpler
to write, but races Monaco's own debounced revalidation (500 ms on keystroke, 100 ms on `value` change),
which fully replaces that array — a violation would flash and then vanish, unreliable as "the existing
surface." Rejected once the `validateDita` call sites were read. **(B) One shared blocking modal for every
write path, including Replace.** `HerettoReplaceModal` already has its own dedicated error display (a
`Modal`); stacking a second overlay on top of it is visually redundant for no gain — a descriptive string
through the existing display does the job. **(C) Severity tiers now, with "Save anyway" for soft
violations.** Would mean inventing a distinction the content-model table does not encode today (P2-36 built
it as a flat set, deliberately — see its own file header) rather than reading what the table actually says;
revisit only if/when the table grows a soft tier for a real reason.

---

## ADR-015 — The review carrier: tracked marks are Heretto suggestion PIs, in both directions

**Date:** 2026-11-02 · **Status:** Accepted (shipped in v0.13.0, 2026-11-02 — Execution Plan Session 6, FR-051 carrier slice; see the implementation note at the end)

**Context** — FR-046 (ADR-004) made tracked changes data on the model (`TrackedTextNode` carrying
`{changeId, kind: insert|delete|split, author, date}`), but session-only: sync is suspended while a tab is
in Suggesting mode, so `tab.xmlContent` stays at the pre-suggestion master, a save in Suggesting mode sends
that stale master (the author's suggestions are silently absent), closing the tab loses them, and the
serializer has a tripwire that warns if a mark ever reaches it. Heretto has its own grammar for pending
suggestions — processing instructions `<?ezd-review-start CHANGE_ID:KIND:AUTHOR:TIMESTAMP_MS?> …
<?ezd-review-end CHANGE_ID?>` — which already round-trips through DITA Architect byte-exact as opaque
fixed atoms (the scanner treats every PI as a fixed point, ADR-010). FR-065 observed that grammar live;
its gaps were closed on 2026-11-02 with raw samples (`heretto-review-pi-grammar.md`, "Second pass"):
`ct-del` keeps the struck text between its PIs (DA's own kept-and-struck model); a replace is a `ct-ins`
+ `ct-del` pair **sharing one `CHANGE_ID`**; a bold toggle is a `ct-ins` pair whose two PIs have
different parents (start before `<b>`, end as its first child); Enter at a paragraph's end is a `ct-ins`
pair around a whole new `<p/>` at body level, while `ct-split` is the mid-paragraph case only (start PI
last in the first `<p>`, end PI first in the second); Accept and Reject are clean inverses for every kind;
`comment` is a fourth kind, present in two real corpus topics, that is not a suggestion at all.

The architectural trigger fires hard: marks become document content on save, which changes the round-trip
contract (Gate 1) and retires an FR-046 invariant ("marks never reach the serializer").

**Decision**

1. **Mapping (from the observed grammar, nothing inferred).** `insert` ↔ `ct-ins` around plain character
   data; `delete` ↔ `ct-del` around the kept text; `split` ↔ `ct-split` with the positional translation
   below. `author` ↔ the plain email; `date` (ISO string in DA) ↔ epoch milliseconds (`Date.parse` /
   `toISOString`, millisecond-exact). `changeId` ↔ `CHANGE_ID` (both UUIDs). Written as
   `lib/tracked-changes/pi-carrier.ts`: pure parse/format of the PI data and the kind table, nothing else.
2. **Read side — the shared scanner grows one atom kind.** `sync/inline-units.ts`'s `scanInlineChildren`
   recognises, among one element's children, a `ct-ins`/`ct-del` start PI followed by **text nodes only**
   and then its own end PI, and emits a `tracked` atom (mark + text) that `atomsToLexical` builds as a
   `$createTrackedTextNode`. A `ct-split` is recognised when its end PI is the first child of a block and
   its start PI is the last child of the previous element sibling: the end PI becomes a zero-width split
   marker (DA's own shape), the start PI stays a fixed atom. The kind of an end PI is looked up in a
   per-document registry of start PIs (a `WeakMap<Document, …>`, built lazily). Because the parser and the
   reconciler read the same scanner (ADR-010), a carried mark is one unit on both sides and an unchanged
   one is an **anchor**: byte-exact, never rewritten.
3. **Everything else stays as it is today: opaque, byte-exact, and now visible.** A pair that does not
   fit decision 2 — a `ct-ins` straddling an element start (a format toggle), a pair around a whole
   element (a block insert), a pair whose content holds an inline element, a `comment`, an unknown kind,
   an unmatched PI — remains a fixed atom exactly as every PI has been since ADR-010, so no byte changes
   and nothing is dropped. The change-list panel lists each such *suggestion* kind (not `comment`, which
   is not a suggestion) as an **unsupported suggestion** with its author and time and no Accept/Reject,
   computed from the XML itself (every start PI minus the changeIds the tree carries as marks), so the list
   is rebuildable from the document alone, like the marks (ADR-004's marks-as-data property).
4. **Write side — the serializer emits marks as PIs; the tripwire is retired.** `serializeInlineChild`
   writes an insert or delete `TrackedTextNode` as `[start PI, the text run (formatted as any text run
   is), end PI]`. A split marker writes its end PI where it stands and registers the start PI, which a
   post-pass after the body walk appends as the last child of the previous element sibling (only when no
   start PI with that changeId already exists — a carried split whose block is rewritten must not gain a
   second). The reconciler models `tracked-text` Lexical children as atomic units (today it bails on them),
   and a tracked unit on the DOM side spans all its nodes (start PI, text, end PI), so a splice removes or
   keeps the whole run. `replaceElementContent`'s "re-append the PIs" fallback keeps every PI except the
   review pairs the Lexical content re-emits itself (no duplicates). `warnTrackedTextReachedSerializer`
   and its test are deleted: a mark reaching the serializer is now the contract, not a breach.
5. **Sync in Suggesting mode becomes one-directional, not suspended.** Lexical → XML runs exactly as in
   Editing mode (`SyncManager`'s `OnChangePlugin` and the Ctrl+Enter path no longer return early when the
   editor side is the source), so `tab.xmlContent` carries the suggestions as PIs live, `herettoDirty`
   becomes true the moment a suggestion exists (it was silently false before), and Save, Replace, and
   `POST /api/tabs/:id/save` send the carrier XML with no change to their own code. XML → Lexical stays
   suspended and buffered (a Monaco edit would still re-parse over live marks), and the FR-056 rule (an
   API `PUT` applies immediately and replaces the base document) is unchanged — so the API's `PUT` and
   `insert-section` review flows are untouched (I6). Reject All no longer needs its own serialize: the
   update it makes flows through the same path.
6. **A document that carries suggestions opens in Suggesting mode.** `SuggestionPlugin` watches a tab
   that is in Editing mode (the open default) for marks arriving from a parse and asks the app to switch
   that tab to Suggesting with a toast naming the count. Viewing mode is left alone (an explicit choice).
   The exit-Suggesting confirmation (accept all / reject all / cancel) is unchanged: marks persist across
   saves and reopens *within* Suggesting mode; leaving it still resolves them.
7. **The author is the Heretto account.** `SESSION_AUTHOR = 'You'` becomes `sessionAuthor()`, set to the
   credentials email when `/heretto-credentials` loads (falls back to `You` when no email is configured —
   a save then still needs a connected Heretto file, so in practice the email is known). Own-ness (merge
   into / retract an own insert) compares against it, so a suggestion carried back from Heretto by the
   same account is still "yours". A `:` in an author is written as `_` to keep the four-field grammar.
8. **The change list keys on changeId + kind.** A replace carried from Heretto is two marks with one
   changeId; the panel shows two rows (Inserted / Deleted). Accept and Reject already locate every node of
   a changeId and apply per-kind semantics, so resolving either row resolves both — the same as Heretto's
   one card. DA's own replace-typing keeps minting two changeIds (unchanged).

**Invariants** (the plan's I1–I6, each a test written before the code)

- **I1** The carrier is inert without marks: the whole byte-stability corpus (both `comment`-carrying
  topics included) round-trips byte-identically, and no corpus fixture parses to a single tracked mark.
- **I2** Suggest (insert, delete, split) → serialize → parse the result: `$scanTrackedChanges()` lists the
  same changes — ids, kinds, authors, dates, text, document order.
- **I3** Reject All after that reopen serializes byte-equal to the document as it was before the
  suggestions were made.
- **I4** Accept All after that reopen serializes byte-equal to the same edits made directly in Editing mode.
- **I5** Heretto's own output opens correctly: the raw second-pass samples (scrubbed) are fixtures —
  `ct-del` → one delete mark with the email as author; the replace pair → an insert and a delete sharing a
  changeId; the first pass's `ct-ins` + `ct-split` across two paragraphs → an insert and a split; the bold
  wrap and the whole-`<p>` insert → zero marks, one listed unsupported suggestion each, and an unedited
  round trip of each fixture is byte-identical; the `comment` fixtures list nothing.
- **I6** `PUT /api/tabs/:id/content` and `insert-section` in Suggesting mode still stage `pendingReview`
  (already pinned in `tests/native-api-bridge.test.ts`; re-asserted, not re-implemented).

**Consequences** — Suggestions survive Save, Close, and Reopen, and appear in Heretto's Review tab as
Heretto's own cards, with the writer's email; a suggestion made in Heretto opens in DA as a mark of the
right kind. The round-trip contract now has one more node kind in both directions, held in the one shared
scanner, so the parser and the serializer cannot disagree about where a mark begins and ends. Costs and
limits, named: a suggestion whose content holds an inline element (a tracked `<uicontrol>`), a format
toggle, or a block insert made in Heretto is visible but not resolvable in DA (unsupported; FR-051's
remainder); a format toggle in DA stays blocked in Suggesting mode (unchanged); a tracked delete over a
stamped token (`<uicontrol>`) serializes as plain text inside the PIs, so accepting it in Heretto loses the
tag — an FR-046 limitation (the new node has no `originMap` stamp) that the carrier makes reachable and
that is filed, not fixed, here; review PIs inside a `<b>`/`<i>`/`<codeph>` are invisible to the scanner
(that element's `textContent` is taken raw) and an edit to that element's text loses them — true for
`comment` PIs since ADR-010 and filed as a bug alongside this ADR.

**Alternatives considered** — **(A) Carry marks outside the document** (a sidecar, local storage) —
rejected: the roadmap's point is reviewing in Heretto itself, and a sidecar is lost the moment Heretto's
editor touches the topic. **(B) Translate at save time only** (keep sync suspended, convert the tree to PIs
inside `handleHerettoSave`) — rejected: the XML pane would lie about what Save sends, `herettoDirty` would
stay false with unsaved suggestions, and a second code path to the serializer is exactly the drift ADR-010
removed. **(C) Model Heretto's whole grammar now** (format marks via the straddling pair, block inserts via
the element-wrapping pair) — rejected: both are FR-051's named remainder, each needs its own accept/reject
semantics in the tree, and the plan says to exclude honestly rather than approximate; decision 3 keeps them
byte-exact and visible until then. **(D) Keep `'You'` as the author** — rejected: Heretto displays the
author field verbatim, and own-ness after a reopen depends on a stable identity.

**Implementation note (2026-11-02, after the adversarial review — Build discipline rule 7).** A
fresh-context reviewer that had not written the carrier probed commit `eb82f50` and confirmed six defects
with throwaway tests; each is pinned in `tests/sync/review-carrier-hardening.test.ts` and fixed in the
follow-up commit, changing these decisions as follows:

1. **Accept All re-emitted the PIs of the split it had just accepted** (confirmed through the app's own
   wiring). `SuggestionPlugin` serialized against `masterXml={tab.xmlContent}` — the live carrier XML,
   not the load-time master the `originMap` was stamped from — and its `updateTab` ran after
   `SyncManager`'s correct one and won. Decision 5 now covers Accept All too: the plugin resolves the
   marks and the resolved document reaches the app only through `SyncManager`'s Lexical → XML sync; the
   plugin's `masterXml` prop and its own serialize are gone.
2. **A mark over formatted or stamped text did not round-trip** (confirmed): the serializer wrote
   `<?…ct-del…?><b>hi</b><?…?>` but the scanner accepted text nodes only, so a reopen showed live bold
   text and no mark; and a struck `<uicontrol>` was written as `<b>` (BUG-50), so Heretto's Reject restored
   the wrong element. Decision 2 now also models **one text-only element** between the PIs — a `<b>`/`<i>`/
   `<codeph>` (format) or a stamped leaf such as `<uicontrol>` (tag + attributes, the stamp written into the
   `originMap` for the mark node) — and the delete-mark creation (`$convertToDeleteMark`), accept/reject
   (`$stripMark`), and the panel carry the `originMap` so the stamp survives every step (**BUG-50 fixed**).
3. **Splicing a tracked run inside a `<b>` lost the unchanged characters** (confirmed: deleting "hi" in
   `<b>this</b>` dropped the t and the s): `promoteForFormat` lifted the splice above the `<b>` because the
   middle held an atomic unit, and the whole `<b>` was replaced by the run alone. Two changes in the
   reconciler: a tracked run that carries the level's format is not a format change (the splice stays
   inside the `<b>`, the run is written with that format stripped — `serializeChild(child, stripFmt)`), and
   `planGap`'s clamp now works from the *promoted* level, so when a promotion does lift the splice out of
   an element the element is taken whole and its unchanged characters re-emitted. The write shape for a
   struck bold word is therefore `<b><?…ct-del…?>this<?…?></b>` (the pair inside the element), not a pair
   around it.
4. **A split in a table cell, `<dd>`, `<note>`, or list item silently became a permanent structural edit**
   (confirmed). The plan's rule applies — exclude honestly rather than approximate: `$trackedParagraphSplit`
   refuses (`blocked-split`, a toast like the other blocked gestures) unless the paragraph is a plain
   body-level `<p>` (a direct child of the root, origin `p`, inside a section too); `$canCarrySplit` is
   checked before a range is struck, so a refused Enter changes nothing.
5. **A replace pair with one unmodelled half was half-listed** (confirmed): the unsupported list filtered by
   changeId alone. It is keyed by changeId + kind (`mappedKeys`), as decision 8 already keyed the rows.
6. **Orphan PIs** (mechanism confirmed): the legacy full-rewrite path dropped every `ezd-review-end`
   unconditionally while keeping a `comment` start, and a rewrite of the element holding one half of a
   straddling pair could leave the other half. `isCarriedReviewPi` now looks up an end PI's kind; the
   post-pass (`reconcileReviewPis`) removes any carried-kind start or end whose partner this serialize
   removed — but **never an orphan the source already had** (an unedited save still sends the source's
   bytes, Gate 1). The straddling case itself no longer arises on an ordinary edit: a `<b>`/`<i>`/`<codeph>`
   with PI children is scanned child by child, the PI a fixed point and the text spliceable in place —
   which is **BUG-49 fixed** (both of its symptoms; the edit fuzz's two findings on the new fixtures went
   to zero).
7. **Author timing** (plausible, not fixed): a mark minted before `/heretto-credentials` resolves carries
   `You`. In practice the credentials load on mount, long before a suggestion can be typed; a `You` author
   would be written to Heretto verbatim and would stop being "own" once the email loads. Recorded as a known
   limit, not engineered around.

**Smoke (2026-11-02, dev server in Chrome + Heretto's web editor + REST).** Heretto → DA: loading the
sandbox topic (carrying Heretto's own `ct-ins`) flipped the tab to Suggesting, showed the insertion green in
the editor, listed it in the panel with the account email, and the XML pane showed the PIs. DA → Heretto: a
typed insertion and a struck word appeared live in the XML pane as `ct-ins`/`ct-del` pairs under the account
email with Heretto's original pair byte-intact; the tab went dirty and offered Save; Save sent them and
Heretto answered `is-valid: true`. Heretto's editor then **rendered both correctly inline** (strikethrough,
underline) — but its **Review panel listed only the suggestion made in Heretto itself**: Heretto's cards
come from a side index its editor writes, not from the PIs, so a DA suggestion is visible and resolvable in
DA, and visible but not card-resolvable in Heretto (recorded in the grammar doc). The sandbox was restored
byte for byte afterwards.

---

## ADR-016 — The native menu bar and PDF export: menu items are declared bridge calls; printing uses a dedicated web view

**Date:** 2026-11-02 · **Status:** Accepted (shipped in v0.14.0, 2026-11-02 — Execution Plan Session 7: P2-39, P2-41, P2-40, FR-050 slice 1; see the implementation note at the end)

**Context** — The macOS shell (ADR-002) has three menus: an app menu with only Quit, an Edit menu that
exists so Cut/Copy/Paste reach the `WKWebView`, and a Window menu. Every document command lives in the
in-app header (File Options, the Heretto dropdown) and the toolbar, so `⌘N`/`⌘O`/`⌘S`/`⌘W` do nothing
and keyboard users cannot discover document-level actions (FR-039). CLAUDE.md carries a **menu-bar
placement rule** that has never had an ADR to point at. The shell already has one way to drive the web
app: `JSBridge.call` runs `window.__ditaApi.<method>(…)` through `callAsyncJavaScript`, and
`HttpServer` uses it for the tab API (ADR-007). "Export as PDF" has never produced a PDF: the web app
builds print HTML (`lib/dita-print.ts`), posts it to `PrintBridge`, and `PrintBridge` writes a temp
`dita-print-*.html` and opens it in the default browser for a manual ⌘P; `WebViewController.swift`'s
own comment records that `WKWebView.printOperation` produced blank pages — when called on the *shell*
web view. FR-050 names the standard remedy (a dedicated, hidden print web view) that was never tried,
and `createPDF()` is ruled out because it emits one unpaginated page. The architectural trigger fires:
a new native surface (menus, an open panel, a save panel, a print web view) and a new `__ditaApi`
surface. The multi-agent pipeline was the plan's candidate for this milestone; its dry-run on
2026-11-02 completed all nine steps but showed that every hard gate fails open on a report without a
verdict token, so this milestone is built directly (Build discipline rule 9), with the mandatory
fresh-context adversarial review (rule 7).

**Decision**

1. **The placement rule is this ADR's first decision, verbatim.** Two layers with distinct jobs:
   the **macOS menu bar** holds app-wide commands, the document lifecycle, and `⌘` shortcuts; the
   **in-app toolbar/header** holds active editing controls, view state, and connection status. If an
   action deserves a `⌘` shortcut or applies to the document as a whole → menu bar (or both); a
   formatting control used mid-sentence or a view toggle → toolbar; something that shows connection
   status as much as it provides actions → header. Dual-path is expected for a Mac app. The Heretto
   dropdown stays in the header permanently (it is a status indicator); the File Options dropdown
   stops growing — new document-level actions go in the File menu. CLAUDE.md's section becomes a
   pointer here.
2. **Every bridge-backed menu item is one row of one table.** `AppDelegate.swift` declares its menus
   from a `MenuAction` table — title, key equivalent, modifier flags, the `__ditaApi` method name, and
   the method's arguments — and every such item shares one selector, `runMenuAction(_:)`, which reads
   the row from the item's `representedObject` and calls `jsBridge.call("window.__ditaApi.<method>",
   args, body: "return window.__ditaApi.<method>(<arg names>)")`. There are no per-item selectors.
   Items that are native by nature have no bridge half and are not in the table: Quit, the Edit and
   Window menus, **About DITA Architect** (an `NSAlert` showing `CFBundleShortVersionString` and
   `CFBundleVersion` from the bundle), and **Open Local File…** (decision 4). The table is the single
   thing the wiring test reads (I1).
3. **The menu bridge is a second registrar on the same object.** `lib/native-menu-bridge.ts` exports
   `registerNativeMenuBridge(handlers)`, which adds the menu methods to `window.__ditaApi`; the tab API
   (`lib/native-api-bridge.ts`, ADR-007) keeps its own registrar. Both merge into one shared object
   (`lib/native-api-object.ts`) so a re-registration of either never wipes the other. The methods, each
   doing exactly what the in-app control does by calling the *same* handler (Gate 7 reuse): `newTopic
   (type)` → `handleNewTopic`; `closeActiveTab()` → `handleCloseTab(activeTabId)` (unsaved edits still
   get the confirm); `saveActiveTab()` → `handleHerettoSave()` (a tab without a Heretto file opens the
   Save browser, as the hook already does); `openReplaceModal()` → the diff modal when the tab has a
   replace target, else the browser in replace mode; `openExportModal()` → `handlePrint`;
   `openHerettoConnectModal()` → `openHerettoStatus`; `openHerettoBrowserModal()` →
   `openHerettoBrowser('open')`; `openReleaseNotes()`; `openKeyboardShortcuts()`; `toggleXmlPane()` →
   flips `codeEditorCollapsed`; `setTheme(name)` / `setXmlTheme(name)` → `handleThemeChange` /
   `handleSyntaxThemeChange` after validating the name against `THEME_OPTIONS` /
   `SYNTAX_THEME_OPTIONS`; `getActiveTheme()` → `{theme, syntaxTheme}`; and `exportFinished(status,
   message)` (decision 6, Swift → JS). Every method returns the tab API's JSON shape — `{success,
   httpStatus, …}`, an unknown topic type or theme name is `400`, nothing throws across the bridge —
   so the Swift side logs a failure instead of crashing on it.
4. **Open Local File… is native.** `⌘O` runs an `NSOpenPanel` (`.dita`, `.xml`) in Swift, reads the
   file, and calls the **existing** `window.__ditaApi.loadContent(xml, fileName)` (ADR-007), which
   already validates the XML, opens a tab, and toasts. The plan listed an `openLocalFile()` method;
   none is added, because a native panel is the Mac convention a menu item should meet and the bridge
   already has the loader. The hidden `<input type="file">` behind the in-app File Options → Open stays.
5. **View state flows to the menu, not from it.** The theme and XML-syntax-theme submenus show a check
   on the active item. Because `NSMenuDelegate.menuNeedsUpdate` is synchronous and the bridge is not,
   the web app **pushes** `{theme, syntaxTheme}` to Swift through a `ditaUi` script message whenever
   either changes (and once on mount), Swift caches the pair, and `menuNeedsUpdate` applies the check
   marks from the cache; `getActiveTheme()` exists for the smoke and symmetry. **Toggle XML Pane** is
   `⌘\` and flips the existing collapse. **Toggle Split View is not built**: the app has one layout
   (visual + XML, with the XML pane collapsible), so there is no second mode to cycle to — it would be a
   duplicate of Toggle XML Pane under another name (placement rule: no duplicate surface). The P2-40
   row is corrected rather than approximated.
6. **Export as PDF is a native print of a dedicated web view, with page numbers stamped by PDFKit.**
   The web app posts `{html, title}` to `ditaPrint` (the `title` is `derivePrintTitle`'s result).
   `PrintBridge` then: runs an `NSSavePanel` (suggested `<title>.pdf`); on OK creates a hidden
   `WKWebView` inside an off-screen `NSWindow` (never the shell's view), `loadHTMLString(html)`, waits
   for `didFinish` plus a short paint delay; runs `printOperation(with:)` with an `NSPrintInfo` whose
   `jobDisposition` is `.save` and whose `jobSavingURL` is a temp file, with no print or progress panel;
   then opens the result with PDFKit and **writes the final PDF** by redrawing every page into a new
   PDF context with a "Page N of M" footer (flattened into the page, not an annotation); deletes the
   temp; and reports back with `jsBridge.call("window.__ditaApi.exportFinished", …)` with `saved`
   (and the path), `cancelled`, or `failed` (and the error), which the web app turns into the toast —
   so the success toast is never shown before the file exists (FR-050 slice 1 item 4). No temp HTML,
   no `NSWorkspace.open`. The browser run mode keeps its hidden-iframe print dialog (an accepted Gate 3
   asymmetry — there is no save panel in a browser — recorded in API.md/CLAUDE.md as FR-050 asks).
   `generatePrintHtml`/`PRINT_CSS`/`derivePrintTitle` are unchanged; print fidelity is FR-050 slice 2,
   parked.
7. **Shortcuts are one list.** The menu's `⌘` shortcuts are added to `constants/keyboard-shortcuts.ts`
   under a category of their own, marked as native-app items, so the cheat sheet (FR-005) shows them;
   a test asserts that no menu shortcut collides with any in-app shortcut and that the Swift table and
   the cheat sheet agree (I2).
8. **Build and bundle.** `macos/build.sh` gains the PDFKit framework; nothing else in the shell's
   build changes (still bare `swiftc`, ADR-002).

**Invariants** (the plan's I1–I5, each a test written before the code; Swift itself has no unit harness
here — the compile, the wiring test over its source, and the smoke are its checks)

- **I1** Every bridge-backed menu item has both halves: the `MenuAction` table in `AppDelegate.swift`
  names only methods that `registerNativeMenuBridge` registers (plus `loadContent`, ADR-007), and
  every registered menu method is reachable from a menu row — set equality in both directions, read
  from the two source files (a wiring check, grep-based by design).
- **I2** `⌘N` / `⇧⌘N` / `⌥⌘N` / `⌘O` / `⌘W` / `⌘S` / `⌘\` do what P2-39/P2-40 say and collide with no
  toolbar shortcut in `constants/keyboard-shortcuts.ts`; the cheat sheet lists them.
- **I3** Export as PDF produces a paginated PDF through the native save panel with a page-number footer
  on every page; the blank-page failure does not recur (smoke: a real topic exported, opened, page
  count and footers read back).
- **I4** The theme submenus show the check on the active theme and stay in sync with the toolbar
  dropdown (the push in decision 5 fires on every change; smoke in the rebuilt app).
- **I5** Nothing here touches the serializer or the round-trip contract — the corpus, the reconciler's
  R1, and the edit fuzz are unchanged.

**Consequences** — The app gains the keyboard surface a Mac app is expected to have, with one shape for
adding a menu item (a table row + a bridge method) that a test enforces, so the menu cannot drift from
the bridge. "Export as PDF" produces a real, paginated, numbered PDF in one step, and a failure reaches
the writer as an error instead of a stale success. Costs and limits, named: the menu is macOS-only by
design (FR-060 shells would need their own); About is native and so is Open Local File, so I1's test
must exclude them explicitly; the PDF's content fidelity is exactly today's print HTML (conkeyref chips,
Heretto images, nested blocks — FR-050 slice 2); fonts in the print HTML are Google-CDN links, so an
offline export falls back to system fonts; theme check marks depend on the push arriving, so a
`WKWebView` reload re-pushes on mount; the dual-path items (Save, Open from Heretto, Replace, themes,
What's New, Keyboard Shortcuts) now exist in two places, which the placement rule explicitly allows.

**Alternatives considered** — **(A) One `@objc` selector per menu item** — rejected: twenty
near-identical methods and nothing a test can enumerate; the table is the contract. **(B)
`WKWebView.createPDF()`** — rejected: one continuous page, no pagination, no footer. **(C) Print the
shell web view** — rejected: the recorded blank-page failure. **(D) Let WebKit draw headers and
footers** — rejected: undocumented for `WKWebView` and not controllable (format, font, placement); a
PDFKit pass over the finished pages gives an exact footer that a reader can verify by opening the file.
**(E) Build Toggle Split View as a second layout** — rejected: speculative surface (Gate 7, smallest
slice); nothing in the roadmap asks for a second layout. **(F) Build the milestone through the
multi-agent pipeline** — rejected on the dry-run's evidence (gates fail open; see the Execution Plan's
status log for 2026-11-02); revisit once F3/F7/F9 are fixed and a second dry-run passes.

**Implementation note (2026-11-02, after the adversarial review — Build discipline rule 7).** A
fresh-context reviewer probed the working tree with throwaway tests, `swiftc -typecheck`, and a Swift
harness that compiles the real `PrintExporter.swift`. It confirmed **no defect in shipped behaviour**
and could not falsify I1–I5 (I3 by harness: 6 and 46 pages, zero blank, "Page N of M" on every page,
per-page text identical to the unstamped output; `runModal(for:)` on the off-screen window returns
immediately and `didRun` arrives asynchronously). Three plausible weaknesses, all fixed before release:

1. **The export busy guard had a gap during the save panel** — `current` was set only after the panel
   returned, so a second Export… while the sheet was up would queue a second sheet and orphan the first
   job's window. A `busy` flag now covers the request from acceptance to `finish` (cancel included).
2. **`callBridge` passed arguments in sorted-name order**, which would have broken any two-argument row
   (`exportFinished(message, status)`); latent — every row is 0- or 1-arg — but `MenuAction.args` is now
   an ordered `KeyValuePairs` and the body is built in declared order.
3. **`stampPageNumbers` is not rotation-safe** (a `/Rotate 90` page would be clipped). Not reachable:
   WebKit's print output is always unrotated with an origin-anchored media box. Recorded as a known
   limit in the function's doc comment rather than engineered around.

Nits taken: the three "load-bearing" comments in the exporter (print-view frame, `orderBack`, settle
delay) overclaimed — the harness paginated correctly without each of them on this macOS — so the code
is kept defensively and the comments say so; the wiring test now requires every `.action(MenuAction(`
row to parse (a row split across lines can no longer vanish silently once the table grows) and checks
that `newTopic` rows pass a real topic type; the shortcut category constant lives with the shortcuts
and is re-exported by the bridge; the menu-bridge effect no longer re-registers on every keystroke
(`handlePrint` and the replace check depend on the fields they read, not the whole tab); About shows the
version only (the bundle's build number is never bumped). Not changed: `openLocalFile` reads UTF-8
only (UTF-16 gives an accurate alert); the `.dita` UTType is a dynamic type, so the open panel filters
`.dita` and `.xml` but not `.ditamap` (maps are unsupported anyway).

**Amendment (v1.4.2, 2026-12-10) — the print callback runs on AppKit's thread.** On macOS 27.2.1 Export as PDF stopped the app every time (two identical crash reports, `EXC_BREAKPOINT`, "Must only be used from the main thread"). `NSPrintOperation.runModal(for:delegate:didRun:)` runs a web view's print job on a thread of its own and calls `didRun` there; the callback went on to hide and close the hidden print window (`finish`) and to call the JS bridge, both main-thread-only. Decision 6 is unchanged except that `printOperationDidRun` now does nothing but `DispatchQueue.main.async`, and everything it did before (reading `current`, checking the temporary file, the PDFKit page-number pass, `finish`, the report to the web app) runs inside that hop. The code had not changed since v0.14.0; the stricter check is the new macOS's (inferred: no earlier crash report exists to compare). Pinned by `tests/print-exporter-threading.test.ts`, a source-wiring check (the Swift shell has no unit harness): the callback's only statement is the main-queue hop, and it never names `finish`, `report`, `orderOut` or `close` outside it.

## ADR-017 — The workbench: activity bar, side panel, an XML split and a metadata panel column, one layout state

**Date:** 2026-11-17 · **Status:** Accepted (shipped in v1.1.0, 2026-11-17 — Execution Plan — UI Overhaul, Session 1: FR-070, absorbing FR-054 and FR-069; mock approved by Kiryl the same day after two rounds; see the implementation note at the end)

**Context** — At v1.0.0 the app's chrome is a 64 px header (brand, a sync indicator, and two dropdowns:
File Options and Heretto), a 34 px tab bar, and a two-pane split (visual editor, XML pane) whose XML
side is open by default and collapses to a 36 px strip. Every document command lives in the two
dropdowns (and, since ADR-016, in the native menu); Heretto browsing is a modal; there is no place for
a view (Map, Search, Source Control) or for per-topic metadata. Kiryl's brief (2026-11-16, four VS Code
screenshots) asks for a VS Code-style **activity bar** and **side panel**, the Heretto connection and
Settings at the bottom of the rail, the **XML pane closed by default**, and a right-hand place for
editable metadata; the fourth brief (2026-11-17, Photoshop) makes the right-hand place a **column of
stackable aspect panels** behind a 36 px rail of icons; the second brief reserves a **Sessions** slot
in the rail for FR-078. Round 2 of the mock (2026-11-17) changed one thing: **the XML is not one of
the stacked panels** — it rolls out as its own split covering half the screen, draggable left and
right, exactly as today's pane does, while the metadata icons open a separate stacked column beside it.
Six later sessions mount into this layout, so the model has to be right once. The architectural trigger
fires: a new layout model, a new state owner, a retired surface (the header dropdowns), a changed
default (the XML pane), and new native menu rows. `dita-architect.tsx` (1,633 lines) and `Toolbar.tsx`
(777) hold the layout today; FR-054 (a persistent folder tree) was refused for want of an ADR; FR-069
asked to retire the File Options dropdown in the native app.

**Decision**

1. **The layout is seven regions, left to right and top to bottom, owned by one hook.** A 34 px
   **title row** (brand + version pill + the tab strip; the old 64 px header and the separate tab bar
   are gone) above a main row of: **activity bar** (48 px) · **side panel** (200–480 px, default 280)
   · **editor column** (the per-tab Lexical stack, unchanged inside: toolbar, the Heretto context bar
   until Session 5, page, status bar) · **XML split** (a percentage of the editor-plus-XML width,
   20–85, default 50) · **metadata panel column** (240–600 px, default 360; the open aspect panels
   stacked vertically with draggable dividers) · **right rail** (36 px: XML, then Topic, Heretto,
   Prolog, Conditions, Links, AI). `hooks/useWorkbenchLayout.ts` owns every piece of that state —
   `activeView`, `sidePanelOpen`, `sidePanelWidth`, `panels: Record<PanelId, {open, size}>`
   (`xml`'s size is the split percentage; a stack panel's size is its flex weight), `panelOrder` (the
   stack), `panelColumnWidth`, `railHidden` — persisted as **one versioned object** under
   `dita-architect-workbench` (`{v: 1, …}`). It replaces the unpersisted `codeEditorCollapsed` and the
   `ditaSplitWidth` key (migrated once: the stored left-pane percentage becomes `100 − n` for the XML
   split, then the old key is removed). Session 3's settings store (ADR-018) will absorb this object;
   until then it is the second of the app's persisted objects, and the only layout one.
2. **The XML split and the metadata stack are different things on one rail.** The XML icon (and `⌘\`)
   toggles the split; a metadata icon toggles its panel in the stack. Both may be open at once (Kiryl:
   "it can look messy, but it's not intended to be used this way"); nothing in the model prevents it
   and nothing in the UI encourages it. Collapse parity with today's pane (Kiryl, 2026-11-17): the
   split closes from its rail icon, its close control, `⌘\`, or a divider dragged below its minimum;
   a stack panel closes from its rail icon, its close control, or a divider dragged below 120 px. A
   closed XML split keeps its Monaco editors **mounted** (the column is hidden, not unmounted), so a
   reopen restores cursor, scroll, undo stack and width with no re-parse — as the 36 px strip does
   today. **Toggle Right Rail** (`⌥⌘\`, View menu, bridge method) hides the rail for a full-width
   page; hiding it closes every panel and the split, and `⌘\` while hidden shows the rail and opens
   the split.
3. **Everything right of the editor is closed by default, and no load path opens it.** Opening a topic
   from Heretto, a local file, the API (`loadContent`), the dev-server queue, or a template leaves
   every panel exactly as it was (W2). The one exception is the rule that **a staged proposal is never
   invisible**: when `pendingReview` is set on the active tab, the hook opens the XML split (where the
   `ReviewBar` and `DiffViewer` live, ADR-008) and a tab whose review is pending shows an amber badge in
   the tab strip and in Open Editors (W3); clearing the review leaves the split as the author left it.
   Session 5 moves the review's home to Source Control; until then this is the rule.
4. **The header's two dropdowns are retired (FR-069, widened).** Their commands are reachable by
   command set, not by surface (ADR-016's Gate 3 wording): in the native app through the menu bar,
   which gains the rows it lacked — `Convert Topic Type…` (File), `Connect a Map…` / `Reload Map` /
   `Disconnect Map` (File, moved from the dropdown), a **View ▸ Panels** submenu (one toggle row per
   panel, XML included, each a `togglePanel(id)` call with the id as the row's argument, plus
   `Toggle Right Rail`), and **View ▸ Explorer / Search / Map / Source Control** (`⌘1`–`⌘4`,
   `focusView(id)`); in the browser (port 3000, no menu bar) through the Explorer view's `…` menu
   (New Topic, Open Local File, Open from Heretto, Save to Heretto, Save Local Copy, Replace, Export as PDF, Convert, Connect a
   Map, Keyboard Shortcuts). The Heretto dropdown's second job — the connection indicator — moves to
   the rail's connection icon (decision 6). The header's "Last update" indicator moves to the editor's
   status bar. ADR-016 decision 1's sentence "the Heretto dropdown stays in the header permanently" is
   superseded by this decision; the placement rule itself stands.
5. **The Explorer view is FR-054's tree, built in the side panel.** FR-054 excluded a persistent
   sidebar for want of an ADR; this is that ADR. The view has an **Open Editors** section (every tab:
   dirty dot, pending-review badge, close on hover; click activates) above a lazy folder tree rooted at
   `rootUuid`: a folder is listed on first expand only, through `herettoFolderCache` and the existing
   `parseHerettoFolder`, so a tree with one expanded ten-deep path makes exactly eleven listing requests
   (W5). Clicking a topic calls the existing `handleHerettoOpen` with a search-result-shaped item
   (`path`, `ancestorUuids`) so the tab's `herettoFile` carries the right path and ancestors, through
   the same import-verification flow as the modal. The `HerettoBrowserModal` stays for Save As and
   Replace-target picking in this release (Session 2 shrinks it). Search, Map and Source Control render
   a placeholder view naming the release that fills them, so the rail is complete from day one.
6. **The rail's bottom cluster.** A **Sessions** slot (a traced terminal icon; "No sessions connected";
   FR-078 fills it in v1.6.0), the **Heretto connection** (a grey circle with a grey H when
   disconnected, a green circle with a white H when connected; click opens a popover with the state,
   host, account, root, `Test connection`, `Open Settings…`, and the dropdown's commands — Open from
   Heretto, Save, Replace, Disconnect), and **Settings** (a menu: Settings…, Keyboard Shortcuts, What's
   New, and — until Session 3 — the Theme and Syntax theme pickers). `HerettoStatusModal` is split into
   the popover and a `HerettoCredentialsForm` the modal keeps hosting (Session 3's Settings modal takes
   the form over). Popovers and menus share one `Popover` component (click outside, Escape, arrow keys,
   `role="menu"`, focus returned to the opener), which also replaces the Toolbar's hand-rolled Insert
   Link / Insert Table overlays (the BACKLOG note under BUG-52), since the Toolbar is being split anyway.
7. **Shortcuts fire from one place per run mode.** In the native app the menu bar owns `⌘1`–`⌘4`,
   `⌘\` and `⌥⌘\` (key equivalents are consumed before the web view sees them); in the browser the
   hook installs the same bindings on `window`. The hook never installs them under `dita:`, so a key
   cannot fire twice. All of them are in `constants/keyboard-shortcuts.ts` and the wiring test
   (ADR-016 I2) checks them against the Swift table.
8. **Extraction, not accretion.** The title row, the XML pane (toolbar, per-tab Monaco stack, footer,
   error panel) and the rail components move out of `dita-architect.tsx` into `components/workbench/`
   (`TitleBar`, `ActivityBar`, `SidePanel`, `views/*`, `XmlSplit`, `PanelColumn`, `RightRail`, the
   popovers); `MonacoDitaEditor`, `SyncManager`, the per-tab `LexicalComposer` show/hide loop and the
   serializer are untouched (W6).

**Invariants** (the plan's W1–W7; tests first)

- **W1** Layout state round-trips through `localStorage` and restores on launch: active view, side
  panel open/width, each panel's open state, size and order, the column width, `railHidden`. A corrupt
  or missing value falls back to the defaults (Explorer, 280 px, every panel closed, rail shown) with
  no exception; an unknown panel id in stored state is dropped; the legacy `ditaSplitWidth` migrates.
- **W2** Every load path — `loadContent`, the dev-server queue, Heretto open/refresh, a local file, a
  template — leaves every panel in its current state and never opens the XML split.
- **W3** `pendingReview` on the active tab opens the XML split; on a background tab it badges the tab
  instead; clearing it leaves the split as the author left it.
- **W4** Every command the two retired dropdowns offered is reachable in both run modes: the native
  rows (wiring test extended with Convert, the Panels submenu, Toggle Right Rail, the four view rows,
  the map rows) and the Explorer `…` menu under `http:`; the header renders without either dropdown
  under both `dita:` and `http:`.
- **W5** The Explorer fetches a folder only on first expand, through `herettoFolderCache`; one
  expanded ten-deep path is exactly eleven listing requests (fake tenant).
- **W6** Nothing here changes the serializer or the round-trip contract: corpus, R1 and the edit fuzz
  unchanged.
- **W7** Collapse parity: each close gesture closes the split (or panel) and leaves only the rail; a
  reopen restores the persisted width and the same Monaco instance (no remount, no re-parse); Toggle
  Right Rail hides and shows the rail with every panel forced closed; all of it survives a relaunch.

**Consequences** — The app gets the frame every later session needs (views, panels, a rail slot for
sessions) and loses two dropdowns and 30 px of header. Costs, named: the XML pane is no longer visible
on open, so the first-run coach mark and the "Press Ctrl+Enter to sync" hint matter more (both stay);
the Heretto context bar above the page is now the second Heretto surface (bar + rail icon) until
Session 5 retires it; the Explorer's lazy tree duplicates nothing but shares the five-minute folder
cache with the modal and the image resolver, so a folder renamed in Heretto shows stale for up to five
minutes in all three; a user who relied on `⌘\` to toggle today's pane finds the same key doing the
same thing; the layout object is a second persisted object until ADR-018 folds it in.

**Alternatives considered** — **(A) XML as one of the stacked panels** (the plan's wording until the
mock's round 2) — rejected by Kiryl: the XML is a working surface the author reads alongside the page,
half the screen wide, not a 360 px aspect panel. **(B) Keep the header dropdowns in browser mode only**
— rejected: two chromes to maintain and test; the Explorer `…` menu is the one browser-mode surface.
**(C) Unmount the XML column on close** — rejected: W7 (Monaco state) and today's behaviour; the cost
is one hidden column. **(D) Several `localStorage` keys** (one per layout field, as the app does
today) — rejected: seven keys that must be validated together are one object; ADR-018 will fold it
into the settings store. **(E) A side-by-side pair of right trays** (the plan's first wording) —
superseded by the fourth brief's N panels. **(F) Build the tree inside the browser modal** (FR-054 as
filed) — rejected: the brief asks for a persistent Explorer; the modal shrinks in Session 2.

**Implementation note (2026-11-17, after the adversarial review — Build discipline rule 7).** A
fresh-context reviewer read the ADR and the whole diff, wrote 17 throwaway tests (all deleted), and
could not falsify W1, W2, W5, W6, W7 at the component level, decision 5's open-topic shape, or decision
7 (one `⌘\` handler, nothing installed under `dita:`). It found **one defect and four weaknesses**, all
fixed before release and each pinned by a test:

1. **W4 was false in browser mode:** `Reload Map` and `Disconnect Map` had native rows but no browser
   surface. The Explorer `…` menu now shows them while a map is connected and labels the connect row
   "Connect a different map…" then, as the retired dropdown did.
2. **W3 tracked a boolean, so switching between two tabs that both held a review (after closing the
   split on the first) opened nothing.** The hook now keys the edge on the reviewing tab's id
   (`activeReviewKey`): a new reviewing tab opens the split; the same review closed by the author stays
   closed; going back to a plain tab changes nothing.
3. **`⌥⌘\` in the browser compared `e.key` only**, which Option can change on some layouts; the handler
   also accepts `e.code === 'Backslash'`.
4. **The Settings menu's Theme / Syntax theme sub-pages dropped keyboard focus** when their content
   swapped; `Popover` takes a `focusKey` and refocuses the first item when it changes.
5. **Layering:** `Popover` sat above the shared `Modal` and both answered Escape. The popover is now
   `z-40` (below the Modal's `z-50`, above the title row and the editor toolbar) and ignores Escape while
   an `aria-modal` dialog is open, so the modal closes first.

Nits taken: the coach mark and the content-model modal said "XML pane"; both now say "XML split (⌘\
opens it)". The legacy `ditaSplitWidth` is honoured even when the new workbench object is corrupt (it
was discarded before), and the parser carries a comment that a v2 shape belongs to ADR-018. Recorded,
not changed: the Insert Link / Insert Table dialogs no longer close on a backdrop click (the shared
Modal never did; Escape and Cancel do, like every other dialog); the Explorer `…` menu also renders in
the native app (a second route to Convert and the map rows, which ADR-016's command-set rule allows);
Monaco's scroll position across a hide/show is the one W7 claim only the native click-through settles.


---

## ADR-018 — Appearance profiles as data, and one versioned settings store

**Date:** 2026-11-19 · **Status:** Accepted (shipped in v1.3.0, 2026-11-19 — Execution Plan — UI Overhaul, Session 3: FR-073 + FR-074; mock approved by Kiryl 2026-11-19 with every default; see the implementation note at the end)

**Context** — At v1.2.0 the look of the app is two names: an app theme (one of six `[data-theme]` blocks
in `index.css`, 63 custom properties each, the dark block on `:root`) and a Monaco syntax theme (one of
seven token palettes in `MonacoDitaEditor.tsx`, whose editor background comes from a separate per-theme
table, `bgColors`). They are chosen in four places that must agree: the Toolbar's theme dropdown, the
XML split's syntax dropdown, the Settings gear's two sub-pages (ADR-017 decision 6, "until Session 3"),
and the native View menu's two submenus, whose check marks come from a `ditaUi` script-message push
(ADR-016 decision 5) because the menu cannot ask the web app synchronously. A writer cannot change one
colour; P3-46 (an Altitude palette) was rolled back on visual grounds and would have needed a CSS block
and five code sites. Preferences are seven loose `localStorage` keys, each read and written where it is
used: `ditaWordWrap`, `ditaSplitWidth` (already migrated into the workbench object by ADR-017),
`dita-architect-theme`, `dita-architect-syntax-theme`, `dita-architect-last-seen-version`,
`dita-architect-workbench` (ADR-017's layout object, "until ADR-018 folds it in") and
`dita-architect-coach-sync-hint`. Heretto credentials are edited in a "Heretto Status" modal. Kiryl's
brief asks for appearance profiles in a modal ("create their own personalised appearances, or load from
defaults"), migrating the existing themes, and for Settings at the bottom of the rail. Facts found while
shaping (2026-11-19): two of the 63 variables are not colours (`--editor-page-shadow` is a box-shadow,
`--editor-page-border` a border shorthand) and many colours are `rgba()`; `data-theme` sits on the app's
root `<div>`, so the two portalled `+` menus (`InsertElementMenu`, `InsertElementPlugin`, rendered into
`document.body`) have never received a non-dark theme; six built-ins cannot represent the 42 stored
theme × syntax pairs one-to-one. The architectural trigger fires: a new data model, a persisted-state
contract change, a changed native menu surface, and a changed API field.

**Decision**

1. **A profile is one look, as data.** `AppearanceProfile = { id, name, base: ThemeName, syntaxTheme:
   SyntaxThemeName, overrides: Partial<Record<AppearanceVar, string>>, builtIn }` in
   `lib/appearance.ts`. The syntax theme is part of the profile (Kiryl, 2026-11-19). The six themes are
   six **built-in profiles** (`builtin:<theme>`), read-only, never stored, so an app update can improve
   them; Light pairs with Daylight and the other five with Material. A built-in may also be a **palette**:
   a theme plus overrides, with no CSS block of its own (v1.3.0 ships one, **Warm paper** = Light plus
   four colours, Kiryl's pick from the mock, 2026-11-19). Custom profiles are stored; the
   only way to make one is **Duplicate** (from a built-in or another profile) or **Import**. The app's
   theme names, labels and descriptions and the syntax theme list move to `lib/appearance.ts`, their one
   home (the Toolbar and Monaco import them).
2. **The variable registry is the contract.** `constants/appearance-vars.ts` lists the 63 variables, each
   with a label, a group (App chrome · Editor canvas · Body element bars · Toolbar and status bar · Notes
   · Topic badges · Validation · Scrollbars) and a kind (`color`, `shadow`, `border`). A drift test (A1)
   asserts the registry equals the `:root` block of `index.css` and that every `[data-theme]` block
   defines exactly that set. Adding a variable to the CSS without the registry, or the reverse, fails.
3. **Applying a profile is `data-theme` plus inline custom properties, on `<html>`.** `applyProfile`
   sets `data-theme = base` on `document.documentElement`, removes every registry variable from its
   inline style, then sets the profile's overrides; an override wins over the base by the cascade and
   `index.css` is untouched. It runs once before React renders (no flash of the dark theme) and on every
   change. Moving the attribute from the app's root `<div>` to `<html>` gives `body` and the portalled
   menus the theme too (a latent bug fixed in passing); `body`'s hard-coded dark colours become the
   variables. Monaco receives `{ base, syntaxTheme }` as today; overrides do not reach the XML split's
   background, and custom Monaco palettes are out of scope (Kiryl, 2026-11-19; filed as an FR).
4. **Values are checked before they are applied, stored or imported.** A colour value must be a hex
   colour, `rgb()`/`rgba()`/`hsl()`/`hsla()`, or `transparent`; a shadow or border value must use only
   the characters those grammars need, and `url(`, `expression(`, `;`, `{`, `}`, `<` and `\` are refused
   anywhere. The editor's colour picker writes hex and keeps an existing alpha (`#rrggbb` + the old
   alpha → `rgba()`).
5. **Export and import are a JSON file with a fixed shape.** `{ "format": "dita-architect-appearance",
   "version": 1, "name", "base", "syntaxTheme", "overrides" }`, keys in that order, overrides in registry
   order, two-space indent, trailing newline, so export → import → export is byte-identical (A4). Import
   refuses the whole file, naming every problem, when the format or version is wrong, the base or syntax
   theme is unknown, a value fails decision 4, or **an override names a variable this version does not
   have** — never a silent drop. An imported or duplicated name that is taken gets " 2", " 3", ….
6. **Deleting the active profile falls back to its base's built-in.** A stored `activeProfileId` that
   names nothing (a profile deleted elsewhere, a corrupt store) resolves the same way, or to Dark when
   even the base is unknown (A3).
7. **One versioned settings store.** `lib/settings.ts` owns one `localStorage` value,
   `dita-architect-settings`: `{ version: 1, workbench, appearance: { activeProfileId, profiles },
   editor: { wordWrap, openXmlTrayOnLoad, showSyncHint }, lastSeenVersion }`. Each slice is parsed on
   its own and a bad slice falls back to its defaults without touching the others; the layout slice is
   ADR-017's object, parsed by `parseStoredLayout` as before. Consumers keep their own React state and
   write their slice through `updateSettings`. The connected map (`dita-architect-connected-map`) is
   **not** a setting: it is session state owned by `useKeyRegistry` (ADR-013) and stays where it is.
8. **The seven legacy keys migrate once, in one function.** When the store is absent, `migrateLegacy`
   reads them all and builds the store: the theme through `resolveStoredTheme` (the `geotab → navy`
   rule kept, garbage → Dark); the syntax theme validated, a missing one taking the base's built-in
   pairing; **the pair lands on the built-in that matches it, or else on a migrated custom profile of
   exactly that pair** (named "Nord, Dracula XML"), so nothing a writer sees changes (Kiryl, 2026-11-19);
   `ditaWordWrap === 'true'`; the coach mark's key present → `showSyncHint: false`; the last-seen
   version; the workbench object (with the legacy `ditaSplitWidth` rule ADR-017 defined). The legacy
   keys are removed only **after the store was written and read back**; a second run finds the store
   and does nothing (A2). A user who never changed anything lands on Dark with Material, as today.
9. **Settings is a modal with five pages; Appearance is a drawer.** The gear menu becomes Settings… ·
   Appearance… · Keyboard Shortcuts · What's New (the theme sub-pages go). The **Settings modal**
   (shared `Modal`, dimmed) has General (Open the XML split when a topic opens — off by default, the
   opt-out for ADR-017 decision 3 — XML word wrap, Show the sync hint, Restore defaults), Appearance (the
   active profile and a button to the drawer), **Heretto** (the connection state, Test, and
   `HerettoCredentialsForm`, writing `~/heretto.json` as before; `HerettoStatusModal` is retired and the
   rail's Credentials… and File ▸ Connect to Heretto… open this page), Keyboard Shortcuts (the cheat
   sheet's list, shared with the ⌘/ modal) and About. The **Appearance drawer** is a modal for focus and
   Escape but does not dim: it docks on the right under the title row and leaves the app visible as the
   live preview. Clicking a profile switches to it; edits apply as they are made. The Toolbar's theme
   dropdown and the XML split's syntax dropdown are removed (one home); the split keeps its warning when
   a light syntax theme sits on a dark base, now shown in the drawer.
10. **"Open the XML split when a topic opens" lives in the main component, not in any loader.** When
    the setting is on and a tab id appears that was not there before (any load path: Heretto, local
    file, API, template, new topic), the main component opens the XML split. No loader learns about
    the layout, so ADR-017's W2 wiring test still holds; with the setting off (the default) W2 holds
    behaviourally too.
11. **The native menu loses two submenus and gains two rows.** View ▸ Theme and View ▸ XML Syntax Theme
    go, with their check marks, `MenuAction.Check`, `menuNeedsUpdate`, the `UiState` cache and the
    `ditaUi` message (`lib/native-ui-state.ts` deleted): a fixed table cannot list custom profiles, and
    with no check marks there is nothing to push. **View ▸ Appearance…** (`openAppearance`) and
    **DITA Architect ▸ Settings… ⌘,** (`openSettings`) are added. The bridge's `setTheme`, `setXmlTheme`
    and `getActiveTheme` become `setAppearanceProfile(id)` (400 naming the known ids on an unknown one)
    and `getAppearance()` (the active profile and the list), so the smoke and the API keep a
    programmatic path. `GET /api/status` keeps `theme` (now the active profile's base) and adds
    `appearanceProfile: { id, name }`; `API.md` says so.
12. **Files in and out of the native web view** (added during the build, 2026-11-19: Import and Export
    would otherwise do nothing in the native app, whose `WKWebView` had no UI delegate and no download
    handling). `FileBridge.swift` is the web view's `WKUIDelegate`: `<input type="file">` shows an
    `NSOpenPanel` and hands the chosen file to the page, as a browser does (it does not filter by the
    input's `accept`; Import refuses anything that is not a profile). Export posts `{fileName, text}` to a
    new `ditaSaveFile` script message (`lib/native-file.ts`, the `ditaPrint` pattern of ADR-016 decision
    6), which shows an `NSSavePanel` and writes the text as UTF-8 only where the writer chose; in the
    browser the same call is an ordinary download.

**Invariants** (the plan's A1–A6, plus the store; tests first)

- **A1** Registry ↔ CSS drift (decision 2); applying a built-in leaves no inline custom property on
  `<html>` and sets `data-theme` to its base; applying a custom profile and then a built-in leaves no
  override behind.
- **A2** Migration: each of the six stored theme names × each of the seven stored syntax themes lands on
  the matching built-in or on a custom profile of that exact pair; a stored `geotab` lands on Navy;
  missing or garbage values land on Dark/Material; every legacy key is gone afterwards; a second run is
  a no-op; a store that cannot be written leaves the legacy keys in place.
- **A3** A custom profile with one override renders that variable and every other from its base;
  deleting the active profile falls back to its base's built-in; an unknown stored id resolves the same.
- **A4** Export → import → export is byte-identical; an import naming an unknown variable is refused
  with that name; a bad value, base, syntax theme, format or version is refused with the reason.
- **A5** The native menu wiring test passes with the new rows and no theme submenu; `/api/status`
  reports the active profile; the bridge's two appearance methods answer as decided.
- **A6** Monaco's theme follows the profile on every switch (`monaco-theme-config` and the `theme-*`
  suites retargeted, not deleted).
- **ST1** The settings store: a missing or corrupt value yields defaults with no exception; a bad slice
  does not reset a good one; every legacy key has its own migration test; the credentials form behaves
  as `HerettoStatusModal`'s did (its tests retargeted).

**Consequences** — A palette is a JSON file Kiryl can author (P3-46's unblock condition is unchanged,
but it no longer needs code), and one colour can change without touching the CSS. The app has one
persisted object for preferences instead of seven keys. Costs, named: the two shells' storage is
separate (the native app's `dita://` origin and the dev server's `http://localhost:3000` each have their
own store; export/import is the way across); the native View menu no longer shows which look is active;
an override can make text unreadable, and nothing checks contrast (Reset to base is one click); Monaco's
background keeps following the base only; a custom profile's base can be changed after the fact, which
keeps its overrides on a different palette (every one of them: switching back loses nothing). Stored
overrides that a later version's registry or value check refuses are dropped on read (import refuses
them loudly; the store is tolerant by design), so removing a variable from the registry is a migration
decision for that release. In the browser, two windows on one store sync the appearance slice through
the `storage` event; the layout and editor slices stay last-writer-wins.

**Alternatives considered** — **(A) One `[data-theme]` block generated per custom profile** —
rejected: a stylesheet written at run time is a second CSS source, and inline properties do the same
with no generated code. **(B) Separate theme and syntax choices, as today** — rejected by Kiryl's
decision (one profile = one look); the drawer still lets a profile pair any base with any syntax theme.
**(C) Land every unmatched stored pair on the base's built-in** — rejected by Kiryl: it would silently
change the XML colours of anyone who had paired them differently. **(D) List profiles in the native View
menu** — rejected: the table is fixed (ADR-016 decision 2) and a dynamic submenu needs a second channel
to the shell. **(E) Keep the theme pickers in the Settings modal itself** — rejected: the modal dims the
app, which hides the preview the brief asks for. **(F) Fold the connected map into the store** —
rejected: it is ADR-013's session state, not a preference, and its restore path is already tested.

**Implementation note (2026-11-19, after the adversarial review — Build discipline rule 7 and the
per-minor consolidation pass).** A fresh-context reviewer read the ADR and the whole diff, wrote 14
throwaway probes (deleted), and could not falsify A1 (every `index.css` value passes its own check and
gets a picker; applying clears every registry variable), A4's safety (`url(` in any spelling, `;`,
`!important` refused), A2 (write failure keeps the legacy keys; read-back; second run a no-op), A3, A5,
A6, Gate 3 by command set, W1–W7 or W2. It found **four defects**, fixed and pinned in
`tests/session3-review-findings.test.tsx`: "Changed only" stayed on (and disabled) on a built-in,
hiding every row; the name field kept the typed name after a colliding rename stored "Light 2"; two
user-facing strings sent writers to the retired Heretto Status modal; decision 12 was cited in code but
missing here (added above). **Weaknesses fixed:** two browser windows erased each other's new profiles
(the hook now takes another window's write from the `storage` event); an unreadable store was replaced
with no copy kept (it is now copied to `dita-architect-settings.unreadable` first); an older app
overwrote a newer version's store, dropping its unknown slices (a store with a higher `version` is read
and never written); a base change dropped overrides equal to the new base, contradicting the
Consequences (it now keeps them all); the drawer's overlay started under the title row, so tabs could be
switched or closed behind an `aria-modal` dialog (the transparent overlay now covers the whole window);
a typed name was lost when Escape closed the drawer (closing commits it); an unknown stored syntax theme
migrated to the Light pairing instead of the Material v1.2.0 showed; switching Settings pages refilled
the credentials form, discarding typed values (once per opening now); `#rrggbbaa` had no picker.
**Recorded, not changed:** with "Open the XML split when a topic opens" on, closing the last tab (which
makes a fresh one) also opens the split; Import ignores unknown top-level keys; the profile list's
options are buttons without arrow-key navigation; a non-string `lastSeenVersion` reopens What's New.
Consolidation items are BACKLOG debt rows ("ADR-018 debt").

**Amendment (2026-11-19, v1.3.1 — FR-082).** Decision 1's "the only way to make a custom profile is Duplicate
or Import" is amended: **a built-in can be edited, and the edit becomes a custom profile when the writer
says so.** The first change to a built-in (a colour, the base, the syntax theme) starts a **draft**: a
custom profile named "<built-in> (edited)", held in memory by `useAppearance`, applied live and shown as
active, but never part of the stored slice (so a relaunch never sees one, and the built-in is never
changed, which is decision 1's reason). The pure model is unchanged and still refuses an edit to a
built-in; the hook makes the draft copy first. Leaving the draft (Done, Escape, another profile, Duplicate,
Import) asks **Save as new profile** (named, "<built-in> custom" by default, unique-ified as every name is;
the new profile becomes active) / **Discard changes** (the app returns to the stored active profile with no
override left on `<html>`) / **Cancel**; the drawer drops the draft when it unmounts by any other route.
Selecting a profile through the bridge (`setAppearanceProfile`) also drops a draft. Editing a custom profile
keeps saving in place. Invariants: `tests/use-appearance-draft.test.tsx` (the draft, save, discard, no-leak,
relaunch) and the FR-082 block of `tests/workbench/appearance-drawer.test.tsx` (the prompt through the real
drawer).


---

## ADR-019 — Metadata as aspect panels over one form model; the Heretto metadata write path

**Date:** 2026-12-03 · **Status:** Accepted (v1.4.0, Execution Plan — UI Overhaul, Session 4a: FR-075 slice 1 plus the Links panel; mock approved by Kiryl with every default; the adversarial review's findings are in the implementation note at the end. Session 4b, v1.4.1, amends this ADR with the document-splice contract for the Topic, Prolog and Conditions panels.)

**Context** — At v1.3.1 the right rail has six metadata icons (ADR-017) whose panels are placeholders. A topic's Heretto metadata (its status, Product and the tenant's custom fields, plus what Heretto computes: validity, word count, checksum, last modified by, owner, lock holder, open comments) is invisible in the app; changing a status means leaving for Heretto's UI or `headless-heretto set-meta`. Nothing in the app shows where a topic is used. Facts read from the live tenant on 2026-11-20 (read-only probes; the sandbox topic and one public map; nothing written):

- The file resource (`GET /rest/all-files/{uuid}`) is the only place metadata can be read: `GET …/metadata` answers **501**. The resource carries every `<meta name>` (31 on the sandbox topic, values padded with whitespace, empty fields present), `owner` as a child element, and `created` / `last-modified` as attributes (epoch ms).
- `GET …/lock` answers `<lock />` when nobody holds it, and `<lock locking-user="…"/>` when someone does (headless-heretto's `parse_lock`).
- `GET …/links/inbound` answers `<incoming-links target-…><link source-file-id source-file-uri link-target/>…`; the link target is empty for a map reference and an element id for an xref; nothing names the source's type. `GET …/links/dependencies` answers `<dependencies><resource id relative-uri checksum/>…`, the file itself included, images included. **An unknown UUID answers 200 with an empty body** on both.
- One search request with `facetRequests` returns counts for **every indexed field** (`facetResults` keyed `field` + `ezd_facet_path_separator` + `value`), whatever fields were asked for. That gives the tenant's field names and their values in one call. `status` has nine values today (`draft`, `in_progress`, `sme_review`, `tw_review`, `approved`, `ready_publish`, `published`, `new`, `archived`), not the three the plan assumed. There is no tags field.
- headless-heretto (2026-11-12/13, live-tested) records that `PUT …/metadata` merges (an unsent field survives), accepts any name (a typo creates a stray field), leaves the content checksum unchanged, and that Heretto keeps no history of API writes; its `set-meta` rules are the reference for this ADR.

The architectural trigger fires: a new Heretto write path, a new route in both shells, and a shared form model every metadata panel renders from.

**Decision**

1. **One form model.** `lib/metadata-panels.ts` describes a panel as sections, each a list of fields `{ key, label, kind: text | select | date | tokens | readonly, value, original, source: heretto | document | computed, options?, suggestions? }`. A generic renderer (`components/workbench/panels/PanelForm.tsx`) draws any model; edits go back through the model's own `onEdit(field, value)`. **No panel component imports `fetch` or touches `xmlContent`** (MD5, a source test). The `source: document` kind and its writer interface exist from v1.4.0, exercised by a test-only field, so Session 4b adds writers and fields without changing the model or any component.
2. **Metadata lives in its own per-tab hook, not on `herettoFile`.** `hooks/useHerettoMetadata.ts` holds, per tab, the record read from Heretto, the draft of unsaved edits, and the last save's outcome. It loads when the Heretto panel is open on a Heretto-backed tab, on Reload, after a metadata save, and after a content save of that tab (Heretto moves `last-modified` and the checksum). **No loader gains a fetch**, so ADR-017's W2 and every existing load path are untouched, and a metadata save cannot move `xmlContent`, `savedXmlRef` or a dirty flag (MD3) because it never calls `setTabs`. *(This replaces the plan's "`herettoFile` grows `metadata`". Session 5 reads who last saved through the same hook.)*
3. **Which fields show.** The Fields section is every `<meta>` the file has that Heretto lets you set, under the name as the tenant spells it, `status` first, then set fields in the file's order, then the empty ones under "Not set". The Computed section is read-only and shows everything else. The protected set is headless-heretto's: `checksum`, `normalized-checksum`, `lock-owner`, `char-count`, `word-count`, `is-valid`, `dita-class`, `dita-domains`, `validation-err-msg`, `document-valid-md-field`, `num-open-comments`, `content-type`, `title`, and any name starting `__` or `original-template-`. `status` is a select over the tenant's live values, always including the file's current value.
4. **Add field.** Names must match `[A-Za-z0-9_.:-]+` and must not be protected. The suggestions are the tenant's field names from the facet response (decision 9), minus protected names and the search index's own fields (`owner`, `mime_type`, `needs_attention`, `quality`). A name that differs from one of the file's fields only by case is refused, naming the existing field. A name no file uses yet is allowed after a warning that a typo creates a stray field (headless-heretto's `--allow-new`, made a visible choice).
5. **Saving is its own Save.** "Save metadata" in the panel, never `⌘S`. `lib/heretto-metadata.ts` `saveMetadata` runs, in order, and stops at the first refusal with nothing sent:
   1. read the file again (`fresh`);
   2. **lock:** refuse if `fresh`'s `lock-owner` or the lock endpoint names anyone other than the signed-in account (case-insensitive); an unreadable lock answer refuses too ("lock state unknown"); your own lock does not block, because a metadata write does not touch the content a lock protects;
   3. **only changes:** the fields whose draft value differs from `fresh`; none means "Nothing to change" and no request (so a field someone else set to exactly your value is not a conflict);
   4. **changed since loaded:** refuse if a changed field's value in `fresh` differs from its **base**, the value Heretto had when you started editing it, naming the field, its new value and `__last_modified_by`; the refusal offers **Save anyway**, which re-runs with that check off for exactly those fields. The automatic reload after a content save keeps each base, so it cannot hide a colleague's change under your draft; your own Reload, which shows you Heretto's values, takes them as the new base;
   5. **backup:** `POST /metadata-backup {uuid, metadata: fresh}` (decision 7); if it does not answer `ok`, nothing is sent;
   6. **send:** `PUT …/metadata` with `<metadata><meta name="…">…</meta></metadata>`, names and values escaped;
   7. **read back** up to three times, one second apart, until every sent value is present. If never, the outcome is **Not confirmed** (it may still have applied), naming each missed field, the value expected, the value found and `__last_modified_by`, with the backup path (MD2). A failed read is the same outcome with "could not read it back".
   8. **fields you did not name:** compare every other settable field with `fresh`; any that moved is reported (most likely someone else at the same moment) with its before and after values and who last modified the file; nothing is restored automatically.
   A computed field is never sent; an unchanged field is never sent (MD1).
6. **Unsaved metadata** is per tab and survives switching tabs. Closing a tab that has some asks first, through the existing close confirmation; so do Disconnect and Replace, which point the tab away from the file the edits belong to. Any other way a tab loses its file says the edits were discarded. A save still running when its tab closes reports its outcome as a notification. The rail's Heretto icon carries a dot while the active tab has some.
7. **Backups** are one JSON file per save, `~/Library/Application Support/DITA Architect/backups/<uuid>/metadata-<UTC stamp>.json`, in headless-heretto's shape `{uuid, saved_at, metadata}`, so either tool can read the other's. A new route, `POST /metadata-backup`, writes it in both shells: the native scheme handler (`DITASchemeHandler.swift`) and the dev server (`vite.config.ts`), loopback-only like `/heretto-credentials`, the UUID checked against `[A-Za-z0-9-]+` before it names a folder, answering `{ok: true, path}`, or `{ok: false, error, status}` with 400 for a wrong request and 500 when the disk refused. The dev server's route also answers only the exact path, takes `application/json` only (so a cross-site page cannot reach it without a CORS preflight, which it never answers) and caps the body at 1 MB. A wiring test keeps the two shells' route, folder and shape equal. There is no one-click undo in v1.4.0; the outcome shows the earlier values and the path.
8. **Links** (`lib/heretto-links.ts`, `hooks/useHerettoLinks.ts`): Used by from `…/links/inbound`, Depends on from `…/links/dependencies`, nothing else (MD7). A row's kind is read from its file name (`.ditamap` a map, an image extension an image, `.dita`/`.xml` a topic); a path is shown without the repository prefix; the file itself is marked "this file" and is not a link. Loaded when the panel opens on a Heretto-backed tab, cached per tab, refreshed by a button. A non-200, a network failure, an empty body or anything that is not the expected element is **"Could not check"**, never an empty list. A row opens through `openHerettoFile`, the same door as the Map and Search views.
9. **Tenant fields** come from one search request per session (`lib/heretto-fields.ts`): zero rows, scoped to the content root, through Session 2's `/heretto-search` proxy. If it fails, `status` offers only the current value plus the plan's three, Add field offers no suggestions, and the panel says so.
10. **A tab that is not in Heretto** keeps the Heretto and Links icons on the rail; the panels explain why they are empty and offer Save As to Heretto. Topic, Prolog and Conditions keep their placeholders, which now name v1.4.1.

**Consequences** — The app can change a topic's status and the tenant's fields with headless-heretto's safety rules, and shows where a topic is used (P3-43's premise, "Heretto has no reverse-reference API", no longer holds; re-check it). Metadata writes get a local backup trail in the same shape headless-heretto keeps. The panels are a second Heretto write path, so the fake tenant grows metadata, lock and links answers. The facet behaviour (every field returned) and the empty-200 answer are observed, not documented; a Heretto release could change either, and the panel degrades to fewer suggestions or "Could not check".

**Honest exclusions** — no workflow semantics on `status` (the API runs none); no folder metadata; `title` and `content-type` are not editable here (they come from the topic); no one-click undo of a metadata save; no metadata for a tab that is not in Heretto.

**Implementation note (v1.4.0, 2026-12-03).** Tests first: `tests/heretto-metadata.test.ts` (33), `tests/heretto-links.test.ts` (20), `tests/heretto-fields.test.ts` (8), `tests/metadata-panels.test.ts` (7), `tests/metadata-backup.test.ts` (13), `tests/use-heretto-metadata.test.tsx` (10), `tests/workbench/metadata-panels.test.tsx`, `tests/workbench/metadata-wiring.test.tsx` (9), and the fake tenant grown to answer metadata, locks, links, a merging PUT and the backup route. A read-only browser smoke against the live tenant (the sandbox topic and a topic four maps and a warehouse use) confirmed the nine live statuses, the eleven settable fields, the computed values, the close question, the case-clash refusal, Used by with link targets, Depends on with the file itself first, a row opening through the import check, and the backup route. **The fresh-context adversarial review found five defects, all fixed and pinned in `tests/session4a-review-findings.test.tsx`:** (1) the reload after a content save replaced the record a draft was compared against, so a colleague's change in between could be overwritten without the stale refusal (each drafted field now keeps its base; a mutation check confirmed the test fails without the fix); (2) Disconnect and Replace dropped unsaved metadata, and a save finishing after its tab closed lost its outcome; (3) the Heretto panel was not keyed by tab, so a half-filled Add field could land in another tab's draft; (4) an edit made while a save ran was wiped with the saved draft, and Add field stayed live while saving or locked; (5) the tenant's fields were requested again on every panel opening. Weaker points fixed: a failed read-back no longer erases an earlier readable one; the ordering of decision 5's steps 3 and 4 is now stated; the dev route's exact path, JSON-only rule and size cap; the two shells' statuses and JSON escaping made equal and the parity test widened to the stamp and date formats; a dependency row's relative path is never used as a folder path; unique row keys; the Add-field check announced politely, the "was" line linked to its field with `aria-describedby`, and the suggestion list no longer claims listbox keyboard behaviour. Recorded as limits (BACKLOG "ADR-019 limits"), not fixed: quitting the native app does not ask about unsaved metadata (true for content too); focus is not moved when Save or the Add-field form disables; a failed tenant-field request is not retried until the next launch; backups are never pruned; MD3 at the main component is a source check, not a render test.

### ADR-019 amendment (v1.4.1, 2026-12-04) — the document panels: Topic, Prolog, Conditions, by byte-exact splice

**Status:** Accepted (v1.4.1, Execution Plan — UI Overhaul, Session 4b, Opus). No separate mock: the three panels use v1.4.0's approved form and look; Kiryl's test at v1.4.1 is the visual check.

**Context** — The three remaining aspect panels edit what lives inside the topic's XML rather than in Heretto. Facts found while building: the parser never reads `<prolog>`, and `constants/dita-content-model.ts` deliberately has no opinion inside it, so the plan's "`isValidChild` checked" cannot place a new prolog child; the corpus (57 topics) has 26 prologs, all Heretto-template-shaped (`author`, `metadata` > `keywords`/`prodinfo` > `prodname`, `vrmlist`/`vrm`, `othermeta`; many empty or self-closing), no `critdates` and no `<audience>` element; `originMap` records a node's body position from the **load-time** document, which goes stale after visual edits.

**Decision**

11. **The splice** (`lib/document-splice.ts`): `scanXml` reads elements and attributes with exact UTF-16 offsets, skipping comments, PIs, CDATA and a DOCTYPE (an internal subset's comments and quotes included), and refuses malformed XML rather than guess. `setAttribute` (keeps the value's quote; adds after the last attribute; removes with its leading space), `setText` (text-only elements; a self-closing one opens; `''` leaves it), `insertChild` (takes a sibling's indentation; opens a self-closing parent) and `removeElement` (takes its line in an indented parent) change exactly those bytes. Text and attribute values are decoded with the five named entities and character references in XML's character range; anything else (a DTD entity, an out-of-range reference) makes the value read-only, never a throw.
12. **The fields** (`lib/document-fields.ts`): a key (`topic.title`, `prolog.keyword.2`, `cond.audience`) is resolved against the **current** XML on every edit, and every edit carries the value the field had when editing began; a different value there now refuses the edit. Every result must scan and must add no content-model violation it did not have (compared violation by violation, not by count). New elements go where DITA 1.3 puts them (`TOPIC_HEAD_ORDER`, `PROLOG_ORDER`, `METADATA_ORDER`, `CRITDATES_ORDER`), each sibling ranked by its **role** from the class attribute's `topic/…` token (a glossentry's `<glossterm>` is its title; it has no short description slot; a `<shortdesc>` inside `<abstract>` is the topic's short description, and none is ever added beside an `<abstract>`). Read-only with the reason: a value holding markup or an undecodable entity; a value spanning several lines (a one-line field would drop its breaks); the whole panel when the root is not a topic (a `<dita>` wrapper). An `id` must be an XML name; its field warns that links point to it.
13. **Committing** (`hooks/useDocumentEdit.ts`): one tab update `{xmlContent, lastUpdatedBy: 'code', syncTrigger + 1}`, so the visual editor re-parses at once and the dirty flag behaves as for an XML-split edit; `savedXmlRef` is never touched. Nothing runs in Suggesting mode (XML → Lexical is suspended) or while a `pendingReview` waits (its base must not move, ADR-008). A document text field commits on blur or Enter and reverts on Escape; a document change while you type does not overwrite your text (the commit is then refused); after a refused or no-op commit the field shows what the document holds; text typed and not committed is committed when the field unmounts (a tab switch, a panel close).
14. **The cut line, taken:** Conditions edits the **root element only**. Finding the caret's element safely needs a block identity that survives visual edits (a change to how `originMap` is built), so that half is **FR-083**.

**Consequences** — The prolog is editable for the first time, and every document-panel edit is provably confined: over the corpus, each edit's diff lies inside the exact span its key names, and an edit plus its revert gives back the original bytes. Each commit is a full re-parse of the visual editor, as Ctrl+Enter is.

**Implementation note (v1.4.1).** Tests first: `tests/document-splice.test.ts` (the scanner agrees with the browser's parser on all 57 corpus topics; each splice's bytes; insert then remove byte-identical), `tests/document-fields.test.ts` (MD4 for every editable field of all three panels over the corpus, span-exact; adds in DITA order on every topic; glossentry roles), `tests/use-document-edit.test.tsx`, `tests/workbench/document-panels.test.tsx` (an unedited open-and-close of every panel over the corpus commits nothing; MD6 with all six panels). Browser smoke 6/6 (a Topic-panel title edit shows in the visual editor and the XML; Add keyword opens a template's `<keywords/>`; normalized conditions on the root; Suggesting mode read-only). The edit fuzz passes. **The fresh-context adversarial review found seven defects, all fixed and pinned in `tests/session4b-review-findings.test.tsx` (two fixes mutation-checked):** (1) a character reference past U+10FFFF threw inside a panel and took down the app; (2) a one-line field dropped a hand-wrapped value's line breaks; (3) a refused or no-op commit left the typed text showing, and the message claimed a refresh that did not happen; (4) the stale check could never fire from the UI (the field's expected value came from the same render as the XML), and a document change silently overwrote typing; (5) a `<shortdesc>` inside `<abstract>` was invisible and typing one made invalid DITA; (6) a `<dita>` wrapper was edited as if it were the topic; (7) typed but uncommitted text was dropped when the field unmounted. Weaker points fixed: the corpus MD4 check now asserts the exact span; violations compared one by one; id syntax and the links warning; a DOCTYPE comment with a quote; read-only text fields are focusable (`readOnly`, not `disabled`) and notes are linked with `aria-describedby`. Limits recorded in BACKLOG "ADR-019 limits".

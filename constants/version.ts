declare const __APP_VERSION__: string;

/** Application version injected from package.json at build time. */
export const APP_VERSION: string = __APP_VERSION__;

export interface ReleaseNote {
  version: string;
  date: string;
  title: string;
  sections: {
    heading: string;
    items: string[];
  }[];
}

/**
 * Release notes for each version, newest first.
 * When shipping a new version:
 *   1. Update `version` in package.json
 *   2. Add a new entry at the top of this array
 */
export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: '1.4.2',
    date: '2026-12-10',
    title: 'Export as PDF no longer closes the app.',
    sections: [
      {
        heading: 'Fixed',
        items: [
          'Choosing `Export as PDF…` ended the app on macOS 27 with no message, every time. The PDF was usually written before the app stopped, but the temporary file was left behind and you were never told it had finished. The export now finishes on the app\'s main thread, the PDF is written to the place you chose, and the app tells you when it is saved.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'ADR-016 amendment. AppKit calls a print operation\'s completion handler on a thread of its own, and the handler closed a window and called the web app from there. It now only hands the work to the main thread. The crash reports from 10 December showed the stack; a source check pins the fix, since the Swift shell has no unit tests.',
        ],
      },
    ],
  },
  {
    version: '1.4.1',
    date: '2026-12-04',
    title: 'Edit a topic\'s own metadata, its title, prolog and conditions, from the right rail.',
    sections: [
      {
        heading: 'New',
        items: [
          'The Topic panel (the page icon on the right rail) shows the topic\'s `id`, type, title, short description and `xml:lang`, and any other attribute on its root element. Until now you changed these in the visual editor or the XML. Change one and press Enter or click elsewhere: the visual editor and the XML show it straight away. A title that holds markup, such as a `<uicontrol>`, stays read-only here; edit it in the editor.',
          'The Prolog panel (the book icon) shows the topic\'s `<prolog>`, which the visual editor never displays: authors, created and revised dates, keywords, product name and version, audience, and other metadata (`othermeta` names and values). Add any of them with its button and remove a repeated one with its ×. The panel creates the prolog, and the `<metadata>` or `<keywords>` inside it, when the topic has none, each in the place DITA expects.',
          'The Conditions panel (the filter icon) sets `audience`, `platform`, `product`, `otherprops`, `props` and `rev` on the whole topic, as space-separated values, and suggests the values the topic already uses. Emptying one removes the attribute. Conditions on the paragraph or element at the cursor are not in this release.',
        ],
      },
      {
        heading: 'How the panels change your topic',
        items: [
          'Every change touches only the element or attribute it names. The rest of the file stays exactly as it was, down to its spacing and how it spells empty elements, so Heretto sees just your change.',
          'A change that would make the XML unreadable, or that breaks DITA\'s rules for where elements may go, is refused with the reason, and nothing changes. So is a change to a field the document has changed since the panel showed it.',
          'In Suggesting mode, and while a change from an API call is waiting for your review, the three panels are read-only and say why. So is a value that spans several lines (edit it in the XML, which keeps its line breaks), and so is a file whose root is not a topic.',
          'A change here makes the tab unsaved like any other edit; save it to Heretto as usual.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'ADR-019 amendment (FR-075, Session 4b). `lib/document-splice.ts` scans the XML for elements and attributes with exact offsets and splices them; `lib/document-fields.ts` builds the three panels on the form model from v1.4.0 and writes their edits, ranking a new element by its DITA role (a glossary entry\'s `<glossterm>` is its title). Asserted over every topic in the test corpus: each edit changes only the bytes it names, and an unedited panel changes nothing.',
        ],
      },
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12-03',
    title: 'See and change a topic\'s Heretto metadata without leaving the editor, and see where the topic is used.',
    sections: [
      {
        heading: 'New',
        items: [
          'The Heretto panel (the cloud icon on the right rail) shows the open topic\'s Heretto metadata. Until now you saw none of it in the app, and changing a status meant opening Heretto. `status` comes first, as a menu of the values your Heretto uses; then every other field the file has, under the name Heretto gives it, with the empty ones under `Not set`. `Computed by Heretto` holds what Heretto works out itself: content type, title, whether the topic is valid, word count, who last changed it and when, owner, lock, open comments and the checksum.',
          'Change a field and it is marked, with what it was beneath it. `Save metadata` saves your changes on their own: it never touches the topic\'s content, and the tab does not become unsaved. `Discard` puts every field back.',
          '`+ Add field…` adds a field the file does not have yet. It suggests the names other files in your Heretto use. A name that differs from one of the file\'s fields only by capital letters is refused, and a name no file uses yet gets a warning first, because a typo would create a stray field.',
          'The Links panel (the link icon) shows `Used by`, every map and topic that refers to this topic, with the element a cross-reference points at, and `Depends on`, everything this topic pulls in, including images. Select a map or topic to open it. When Heretto can\'t answer, the list says `Could not check` rather than showing nothing.',
        ],
      },
      {
        heading: 'How saving metadata keeps you safe',
        items: [
          'Before anything is sent, the app reads the file again. If someone else holds the lock, nothing is sent and the panel names them. If a field you changed has been changed in Heretto since the panel loaded, nothing is sent; you can reload, or choose `Save anyway`, which names whose change you would replace.',
          'Heretto keeps no history of changes made this way, so the app first saves the file\'s current values to a backup in `~/Library/Application Support/DITA Architect/backups/`. If the backup can\'t be written, nothing is sent.',
          'After saving, the app reads the file back, up to three times a second apart, and tells you if a value did not stick. If another field changed at the same moment, it tells you that too, and leaves it for you to check.',
          'Closing a tab with unsaved metadata asks first, and the Heretto icon on the rail carries a dot while you have some.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'ADR-019 (FR-075 slice 1, Session 4a). One form model (`lib/metadata-panels.ts`) draws every metadata panel; the save rules are ported from headless-heretto\'s `set-meta` into `lib/heretto-metadata.ts`; the backup is a new `/metadata-backup` route in both run modes, in the same file format headless-heretto writes. Topic, Prolog and Conditions arrive in v1.4.1 on the same model.',
        ],
      },
    ],
  },
  {
    version: '1.3.1',
    date: '2026-11-19',
    title: 'Change any appearance profile in place, then keep your changes as a profile of your own.',
    sections: [
      {
        heading: 'Changed',
        items: [
          'Built-in profiles are editable now. Open `Appearance…`, pick Dark, Light or any other built-in, and change a colour, the theme it starts from or its XML syntax theme. The first change makes an unsaved copy named after the profile, such as `Light (edited)`; the app follows it as you work. The built-in itself never changes.',
          'When you select `Done`, press Escape, pick another profile, or use `Duplicate` or `Import…` with unsaved edits, a question appears: `Save as new profile` (named, `Light custom` by default, and it becomes your active profile), `Discard changes` (back to the built-in exactly as it was), or `Cancel` (stay and keep editing). Nothing is saved until you choose to.',
          'Closing the panel any other way, or quitting, discards an unsaved copy. Your own profiles still change in place, with no question.',
          '`Duplicate to edit` is gone from a built-in\'s footer, since you no longer need a copy first. `Duplicate` in the profile list still makes one.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'FR-082, amending ADR-018 decision 1. The edit lives in `useAppearance` as an in-memory draft that is never part of the stored settings; the profile model\'s functions are unchanged, and a built-in is still refused by them, so the draft is a custom profile made on the first edit. Suite: 114 files, 2,695 tests passing.',
        ],
      },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-11-19',
    title: 'Make the app look the way you want: appearance profiles you can edit, share and switch, and one Settings window for everything else.',
    sections: [
      {
        heading: 'New',
        items: [
          '`Appearance…` (the gear at the bottom of the activity bar, or View ▸ Appearance… in the macOS app) opens a panel on the right. The app stays visible beside it, so every change shows as you make it.',
          'The six themes are now built-in profiles: Dark, Light, Claude, Nord, Solarized and Navy. A seventh, Warm paper, is Light on a warm page with a brown accent. Click one to switch to it. Built-in profiles can\'t be changed; select `Duplicate` to make your own copy, then change any of its 63 colours (grouped as App chrome, Editor canvas, Body element bars, Toolbar and status bar, Notes, Topic badges, Validation and Scrollbars), the theme it starts from and its XML syntax theme. `Reset` puts a colour back; `Delete` removes your profile and returns you to the built-in it started from.',
          '`Export…` saves a profile as a JSON file and `Import…` adds one, so you can back up a look or share it. A file that names a colour this version does not have, or a value that is not a colour, is refused with the reason, and nothing is imported.',
          '`Settings…` (⌘, in the macOS app) has five pages: General, Appearance, Heretto (your host, content root, email and API token, with `Test`), Keyboard Shortcuts and About.',
          'Settings ▸ General ▸ `Open the XML split when a topic opens`: turn it on to see the XML beside every topic you open. It is off by default, as in v1.1.0 and v1.2.0.',
        ],
      },
      {
        heading: 'Changed',
        items: [
          'The theme dropdown in the editor toolbar and the syntax-theme menu in the XML split\'s toolbar are gone. Both choices are part of a profile now, in Appearance. In the macOS app, the View menu\'s Theme and XML Syntax Theme submenus are replaced by View ▸ Appearance….',
          'Your theme and XML syntax theme carry over. If you had paired them in a way no built-in profile does (Nord with the Dracula XML theme, say), you get a profile named after the pair, so nothing you see changes. Your word wrap, panel layout and the sync hint\'s state carry over too.',
          'The Heretto Status window is gone: `Credentials…` in the Heretto popover opens Settings ▸ Heretto, which does the same job.',
          'The XML split warns when its syntax theme does not match the page: a dark XML theme on the Light base now gets the same warning a light one on a dark base always did.',
          'The `+` insert menu now uses the colours of your theme. It used to show dark colours in every theme.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'The macOS app and the browser version keep separate settings and profiles. Export a profile from one and import it into the other.',
          'Your colour changes apply to the whole app except the XML split, which takes its colours from the profile\'s XML syntax theme and its starting theme.',
          'Nothing checks that your colours stay readable. `Reset` puts any one back, and `Reset to <theme>` puts them all back.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'ADR-018. A profile is data, `{ id, name, base, syntaxTheme, overrides, builtIn }`, applied as `data-theme` plus inline custom properties on `<html>`. The 63-variable registry is tested against every theme block of `index.css`, and the base values are read from the CSS itself, not a copy. One versioned settings object, `dita-architect-settings`, replaces seven `localStorage` keys, which migrate once and are removed only after the new value reads back. An unreadable store is kept aside before it is replaced, and a store from a newer version is never overwritten. `/api/status` keeps `theme` (the profile\'s base) and adds `appearanceProfile`. The menu bridge\'s `setTheme`, `setXmlTheme` and `getActiveTheme` are replaced by `setAppearanceProfile` and `getAppearance`, and the native shell answers file inputs and saves through a new file bridge. A fresh-context adversarial review before release found four defects and a set of weaknesses, all fixed and pinned. Suite: 113 files, 2,675 tests passing.',
        ],
      },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-11-19',
    title: 'Search Heretto by what a topic says, not only by its file name, and browse the connected map\'s whole tree in the side panel.',
    sections: [
      {
        heading: 'New',
        items: [
          '`Search` (⌘2) searches the text and titles of every topic in your content root, through Heretto\'s own search. Each word matches the start of a word, so `config` finds `configuration`. Filter by `Status`, `Type`, `Modified` and `Product`; each filter lists the values that occur for your query with how many topics have each. Results are grouped by folder and show the title, status, file name, type and date; click one to open it. `In Content root` can narrow the search to the folder of the topic you have open.',
          '`Map` (⌘3) shows the connected map as a tree: its topics, the topics nested under them, and each submap, which you expand in place. A topic whose file Heretto cannot find is struck through and marked `missing`; if Heretto could not be reached to check, it says `could not check` instead and checks again when you click it. A topic you have open carries a dot. Below the tree, `Keys` lists every key the map defines, with a filter. `Reload`, `Change…` and `Disconnect` sit on the map\'s card.',
          'In the Explorer, the search icon on the `Heretto` heading searches file names in the folder you last expanded, the way the Open from Heretto dialog used to.',
          '`Connect a Map` now searches: type part of a map\'s name or title and pick it from the list. Only DITA maps are listed. Pasting a map\'s UUID or a Heretto link still connects it directly.',
        ],
      },
      {
        heading: 'Changed',
        items: [
          '`Open from Heretto…` used to open a dialog that searched file names folder by folder. It now opens the Search view with the cursor in the search box. The dialog that remains only picks a folder for `Save to Heretto` (a topic with no Heretto file yet) and a target for `Replace in Heretto`.',
          'A topic opened from Search or from the Map gets the same full path in the Heretto bar as one opened from the Explorer, so its images and relative links resolve the same way.',
          'Opening a map (a `.ditamap`) from the Explorer or Search used to load it into the topic editor as an empty page. It now connects that map and shows it in the Map view.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'Topics in the Map tree are labelled with their `navtitle` when the map gives one, and otherwise with their file name, underscores read as spaces. Showing every real topic title would mean one Heretto request per topic (thousands for a large map); that may come later, loaded as you scroll.',
          'Heretto\'s search filters by modified and created dates only, and its keyword matching has no operators (no quotes, OR or minus). Search pages 25 results at a time.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'ADR-013 amendment. `lib/heretto-search.ts` builds requests for the search API documented in the CCMS API v1 guide (rev. I): one folder per request as a database URI whose organization segment is the host\'s subdomain (the guide\'s definition; the REST API never returns it), drilldowns OR-ed within a field and AND-ed across, a zero-row facet request for the filter values, one page size for every page so offsets past 1,000 stay valid. A new `/heretto-search` proxy prefix in both shells carries the same auth as `/heretto-api`, and a test keeps them equal. The map loader now records each map\'s navigation tree alongside its keys, from the walk it already did, so connecting costs no extra request; keys, precedence and the chip states are unchanged. Live: the Help Center map reads 84 maps and 284 keys, the same as the previous loader. A fresh-context adversarial review before release found four defects (a bad token on the first search showed a generic error; the Save dialog could cancel the Explorer\'s file-name search; a stale or failed count request could hide filter values or block results) and a set of weaknesses, all fixed and pinned. Suite: 106 files, 2,519 tests passing.',
        ],
      },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-11-17',
    title: 'A workbench: an activity bar with an Explorer that browses Heretto, a right rail of panels, and the XML pane closed until you ask for it.',
    sections: [
      {
        heading: 'New',
        items: [
          'An activity bar on the left, VS Code style. `Explorer` (⌘1) shows your open editors and a lazy folder tree of your Heretto content root: expand a folder to list it, click a topic to open it through the same import check as before. `Search` (⌘2), `Map` (⌘3) and `Source Control` (⌘4) are placeholders that name the release that fills each. Click the active view\'s icon to collapse the side panel; drag its edge to resize it.',
          'At the bottom of the activity bar: a `Sessions` slot (a terminal icon, empty until v1.6.0), the Heretto connection (a green circled H when connected, grey when not; click it for the host, account and root, `Test connection`, `Credentials…`, and Open, Save, Replace and Disconnect), and `Settings` (Heretto credentials, Keyboard Shortcuts, What\'s New, and the two theme pickers until v1.3.0).',
          'A right rail of panels. `XML` (⌘\\) rolls out as a half-screen split, exactly where the XML pane used to be, with the same toolbar and footer; drag its divider to resize it, or drag it closed. `Topic`, `Heretto`, `Prolog`, `Conditions`, `Links` and `AI` open as stacked panels in their own column (placeholders until v1.4.0 and v1.6.0). `View ▸ Toggle Right Rail` (⌥⌘\\) hides the whole rail for a full-width page.',
          'The native View menu lists the four views and a `Panels` submenu with one toggle per panel; the File menu gained `Convert Topic Type…`, `Connect a Map…`, `Reload Map` and `Disconnect Map`.',
        ],
      },
      {
        heading: 'Changed',
        items: [
          'The XML pane used to open with every topic and take half the window. It now stays closed until you open it (⌘\\ or the rail), and opening a topic from Heretto, a local file, the API or a template never opens it. The one exception: when an AI tool proposes a change through the API, the XML split opens itself so the proposal is never invisible, and the tab shows an amber badge until you accept or reject it.',
          'The 64 px header and the separate tab bar are now one 34 px row: the brand, the version pill and the tabs. The `File Options` and `Heretto` dropdowns are gone. On the Mac their commands are in the menu bar; in a browser they are in the Explorer\'s `…` menu (New Topic, Open Local File, Open from Heretto, Save to Heretto, Save Local Copy, Replace, Export as PDF, Convert Topic Type, Connect a Map, Keyboard Shortcuts). The `Last update` indicator moved to the status bar at the bottom of the page.',
          'The syntax-theme menu, the Problems panel, and the Insert Link and Insert Table dialogs now use the same keyboard behaviour as every other dialog: Escape closes, Tab stays inside, focus returns to where you were.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'Your layout is remembered between launches: the active view, the side panel\'s width, which panels are open and how big, whether the rail is hidden. The old XML split width carries over. If the stored layout is ever unreadable, the app starts from the defaults instead of failing.',
          'The Heretto bar above the page (path, saved state, Refresh, Disconnect) stays until v1.5.0, when Source Control takes over its job.',
          'Closing the XML split hides it rather than unloading it, so when you reopen it your cursor, scroll position and undo history are exactly where you left them.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'ADR-017. One layout object (`dita-architect-workbench`) owned by `hooks/useWorkbenchLayout.ts` over a pure model in `lib/workbench-layout.ts`; the regions are components under `components/workbench/`. The XML pane moved into `XmlSplit` unchanged inside (`MonacoDitaEditor`, `SyncManager`, the per-tab Lexical stack and the serializer are untouched; corpus, R1 and the edit fuzz unchanged). Invariants W1 to W7 are pinned: layout round-trips through storage with safe fallbacks; no load path can reach the layout; a pending review opens the split on its rising edge only; every retired command has a native menu row and a browser-mode menu item; the Explorer lists a folder once per expand (one ten-deep path is eleven requests, fake tenant); a closed split keeps every Monaco instance mounted. A fresh-context adversarial review before release found one defect (Reload Map and Disconnect Map had no browser-mode surface) and four weaknesses, all fixed and pinned. Suite: 98 files, 2,431 tests passing.',
        ],
      },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-11-03',
    title: 'DITA Architect 1.0: a daily driver. Create any of the four topic types, mark them up, connect a map, and save to Heretto, all without opening Heretto\'s editor or the XML pane.',
    sections: [
      {
        heading: 'New',
        items: [
          '`New Topic` now creates a fourth type: Troubleshooting, with a condition and a cause-and-remedy pair shaped like a real Heretto troubleshooting topic, and a genuinely empty title and short description like the other three.',
        ],
      },
      {
        heading: 'Fixed',
        items: [
          'Copying a selection that held a code block, an image, a broken-link marker, or a couple of other decorative elements used to throw silently; it no longer does.',
          'An AI caller chaining a content proposal straight into a save, with no pause between the two, could occasionally have the save slip through before the proposal was staged, sending the unchanged document. Nothing wrong ever reached Heretto, but the save should have been refused. It now is, every time.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          '1.0 is the acceptance bar this project set for itself in July: create from template, mark up, connect a map, validate, save, suggest, all without leaving the visual editor. The native menu bar and Export as PDF (v0.14.0), the review carrier (v0.13.0), and everything before them are what make that true today.',
          'What\'s next lives in a fresh post-1.0 roadmap note: richer tracked changes, print fidelity, a Windows/Linux shell, and the rest of what this release deliberately left for later.',
        ],
      },
    ],
  },
  {
    version: '0.14.0',
    date: '2026-11-02',
    title: 'DITA Architect gets a real Mac menu bar (⌘N, ⌘O, ⌘S, ⌘W, a View menu with themes), and Export as PDF finally produces a PDF.',
    sections: [
      {
        heading: 'New',
        items: [
          'File menu: New Task (⌘N), New Concept (⇧⌘N), New Reference (⌥⌘N), Open Local File… (⌘O, a native open panel), Close Tab (⌘W), Save to Heretto (⌘S, which opens the Save browser for a topic without a Heretto file), Replace in Heretto…, Export as PDF…, Connect to Heretto…, Open from Heretto…. Every item does exactly what the same control in the app does; the in-app dropdowns stay where they are.',
          'View menu: Toggle XML Pane (⌘\\), a Theme submenu listing all six themes, and an XML Syntax Theme submenu listing all seven, each with a check on the active one, kept in sync with the toolbar.',
          'App menu: About DITA Architect (version and build), What\'s New…, Keyboard Shortcuts…. The Keyboard Shortcuts sheet lists the menu shortcuts under their own heading.',
          'Export as PDF… now writes a real PDF: a native save panel, then a paginated document with "Page N of M" on every page, rendered from the same print layout as before. No more "open in the browser and press ⌘P". If the export fails, you see why; if you cancel the panel, nothing happens.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'The menu bar is the native Mac app\'s. In a browser (the dev server) the same commands remain in the header dropdowns and Export as PDF opens the browser\'s print dialog, since a browser has no save panel.',
          'The PDF shows exactly what the print layout showed before: variables print as their reference, Heretto images do not resolve, and block content inside notes and table cells is flattened. Fidelity is a separate, parked item for a later release. Heretto\'s PDF Generator remains the publishing pipeline; this export is a draft artifact.',
          'There is no "Toggle Split View" item: the app has one layout, with the XML pane collapsible, so Toggle XML Pane is that command.',
        ],
      },
    ],
  },
  {
    version: '0.13.0',
    date: '2026-11-02',
    title: 'Suggestions now travel with the topic: they survive saving, closing, and reopening, and reach Heretto as Heretto\'s own suggestions.',
    sections: [
      {
        heading: 'New',
        items: [
          'In Suggesting mode, what you suggest is part of the document the moment you make it: the XML pane shows each insertion, deletion, and paragraph split as Heretto\'s own review markup, the tab is marked unsaved, and Save to Heretto sends the suggestions along. Close the topic and reopen it later: the Tracked changes panel shows the same suggestions, with the same authors and times.',
          'A topic that already carries suggestions (yours from an earlier session, or a reviewer\'s made in Heretto) opens straight into Suggesting mode with every suggestion listed. Accept or reject them here; Reject All gives the topic back exactly as it was before the suggestions, byte for byte, and Accept All leaves exactly what the same edits made directly would have.',
          'Suggestions carry your Heretto account (the email in your Heretto settings) as the author, so Heretto shows who made them. A struck word keeps its element: deleting a `<uicontrol>` as a suggestion and rejecting it gives the `<uicontrol>` back, not plain text.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'Heretto\'s editor renders suggestions made here exactly like its own (struck text, underlined insertions), but its Review panel lists only suggestions made in Heretto itself (its cards come from a side index its editor writes, not from the document). Accept or reject yours in DITA Architect.',
          'A few Heretto suggestion shapes are not shown as changes yet: a bold or italic toggle, a whole new paragraph inserted in Heretto, and a Heretto comment. They are kept exactly as written, and the first two are listed in the panel as "Unsupported suggestion" so nothing is hidden; resolve those in Heretto.',
          'Pressing Enter in Suggesting mode splits a paragraph only where Heretto\'s split shape can be written: a plain body paragraph (inside a section too). In a table cell, a definition, a note, a list item, or the title the split is refused with a message, like formatting changes are.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The grammar was observed raw in Heretto first, every gap closed with a captured sample, never inferred: `ct-ins`/`ct-del`/`ct-split` ↔ insert/delete/split; a replace is a `ct-ins` + `ct-del` pair sharing one changeId (two rows in the panel); a bold toggle is a pair straddling the element\'s start tag and Enter at a paragraph\'s end is a pair around a whole new `<p/>` (both unsupported, kept byte-exact). `lib/tracked-changes/pi-carrier.ts` is the pure mapping. The shared inline scanner gained one atom kind, so a carried suggestion is one unit for both the parser and the reconciler: unchanged, it is an anchor and its bytes never move; a struck formatted or stamped word is one text-only element inside the pair. The serializer writes a mark as a PI pair, places a split\'s start PI in the previous paragraph, and never leaves a PI it orphaned behind. SyncManager syncs Lexical → XML live in Suggesting mode (XML → Lexical stays suspended). A fresh-context adversarial review before release confirmed six defects: Accept All re-emitting the PIs it had just accepted, marks over formatted or stamped text not round-tripping, lost characters when splicing inside a `<b>`, splits in table cells becoming permanent structure, a half-listed replace, orphan PIs after a legacy rewrite. All fixed and pinned before release. Suite: 88 files, 2,259 tests passing; edit fuzz 1,422 edits, 0 findings; byte-stability corpus unchanged.',
        ],
      },
    ],
  },
  {
    version: '0.12.0',
    date: '2026-10-28',
    title: 'A structurally invalid topic is now caught before it reaches Heretto, with the exact line and element.',
    sections: [
      {
        heading: 'New',
        items: [
          'Saving to Heretto, replacing an existing topic, and the API\'s save endpoint now check the document\'s structure before writing anything. A problem such as a figure directly inside a step\'s command, or a numbered list directly inside a troubleshooting remedy, blocks the save and names the element, its parent, and where it is in the XML pane, instead of being discovered only when Heretto\'s own schema rejects it.',
          'The same check runs live while you edit, so a structural problem shows in the error indicator and panel (the one that already flags a missing DOCTYPE or a broken `<xref>`) before you even try to save.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'There is no "save anyway" for these: a structural problem here is the kind Heretto would reject outright, not a style preference.',
          'Nothing about this changes what gets saved: a document with no structural problems saves exactly as it did before.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '`lib/content-model-validate.ts` walks the document against the DITA 1.3 content-model table built in an earlier release, locating each violation by matching a scan of the raw XML against the parsed structure. The check runs twice: once woven into the XML pane\'s existing live validation, and again, independently, at the exact moment of every save, so a stale result never lets something through. Checked clean against the whole byte-stability corpus (no existing real topic trips it) and against the four invalid shapes the content-model table named as examples. Suite: 84 files, 2,115 tests passing.',
        ],
      },
    ],
  },
  {
    version: '0.11.0',
    date: '2026-10-28',
    title: 'Connect a map to check every variable and key in your topic, and insert variables from it without touching the XML.',
    sections: [
      {
        heading: 'New',
        items: [
          '**Connect a Map** (Heretto menu): paste the UUID of a map, or a Heretto link to it. DITA Architect reads that map and every map it references, however deep (the Altitude Help Center is five levels), and collects every key they define. A toast says how many keys were loaded, and which submaps could not be read, if any. The map is remembered: next time the app opens it reconnects silently. **Reload map** reads it again; **Disconnect** forgets it.',
          'Variable and key chips now show whether their key resolves. **Dashed border**: no map connected, so nothing is checked yet. **Yellow**: the connected map does not define this key. **Solid border**: the key was found; hover to see which map defines it.',
          '**Insert Variable** (the `{}` button in the editor toolbar, once a map is connected): pick a key, then a variable from its warehouse topic, and press Enter. The variable is inserted at the cursor as the same element its target is (`<uicontrol conkeyref="varsAltitudeUI/OptionsMenu"/>` for a UI label), as DITA requires, and nothing else in the topic changes. Blocked in Suggesting mode, like the other inline elements.',
          'Links to other topics are now checked. For a topic opened from Heretto, an xref such as `other.dita#topic/element` is looked up in Heretto: if the file, the topic, or the element does not exist, the link gets the red wavy underline and its tooltip says which. If Heretto cannot be reached, nothing is marked. Links within the same topic are checked as before.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'Variables written as `<keyword conkeyref="…"/>`, `<uicontrol conkeyref="…"/>`, and every other element except `<ph>` and `<term>` were invisible in the visual editor (the XML kept them, but the writer saw nothing and could not tell they were there). They now show as chips like every other variable.',
          'A broken link now shows its red wavy underline. Since 0.9.3 the plain link underline had hidden it, so a link to a missing target in the same topic looked like any other link (its tooltip still named the problem).',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'If a map is not found, is not a map, or cannot be read, a dialog explains which, and the map you had connected stays connected.',
          'Connecting a map, reloading it, or failing to never changes a topic: the chip states are display only.',
          'Keys defined inside a key scope are matched by name; scope-aware resolution per topic is not supported (two maps in the repository use scopes).',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Every map in the repository (449) was read before designing. Keys are read from `@keys` on any element (91% of real key definitions are a plain `<topicref keys>`), submaps from `<mapref>` or `format="ditamap"`, relative paths are resolved folder by folder (`lib/heretto-path.ts`), and the first definition in a breadth-first walk wins, as the DITA 1.3 specification says. In the Help Center map a depth-first walk would have picked the `Altitude_Copy` warehouse for 12 keys. Checked against the live repository: the User Guide map gives 18 keys, the Help Center 282 keys from 84 maps in under 4 seconds. Suite: 82 files, 2,035 tests passing.',
        ],
      },
    ],
  },
  {
    version: '0.10.5',
    date: '2026-10-27',
    title: 'Topics now open exactly as Heretto stores them, and Format never changes your text.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Opening a topic (from Heretto, a file, or the API) no longer reformats its XML. Before, every topic was re-indented on open, and that reformatting could change text: spaces appeared around subscripts and some links (`H<sub>2</sub>O` read "H 2 O"), spaces were dropped at the edges of table cells, and a code block lost the indentation of its first line. Saving then wrote those changes to Heretto. Now a topic you open and save without editing is identical to what Heretto has, and after an edit only what you changed is different.',
          'The Format button (and Format Document in the XML pane) still lays out the XML one block element per line, but it no longer touches text: paragraphs, table cells, code blocks, and anything with inline markup are kept exactly as they are.',
        ],
      },
      {
        heading: 'Good to know',
        items: [
          'Heretto often stores a topic as a few very long lines, so the XML pane now shows it that way when you open it. Turn on word wrap, or press Format to lay it out; formatting only moves line breaks between block elements, so it is safe to save.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The four load paths no longer call `formatXml`. `formatXml` was rewritten: it re-indents only the children of an element that holds no text of its own and whose children are all known block elements, and copies every other element byte for byte. Checked over the whole test corpus: before, the editor showed different text for 7 of 52 topics after formatting; now none. Suite: 77 files, 1,878 tests passing.',
        ],
      },
    ],
  },
  {
    version: '0.10.4',
    date: '2026-10-27',
    title: 'Saving a topic you did not edit now leaves it byte-for-byte unchanged, and bold or italic text with something inside it shows everything it holds.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Bold, italic, or code text that holds another element now shows all of it in the visual editor. Before, `<b>bold with <i>italic inside</i> it</b>` showed as plain bold text, and a variable inside bold text (for example `<b><ph conkeyref="…"/></b>`, common for product SKUs) did not show at all. Editing any part of it now changes only that text and keeps every element and attribute.',
          'Saving no longer re-spells markup you did not touch. Before, every save rewrote empty elements such as `<keyword></keyword>` in a topic\'s metadata as `<keyword/>`, wrote `&#160;` as an invisible no-break space, and dropped the newline at the end of the file. Now, after an edit, only what you changed differs from the XML as the editor opened it. Known issue, fixed in 0.10.5: opening a topic still re-indents its XML, and trims the leading and trailing spaces inside a code block.',
          'Text that is both bold and code (or italic and code) now saves as `<b><codeph>…</codeph></b>`. Before, the code formatting won and the bold or italic was dropped.',
          'Bold or italic text that ends a paragraph with a space inside it (for example `<p>Click <b>Save </b></p>`) now shows as bold or italic in the visual editor, and typing there stays inside it. Before, it showed as plain text.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The inline scanner now reads a `<b>`/`<i>`/`<codeph>` with element children child by child, each child carrying the wrapper\'s format; the inline reconciler strips every format the surrounding elements already provide from spliced text, so nothing is double-wrapped.',
          'The serializer ends with a new source-spelling pass: it aligns the output\'s markup tokens with the source\'s by meaning and writes the source\'s exact bytes wherever a token is unchanged. It can change only spelling, never content, and the edit fuzz checks that on every one of its 1,407 edits.',
          'The byte-stability suite now compares byte for byte with no exceptions, and every one of its 52 fixtures passes (8 were known failures before this release). The edit fuzz has no known failures left. Suite: 75 files, 1,806 tests passing.',
        ],
      },
    ],
  },
  {
    version: '0.10.3',
    date: '2026-10-22',
    title: 'Bug sweep: a cleaner save every time you type near a UI control, a link, a menu path, or two lists in a row.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Text typed right next to a UI control or window title (for example " As" after `Save` in "File > Save") no longer picks up its bold or italic styling. Before, that text was saved as a stray `<b>` or `<i>` you never asked for.',
          'Links that use a key reference (`keyref`, `conkeyref`, or `conref`) no longer show a false "empty or missing href" warning in the XML pane or a red underline in the visual editor. A key-referenced link has no `href` by design.',
          'Appending to bold, italic, or code text no longer creates a second copy of the element next to it, and editing text inside one no longer rebuilds it from scratch and drops its attributes (for example `class` on a `<codeph>`).',
          'A document that was saved without an XML declaration (`<?xml version="1.0"?>`) no longer gains one the next time you save, even without an edit.',
          'A table whose declared column count was already wrong no longer has that count silently "corrected" every time you save. It is now updated only when you actually add or remove a column.',
          'The steps of a menu path (for example "File" and "Save" in `<menucascade>`) now show a small separator between them in the visual editor, so "File > Save" no longer reads as "FileSave". The XML was always correct; this is a display-only fix.',
          'Two lists of the same kind right next to each other (nothing in between) no longer merge into one list when you open the topic. This also covers an ordered list next to a `<steps>` list, and a bulleted list next to a `<steps-unordered>` list, since the editor treats those pairs as the same kind of list.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'A `<b>`/`<i>`/`<codeph>` that holds exactly one text child is now spliced into like ordinary text (the same splice-level and anchor machinery used for a similar fix two releases back), instead of being replaced wholesale on every edit. One residual, found while verifying the fix against the full corpus: a `<b>`/`<i>`/`<codeph>` with mixed content (for example a nested `<i>` inside a `<b>`) still shows the old symptom, since the parser flattens that shape before this fix ever sees it. Filed for a future release.',
          'A `<menucascade>` step is now stamped in `originMap` with the fact that its owner is a `<menucascade>`; a new plugin applies a CSS class to each step\'s DOM element, and an adjacent-sibling CSS rule draws the separator, never as document text, so it cannot reach the XML.',
          'Two adjacent same-type lists at body level now get an invisible boundary node between them at parse time (the same device the troubleshooting containers already use across a container boundary), stopping Lexical\'s own list-merge transform before it runs.',
          'The opt-in edit fuzz (`npm run test:edit-fuzz`) went from 162 failures at the start of this sweep to 1, the residual noted above. Suite: 74 files, 1759 tests passing.',
        ],
      },
    ],
  },
  {
    version: '0.10.2',
    date: '2026-10-22',
    title: 'Edits inside a menu path, a list item\'s paragraph, a link, a table cell, or a definition now change only what you edited.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Editing one item of a menu path (`<menucascade>`) no longer deletes the others. Before, changing `Save` to `Save As` in "File > Save" saved just `Save As`: the `File` step and the menu path itself were gone.',
          'Text you type inside a list item\'s paragraph stays where you typed it. Before, when the paragraph also held a link or a UI control, the typed words could be saved outside the paragraph and after its final full stop, out of order.',
          'A paragraph inside a list item keeps its attributes when you edit a link or other element inside it. Before, the `<p>` (and attributes such as `props`) was dropped on save.',
          'Editing the text of a link that uses a key reference (`keyref`) no longer adds an empty `href=""` to it. A link\'s own attributes now stay exactly as they were when you edit its text.',
          'A table cell that holds an image, a figure, or text followed by a paragraph keeps that paragraph. Before, every save, even without an edit, copied the content before the paragraph into it and dropped the paragraph\'s own text: an LED status table lost every label ("Flashing green" became a second copy of the icon).',
          'Notes, definition lists, figures, and code blocks inside a table cell now show as real blocks, and edits to them are saved. Before, they were flattened into the cell\'s text; edits to a definition list or a note in a cell were silently dropped, and a note in a cell lost its `id` and paragraph when you edited it. Blocks you add to or delete from a cell are saved in place too.',
          'A definition (`<dd>`) whose text is not wrapped in a paragraph is no longer duplicated. Before, every save, edited or not, added a copy of that text as a new paragraph inside the same definition.',
          'Bold, italic, or code text you type right next to a UI control (for example " As" after `Save` in "File > Save") is saved where you typed it. Before, it was saved at the end of the paragraph, after the full stop.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The inline reconciler now splices a changed run at the deepest element that contains it instead of at the outermost container inline, never removes an element that holds unchanged content, splits one change region into one per element when both sides line up, and reconciles inside a link whose target and attributes did not change, fixing two related bugs. A new run with nothing beside it in the source (a differently formatted run between two unchanged elements) is now placed against those elements instead of at the end of its parent, fixing a third bug found in this release\'s smoke test and present since v0.9.9.',
          'Table cells and `<dd>` are now block wrappers in the same sense as a troubleshooting container: one cell parser for both table kinds, which parses a cell\'s notes, definition lists, figures, and code blocks exactly as the body does and marks the cell\'s own loose text apart from its paragraphs; and one patcher for cells and `<dd>`, which walks each run of blocks with the body walk and reconciles each run of loose text in place, instead of pairing paragraphs by position. Fixes the content-loss bug named above, and a duplication bug found while building the fix.',
          'A new opt-in edit fuzz, `npm run test:edit-fuzz`, appends a word to every editable text node of every test topic (1405 edits over the real-topic corpus) and checks that no element appears or disappears and no text is lost, duplicated, or reordered. Against v0.10.1 it found no new failures; this release brings its failures from 162 to 73 and its reconciler bails from 6 to 0. The 73 that remain are two already-filed bugs, already described above.',
          'Filed for the next bug sweep: text added to the end of bold, italic, or code text becomes a second element; links that use a key reference are flagged as having an empty `href`; text typed right after a UI control picks up its bold styling; a table\'s `cols` count is rewritten on save when the source\'s count is wrong; and the steps of a menu path show with no separator between them.',
          'Suite: 69 files, 1693 tests passing, 4 skipped (including the opt-in fuzz). New test files cover edits inside container elements and inside table cells.',
        ],
      },
    ],
  },
  {
    version: '0.10.1',
    date: '2026-10-21',
    title: 'Sections keep their identity: editing, adding to, or deleting a section now changes that section and nothing else.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'A `<section>` without a title no longer disappears when you save. Before, the editor kept its content but dropped the section itself (with its `id`, `class`, and other attributes), and any table inside it was rebuilt from scratch, which also dropped every list in its cells. In two real topics this lost every list on the page. Untitled sections now show a small `Section` label so you can see where they start.',
          'Deleting a titled section now deletes that section. Before, sections were matched by position, so deleting the first one could keep its element, move the next section\'s content into it, and drop the next section\'s `id`.',
          'Sections that are empty or pull their content from elsewhere with `conref` are never removed. Before, they survived only as long as the topic had no other editable content: typing one paragraph into such a topic deleted all of them, along with every reference to the reused text.',
          'A paragraph you add at the end of a section, cause, or remedy (by pressing Enter, or with the `+` menu) is saved inside it. Before, it could end up after the section instead.',
          'A heading you type now always creates a new section, and never absorbs the sections after it.',
          'Lists in table cells are saved. Before, a list in a cell was dropped whenever the table had to be rebuilt, and a list you added to a cell was never written to the XML.',
        ],
      },
      {
        heading: 'Changes',
        items: [
          'Deleting a whole cause, remedy, or condition in a troubleshooting topic now removes it from the XML. Before, it stayed in the XML until you deleted it there by hand. An empty one that came from the source (for example, a `<cause/>` you have not filled in yet) is still kept.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '`<section>` is now a container like the troubleshooting containers. Each one is matched to its source element by position among same-tag siblings (`section#2`), not by order of headings; the walk never removes a container to make room for something else; and the final pass removes a container only if the parse produced editor content for it that is now gone (provenance, read from `originMap`), so empty and conref\'d containers always survive. The parser now stamps every top-level node with its real `bodyIndex`, which is how the serializer tells blocks you created from blocks it parsed: yours join the container of the block before them. Fixes the two bugs described above.',
          'Found while building it, and fixed before release: a `<dl>` inside any container re-wrapped each `<dd>`\'s content in a new container on save (latent since troubleshooting topics first got this treatment); and the old order-based section patcher is gone.',
          'All three sampled real topics broken by the bug described above now round-trip byte-for-byte and left the known-failures list. Suite: 65 files, 1449 tests passing, 3 skipped.',
        ],
      },
    ],
  },
  {
    version: '0.10.0',
    date: '2026-10-21',
    title: 'Mark up inline elements in the visual editor: select text and wrap it in a UI control, code phrase, term, file path, and more.',
    sections: [
      {
        heading: 'New',
        items: [
          'Select text and wrap it in a DITA inline element from the new `Inline element` menu (the tag icon next to `Insert Link`): `UI control` (`<uicontrol>`), `Code phrase` (`<codeph>`), `Phrase` (`<ph>`), `Term` (`<term>`), `File path` (`<filepath>`), `Window title` (`<wintitle>`), and `Cross-reference` (`<xref>`). Before, the only way to add any of these was to type the tags in the XML pane.',
          'Two shortcuts wrap without opening the menu: `⌘⇧U` (Ctrl+Shift+U) for `<uicontrol>` and `⌘⇧C` (Ctrl+Shift+C) for `<codeph>`. Both are listed in the keyboard shortcuts sheet.',
          'To take an element off again, put the cursor inside it and choose `Remove inline element` from the same menu. The text stays and the element goes. Undo and redo work on both wrapping and removing.',
          '`Insert Link` now has `Format` and `Scope` fields, written to the `<xref>` exactly as you choose them. Leave `Format` on `Auto (from the URL)` and it is set the way it always was: `dita` for a topic, `html` for a web address. Using `Insert Link` inside an existing link still changes where that link points.',
          'Only the element you add is written to the XML. Everything else in the paragraph, including menu paths, variables, comments, and attributes the visual editor does not show, comes back byte-for-byte.',
          'If a save ever drops something you can see in the visual editor (a link, a note, a list, an inline element), a warning now tells you so, for example `1 link in the visual editor has no matching <xref> in the XML. Check the source pane.` Before, the sync looked successful while the XML had quietly lost it. The warning is advisory: the sync still completes.',
        ],
      },
      {
        heading: 'Changes',
        items: [
          'Wrapping and removing inline elements is blocked in Suggesting mode, with a toast, the same way Bold and Italic are: tracked changes cannot record them yet.',
          'Wrapping needs plain text inside one paragraph. If the selection is empty, crosses into another paragraph, touches an existing inline element, link, or variable, or is bold or italic, nothing changes and a toast says why.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '`lib/inline-wrap.ts` builds exactly the Lexical shape the parser builds for each element, so re-opening a topic yields the same tree; wrap and unwrap always create new nodes and never edit an existing node\'s `originMap` entry, so undo can restore it. `components/InlineWrapPlugin.tsx` (inside `SyncManager`) owns `WRAP_INLINE_COMMAND`, `UNWRAP_INLINE_COMMAND`, and the shortcuts; it claims `⌘⇧U` before Lexical, whose own underline check ignores Shift. `SuggestionPlugin` blocks both commands.',
          '`sync/structure-check.ts` counts links, notes, tables, lists, code blocks, images, code phrases, chips, and every stamped inline element in the editor and the serialized XML after each sync, and warns only when the XML has fewer. It costs about 0.04 ms per sync. It runs even when the XML did not change, because a drop that leaves the XML identical is the case it exists for. Its first corpus run found that two real topics with an untitled section lose every list on a round trip, which raised that bug\'s priority.',
          '`<term>`, `<filepath>`, and a plain `<ph>` have no visual style yet, so a wrap in one of them looks like plain text until you check the XML pane. Filed for a future release.',
          'Suite: 64 files, 1424 tests passing, 3 skipped. `tests/sync/inline-wrap.test.ts` pins behavior for all seven elements across 13 contexts, from body paragraphs to troubleshooting remedies; `tests/inline-wrap-plugin.test.tsx` covers the commands, shortcuts, and the Suggesting-mode block through the real component tree; `tests/sync/structure-check.test.tsx` pins the structure-check warning described above.',
        ],
      },
    ],
  },
  {
    version: '0.9.9',
    date: '2026-10-21',
    title: 'Insert Link no longer damages the rest of the paragraph: the editor now rewrites only the run you changed.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Adding a link to a paragraph that also holds a menu path (`<menucascade>`) or a variable chip with extra attributes used to rewrite the whole paragraph on save: the menu path lost its `<menucascade>` wrapper and the chip lost attributes such as `outputclass`. The paragraph is now patched around the parts you did not touch, and those parts come back byte-for-byte.',
          'A paragraph containing an XML comment silently refused structure-only edits. Adding a link to it never reached the XML, and nothing told you so. The link now lands and the comment stays exactly where it was.',
          'Making text bold or italic in a paragraph that also contains a variable chip, a UI control, or a cross-reference was dropped on save, to protect those elements from a lossy rewrite. Both now hold: the formatting is saved and the elements are untouched.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '`sync/inline-units.ts` is the one scanner both the parser and the serializer read, so the serializer\'s picture of what a paragraph should contain can no longer drift from what the parser built. `sync/inline-reconcile.ts` matches unchanged inline elements as anchors (a longest common subsequence over element signatures) and splices only the changed run, splitting text nodes at raw offsets so formatting whitespace the parser trimmed survives. Processing instructions, comments, and the boundaries between a `<note>`\'s paragraphs are fixed points: a change that would have to cross one makes the reconciler bail to the previous code path and log one console warning, rather than guess.',
          'Across the 52-fixture byte-stability corpus the reconciler made 691 decisions on unedited topics: 686 `untouched`, 5 `patched` (all inside the one fixture already failing for the table-cell bug noted elsewhere, where the parser hands the serializer a misaligned pair), 0 bails. Fixes two bugs in how a changed run is matched against its surroundings. One more filed: an edit to the text inside a `<menucascade>` still rewrites the whole menu path.',
          'This is the serializer half of the wrap-selection feature planned for v0.10.0. A `<uicontrol>` or `<codeph>` wrapped around selected text already serializes correctly (pinned by test); the toolbar entry is what remains.',
          'Suite: 61 files, 1208 tests passing, 3 skipped. New suite `tests/sync/inline-reconcile.test.ts` pins the new reconciler\'s behavior. One existing test that had asserted a dropped formatting toggle beside a variable chip now asserts the opposite, which is the fix.',
        ],
      },
    ],
  },
  {
    version: '0.9.8',
    date: '2026-10-20',
    title: 'A prerequisite you cannot see fixed a bug you could: content inside a prerequisite or result section used to vanish.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'A task\'s `Prerequisites`, `Context`, `Result`, or `Postrequisite` section now keeps its content and any attributes on it (for example, a partner-only audience restriction) when the section holds a paragraph rather than plain text. Before, saving a topic unchanged could silently replace that whole section with a bare, unstyled paragraph, dropping the audience restriction along with it. This was never a change you made yourself. It happened on an ordinary open-and-save, which is why it had gone unnoticed.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'A new script samples real topics from Heretto, across every topic type and folder, to test the editor against actual content instead of only hand-written examples. Its first run found this bug and three others that are not fixed yet, all documented on the backlog: an untitled section can lose its wrapper, a table cell holding something other than plain text can lose part of it, and two small formatting-only differences (an added XML declaration, and how empty tags or a few special characters are written) that do not lose any content but are not byte-for-byte identical either.',
          'A first pass at documenting how Heretto represents a pending suggestion (insert, delete, split) was completed against a live scratch topic, laying groundwork for a future release where suggestions made here could round-trip to Heretto\'s own review tool.',
        ],
      },
    ],
  },
  {
    version: '0.9.7',
    date: '2026-10-20',
    title: 'Troubleshooting topics open and round-trip, new topics start truly blank, and the Geotab theme is now Navy.',
    sections: [
      {
        heading: 'New',
        items: [
          'DITA troubleshooting topics now open with their content. Before, a topic whose body was `<troublebody>` opened as an empty editor, and saving would have written that emptiness back to Heretto. The parser now reads `<condition>`, `<troubleSolution>`, `<cause>`, and `<remedy>`, and each condition, cause, and remedy starts with a small uppercase label so you can see where one ends and the next begins. Edits you make inside a cause stay in that cause when you save. Verified against every troubleshooting topic in the Heretto repository.',
          'Remedies can use any of the three DITA step lists: `<steps>`, `<steps-unordered>` (shown as bullets), and `<steps-informal>`. A new list you create inside a remedy is saved as `<steps>` or `<steps-unordered>`, never as `<ol>` or `<ul>`, which the troubleshooting DTD does not allow there.',
          'New topics start with a genuinely empty title and short description. The grey prompt (`Enter your task title`, `Enter a short description of the task.`) is drawn by the editor, not stored in the document. Click into the field and type: your text starts at the beginning, the prompt disappears as soon as the field has content, and it comes back if you delete everything. Before, the prompt was real text, so typing appended to it (`Enter your task title.qwerty`) and an untouched template saved its prompt prose to Heretto.',
        ],
      },
      {
        heading: 'Changes',
        items: [
          'The `Geotab` theme is now called `Navy`, and its tooltip reads `Deep blue-navy palette for low-light work` instead of `Geotab brand colors`. The colours are unchanged. If you had the Geotab theme selected, the app switches you to Navy on first launch and remembers that choice. The API reports it as `theme: "navy"`.',
          'The demo topic the app opens with no longer depends on the template text. It is its own small task about setting up a widget.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'A paragraph that wraps a list, which Heretto writes as `<p>text<ul>…</ul></p>`, no longer loses its wrapper when you save. Before, even an unedited round-trip rewrote it as `<p>text</p><ul>` and dropped the paragraph\'s attributes. This affected every topic type, not only troubleshooting topics, and had gone unnoticed because no test fixture used the pattern. The wrapper is now patched in place: the list is updated through the normal path and the surrounding text is rewritten only if you changed it.',
          'Two ordered lists in different troubleshooting containers no longer merge into one when a topic opens. Lexical joins any two neighbouring lists of the same type; the new container labels sit between them and keep them apart. The same merge can still happen to two adjacent lists inside one container or body; filed for a future release.',
          'The XML pane no longer warns that `<troubleshooting>` is not a standard topic type, and the topic badge in the toolbar recognises it.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Containers flatten to body-level nodes stamped with `originMap.containerPath` (`troubleSolution#1/remedy#0`); the serializer groups by path and recurses into the preserved element; empty containers are preserved rather than deleted; `DitaContainerBoundaryNode` is the visual-only marker and the list-merge guard. The `<p>`-wrapper fix uses a sibling mechanism, `originMap.pWrapperId`. Two byte-stability fixtures added: the smallest real Heretto troubleshooting topic and a synthetic one with three solutions.',
          'Known limits of this slice, each stated rather than half-built: deleting a whole condition, cause, or remedy in the visual editor is not written back (use the XML pane); `<responsibleParty>` and `<choices>` inside a remedy are preserved but not shown; the `Troubleshooting` template as a fourth New Topic option is still to come.',
          'The 19-pattern placeholder-prose detector in the parser is gone, and topic-type conversion no longer swaps prompt text, because there is none to swap. `resolveStoredTheme` in `useEditorUi` owns the theme-name migration and is pinned by test.',
          'Suite: 60 files, 1101 tests passing, 3 skipped. 32 new tests across troubleshooting round-trips, `<p>`-wrapper patching, true placeholders, and the theme migration.',
        ],
      },
    ],
  },
  {
    version: '0.9.6',
    date: '2026-10-19',
    title: 'The Heretto content root is now a setting. Nothing about your Heretto instance is baked into the app anymore.',
    sections: [
      {
        heading: 'New',
        items: [
          'Heretto Status has a new `Content root folder UUID` field under `Heretto host`. This is the folder the Heretto browser opens on and the folder the connection check probes. Before, it was a fixed value compiled into the app, so the browser and the green indicator only worked against one Heretto instance.',
          '`~/heretto.json` accepts a `rootUuid` key. The README explains how to find yours: ask your Heretto administrator, or read the `id` from any folder in the REST API and follow `parent-folder-id` upward.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'If no root folder is configured, `Test`, `Open from Heretto`, and `Browse from root` now tell you exactly what is missing: `Set the Heretto content root folder UUID in Heretto Status first`. Before, they would have queried a folder that does not exist on your instance and failed with no explanation.',
          'Saving credentials without a root folder reports `Credentials saved. Enter the content root folder UUID to connect.` instead of claiming the connection failed.',
          'Saving credentials from an older client that does not send a root folder keeps the one already stored on disk.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '`HERETTO_ROOT_UUID` is gone from `constants/heretto.ts`. The value lives in `useHerettoCms` state (`herettoRootUuid`), is loaded from `/heretto-credentials` on mount, and reaches `HerettoBrowserModal` as a `rootUuid` prop. The connection probe waits for it instead of firing with a constant.',
          'There is no folder-independent probe endpoint. `/rest/all-files`, `/rest/files`, `/rest/root`, `/rest/whoami`, `/rest/user`, and `/rest/content-root` were all tried against a live instance and all return HTTP 500, so the probe still hits `/rest/all-files/<rootUuid>`.',
          'Automatically discovering the Heretto root folder is now known to be feasible: every folder\'s XML carries `parent-folder-id`, and walking it upward reaches a parentless `master` folder. Not built yet.',
          'Three new tests pin the behaviour: the probe uses the configured root, no root means no probe, and the constant no longer exists.',
        ],
      },
    ],
  },
  {
    version: '0.9.5',
    date: '2026-10-19',
    title: 'Bug sweep: every modal traps focus, the API docs match the API, and the native server stops holding idle connections.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'All eleven modals now share one dialog shell. Before, eight of them (Exit Suggesting Mode, Open from Heretto, Replace in Heretto, Heretto Status, the import verification dialog, Keyboard Shortcuts, What\'s New, and Save Topic) drew their own overlay: Tab could walk out of the dialog into the editor behind it, and closing the dialog did not return focus to the button that opened it. Each now traps Tab inside the dialog, restores focus to the opener on close, and closes on Escape from anywhere, not only while focus happens to be inside it. (WCAG 2.1.2 and 2.4.3.)',
          'Typing in a dialog field no longer risks losing focus. The shared shell reads its close handler through a ref, so a parent that re-renders on every keystroke cannot restart the focus logic mid-word. A field marked `autoFocus` keeps focus; the shell only focuses the first control when nothing inside has focus yet.',
          'The native API server now closes a connection that has not delivered a complete request within 30 seconds. Before, a client that connected and sent nothing held the connection open indefinitely.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '`API.md` now documents the response envelope: every port-3001 response carries `success` and `httpStatus`, and the Swift server derives the real HTTP status line from that field. The documented contract had lagged the code since v0.9.1. Example responses updated; `413` and the idle timeout added to the status table.',
          'Regression tests now pin the three Heretto fixes that shipped untested in v0.9.1: save verification ignores Heretto\'s injected `class` attributes; an HTML body from Heretto can never overwrite a tab or its saved baseline, on Refresh or on the background change poll; and the external-load poller keeps polling after a failed request. New file `tests/heretto-verification-guards.test.tsx`, 8 tests driving the real hooks.',
          'The byte-stability fixture `journey-definition.dita` no longer carries a real author email. The test compares the fixture against its own round-trip, so the edit is self-consistent.',
          'This clears four small bugs from the backlog. Remaining dialog-like overlays not covered by this sweep: the Insert Link and Insert Table popovers in `Toolbar.tsx`, which close on outside click and were not in this sweep\'s scope.',
        ],
      },
    ],
  },
  {
    version: '0.9.4',
    date: '2026-10-19',
    title: 'Connect to any Heretto instance: the host is now a setting, not a constant.',
    sections: [
      {
        heading: 'New',
        items: [
          'The Heretto Settings panel has a new `Heretto host` field above `Email`. Enter your instance hostname (for example `yourcompany.heretto.com`) and the app proxies every Heretto request there. Before, the hostname was fixed in the app and could not be changed without editing source code.',
          '`~/heretto.json` accepts a `host` key alongside `email` and `token`. You can paste the hostname with or without `https://` or a trailing slash; both are stripped before use.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'If no host is configured, the native app now answers Heretto requests with a clear `Heretto host not configured` message that points you to Settings. Before, requests went to a hostname you could not see or change.',
          'Saving credentials from an older client that sends only email and token no longer wipes the host already stored on disk.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The dev server reads the host once at startup, so after changing it you need to restart `npm run dev`. The native app reloads it on every request.',
          'The Heretto content-root folder UUID is still fixed at build time. Browse, search, and the connection check depend on it, so a second Heretto instance will not show as connected yet.',
          'The repository is now public under an all-rights-reserved LICENSE. Native Windows and Linux app shells, renaming the Geotab theme to Navy, and connecting to any Heretto instance (not just one hardcoded tenant) were all filed as future work.',
        ],
      },
    ],
  },
  {
    version: '0.9.3',
    date: '2026-08-04',
    title: 'PUT now shows a diff: AI-drafted content goes to review, not straight into the document.',
    sections: [
      {
        heading: 'New',
        items: [
          '`PUT /api/tabs/:id/content` now stages a proposal instead of applying immediately. The XML pane shows a red/green Monaco diff with an Accept/Reject bar (the same surface used by `insert-section`). The tab\'s content is not changed until you click Accept. Works in any mode, including suggesting mode, and from any base document including a blank skeleton.',
          '`insert-section` now works in suggesting mode. The guard that previously blocked it ("resolve tracked changes before inserting") is gone. Both routes go through the review surface, so there is nothing left to guard against.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'Saving while a review is pending is now refused with a clear error instead of silently pushing the pre-PUT document to Heretto.',
          'Accepting a proposal while in suggesting mode now reports how many unresolved suggestions were discarded, rather than losing them silently.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'This is a contract change: `PUT /api/tabs/:id/content` proposes; it does not apply. Any caller that PUT-then-saved must accept first. `API.md` updated throughout.',
        ],
      },
    ],
  },
  {
    version: '0.9.2',
    date: '2026-08-04',
    title: 'API content now renders in suggesting mode immediately: the AI-drafts-human-reviews workflow unblocked.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          '`PUT /api/tabs/:id/content` while a tab is in suggesting mode now renders in the visual editor and XML pane straight away, with no mode toggle required. Previously, the sync bridge buffered the incoming content behind the suspension that protects live tracked-change marks, and nothing flushed that buffer, leaving the tab blank with no indication anything had gone wrong. The fix applies API whole-document replacements immediately regardless of focus; the new content becomes the base document, and any further edits in suggesting mode are tracked against it.',
          'If an API replacement discards unresolved suggestions, a toast reports how many were lost rather than letting them disappear silently.',
        ],
      },
    ],
  },
  {
    version: '0.9.1',
    date: '2026-08-04',
    title: 'Every dialog now closes with Escape and keeps your keyboard inside it, and Heretto stops reporting problems that were never there.',
    sections: [
      {
        heading: 'Accessibility',
        items: [
          'Escape now closes every dialog. In the Confirm, New Topic, and Download Warning dialogs it did nothing at all: the key handler sat on an element that never held focus, so the keystroke never reached it.',
          'Tab now stays inside the open dialog instead of wandering into the page behind it, and when a dialog closes, focus returns to whatever you were on before it opened. Both behaviours come from one shared **Modal** component rather than being re-implemented per dialog (WCAG 2.1.2, 2.4.3).',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'Saving a topic that was loaded through the API no longer reports a false "remote content differs". Heretto injects `class` attributes on ingest, and the save check was comparing them against your local copy: the same attribute strip that Replace already used is now applied to both sides before comparing.',
          'Refresh and the remote-change poll can no longer overwrite a topic with an error page. Both now confirm Heretto actually returned XML before touching your content. Previously an HTML error response would be written straight into the tab **and** into the saved-state reference.',
          'Content sent to a running editor is no longer lost when a single poll fails. The external-load loop treated one non-OK response as permanent and stopped forever, silently discarding everything queued after it; it now keeps polling.',
        ],
      },
      {
        heading: 'Improvements',
        items: [
          'Release notes render `code` and **bold** inline, and the modal closes with an X button in the top-right corner instead of a full-width button at the bottom.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'API responses from the native bridge now carry an explicit `httpStatus`, which the Swift server reads directly instead of guessing the HTTP status by searching the response text for phrases like "not found". Any error message that happened to contain those words previously changed the status code.',
          'New `components/Modal.tsx` owns overlay, focus trap, focus restore, document-level Escape, and ARIA wiring; `ConfirmModal`, `TopicTypeModal`, and `DownloadWarningModal` are now thin wrappers over it.',
        ],
      },
    ],
  },
  {
    version: '0.9.0',
    date: '2026-07-17',
    title: 'Suggesting mode: tracked changes are now real data: insertions, deletions, and splits you can accept or reject one by one.',
    sections: [
      {
        heading: 'New',
        items: [
          'The pencil button is now a three-way mode control: **Viewing** (read-only), **Suggesting** (edits become tracked changes), and **Editing** (direct edits). In Suggesting mode, typed text shows green underlined, deleted text stays visible with red strikethrough, and pressing Enter marks the paragraph split with a small pilcrow.',
          'A tracked-changes panel docks to the right edge of the editor whenever suggestions exist: every change listed with its text, kind, and time. Click a row to jump to it, or accept/reject each change individually. Accept All / Reject All live in the toolbar with a live change counter.',
          'Every change is durable data in the document model (`TrackedTextNode` carrying a change ID, author, and timestamp), not pixels recomputed from a diff. Deleting your own suggestion retracts it. Backspacing right after your own paragraph split undoes that split.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'Edits that never showed as edits, accepted edits that failed to persist, flickering deletion markers, and the multi-tab highlight collision are all gone by construction: the diff-and-paint machinery (`EditModePlugin`, `TrackedChangesPlugin`, `TrackedDeletionNode`, the per-keystroke LCS diff, CSS Custom Highlights, and raw DOM overlays) has been deleted. Rejecting all suggestions restores the document byte-for-byte; accepting them produces exactly what typing the same edits directly would.',
        ],
      },
      {
        heading: 'Known Limits',
        items: [
          'Tracked changes are session-only. Resolve them before saving to Heretto (a DITA round-trip carrier is a planned follow-up).',
          'In Suggesting mode these are blocked with a toast rather than silently untracked: formatting toggles (Bold/Italic), line breaks, paragraph merges, drag-and-drop, structural inserts, deleting embedded elements (images, ref chips), and IME composition.',
        ],
      },
    ],
  },
  {
    version: '0.8.9',
    date: '2026-07-17',
    title: 'Polish sweep: native-safe clear dialog, serializer performance, and multi-tab edit mode fixes.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'The Clear Contents button now uses the standard confirm modal instead of `window.confirm`, which was silently returning false in the native app (WKWebView has no `WKUIDelegate` wired up, so `window.confirm` always cancels). The button now works in the native app.',
          'The visual editor no longer re-serializes the full document on every caret move or selection change. `OnChangePlugin` now ignores selection-only changes, so only real content edits trigger a round-trip.',
          'The "Last update" indicator in the header now correctly shows "API" (with a green dot) when content was last written by the insert-section API. Before, it showed "Source Code" for all non-editor sources.',
          'Creating a shortdesc by pressing Enter at the end of the title now reliably works after deleting and recreating a shortdesc. The plugin was checking a stale originMap entry whose node had already been removed from the tree.',
          'With two tabs open in Edit Mode simultaneously, each tab now uses an isolated CSS highlight channel for tracked insertions. Before, the second tab\'s highlights overwrote the first tab\'s.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Per-tab `::highlight()` CSS rules are injected dynamically at mount and cleaned up at unmount, replacing the single document-global `tracked-insert` key.',
          'Dead `lib/dita-utils.ts` and `types/dita-block.ts` removed. They were only ever imported by their own test file and had no production consumers.',
          'v0.4.0 release notes corrected: the `format` and `stats` endpoints listed there were part of an early tab API that was never functional. The note now describes the native API accurately.',
        ],
      },
    ],
  },
  {
    version: '0.8.8',
    date: '2026-07-17',
    title: 'API insertions are now reviewed as a precise Monaco XML diff: reliable, validated, byte-exact.',
    sections: [
      {
        heading: 'New',
        items: [
          'When an AI tool or skill proposes content via the insert-section API, the XML pane now shows a read-only red/green Monaco diff with an Accept/Reject bar. What you review is byte-for-byte what gets committed. No more green-highlight edit mode for API insertions.',
          'The Heretto Replace preview diff now strips Heretto-injected class attributes, so the comparison against the live remote topic shows your actual content changes instead of attribute noise.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'API insertions are now reliable with any number of tabs open. The previous implementation silently did nothing when targeting any tab except the most recently opened one.',
          'The API returns success only after the fragment and the resulting document pass validation. Previously it reported success 50 ms before validation ran.',
          'Inserted figures, images, and examples survive accept and save. Previously they could vanish because the accept path re-serialized through the visual editor.',
          'Targeting a replaceId that does not exist is now an explicit error instead of silently appending the content at the end.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'New lib/xml-insert.ts computes the proposed document by string splicing; untouched content stays byte-identical, so the review diff shows only the actual change. The old plugin, its executor slot, and the 50 ms timing race it depended on are retired. 19 new tests.',
        ],
      },
    ],
  },
  {
    version: '0.8.7',
    date: '2026-07-17',
    title: 'Serializer fixes: formatting-only edits, table row add/delete, inline element stamping.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Formatting-only edits (bold/italic/codeph toggles) now serialize correctly instead of being silently discarded.',
          'Table row add/delete in the visual editor now reaches the XML (append/remove phases added to CALS and simpletable walkers).',
          'All inline elements (filepath, term, codeph, uicontrol, etc.) now survive round-trip rewrites instead of flattening to plain text.',
          'Note type attribute (warning, caution, tip) now preserved on recreate.',
          'Xref attributes (scope, type, format) now preserved via originMap instead of being rewritten.',
          'Spurious xmlns attributes no longer corrupt codeblocks containing the literal XHTML namespace string.',
          'Readability score no longer becomes NaN on words like "constructor".',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Five serializer mediums (noteType, inlineAttrs, stripSpuriousXmlns, dl-split, generic inlineTag stamping) plus prototype-chain fix. Byte-stability corpus 9/9, suite green.',
          'Two sources of technical debt identified and filed for future cleanup: three near-duplicate inline-flush implementations that should be consolidated into one, and whitespace handling around processing instructions that is written three times over.',
        ],
      },
    ],
  },
  {
    version: '0.8.6',
    date: '2026-07-17',
    title: 'Save API now correctly reports failure when a Heretto save fails.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          '`POST /api/tabs/:id/save` no longer returns `{success: true}` when the Heretto PUT fails (HTTP 500, network error, etc.). The error is now propagated to callers so the altitude-release-notes workflow and other API consumers can detect and handle save failures correctly.',
          'Passing an unknown tab ID to the save API now returns an explicit error instead of silently saving the wrong (active) tab.',
        ],
      },
    ],
  },
  {
    version: '0.8.5',
    date: '2026-07-17',
    title: 'Security hardening: loopback-only bind, path traversal guard, plaintext credential protection.',
    sections: [
      {
        heading: 'Security',
        items: [
          'The native app HTTP server now binds to 127.0.0.1 only (loopback), making the API unreachable from the LAN. Removed wildcard CORS header (the API is for local tools only).',
          'The `dita://` static file handler now validates that resolved paths stay inside the `dist/` directory, blocking `../../../etc/passwd` traversal attempts.',
          'Credentials endpoints (native and dev server) no longer return the Heretto API token. They return only `{email, hasCredentials}` so the token never travels over the network. The Settings modal token field starts blank. Users must re-enter their token to save, which is correct security practice for any credential.',
          'Added a 10 MB request size cap to the native HTTP server to prevent resource exhaustion.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Synced `Info.plist` `CFBundleShortVersionString` to match the actual app version (was stuck at a retired version number).',
        ],
      },
    ],
  },
  {
    version: '0.8.4',
    date: '2026-06-11',
    title: 'Step info content now renders nested under each step instead of as a placeholder chip.',
    sections: [
      {
        heading: 'Improvements',
        items: [
          'When a procedure step carries supplementary `<info>` content (a code sample, a note, or an extra explanation), the visual editor previously showed only a small placeholder chip like `[codeblock]` or `[info: 2 elements]`. That content now renders as a read-only preview nested beneath the step, so you can see the code, note, or paragraph in context without switching to the XML pane. Editing the info content still happens in the XML pane; the preview is display-only and never alters your saved file.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The info preview serializes to nothing. The original `<info>` element is left byte-for-byte untouched on save. Two new round-trip tests confirm a step with `<info>` (codeblock + note) is byte-stable and that editing a step command leaves the sibling `<info>` undisturbed.',
        ],
      },
    ],
  },
  {
    version: '0.8.3',
    date: '2026-06-11',
    title: 'Definition lists now render in the visual editor instead of collapsing into a wall of text.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Definition lists (`<dl>`) were invisible in the visual editor. When you opened a topic that used a definition list (a list of terms, each paired with a definition); the terms and definitions collapsed into one undifferentiated run of prose, and anything nested inside a definition (a table, a note, extra paragraphs) was dragged into that same flattened text. The XML pane showed the structure correctly, but the visual side was unreadable. Definition lists now render with each term emphasized and its definition indented beneath it, and block content inside a definition (tables, notes, paragraphs) renders normally. The non-standard `<p><dl>…</dl></p>` wrapper that Heretto authors is handled transparently.',
          'While fixing the above, two related content-loss bugs surfaced and were also fixed. An inline element such as `<ph conkeyref>` or `<uicontrol>` was silently dropped when it sat in the same paragraph as a block element. On save, the conkeyref vanished. And an `<image>` placed inside a paragraph could knock the following paragraph out of the saved output entirely. Inline images are now treated as inline content (so they round-trip in place), and inline references and controls are preserved regardless of what else shares their paragraph.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Five new round-trip tests covering definition lists: bare `<dl>`, the `<p>`-wrapped form, a definition containing a nested table and note, editing a term in place, and a definition paragraph mixing a conkeyref, a uicontrol, and an inline image followed by sibling content.',
          'Verified end-to-end against the real Journey Definition topic from Heretto. The `<dl>` structure, conkeyrefs, uicontrols, the six-row table, the note, and the inline image all round-trip without data loss or a stray XHTML namespace.',
        ],
      },
    ],
  },
  {
    version: '0.8.2',
    date: '2026-06-04',
    title: 'Inserting blocks with the + tool and pushing content through the API no longer corrupt your topic with a stray XHTML namespace.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'When you inserted a paragraph, note, code block, or image using the + hover button, accepted the tracked change, and then saved to Heretto, the topic sometimes came back with a stray XHTML namespace (`xmlns="http://www.w3.org/1999/xhtml"`) attached to the inserted elements. Heretto rejected those saves with an HTTP 500. The same corruption could happen when you pushed updated XML through the `PUT /api/tabs/:id/content` endpoint and a freshly introduced element (such as a note that wasn\'t in the topic before) went through a Lexical round-trip before being serialized. Both are fixed: the serializer now strips the XHTML namespace unconditionally (it should never appear in DITA output), and the + tool now stamps each inserted block with its correct DITA identity so the serializer produces clean output from the start.',
          'When you opened a Heretto topic that had an `<xref>` inside a `<note><p>` (the common authoring pattern), the link silently disappeared. The visual editor showed the note\'s text with the link text flattened in, but with no underline and no href. The parser was treating the `<p>` inside a note as an unrecognised inline element and collapsing its content to plain text. The xref is now preserved as a proper clickable link.',
          'When you pushed replacement XML through `PUT /api/tabs/:id/content` where the new content had fewer body elements than the original (for example, replacing three paragraphs with a single note), the extra paragraphs from the old version remained in the output alongside the new note. The serializer\'s DOM walk was exiting early once all the new Lexical nodes were matched and leaving the leftover elements in place. Unmatched recognized body elements are now removed after the walk, so the PUT result contains only the new content.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Five new round-trip tests covering paragraph, note, list, and codeblock block insertion, and the API push round-trip.',
          'Three new round-trip tests from the bug sweep: xref-in-note parse and serialize fidelity; PUT replace producing only new content when master has more elements; and a table with `cols="1"` but two entries per row round-tripping as a 2-column table.',
        ],
      },
    ],
  },
  {
    version: '0.8.1',
    date: '2026-05-28',
    title: 'Sections inserted by AI tools now come back as clean, valid DITA, and you can target a specific element to replace instead of always appending.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'When you accepted a section that an AI tool had inserted, the content arrived in your topic looking right but quietly broke on save. Inline elements like `<uicontrol>` and `<wintitle>` were getting flattened into plain bold text, `<ph conkeyref>` attributes vanished, and a stray XHTML namespace tag attached itself to the accepted section. The DITA you pulled back through `GET /api/tabs/:id/content` was not something you could push to Heretto without hand-editing first. Fixed: the editor now remembers exactly which DITA elements every inline node came from, so when you accept a tracked change the original tags come back out intact.',
        ],
      },
      {
        heading: 'API',
        items: [
          '`POST /api/tabs/:id/insert-section` now accepts almost any block-level element as the fragment root: `<p>`, `<ul>`, `<ol>`, `<note>`, `<codeblock>`, `<table>`, `<simpletable>`, `<fig>`, `<image>`, `<dl>`, `<example>`, `<prereq>`, `<context>`, `<result>`, `<postreq>`, and `<steps>`. This also unblocks flat `<conbody>` topics (the ones with no `<section>` wrapper), which can now receive tracked-change injections. Existing `<section>` fragments still work exactly as before.',
          'New `replaceId` parameter on the insert endpoint. Pass the `id` attribute of any element in the open topic and the injected fragment replaces that element in place instead of appending to the end. The old content shows up as a tracked deletion in red, the new content as a tracked insertion in green, and you accept or reject as normal. If the `replaceId` does not match anything in the topic, the fragment appends as a fallback and the console logs a warning rather than erroring out.',
          '`POST /api/load-content` now treats your tab as a real Heretto-backed document when you pass `herettoTargetUuid` in the request body. The `Save to Heretto` button appears, the file association is set, and conflict detection runs the same way as if you had opened the topic from the browser. Before this, external tools that loaded content and wanted you to save it back had to skip the editor entirely and push to the Heretto API on their own.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'When you are in edit mode and hover the pencil icon, the tooltip now reads `Exit Edit Mode` instead of the stale `Enter Edit Mode`. Clicking the pencil to actually exit is a separate fix coming next release. That path needs a confirmation step first so it does not throw away your pending tracked changes.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Four new serialization round-trip tests covering `<uicontrol>` identity, `<wintitle>` identity, `<ph conkeyref>` preservation, and the absence of the stray XHTML namespace on accepted sections.',
          'Seven new injection tests covering `<p>`, `<ul>`, and `<note>` fragments, multi-element fragments, allowlist rejection for non-block elements, backward compatibility for `<section>` fragments, and the `findLexicalKeyByXmlId` resolution path used by `replaceId`.',
        ],
      },
    ],
  },
  {
    version: '0.8.0',
    date: '2026-05-27',
    title: 'AI tools can now propose a new section directly into your live document. You see it highlighted as a tracked change, and you decide whether to keep it.',
    sections: [
      {
        heading: 'New',
        items: [
          '`POST /api/tabs/:id/insert-section` lets an AI tool send a `<section>` fragment to one of your open tabs. The new content appears right where you are working, highlighted in green as a tracked insertion. The tab drops into Edit Mode automatically so the only thing left for you to do is click `Accept` to keep the section or `Reject` to throw it away. This is built for AI tools that want to suggest a chunk of new content without overwriting your whole topic.',
          'When the request comes in, the editor validates the XML, captures a snapshot of your current document, and appends the new section into the live tree. Because the snapshot did not include the new nodes, the tracked-changes system marks them with the same green styling you already see when you make manual tracked edits. Nothing else in your document moves or changes color. Only the newly added section is highlighted.',
        ],
      },
      {
        heading: 'API',
        items: [
          'The request body is `{ "xml": "<section><title>...</title><p>...</p></section>" }`. On success you get `{ "success": true, "status": "inserting" }`. Invalid XML or an unknown tab ID returns a descriptive error so the calling tool can react.',
        ],
      },
    ],
  },
  {
    version: '0.7.3',
    date: '2026-05-25',
    title: 'A discoverability sweep: a keyboard shortcut cheat sheet, a version browser for past release notes, a first-run hint, and clearer placeholder copy.',
    sections: [
      {
        heading: 'New',
        items: [
          'Press `?` (or `Cmd+/` on Mac, `Ctrl+/` on Windows and Linux) to open a cheat sheet that lists every keyboard shortcut grouped by category: Sync, XML editor, Modals. You can also reach it from `File Options` then `Keyboard shortcuts` if you prefer the mouse. The shortcuts have been there for a while, but they were essentially invisible unless you read the source code.',
          'The release notes window now has a version selector along the left side so you can flip through every shipped release, not just the latest one. When the window opens it still lands on the newest version, and the existing one-shot "show on version bump" behavior is unchanged.',
          'The first time you open a tab, a small hint appears over the editor split: `Edit here or in the XML pane. Press Ctrl+Enter to sync`. It goes away the moment you sync successfully or close it, and you never see it again. New writers no longer have to guess at the two-pane model.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'Placeholder titles now tell you to do something. `Task title`, `Concept title`, and `Reference title` are now `Enter your task title`, and so on. They render in muted italic and vanish the moment you start typing. The old copy looked too much like real content you were supposed to keep.',
          'Toolbar tooltip font size bumped from 10px to 11px. Tiny change, noticeably easier to read at a glance.',
          'Theme dropdown descriptions are tightened into a consistent "what / for whom" pattern: Dark reads `High contrast for low-light work`, Geotab reads `Geotab brand colors`, and the rest follow the same shape.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'The visual editor parser now recognizes template placeholder strings on import (`Enter your task title`, `Short description of the task.`, and the older variants) and applies italic plus muted color so the styling survives a round trip. Backward-compatible: existing topics with the older `Task title` or `Concept title` placeholders still render styled.',
          'New `constants/keyboard-shortcuts.ts` gives shortcuts one place to live. The cheat sheet reads directly from this registry, so future shortcuts only need to be registered once.',
          'Keyboard shortcuts are now registered in a single source of truth (`constants/keyboard-shortcuts.ts`). Future shortcuts only need to be added once; the cheat sheet reads directly from the registry.',
        ],
      },
    ],
  },
  {
    version: '0.7.2',
    date: '2026-05-21',
    title: 'The editor finally feels like a document. A real page canvas, redesigned body element indicators, and a + button to insert blocks without touching XML.',
    sections: [
      {
        heading: 'New',
        items: [
          'Your content now sits on a visible "page" that floats on a contrasting "canvas" background, just like every modern writing tool. Light theme gets a soft drop shadow, the dark themes get a clean border. The two surfaces are tuned per theme so they always read clearly against each other.',
          'Prereq, context, result, and postreq sections now render as fully bordered boxes that are always visible. Hovering one lights up the left border in its accent color and fades in a small label chip at the top left. Because the border space is always reserved, the layout no longer jumps when you hover over a section. The old hover-reveal treatment had a small but irritating shift.',
          'The floating `SHORT DESCRIPTION` label is gone. When the short description is empty, a soft italic placeholder now appears right where you would start typing, and disappears the moment you do. Standard placeholder behavior, finally on the field that needed it most.',
          'Hover any block in the visual editor and a + button appears in the left margin, in the canvas gutter just outside the page. Click it to open a searchable menu: Paragraph, Bulleted list, Numbered list, Note, Code block, Table, Image, and Link. Type to filter, press Enter or click to insert, and the new block drops in right after the one you hovered. Table and Link open their usual dialogs. The rest insert in place.',
        ],
      },
      {
        heading: 'Improvements',
        items: [
          'Dark theme page and canvas backgrounds were only five lightness steps apart, barely enough to tell them apart. Both values are recalibrated so the separation matches the other dark themes.',
          'Geotab theme canvas was near pure black, which made the page look disconnected from the rest of the app. Both values are now anchored in the blue-navy palette the theme is built around.',
        ],
      },
    ],
  },
  {
    version: '0.7.1',
    date: '2026-05-20',
    title: 'A resizable split, word wrap in the XML pane, and a sync hint that knows when to be quiet. Five small things that make long sessions much nicer.',
    sections: [
      {
        heading: 'New',
        items: [
          'Drag the handle between the visual editor and the XML pane to set the split to whatever ratio your current task needs. It is clamped between 20% and 80% so neither side can disappear, and your chosen width is remembered across sessions. The old 50/50 split was fixed.',
          'A new word wrap button in the XML toolbar wraps long lines to the pane width instead of letting them run off the right edge. Toggling is immediate and your preference sticks. Deeply nested or attribute-heavy elements no longer require horizontal scrolling just to read a single tag.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'The hint `Press Ctrl+Enter to sync between editors` now appears only after an edit creates a real divergence between the two panes, and disappears the moment you sync. It used to live there permanently, which trained you to ignore it.',
          'The Heretto folder browser now tells you what it is doing. Instead of a bare spinner you see `Loading your Heretto folders…`, and during search you see live progress like `Searching… 12 / 34 folders.`. If loading hangs for more than three seconds, a retry option appears.',
          'Hover the readability score in the status bar to see what the number actually means. The tooltip explains the human label and notes that 60 to 70 is the right range for technical documentation. The number was always there. The interpretation was not.',
        ],
      },
    ],
  },
  {
    version: '0.7.0',
    date: '2026-05-12',
    title: 'Print and export to PDF. Your topics finally leave the editor as clean, readable documents instead of giant browser screenshots.',
    sections: [
      {
        heading: 'New',
        items: [
          '`File Options` now has a `Print / Export PDF` item. Click it and your topic opens in a clean print window with proper A4 layout, ready for the browser print dialog. Save as PDF from there. The output is a real document: Inter for body text, JetBrains Mono for code, colored note borders for Warning, Caution, Danger, and Tip, prereq/context/result blocks with their labeled left bars, and bordered tables. Steps render as a numbered list with substeps as a lettered sub-list. Before this, printing meant using the browser`s File then Print on the live editor, which rasterized fonts, Monaco internals, and the whole Lexical DOM into a 10MB+ file for a single page of text.',
          'The print serializer now handles the full DITA element set: CALS tables (`<tgroup>`, `<thead>`, `<tbody>`, `<row>`, `<entry>`), simple tables, definition lists, figures with captions, inline elements (`<uicontrol>` as `<kbd>`, `<filepath>`, `<varname>`, `<cmdname>` as monospace, `<xref>` as linked text), footnotes, and every note type. Unknown elements pass their children through transparently instead of dropping content silently.',
          'If your browser blocks the pop-up, you now see `Print blocked. Allow pop-ups for this site` instead of a silent failure.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'The `File Options` and Heretto dropdowns used to get visually clipped by the collapsed XML pane. Both dropdowns lived inside a top bar at the same z-index as the pane`s overlay, so the overlay cut them off. The top bar now sits at a higher z-index, so its dropdowns always render above everything else.',
        ],
      },
    ],
  },
  {
    version: '0.6.2',
    date: '2026-04-14',
    title: 'Cross-references finally look like links, placeholder text reads as editable, and the Heretto connected indicator stops lying.',
    sections: [
      {
        heading: 'New',
        items: [
          '`<xref>` elements now render with an underline in the visual editor so they actually look like the cross-references they are. This sounds like a small CSS tweak, but it unblocked the whole validation layer. The broken-xref red wavy underline and the unresolved-keyref highlight both assumed you could already see where your cross-references were. You could not. The alarm system was built before the house.',
          'The default `Task title` and `Short description of the task.` text now renders muted and italic so it looks like a placeholder, not real content. Until now there was no visual cue that the field needed your attention.',
          'When you convert a new tab from one topic type to another, the template title and short description now swap to match the target type. `Task title` no longer survives a task to concept conversion. If you have already edited those fields, your text is left exactly as it is.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'The Heretto connected indicator was lying when your `~/heretto.json` was missing at startup. The Vite proxy never registered, so any request to `/heretto-api/…` quietly returned the SPA `index.html` at HTTP 200. The old check saw a 200 and lit the green dot. The new check also verifies the response carries an `application/xml` content-type, because an HTML body is never a valid Heretto reply. This was the first lie in a two-step failure: the status said `Connected`, and then the save fell apart.',
          'When a save failed and the server returned an HTML page, the toast used to read `Failed to save to Heretto: Failed to save (HTTP 500) <!DOCTYPE html>…`. You now see `Heretto returned an unexpected response. If you just added credentials, restart the dev server and try again.` That is the second lie fixed.',
        ],
      },
    ],
  },
  {
    version: '0.6.1',
    date: '2026-04-10',
    title: 'Broken cross-references surface immediately. An `<xref>` with no `href` now shows a red wavy underline the moment you write it, not after a build.',
    sections: [
      {
        heading: 'New',
        items: [
          '`<xref>` elements with an empty or missing `href` now show a red wavy underline in the visual editor. The indicator appears the instant the XML syncs and clears as soon as you add a valid href. You no longer need to build to find a cross-reference that points nowhere.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Monaco`s `validateDita()` function now scans for `<xref>` tags with empty, missing, or whitespace-only `href` attributes and flags them as Warning markers. The yellow squiggle in the XML pane and the red wavy underline in the visual pane are independent signals that point at the same thing: this link needs an href.',
          'New `XrefValidationPlugin`, a headless Lexical plugin that uses `registerMutationListener(LinkNode, …)` to toggle the `dita-xref-broken` CSS class on link DOM elements in real time. Same mutation-listener pattern as `ShortdescPlugin`. No tree mutations, no serialization side effects. The broken-xref indicator is purely visual.',
          '14 source-code inspection tests covering the plugin structure, Monaco validation logic, CSS class definition, and plugin mounting in `dita-architect.tsx`.',
        ],
      },
    ],
  },
  {
    version: '0.6.0',
    date: '2026-04-07',
    title: 'Note types, section bars, and a polish sweep. `<note type="warning">` finally gets a color and a label, hidden step content surfaces, and copy gets clearer across the board.',
    sections: [
      {
        heading: 'New',
        items: [
          '`<note type="warning">` now renders with a colored left bar and a `WARNING` label above the content. Caution, Tip, Danger, and Note types each get their own color, and all of them adapt to every theme. You can tell what kind of note you are looking at without checking the XML.',
          '`<title>` elements inside `<section>` elements now have a left border, so section boundaries are easy to scan in long topics. The bar color follows the active theme.',
          'A `<step>` with hidden `<info>` block children now shows inline chips after the command text, like `[codeblock]`, `[p]`, or `[info: 3 elements]` depending on what is in there. The chips are invisible to the serializer (they do not appear in saved output) but they close the silent-failure gap where content existed in the XML and was nowhere to be found in the editor.',
          'A subtle horizontal rule now separates the short description from the body, so the two-part structure of a DITA topic is visible without flipping to the XML pane.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'The `Replace in Heretto` modal grew up. The diff viewer is now 900px wide (up from 600px, capped at 90vw) and fills the available vertical space instead of being stuck at 400px. The diff is the whole point of the preview step. It should not be cramped.',
          'Trying to delete the only remaining row or column in a table now shows a toast: `Can\'t delete the last row` or `Can\'t delete the last column`. Before, the action just silently failed.',
          'Heretto search results now display consistently regardless of how paths come back from the Heretto API.',
          'The `Insert Table` modal now tells you the size limits (`up to 50 rows, 10 columns`), the header row checkbox reads `Include header row (first row as table headers)`, and the keyboard hint matches the link modal: `Press Enter to insert, Escape to cancel.`',
          'Table context menu labels are simpler. The separate `Convert to header row` and `Convert to body row` items are now a single `Toggle header row`. `Merge cells (select multiple cells)` is now the shorter `Merge cells (requires selection)`.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Every `/api/*` response now carries a `success` field (true or false). Error messages are specific too: `Tab with ID "abc" not found` and `Invalid API endpoint format. Expected: /api/tabs/{id}/content` instead of the generic `Not found`. 405 responses now include a JSON body describing the allowed methods.',
          'Fixed two failing tests: corrected assertions in the Heretto image resolution and pending-loads test suites.',
        ],
      },
    ],
  },
  {
    version: '0.5.1',
    date: '2026-04-07',
    title: 'Link integrity and Replace reliability. Links you add visually now actually save, and `Replace in Heretto` stops crying wolf after a successful upload.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'You added a link to existing plain text using the toolbar button, you saw it in the visual editor, and on sync it silently disappeared from the XML. The serializer now checks whether the link structure itself changed, not just the text inside it, before deciding whether the XML needs an update.',
          '`Replace in Heretto` used to report failure after a successful upload. Heretto injects DITA specialization attributes on every element when it ingests content, and the post-upload verification check saw those as a difference and flagged an error. The check now ignores those injected attributes when comparing.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'Links in the visual editor now show a tooltip on hover: `Links open in published output, not in the editor.` so you understand why clicking a link in edit mode does not navigate. The pointer cursor was already telling you it was interactive. The reason it did not respond was missing.',
          'When the `Replace` modal`s verification step finds a difference, that row now shows an amber warning instead of a contradictory green checkmark followed by a red error. Amber means `upload succeeded, but Heretto reformatted the content. Go verify.`',
          'The `Replace` modal error copy is now honest: `Verification failed - remote content differs from uploaded content` is now `Upload succeeded, but Heretto reformatted the content. Check the topic in Heretto to confirm your changes are there.` The `Retry` button is now `Done`, because retrying cannot fix a reformatting difference.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'New round-trip test covers the link-from-scratch case: parses plain-text XML, injects a `LinkNode` programmatically to simulate the toolbar action, and asserts the serialized output contains a well-formed `<xref>` element. The existing tests only covered XML that already had an `<xref>` in it.',
        ],
      },
    ],
  },
  {
    version: '0.5.0',
    date: '2026-03-27',
    title: 'Heretto images, inline validation, and clearer status bar copy. Images render in the editor, broken xrefs get wavy underlines, and the status bar speaks like a writer.',
    sections: [
      {
        heading: 'New',
        items: [
          'Images referenced with relative paths (like `../images/diagram.png`) now resolve and display as real images in the visual editor. You see a shimmer placeholder while the image loads, and the original relative href is preserved in the XML on save.',
          'Broken `<xref>` targets show a red wavy underline, and unresolved keyrefs get a yellow highlight. Validation runs automatically after each sync and updates in real time as you edit. Errors are tracked per tab with no impact on the XML source.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'Freshly opened topics used to show a false `Updated in Heretto` conflict warning that was actually just whitespace differences between your local beautified XML and the raw XML from Heretto. The check now normalizes whitespace before comparing.',
          'The status bar label `Conflict: updated in Heretto` now reads `Changes in both locations`, matching the writer-friendly vocabulary used elsewhere in the UI.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Heretto image resolver with a permanent URL cache. Walks ancestor folder UUIDs to resolve relative DITA image paths, caches resolved URLs permanently (image UUIDs do not change), and reuses the existing folder listing cache.',
          'UUID validation on image content URLs. Defense-in-depth check before constructing `/heretto-api/all-files/{uuid}/content` paths.',
          'New `extractXmlIds` utility for validating internal xref targets.',
          'Inline validation color variables added to all six themes. Broken-xref red and unresolved-keyref yellow adapt to Dark, Light, Claude, Nord, Solarized, and Geotab.',
          'SyncManager extended with an `onValidationTrigger` callback so validation re-runs after a successful XML to Lexical sync.',
          '60+ new tests covering image path resolution, folder traversal, caching, UUID security checks, node state management, and inline validation.',
        ],
      },
    ],
  },
  {
    version: '0.4.0',
    date: '2026-03-17',
    title: 'Insert Table, write API, and a critical parser fix. Tables come from a dialog now, AI tools can edit your content, and task topics with sections finally render correctly.',
    sections: [
      {
        heading: 'New',
        items: [
          'Click the table icon in the toolbar to create a new DITA table. Pick rows (up to 50), columns (up to 10), and whether you want a header row. The output is valid DITA CALS with proper colspec elements.',
          'AI tools like Claude Code can now edit your content and trigger saves through the native API: `PUT /api/tabs/:id/content` (update the XML) and `POST /api/tabs/:id/save` (save to Heretto). This closes the read-write loop the read endpoints started.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'A task topic with `<section>` elements used to come up with no title and no short description visible in the editor. The parser was matching `<title>` and `<shortdesc>` anywhere in the topic, so the H1 and shortdesc inside the first section were stealing the topic-level slot. The parser now scopes to the topic root, so the topic`s own title and shortdesc always appear above section content.',
        ],
      },
      {
        heading: 'Accessibility',
        items: [
          'The Insert Table modal works from the keyboard. Press Enter to create the table, Escape to cancel. Helper text under the inputs reads `Press Enter to create, Escape to cancel.` Same pattern as the link modal.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Bidirectional sync extended with a third update source (`api`) so content loaded through the write endpoints flows to the visual editor automatically.',
          'Native API bridge expanded with write callbacks for content update and save.',
          'Parser uses scoped selectors (`:scope > title`) for reliable heading hierarchy across every DITA topic type.',
          '29 new tests across 8 suites covering table creation, keyboard navigation, the write endpoints, API sync integration, and parser edge cases.',
        ],
      },
    ],
  },
  {
    version: '0.3.2',
    date: '2026-03-16',
    title: 'Table editing in place. Right-click any cell to insert or delete rows and columns, plus a batch of bug fixes and accessibility improvements.',
    sections: [
      {
        heading: 'New',
        items: [
          'Right-click any table cell in the visual editor to insert rows above or below, insert columns left or right, or delete rows and columns. Works for both CALS `<table>` and `<simpletable>` formats. You no longer have to switch to XML to restructure a table.',
          'All three items in the XML toolbar (syntax theme, `Format XML`, collapse) now show tooltips on hover. The `Format XML` tooltip includes its keyboard shortcut: `Format XML (Shift+Alt+F)`.',
        ],
      },
      {
        heading: 'Bug Fixes',
        items: [
          'The status bar used to get stuck on `Unsaved changes` after a successful save to Heretto. It now updates correctly.',
          'Word count and character count used to show zero when a topic first opened. The counters now reflect your content immediately.',
          'Ctrl+Enter now syncs between editors even when both sides have changed. Before, the sync was blocked when changes existed in both locations.',
          'The `Format XML` button is now inside the XML toolbar row instead of floating outside it.',
        ],
      },
      {
        heading: 'Accessibility',
        items: [
          'Every item in the XML toolbar now has an aria-label. The syntax theme dropdown announces `Select syntax theme: {theme}`, and `Format XML` and `Collapse` have matching labels.',
          'Heretto modal copy improvements. The Replace modal shows a specific recovery path (`topic → History tab`), the diff viewer explains `your content matches the version in Heretto`, and the email placeholder uses `your.name@company.com`.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '773 tests across 35 suites. New coverage for table context menu operations, format button placement, bottom toolbar initial state, sync change detection, and XML toolbar tooltips.',
          'Multi-agent development pipeline: a 9-agent workflow (kickoff, architecture, code discovery, implementation, code review, UX review, build verification, testing, wrapup) with three self-healing retry gates.',
        ],
      },
    ],
  },
  {
    version: '0.3.1',
    date: '2026-03-13',
    title: 'Heretto integration. Draft a topic, preview the diff, and replace the live document without leaving the editor.',
    sections: [
      {
        heading: 'New',
        items: [
          'Draft a topic, preview the diff against the live version in Heretto, and replace it directly from the editor. The three-step wizard shows you exactly what will change before you commit. After replacing, the tab becomes a real Heretto-backed document with full save, refresh, and change detection.',
          'External tools can now load DITA content into the editor through a stable HTTP endpoint. Content is validated and beautified automatically. This replaces the older browser-automation approach.',
          'Empty Heretto folders now show `No topics in this folder` with a `Create new topic` button instead of just blank space.',
          'A new toolbar button (or `Shift+Alt+F`) beautifies your XML source. Errors now say `Failed to format XML: Check for syntax errors` instead of a generic message.',
        ],
      },
      {
        heading: 'Accessibility',
        items: [
          'All Heretto modals have proper label associations, aria-live regions on search progress, aria-labels on icon buttons, focus management on open, and aria-labelledby on headings.',
          '`Format XML` and the `Replace` bar buttons have screen reader labels.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'The import toast now says `Imported {fileName}` instead of the developer-centric `Loaded from external tool`.',
          'Theme descriptions are rewritten to help you choose: `High contrast for low-light work`, `Comfortable for extended daytime use`, and so on.',
        ],
      },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-03-13',
    title: 'Visual polish. Body element indicators, a warmer Light theme, and tooltip fixes.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          'Theme dropdown tooltips used to cover the next option down. They now appear to the right.',
        ],
      },
      {
        heading: 'New',
        items: [
          'Prereq, context, result, and postreq blocks now have color bars on the left edge and hover labels. You can tell which DITA element you are in without switching to the XML pane.',
          'The Light theme shifted from cool Slate to warmer Stone tones. Same clarity, easier on the eyes for long sessions.',
        ],
      },
      {
        heading: 'Polish',
        items: [
          'The `Post-Requisite` label is now `Postrequisites`, matching standard DITA terminology.',
        ],
      },
    ],
  },
  {
    version: '0.1.1',
    date: '2026-03-12',
    title: 'Rendering fixes and editor improvements. Codeblocks, tables, and references finally display faithfully in the visual editor.',
    sections: [
      {
        heading: 'Bug Fixes',
        items: [
          '`<codeblock>` elements nested inside `<p>`, `<context>`, `<prereq>`, `<result>`, or `<postreq>` used to silently disappear from the visual editor. They now render.',
          'H2 section headings are now visible on every theme. The text classes use CSS variables instead of hardcoded colors.',
          'Lists inside table cells now render correctly. Mixed inline-and-block content in a table entry is parsed in reading order.',
          'Empty table rows no longer leave blank visual gaps. Rows with no entries are filtered out.',
          'The theme dropdown is no longer hidden behind the Heretto context toolbar.',
          'Concept-to-task conversion used to silently fail when you tried to save to Heretto. Converted task topics now include the required `<steps>` element that the DITA task DTD requires.',
          'When a Heretto save fails, you now see the specific DTD validation details instead of a generic `Failed to save` message.',
          'The visual editor now syncs immediately after a topic type conversion without needing you to click into it first.',
        ],
      },
      {
        heading: 'New',
        items: [
          'Unresolved `<conkeyref>`, `<keyref>`, and `<conref>` references now show as visible chips like `[conkeyref: glossary/term]` instead of blank space. You can see where your unresolved references are.',
          'Table columns now auto-size proportionally based on content length, with a 10% minimum so words do not get broken.',
          'Geotab theme refinements: improved contrast and a clear three-tier hierarchy for text, headings, and muted elements.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          'Pipeline health reporting: real-time dashboard, error categorization, and fallback plan generation when agents fail.',
          'Agent turn limits raised to 50–100 to prevent mid-task timeouts on complex work.',
          '458 tests across 21 suites, with new coverage for topic type conversions, conkeyref placeholders, mixed-content table cells, and CSS variable consistency.',
        ],
      },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-03-10',
    title: 'Stability and usability release. Focused on making the editing experience feel reliable and polished.',
    sections: [
      {
        heading: 'New',
        items: [
          'Edits in the visual editor no longer silently drop attributes, processing instructions, or comments. Round-trip fidelity is now guaranteed.',
          'Fixed a bug that caused false `unsaved changes` warnings after a successful save.',
          'Heretto saves preserve the remote formatting instead of re-serializing the topic from scratch.',
          'Import now does an integrity check. Topics are fetched twice and compared before opening so you do not start work on a corrupted load.',
          'A new Edit Mode. Click the pencil icon to isolate your changes before committing them to the document. Typed insertions are highlighted word-level, and deletions render inline with strikethrough so you can see exactly what you removed. Accept merges your changes into the XML source. Reject restores the snapshot from before you started editing.',
          'Full keyboard navigation across every dropdown menu: arrow keys, Escape, and proper focus management. All modals trap focus, respond to Escape, and carry the right aria-modal attributes.',
          'Multi-tab support. Open several topics side by side, each with its own undo history and sync state.',
          'The status bar shows word count, character count, readability score, encoding, and DITA version.',
          'File browser with breadcrumb navigation, folder-scoped search, and progress indicators. Save new topics to any Heretto folder, or overwrite existing files.',
          'Background polling detects remote changes and shows a change indicator.',
          'Credentials live locally in `~/heretto.json` and are never sent to the browser.',
        ],
      },
      {
        heading: 'Under the Hood',
        items: [
          '239 tests covering XML parsing, sync round-trips, tab management, and Heretto utilities.',
          'Modals broken out into standalone components. The main file shrank by 38%.',
          '7-agent development pipeline with checkpoint-based resume for long-running tasks.',
          'Five themes: Dark, Light, Claude, Nord, and Solarized.',
        ],
      },
    ],
  },
];

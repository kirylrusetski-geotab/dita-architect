import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Tab } from '../types/tab';
import {
  fetchFileRecord, defaultSaveDeps, saveMetadata, type FileRecord, type SaveDeps, type SaveOutcome,
} from '../lib/heretto-metadata';

/**
 * ADR-019 decision 2 — each tab's Heretto metadata: the record read from
 * Heretto, the writer's unsaved edits (the draft), and the last save's outcome.
 *
 * It loads when the Heretto panel is open on a Heretto-backed tab, on reload,
 * after a metadata save, and after a content save of that tab. It never writes
 * a tab: no `setTabs`, no `xmlContent`, so a metadata save cannot move the
 * content, `savedXmlRef` or a dirty flag (MD3), and no loader gains a fetch.
 */
export interface MetadataEntry {
  uuid: string;
  record: FileRecord | null;
  /** Who the lock endpoint named when the record loaded ('' for nobody or unknown). */
  lockHolder: string;
  loading: boolean;
  loadError: string | null;
  /** Field name → unsaved value. */
  draft: Record<string, string>;
  /**
   * Field name → Heretto's value when the writer started editing it. The save's
   * "changed since loaded" check compares against this, so a reload after a
   * content save cannot hide a colleague's change under the draft (review
   * finding 1). A manual Reload, which shows the writer Heretto's values, resets it.
   */
  base: Record<string, string>;
  saving: boolean;
  outcome: SaveOutcome | null;
  /** When the record was read (epoch ms). */
  loadedAt: number | null;
  /** The tab's `herettoLastSaved` when the record was read, so a later content save reloads it. */
  contentSavedAt: number | null;
}

const savedAt = (t: Tab | undefined) => t?.herettoLastSaved?.getTime() ?? null;

const hasDraft = (e: MetadataEntry | undefined) =>
  !!e?.record && Object.entries(e.draft).some(([k, v]) => v.trim() !== (e.record!.meta[k] ?? ''));

const fileLabel = (e: MetadataEntry) => e.record?.name || 'this file';

/** The save's outcome in one line, for a tab that has moved on before the save finished. */
const outcomeLine = (e: MetadataEntry, o: SaveOutcome): string => {
  const f = fileLabel(e);
  switch (o.kind) {
    case 'saved': return o.disturbed.length
      ? `Metadata for ${f} was saved, but ${o.disturbed.map(d => d.name).join(', ')} also changed at the same moment. Check ${f} in Heretto.`
      : `Metadata for ${f} was saved and confirmed.`;
    case 'nothing': return `Nothing to change in ${f}'s metadata.`;
    case 'unconfirmed': return `The metadata save for ${f} was not confirmed (${o.missed.map(m => m.name).join(', ')}). It may still have applied; check ${f} in Heretto. Earlier values: ${o.backupPath}`;
    case 'send-failed': return `The metadata save for ${f} failed: ${o.error} Earlier values: ${o.backupPath}`;
    case 'locked': return `The metadata for ${f} was not saved: it is locked by ${o.holder}.`;
    case 'stale': return `The metadata for ${f} was not saved: ${o.fields.map(x => x.name).join(', ')} changed in Heretto meanwhile.`;
    default: return `The metadata for ${f} was not saved.`;
  }
};

interface Params {
  tabs: Tab[];
  activeTabId: string;
  /** The Heretto panel is open (it loads only then). */
  panelOpen: boolean;
  /** The signed-in account. */
  me: string;
  /** Test seam: the save's requests. */
  deps?: SaveDeps;
}

export function useHerettoMetadata({ tabs, activeTabId, panelOpen, me, deps = defaultSaveDeps }: Params) {
  const [entries, setEntries] = useState<Record<string, MetadataEntry>>({});
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const depsRef = useRef(deps);
  depsRef.current = deps;

  const patch = useCallback((tabId: string, uuid: string, p: Partial<MetadataEntry>) => {
    setEntries(prev => {
      const e = prev[tabId];
      if (!e || e.uuid !== uuid) return prev;   // the tab closed or now points at another file
      return { ...prev, [tabId]: { ...e, ...p } };
    });
  }, []);

  /**
   * `fresh`: a new entry. `keep`: keep the draft and its base (a reload after a content save).
   * `rebase`: keep the draft, and take Heretto's new values as its base (the writer's own Reload).
   */
  const load = useCallback(async (tabId: string, uuid: string, mode: 'fresh' | 'keep' | 'rebase') => {
    const tab = tabsRef.current.find(t => t.id === tabId);
    setEntries(prev => {
      const e = prev[tabId];
      const keep = mode !== 'fresh' && e?.uuid === uuid;
      return {
        ...prev,
        [tabId]: {
          uuid, record: keep ? e.record : null, lockHolder: keep ? e.lockHolder : '', loading: true, loadError: null,
          draft: keep ? e.draft : {}, base: keep && mode === 'keep' ? e.base : {}, saving: false, outcome: keep ? e.outcome : null,
          loadedAt: keep ? e.loadedAt : null, contentSavedAt: savedAt(tab),
        },
      };
    });
    const [rec, lock] = await Promise.all([depsRef.current.getFile(uuid), depsRef.current.getLock(uuid)]);
    if (!rec.ok) { patch(tabId, uuid, { loading: false, loadError: rec.error }); return; }
    setEntries(prev => {
      const e = prev[tabId];
      if (!e || e.uuid !== uuid) return prev;
      // Rebase: every drafted field's base becomes the value Heretto now has.
      const base = mode === 'rebase' ? Object.fromEntries(Object.keys(e.draft).map(k => [k, rec.record.meta[k] ?? ''])) : e.base;
      return { ...prev, [tabId]: { ...e, loading: false, record: rec.record, base, lockHolder: lock.ok ? lock.holder : '', loadedAt: Date.now() } };
    });
  }, [patch]);

  const activeTab = tabs.find(t => t.id === activeTabId);
  const activeUuid = activeTab?.herettoFile?.uuid ?? null;

  // Load the active tab's record when the panel shows it.
  useEffect(() => {
    if (!panelOpen || !activeUuid) return;
    const e = entriesRef.current[activeTabId];
    if (!e || e.uuid !== activeUuid) void load(activeTabId, activeUuid, 'fresh');
  }, [panelOpen, activeTabId, activeUuid, load]);

  // Keep entries in step with the tabs: drop closed or disconnected tabs, reset one whose file changed,
  // and reload one whose content was just saved (Heretto moved last-modified and the checksum).
  useEffect(() => {
    const byId = new Map(tabs.map(t => [t.id, t]));
    const stale = Object.entries(entriesRef.current).filter(([id, e]) => byId.get(id)?.herettoFile?.uuid !== e.uuid).map(([id]) => id);
    for (const id of stale) {
      // A tab that still exists but no longer points at the file (Disconnect, Replace): its unsaved edits go, so say so.
      const e = entriesRef.current[id];
      if (byId.has(id) && hasDraft(e)) toast.warning(`Unsaved metadata changes for ${fileLabel(e)} were discarded: the tab is no longer connected to that file.`);
    }
    if (stale.length) {
      setEntries(prev => {
        const next = { ...prev };
        for (const id of stale) delete next[id];
        return next;
      });
    }
    for (const [id, e] of Object.entries(entriesRef.current)) {
      const t = byId.get(id);
      if (t?.herettoFile?.uuid === e.uuid && !e.loading && !e.saving && savedAt(t) !== e.contentSavedAt) void load(id, e.uuid, 'keep');
    }
  }, [tabs, load]);

  const entry = entries[activeTabId];

  const setField = useCallback((key: string, value: string) => {
    setEntries(prev => {
      const e = prev[activeTabId];
      if (!e?.record) return prev;
      const draft = { ...e.draft };
      const base = { ...e.base };
      const known = key in e.record.meta;
      // Back to Heretto's value: no longer an edit. An added field stays until it is removed.
      if (known && value.trim() === (e.record.meta[key] ?? '')) {
        delete draft[key];
        delete base[key];
      } else {
        if (!(key in base)) base[key] = e.record.meta[key] ?? '';
        draft[key] = value;
      }
      return { ...prev, [activeTabId]: { ...e, draft, base, outcome: e.outcome?.kind === 'saved' || e.outcome?.kind === 'nothing' ? null : e.outcome } };
    });
  }, [activeTabId]);

  const removeAddedField = useCallback((key: string) => {
    setEntries(prev => {
      const e = prev[activeTabId];
      if (!e?.record || key in e.record.meta || !(key in e.draft)) return prev;
      const draft = { ...e.draft };
      const base = { ...e.base };
      delete draft[key];
      delete base[key];
      return { ...prev, [activeTabId]: { ...e, draft, base } };
    });
  }, [activeTabId]);

  const discard = useCallback(() => {
    setEntries(prev => (prev[activeTabId] ? { ...prev, [activeTabId]: { ...prev[activeTabId], draft: {}, base: {}, outcome: null } } : prev));
  }, [activeTabId]);

  const reload = useCallback(() => {
    const e = entriesRef.current[activeTabId];
    if (!e) return;
    patch(activeTabId, e.uuid, { outcome: null });
    void load(activeTabId, e.uuid, 'rebase');
  }, [activeTabId, load, patch]);

  /** Save the active tab's draft. `overwrite` names fields to write although they changed in Heretto. */
  const save = useCallback(async (overwrite?: string[]) => {
    const tabId = activeTabId;
    const e = entriesRef.current[tabId];
    if (!e?.record || e.saving) return;
    const uuid = e.uuid;
    const sent = e.draft;
    patch(tabId, uuid, { saving: true, outcome: null });
    // "Changed since loaded" compares against each drafted field's base, not a record a later reload replaced.
    const loaded = { ...e.record, meta: { ...e.record.meta, ...e.base } };
    const outcome = await saveMetadata({ uuid, loaded, draft: sent, me, overwrite }, depsRef.current);
    if (entriesRef.current[tabId]?.uuid !== uuid) {
      // The tab closed or moved to another file while the save ran: say how it ended, since no panel will.
      const line = outcomeLine(e, outcome);
      if (outcome.kind === 'saved' && !outcome.disturbed.length) toast.success(line); else toast.warning(line);
      return;
    }
    setEntries(prev => {
      const cur = prev[tabId];
      if (!cur || cur.uuid !== uuid) return prev;
      // Only the edits this save carried are done; one made while it ran stays (review finding 4).
      const keepEdits = (draft: Record<string, string>) => Object.fromEntries(Object.entries(draft).filter(([k, v]) => sent[k] !== v));
      const done = outcome.kind === 'saved' || outcome.kind === 'nothing';
      const draft = done ? keepEdits(cur.draft) : cur.draft;
      const base = done ? Object.fromEntries(Object.keys(draft).map(k => [k, cur.base[k] ?? ''])) : cur.base;
      const next: MetadataEntry = { ...cur, saving: false, outcome, draft, base };
      if (outcome.kind === 'saved') Object.assign(next, { record: outcome.record, loadedAt: Date.now(), lockHolder: '' });
      if (outcome.kind === 'locked') next.lockHolder = outcome.holder;
      return { ...prev, [tabId]: next };
    });
  }, [activeTabId, me, patch]);

  const hasUnsaved = useCallback((tabId: string) => hasDraft(entriesRef.current[tabId]), []);

  return { entry, setField, removeAddedField, discard, reload, save, hasUnsaved, activeHasUnsaved: hasDraft(entry) };
}

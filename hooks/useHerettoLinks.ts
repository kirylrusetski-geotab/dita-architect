import { useCallback, useEffect, useRef, useState } from 'react';
import type { Tab } from '../types/tab';
import { fetchLinks, type LinkList } from '../lib/heretto-links';

/**
 * ADR-019 decision 8 — each tab's Links: loaded when the Links panel is open on
 * a Heretto-backed tab, cached per tab, refreshed on request. Never writes a tab.
 */
export interface LinksEntry {
  uuid: string;
  loading: boolean;
  usedBy: LinkList | null;
  dependsOn: LinkList | null;
  checkedAt: number | null;
}

interface Params {
  tabs: Tab[];
  activeTabId: string;
  panelOpen: boolean;
  /** Test seam. */
  fetcher?: typeof fetchLinks;
}

export function useHerettoLinks({ tabs, activeTabId, panelOpen, fetcher = fetchLinks }: Params) {
  const [entries, setEntries] = useState<Record<string, LinksEntry>>({});
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async (tabId: string, uuid: string) => {
    setEntries(prev => ({ ...prev, [tabId]: { uuid, loading: true, usedBy: prev[tabId]?.uuid === uuid ? prev[tabId].usedBy : null, dependsOn: prev[tabId]?.uuid === uuid ? prev[tabId].dependsOn : null, checkedAt: prev[tabId]?.checkedAt ?? null } }));
    const { usedBy, dependsOn } = await fetcherRef.current(uuid);
    setEntries(prev => (prev[tabId]?.uuid === uuid ? { ...prev, [tabId]: { uuid, loading: false, usedBy, dependsOn, checkedAt: Date.now() } } : prev));
  }, []);

  const activeUuid = tabs.find(t => t.id === activeTabId)?.herettoFile?.uuid ?? null;

  useEffect(() => {
    if (!panelOpen || !activeUuid) return;
    const e = entriesRef.current[activeTabId];
    if (!e || e.uuid !== activeUuid) void load(activeTabId, activeUuid);
  }, [panelOpen, activeTabId, activeUuid, load]);

  // Drop closed tabs and tabs that now point at another file (or none).
  useEffect(() => {
    const byId = new Map(tabs.map(t => [t.id, t.herettoFile?.uuid]));
    const gone = Object.entries(entriesRef.current).filter(([id, e]) => byId.get(id) !== e.uuid).map(([id]) => id);
    if (!gone.length) return;
    setEntries(prev => {
      const next = { ...prev };
      for (const id of gone) delete next[id];
      return next;
    });
  }, [tabs]);

  const refresh = useCallback(() => {
    if (activeUuid) void load(activeTabId, activeUuid);
  }, [activeTabId, activeUuid, load]);

  return { entry: entries[activeTabId], refresh };
}

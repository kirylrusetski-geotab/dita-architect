import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronRight, File, FileQuestion, Image, Loader2, Network, RefreshCw } from 'lucide-react';
import type { LinkList, LinkRow } from '../../../lib/heretto-links';
import type { LinksEntry } from '../../../hooks/useHerettoLinks';

/**
 * ADR-019 decision 8 — Used by and Depends on, read-only. A map or topic row
 * opens the file; the file itself, images and other files are not links. A list
 * that could not be read says so and is never shown as empty (MD7).
 */
export interface LinksPanelProps {
  /** The tab's Heretto file name, or null for a tab that is not in Heretto. */
  fileName: string | null;
  entry: LinksEntry | undefined;
  onOpen: (row: LinkRow) => void;
  onRefresh: () => void;
}

const ICON = { map: Network, topic: File, image: Image, other: FileQuestion } as const;

const Rows = ({ list, empty, onOpen, onRefresh, label }: { list: LinkList | null; empty: string; onOpen: (r: LinkRow) => void; onRefresh: () => void; label: string }) => {
  if (!list) return <div className="px-1.5 py-1 text-xs" style={{ color: 'var(--app-text-muted)' }}>Checking…</div>;
  if (!list.ok) {
    return (
      <div role="alert" className="rounded-md px-2.5 py-2 text-[11.5px] leading-snug flex gap-2" style={{ backgroundColor: 'rgba(239,68,68,.12)', border: '1px solid rgba(239,68,68,.45)', color: 'var(--app-text-secondary)' }}>
        <AlertTriangle className="w-[15px] h-[15px] shrink-0 mt-px" style={{ color: '#ef4444' }} />
        <div><b>Could not check</b> {label}. {list.error}
          <div className="mt-1.5"><button type="button" onClick={onRefresh} className="h-[26px] px-2.5 rounded-[5px] text-xs font-semibold hover-app" style={{ backgroundColor: 'var(--app-surface-raised)', border: '1px solid var(--app-border-subtle)', color: 'var(--app-text-secondary)' }}>Try again</button></div>
        </div>
      </div>
    );
  }
  if (!list.rows.length) return <div className="px-1.5 py-1 text-xs" style={{ color: 'var(--app-text-muted)' }}>{empty}</div>;
  return (
    <ul className="m-0 p-0 list-none">
      {list.rows.map((r, i) => {
        const Icon = ICON[r.kind];
        const openable = !r.self && (r.kind === 'map' || r.kind === 'topic');
        const body = (
          <>
            <Icon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--app-text-muted)' }} />
            <span className="min-w-0 text-left">
              <span className="text-xs break-all" style={{ color: 'var(--app-text-primary)' }}>{r.name}</span>
              {r.self && <Tag>this file</Tag>}
              {r.target && <Tag>#{r.target}</Tag>}
              {r.folder && <span className="block text-[10.5px] break-all" style={{ color: 'var(--app-text-muted)' }}>{r.folder}/</span>}
            </span>
          </>
        );
        return (
          <li key={`${r.uuid}-${r.target}-${i}`}>
            {openable
              ? <button type="button" onClick={() => onOpen(r)} title="Open in a new tab" className="w-full flex items-start gap-[7px] px-1.5 py-[5px] rounded hover-app">{body}</button>
              : <div className="flex items-start gap-[7px] px-1.5 py-[5px]">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
};

const Tag = ({ children }: { children: React.ReactNode }) => (
  <span className="ml-1 text-[10px] px-[5px] rounded-[3px] whitespace-nowrap" style={{ border: '1px solid var(--app-border-subtle)', color: 'var(--app-text-muted)' }}>{children}</span>
);

const count = (l: LinkList | null) => (!l ? '' : l.ok ? String(l.rows.length) : '?');

export const LinksPanel = ({ fileName, entry, onOpen, onRefresh }: LinksPanelProps) => {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  if (!fileName) {
    return (
      <div className="px-3.5 py-4 text-xs leading-relaxed" style={{ color: 'var(--app-text-muted)' }}>
        <h4 className="m-0 mb-1.5 text-xs font-semibold" style={{ color: 'var(--app-text-secondary)' }}>No links to check yet</h4>
        Heretto knows what uses a file and what it depends on once the file is in Heretto. Save As to Heretto first.
      </div>
    );
  }
  const sections = [
    { id: 'usedby', title: 'Used by', list: entry?.usedBy ?? null, empty: 'Nothing in Heretto uses this file.', label: 'what uses this file' },
    { id: 'deps', title: 'Depends on', list: entry?.dependsOn ?? null, empty: 'This file depends on nothing else.', label: 'what this file depends on' },
  ];
  return (
    <div className="flex flex-col min-h-0 h-full" data-testid="links-panel">
      <div className="flex items-center gap-1.5 px-2.5 py-[7px] text-[11px]" style={{ borderBottom: '1px solid var(--app-border-subtle)', color: 'var(--app-text-muted)' }}>
        <span className="flex-1">{entry?.loading ? 'Checking…' : entry?.checkedAt ? `Checked at ${new Date(entry.checkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</span>
        <button type="button" onClick={onRefresh} disabled={entry?.loading} aria-label="Check links again" title="Check again"
          className="w-[22px] h-[22px] rounded flex items-center justify-center hover-app-text disabled:opacity-45" style={{ color: 'var(--app-text-muted)' }}>
          {entry?.loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
        {sections.map(s => (
          <div key={s.id} data-testid={`links-section-${s.id}`} style={{ borderBottom: '1px solid var(--app-border-subtle)' }}>
            <button type="button" aria-expanded={!closed[s.id]} onClick={() => setClosed(c => ({ ...c, [s.id]: !c[s.id] }))}
              className="w-full flex items-center gap-1 px-1.5 py-[7px] text-[11px] font-semibold hover-app" style={{ color: 'var(--app-text-secondary)' }}>
              {closed[s.id] ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span className="flex-1 text-left">{s.title}</span>
              <span className="font-medium" style={{ color: 'var(--app-text-muted)' }}>{count(s.list)}</span>
            </button>
            {!closed[s.id] && <div className="px-1 pb-2"><Rows list={s.list} empty={s.empty} onOpen={onOpen} onRefresh={onRefresh} label={s.label} /></div>}
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, Lock, RefreshCw } from 'lucide-react';
import { herettoPanelModel, changedFields } from '../../../lib/metadata-panels';
import { checkNewFieldName, type SaveOutcome } from '../../../lib/heretto-metadata';
import { settableTenantFields, type TenantField } from '../../../lib/heretto-fields';
import type { MetadataEntry } from '../../../hooks/useHerettoMetadata';
import { PanelForm } from './PanelForm';

/**
 * ADR-019 — the Heretto panel: the file's settable fields and what Heretto
 * computes, its own Save, and a banner for every outcome of the save sequence.
 * Everything it shows comes from props; everything it does goes out through
 * callbacks (MD5).
 */
export interface HerettoPanelProps {
  /** The tab's Heretto file name, or null for a tab that is not in Heretto. */
  fileName: string | null;
  entry: MetadataEntry | undefined;
  tenant: TenantField[] | null;
  tenantFailed: boolean;
  /** The signed-in account (its own lock does not block). */
  me: string;
  onEdit: (key: string, value: string) => void;
  onRemoveAdded: (key: string) => void;
  onDiscard: () => void;
  onSave: (overwrite?: string[]) => void;
  onReload: () => void;
  onSaveAs: () => void;
}

type Tone = 'info' | 'warn' | 'err' | 'good';
const TONE: Record<Tone, { bg: string; border: string; icon: string }> = {
  info: { bg: 'color-mix(in srgb, var(--editor-accent) 12%, transparent)', border: 'color-mix(in srgb, var(--editor-accent) 35%, transparent)', icon: 'var(--editor-accent)' },
  warn: { bg: 'rgba(234,179,8,.12)', border: 'rgba(234,179,8,.4)', icon: '#eab308' },
  err: { bg: 'rgba(239,68,68,.12)', border: 'rgba(239,68,68,.45)', icon: '#ef4444' },
  good: { bg: 'rgba(34,197,94,.12)', border: 'rgba(34,197,94,.4)', icon: '#22c55e' },
};

const Banner = ({ tone, children, icon: Icon = tone === 'good' ? CheckCircle2 : tone === 'info' ? Info : AlertTriangle }: { tone: Tone; children: React.ReactNode; icon?: typeof Info }) => (
  <div role={tone === 'err' || tone === 'warn' ? 'alert' : 'status'} className="mx-2.5 mt-2 rounded-md px-2.5 py-2 text-[11.5px] leading-snug flex gap-2"
    style={{ backgroundColor: TONE[tone].bg, border: `1px solid ${TONE[tone].border}`, color: 'var(--app-text-secondary)' }}>
    <Icon className="w-[15px] h-[15px] shrink-0 mt-px" style={{ color: TONE[tone].icon }} />
    <div className="min-w-0">{children}</div>
  </div>
);

const BackupPath = ({ path }: { path: string }) => (
  <div className="mt-1 font-mono text-[10.5px] break-all" style={{ color: 'var(--app-text-muted)' }}>Earlier values: {path}</div>
);

const Btn = ({ children, onClick, primary, disabled }: { children: React.ReactNode; onClick: () => void; primary?: boolean; disabled?: boolean }) => (
  <button type="button" onClick={onClick} disabled={disabled}
    className="h-[26px] px-2.5 rounded-[5px] text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed hover-app"
    style={primary
      ? { backgroundColor: 'var(--editor-accent)', border: '1px solid var(--editor-accent)', color: '#fff' }
      : { backgroundColor: 'var(--app-surface-raised)', border: '1px solid var(--app-border-subtle)', color: 'var(--app-text-secondary)' }}>
    {children}
  </button>
);

const show = (v: string | null) => (v === null ? 'unreadable' : v === '' ? 'not set' : v);

function OutcomeBanner({ outcome, onReload, onSave }: { outcome: SaveOutcome; onReload: () => void; onSave: (overwrite?: string[]) => void }) {
  switch (outcome.kind) {
    case 'saved': {
      const list = outcome.changes.map(c => <span key={c.name}><b>{c.name}</b> <s>{show(c.before)}</s> → {show(c.after)}; </span>);
      return (
        <>
          <Banner tone="good">
            <b>Saved {outcome.changes.length} field{outcome.changes.length === 1 ? '' : 's'} and confirmed</b> by reading them back: {list}
            {outcome.contentChanged ? 'Heretto also reports a new content checksum; open copies of this topic elsewhere may be stale.' : 'The content did not change.'}
            <BackupPath path={outcome.backupPath} />
          </Banner>
          {outcome.disturbed.length > 0 && (
            <Banner tone="warn">
              <b>Another field moved at the same moment:</b>{' '}
              {outcome.disturbed.map(d => <span key={d.name}><b>{d.name}</b> <s>{show(d.before)}</s> → {show(d.after)}; </span>)}
              most likely someone else editing (last modified by {outcome.lastModifiedBy || 'unknown'}). Nothing was restored automatically, because that could undo their edit.
              <div className="mt-1.5 flex gap-1.5"><Btn onClick={onReload}>Reload from Heretto</Btn></div>
            </Banner>
          )}
        </>
      );
    }
    case 'nothing':
      return <Banner tone="info">Nothing to change: Heretto already has these values.</Banner>;
    case 'invalid':
      return <Banner tone="err">These fields can't be saved: <b>{outcome.fields.join(', ')}</b>. Remove them and try again. Nothing was sent.</Banner>;
    case 'read-failed':
      return <Banner tone="err">The file could not be read before saving, so nothing was sent. {outcome.error}<div className="mt-1.5"><Btn onClick={onReload}>Try again</Btn></div></Banner>;
    case 'locked':
      return null; // the lock banner above the fields says it
    case 'lock-unknown':
      return <Banner tone="err">{outcome.error} Nothing was sent.<div className="mt-1.5"><Btn onClick={() => onSave()}>Try again</Btn></div></Banner>;
    case 'stale':
      return (
        <Banner tone="err">
          {outcome.fields.map(f => <span key={f.name}><b>{f.name}</b> changed in Heretto since this panel loaded: it is now <b>{show(f.now)}</b> (was {show(f.loaded)}). </span>)}
          Last modified by {outcome.lastModifiedBy || 'unknown'}. Saving would overwrite their change, so nothing was written.
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Btn onClick={onReload}>Reload from Heretto</Btn>
            <Btn onClick={() => onSave(outcome.fields.map(f => f.name))}>Save anyway, over {outcome.lastModifiedBy || 'their'} change</Btn>
          </div>
        </Banner>
      );
    case 'backup-failed':
      return <Banner tone="err">{outcome.error} Nothing was sent to Heretto.</Banner>;
    case 'send-failed':
      return <Banner tone="err">{outcome.error}<BackupPath path={outcome.backupPath} /><div className="mt-1.5"><Btn onClick={onReload}>Reload from Heretto</Btn></div></Banner>;
    case 'unconfirmed':
      return (
        <Banner tone="err">
          <b>Not confirmed.</b> Heretto accepted the save, but {outcome.readFailed ? 'the file could not be read back, so these could not be checked' : 'three reads one second apart still show'}:{' '}
          {outcome.missed.map(m => <span key={m.name}><b>{m.name}</b> as {show(m.found)}, not {show(m.expected)}; </span>)}
          Heretto may have ignored it, or its reads may be lagging, so it may still have applied. Last modified by {outcome.lastModifiedBy || 'unknown'}.
          <BackupPath path={outcome.backupPath} />
          <div className="mt-1.5"><Btn onClick={onReload}>Reload from Heretto</Btn></div>
        </Banner>
      );
  }
}

function AddField({ entry, tenant, readOnly, onAdd, onCancel }: { entry: MetadataEntry; tenant: TenantField[] | null; readOnly: boolean; onAdd: (k: string, v: string) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const record = entry.record!;
  const known = useMemo(() => (tenant ? settableTenantFields(tenant) : []), [tenant]);
  const check = name.trim() ? checkNewFieldName(name, record, known.map(f => f.name)) : null;
  const suggestions = known.filter(f => !(f.name in record.meta) && !(f.name in entry.draft) && f.name.toLowerCase().startsWith(name.trim().toLowerCase())).slice(0, 6);
  const values = known.find(f => f.name === name.trim())?.values.slice(0, 20) ?? [];
  // Locked or saving: nothing may join the draft (review finding 4).
  const canAdd = !readOnly && !!check?.ok && value.trim() !== '' && !(name.trim() in entry.draft);
  return (
    <div className="mt-2 rounded-md p-2.5" style={{ backgroundColor: 'var(--app-surface-raised)', border: '1px solid var(--app-border-subtle)' }} data-testid="add-field-form">
      <div className="text-[11px] mb-1" style={{ color: 'var(--app-text-muted)' }}>Name</div>
      <input aria-label="New field name" value={name} onChange={e => setName(e.target.value)} autoFocus
        className="w-full h-6 rounded px-1.5 text-xs outline-none" style={{ backgroundColor: 'var(--app-surface)', border: '1px solid var(--app-border-subtle)', color: 'var(--app-text-primary)' }} />
      <div aria-live="polite" data-testid="add-field-check">
        {check && !check.ok && <div className="mt-1 text-[11px]" style={{ color: '#ef4444' }}>{check.error}</div>}
        {check?.ok && check.warning && <div className="mt-1 text-[11px]" style={{ color: '#eab308' }}>{check.warning}</div>}
      </div>
      {suggestions.length > 0 && (
        <ul className="m-0 p-0 list-none mt-1 rounded overflow-hidden" style={{ border: '1px solid var(--app-border-subtle)' }} aria-label="Field names in use">
          {suggestions.map(f => (
            <li key={f.name}>
              <button type="button" onClick={() => setName(f.name)}
                className="w-full flex justify-between px-2 py-1 text-xs hover-app" style={{ color: 'var(--app-text-secondary)' }}>
                <span>{f.name}</span><span style={{ color: 'var(--app-text-muted)' }}>used {f.uses} times</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="text-[11px] mt-2 mb-1" style={{ color: 'var(--app-text-muted)' }}>Value</div>
      <input aria-label="New field value" value={value} onChange={e => setValue(e.target.value)} list={values.length ? 'add-field-values' : undefined}
        className="w-full h-6 rounded px-1.5 text-xs outline-none" style={{ backgroundColor: 'var(--app-surface)', border: '1px solid var(--app-border-subtle)', color: 'var(--app-text-primary)' }} />
      {values.length > 0 && <datalist id="add-field-values">{values.map(v => <option key={v.value} value={v.value} />)}</datalist>}
      <div className="mt-2.5 flex justify-end gap-1.5">
        <Btn onClick={onCancel}>Cancel</Btn>
        <Btn primary disabled={!canAdd} onClick={() => onAdd(name.trim(), value)}>Add</Btn>
      </div>
    </div>
  );
}

const timeOf = (ms: number | null) => (ms === null ? '' : new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

export const HerettoPanel = ({ fileName, entry, tenant, tenantFailed, me, onEdit, onRemoveAdded, onDiscard, onSave, onReload, onSaveAs }: HerettoPanelProps) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [adding, setAdding] = useState(false);

  if (!fileName) {
    return (
      <div className="px-3.5 py-4 text-xs leading-relaxed" style={{ color: 'var(--app-text-muted)' }}>
        <h4 className="m-0 mb-1.5 text-xs font-semibold" style={{ color: 'var(--app-text-secondary)' }}>This tab is not in Heretto yet</h4>
        Heretto metadata belongs to a file in Heretto. Save this topic to Heretto, and its status, Product and other fields appear here.
        <div className="mt-2.5"><Btn onClick={onSaveAs}>Save As to Heretto…</Btn></div>
      </div>
    );
  }
  if (!entry || (!entry.record && entry.loading)) {
    return <div className="px-3.5 py-4 text-xs flex items-center gap-2" style={{ color: 'var(--app-text-muted)' }}><Loader2 className="w-3.5 h-3.5 animate-spin" />Reading metadata from Heretto…</div>;
  }
  if (!entry.record) {
    return <Banner tone="err">The metadata could not be read. {entry.loadError}<div className="mt-1.5"><Btn onClick={onReload}>Try again</Btn></div></Banner>;
  }

  const holder = entry.lockHolder || entry.record.meta['lock-owner'] || '';
  const foreignLock = !!holder && holder.toLowerCase() !== me.trim().toLowerCase();
  const readOnly = foreignLock || entry.saving;
  const model = herettoPanelModel({ record: entry.record, draft: entry.draft, tenant, lockHolder: holder, readOnly });
  const changes = changedFields(model).length;

  return (
    <div className="flex flex-col min-h-0 h-full" data-testid="heretto-panel">
      <div className="flex items-center gap-1.5 px-2.5 py-[7px] text-[11px]" style={{ borderBottom: '1px solid var(--app-border-subtle)', color: 'var(--app-text-muted)' }}>
        <span className="flex-1 min-w-0 truncate"><b style={{ color: 'var(--app-text-secondary)', fontWeight: 600 }}>{fileName}</b>{entry.loadedAt ? ` · read at ${timeOf(entry.loadedAt)}` : ''}</span>
        <button type="button" onClick={onReload} disabled={entry.saving || entry.loading} aria-label="Reload metadata from Heretto" title="Reload from Heretto"
          className="w-[22px] h-[22px] rounded flex items-center justify-center hover-app-text disabled:opacity-45" style={{ color: 'var(--app-text-muted)' }}>
          <RefreshCw className={`w-3.5 h-3.5 ${entry.loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
        {foreignLock && (
          <Banner tone="warn" icon={Lock}>
            <b>Locked by {holder}.</b> Metadata can't be saved while someone else holds the lock. Ask them to finish and release it.
            <div className="mt-1.5"><Btn onClick={onReload}>Check again</Btn></div>
          </Banner>
        )}
        {entry.saving && <Banner tone="info" icon={Loader2}>Saving: writing the backup, sending the change, then reading it back to confirm…</Banner>}
        {entry.outcome && <OutcomeBanner outcome={entry.outcome} onReload={onReload} onSave={onSave} />}
        {tenantFailed && <div className="mx-2.5 mt-2 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>Heretto's list of fields and values could not be read, so suggestions are limited.</div>}
        <PanelForm
          model={model}
          collapsed={collapsed}
          onToggleSection={id => setCollapsed(c => ({ ...c, [id]: !(c[id] ?? model.sections.find(s => s.id === id)?.collapsedByDefault ?? false) }))}
          onEdit={(f, v) => onEdit(f.key, v)}
          onRemove={f => onRemoveAdded(f.key)}
          sectionFooter={id => id !== 'fields' ? null : adding
            ? <AddField entry={entry} tenant={tenant} readOnly={readOnly} onCancel={() => setAdding(false)} onAdd={(k, v) => { onEdit(k, v); setAdding(false); }} />
            : (
              <button type="button" onClick={() => setAdding(true)} disabled={readOnly}
                className="mt-2 w-full h-[26px] rounded text-[11.5px] hover-app disabled:opacity-45 disabled:cursor-not-allowed"
                style={{ color: 'var(--editor-accent)', border: '1px dashed var(--app-border-subtle)' }}>
                + Add field…
              </button>
            )}
        />
      </div>
      <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-2" style={{ borderTop: '1px solid var(--app-border-subtle)', backgroundColor: 'var(--app-surface)' }}>
        <span className="flex-1 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
          {foreignLock ? 'Read-only while locked' : entry.saving ? 'Saving…' : changes ? `${changes} unsaved change${changes === 1 ? '' : 's'}` : 'No changes'}
        </span>
        <Btn onClick={onDiscard} disabled={!changes || readOnly}>Discard</Btn>
        <Btn primary onClick={() => onSave()} disabled={!changes || readOnly}>Save metadata{changes ? ` (${changes})` : ''}</Btn>
      </div>
    </div>
  );
};

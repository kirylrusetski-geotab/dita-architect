import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { isChanged, type PanelField, type PanelModel } from '../../../lib/metadata-panels';

/**
 * ADR-019 decision 1 — draws any panel model: collapsible sections of fields,
 * each field's control chosen by its `kind`, an edited field marked with what it
 * was. Edits go back through `onEdit`; this component reads nothing and writes
 * nothing itself (MD5), so a field added to a model appears here with no change.
 */
/** What a commit-on-blur edit came to: the document changed, nothing needed changing, or it was refused. */
export type EditOutcome = 'changed' | 'unchanged' | 'refused';

interface PanelFormProps {
  model: PanelModel;
  /**
   * An edit. For a `commitOnBlur` field the field's `original` is the value it had
   * when editing began, so the receiver can refuse an edit the document has moved under.
   */
  onEdit: (field: PanelField, value: string) => void | EditOutcome;
  /** Take out a field the writer added in this draft. */
  onRemove?: (field: PanelField) => void;
  /** Section id → collapsed. A section not listed uses its `collapsedByDefault`. */
  collapsed: Record<string, boolean>;
  onToggleSection: (id: string) => void;
  /** Drawn after a section's fields (Add field…). */
  sectionFooter?: (sectionId: string) => React.ReactNode;
  /** A section action's button was pressed. */
  onAction?: (sectionId: string, actionId: string) => void;
}

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--app-surface)', border: '1px solid var(--app-border-subtle)', color: 'var(--app-text-primary)',
};

const wasId = (f: PanelField) => `panel-was-${f.source}-${f.key}`;
const noteId = (f: PanelField) => `panel-note-${f.source}-${f.key}`;

const FieldControl = ({ field, onEdit }: { field: PanelField; onEdit: (v: string, expected?: string) => void | EditOutcome }) => {
  const describedBy = [isChanged(field) ? wasId(field) : '', field.note ? noteId(field) : ''].filter(Boolean).join(' ') || undefined;
  const common = {
    'aria-label': field.label,
    'aria-describedby': describedBy,
    // A select cannot be read-only; a text field can, and stays focusable and copyable (review: accessibility).
    ...(field.kind === 'select' ? { disabled: field.readOnly } : { readOnly: field.readOnly, 'aria-readonly': field.readOnly || undefined }),
    className: 'w-full h-6 rounded px-1.5 text-xs outline-none focus:border-[var(--editor-accent)] disabled:opacity-60 disabled:cursor-not-allowed read-only:opacity-60',
    style: inputStyle,
  };
  if (field.kind === 'select') {
    return (
      <select {...common} value={field.value} onChange={e => onEdit(e.target.value)}>
        {(field.options ?? [field.value]).map(o => <option key={o} value={o}>{o || '(not set)'}</option>)}
      </select>
    );
  }
  if (field.kind === 'date') return <input {...common} type="date" value={field.value} onChange={e => onEdit(e.target.value)} />;
  const listId = field.suggestions?.length ? `panel-suggest-${field.source}-${field.key}` : undefined;
  if (field.commitOnBlur) return <CommitOnBlurInput common={common} field={field} listId={listId} onEdit={onEdit} />;
  return (
    <>
      <input {...common} type="text" value={field.value} placeholder="Not set" list={listId} onChange={e => onEdit(e.target.value)} />
      {listId && <datalist id={listId}>{field.suggestions!.map(s => <option key={s} value={s} />)}</datalist>}
    </>
  );
};

/**
 * A text field that hands its value back on blur or Enter, only when it changed;
 * Escape puts it back. The value at focus is the edit's expected value (so an edit
 * the document has moved under is refused, review finding 4); a document change
 * while you type does not overwrite your text; after a refused or no-op commit the
 * field shows what the document holds (finding 3); text typed but not committed is
 * committed if the field goes away, e.g. on a tab switch (finding 7).
 */
const CommitOnBlurInput = ({ common, field, listId, onEdit }: {
  common: React.InputHTMLAttributes<HTMLInputElement>; field: PanelField; listId?: string; onEdit: (v: string, expected?: string) => void | EditOutcome;
}) => {
  const [text, setText] = useState(field.value);
  const focused = useRef(false);
  const snapshot = useRef(field.value);
  const latest = useRef({ text, onEdit, readOnly: !!field.readOnly });
  latest.current = { text, onEdit, readOnly: !!field.readOnly };
  // A new value from the document replaces what is shown, unless you are typing over the old one.
  useEffect(() => {
    if (!focused.current || latest.current.text === snapshot.current) {
      setText(field.value);
      snapshot.current = field.value;
    }
  }, [field.value]);
  // Gone with text typed and not committed: commit it now rather than drop it.
  useEffect(() => () => {
    const l = latest.current;
    if (!l.readOnly && l.text !== snapshot.current) l.onEdit(l.text, snapshot.current);
  }, []);
  const commit = () => {
    if (field.readOnly || text === snapshot.current) return;
    const outcome = onEdit(text, snapshot.current);
    if (outcome === 'refused' || outcome === 'unchanged') { setText(field.value); snapshot.current = field.value; }
    else snapshot.current = text;
  };
  return (
    <>
      <input {...common} type="text" value={text} placeholder="Not set" list={listId}
        onChange={e => setText(e.target.value)}
        onFocus={() => { focused.current = true; snapshot.current = field.value; setText(field.value); }}
        onBlur={() => { commit(); focused.current = false; }}
        onKeyDown={e => {
          if (e.key === 'Enter') { e.preventDefault(); commit(); }
          if (e.key === 'Escape') { e.stopPropagation(); setText(snapshot.current); }
        }} />
      {listId && <datalist id={listId}>{field.suggestions!.map(s => <option key={s} value={s} />)}</datalist>}
    </>
  );
};

export const PanelForm = ({ model, onEdit, onRemove, collapsed, onToggleSection, sectionFooter, onAction }: PanelFormProps) => (
  <>
    {model.sections.map(section => {
      const closed = collapsed[section.id] ?? !!section.collapsedByDefault;
      return (
        <div key={section.id} data-testid={`panel-section-${section.id}`} style={{ borderBottom: '1px solid var(--app-border-subtle)' }}>
          <button
            type="button"
            onClick={() => onToggleSection(section.id)}
            aria-expanded={!closed}
            className="w-full flex items-center gap-1 px-1.5 py-[7px] text-[11px] font-semibold text-left hover-app"
            style={{ color: 'var(--app-text-secondary)' }}
          >
            {closed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span className="flex-1">{section.title}</span>
            {section.badge && <span className="font-medium" style={{ color: 'var(--app-text-muted)' }}>{section.badge}</span>}
          </button>
          {!closed && (
            <div className="px-2.5 pb-2.5 pt-0.5">
              {section.note && <p className="m-0 mb-1.5 text-[11px] leading-snug" style={{ color: 'var(--app-text-muted)' }}>{section.note}</p>}
              {section.fields.map((field, i) => {
                const changed = isChanged(field);
                const heading = field.group && field.group !== section.fields[i - 1]?.group;
                const count = heading ? section.fields.filter(f => f.group === field.group).length : 0;
                if (field.kind === 'readonly') {
                  return (
                    <div key={field.key} data-testid={`field-${field.key}`} className="grid grid-cols-[120px_1fr] gap-2 py-[3px] text-[11.5px]">
                      <span className="truncate" title={field.key} style={{ color: 'var(--app-text-muted)' }}>{field.label}</span>
                      <span className={field.mono ? 'font-mono text-[10.5px] break-all' : 'break-words'} style={{ color: 'var(--app-text-secondary)' }}>{field.value || '—'}</span>
                    </div>
                  );
                }
                return (
                  <React.Fragment key={field.key}>
                    {heading && (
                      <div className="mt-2.5 mb-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                        {field.group} ({count})
                      </div>
                    )}
                    <div data-testid={`field-${field.key}`} data-changed={changed || undefined} className="relative grid grid-cols-[120px_1fr] items-center gap-2 min-h-[28px]">
                      {changed && <span aria-hidden="true" className="absolute -left-2.5 top-1.5 bottom-1.5 w-0.5 rounded-sm" style={{ backgroundColor: 'var(--editor-accent)' }} />}
                      <span className="truncate text-[11px]" title={field.key} style={{ color: changed ? 'var(--editor-accent)' : 'var(--app-text-muted)' }}>{field.label}</span>
                      <div className="flex items-center gap-1 min-w-0">
                        <div className="flex-1 min-w-0"><FieldControl field={field} onEdit={(v, expected) => onEdit(expected === undefined ? field : { ...field, original: expected }, v)} /></div>
                        {field.removable && onRemove && (
                          <button type="button" onClick={() => onRemove(field)} aria-label={`Remove ${field.label}`} className="w-5 h-5 rounded flex items-center justify-center hover-app-text" style={{ color: 'var(--app-text-muted)' }}>
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    {field.note && (
                      <div className="grid grid-cols-[120px_1fr] gap-2 -mt-0.5 mb-1 text-[10.5px]" style={{ color: 'var(--app-text-muted)' }}>
                        <span />
                        <span id={noteId(field)}>{field.note}</span>
                      </div>
                    )}
                    {changed && (
                      <div className="grid grid-cols-[120px_1fr] gap-2 -mt-0.5 mb-1 text-[10.5px]" style={{ color: 'var(--app-text-muted)' }}>
                        <span />
                        <span id={wasId(field)}>was <s>{field.original || 'not set'}</s></span>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
              {section.actions && section.actions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {section.actions.map(a => (
                    <button key={a.id} type="button" disabled={a.disabled} onClick={() => onAction?.(section.id, a.id)}
                      className="h-[24px] px-2 rounded text-[11.5px] hover-app disabled:opacity-45 disabled:cursor-not-allowed"
                      style={{ color: 'var(--editor-accent)', border: '1px dashed var(--app-border-subtle)' }}>
                      + {a.label}
                    </button>
                  ))}
                </div>
              )}
              {sectionFooter?.(section.id)}
            </div>
          )}
        </div>
      );
    })}
  </>
);

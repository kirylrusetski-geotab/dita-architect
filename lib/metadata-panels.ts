/**
 * ADR-019 decision 1 — the one form model every metadata panel renders from.
 *
 * A panel is sections of fields. A field says where its value lives (`source`:
 * Heretto's metadata, the document, or computed by Heretto), how it is edited
 * (`kind`), and what it was before the writer touched it (`original`). The
 * generic renderer (components/workbench/panels/PanelForm.tsx) draws any model
 * and hands edits back through the panel's own handler; no panel component
 * reads Heretto or the document itself (MD5). Session 4b adds document fields
 * (the Topic, Prolog and Conditions panels) on this same model.
 */
import { computedFieldNames, settableFieldNames, type FileRecord } from './heretto-metadata';
import { settableTenantFields, statusOptions, type TenantField } from './heretto-fields';

export type FieldKind = 'text' | 'select' | 'date' | 'tokens' | 'readonly';
export type FieldSource = 'heretto' | 'document' | 'computed';

export interface PanelField {
  key: string;
  label: string;
  kind: FieldKind;
  source: FieldSource;
  value: string;
  /** The value before any unsaved edit. */
  original: string;
  /** A select's choices. */
  options?: string[];
  /** A text field's suggestions (values other files use). */
  suggestions?: string[];
  /** A heading the renderer draws above the first field of a run with this group. */
  group?: string;
  readOnly?: boolean;
  /** A field the writer added in this draft (the file does not have it yet); it can be taken out again. */
  removable?: boolean;
  /** Draw the value in the monospace face (checksums, classes). */
  mono?: boolean;
  /** Hand the edit back on blur or Enter, not on every keystroke (a document field: each edit re-parses the topic). Escape puts it back. */
  commitOnBlur?: boolean;
  /** Why a field is read-only, shown under it (e.g. a title that holds markup). */
  note?: string;
}

export interface PanelSection {
  id: string;
  title: string;
  /** Shown at the right of the section header (a count, "read-only"). */
  badge?: string;
  collapsedByDefault?: boolean;
  fields: PanelField[];
  /** Buttons under the fields ("Add author"); the panel's `onAction` receives the id. */
  actions?: { id: string; label: string; disabled?: boolean }[];
  /** A line under the section title (e.g. "This topic has no prolog yet"). */
  note?: string;
}

export interface PanelModel { sections: PanelSection[] }

/** A field holds an unsaved edit (computed fields never do). */
export const isChanged = (f: PanelField): boolean => f.source !== 'computed' && f.value.trim() !== f.original.trim();

export const changedFields = (m: PanelModel): PanelField[] => m.sections.flatMap(s => s.fields).filter(isChanged);

const SUGGESTION_LIMIT = 20;

const dateTime = (ms: number | null): string =>
  ms === null ? '' : new Date(ms).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const readonly = (key: string, label: string, value: string, mono = false): PanelField =>
  ({ key, label, kind: 'readonly', source: 'computed', value, original: value, readOnly: true, mono });

/** The computed fields the Computed section names in words; every other protected field follows under its own name. */
const COVERED = new Set([
  'content-type', 'title', 'is-valid', 'validation-err-msg', 'word-count', 'char-count', '__last_modified_by', 'lock-owner',
  'num-open-comments', '__has_broken_links', 'checksum', 'dita-class', 'original-template-label', 'original-template-name',
]);

function computedSection(rec: FileRecord, lockHolder: string): PanelSection {
  const m = (k: string) => rec.meta[k] ?? '';
  const valid = m('is-valid') === 'false'
    ? `not valid${m('validation-err-msg') ? `: ${m('validation-err-msg')}` : ''}`
    : m('is-valid') === 'true' ? 'valid' : m('is-valid');
  const modified = [dateTime(rec.lastModified), m('__last_modified_by') && `by ${m('__last_modified_by')}`].filter(Boolean).join(' ');
  const template = m('original-template-label')
    ? `${m('original-template-label')}${m('original-template-name') ? ` (${m('original-template-name')})` : ''}`
    : m('original-template-name');
  const broken = m('__has_broken_links') === 'true' ? 'yes' : m('__has_broken_links') === 'false' ? 'none' : m('__has_broken_links');
  const fields = [
    readonly('content-type', 'content-type', m('content-type')),
    readonly('title', 'title', m('title')),
    readonly('is-valid', 'valid', valid),
    readonly('word-count', 'word count', m('word-count')),
    readonly('char-count', 'characters', m('char-count')),
    readonly('last-modified', 'last modified', modified),
    readonly('created', 'created', dateTime(rec.created)),
    readonly('owner', 'owner', rec.owner),
    readonly('lock', 'lock', lockHolder || m('lock-owner') || 'not locked'),
    readonly('num-open-comments', 'open comments', m('num-open-comments')),
    readonly('__has_broken_links', 'broken links', broken),
    readonly('checksum', 'checksum', m('checksum'), true),
    readonly('dita-class', 'dita-class', m('dita-class'), true),
    readonly('template', 'template', template),
    ...computedFieldNames(rec).filter(k => !COVERED.has(k)).map(k => readonly(k, k, m(k), true)),
  ];
  return { id: 'computed', title: 'Computed by Heretto', badge: 'read-only', collapsedByDefault: true, fields };
}

export interface HerettoModelInput {
  record: FileRecord;
  /** Field name → unsaved value. */
  draft: Record<string, string>;
  /** The tenant's fields, or null when they could not be read. */
  tenant: TenantField[] | null;
  /** Who holds the lock ('' for nobody). */
  lockHolder: string;
  /** Locked by someone else, or a save in flight. */
  readOnly: boolean;
}

/** ADR-019 decision 3: the Heretto panel. */
export function herettoPanelModel({ record, draft, tenant, lockHolder, readOnly }: HerettoModelInput): PanelModel {
  const { set, unset } = settableFieldNames(record);
  const tenantFields = tenant ? settableTenantFields(tenant) : [];
  const suggestions = (k: string) => (tenantFields.find(f => f.name === k)?.values ?? []).slice(0, SUGGESTION_LIMIT).map(v => v.value);
  const field = (k: string, group?: string): PanelField => {
    const original = record.meta[k] ?? '';
    const value = k in draft ? draft[k] : original;
    return k === 'status'
      ? { key: k, label: k, kind: 'select', source: 'heretto', value, original, options: statusOptions(tenant, original), readOnly }
      : { key: k, label: k, kind: 'text', source: 'heretto', value, original, suggestions: suggestions(k), group, readOnly };
  };
  const added = Object.keys(draft).filter(k => !(k in record.meta) && k !== 'status');
  const fields = [...set.map(k => field(k)), ...added.map(k => ({ ...field(k), removable: !readOnly })), ...unset.map(k => field(k, 'Not set'))];
  return {
    sections: [
      { id: 'fields', title: 'Fields', badge: String(fields.length), fields },
      computedSection(record, lockHolder),
    ],
  };
}

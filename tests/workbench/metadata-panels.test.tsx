// @vitest-environment jsdom
//
// ADR-019 — the panels as components. MD5 (the form model is the only path: no
// panel component reads Heretto or the document, and a field added to a model
// renders with no component change), the Heretto panel's states and its save
// flow through the real hook and the fake tenant, and MD7 at the component level
// (a list that could not be read is "could not check", never empty).
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { PanelForm } from '../../components/workbench/panels/PanelForm';
import { HerettoPanel } from '../../components/workbench/panels/HerettoPanel';
import { LinksPanel } from '../../components/workbench/panels/LinksPanel';
import { useHerettoMetadata, type MetadataEntry } from '../../hooks/useHerettoMetadata';
import { defaultSaveDeps, parseFileRecord } from '../../lib/heretto-metadata';
import { parseFieldFacets } from '../../lib/heretto-fields';
import type { PanelModel } from '../../lib/metadata-panels';
import { serveHeretto, herettoCalls, type FakeTenant } from '../helpers/fakeHeretto';
import { createTab, type Tab } from '../../types/tab';

const ME = 'you@example.com';
const A = 'aaaaaaaa-0000-4000-8000-000000000001';
const panelsDir = join(__dirname, '..', '..', 'components', 'workbench', 'panels');

afterEach(() => { vi.unstubAllGlobals(); });

describe('MD5 — the form model is the only path', () => {
  it('no panel component calls fetch or names xmlContent, savedXmlRef, setTabs or updateTab', () => {
    const files = readdirSync(panelsDir).filter(f => f.endsWith('.tsx'));
    expect(files.sort()).toEqual(['DocumentPanel.tsx', 'HerettoPanel.tsx', 'LinksPanel.tsx', 'PanelForm.tsx']);
    for (const f of files) {
      const src = readFileSync(join(panelsDir, f), 'utf-8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(src, f).not.toMatch(/\bfetch\s*\(|xmlContent|savedXmlRef|setTabs|updateTab/);
    }
  });

  it('a field added to a model renders in the form with no component change, including a document field (Session 4b\'s kind)', () => {
    const onEdit = vi.fn();
    const model: PanelModel = { sections: [{ id: 's', title: 'Topic', fields: [
      { key: 'title', label: 'title', kind: 'text', source: 'document', value: 'Old', original: 'Old' },
      { key: 'xml:lang', label: 'xml:lang', kind: 'select', source: 'document', value: 'en-us', original: 'en-us', options: ['en-us', 'fr-fr'] },
      { key: 'id', label: 'id', kind: 'readonly', source: 'computed', value: 'c1', original: 'c1', readOnly: true },
    ] }] };
    render(<PanelForm model={model} onEdit={onEdit} collapsed={{}} onToggleSection={vi.fn()} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'title' }), { target: { value: 'New' } });
    expect(onEdit).toHaveBeenCalledWith(model.sections[0].fields[0], 'New');
    fireEvent.change(screen.getByRole('combobox', { name: 'xml:lang' }), { target: { value: 'fr-fr' } });
    expect(onEdit).toHaveBeenLastCalledWith(model.sections[0].fields[1], 'fr-fr');
    expect(screen.getByTestId('field-id')).toHaveTextContent('c1');
  });

  it('an edited field is marked and says what it was; a group heading counts its fields; a collapsed section hides its fields', () => {
    const model: PanelModel = { sections: [
      { id: 'f', title: 'Fields', fields: [
        { key: 'status', label: 'status', kind: 'select', source: 'heretto', value: 'new', original: 'draft', options: ['draft', 'new'] },
        { key: 'a', label: 'a', kind: 'text', source: 'heretto', value: '', original: '', group: 'Not set' },
        { key: 'b', label: 'b', kind: 'text', source: 'heretto', value: '', original: '', group: 'Not set' },
      ] },
      { id: 'c', title: 'Computed', collapsedByDefault: true, fields: [{ key: 'x', label: 'x', kind: 'readonly', source: 'computed', value: '1', original: '1' }] },
    ] };
    const onToggle = vi.fn();
    render(<PanelForm model={model} onEdit={vi.fn()} collapsed={{}} onToggleSection={onToggle} />);
    expect(screen.getByTestId('field-status')).toHaveAttribute('data-changed', 'true');
    expect(screen.getByText('draft', { selector: 's' })).toBeInTheDocument();
    expect(screen.getByText('Not set (2)')).toBeInTheDocument();
    expect(screen.queryByTestId('field-x')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Computed/ }));
    expect(onToggle).toHaveBeenCalledWith('c');
  });
});

// ── The Heretto panel ──────────────────────────────────────────────────────

const REC = parseFileRecord(`<resource id="${A}" folder-uuid="f"><name>a.dita</name><metadata><meta name="status">draft</meta><meta name="Product"></meta><meta name="Audience">User</meta><meta name="lock-owner"></meta><meta name="checksum">c1</meta><meta name="__last_modified_by">${ME}</meta></metadata></resource>`)!;
const TENANT = parseFieldFacets({ facetResults: {
  'statusezd_facet_path_separatordraft': 9, 'statusezd_facet_path_separatorsme_review': 3,
  'Componentezd_facet_path_separatorX': 5, 'Productezd_facet_path_separatorP': 4,
} });
const entry = (p: Partial<MetadataEntry> = {}): MetadataEntry => ({
  uuid: A, record: REC, lockHolder: '', loading: false, loadError: null, draft: {}, base: {}, saving: false, outcome: null, loadedAt: 0, contentSavedAt: null, ...p,
});
const noop = () => {};
const panel = (p: Partial<React.ComponentProps<typeof HerettoPanel>> = {}) => (
  <HerettoPanel fileName="a.dita" entry={entry()} tenant={TENANT} tenantFailed={false} me={ME}
    onEdit={noop} onRemoveAdded={noop} onDiscard={noop} onSave={noop} onReload={noop} onSaveAs={noop} {...p} />
);

describe('the Heretto panel', () => {
  it('a tab that is not in Heretto explains itself and offers Save As', () => {
    const onSaveAs = vi.fn();
    render(panel({ fileName: null, entry: undefined, onSaveAs }));
    expect(screen.getByText('This tab is not in Heretto yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save As to Heretto…' }));
    expect(onSaveAs).toHaveBeenCalled();
  });

  it('reading, and a read that failed, each say so', () => {
    const { rerender } = render(panel({ entry: entry({ record: null, loading: true }) }));
    expect(screen.getByText('Reading metadata from Heretto…')).toBeInTheDocument();
    rerender(panel({ entry: entry({ record: null, loadError: 'Heretto answered HTTP 500 when reading the file.' }) }));
    expect(screen.getByRole('alert')).toHaveTextContent(/could not be read.*HTTP 500/);
  });

  it('Fields: status first as a menu of the tenant\'s values; Computed collapsed; Save disabled with no edit', () => {
    render(panel());
    expect(within(screen.getByTestId('field-status')).getByRole('combobox')).toHaveValue('draft');
    expect([...within(screen.getByTestId('field-status')).getAllByRole('option')].map(o => o.textContent)).toEqual(['draft', 'sme_review']);
    expect(screen.queryByTestId('field-checksum')).toBeNull();
    expect(screen.getByRole('button', { name: 'Save metadata' })).toBeDisabled();
    expect(screen.getByText('No changes')).toBeInTheDocument();
  });

  it('someone else\'s lock: a banner naming them, every field read-only, Save disabled', () => {
    render(panel({ entry: entry({ lockHolder: 'colleague@example.com', draft: { status: 'sme_review' } }) }));
    expect(screen.getByRole('alert')).toHaveTextContent('Locked by colleague@example.com.');
    expect(within(screen.getByTestId('field-status')).getByRole('combobox')).toBeDisabled();
    expect(screen.getByRole('button', { name: /Save metadata/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: '+ Add field…' })).toBeDisabled();
  });

  it('your own lock, in any case, does not make the panel read-only', () => {
    render(panel({ entry: entry({ lockHolder: 'YOU@example.com' }) }));
    expect(screen.queryByText(/Locked by/)).toBeNull();
    expect(within(screen.getByTestId('field-status')).getByRole('combobox')).not.toBeDisabled();
  });

  it.each([
    ['saved', { kind: 'saved', changes: [{ name: 'status', before: 'draft', after: 'new' }], disturbed: [], record: REC, backupPath: '/b/1.json', lastModifiedBy: ME, contentChanged: false }, /Saved 1 field and confirmed.*status.*draft.*new.*The content did not change.*Earlier values: \/b\/1\.json/],
    ['nothing', { kind: 'nothing' }, /Nothing to change/],
    ['backup-failed', { kind: 'backup-failed', error: 'The backup could not be written: disk full.' }, /disk full.*Nothing was sent to Heretto/],
    ['unconfirmed', { kind: 'unconfirmed', readFailed: false, missed: [{ name: 'Product', expected: 'P', found: '' }], lastModifiedBy: ME, backupPath: '/b/2.json' }, /Not confirmed.*Product.*not set, not P.*may still have applied.*you@example\.com.*\/b\/2\.json/],
    ['send-failed', { kind: 'send-failed', error: 'Heretto refused the change (HTTP 403).', backupPath: '/b/3.json' }, /HTTP 403.*\/b\/3\.json/],
    ['lock-unknown', { kind: 'lock-unknown', error: 'The lock state is unknown: HTTP 500.' }, /lock state is unknown.*Nothing was sent/],
  ] as const)('the %s outcome has its banner', (_k, outcome, text) => {
    render(panel({ entry: entry({ outcome: outcome as MetadataEntry['outcome'] }) }));
    expect(screen.getByTestId('heretto-panel')).toHaveTextContent(text);
  });

  it('a field that moved at the same moment is a second, separate warning', () => {
    render(panel({ entry: entry({ outcome: { kind: 'saved', changes: [{ name: 'status', before: 'draft', after: 'new' }], disturbed: [{ name: 'Audience', before: 'User', after: 'Partner' }], record: REC, backupPath: '/b', lastModifiedBy: 'colleague@example.com', contentChanged: false } }) }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Another field moved.*Audience.*User.*Partner.*colleague@example\.com.*Nothing was restored/);
  });

  it('a stale refusal offers Reload and Save anyway, which names the fields to overwrite', () => {
    const onSave = vi.fn();
    render(panel({ onSave, entry: entry({ draft: { status: 'new' }, outcome: { kind: 'stale', fields: [{ name: 'status', loaded: 'draft', now: 'in_progress' }], lastModifiedBy: 'colleague@example.com' } }) }));
    expect(screen.getByRole('alert')).toHaveTextContent(/status changed in Heretto.*in_progress.*colleague@example\.com.*nothing was written/);
    fireEvent.click(screen.getByRole('button', { name: /Save anyway, over colleague@example\.com change/ }));
    expect(onSave).toHaveBeenCalledWith(['status']);
  });

  it('Add field: suggests the tenant\'s names the file lacks, refuses a case clash, warns on an unknown name, needs a value', () => {
    const onEdit = vi.fn();
    render(panel({ onEdit }));
    fireEvent.click(screen.getByRole('button', { name: '+ Add field…' }));
    const form = screen.getByTestId('add-field-form');
    expect(within(within(form).getByRole('list', { name: 'Field names in use' })).getAllByRole('button').map(o => o.textContent)).toEqual(['Componentused 5 times']);
    fireEvent.change(within(form).getByRole('textbox', { name: 'New field name' }), { target: { value: 'product' } });
    expect(within(form).getByTestId('add-field-check')).toHaveTextContent('"product" differs from the existing field "Product" only by case.');
    expect(within(form).getByTestId('add-field-check')).toHaveAttribute('aria-live', 'polite');
    fireEvent.change(within(form).getByRole('textbox', { name: 'New field name' }), { target: { value: 'Componnet' } });
    expect(form).toHaveTextContent(/No file in Heretto uses "Componnet" yet/);
    const add = within(form).getByRole('button', { name: 'Add' });
    expect(add).toBeDisabled();
    fireEvent.change(within(form).getByLabelText('New field value'), { target: { value: 'X' } });
    fireEvent.click(add);
    expect(onEdit).toHaveBeenCalledWith('Componnet', 'X');
  });
});

// ── The whole flow, through the real hook and the fake tenant ──────────────

const tenant = (): FakeTenant => ({
  folders: { f: { name: 'F', parent: null } },
  files: { [A]: { name: 'a.dita', folder: 'f', content: '<concept id="a"/>', meta: [['status', 'draft'], ['Product', ''], ['Audience', 'User'], ['checksum', 'c1'], ['__last_modified_by', ME]] } },
});

function Harness({ tab }: { tab: Tab }) {
  const m = useHerettoMetadata({ tabs: [tab], activeTabId: tab.id, panelOpen: true, me: ME, deps: { ...defaultSaveDeps, sleep: async () => {} } });
  return (
    <HerettoPanel fileName="a.dita" entry={m.entry} tenant={TENANT} tenantFailed={false} me={ME}
      onEdit={m.setField} onRemoveAdded={m.removeAddedField} onDiscard={m.discard} onSave={o => { void m.save(o); }} onReload={m.reload} onSaveAs={noop} />
  );
}

describe('editing and saving through the real hook', () => {
  it('edit two fields, add one, save: only those are sent, the banner confirms, the panel shows Heretto\'s new values', async () => {
    serveHeretto(tenant());
    const tab = { ...createTab('<concept id="a"/>'), herettoFile: { uuid: A, name: 'a.dita', path: 'a.dita' } };
    render(<Harness tab={tab} />);
    const status = await screen.findByRole('combobox', { name: 'status' });
    fireEvent.change(status, { target: { value: 'sme_review' } });
    fireEvent.change(screen.getByLabelText('Product'), { target: { value: 'P' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Add field…' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'New field name' }), { target: { value: 'Component' } });
    fireEvent.change(screen.getByLabelText('New field value'), { target: { value: 'X' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('3 unsaved changes')).toBeInTheDocument();
    // An added field can be taken back out, and put in again.
    fireEvent.click(screen.getByRole('button', { name: 'Remove Component' }));
    expect(screen.getByText('2 unsaved changes')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '+ Add field…' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'New field name' }), { target: { value: 'Component' } });
    fireEvent.change(screen.getByLabelText('New field value'), { target: { value: 'X' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save metadata (3)' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Saved 3 fields and confirmed'));
    expect(herettoCalls.filter(c => c.method === 'PUT').map(c => c.body))
      .toEqual(['<metadata><meta name="status">sme_review</meta><meta name="Product">P</meta><meta name="Component">X</meta></metadata>']);
    expect(screen.getByText('No changes')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'status' })).toHaveValue('sme_review');
    expect(screen.getByLabelText('Component')).toHaveValue('X');
  });

  it('Discard drops every edit and sends nothing', async () => {
    serveHeretto(tenant());
    const tab = { ...createTab('<concept id="a"/>'), herettoFile: { uuid: A, name: 'a.dita', path: 'a.dita' } };
    render(<Harness tab={tab} />);
    fireEvent.change(await screen.findByRole('combobox', { name: 'status' }), { target: { value: 'sme_review' } });
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByRole('combobox', { name: 'status' })).toHaveValue('draft');
    expect(herettoCalls.some(c => c.method !== 'GET')).toBe(false);
  });
});

// ── The Links panel ────────────────────────────────────────────────────────

describe('the Links panel', () => {
  const rows = {
    usedBy: { ok: true as const, rows: [
      { uuid: 'm1', name: 'Guide.ditamap', path: 'P/Guide.ditamap', folder: 'P', kind: 'map' as const, target: '', self: false, relative: false },
      { uuid: 't1', name: 'X.dita', path: 'P/W/X.dita', folder: 'P/W', kind: 'topic' as const, target: 'concept-33', self: false, relative: false },
    ] },
    dependsOn: { ok: true as const, rows: [
      { uuid: A, name: 'a.dita', path: 'a.dita', folder: '', kind: 'topic' as const, target: '', self: true, relative: true },
      { uuid: 'i1', name: 'menu.png', path: '../I/menu.png', folder: '../I', kind: 'image' as const, target: '', self: false, relative: true },
    ] },
  };

  it('maps and topics open; the file itself and images are not links', () => {
    const onOpen = vi.fn();
    render(<LinksPanel fileName="a.dita" entry={{ uuid: A, loading: false, checkedAt: 0, ...rows }} onOpen={onOpen} onRefresh={noop} />);
    fireEvent.click(screen.getByRole('button', { name: /Guide\.ditamap/ }));
    expect(onOpen).toHaveBeenCalledWith(rows.usedBy.rows[0]);
    expect(screen.getByRole('button', { name: /X\.dita.*#concept-33/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /a\.dita/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /menu\.png/ })).toBeNull();
    expect(screen.getByText('this file')).toBeInTheDocument();
    expect(within(screen.getByTestId('links-section-usedby')).getByRole('button', { name: /Used by/ })).toHaveTextContent('2');
  });

  it('MD7: a list that could not be read says "Could not check" with Try again, and its count is "?", never 0', () => {
    const onRefresh = vi.fn();
    render(<LinksPanel fileName="a.dita" entry={{ uuid: A, loading: false, checkedAt: 0, usedBy: { ok: false, error: 'Heretto answered with nothing, so this could not be checked.' }, dependsOn: rows.dependsOn }} onOpen={noop} onRefresh={onRefresh} />);
    const used = screen.getByTestId('links-section-usedby');
    expect(within(used).getByRole('alert')).toHaveTextContent('Could not check what uses this file.');
    expect(within(used).queryByText('Nothing in Heretto uses this file.')).toBeNull();
    expect(within(used).getByRole('button', { name: /Used by/ })).toHaveTextContent('?');
    fireEvent.click(within(used).getByRole('button', { name: 'Try again' }));
    expect(onRefresh).toHaveBeenCalled();
  });

  it('an empty list that did read says so plainly; a local tab explains itself', () => {
    const { rerender } = render(<LinksPanel fileName="a.dita" entry={{ uuid: A, loading: false, checkedAt: 0, usedBy: { ok: true, rows: [] }, dependsOn: rows.dependsOn }} onOpen={noop} onRefresh={noop} />);
    expect(screen.getByText('Nothing in Heretto uses this file.')).toBeInTheDocument();
    rerender(<LinksPanel fileName={null} entry={undefined} onOpen={noop} onRefresh={noop} />);
    expect(screen.getByText('No links to check yet')).toBeInTheDocument();
  });
});

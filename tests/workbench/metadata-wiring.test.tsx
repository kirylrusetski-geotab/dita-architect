// @vitest-environment jsdom
//
// ADR-019 — how the panels join the app. MD6 with real content (any subset of
// the six panels stacked, Heretto and Links filled, the rest placeholders; a tab
// that is not in Heretto gains real panels after Save As), decision 6 (closing a
// tab with unsaved metadata asks, and says what would be lost), W2 kept (no
// loader learns about metadata or links), and the main component's wiring.
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, renderHook, act, waitFor } from '@testing-library/react';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PanelColumn } from '../../components/workbench/PanelColumn';
import { HerettoPanel } from '../../components/workbench/panels/HerettoPanel';
import { LinksPanel } from '../../components/workbench/panels/LinksPanel';
import { defaultLayout, togglePanel, STACK_PANEL_IDS } from '../../lib/workbench-layout';
import { useTabManager } from '../../hooks/useTabManager';
import { useHerettoMetadata } from '../../hooks/useHerettoMetadata';
import { useHerettoLinks } from '../../hooks/useHerettoLinks';
import { defaultSaveDeps } from '../../lib/heretto-metadata';
import { serveHeretto } from '../helpers/fakeHeretto';
import { createTab, type Tab } from '../../types/tab';

const root = join(__dirname, '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf-8');
const A = 'aaaaaaaa-0000-4000-8000-000000000001';
const ME = 'you@example.com';

afterEach(() => { vi.unstubAllGlobals(); });

function Column({ tab }: { tab: Tab }) {
  const opts = { tabs: [tab], activeTabId: tab.id, panelOpen: true };
  const m = useHerettoMetadata({ ...opts, me: ME, deps: { ...defaultSaveDeps, sleep: async () => {} } });
  const l = useHerettoLinks(opts);
  let layout = defaultLayout();
  for (const id of STACK_PANEL_IDS) layout = togglePanel(layout, id);
  const name = tab.herettoFile?.name ?? null;
  const noop = () => {};
  return (
    <PanelColumn open={[...STACK_PANEL_IDS]} panels={layout.panels} width={360} onResizeColumn={noop} onResizePanel={noop} onClose={noop}
      renderContent={id => id === 'heretto'
        ? <HerettoPanel fileName={name} entry={m.entry} tenant={null} tenantFailed={false} me={ME} onEdit={m.setField} onRemoveAdded={noop} onDiscard={noop} onSave={noop} onReload={noop} onSaveAs={noop} />
        : id === 'links' ? <LinksPanel fileName={name} entry={l.entry} onOpen={noop} onRefresh={noop} /> : null} />
  );
}

describe('MD6 — the six panels stacked with real content', () => {
  it('all six open in order; Heretto and Links hold content, the rest their placeholders', async () => {
    serveHeretto({
      folders: { f: { name: 'F', parent: null } },
      files: { [A]: { name: 'a.dita', folder: 'f', content: '<concept id="a"/>', meta: [['status', 'draft']], inbound: [] } },
    });
    const tab = { ...createTab('<concept id="a"/>'), herettoFile: { uuid: A, name: 'a.dita', path: 'a.dita' } };
    render(<Column tab={tab} />);
    expect(screen.getAllByRole('region').map(r => r.getAttribute('data-panel'))).toEqual([...STACK_PANEL_IDS]);
    expect(await screen.findByRole('combobox', { name: 'status' })).toHaveValue('draft');
    expect(await screen.findByText('Nothing in Heretto uses this file.')).toBeInTheDocument();
    // Topic, Prolog and Conditions have content from v1.4.1 (this harness renders only Heretto and Links, so they show the generic placeholder).
    for (const t of ['Topic panel', 'Prolog panel', 'Conditions panel', 'AI panel']) expect(screen.getByText(t)).toBeInTheDocument();
  });

  it('a tab that is not in Heretto explains both panels and reads nothing; after Save As it gains them', async () => {
    serveHeretto({ folders: { f: { name: 'F', parent: null } }, files: { [A]: { name: 'a.dita', folder: 'f', content: '<concept id="a"/>', meta: [['status', 'new']] } } });
    const local = createTab('<concept id="a"/>');
    const { rerender } = render(<Column tab={local} />);
    expect(screen.getByText('This tab is not in Heretto yet')).toBeInTheDocument();
    expect(screen.getByText('No links to check yet')).toBeInTheDocument();
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
    rerender(<Column tab={{ ...local, herettoFile: { uuid: A, name: 'a.dita', path: 'a.dita' } }} />);
    expect(await screen.findByRole('combobox', { name: 'status' })).toHaveValue('new');
  });
});

describe('decision 6 — closing a tab with unsaved metadata asks', () => {
  const setup = (metadata: boolean, content: boolean) => {
    const setConfirmModal = vi.fn();
    const ref = { current: (_id: string) => metadata };
    const { result } = renderHook(() => useTabManager({ setIsConvertModalOpen: vi.fn(), setIsNewTopicModalOpen: vi.fn(), setConfirmModal, hasUnsavedMetadataRef: ref }));
    if (content) act(() => { result.current.updateTab(result.current.activeTabId, { xmlContent: '<task id="edited"/>' }); });
    return { result, setConfirmModal };
  };

  it.each([
    [true, false, 'This tab has Heretto metadata changes that haven\'t been saved. Close anyway?'],
    [true, true, 'This tab has edits and Heretto metadata changes that haven\'t been saved. Close anyway?'],
    [false, true, 'This tab has edits that haven\'t been saved. Close anyway?'],
  ])('metadata %s, content %s: the question names what would be lost', (metadata, content, message) => {
    const { result, setConfirmModal } = setup(metadata, content);
    act(() => { result.current.handleCloseTab(result.current.activeTabId); });
    expect(setConfirmModal).toHaveBeenCalledWith({ message, onConfirm: expect.any(Function) });
  });

  it('nothing unsaved closes at once', () => {
    const { result, setConfirmModal } = setup(false, false);
    const before = result.current.activeTabId;
    act(() => { result.current.handleCloseTab(before); });
    expect(setConfirmModal).not.toHaveBeenCalled();
    expect(result.current.activeTabId).not.toBe(before);
  });
});

describe('the wiring', () => {
  it('W2 kept: no loader imports the metadata, links or tenant-field code', () => {
    for (const loader of ['hooks/useExternalLoad.ts', 'lib/native-api-bridge.ts', 'hooks/useHerettoCms.ts', 'hooks/useLocalFile.ts']) {
      expect(read(loader), loader).not.toMatch(/heretto-metadata|heretto-links|heretto-fields|useHerettoMetadata|useHerettoLinks|useTenantFields/);
    }
  });

  it('the main component reads Heretto for the panels only while they show, feeds the close check, and dots the rail', () => {
    const app = read('dita-architect.tsx');
    expect(app).toMatch(/const metadataPanelOpen = !layout\.railHidden && layout\.panels\.heretto\.open;/);
    expect(app).toMatch(/const linksPanelOpen = !layout\.railHidden && layout\.panels\.links\.open;/);
    expect(app).toMatch(/hasUnsavedMetadataRef\.current = metadata\.hasUnsaved;/);
    expect(app).toMatch(/dots=\{metadata\.activeHasUnsaved \? \{ heretto: 'unsaved metadata' \} : \{\}\}/);
    expect(app).toMatch(/openHerettoFile\(\{ uuid: row\.uuid, name: res\.record\.name \|\| row\.name, folderUuid: res\.record\.folderUuid \}/);
  });
});

describe('a links row opens with its folder', () => {
  it('fetchFileRecord gives the folder a row needs (the panel itself never reads Heretto)', async () => {
    serveHeretto({ folders: { f: { name: 'F', parent: null } }, files: { [A]: { name: 'a.dita', folder: 'f', content: '' } } });
    const { fetchFileRecord } = await import('../../lib/heretto-metadata');
    await waitFor(async () => expect(await fetchFileRecord(A)).toMatchObject({ ok: true, record: { folderUuid: 'f', name: 'a.dita' } }));
  });
});

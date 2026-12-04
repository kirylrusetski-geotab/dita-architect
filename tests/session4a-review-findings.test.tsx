// @vitest-environment jsdom
//
// Session 4a's fresh-context adversarial review (2026-12-03): each fixed finding,
// pinned. Numbers are the review's.
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { readFileSync } from 'fs';
import { join } from 'path';
import { serveHeretto, herettoCalls, type FakeTenant } from './helpers/fakeHeretto';
import { useHerettoMetadata } from '../hooks/useHerettoMetadata';
import { useTenantFields } from '../hooks/useTenantFields';
import { defaultSaveDeps, saveMetadata, parseFileRecord, type SaveDeps } from '../lib/heretto-metadata';
import { createTab, type Tab } from '../types/tab';

const toast = vi.hoisted(() => ({ warning: vi.fn(), success: vi.fn() }));
vi.mock('sonner', () => ({ toast }));

const A = 'aaaaaaaa-0000-4000-8000-000000000001';
const ME = 'you@example.com';
const THEM = 'colleague@example.com';
const deps = { ...defaultSaveDeps, sleep: async () => {} };
const root = join(__dirname, '..');
const read = (p: string) => readFileSync(join(root, p), 'utf-8');

const tenant = (): FakeTenant => ({
  folders: { f: { name: 'F', parent: null } },
  files: { [A]: { name: 'a.dita', folder: 'f', content: '<concept id="a"/>', meta: [['status', 'draft'], ['Product', 'a'], ['Region', ''], ['__last_modified_by', ME]] } },
});
const heretto = (): Tab => ({ ...createTab('<concept id="a"/>'), herettoFile: { uuid: A, name: 'a.dita', path: 'a.dita' }, herettoLastSaved: new Date(1000) });
const setMeta = (t: FakeTenant, k: string, v: string) => {
  const meta = t.files[A].meta!;
  const i = meta.findIndex(([n]) => n === k);
  meta[i] = [k, v];
};

beforeEach(() => { toast.warning.mockReset(); toast.success.mockReset(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('finding 1 — a reload after a content save keeps the "changed since loaded" check', () => {
  it('you edit Product a → c, a colleague sets b, you save the content: the metadata save is refused, naming b', async () => {
    const t = tenant();
    serveHeretto(t);
    const tab = heretto();
    const { result, rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [tab], activeTabId: tab.id, panelOpen: true, me: ME, deps } });
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('Product', 'c'); });
    setMeta(t, 'Product', 'b');
    setMeta(t, '__last_modified_by', THEM);
    rerender({ tabs: [{ ...tab, herettoLastSaved: new Date(2000) }], activeTabId: tab.id, panelOpen: true, me: ME, deps });
    await waitFor(() => expect(result.current.entry?.record?.meta.Product).toBe('b'));
    expect(result.current.entry?.draft).toEqual({ Product: 'c' });
    await act(async () => { await result.current.save(); });
    expect(result.current.entry?.outcome).toEqual({ kind: 'stale', fields: [{ name: 'Product', loaded: 'a', now: 'b' }], lastModifiedBy: THEM });
    expect(herettoCalls.some(c => c.method === 'PUT')).toBe(false);
  });

  it('your own Reload shows you Heretto\'s value, so it takes that as the base and the save goes through', async () => {
    const t = tenant();
    serveHeretto(t);
    const tab = heretto();
    const { result } = renderHook(() => useHerettoMetadata({ tabs: [tab], activeTabId: tab.id, panelOpen: true, me: ME, deps }));
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('Product', 'c'); });
    setMeta(t, 'Product', 'b');
    act(() => { result.current.reload(); });
    await waitFor(() => expect(result.current.entry?.record?.meta.Product).toBe('b'));
    await act(async () => { await result.current.save(); });
    expect(result.current.entry?.outcome).toMatchObject({ kind: 'saved', changes: [{ name: 'Product', before: 'b', after: 'c' }] });
  });
});

describe('finding 2 — unsaved metadata is never dropped silently', () => {
  it('a tab that loses its file (Disconnect, Replace) with unsaved metadata says the edits were discarded', async () => {
    serveHeretto(tenant());
    const tab = heretto();
    const { result, rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [tab], activeTabId: tab.id, panelOpen: true, me: ME, deps } });
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('Product', 'c'); });
    rerender({ tabs: [{ ...tab, herettoFile: null }], activeTabId: tab.id, panelOpen: true, me: ME, deps });
    expect(toast.warning).toHaveBeenCalledWith('Unsaved metadata changes for a.dita were discarded: the tab is no longer connected to that file.');
  });

  it('a save that finishes after its tab closed reports how it ended', async () => {
    serveHeretto(tenant());
    const tab = heretto();
    let release!: () => void;
    const gate = new Promise<void>(r => { release = r; });
    const slow: SaveDeps = { ...deps, putMetadata: async (u, b) => { await gate; return defaultSaveDeps.putMetadata(u, b); } };
    const { result, rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [tab], activeTabId: tab.id, panelOpen: true, me: ME, deps: slow } });
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('status', 'new'); });
    let saving!: Promise<void>;
    act(() => { saving = result.current.save(); });
    const other = createTab('<concept id="o"/>');
    rerender({ tabs: [other], activeTabId: other.id, panelOpen: true, me: ME, deps: slow });
    release();
    await act(async () => { await saving; });
    expect(toast.success).toHaveBeenCalledWith('Metadata for a.dita was saved and confirmed.');
  });

  it('Disconnect and Replace ask first when the tab has unsaved metadata', () => {
    const cms = read('hooks/useHerettoCms.ts');
    expect(cms).toMatch(/if \(hasUnsavedMetadataRef\?\.current\(tabId\)\) \{\s*setConfirmModal\(\{\s*message: 'This tab has Heretto metadata changes that haven\\'t been saved\. Disconnecting discards them\. Continue\?'/);
    const app = read('dita-architect.tsx');
    expect(app).toMatch(/if \(hasUnsavedMetadataRef\.current\(activeTabId\)\) \{\s*setConfirmModal\(\{\s*message: 'This tab has Heretto metadata changes that haven\\'t been saved\. Replacing points the tab at another file and discards them\. Continue\?'/);
    expect(app).toMatch(/useHerettoCms\(\{[\s\S]*?hasUnsavedMetadataRef,\s*\}\);/);
  });
});

describe('finding 3 — the panel is keyed by tab, so a half-filled Add field cannot land in another tab', () => {
  it('the main component renders HerettoPanel with key={activeTab.id}', () => {
    expect(read('dita-architect.tsx')).toMatch(/<HerettoPanel\s+key=\{activeTab\.id\}/);
  });
});

describe('finding 4 — an edit made while a save runs is kept', () => {
  it('only the fields the save carried leave the draft', async () => {
    serveHeretto(tenant());
    const tab = heretto();
    let release!: () => void;
    const gate = new Promise<void>(r => { release = r; });
    const slow: SaveDeps = { ...deps, putMetadata: async (u, b) => { await gate; return defaultSaveDeps.putMetadata(u, b); } };
    const { result } = renderHook(() => useHerettoMetadata({ tabs: [tab], activeTabId: tab.id, panelOpen: true, me: ME, deps: slow }));
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('status', 'new'); });
    let saving!: Promise<void>;
    act(() => { saving = result.current.save(); });
    act(() => { result.current.setField('Region', 'EMEA'); });
    release();
    await act(async () => { await saving; });
    expect(result.current.entry?.outcome?.kind).toBe('saved');
    expect(result.current.entry?.draft).toEqual({ Region: 'EMEA' });
  });

  it('Add field\'s Add is disabled while the panel is read-only (locked or saving)', () => {
    expect(read('components/workbench/panels/HerettoPanel.tsx')).toMatch(/const canAdd = !readOnly && /);
  });
});

describe('finding 5 — the tenant\'s fields are read once per session', () => {
  it('closing and reopening the panel sends no second request, and an answer that arrives after closing is kept', async () => {
    let answer!: (v: null) => void;
    const fetcher = vi.fn(() => new Promise<null>(r => { answer = r; }));
    const { result, rerender } = renderHook(p => useTenantFields(p.host, p.root, p.wanted, fetcher), { initialProps: { host: 'h', root: 'r', wanted: true } });
    rerender({ host: 'h', root: 'r', wanted: false });
    await act(async () => { answer(null); });
    expect(result.current.failed).toBe(true);
    rerender({ host: 'h', root: 'r', wanted: true });
    rerender({ host: 'h', root: 'r', wanted: false });
    rerender({ host: 'h', root: 'r', wanted: true });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('a new host or root asks again', () => {
    const fetcher = vi.fn(async () => null);
    const { rerender } = renderHook(p => useTenantFields(p.host, p.root, true, fetcher), { initialProps: { host: 'h', root: 'r' } });
    rerender({ host: 'h2', root: 'r' });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});

describe('finding 6 — a failed read-back after a readable one keeps what the readable one showed', () => {
  it('found is the value last read, not null, and readFailed is false', async () => {
    const rec = parseFileRecord(`<resource id="${A}" folder-uuid="f"><name>a.dita</name><metadata><meta name="status">draft</meta><meta name="__last_modified_by">${THEM}</meta></metadata></resource>`)!;
    let reads = 0;
    const out = await saveMetadata({ uuid: A, loaded: rec, draft: { status: 'new' }, me: ME }, {
      getFile: async () => (++reads <= 2 ? { ok: true, record: rec } : { ok: false, error: 'HTTP 502' }),
      getLock: async () => ({ ok: true, holder: '' }),
      putMetadata: async () => ({ ok: true }),
      writeBackup: async () => ({ ok: true, path: '/b' }),
      sleep: async () => {},
    });
    expect(out).toEqual({ kind: 'unconfirmed', readFailed: false, missed: [{ name: 'status', expected: 'new', found: 'draft' }], lastModifiedBy: THEM, backupPath: '/b' });
  });
});

describe('finding 10 — a dependency row\'s relative path is never used as a folder path', () => {
  it('openLinkedFile passes no fallback path for a relative (dependency) row', () => {
    expect(read('dita-architect.tsx')).toMatch(/row\.relative \|\| row\.kind === 'map' \? undefined : row\.path/);
  });
});

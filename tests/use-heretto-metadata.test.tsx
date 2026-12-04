// @vitest-environment jsdom
//
// ADR-019 decision 2 / MD3 — the per-tab metadata hook: loads only when the
// Heretto panel shows a Heretto-backed tab, keeps a draft per tab, saves through
// the write path, reloads after a content save, and never writes a tab (a
// metadata save leaves xmlContent, savedXmlRef and every dirty flag identical).
import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { readFileSync } from 'fs';
import { join } from 'path';
import { serveHeretto, herettoCalls, type FakeTenant } from './helpers/fakeHeretto';
import { useHerettoMetadata } from '../hooks/useHerettoMetadata';
import { useHerettoLinks } from '../hooks/useHerettoLinks';
import { defaultSaveDeps } from '../lib/heretto-metadata';
import { createTab, type Tab } from '../types/tab';

const A = 'aaaaaaaa-0000-4000-8000-000000000001';
const B = 'bbbbbbbb-0000-4000-8000-000000000002';
const ME = 'you@example.com';
const deps = { ...defaultSaveDeps, sleep: async () => {} };

const tenant = (lockA = ''): FakeTenant => ({
  folders: { f: { name: 'F', parent: null } },
  files: {
    [A]: { name: 'a.dita', folder: 'f', content: '<concept id="a"/>', lock: lockA, meta: [['status', 'draft'], ['Product', ''], ['checksum', 'c1'], ['__last_modified_by', ME]] },
    [B]: { name: 'b.dita', folder: 'f', content: '<concept id="b"/>', meta: [['status', 'published'], ['Audience', 'User']] },
  },
});

const heretto = (uuid: string, name: string): Tab => {
  const t = createTab(`<concept id="${name}"/>`);
  return { ...t, herettoFile: { uuid, name, path: name }, herettoLastSaved: new Date(1000) };
};
const fileReads = (uuid: string) => herettoCalls.filter(c => c.method === 'GET' && c.url === `/heretto-api/all-files/${uuid}`).length;

afterEach(() => { vi.unstubAllGlobals(); });

describe('useHerettoMetadata', () => {
  it('reads nothing while the panel is closed or for a tab that is not in Heretto', async () => {
    serveHeretto(tenant());
    const local = createTab('<concept id="x"/>');
    const { rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [local], activeTabId: local.id, panelOpen: true, me: ME, deps } });
    const a = heretto(A, 'a.dita');
    rerender({ tabs: [local, a], activeTabId: a.id, panelOpen: false, me: ME, deps });
    await new Promise(r => setTimeout(r, 0));
    expect(herettoCalls).toEqual([]);
  });

  it('loads the record and the lock when the panel shows the tab; someone else\'s lock is known before any save', async () => {
    serveHeretto(tenant('colleague@example.com'));
    const a = heretto(A, 'a.dita');
    const { result } = renderHook(() => useHerettoMetadata({ tabs: [a], activeTabId: a.id, panelOpen: true, me: ME, deps }));
    await waitFor(() => expect(result.current.entry?.record?.meta.status).toBe('draft'));
    expect(result.current.entry?.lockHolder).toBe('colleague@example.com');
    expect(herettoCalls.map(c => c.url).sort()).toEqual([`/heretto-api/all-files/${A}`, `/heretto-api/all-files/${A}/lock`]);
  });

  it('a draft per tab survives switching tabs; setting a field back to Heretto\'s value is no edit', async () => {
    serveHeretto(tenant());
    const a = heretto(A, 'a.dita');
    const b = heretto(B, 'b.dita');
    const { result, rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [a, b], activeTabId: a.id, panelOpen: true, me: ME, deps } });
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('status', 'sme_review'); });
    expect(result.current.activeHasUnsaved).toBe(true);
    rerender({ tabs: [a, b], activeTabId: b.id, panelOpen: true, me: ME, deps });
    await waitFor(() => expect(result.current.entry?.record?.meta.status).toBe('published'));
    expect(result.current.activeHasUnsaved).toBe(false);
    expect(result.current.hasUnsaved(a.id)).toBe(true);
    rerender({ tabs: [a, b], activeTabId: a.id, panelOpen: true, me: ME, deps });
    expect(result.current.entry?.draft).toEqual({ status: 'sme_review' });
    act(() => { result.current.setField('status', 'draft'); });
    expect(result.current.entry?.draft).toEqual({});
    expect(result.current.hasUnsaved(a.id)).toBe(false);
  });

  it('MD3: a save updates the record and clears the draft, and every tab object is untouched', async () => {
    serveHeretto(tenant());
    const a = heretto(A, 'a.dita');
    const before = { xml: a.xmlContent, saved: a.savedXmlRef.current, dirty: a.herettoDirty, remote: a.herettoRemoteChanged, ref: a.savedXmlRef };
    const tabs = [a];
    const { result } = renderHook(() => useHerettoMetadata({ tabs, activeTabId: a.id, panelOpen: true, me: ME, deps }));
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('status', 'sme_review'); result.current.setField('Product', 'P'); });
    await act(async () => { await result.current.save(); });
    expect(result.current.entry?.outcome?.kind).toBe('saved');
    expect(result.current.entry?.record?.meta).toMatchObject({ status: 'sme_review', Product: 'P' });
    expect(result.current.entry?.draft).toEqual({});
    expect(tabs[0]).toBe(a);
    expect({ xml: a.xmlContent, saved: a.savedXmlRef.current, dirty: a.herettoDirty, remote: a.herettoRemoteChanged, ref: a.savedXmlRef }).toEqual(before);
  });

  it('MD3: the hook has no way to write a tab (it never names setTabs, updateTab or xmlContent)', () => {
    const src = readFileSync(join(__dirname, '..', 'hooks', 'useHerettoMetadata.ts'), 'utf-8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(src).not.toMatch(/setTabs|updateTab|xmlContent|savedXmlRef/);
  });

  it('a refused save keeps the draft; Save anyway names the fields to overwrite', async () => {
    const t = tenant();
    serveHeretto(t);
    const a = heretto(A, 'a.dita');
    const { result } = renderHook(() => useHerettoMetadata({ tabs: [a], activeTabId: a.id, panelOpen: true, me: ME, deps }));
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('status', 'sme_review'); });
    t.files[A].meta![0] = ['status', 'in_progress'];
    await act(async () => { await result.current.save(); });
    expect(result.current.entry?.outcome).toMatchObject({ kind: 'stale', fields: [{ name: 'status', now: 'in_progress' }] });
    expect(result.current.entry?.draft).toEqual({ status: 'sme_review' });
    await act(async () => { await result.current.save(['status']); });
    expect(result.current.entry?.outcome?.kind).toBe('saved');
  });

  it('a content save of the tab reloads the record and keeps the draft', async () => {
    const t = tenant();
    serveHeretto(t);
    const a = heretto(A, 'a.dita');
    const { result, rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [a], activeTabId: a.id, panelOpen: true, me: ME, deps } });
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('Product', 'P'); });
    t.files[A].meta![2] = ['checksum', 'c2'];
    const reads = fileReads(A);
    rerender({ tabs: [{ ...a, herettoLastSaved: new Date(2000) }], activeTabId: a.id, panelOpen: true, me: ME, deps });
    await waitFor(() => expect(result.current.entry?.record?.meta.checksum).toBe('c2'));
    expect(fileReads(A)).toBe(reads + 1);
    expect(result.current.entry?.draft).toEqual({ Product: 'P' });
  });

  it('a closed tab, or one that now points at another file, loses its entry', async () => {
    serveHeretto(tenant());
    const a = heretto(A, 'a.dita');
    const b = heretto(B, 'b.dita');
    const { result, rerender } = renderHook(p => useHerettoMetadata(p), { initialProps: { tabs: [a, b], activeTabId: a.id, panelOpen: true, me: ME, deps } });
    await waitFor(() => expect(result.current.entry?.record).toBeTruthy());
    act(() => { result.current.setField('Product', 'P'); });
    rerender({ tabs: [b], activeTabId: b.id, panelOpen: true, me: ME, deps });
    expect(result.current.hasUnsaved(a.id)).toBe(false);
    const a2 = { ...a, herettoFile: { uuid: B, name: 'b.dita', path: 'b.dita' } };
    rerender({ tabs: [a2, b], activeTabId: a2.id, panelOpen: true, me: ME, deps });
    await waitFor(() => expect(result.current.entry?.record?.meta.status).toBe('published'));
  });

  it('a record that cannot be read says so', async () => {
    serveHeretto(tenant(), { [`/heretto-api/all-files/${A}`]: 500 });
    const a = heretto(A, 'a.dita');
    const { result } = renderHook(() => useHerettoMetadata({ tabs: [a], activeTabId: a.id, panelOpen: true, me: ME, deps }));
    await waitFor(() => expect(result.current.entry?.loadError).toMatch(/HTTP 500/));
    expect(result.current.entry?.record).toBeNull();
  });
});

describe('useHerettoLinks', () => {
  it('loads once per tab while the panel is open, refreshes on request, and drops closed tabs', async () => {
    const fetcher = vi.fn(async () => ({ usedBy: { ok: true as const, rows: [] }, dependsOn: { ok: false as const, error: 'x' } }));
    const a = heretto(A, 'a.dita');
    const local = createTab('<concept id="l"/>');
    const { result, rerender } = renderHook(p => useHerettoLinks(p), { initialProps: { tabs: [a, local], activeTabId: a.id, panelOpen: true, fetcher } });
    await waitFor(() => expect(result.current.entry?.loading).toBe(false));
    expect(fetcher).toHaveBeenCalledTimes(1);
    rerender({ tabs: [a, local], activeTabId: local.id, panelOpen: true, fetcher });
    expect(result.current.entry).toBeUndefined();
    rerender({ tabs: [a, local], activeTabId: a.id, panelOpen: true, fetcher });
    expect(fetcher).toHaveBeenCalledTimes(1);
    act(() => { result.current.refresh(); });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    rerender({ tabs: [local], activeTabId: local.id, panelOpen: true, fetcher });
    rerender({ tabs: [a, local], activeTabId: a.id, panelOpen: true, fetcher });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(3));
  });
});

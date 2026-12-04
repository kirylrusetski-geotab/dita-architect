// @vitest-environment jsdom
//
// ADR-019 decision 8 / MD7 — the Links panel's data (lib/heretto-links.ts):
// rows come from `…/links/inbound` and `…/links/dependencies` only; a row's kind
// is read from its file name; the file itself is marked; a non-200, a network
// failure, an empty body (the live tenant's answer for an unknown UUID) or an
// unexpected element is "could not check", never an empty list.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { serveHeretto, herettoRequests, type FakeTenant } from './helpers/fakeHeretto';
import { parseInbound, parseDependencies, fetchLinks, linkKind, displayPath } from '../lib/heretto-links';

const T = '1c7faaa6-0000-4000-8000-000000000001';
const MAP = 'efb42753-0000-4000-8000-000000000002';
const XREF = 'f2d7a043-0000-4000-8000-000000000003';
const IMG = '89b44ab0-0000-4000-8000-000000000004';

const tenant = (): FakeTenant => ({
  folders: { fold: { name: 'Docs', parent: null } },
  files: {
    [T]: {
      name: 'Expansion_Factors.dita', folder: 'fold', content: '<concept id="c"/>',
      uri: 'master/content/documents/Product/Data_Dictionary/Expansion_Factors.dita',
      inbound: [
        { from: MAP, uri: 'master/content/documents/Product/User_Guide/Guide.ditamap' },
        { from: XREF, uri: 'master/content/documents/Product/Warehouses/XREF_Warehouse.dita', target: 'concept-33' },
      ],
      dependencies: [
        { id: XREF, uri: '../Warehouses/XREF_Warehouse.dita' },
        { id: IMG, uri: '../../Library/Images/menu.png' },
      ],
    },
  },
});

afterEach(() => { vi.unstubAllGlobals(); });

describe('what a row is', () => {
  it.each([
    ['Guide.ditamap', 'map'], ['a.DITAMAP', 'map'], ['t.dita', 'topic'], ['t.xml', 'topic'],
    ['m.png', 'image'], ['m.svg', 'image'], ['m.JPG', 'image'], ['f.gif', 'image'], ['s.ditaval', 'other'], ['notes.pdf', 'other'],
  ])('%s is a %s', (name, kind) => { expect(linkKind(name)).toBe(kind); });

  it('a repository path is shown from the folder tree, without the database prefix', () => {
    expect(displayPath('master/content/documents/Product/User_Guide/Guide.ditamap')).toBe('Product/User_Guide/Guide.ditamap');
    expect(displayPath('/db/organizations/org/repositories/master/content/documents/A/b.dita')).toBe('A/b.dita');
    expect(displayPath('master/__sandbox/documents/Kiryl_Test/x.dita')).toBe('Kiryl_Test/x.dita');
    expect(displayPath('../Warehouses/X.dita')).toBe('../Warehouses/X.dita');
  });
});

describe('MD7 — rows from the two endpoints only', () => {
  it('Used by: every source with its path, folder, kind and link target', async () => {
    serveHeretto(tenant());
    const { usedBy } = await fetchLinks(T);
    expect(usedBy).toEqual({ ok: true, rows: [
      { uuid: MAP, name: 'Guide.ditamap', path: 'Product/User_Guide/Guide.ditamap', folder: 'Product/User_Guide', kind: 'map', target: '', self: false, relative: false },
      { uuid: XREF, name: 'XREF_Warehouse.dita', path: 'Product/Warehouses/XREF_Warehouse.dita', folder: 'Product/Warehouses', kind: 'topic', target: 'concept-33', self: false, relative: false },
    ] });
  });

  it('Depends on: the file itself first and marked, then each dependency with its relative path', async () => {
    serveHeretto(tenant());
    const { dependsOn } = await fetchLinks(T);
    expect(dependsOn).toEqual({ ok: true, rows: [
      { uuid: T, name: 'Expansion_Factors.dita', path: 'Expansion_Factors.dita', folder: '', kind: 'topic', target: '', self: true, relative: true },
      { uuid: XREF, name: 'XREF_Warehouse.dita', path: '../Warehouses/XREF_Warehouse.dita', folder: '../Warehouses', kind: 'topic', target: '', self: false, relative: true },
      { uuid: IMG, name: 'menu.png', path: '../../Library/Images/menu.png', folder: '../../Library/Images', kind: 'image', target: '', self: false, relative: true },
    ] });
  });

  it('the only requests are the two links endpoints', async () => {
    serveHeretto(tenant());
    await fetchLinks(T);
    expect([...herettoRequests].sort()).toEqual([`/heretto-api/all-files/${T}/links/dependencies`, `/heretto-api/all-files/${T}/links/inbound`]);
  });

  it('a file nothing uses is an empty Used by list, which is different from "could not check"', async () => {
    const t = tenant();
    t.files[T].inbound = [];
    serveHeretto(t);
    expect((await fetchLinks(T)).usedBy).toEqual({ ok: true, rows: [] });
  });
});

describe('MD7 — "could not check", never an empty list', () => {
  it('Heretto\'s empty 200 for an unknown UUID', async () => {
    serveHeretto(tenant());
    const out = await fetchLinks('00000000-0000-4000-8000-000000000000');
    expect(out.usedBy).toEqual({ ok: false, error: expect.stringMatching(/answered with nothing/) });
    expect(out.dependsOn).toEqual({ ok: false, error: expect.stringMatching(/answered with nothing/) });
  });

  it('a non-200 on one endpoint fails that list only; a 401 names the credentials', async () => {
    serveHeretto(tenant(), { [`/heretto-api/all-files/${T}/links/inbound`]: 500 });
    let out = await fetchLinks(T);
    expect(out.usedBy).toEqual({ ok: false, error: expect.stringMatching(/HTTP 500/) });
    expect(out.dependsOn.ok).toBe(true);
    serveHeretto(tenant(), { [`/heretto-api/all-files/${T}/links/dependencies`]: 401 });
    out = await fetchLinks(T);
    expect(out.dependsOn).toEqual({ ok: false, error: expect.stringMatching(/credentials/) });
  });

  it('a network failure', async () => {
    serveHeretto(tenant(), { [`/heretto-api/all-files/${T}/links/inbound`]: 'network' });
    expect((await fetchLinks(T)).usedBy).toEqual({ ok: false, error: expect.stringMatching(/reach Heretto/) });
  });

  it('HTML, garbage, or the other list\'s element', () => {
    expect(parseInbound('<html><body>app</body></html>').ok).toBe(false);
    expect(parseInbound('<incoming-links').ok).toBe(false);
    expect(parseInbound('<dependencies/>').ok).toBe(false);
    expect(parseDependencies('<incoming-links/>', T).ok).toBe(false);
    expect(parseInbound('<incoming-links/>')).toEqual({ ok: true, rows: [] });
  });

  it('a row with no id is skipped, not shown as a dead link', () => {
    expect(parseInbound('<incoming-links><link source-file-uri="master/content/documents/a.dita"/></incoming-links>')).toEqual({ ok: true, rows: [] });
  });
});

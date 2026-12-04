// @vitest-environment jsdom
//
// ADR-019 — the Heretto metadata write path (lib/heretto-metadata.ts): reading
// the file record, which fields are settable, the Add-field name check, and
// saveMetadata's sequence (fresh read → lock → changed-since-loaded → changes
// only → backup → PUT → read back → fields you did not name). MD1 (no computed,
// unchanged or lock-blocked write reaches fetch) and MD2 (a read-back mismatch
// names the field, both values and the account; the backup exists) live here.
// The fake tenant (tests/helpers/fakeHeretto.ts) answers the live shapes read
// on 2026-11-20.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { serveHeretto, herettoCalls, herettoBackups, type FakeTenant } from './helpers/fakeHeretto';
import {
  parseFileRecord, settableFieldNames, computedFieldNames, isProtectedMeta, parseLockHolder, metadataBody,
  checkNewFieldName, saveMetadata, fetchFileRecord, defaultSaveDeps, type FileRecord,
} from '../lib/heretto-metadata';

const FILE = '6b548365-0000-4000-8000-000000000001';
const FOLDER = 'f0000000-0000-4000-8000-000000000001';
const ME = 'you@example.com';
const THEM = 'colleague@example.com';

// The sandbox topic's field set, values invented (no tenant data).
const META: [string, string][] = [
  ['validation-err-msg', ''], ['lock-owner', ''], ['normalized-checksum', '03590f86'], ['Product', ''],
  ['Languages', ''], ['title', 'Test concept'], ['num-open-comments', '2'], ['__has_broken_links', 'false'],
  ['original-template-label', 'Concept'], ['checksum', 'dbee903b'], ['content-type', 'Concept'], ['Component', ''],
  ['Audience', 'User'], ['char-count', '112'], ['is-valid', 'true'], ['Region', 'Global'],
  ['dita-class', '- topic/topic concept/concept '], ['original-template-name', 'concept.dita'], ['word-count', '16'],
  ['__root-resource-uuid', FILE], ['status', 'draft'], ['__last_modified_by', ME],
];

const tenant = (over: Partial<FakeTenant['files'][string]> = {}): FakeTenant => ({
  folders: { [FOLDER]: { name: 'Sandbox', parent: null } },
  files: {
    [FILE]: {
      name: 'Test_concept.dita', folder: FOLDER, content: '<concept id="c"/>', owner: ME,
      created: 1792523646187, lastModified: 1794940399460, meta: META.map(([k, v]) => [k, v] as [string, string]), ...over,
    },
  },
});

const load = async (): Promise<FileRecord> => {
  const r = await fetchFileRecord(FILE);
  if (!r.ok) throw new Error(r.error);
  return r.record;
};
const noSleep = { ...defaultSaveDeps, sleep: async () => {} };
const sent = () => herettoCalls.filter(c => c.method === 'PUT');

afterEach(() => { vi.unstubAllGlobals(); });

describe('reading the file record', () => {
  it('reads name, owner, created, last-modified, folder and every <meta>, trimmed, in order', async () => {
    serveHeretto(tenant());
    const rec = await load();
    expect(rec).toMatchObject({ uuid: FILE, name: 'Test_concept.dita', owner: ME, created: 1792523646187, lastModified: 1794940399460, folderUuid: FOLDER });
    expect(rec.order).toEqual(META.map(([k]) => k));
    expect(rec.meta['dita-class']).toBe('- topic/topic concept/concept');
    expect(rec.meta.status).toBe('draft');
  });

  it('a folder, a non-resource, HTML or garbage is not a file record', () => {
    expect(parseFileRecord('<folder id="x"><name>F</name></folder>')).toBeNull();
    expect(parseFileRecord('<html><body>SPA</body></html>')).toBeNull();
    expect(parseFileRecord('not xml <')).toBeNull();
    expect(parseFileRecord('')).toBeNull();
  });

  it('a 401 names the credentials; another status or a network failure says it could not be read', async () => {
    serveHeretto(tenant(), { [`/heretto-api/all-files/${FILE}`]: 401 });
    expect(await fetchFileRecord(FILE)).toEqual({ ok: false, error: expect.stringMatching(/credentials/) });
    serveHeretto(tenant(), { [`/heretto-api/all-files/${FILE}`]: 500 });
    expect(await fetchFileRecord(FILE)).toEqual({ ok: false, error: expect.stringMatching(/HTTP 500/) });
    serveHeretto(tenant(), { [`/heretto-api/all-files/${FILE}`]: 'network' });
    expect(await fetchFileRecord(FILE)).toEqual({ ok: false, error: expect.stringMatching(/reach Heretto/) });
  });
});

describe('decision 3 — settable and computed fields', () => {
  it('headless-heretto\'s protected set: the named fields and the __ and original-template- prefixes', () => {
    for (const n of ['checksum', 'normalized-checksum', 'lock-owner', 'char-count', 'word-count', 'is-valid', 'dita-class', 'dita-domains',
      'validation-err-msg', 'document-valid-md-field', 'num-open-comments', 'content-type', 'title', '__last_modified_by', '__anything', 'original-template-x']) {
      expect(isProtectedMeta(n)).toBe(true);
    }
    for (const n of ['status', 'Product', 'Audience', 'SuppoprtCenterMeta_CollectionType', 'Title']) expect(isProtectedMeta(n)).toBe(false);
  });

  it('settable: status first, then set fields in file order, then empty ones; computed: everything else', async () => {
    serveHeretto(tenant());
    const rec = await load();
    expect(settableFieldNames(rec)).toEqual({ set: ['status', 'Audience', 'Region'], unset: ['Product', 'Languages', 'Component'] });
    expect(computedFieldNames(rec)).toEqual(META.map(([k]) => k).filter(k => isProtectedMeta(k)));
  });

  it('a file with no status still lists status first (empty), so it can be set', () => {
    const rec = parseFileRecord(`<resource id="${FILE}" folder-uuid="${FOLDER}"><name>a.dita</name><metadata><meta name="Product">X</meta></metadata></resource>`)!;
    expect(settableFieldNames(rec)).toEqual({ set: ['status', 'Product'], unset: [] });
  });
});

describe('decision 4 — the Add-field name check', () => {
  const rec = () => parseFileRecord(`<resource id="${FILE}" folder-uuid="${FOLDER}"><name>a.dita</name><metadata><meta name="Product"></meta><meta name="status">draft</meta></metadata></resource>`)!;

  it.each([
    ['', /a name/], ['has space', /letters, digits/], ['a=b', /letters, digits/], ['checksum', /managed by Heretto/],
    ['__x', /managed by Heretto/], ['Product', /already has/], ['product', /only by case.*"Product"/],
  ])('%j is refused', (name, reason) => {
    const res = checkNewFieldName(name, rec(), ['Component']);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toMatch(reason);
  });

  it('a name the tenant uses is accepted quietly; a name nobody uses is accepted with the stray-field warning', () => {
    expect(checkNewFieldName('Component', rec(), ['Component', 'Region'])).toEqual({ ok: true });
    const res = checkNewFieldName('Componnet', rec(), ['Component']);
    expect(res).toEqual({ ok: true, warning: expect.stringMatching(/No file in Heretto uses "Componnet".*stray field/) });
  });
});

describe('the PUT body and the lock answer', () => {
  it('names and values are escaped; only the given fields are in it', () => {
    expect(metadataBody({ status: 'draft', 'Product': 'A & B <"x">' }))
      .toBe('<metadata><meta name="status">draft</meta><meta name="Product">A &amp; B &lt;"x"&gt;</meta></metadata>');
    expect(metadataBody({ 'x"y': '1' })).toBe('<metadata><meta name="x&quot;y">1</meta></metadata>');
  });

  it('<lock /> is nobody, locking-user is the holder, anything else throws (never read as unlocked)', () => {
    expect(parseLockHolder('<lock />')).toBe('');
    expect(parseLockHolder(`<lock locking-user="${THEM}" />`)).toBe(THEM);
    expect(() => parseLockHolder('<html/>')).toThrow();
    expect(() => parseLockHolder('')).toThrow();
  });
});

describe('decision 5 — saveMetadata', () => {
  it('saves only the changed fields, writes the backup first, reads back, and reports before and after', async () => {
    serveHeretto(tenant());
    const loaded = await load();
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { status: 'sme_review', Product: 'MyProduct', Audience: 'User' }, me: ME }, noSleep);
    expect(out).toMatchObject({
      kind: 'saved',
      changes: [{ name: 'status', before: 'draft', after: 'sme_review' }, { name: 'Product', before: '', after: 'MyProduct' }],
      disturbed: [], backupPath: `/backups/${FILE}/metadata-1.json`, contentChanged: false,
    });
    // MD1: Audience was unchanged and is not sent; nothing computed is sent.
    expect(sent().map(c => c.body)).toEqual(['<metadata><meta name="status">sme_review</meta><meta name="Product">MyProduct</meta></metadata>']);
    // The backup holds the values from just before the write, and was written before the PUT.
    expect(herettoBackups[0]).toEqual({ uuid: FILE, metadata: Object.fromEntries(META.map(([k, v]) => [k, v.trim()])) });
    const order = herettoCalls.map(c => `${c.method} ${c.url}`);
    expect(order.indexOf('POST /metadata-backup')).toBeLessThan(order.indexOf(`PUT /heretto-api/all-files/${FILE}/metadata`));
    expect(out.kind === 'saved' && out.record.meta.status).toBe('sme_review');
  });

  it('MD1: a draft equal to Heretto\'s values sends nothing and writes no backup', async () => {
    serveHeretto(tenant());
    const loaded = await load();
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'draft', Region: ' Global ' }, me: ME }, noSleep)).toEqual({ kind: 'nothing' });
    expect(sent()).toEqual([]);
    expect(herettoBackups).toEqual([]);
  });

  it('MD1: a protected or malformed name in the draft is refused before anything is read or sent', async () => {
    serveHeretto(tenant());
    const loaded = await load();
    const before = herettoCalls.length;
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { checksum: 'x', 'bad name': 'y', status: 'new' }, me: ME }, noSleep);
    expect(out).toEqual({ kind: 'invalid', fields: ['checksum', 'bad name'] });
    expect(herettoCalls.length).toBe(before);
  });

  it('MD1: someone else\'s lock (lock-owner meta) stops the write before any backup or PUT', async () => {
    serveHeretto(tenant({ meta: META.map(([k, v]) => [k, k === 'lock-owner' ? THEM : v] as [string, string]) }));
    const loaded = await load();
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep)).toEqual({ kind: 'locked', holder: THEM });
    expect(sent()).toEqual([]);
    expect(herettoBackups).toEqual([]);
  });

  it('MD1: someone else\'s lock (the lock endpoint) stops it too; your own lock (any case) does not', async () => {
    serveHeretto(tenant({ lock: THEM }));
    let loaded = await load();
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep)).toEqual({ kind: 'locked', holder: THEM });
    expect(sent()).toEqual([]);
    serveHeretto(tenant({ lock: 'YOU@example.com' }));
    loaded = await load();
    expect((await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep)).kind).toBe('saved');
  });

  it('MD1: an unreadable lock answer refuses ("lock state unknown"), never treated as unlocked', async () => {
    serveHeretto(tenant(), { [`/heretto-api/all-files/${FILE}/lock`]: 500 });
    const loaded = await load();
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep);
    expect(out).toEqual({ kind: 'lock-unknown', error: expect.stringMatching(/lock/) });
    expect(sent()).toEqual([]);
  });

  it('a fresh read that fails stops the save with nothing sent', async () => {
    serveHeretto(tenant());
    const loaded = await load();
    serveHeretto(tenant(), { [`/heretto-api/all-files/${FILE}`]: 503 });
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep)).toEqual({ kind: 'read-failed', error: expect.stringMatching(/503/) });
    expect(sent()).toEqual([]);
  });

  it('a field you edited that changed in Heretto since the panel loaded is refused, naming it, its new value and who; Save anyway overrides exactly that field', async () => {
    const t = tenant();
    serveHeretto(t);
    const loaded = await load();
    const meta = t.files[FILE].meta!;
    meta[meta.findIndex(([k]) => k === 'status')] = ['status', 'in_progress'];
    meta[meta.findIndex(([k]) => k === '__last_modified_by')] = ['__last_modified_by', THEM];
    const draft = { status: 'sme_review', Product: 'MyProduct' };
    expect(await saveMetadata({ uuid: FILE, loaded, draft, me: ME }, noSleep)).toEqual({
      kind: 'stale', fields: [{ name: 'status', loaded: 'draft', now: 'in_progress' }], lastModifiedBy: THEM,
    });
    expect(sent()).toEqual([]);
    const out = await saveMetadata({ uuid: FILE, loaded, draft, me: ME, overwrite: ['status'] }, noSleep);
    expect(out).toMatchObject({ kind: 'saved', changes: [{ name: 'status', before: 'in_progress', after: 'sme_review' }, { name: 'Product', before: '', after: 'MyProduct' }] });
  });

  it('someone else setting the same value you chose is not a conflict, and nothing is sent for it', async () => {
    const t = tenant();
    serveHeretto(t);
    const loaded = await load();
    const meta = t.files[FILE].meta!;
    meta[meta.findIndex(([k]) => k === 'status')] = ['status', 'sme_review'];
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'sme_review' }, me: ME }, noSleep)).toEqual({ kind: 'nothing' });
  });

  it('a backup that cannot be written (an error answer or no answer) means nothing is sent', async () => {
    for (const backup of ['fail', 'network'] as const) {
      serveHeretto(tenant(), {}, { backup });
      const loaded = await load();
      const out = await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep);
      expect(out).toEqual({ kind: 'backup-failed', error: expect.stringMatching(/backup/i) });
      expect(sent()).toEqual([]);
    }
  });

  it('a refused PUT reports its status, with the backup path', async () => {
    serveHeretto(tenant(), {}, { metadata: { status: 403 } });
    const loaded = await load();
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep))
      .toEqual({ kind: 'send-failed', error: expect.stringMatching(/403/), backupPath: `/backups/${FILE}/metadata-1.json` });
  });

  it('MD2: a value that never reads back is "not confirmed", naming the field, expected and found values, the account, and the backup', async () => {
    serveHeretto(tenant(), {}, { metadata: { ignore: ['Product'] } });
    const loaded = await load();
    const sleeps: number[] = [];
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new', Product: 'MyProduct' }, me: ME }, { ...defaultSaveDeps, sleep: async ms => { sleeps.push(ms); } });
    expect(out).toEqual({
      kind: 'unconfirmed', readFailed: false,
      missed: [{ name: 'Product', expected: 'MyProduct', found: '' }],
      lastModifiedBy: ME, backupPath: `/backups/${FILE}/metadata-1.json`,
    });
    // Three reads, one second apart.
    expect(sleeps).toEqual([1000, 1000]);
    expect(herettoCalls.filter(c => c.method === 'GET' && c.url === `/heretto-api/all-files/${FILE}`).length).toBe(1 + 1 + 3);
    expect(herettoBackups.length).toBe(1);
  });

  it('a read that lags behind the write is retried and then confirmed', async () => {
    serveHeretto(tenant(), {}, { metadata: { lagReads: 2 } });
    const loaded = await load();
    expect((await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep)).kind).toBe('saved');
  });

  it('a read-back that fails every time is "not confirmed" with readFailed, so it may have applied', async () => {
    serveHeretto(tenant());
    const loaded = await load();
    let reads = 0;
    const deps = { ...noSleep, getFile: async (u: string) => (++reads === 1 ? defaultSaveDeps.getFile(u) : { ok: false as const, error: 'HTTP 502' }) };
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, deps);
    expect(out).toMatchObject({ kind: 'unconfirmed', readFailed: true, missed: [{ name: 'status', expected: 'new', found: null }] });
  });

  it('a field you did not name that moved at the same moment is reported with before, after and who; nothing is restored', async () => {
    serveHeretto(tenant(), {}, { metadata: { alsoChange: [['Audience', 'Partner']], modifiedBy: THEM } });
    const loaded = await load();
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep);
    expect(out).toMatchObject({ kind: 'saved', disturbed: [{ name: 'Audience', before: 'User', after: 'Partner' }], lastModifiedBy: THEM });
    expect(sent().length).toBe(1);
  });

  it('a new field is sent and confirmed; one that differs from an existing field only by case is refused at save too', async () => {
    serveHeretto(tenant());
    const loaded = await load();
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { product: 'x' }, me: ME }, noSleep)).toEqual({ kind: 'invalid', fields: ['product'] });
    const out = await saveMetadata({ uuid: FILE, loaded, draft: { Owner_team: 'Docs' }, me: ME }, noSleep);
    expect(out).toMatchObject({ kind: 'saved', changes: [{ name: 'Owner_team', before: '', after: 'Docs' }] });
  });

  it('a moved content checksum is reported (Heretto changed the content too)', async () => {
    serveHeretto(tenant(), {}, { metadata: { alsoChange: [['checksum', 'ffff']] } });
    const loaded = await load();
    expect(await saveMetadata({ uuid: FILE, loaded, draft: { status: 'new' }, me: ME }, noSleep)).toMatchObject({ kind: 'saved', contentChanged: true, disturbed: [] });
  });
});

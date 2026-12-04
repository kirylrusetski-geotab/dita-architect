/**
 * ADR-019 — the Heretto metadata write path.
 *
 * A file's metadata is read from the file resource (`GET /rest/all-files/{uuid}`;
 * `GET …/metadata` answers 501) and written with `PUT …/metadata`, which merges.
 * Heretto keeps no history of API writes, so every write is preceded by a local
 * backup and followed by a read-back. The rules are headless-heretto's `set-meta`
 * (skills/approved/headless-heretto, live-tested 2026-11-12/13), ported:
 * protected fields are never sent, unchanged fields are never sent, someone
 * else's lock stops the write, a value that does not read back is reported as
 * "may have applied", and a field you did not name that moved is reported and
 * never restored automatically. One rule is added for an app that shows values
 * for a while before saving them: a field you edited that changed in Heretto
 * since the panel loaded is refused unless you say to overwrite it.
 */

export interface FileRecord {
  uuid: string;
  name: string;
  owner: string;
  /** Epoch ms, or null when the resource does not carry it. */
  created: number | null;
  lastModified: number | null;
  folderUuid: string;
  /** Every `<meta>` value, trimmed. */
  meta: Record<string, string>;
  /** The `<meta>` names in the order the resource lists them. */
  order: string[];
}

/** Metadata Heretto computes itself (headless-heretto's `_PROTECTED_META`); setting these would be ignored at best. */
export const PROTECTED_META: ReadonlySet<string> = new Set([
  'checksum', 'normalized-checksum', 'lock-owner', 'char-count', 'word-count', 'is-valid',
  'dita-class', 'dita-domains', 'validation-err-msg', 'document-valid-md-field', 'num-open-comments',
  'content-type', 'title', // taken from the topic itself; changing the metadata would not change the topic
]);
const PROTECTED_PREFIXES = ['__', 'original-template-'];
export const META_NAME_RE = /^[A-Za-z0-9_.:-]+$/;

export const isProtectedMeta = (name: string): boolean =>
  PROTECTED_META.has(name) || PROTECTED_PREFIXES.some(p => name.startsWith(p));

const num = (v: string | null): number | null => {
  if (v === null || v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** The file record in a resource answer, or null for a folder, HTML, or anything unparseable. */
export function parseFileRecord(xml: string): FileRecord | null {
  if (!xml.trim()) return null;
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) return null;
  const root = doc.documentElement;
  if (!root || root.tagName !== 'resource') return null;
  const child = (tag: string) => [...root.children].find(c => c.tagName === tag)?.textContent?.trim() ?? '';
  const meta: Record<string, string> = {};
  const order: string[] = [];
  const metadata = [...root.children].find(c => c.tagName === 'metadata');
  for (const m of metadata ? [...metadata.children].filter(c => c.tagName === 'meta') : []) {
    const name = m.getAttribute('name') ?? '';
    if (!name || name in meta) continue;
    meta[name] = (m.textContent ?? '').trim();
    order.push(name);
  }
  return {
    uuid: root.getAttribute('id') ?? '',
    name: child('name'),
    owner: child('owner'),
    created: num(root.getAttribute('created')),
    lastModified: num(root.getAttribute('last-modified')),
    folderUuid: root.getAttribute('folder-uuid') ?? '',
    meta,
    order,
  };
}

/** Decision 3: `status` first (even when the file lacks it), then the set fields in file order, then the empty ones. */
export function settableFieldNames(rec: FileRecord): { set: string[]; unset: string[] } {
  const names = rec.order.filter(n => !isProtectedMeta(n) && n !== 'status');
  return {
    set: ['status', ...names.filter(n => rec.meta[n] !== '')],
    unset: names.filter(n => rec.meta[n] === ''),
  };
}

export const computedFieldNames = (rec: FileRecord): string[] => rec.order.filter(isProtectedMeta);

/** The holder named by a `<lock>` answer ('' for nobody). Anything else throws, so it is never read as "unlocked". */
export function parseLockHolder(xml: string): string {
  const doc = new DOMParser().parseFromString(xml || ' ', 'application/xml');
  if (doc.querySelector('parsererror') || doc.documentElement?.tagName !== 'lock') {
    throw new Error('Heretto gave an unexpected answer for the lock');
  }
  return doc.documentElement.getAttribute('locking-user') ?? '';
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s: string) => esc(s).replace(/"/g, '&quot;');

/** The `PUT …/metadata` body: exactly the given fields. */
export const metadataBody = (changes: Record<string, string>): string =>
  `<metadata>${Object.entries(changes).map(([k, v]) => `<meta name="${escAttr(k)}">${esc(v)}</meta>`).join('')}</metadata>`;

/** Decision 4: whether `name` may be added to the file. `tenantNames` are the names other files use. */
export function checkNewFieldName(name: string, rec: FileRecord, tenantNames: string[]): { ok: true; warning?: string } | { ok: false; error: string } {
  const n = name.trim();
  if (!n) return { ok: false, error: 'Give the field a name.' };
  if (!META_NAME_RE.test(n)) return { ok: false, error: 'Field names use letters, digits, and _ . : - only.' };
  if (isProtectedMeta(n)) return { ok: false, error: `"${n}" is managed by Heretto and can't be set.` };
  if (n in rec.meta) return { ok: false, error: `This file already has "${n}".` };
  const clash = rec.order.find(k => k.toLowerCase() === n.toLowerCase());
  if (clash) return { ok: false, error: `"${n}" differs from the existing field "${clash}" only by case. Field names are case-sensitive; use "${clash}".` };
  if (!tenantNames.includes(n)) {
    return { ok: true, warning: `No file in Heretto uses "${n}" yet. Check the spelling: a typo would create a stray field.` };
  }
  return { ok: true };
}

// ── Reading and writing ────────────────────────────────────────────────────

type Read<T> = { ok: true; value: T } | { ok: false; error: string };

const httpError = (what: string, status: number) =>
  status === 401 || status === 403
    ? 'Heretto did not accept your credentials. Check them in Settings ▸ Heretto.'
    : `Heretto answered HTTP ${status} when reading ${what}.`;

const getText = async (url: string, what: string, init?: RequestInit): Promise<Read<string>> => {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    return { ok: false, error: `Could not reach Heretto to read ${what}.` };
  }
  if (!res.ok) return { ok: false, error: httpError(what, res.status) };
  return { ok: true, value: await res.text() };
};

/** The file record for `uuid`, read from Heretto. */
export async function fetchFileRecord(uuid: string): Promise<{ ok: true; record: FileRecord } | { ok: false; error: string }> {
  const r = await getText(`/heretto-api/all-files/${uuid}`, 'the file');
  if (!r.ok) return r;
  const record = parseFileRecord(r.value);
  return record ? { ok: true, record } : { ok: false, error: 'Heretto\'s answer for the file could not be read.' };
}

export interface SaveDeps {
  getFile: (uuid: string) => Promise<{ ok: true; record: FileRecord } | { ok: false; error: string }>;
  getLock: (uuid: string) => Promise<{ ok: true; holder: string } | { ok: false; error: string }>;
  putMetadata: (uuid: string, body: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  writeBackup: (uuid: string, metadata: Record<string, string>) => Promise<{ ok: true; path: string } | { ok: false; error: string }>;
  sleep: (ms: number) => Promise<void>;
}

export const defaultSaveDeps: SaveDeps = {
  getFile: fetchFileRecord,
  getLock: async uuid => {
    const r = await getText(`/heretto-api/all-files/${uuid}/lock`, 'the lock');
    if (!r.ok) return { ok: false, error: `The lock state is unknown: ${r.error}` };
    try {
      return { ok: true, holder: parseLockHolder(r.value) };
    } catch (e) {
      return { ok: false, error: `The lock state is unknown: ${(e as Error).message}.` };
    }
  },
  putMetadata: async (uuid, body) => {
    let res: Response;
    try {
      res = await fetch(`/heretto-api/all-files/${uuid}/metadata`, { method: 'PUT', headers: { 'Content-Type': 'application/xml' }, body });
    } catch {
      return { ok: false, error: 'Could not reach Heretto, so the change may not have been sent.' };
    }
    return res.ok ? { ok: true } : { ok: false, error: `Heretto refused the change (HTTP ${res.status}).` };
  },
  writeBackup: async (uuid, metadata) => {
    try {
      const res = await fetch('/metadata-backup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uuid, metadata }) });
      const json = await res.json().catch(() => null) as { ok?: boolean; path?: string; error?: string } | null;
      if (res.ok && json?.ok && typeof json.path === 'string') return { ok: true, path: json.path };
      return { ok: false, error: `The backup could not be written${json?.error ? `: ${json.error}` : ` (HTTP ${res.status})`}.` };
    } catch {
      return { ok: false, error: 'The backup could not be written: the app did not answer.' };
    }
  },
  sleep: ms => new Promise(r => setTimeout(r, ms)),
};

export const READ_BACK_TRIES = 3;
export const READ_BACK_PAUSE_MS = 1000;

export interface SaveInput {
  uuid: string;
  /** The record the panel showed; "changed since loaded" compares against it. */
  loaded: FileRecord;
  /** Field name → the value the writer wants. */
  draft: Record<string, string>;
  /** The signed-in account; its own lock does not block. */
  me: string;
  /** Fields the writer chose to overwrite although they changed in Heretto. */
  overwrite?: string[];
}

export interface FieldChange { name: string; before: string; after: string }

export type SaveOutcome =
  | { kind: 'nothing' }
  | { kind: 'invalid'; fields: string[] }
  | { kind: 'read-failed'; error: string }
  | { kind: 'locked'; holder: string }
  | { kind: 'lock-unknown'; error: string }
  | { kind: 'stale'; fields: { name: string; loaded: string; now: string }[]; lastModifiedBy: string }
  | { kind: 'backup-failed'; error: string }
  | { kind: 'send-failed'; error: string; backupPath: string }
  | { kind: 'unconfirmed'; missed: { name: string; expected: string; found: string | null }[]; readFailed: boolean; lastModifiedBy: string; backupPath: string }
  | { kind: 'saved'; changes: FieldChange[]; disturbed: FieldChange[]; record: FileRecord; backupPath: string; lastModifiedBy: string; contentChanged: boolean };

const val = (rec: FileRecord, k: string) => rec.meta[k] ?? '';

/** ADR-019 decision 5: the save sequence. Stops at the first refusal; nothing is sent before the backup is written. */
export async function saveMetadata(input: SaveInput, deps: SaveDeps = defaultSaveDeps): Promise<SaveOutcome> {
  const draft = Object.fromEntries(Object.entries(input.draft).map(([k, v]) => [k, v.trim()]));
  const invalid = Object.keys(draft).filter(k => !META_NAME_RE.test(k) || isProtectedMeta(k)
    || (!(k in input.loaded.meta) && input.loaded.order.some(n => n.toLowerCase() === k.toLowerCase())));
  if (invalid.length) return { kind: 'invalid', fields: invalid };

  const read = await deps.getFile(input.uuid);
  if (!read.ok) return { kind: 'read-failed', error: read.error };
  const fresh = read.record;

  const me = input.me.trim().toLowerCase();
  const lock = await deps.getLock(input.uuid);
  for (const holder of [val(fresh, 'lock-owner'), lock.ok ? lock.holder : '']) {
    if (holder && holder.toLowerCase() !== me) return { kind: 'locked', holder };
  }
  if (!lock.ok) return { kind: 'lock-unknown', error: lock.error };

  const changed = Object.keys(draft).filter(k => draft[k] !== val(fresh, k));
  if (!changed.length) return { kind: 'nothing' };
  const overwrite = new Set(input.overwrite ?? []);
  const stale = changed.filter(k => val(input.loaded, k) !== val(fresh, k) && !overwrite.has(k));
  if (stale.length) {
    return {
      kind: 'stale',
      fields: stale.map(name => ({ name, loaded: val(input.loaded, name), now: val(fresh, name) })),
      lastModifiedBy: val(fresh, '__last_modified_by'),
    };
  }

  const backup = await deps.writeBackup(input.uuid, fresh.meta);
  if (!backup.ok) return { kind: 'backup-failed', error: backup.error };

  const changes = Object.fromEntries(changed.map(k => [k, draft[k]]));
  const put = await deps.putMetadata(input.uuid, metadataBody(changes));
  if (!put.ok) return { kind: 'send-failed', error: put.error, backupPath: backup.path };

  // The last read that succeeded: a later failed read must not erase what an earlier one showed (review finding 6).
  let after: FileRecord | null = null;
  for (let i = 0; i < READ_BACK_TRIES; i++) {
    if (i > 0) await deps.sleep(READ_BACK_PAUSE_MS);
    const r = await deps.getFile(input.uuid);
    if (r.ok) after = r.record;
    if (after && changed.every(k => val(after!, k) === changes[k])) break;
  }
  if (!after || !changed.every(k => val(after!, k) === changes[k])) {
    return {
      kind: 'unconfirmed',
      readFailed: !after,
      missed: changed.filter(k => !after || val(after, k) !== changes[k])
        .map(name => ({ name, expected: changes[name], found: after ? val(after, name) : null })),
      lastModifiedBy: after ? val(after, '__last_modified_by') : val(fresh, '__last_modified_by'),
      backupPath: backup.path,
    };
  }

  const done = after;
  const disturbed = fresh.order
    .filter(k => !(k in draft) && !isProtectedMeta(k) && val(done, k) !== val(fresh, k))
    .map(name => ({ name, before: val(fresh, name), after: val(done, name) }));
  return {
    kind: 'saved',
    changes: changed.map(name => ({ name, before: val(fresh, name), after: changes[name] })),
    disturbed,
    record: done,
    backupPath: backup.path,
    lastModifiedBy: val(done, '__last_modified_by'),
    contentChanged: !!val(fresh, 'checksum') && val(fresh, 'checksum') !== val(done, 'checksum'),
  };
}

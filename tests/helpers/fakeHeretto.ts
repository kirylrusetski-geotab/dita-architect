// A fake Heretto tenant for tests that walk the folder tree (ADR-013) and, since
// ADR-019, for the metadata and links panels. It answers the REST shapes Heretto
// returns: a folder's XML carries `parent-folder-id` and a `<children>` listing,
// a resource's XML its `folder-uuid` and `<name>` (and, when the file has them,
// `owner`, `created`/`last-modified` and every `<meta>`), `/content` the file
// itself, `/lock` a `<lock/>` element, `/links/inbound` and
// `/links/dependencies` their lists (an unknown UUID answers 200 with an empty
// body, as the live tenant does), and `PUT …/metadata` merges, like Heretto.
// `/metadata-backup` stands in for the shells' backup route.
import { vi } from 'vitest';

export interface FakeFolder { name: string; parent: string | null }
export interface FakeInbound { from: string; uri: string; target?: string }
export interface FakeDependency { id: string; uri: string }
export interface FakeFile {
  name: string;
  folder: string;
  content: string;
  /** Every `<meta>` the resource carries, in order. Absent: the resource has no `<metadata>` (the ADR-013 tests' shape). */
  meta?: [string, string][];
  owner?: string;
  created?: number;
  lastModified?: number;
  /** Who holds the lock ('' or absent: nobody). */
  lock?: string;
  inbound?: FakeInbound[];
  dependencies?: FakeDependency[];
  /** The repository path in link answers. */
  uri?: string;
}
export interface FakeTenant { folders: Record<string, FakeFolder>; files: Record<string, FakeFile> }

/** How the fake answers a metadata PUT, for the read-back cases (ADR-019 decision 5). */
export interface MetadataBehaviour {
  /** Names Heretto accepts but never stores (a read-back never shows them). */
  ignore?: string[];
  /** Answer the first N reads after a PUT with the values from before it (reads lag). */
  lagReads?: number;
  /** Another writer changes these fields at the same moment as the PUT. */
  alsoChange?: [string, string][];
  /** Who Heretto records as the last modifier after the PUT. */
  modifiedBy?: string;
  /** The PUT's HTTP status (default 200). */
  status?: number;
}

/** Every URL the stub was asked for, in order (reset by each `serveHeretto`). */
export const herettoRequests: string[] = [];
/** Every request with its method and body, in order (reset by each `serveHeretto`). */
export const herettoCalls: { method: string; url: string; body: string | null }[] = [];
/** Every backup the fake backup route was asked to write. */
export const herettoBackups: { uuid: string; metadata: Record<string, string> }[] = [];

const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const resourceXml = (uuid: string, f: FakeFile, meta: [string, string][] | undefined): string => {
  const attrs = [`id="${uuid}"`];
  if (f.created !== undefined) attrs.push(`created="${f.created}"`);
  if (f.lastModified !== undefined) attrs.push(`last-modified="${f.lastModified}"`);
  attrs.push(`folder-uuid="${f.folder}"`);
  const owner = f.owner !== undefined ? `<owner>${xmlEsc(f.owner)}</owner>` : '';
  const metadata = meta ? `<metadata>${meta.map(([k, v]) => `<meta name="${xmlEsc(k)}" >${xmlEsc(v)}</meta>`).join('')}</metadata>` : '';
  return `<?xml version="1.0" ?><resource ${attrs.join(' ')}><name>${xmlEsc(f.name)}</name>${owner}<mime-type>application/xml</mime-type>${metadata}</resource>`;
};

const xmlResponse = (body: string, status = 200) => new Response(body, { status, headers: { 'content-type': 'application/xml' } });

/** The `<meta>` elements a PUT body names, in order. */
const parsePutBody = (body: string): [string, string][] => {
  const doc = new DOMParser().parseFromString(body, 'application/xml');
  return [...doc.querySelectorAll('meta')].map(m => [m.getAttribute('name') ?? '', m.textContent ?? '']);
};

/** Stub global fetch with `t`. `fail` forces an outcome for a URL: a thrown network error or an HTTP status. */
export function serveHeretto(
  t: FakeTenant,
  fail: Record<string, 'network' | number> = {},
  opts: { metadata?: MetadataBehaviour; backup?: 'ok' | 'fail' | 'network' } = {},
): void {
  herettoRequests.length = 0;
  herettoCalls.length = 0;
  herettoBackups.length = 0;
  // The values a lagging read serves, per file, and how many lagging reads are left.
  const lag: Record<string, { meta: [string, string][]; left: number }> = {};
  vi.stubGlobal('fetch', vi.fn(async (input: string, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? 'GET').toUpperCase();
    const body = typeof init?.body === 'string' ? init.body : null;
    herettoRequests.push(url);
    herettoCalls.push({ method, url, body });
    const forced = fail[url];
    if (forced === 'network') throw new TypeError('Failed to fetch');
    if (typeof forced === 'number') return new Response('nope', { status: forced });

    if (url === '/metadata-backup' && method === 'POST') {
      if (opts.backup === 'network') throw new TypeError('Failed to fetch');
      if (opts.backup === 'fail') return new Response(JSON.stringify({ ok: false, error: 'disk full' }), { status: 500 });
      const parsed = JSON.parse(body ?? '{}') as { uuid: string; metadata: Record<string, string> };
      herettoBackups.push(parsed);
      return new Response(JSON.stringify({ ok: true, path: `/backups/${parsed.uuid}/metadata-${herettoBackups.length}.json` }), { status: 200 });
    }

    const m = url.match(/^\/heretto-api\/all-files\/([^/]+)(\/content|\/lock|\/metadata|\/links\/inbound|\/links\/dependencies)?$/);
    if (!m) return new Response('not found', { status: 404 });
    const [, uuid, sub] = m;
    const folder = t.folders[uuid];
    if (folder && !sub) {
      const kids = [
        ...Object.entries(t.folders).filter(([, f]) => f.parent === uuid).map(([id, f]) => `<folder name="${f.name}" id="${id}"/>`),
        ...Object.entries(t.files).filter(([, f]) => f.folder === uuid).map(([id, f]) => `<resource name="${f.name}" type="Map" id="${id}" mime-type="application/xml" xmldb-type="XMLResource" />`),
      ].join('');
      const parentAttr = folder.parent ? ` parent-folder-id="${folder.parent}"` : '';
      return xmlResponse(`<?xml version="1.0" ?><folder id="${uuid}"${parentAttr}><name>${folder.name}</name><children>${kids}</children></folder>`);
    }
    const file = t.files[uuid];
    if (sub === '/links/inbound' || sub === '/links/dependencies') {
      if (!file) return xmlResponse('');   // the live tenant's answer for an unknown UUID
      const uri = file.uri ?? `master/content/documents/${file.name}`;
      if (sub === '/links/inbound') {
        const links = (file.inbound ?? []).map(l => `<link source-file-id="${l.from}" source-file-uri="${xmlEsc(l.uri)}" link-target="${xmlEsc(l.target ?? '')}" />`).join('');
        return xmlResponse(`<incoming-links target-resource-id="${uuid}" target-resource-uri="${xmlEsc(uri)}">${links}</incoming-links>`);
      }
      const deps = [{ id: uuid, uri: file.name }, ...(file.dependencies ?? [])]
        .map(d => `<resource id="${d.id}" relative-uri="${xmlEsc(d.uri)}" checksum="0"/>`).join('');
      return xmlResponse(`<dependencies target-resource-id="${uuid}" target-resource-uri="${xmlEsc(uri)}">${deps}</dependencies>`);
    }
    if (!file) return new Response('not found', { status: 404 });
    if (sub === '/content') return xmlResponse(file.content);
    if (sub === '/lock') return xmlResponse(file.lock ? `<lock locking-user="${xmlEsc(file.lock)}" />` : '<lock />');
    if (sub === '/metadata') {
      if (method !== 'PUT') return new Response('<html>Not Implemented</html>', { status: 501 });
      const b = opts.metadata ?? {};
      if (b.status && b.status !== 200) return new Response('nope', { status: b.status });
      const before = (file.meta ?? []).map(([k, v]) => [k, v] as [string, string]);
      const set = (k: string, v: string) => {
        const meta = file.meta ?? (file.meta = []);
        const i = meta.findIndex(([n]) => n === k);
        if (i >= 0) meta[i] = [k, v]; else meta.push([k, v]);
      };
      for (const [k, v] of parsePutBody(body ?? '')) if (!(b.ignore ?? []).includes(k)) set(k, v);
      for (const [k, v] of b.alsoChange ?? []) set(k, v);
      set('__last_modified_by', b.modifiedBy ?? 'you@example.com');
      if (b.lagReads) lag[uuid] = { meta: before, left: b.lagReads };
      return new Response('', { status: 200 });
    }
    const pending = lag[uuid];
    if (pending && pending.left > 0) {
      pending.left -= 1;
      return xmlResponse(resourceXml(uuid, file, pending.meta));
    }
    return xmlResponse(resourceXml(uuid, file, file.meta));
  }));
}

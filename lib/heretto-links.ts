/**
 * ADR-019 decision 8 — where a file is used and what it depends on.
 *
 * Read from Heretto's two links endpoints and nothing else (MD7):
 * `GET /rest/all-files/{uuid}/links/inbound` answers
 * `<incoming-links><link source-file-id source-file-uri link-target/>…`, and
 * `…/links/dependencies` answers `<dependencies><resource id relative-uri
 * checksum/>…` with the file itself included. Neither names a row's type, so a
 * row's kind comes from its file name. An unknown UUID answers 200 with an empty
 * body (live tenant, 2026-11-20); that, a non-200, a network failure, or any
 * other element is "could not check", never an empty list.
 */

export type LinkKind = 'map' | 'topic' | 'image' | 'other';

export interface LinkRow {
  uuid: string;
  name: string;
  /** Inbound: the source's path in the folder tree. Dependencies: the path relative to this file. */
  path: string;
  folder: string;
  kind: LinkKind;
  /** The element id an xref points at ('' for a whole-file reference). */
  target: string;
  /** The file itself (dependencies list it). */
  self: boolean;
  /** `path` is relative to this file (a dependency), not a path in the folder tree (review finding 10). */
  relative: boolean;
}

export type LinkList = { ok: true; rows: LinkRow[] } | { ok: false; error: string };

const IMAGE_EXT = /\.(png|jpe?g|gif|svg|webp|bmp|tiff?)$/i;

export function linkKind(name: string): LinkKind {
  if (/\.ditamap$/i.test(name)) return 'map';
  if (/\.(dita|xml)$/i.test(name)) return 'topic';
  if (IMAGE_EXT.test(name)) return 'image';
  return 'other';
}

/** A repository path as the folder tree shows it: no database prefix, no `master/<area>/documents/`. */
export const displayPath = (uri: string): string =>
  uri.replace(/^\/?(?:db\/organizations\/[^/]+\/repositories\/)?master\/[^/]+\/documents\//, '');

const row = (uuid: string, path: string, target: string, self: boolean, relative: boolean): LinkRow => {
  const slash = path.lastIndexOf('/');
  const name = slash >= 0 ? path.slice(slash + 1) : path;
  return { uuid, name, path, folder: slash >= 0 ? path.slice(0, slash) : '', kind: linkKind(name), target, self, relative };
};

const parseList = (text: string, rootTag: string): Element | string => {
  if (!text.trim()) return 'Heretto answered with nothing, so this could not be checked.';
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.querySelector('parsererror') || doc.documentElement?.tagName !== rootTag) {
    return 'Heretto\'s answer could not be read, so this could not be checked.';
  }
  return doc.documentElement;
};

export function parseInbound(text: string): LinkList {
  const root = parseList(text, 'incoming-links');
  if (typeof root === 'string') return { ok: false, error: root };
  const rows = [...root.children].filter(c => c.tagName === 'link' && c.getAttribute('source-file-id'))
    .map(c => row(c.getAttribute('source-file-id')!, displayPath(c.getAttribute('source-file-uri') ?? ''), c.getAttribute('link-target') ?? '', false, false));
  return { ok: true, rows };
}

export function parseDependencies(text: string, selfUuid: string): LinkList {
  const root = parseList(text, 'dependencies');
  if (typeof root === 'string') return { ok: false, error: root };
  const rows = [...root.children].filter(c => c.tagName === 'resource' && c.getAttribute('id'))
    .map(c => row(c.getAttribute('id')!, c.getAttribute('relative-uri') ?? '', '', c.getAttribute('id') === selfUuid, true));
  // The file itself first, then the rest in Heretto's order.
  return { ok: true, rows: [...rows.filter(r => r.self), ...rows.filter(r => !r.self)] };
}

const read = async (url: string): Promise<{ ok: true; text: string } | { ok: false; error: string }> => {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    return { ok: false, error: 'Could not reach Heretto, so this could not be checked.' };
  }
  if (res.status === 401 || res.status === 403) return { ok: false, error: 'Heretto did not accept your credentials. Check them in Settings ▸ Heretto.' };
  if (!res.ok) return { ok: false, error: `Heretto answered HTTP ${res.status}, so this could not be checked.` };
  return { ok: true, text: await res.text() };
};

/** Both lists for `uuid`, each on its own: one failing does not hide the other. */
export async function fetchLinks(uuid: string): Promise<{ usedBy: LinkList; dependsOn: LinkList }> {
  const [inbound, deps] = await Promise.all([
    read(`/heretto-api/all-files/${uuid}/links/inbound`),
    read(`/heretto-api/all-files/${uuid}/links/dependencies`),
  ]);
  return {
    usedBy: inbound.ok ? parseInbound(inbound.text) : inbound,
    dependsOn: deps.ok ? parseDependencies(deps.text, uuid) : deps,
  };
}

/**
 * ADR-019 decisions 4 and 9 — the tenant's metadata fields and their values.
 *
 * One zero-row search through the `/heretto-search` proxy (Session 2). Heretto
 * answers `facetResults` for every indexed field, keyed
 * `field + "ezd_facet_path_separator" + value`, whatever fields were asked for
 * (observed on the live tenant 2026-11-20; not documented, so a Heretto release
 * could narrow it, and the panel then offers fewer suggestions). The status menu
 * and Add field's suggestions come from here.
 */
import { fetchFolderSearchUri, runSearch, type SearchBody } from './heretto-search';
import { isProtectedMeta } from './heretto-metadata';

export interface TenantField {
  name: string;
  /** How many times the field's values are used (a file with two values counts twice). */
  uses: number;
  values: { value: string; count: number }[];
}

const FACET_SEP = 'ezd_facet_path_separator';

/** Fields the search index adds that are not file metadata. */
export const SEARCH_INDEX_FIELDS: ReadonlySet<string> = new Set(['owner', 'mime_type', 'needs_attention', 'quality']);

/** The three status values every tenant has, for when the tenant's list could not be read. */
export const FALLBACK_STATUSES = ['draft', 'in_progress', 'published'];

export function parseFieldFacets(json: unknown): TenantField[] {
  const fr = json && typeof json === 'object' ? (json as { facetResults?: unknown }).facetResults : null;
  if (!fr || typeof fr !== 'object') return [];
  const byName = new Map<string, TenantField>();
  for (const [key, count] of Object.entries(fr as Record<string, unknown>)) {
    const at = key.indexOf(FACET_SEP);
    if (at <= 0 || typeof count !== 'number' || count <= 0) continue;
    const name = key.slice(0, at);
    const value = key.slice(at + FACET_SEP.length);
    if (!value.trim()) continue;
    const f = byName.get(name) ?? { name, uses: 0, values: [] };
    f.uses += count;
    f.values.push({ value, count });
    byName.set(name, f);
  }
  const fields = [...byName.values()];
  for (const f of fields) f.values.sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  return fields.sort((a, b) => b.uses - a.uses || a.name.localeCompare(b.name));
}

/** The fields a writer may set: not Heretto's own, not the search index's. Most-used first. */
export const settableTenantFields = (fields: TenantField[]): TenantField[] =>
  fields.filter(f => !isProtectedMeta(f.name) && !SEARCH_INDEX_FIELDS.has(f.name));

/** The status menu: the file's current value first when the tenant does not list it, then the tenant's values by use. */
export function statusOptions(fields: TenantField[] | null, current: string): string[] {
  const listed = fields?.find(f => f.name === 'status')?.values.map(v => v.value) ?? [];
  const values = listed.length ? listed : FALLBACK_STATUSES;
  return values.includes(current) ? values : [current, ...values];
}

export const buildFieldFacetBody = (folderUri: string): SearchBody => ({
  foldersToSearch: { [folderUri]: true },
  startOffset: 0,
  endOffset: 0,
  searchResultType: 'FILES_ONLY',
  sort: 'RELEVANCE',
  facetRequests: [['status']],
});

/** The tenant's fields, or null when they could not be read (no credentials, no root, a failed search). */
export async function fetchTenantFields(host: string, rootUuid: string): Promise<TenantField[] | null> {
  if (!host || !rootUuid) return null;
  try {
    const uri = await fetchFolderSearchUri(rootUuid, host);
    if (!uri) return null;
    return parseFieldFacets(await runSearch(buildFieldFacetBody(uri)));
  } catch {
    return null;
  }
}

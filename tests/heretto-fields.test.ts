// @vitest-environment jsdom
//
// ADR-019 decisions 4 and 9 — the tenant's field names and values, from one
// zero-row search whose facetResults carry every indexed field (observed on the
// live tenant 2026-11-20). They feed the status menu and Add field.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { parseFieldFacets, settableTenantFields, statusOptions, buildFieldFacetBody, fetchTenantFields, type TenantField } from '../lib/heretto-fields';

const SEP = 'ezd_facet_path_separator';
const facets = (pairs: [string, string, number][]) => ({ facetResults: Object.fromEntries(pairs.map(([f, v, n]) => [`${f}${SEP}${v}`, n])) });

const SAMPLE = facets([
  ['status', 'draft', 3162], ['status', 'published', 1277], ['status', 'in_progress', 395], ['status', 'sme_review', 7],
  ['Product', 'ProductA', 1100], ['Product', 'ProductB', 126], ['Audience', 'User', 1450], ['Audience', 'Partner', 349],
  ['owner', 'someone@example.com', 1317], ['mime_type', 'image/png', 985], ['needs_attention', 'has_open_comments', 168],
  ['quality', 'ERROR', 42], ['dita-class', '- topic/topic ', 72], ['content-type', 'Concept', 1601],
  ['__last_modified_by', 'someone@example.com', 405], ['Region', 'Global', 377], ['Region', '', 3],
]);

afterEach(() => { vi.unstubAllGlobals(); });

describe('reading the facet answer', () => {
  it('every field with its values by count, and the number of uses', () => {
    const fields = parseFieldFacets(SAMPLE);
    const product = fields.find(f => f.name === 'Product')!;
    expect(product).toEqual({ name: 'Product', uses: 1226, values: [{ value: 'ProductA', count: 1100 }, { value: 'ProductB', count: 126 }] });
    expect(fields.find(f => f.name === 'Region')!.values).toEqual([{ value: 'Global', count: 377 }]);
  });

  it('settable fields leave out Heretto\'s protected names and the search index\'s own fields', () => {
    const names = settableTenantFields(parseFieldFacets(SAMPLE)).map(f => f.name);
    // Most-used first.
    expect(names).toEqual(['status', 'Audience', 'Product', 'Region']);
  });

  it('nothing usable is an empty list, never a throw', () => {
    for (const bad of [null, 3, 'x', {}, { facetResults: 'x' }, { facetResults: { nosep: 3, [`a${SEP}b`]: 'x' } }]) expect(parseFieldFacets(bad)).toEqual([]);
  });
});

describe('the status menu', () => {
  const fields = (): TenantField[] => parseFieldFacets(SAMPLE);

  it('the tenant\'s values by count, with the file\'s current value always present', () => {
    expect(statusOptions(fields(), 'draft')).toEqual(['draft', 'published', 'in_progress', 'sme_review']);
    expect(statusOptions(fields(), 'archived')).toEqual(['archived', 'draft', 'published', 'in_progress', 'sme_review']);
  });

  it('with no tenant list (the request failed), the current value plus the three every tenant has', () => {
    expect(statusOptions(null, 'sme_review')).toEqual(['sme_review', 'draft', 'in_progress', 'published']);
    expect(statusOptions(null, '')).toEqual(['', 'draft', 'in_progress', 'published']);
  });
});

describe('the request', () => {
  it('zero rows, one folder, files only, asking for status', () => {
    expect(buildFieldFacetBody('/db/organizations/org/repositories/master/content/documents/')).toEqual({
      foldersToSearch: { '/db/organizations/org/repositories/master/content/documents/': true },
      startOffset: 0, endOffset: 0, searchResultType: 'FILES_ONLY', sort: 'RELEVANCE', facetRequests: [['status']],
    });
  });

  it('reads the content root\'s database path, then searches it once', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(`${init?.method ?? 'GET'} ${url}`);
      if (url === '/heretto-api/all-files/root-1') {
        return new Response('<folder id="root-1"><name>content</name><xmldb-uri>master/content/documents</xmldb-uri></folder>', { status: 200 });
      }
      if (url === '/heretto-search') {
        expect(JSON.parse(String(init?.body)).foldersToSearch).toEqual({ '/db/organizations/acme/repositories/master/content/documents/': true });
        return new Response(JSON.stringify(SAMPLE), { status: 200 });
      }
      return new Response('', { status: 404 });
    }));
    const out = await fetchTenantFields('acme.heretto.com', 'root-1');
    expect(out?.find(f => f.name === 'status')?.values.length).toBe(4);
    expect(calls).toEqual(['GET /heretto-api/all-files/root-1', 'POST /heretto-search']);
  });

  it('no host, no root, an unreadable root, or a failed search is null (the panel says so)', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (url === '/heretto-search' ? new Response('x', { status: 500 }) : new Response('<folder id="r"><xmldb-uri>m/c/d</xmldb-uri></folder>', { status: 200 }))));
    expect(await fetchTenantFields('', 'r')).toBeNull();
    expect(await fetchTenantFields('acme.heretto.com', '')).toBeNull();
    expect(await fetchTenantFields('acme.heretto.com', 'r')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    expect(await fetchTenantFields('acme.heretto.com', 'r')).toBeNull();
  });
});

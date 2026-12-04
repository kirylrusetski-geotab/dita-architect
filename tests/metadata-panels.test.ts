// @vitest-environment jsdom
//
// ADR-019 decision 1 / 3 — the form model (lib/metadata-panels.ts). Every panel
// is sections of fields; the Heretto panel's model comes from the file record,
// the draft and the tenant's fields. The renderer half of MD5 is
// tests/workbench/panel-form.test.tsx.
import { describe, it, expect } from 'vitest';
import { parseFileRecord } from '../lib/heretto-metadata';
import { parseFieldFacets } from '../lib/heretto-fields';
import { herettoPanelModel, changedFields, isChanged, type PanelField } from '../lib/metadata-panels';

const REC = parseFileRecord(`<resource id="u1" created="1792523646187" last-modified="1794940399460" folder-uuid="f1"><name>a.dita</name><owner>you@example.com</owner><metadata>
  <meta name="validation-err-msg"></meta><meta name="lock-owner"></meta><meta name="Product"></meta><meta name="title">A topic</meta>
  <meta name="num-open-comments">2</meta><meta name="__has_broken_links">false</meta><meta name="checksum">dbee</meta><meta name="content-type">Concept</meta>
  <meta name="Audience">User</meta><meta name="is-valid">true</meta><meta name="word-count">16</meta><meta name="char-count">112</meta>
  <meta name="dita-class">- topic/topic concept/concept</meta><meta name="original-template-name">concept.dita</meta><meta name="original-template-label">Concept</meta>
  <meta name="status">draft</meta><meta name="__last_modified_by">you@example.com</meta><meta name="__root-resource-uuid">u1</meta>
</metadata></resource>`)!;
const TENANT = parseFieldFacets({ facetResults: {
  'statusezd_facet_path_separatordraft': 10, 'statusezd_facet_path_separatorpublished': 5,
  'Productezd_facet_path_separatorProductA': 7, 'Productezd_facet_path_separatorProductB': 2,
} });

const fields = (m: ReturnType<typeof herettoPanelModel>, id: string): PanelField[] => m.sections.find(s => s.id === id)!.fields;

describe('the Heretto panel model', () => {
  it('two sections: Fields open, Computed collapsed by default', () => {
    const m = herettoPanelModel({ record: REC, draft: {}, tenant: TENANT, lockHolder: '', readOnly: false });
    expect(m.sections.map(s => [s.id, s.title, !!s.collapsedByDefault])).toEqual([['fields', 'Fields', false], ['computed', 'Computed by Heretto', true]]);
  });

  it('Fields: status as a select over the tenant\'s values, then set fields, then "Not set" ones; suggestions from the tenant', () => {
    const f = fields(herettoPanelModel({ record: REC, draft: {}, tenant: TENANT, lockHolder: '', readOnly: false }), 'fields');
    expect(f.map(x => [x.key, x.kind, x.source, x.value, x.group ?? ''])).toEqual([
      ['status', 'select', 'heretto', 'draft', ''],
      ['Audience', 'text', 'heretto', 'User', ''],
      ['Product', 'text', 'heretto', '', 'Not set'],
    ]);
    expect(f[0].options).toEqual(['draft', 'published']);
    expect(f[2].suggestions).toEqual(['ProductA', 'ProductB']);
    expect(f.some(isChanged)).toBe(false);
  });

  it('a draft value shows in place and is changed; a field added in the draft follows the set fields', () => {
    const m = herettoPanelModel({ record: REC, draft: { status: 'published', Product: 'ProductA', Team: 'Docs' }, tenant: TENANT, lockHolder: '', readOnly: false });
    const f = fields(m, 'fields');
    expect(f.map(x => [x.key, x.value, x.original, x.group ?? '', isChanged(x)])).toEqual([
      ['status', 'published', 'draft', '', true],
      ['Audience', 'User', 'User', '', false],
      ['Team', 'Docs', '', '', true],
      ['Product', 'ProductA', '', 'Not set', true],
    ]);
    expect(changedFields(m).map(x => x.key)).toEqual(['status', 'Team', 'Product']);
  });

  it('a draft equal to Heretto\'s value is not a change', () => {
    const m = herettoPanelModel({ record: REC, draft: { status: 'draft', Audience: ' User ' }, tenant: TENANT, lockHolder: '', readOnly: false });
    expect(changedFields(m)).toEqual([]);
  });

  it('Computed: read-only rows, never a change, never sent', () => {
    const m = herettoPanelModel({ record: REC, draft: {}, tenant: TENANT, lockHolder: '', readOnly: false });
    const c = fields(m, 'computed');
    expect(c.every(x => x.kind === 'readonly' && x.source === 'computed' && x.readOnly)).toBe(true);
    expect(c.map(x => x.label)).toEqual(['content-type', 'title', 'valid', 'word count', 'characters', 'last modified', 'created', 'owner', 'lock', 'open comments', 'broken links', 'checksum', 'dita-class', 'template', '__root-resource-uuid']);
    expect(c.find(x => x.label === 'valid')!.value).toBe('valid');
    expect(c.find(x => x.label === 'lock')!.value).toBe('not locked');
    expect(c.find(x => x.label === 'last modified')!.value).toMatch(/2026.*by you@example\.com/);
    expect(c.find(x => x.label === 'template')!.value).toBe('Concept (concept.dita)');
    expect(changedFields({ sections: [{ id: 'c', title: 'c', fields: c.map(x => ({ ...x, value: 'zzz' })) }] })).toEqual([]);
  });

  it('an invalid file shows Heretto\'s message; the lock row names the holder', () => {
    const bad = { ...REC, meta: { ...REC.meta, 'is-valid': 'false', 'validation-err-msg': 'Element x not allowed' } };
    const c = fields(herettoPanelModel({ record: bad, draft: {}, tenant: null, lockHolder: 'colleague@example.com', readOnly: true }), 'computed');
    expect(c.find(x => x.label === 'valid')!.value).toBe('not valid: Element x not allowed');
    expect(c.find(x => x.label === 'lock')!.value).toBe('colleague@example.com');
  });

  it('read-only (locked or saving) makes every field read-only; no tenant list falls back to the three statuses', () => {
    const f = fields(herettoPanelModel({ record: REC, draft: {}, tenant: null, lockHolder: '', readOnly: true }), 'fields');
    expect(f.every(x => x.readOnly)).toBe(true);
    expect(f[0].options).toEqual(['draft', 'in_progress', 'published']);
    expect(f[1].suggestions).toEqual([]);
  });
});

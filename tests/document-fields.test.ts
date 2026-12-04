// @vitest-environment jsdom
//
// ADR-019 amendment (Session 4b) / MD4 — the Topic, Prolog and Conditions
// panels' fields (lib/document-fields.ts). Over the whole corpus: every editable
// field's edit changes only the bytes of the element or attribute it names (an
// edit and its revert give back the original bytes), every add puts the new
// element where DITA 1.3's order puts it, and nothing breaks well-formedness or
// adds a content-model violation.
import { describe, it, expect } from 'vitest';
import { readFileSync, globSync } from 'fs';
import { join } from 'path';
import {
  topicPanelModel, prologPanelModel, conditionsPanelModel, applyDocumentEdit, applyDocumentAdd, applyDocumentRemove,
  PROLOG_ORDER, METADATA_ORDER, TOPIC_HEAD_ORDER, roleOf, spanOf, type AddAction,
} from '../lib/document-fields';
import { scanXml, type ScannedElement } from '../lib/document-splice';
import { validateContentModel } from '../lib/content-model-validate';
import { isChanged, type PanelModel } from '../lib/metadata-panels';

const root = join(__dirname, '..');
const CORPUS = (globSync('tests/**/*.dita', { cwd: root }) as string[]).sort().map(p => ({ path: p, xml: readFileSync(join(root, p), 'utf-8') }));
const MODELS = { topic: topicPanelModel, prolog: prologPanelModel, conditions: conditionsPanelModel };

const fieldsOf = (m: PanelModel) => m.sections.flatMap(s => s.fields);
const scan = (xml: string) => { const s = scanXml(xml); if (!s.ok) throw new Error(s.error); return s.elements; };
const ok = (r: ReturnType<typeof applyDocumentEdit>): string => { if (!r.ok) throw new Error(r.error); return r.xml; };

/** The first and last differing positions of `a` and `b` (as offsets into `a`). */
const diffRange = (a: string, b: string): [number, number] => {
  let s = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let e = 0;
  while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  return [s, a.length - e];
};

/** Children of `parent` are in `order` by their DITA role (unknown roles rank last). */
const inOrder = (xml: string, parentTag: string, order: string[]) => {
  const els = scan(xml);
  for (const p of els.filter(e => e.tag === parentTag)) {
    const ranks = p.children.map(i => { const r = order.indexOf(roleOf(xml, els[i])); return r < 0 ? order.length : r; });
    expect(ranks, `${parentTag}: ${p.children.map(i => els[i].tag).join(', ')}`).toEqual([...ranks].sort((x, y) => x - y));
  }
};

describe('MD4 over the corpus — an edit changes only the bytes it names', () => {
  for (const [panel, build] of Object.entries(MODELS)) {
    it.each(CORPUS.map(c => [c.path, c.xml]))(`${panel}: %s`, (_p, xml) => {
      const res = build({ xml, readOnly: false });
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      const fields = fieldsOf(res.model);
      // An unedited model holds no edit (open-and-close changes nothing).
      expect(fields.filter(isChanged)).toEqual([]);
      const violations = validateContentModel(xml).length;
      for (const f of fields.filter(f => !f.readOnly && f.source === 'document')) {
        // An id must stay an XML name, so it gets a suffix without a space.
        const next = f.key === 'topic.id' ? `${f.value}-edited` : f.value ? `${f.value} edited` : 'edited';
        const out = ok(applyDocumentEdit(xml, f.key, next, f.value));
        expect(scanXml(out).ok, f.key).toBe(true);
        expect(validateContentModel(out).length, f.key).toBeLessThanOrEqual(violations);
        // The change sits inside exactly the span the field names: its attribute's value, or its element's
        // content (the whole element only when it was self-closing). Review weaker point 1: "inside some element" proved nothing.
        const [from, to] = diffRange(xml, out);
        const span = spanOf(xml, f.key);
        if (span) {
          expect(from, `${f.key} starts inside its span`).toBeGreaterThanOrEqual(span[0]);
          expect(to, `${f.key} ends inside its span`).toBeLessThanOrEqual(span[1]);
        }
        // And the edit read back is the value written.
        const again = build({ xml: out, readOnly: false });
        expect(again.ok && fieldsOf(again.model).find(g => g.key === f.key)?.value, f.key).toBe(f.key.startsWith('cond.') ? next.trim().split(/\s+/).join(' ') : next);
        // Revert: back to the original bytes whenever the original form allows it
        // (a self-closing element that opened, or an absent shortdesc that was created, stays opened).
        const back = applyDocumentEdit(out, f.key, f.value, f.key.startsWith('cond.') ? next.trim().split(/\s+/).join(' ') : next);
        expect(back.ok, f.key).toBe(true);
        const reopened = /^(topic\.shortdesc|prolog\.(author|keyword|prodname)\.)/.test(f.key) && f.value === '';
        const newAttr = !f.key.startsWith('cond.') && f.value === '' && !out.slice(0, from).endsWith('=""');
        if (back.ok && !reopened && !newAttr) expect(back.xml, f.key).toBe(xml);
      }
    });
  }
});

const BASE = '<?xml version="1.0" encoding="UTF-8"?>\n<concept id="c1" xml:lang="en-us"><title>Title</title><shortdesc>Short.</shortdesc><conbody><p>Body</p></conbody></concept>';
const field = (xml: string, build: typeof topicPanelModel, key: string) => {
  const r = build({ xml, readOnly: false });
  if (!r.ok) throw new Error(r.error);
  return fieldsOf(r.model).find(f => f.key === key)!;
};

describe('the Topic panel', () => {
  it('id, type, title, short description, xml:lang; the DTD\'s attributes read-only', () => {
    const xml = '<concept id="c1" xml:lang="en-us" class="- topic/topic concept/concept " outputclass="x"><title>T</title><conbody/></concept>';
    const r = topicPanelModel({ xml, readOnly: false });
    expect(r.ok && r.model.sections.map(s => [s.id, s.fields.map(f => [f.key, f.value, !!f.readOnly])])).toEqual([
      ['identity', [['topic.id', 'c1', false], ['topic.type', 'concept', true], ['topic.title', 'T', false], ['topic.shortdesc', '', false], ['topic.xml:lang', 'en-us', false]]],
      ['attrs', [['topic.attr.outputclass', 'x', false]]],
      ['dtd', [['topic.dtd.class', '- topic/topic concept/concept ', true]]],
    ]);
  });

  it('a title with markup is read-only and says why; an edit to it is refused', () => {
    const xml = '<concept id="c"><title>Set <uicontrol>Rules</uicontrol></title><conbody/></concept>';
    const f = field(xml, topicPanelModel, 'topic.title');
    expect(f).toMatchObject({ readOnly: true, note: expect.stringMatching(/markup/) });
    expect(applyDocumentEdit(xml, 'topic.title', 'x', '')).toEqual({ ok: false, error: expect.stringMatching(/markup/) });
  });

  it('a missing short description is created right after the title; an empty one is not created', () => {
    const xml = '<concept id="c"><title>T</title><prolog/><conbody/></concept>';
    expect(ok(applyDocumentEdit(xml, 'topic.shortdesc', '', ''))).toBe(xml);
    expect(ok(applyDocumentEdit(xml, 'topic.shortdesc', 'Says <what> & why', ''))).toBe('<concept id="c"><title>T</title><shortdesc>Says &lt;what&gt; &amp; why</shortdesc><prolog/><conbody/></concept>');
  });

  it('an empty id is refused; xml:lang is set in place', () => {
    expect(applyDocumentEdit(BASE, 'topic.id', '  ', 'c1')).toEqual({ ok: false, error: 'A topic must have an id.' });
    expect(ok(applyDocumentEdit(BASE, 'topic.xml:lang', 'fr-fr', 'en-us'))).toBe(BASE.replace('xml:lang="en-us"', 'xml:lang="fr-fr"'));
  });

  it('an edit whose expected value is no longer there changes nothing', () => {
    expect(applyDocumentEdit(BASE, 'topic.title', 'New', 'Old title')).toEqual({ ok: false, error: expect.stringMatching(/changed there since/) });
  });

  it('read-only (Suggesting mode, a pending review) marks every document field read-only', () => {
    const r = topicPanelModel({ xml: BASE, readOnly: true });
    expect(r.ok && fieldsOf(r.model).every(f => f.readOnly)).toBe(true);
  });
});

describe('the Prolog panel: adding puts each element where DITA puts it', () => {
  const adds: AddAction[] = ['author', 'created', 'revised', 'keyword', 'product', 'audience', 'othermeta'];

  it('a topic with no prolog gets one after the short description and before the body', () => {
    const out = ok(applyDocumentAdd(BASE, 'author'));
    expect(out).toBe(BASE.replace('<shortdesc>Short.</shortdesc>', '<shortdesc>Short.</shortdesc><prolog><author></author></prolog>'));
  });

  it('every add on a bare topic, in turn: each container created once, every parent in DITA order', () => {
    let xml = BASE;
    for (const a of adds) xml = ok(applyDocumentAdd(xml, a));
    expect(xml).toBe(BASE.replace('<shortdesc>Short.</shortdesc>', '<shortdesc>Short.</shortdesc><prolog><author></author><critdates><created date=""/><revised modified=""/></critdates><metadata><audience/><keywords><keyword></keyword></keywords><prodinfo><prodname></prodname><vrmlist><vrm version=""/></vrmlist></prodinfo><othermeta name="" content=""/></metadata></prolog>'));
    inOrder(xml, 'concept', TOPIC_HEAD_ORDER);
    inOrder(xml, 'prolog', PROLOG_ORDER);
    inOrder(xml, 'metadata', METADATA_ORDER);
  });

  it('a second created date is refused', () => {
    const once = ok(applyDocumentAdd(BASE, 'created'));
    expect(applyDocumentAdd(once, 'created')).toEqual({ ok: false, error: 'This topic already has a created date.' });
  });

  it('a self-closing <keywords/> opens to take its first keyword', () => {
    const xml = '<concept id="c"><title>T</title><prolog><metadata><keywords class="- topic/keywords "/></metadata></prolog><conbody/></concept>';
    expect(ok(applyDocumentAdd(xml, 'keyword'))).toBe(xml.replace('<keywords class="- topic/keywords "/>', '<keywords class="- topic/keywords "><keyword></keyword></keywords>'));
  });

  it.each(CORPUS.map(c => [c.path, c.xml]))('every add on %s keeps the document well-formed, valid and in order', (_p, xml) => {
    if (!scan(xml).some(e => e.parent === 0 && roleOf(xml, e) === 'title')) return;
    for (const a of adds) {
      const r = applyDocumentAdd(xml, a);
      if (!r.ok) { expect(a === 'created' && /already/.test(r.error), `${a}: ${r.error}`).toBe(true); continue; }
      expect(validateContentModel(r.xml).length).toBeLessThanOrEqual(validateContentModel(xml).length);
      inOrder(r.xml, 'prolog', PROLOG_ORDER);
      inOrder(r.xml, 'metadata', METADATA_ORDER);
      inOrder(r.xml, scan(r.xml)[0].tag, TOPIC_HEAD_ORDER);
    }
  });

  it('an added element appears as an empty field; removing it gives back the bytes it was added to', () => {
    const xml = '<concept id="c"><title>T</title><prolog><author>A</author><metadata><keywords><keyword>one</keyword></keywords></metadata></prolog><conbody/></concept>';
    const added = ok(applyDocumentAdd(xml, 'keyword'));
    const f = field(added, prologPanelModel, 'prolog.keyword.1');
    expect(f).toMatchObject({ value: '', removable: true });
    expect(ok(applyDocumentRemove(added, 'prolog.keyword.1', ''))).toBe(xml);
    const withAuthor = ok(applyDocumentAdd(xml, 'author'));
    expect(withAuthor).toBe(xml.replace('<author>A</author>', '<author>A</author><author></author>'));
  });

  it('only repeatable elements can be removed, and only when they still hold what the panel showed', () => {
    const xml = '<concept id="c"><title>T</title><prolog><author>A</author><metadata><prodinfo><prodname>P</prodname><vrmlist><vrm version="1"/></vrmlist></prodinfo></metadata></prolog><conbody/></concept>';
    expect(applyDocumentRemove(xml, 'prolog.prodname.0', 'P')).toEqual({ ok: false, error: 'That field can\'t be removed here.' });
    expect(applyDocumentRemove(xml, 'prolog.author.0', 'B')).toEqual({ ok: false, error: expect.stringMatching(/changed there since/) });
    expect(ok(applyDocumentRemove(xml, 'prolog.author.0', 'A'))).toBe(xml.replace('<author>A</author>', ''));
  });

  it('othermeta: name and content are two fields of one entry; the entry is removed by its name field', () => {
    const xml = '<concept id="c"><title>T</title><prolog><metadata><othermeta name="aiSearchSummary" content="Covers &quot;x&quot;"/></metadata></prolog><conbody/></concept>';
    expect(field(xml, prologPanelModel, 'prolog.othermeta.0.content').value).toBe('Covers "x"');
    expect(field(xml, prologPanelModel, 'prolog.othermeta.0.name')).toMatchObject({ value: 'aiSearchSummary', removable: true });
    expect(ok(applyDocumentEdit(xml, 'prolog.othermeta.0.content', 'Covers "y"', 'Covers "x"'))).toBe(xml.replace('&quot;x&quot;', '&quot;y&quot;'));
    expect(ok(applyDocumentRemove(xml, 'prolog.othermeta.0.name', 'aiSearchSummary'))).toBe(xml.replace('<othermeta name="aiSearchSummary" content="Covers &quot;x&quot;"/>', ''));
  });

  it('a topic with no prolog says so, and every field list is empty', () => {
    const r = prologPanelModel({ xml: BASE, readOnly: false });
    expect(r.ok && r.model.sections[0].note).toMatch(/no prolog yet/);
    expect(r.ok && fieldsOf(r.model)).toEqual([]);
  });
});

describe('the Conditions panel (root element)', () => {
  it('the six attributes as tokens, with the values the document already uses as suggestions', () => {
    const xml = '<concept id="c" audience="admin"><title>T</title><conbody><p audience="installer" otherprops="draft">x</p></conbody></concept>';
    const r = conditionsPanelModel({ xml, readOnly: false });
    expect(r.ok && fieldsOf(r.model).map(f => [f.key, f.kind, f.value])).toEqual([
      ['cond.audience', 'tokens', 'admin'], ['cond.platform', 'tokens', ''], ['cond.product', 'tokens', ''],
      ['cond.otherprops', 'tokens', ''], ['cond.props', 'tokens', ''], ['cond.rev', 'tokens', ''],
    ]);
    expect(field(xml, conditionsPanelModel, 'cond.audience').suggestions).toEqual(['admin', 'installer']);
    expect(field(xml, conditionsPanelModel, 'cond.otherprops').suggestions).toEqual(['draft']);
  });

  it('tokens are normalized; emptying one removes the attribute; ai-authored says what it means', () => {
    expect(ok(applyDocumentEdit(BASE, 'cond.platform', '  mac   windows ', ''))).toBe(BASE.replace('xml:lang="en-us"', 'xml:lang="en-us" platform="mac windows"'));
    const xml = BASE.replace('xml:lang="en-us"', 'xml:lang="en-us" otherprops="ai-authored"');
    expect(field(xml, conditionsPanelModel, 'cond.otherprops').note).toMatch(/ai-authored: Written by an AI session/);
    expect(ok(applyDocumentEdit(xml, 'cond.otherprops', '', 'ai-authored'))).toBe(BASE);
  });

  it('the cut line taken: the panel says the caret element is not in this release', () => {
    const r = conditionsPanelModel({ xml: BASE, readOnly: false });
    expect(r.ok && r.model.sections[0].note).toMatch(/caret are not in this release/);
  });
});

describe('specializations: roles come from the class attribute', () => {
  const gloss = '<glossentry id="g" class="- topic/topic concept/concept glossentry/glossentry "><glossterm class="- topic/title concept/title glossentry/glossterm ">Term</glossterm><glossdef class="- topic/abstract concept/abstract glossentry/glossdef ">Def.</glossdef><glossBody class="- topic/body concept/conbody glossentry/glossBody "/></glossentry>';

  it('a glossentry\'s <glossterm> is its title; it has no short description slot', () => {
    expect(field(gloss, topicPanelModel, 'topic.title')).toMatchObject({ value: 'Term', readOnly: false });
    expect(field(gloss, topicPanelModel, 'topic.shortdesc')).toMatchObject({ readOnly: true, note: expect.stringMatching(/glossdef/) });
    expect(applyDocumentEdit(gloss, 'topic.shortdesc', 'x', '').ok).toBe(false);
  });

  it('a prolog goes after the <glossdef> (abstract) and before the <glossBody>, never before the term', () => {
    expect(ok(applyDocumentAdd(gloss, 'keyword'))).toBe(gloss.replace('Def.</glossdef>', 'Def.</glossdef><prolog><metadata><keywords><keyword></keyword></keywords></metadata></prolog>'));
  });

  it('the same without class attributes, by tag', () => {
    const bare = '<glossentry id="g"><glossterm>Term</glossterm><glossdef>Def.</glossdef><glossBody/></glossentry>';
    expect(ok(applyDocumentAdd(bare, 'author'))).toBe(bare.replace('Def.</glossdef>', 'Def.</glossdef><prolog><author></author></prolog>'));
  });
});

describe('a document that cannot be read', () => {
  it('every model and edit refuses, naming the problem', () => {
    const bad = '<concept id="c"><title>T</concept>';
    expect(topicPanelModel({ xml: bad, readOnly: false })).toEqual({ ok: false, error: expect.stringMatching(/could not be read/) });
    expect(applyDocumentEdit(bad, 'topic.id', 'x', 'c').ok).toBe(false);
    expect(applyDocumentAdd(bad, 'author').ok).toBe(false);
  });

  it('a topic with no title can\'t take a prolog', () => {
    expect(applyDocumentAdd('<concept id="c"><conbody/></concept>', 'author')).toEqual({ ok: false, error: expect.stringMatching(/no title/) });
  });
});

export type { ScannedElement };

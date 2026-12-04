// @vitest-environment jsdom
//
// ADR-019 amendment (Session 4b) / MD4 — the byte-exact splice
// (lib/document-splice.ts). The scanner finds every element and attribute with
// its exact byte offsets; each edit changes only the bytes it names. Asserted
// over the whole corpus: every .dita fixture under tests/.
import { describe, it, expect } from 'vitest';
import { readFileSync, globSync } from 'fs';
import { join } from 'path';
import {
  scanXml, decodeText, encodeText, encodeAttr, setAttribute, setText, insertChild, removeElement, isTextOnly, type ScannedElement,
} from '../lib/document-splice';

const root = join(__dirname, '..');
const CORPUS = (globSync('tests/**/*.dita', { cwd: root }) as string[]).sort().map(p => ({ path: p, xml: readFileSync(join(root, p), 'utf-8') }));

const domTags = (xml: string): string[] => {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  return [...doc.getElementsByTagName('*')].map(e => e.tagName);
};
const wellFormed = (xml: string) => !new DOMParser().parseFromString(xml, 'application/xml').querySelector('parsererror');

/** Every byte outside [from, to) of `before` is unchanged in `after`. */
const onlyChanged = (before: string, after: string, from: number, to: number) => {
  expect(after.slice(0, from)).toBe(before.slice(0, from));
  const tail = before.length - to;
  expect(after.slice(after.length - tail)).toBe(before.slice(to));
};

describe('the scanner', () => {
  it('the corpus is real: more than 50 topics', () => { expect(CORPUS.length).toBeGreaterThan(50); });

  it.each(CORPUS.map(c => [c.path, c.xml]))('%s: the same elements, in the same order, as the browser\'s parser', (_p, xml) => {
    const scan = scanXml(xml);
    expect(scan.ok).toBe(true);
    if (!scan.ok) return;
    expect(scan.elements.map(e => e.tag)).toEqual(domTags(xml));
    for (const e of scan.elements) {
      // Each element's bytes are a well-formed element of that tag.
      expect(xml.slice(e.start, e.start + 1 + e.tag.length)).toBe(`<${e.tag}`);
      expect(xml.slice(e.end - (e.selfClosing ? 2 : e.tag.length + 3), e.end)).toBe(e.selfClosing ? '/>' : `</${e.tag}>`);
      for (const a of e.attrs) expect(xml.slice(a.valueStart - 1, a.valueEnd + 1)).toBe(`${a.quote}${xml.slice(a.valueStart, a.valueEnd)}${a.quote}`);
    }
  });

  it('comments, processing instructions, CDATA and a DOCTYPE with an internal subset hold no elements', () => {
    const xml = '<?xml version="1.0"?>\n<!DOCTYPE concept [ <!ENTITY x "<b>"> ]>\n<concept id="c"><!-- <p>no</p> --><?ezd-review-start a:b?><title>T<![CDATA[<i>no</i>]]></title><?pi x?></concept>';
    const scan = scanXml(xml);
    expect(scan.ok && scan.elements.map(e => e.tag)).toEqual(['concept', 'title']);
  });

  it('attributes in either quote, with spaces around =, and a > inside a value', () => {
    const xml = `<a x = 'one > two' y="3"\n   z="&quot;q&quot;"/>`;
    const scan = scanXml(xml);
    expect(scan.ok).toBe(true);
    if (!scan.ok) return;
    expect(scan.elements[0].attrs.map(a => [a.name, a.quote, xml.slice(a.valueStart, a.valueEnd)])).toEqual([['x', "'", 'one > two'], ['y', '"', '3'], ['z', '"', '&quot;q&quot;']]);
    expect(scan.elements[0].selfClosing).toBe(true);
  });

  it('malformed XML is refused, not guessed', () => {
    for (const bad of ['<a><b></a>', '<a', '<a x="1></a>', '<a></a><b></b>extra<', '<!-- open']) expect(scanXml(bad).ok).toBe(false);
  });
});

describe('text and attribute values', () => {
  it('decodes the five named entities and character references; another entity is not decodable', () => {
    expect(decodeText('a &lt;b&gt; &amp; &quot;c&quot; &apos;d&apos; &#169; &#xA9;')).toBe('a <b> & "c" \'d\' © ©');
    expect(decodeText('&nbsp;')).toBeNull();
  });
  it('encodes only what must be encoded', () => {
    expect(encodeText('a < b & c > d "e"')).toBe('a &lt; b &amp; c &gt; d "e"');
    expect(encodeAttr('a "b" & <c>', '"')).toBe('a &quot;b&quot; &amp; &lt;c>');
    expect(encodeAttr("it's", "'")).toBe('it&apos;s');
  });
});

const el = (xml: string, tag: string, n = 0): ScannedElement => {
  const s = scanXml(xml);
  if (!s.ok) throw new Error(s.error);
  return s.elements.filter(e => e.tag === tag)[n];
};

describe('MD4 — each edit changes only the bytes it names (corpus)', () => {
  it.each(CORPUS.map(c => [c.path, c.xml]))('%s: the root id', (_p, xml) => {
    const r = el(xml, (scanXml(xml) as { elements: ScannedElement[] }).elements[0].tag);
    const id = r.attrs.find(a => a.name === 'id')!;
    const out = setAttribute(xml, r, 'id', 'new-id-1');
    expect(out).toBe(xml.slice(0, id.valueStart) + 'new-id-1' + xml.slice(id.valueEnd));
    onlyChanged(xml, out, id.valueStart, id.valueEnd);
  });

  it.each(CORPUS.map(c => [c.path, c.xml]))('%s: the title, when it is plain text', (_p, xml) => {
    const t = el(xml, 'title');
    if (!t || !isTextOnly(xml, t)) return;
    const out = setText(xml, t, 'A new title & more');
    if (t.selfClosing) expect(wellFormed(out)).toBe(true);
    else onlyChanged(xml, out, t.contentStart, t.contentEnd);
    expect(new DOMParser().parseFromString(out, 'application/xml').getElementsByTagName('title')[0].textContent).toBe('A new title & more');
    expect(domTags(out)).toEqual(domTags(xml));
  });

  it.each(CORPUS.filter(c => c.xml.includes('<othermeta')).map(c => [c.path, c.xml]))('%s: an othermeta content attribute', (_p, xml) => {
    const o = el(xml, 'othermeta');
    const a = o.attrs.find(x => x.name === 'content')!;
    const out = setAttribute(xml, o, 'content', 'Changed "summary"');
    onlyChanged(xml, out, a.valueStart, a.valueEnd);
    expect(wellFormed(out)).toBe(true);
  });

  it.each(CORPUS.filter(c => c.xml.includes('<prolog')).map(c => [c.path, c.xml]))('%s: insert then remove a keyword, an author and an othermeta: byte-identical', (_p, xml) => {
    let s = xml;
    for (const [parentTag, frag] of [['prolog', '<author>New Person</author>'], ['metadata', '<othermeta name="n" content="c"/>']] as const) {
      const parent = el(s, parentTag);
      const added = insertChild(s, parent, frag, null);
      expect(wellFormed(added)).toBe(true);
      expect(domTags(added).length).toBe(domTags(s).length + 1);
      const scanned = scanXml(added) as { elements: ScannedElement[] };
      const mine = scanned.elements.filter(e => xmlSlice(added, e) === frag);
      expect(mine.length).toBe(1);
      expect(removeElement(added, mine[0])).toBe(s);
    }
    expect(s).toBe(xml);
  });

  it('a self-closing parent opens to take a child, and closes nothing else', () => {
    const xml = '<concept id="c"><prolog><metadata><keywords class="- topic/keywords "/></metadata></prolog></concept>';
    const out = insertChild(xml, el(xml, 'keywords'), '<keyword>gps</keyword>', null);
    expect(out).toBe('<concept id="c"><prolog><metadata><keywords class="- topic/keywords "><keyword>gps</keyword></keywords></metadata></prolog></concept>');
  });

  it('a child inserted into an indented parent gets its siblings\' indentation; removing it restores the bytes', () => {
    const xml = '<prolog>\n    <author>A</author>\n    <metadata/>\n  </prolog>';
    const before = insertChild(xml, el(xml, 'prolog'), '<author>B</author>', 1);
    expect(before).toBe('<prolog>\n    <author>A</author>\n    <author>B</author>\n    <metadata/>\n  </prolog>');
    const appended = insertChild(xml, el(xml, 'prolog'), '<resourceid/>', null);
    expect(appended).toBe('<prolog>\n    <author>A</author>\n    <metadata/>\n    <resourceid/>\n  </prolog>');
    expect(removeElement(before, el(before, 'author', 1))).toBe(xml);
    expect(removeElement(appended, el(appended, 'resourceid'))).toBe(xml);
  });

  it('setText on a self-closing element opens it; an empty value leaves it alone', () => {
    const xml = '<prodinfo><prodname class="- topic/prodname "/></prodinfo>';
    expect(setText(xml, el(xml, 'prodname'), 'Drive')).toBe('<prodinfo><prodname class="- topic/prodname ">Drive</prodname></prodinfo>');
    expect(setText(xml, el(xml, 'prodname'), '')).toBe(xml);
  });

  it('an attribute is added after the last one (or the tag name), and removed with its leading space', () => {
    const xml = '<concept id="c" xml:lang="en-us"><title/></concept>';
    const added = setAttribute(xml, el(xml, 'concept'), 'audience', 'admin');
    expect(added).toBe('<concept id="c" xml:lang="en-us" audience="admin"><title/></concept>');
    expect(setAttribute(added, el(added, 'concept'), 'audience', null)).toBe(xml);
    expect(setAttribute('<title/>', el('<title/>', 'title'), 'a', '1')).toBe('<title a="1"/>');
    expect(setAttribute(xml, el(xml, 'concept'), 'nothere', null)).toBe(xml);
  });

  it('an attribute value keeps its quote character', () => {
    const xml = "<concept id='c'/>";
    expect(setAttribute(xml, el(xml, 'concept'), 'id', "it's")).toBe("<concept id='it&apos;s'/>");
  });

  it('isTextOnly: no child element, comment, PI or CDATA, and every entity decodable', () => {
    const xml = '<r><a>plain &amp; simple</a><b>x<ph>y</ph></b><c>x<!-- c --></c><d>x<?pi?></d><e>&nbsp;</e><f/></r>';
    expect(['a', 'b', 'c', 'd', 'e', 'f'].map(t => isTextOnly(xml, el(xml, t)))).toEqual([true, false, false, false, false, true]);
  });
});

const xmlSlice = (xml: string, e: ScannedElement) => xml.slice(e.start, e.end);

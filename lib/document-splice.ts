/**
 * ADR-019 amendment (Session 4b) — byte-exact edits of a DITA document.
 *
 * The document panels (Topic, Prolog, Conditions) change `xmlContent` by
 * splicing the string: they find the element or attribute by scanning the
 * source text, and replace exactly its bytes. Nothing is re-serialized, so every
 * other byte of the document stays as it was (MD4), the source's spelling
 * included (ADR-012). A scan that meets malformed XML refuses; it never guesses.
 *
 * The scanner knows the XML a DITA topic holds: elements and attributes (either
 * quote), comments, processing instructions (Heretto's review PIs among them),
 * CDATA, and a DOCTYPE with or without an internal subset. Offsets are UTF-16
 * code units, the same units `String.prototype.slice` uses.
 */

export interface ScannedAttr {
  name: string;
  /** Where the whitespace before the name starts (removal takes it too). */
  wsStart: number;
  /** The name's first character. */
  start: number;
  /** Just after the closing quote. */
  end: number;
  valueStart: number;
  valueEnd: number;
  quote: '"' | "'";
}

export interface ScannedElement {
  /** Pre-order position in the document. */
  index: number;
  tag: string;
  /** The `<` of the start tag. */
  start: number;
  /** Just after the start tag's `>` (or `/>`). */
  startTagEnd: number;
  /** Where the content starts and ends (both `startTagEnd` for a self-closing element). */
  contentStart: number;
  contentEnd: number;
  /** Just after the end tag's `>` (or the `/>`). */
  end: number;
  selfClosing: boolean;
  /** Index of the parent element, or -1 for the root. */
  parent: number;
  /** Indexes of the child elements, in order. */
  children: number[];
  attrs: ScannedAttr[];
}

export type Scan = { ok: true; elements: ScannedElement[] } | { ok: false; error: string };

const NAME_START = /[A-Za-z_:]/;
const NAME_CHAR = /[A-Za-z0-9_:.-]/;
const isWs = (c: string) => c === ' ' || c === '\t' || c === '\n' || c === '\r';

/** Every element and attribute in `xml`, with exact offsets. */
export function scanXml(xml: string): Scan {
  const elements: ScannedElement[] = [];
  const open: number[] = [];
  let i = 0;
  const n = xml.length;
  const fail = (what: string): Scan => ({ ok: false, error: `The XML could not be read (${what} at character ${i}).` });
  const skipTo = (close: string): boolean => {
    const at = xml.indexOf(close, i);
    if (at < 0) return false;
    i = at + close.length;
    return true;
  };

  while (i < n) {
    const lt = xml.indexOf('<', i);
    if (lt < 0) break;
    i = lt;
    if (xml.startsWith('<!--', i)) { if (!skipTo('-->')) return fail('an unclosed comment'); continue; }
    if (xml.startsWith('<![CDATA[', i)) { if (!skipTo(']]>')) return fail('an unclosed CDATA section'); continue; }
    if (xml.startsWith('<?', i)) { if (!skipTo('?>')) return fail('an unclosed processing instruction'); continue; }
    if (xml.startsWith('<!', i)) {
      // DOCTYPE (or another declaration): a `>` inside quotes or an internal subset `[...]` does not end it.
      let depth = 0;
      let q: string | null = null;
      i += 2;
      for (; i < n; i++) {
        const c = xml[i];
        if (q) { if (c === q) q = null; continue; }
        // A comment or PI in an internal subset may hold a quote or a bracket (review finding: `<!-- don't -->`).
        if (xml.startsWith('<!--', i)) { const e = xml.indexOf('-->', i + 4); if (e < 0) return fail('an unclosed comment'); i = e + 2; continue; }
        if (xml.startsWith('<?', i)) { const e = xml.indexOf('?>', i + 2); if (e < 0) return fail('an unclosed processing instruction'); i = e + 1; continue; }
        if (c === '"' || c === "'") q = c;
        else if (c === '[') depth++;
        else if (c === ']') depth--;
        else if (c === '>' && depth <= 0) break;
      }
      if (i >= n) return fail('an unclosed declaration');
      i++;
      continue;
    }
    if (xml.startsWith('</', i)) {
      let j = i + 2;
      while (j < n && NAME_CHAR.test(xml[j])) j++;
      const tag = xml.slice(i + 2, j);
      while (j < n && isWs(xml[j])) j++;
      if (xml[j] !== '>') return fail('a broken end tag');
      const top = open.pop();
      if (top === undefined || elements[top].tag !== tag) return fail(`an end tag </${tag}> that closes nothing open`);
      elements[top].contentEnd = i;
      elements[top].end = j + 1;
      i = j + 1;
      continue;
    }
    // A start tag.
    if (!NAME_START.test(xml[i + 1] ?? '')) return fail('a stray "<"');
    let j = i + 1;
    while (j < n && NAME_CHAR.test(xml[j])) j++;
    const tag = xml.slice(i + 1, j);
    const attrs: ScannedAttr[] = [];
    let selfClosing = false;
    for (;;) {
      const wsStart = j;
      while (j < n && isWs(xml[j])) j++;
      if (j >= n) return fail('an unclosed start tag');
      if (xml[j] === '>') { j++; break; }
      if (xml[j] === '/' && xml[j + 1] === '>') { selfClosing = true; j += 2; break; }
      if (j === wsStart || !NAME_START.test(xml[j])) return fail('a broken attribute');
      const start = j;
      while (j < n && NAME_CHAR.test(xml[j])) j++;
      const name = xml.slice(start, j);
      while (j < n && isWs(xml[j])) j++;
      if (xml[j] !== '=') return fail('an attribute with no value');
      j++;
      while (j < n && isWs(xml[j])) j++;
      const quote = xml[j];
      if (quote !== '"' && quote !== "'") return fail('an unquoted attribute value');
      const close = xml.indexOf(quote, j + 1);
      if (close < 0) return fail('an unclosed attribute value');
      attrs.push({ name, wsStart, start, end: close + 1, valueStart: j + 1, valueEnd: close, quote });
      j = close + 1;
    }
    const parent = open.length ? open[open.length - 1] : -1;
    if (parent < 0 && elements.some(e => e.parent < 0)) return fail('a second root element');
    const index = elements.length;
    elements.push({ index, tag, start: i, startTagEnd: j, contentStart: j, contentEnd: j, end: j, selfClosing, parent, children: [], attrs });
    if (parent >= 0) elements[parent].children.push(index);
    if (!selfClosing) open.push(index);
    i = j;
  }
  if (open.length) return { ok: false, error: `The XML could not be read (<${elements[open[open.length - 1]].tag}> is never closed).` };
  if (!elements.length) return { ok: false, error: 'The XML has no root element.' };
  return { ok: true, elements };
}

const NAMED: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };

/** XML 1.0's Char production. */
const isXmlChar = (c: number): boolean =>
  Number.isInteger(c) && (c === 0x9 || c === 0xA || c === 0xD || (c >= 0x20 && c <= 0xD7FF) || (c >= 0xE000 && c <= 0xFFFD) || (c >= 0x10000 && c <= 0x10FFFF));

/** Text or an attribute value as characters, or null when it holds an entity only a DTD defines. */
export function decodeText(raw: string): string | null {
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][\w.-]*);/g, (_m, ref: string) => {
    if (ref[0] === '#') {
      const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
      // Only a character XML allows; anything else (above U+10FFFF, a surrogate, a control) is not decodable,
      // never a throw: String.fromCodePoint throws past U+10FFFF (review finding 1).
      if (!isXmlChar(code)) { bad = true; return ''; }
      return String.fromCodePoint(code);
    }
    if (ref in NAMED) return NAMED[ref];
    bad = true;
    return '';
  });
  return bad ? null : out;
}

export const encodeText = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const encodeAttr = (s: string, quote: '"' | "'"): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(quote === '"' ? /"/g : /'/g, quote === '"' ? '&quot;' : '&apos;');

/** The element holds text only: no child element, comment, PI or CDATA, and every entity is one the app can decode. */
export function isTextOnly(xml: string, el: ScannedElement): boolean {
  if (el.selfClosing) return true;
  if (el.children.length) return false;
  const content = xml.slice(el.contentStart, el.contentEnd);
  return !content.includes('<') && decodeText(content) !== null;
}

/** The element's text, decoded ('' for a self-closing element), or null when it is not text-only. */
export const textOf = (xml: string, el: ScannedElement): string | null =>
  isTextOnly(xml, el) ? decodeText(xml.slice(el.contentStart, el.contentEnd)) : null;

export const attrOf = (xml: string, el: ScannedElement, name: string): string | null => {
  const a = el.attrs.find(x => x.name === name);
  return a ? decodeText(xml.slice(a.valueStart, a.valueEnd)) : null;
};

const splice = (xml: string, from: number, to: number, text: string) => xml.slice(0, from) + text + xml.slice(to);

/** Set (or, with null, remove) one attribute. An absent attribute is added after the last one. */
export function setAttribute(xml: string, el: ScannedElement, name: string, value: string | null): string {
  const a = el.attrs.find(x => x.name === name);
  if (value === null) return a ? splice(xml, a.wsStart, a.end, '') : xml;
  if (a) return splice(xml, a.valueStart, a.valueEnd, encodeAttr(value, a.quote));
  const at = el.attrs.length ? el.attrs[el.attrs.length - 1].end : el.start + 1 + el.tag.length;
  return splice(xml, at, at, ` ${name}="${encodeAttr(value, '"')}"`);
}

/** Replace a text-only element's content. A self-closing element opens; '' leaves it self-closing. Throws if not text-only. */
export function setText(xml: string, el: ScannedElement, text: string): string {
  if (!isTextOnly(xml, el)) throw new Error(`<${el.tag}> holds markup, so its text can't be replaced here.`);
  if (el.selfClosing) return text === '' ? xml : splice(xml, el.startTagEnd - 2, el.startTagEnd, `>${encodeText(text)}</${el.tag}>`);
  return splice(xml, el.contentStart, el.contentEnd, encodeText(text));
}

/** The whitespace (with a newline) that indents `pos`'s line before an element starting there, or ''. */
const indentBefore = (xml: string, pos: number): string => {
  let k = pos;
  while (k > 0 && (xml[k - 1] === ' ' || xml[k - 1] === '\t')) k--;
  if (k > 0 && xml[k - 1] === '\n') {
    let m = k - 1;
    if (m > 0 && xml[m - 1] === '\r') m--;
    return xml.slice(m, pos);
  }
  return '';
};

/**
 * Insert `fragment` as a child of `parent`: before its child number `before`, or
 * after the last child when null. In an indented parent the fragment takes its
 * siblings' indentation; a self-closing parent opens to hold it.
 */
export function insertChild(xml: string, parent: ScannedElement, fragment: string, before: number | null, all?: ScannedElement[]): string {
  if (parent.selfClosing) return splice(xml, parent.startTagEnd - 2, parent.startTagEnd, `>${fragment}</${parent.tag}>`);
  const els = all ?? (scanXml(xml) as { elements: ScannedElement[] }).elements;
  const kids = parent.children.map(c => els[c]);
  if (before !== null && before < kids.length) {
    const ref = kids[before];
    const indent = indentBefore(xml, ref.start);
    return splice(xml, ref.start, ref.start, indent ? `${fragment}${indent}` : fragment);
  }
  if (!kids.length) return splice(xml, parent.contentEnd, parent.contentEnd, fragment);
  const last = kids[kids.length - 1];
  return splice(xml, last.end, last.end, `${indentBefore(xml, last.start)}${fragment}`);
}

/** Remove an element; in an indented parent, the line it sat on goes too. */
export function removeElement(xml: string, el: ScannedElement): string {
  const indent = indentBefore(xml, el.start);
  return splice(xml, el.start - indent.length, el.end, '');
}

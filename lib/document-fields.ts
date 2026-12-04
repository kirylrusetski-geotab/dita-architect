/**
 * ADR-019 amendment (Session 4b) — the Topic, Prolog and Conditions panels'
 * fields, read from the document, and every edit of them written back as one
 * byte-exact splice (lib/document-splice.ts).
 *
 * A field's key names its target (`topic.title`, `prolog.keyword.2`,
 * `cond.audience`, …). An edit carries the value the panel showed; if the
 * document no longer has that value there, the edit is refused rather than
 * applied to whatever is there now. After every edit the document must still be
 * well-formed and must have no content-model violation it did not have before.
 *
 * The parser never reads the prolog (ADR-012 context), so the document is its
 * only truth and these splices its only writer. The content model table
 * (constants/dita-content-model.ts) deliberately has no opinion inside
 * <prolog>, so the order new prolog children go in is DITA 1.3's, below.
 */
import {
  scanXml, textOf, attrOf, setAttribute, setText, insertChild, removeElement, type ScannedElement,
} from './document-splice';
import { validateContentModel } from './content-model-validate';
import type { PanelField, PanelModel, PanelSection } from './metadata-panels';

// ── DITA 1.3 child order (base topic, prolog, metadata, critdates) ──────────

export const TOPIC_HEAD_ORDER = ['title', 'titlealts', 'shortdesc', 'abstract', 'prolog'];
export const PROLOG_ORDER = ['author', 'source', 'publisher', 'copyright', 'critdates', 'permissions', 'metadata', 'resourceid', 'data', 'data-about', 'foreign', 'unknown'];
export const METADATA_ORDER = ['audience', 'category', 'keywords', 'prodinfo', 'othermeta', 'data', 'data-about', 'foreign', 'unknown'];
export const CRITDATES_ORDER = ['created', 'revised'];

/** The conditional-processing attributes the Conditions panel edits (root element). */
export const CONDITIONAL_ATTRS = ['audience', 'platform', 'product', 'otherprops', 'props', 'rev'] as const;
/** Root attributes the Topic panel shows read-only: they come from the DTD or Heretto. */
const DTD_ATTRS = new Set(['class', 'domains', 'ditaarch:DITAArchVersion', 'specializations']);
/** Tokens the app knows the meaning of (Session 6 adds Mark as reviewed). */
export const KNOWN_TOKENS: Record<string, string> = { 'ai-authored': 'Written by an AI session; not yet reviewed (Session editors, v1.6).' };

interface Doc { xml: string; els: ScannedElement[]; root: ScannedElement }

const readDoc = (xml: string): Doc | { error: string } => {
  const s = scanXml(xml);
  if (!s.ok) return { error: s.error };
  return { xml, els: s.elements, root: s.elements[0] };
};
const kids = (d: Doc, el: ScannedElement, tag?: string) => el.children.map(i => d.els[i]).filter(e => !tag || e.tag === tag);

/** Specializations the corpus has with no class attribute, by the base role they play. */
const TAG_ROLE: Record<string, string> = { glossterm: 'title', glossdef: 'abstract', glossBody: 'body' };
/**
 * An element's base DITA role: the `topic/…` token of its class attribute
 * (`- topic/title concept/title glossentry/glossterm ` is a title), else the tag
 * for a known specialization, else the tag itself.
 */
export const roleOf = (xml: string, el: ScannedElement): string => {
  const m = /(?:^|\s)topic\/([\w.-]+)/.exec(attrOf(xml, el, 'class') ?? '');
  return m ? m[1] : TAG_ROLE[el.tag] ?? el.tag;
};
/** The root's first child that plays `role` (a glossentry's <glossterm> is its title). */
const headKid = (d: Doc, role: string) => kids(d, d.root).find(e => roleOf(d.xml, e) === role);
/** The topic types the visual editor's parser opens (it looks for these; a `<dita>` wrapper is not one, review finding 6). */
const TOPIC_TAGS = new Set(['task', 'concept', 'reference', 'topic', 'troubleshooting', 'glossentry']);
/** The root is a topic: a known topic type, or any specialization whose class says `- topic/topic`. */
const isTopicRoot = (d: Doc) => TOPIC_TAGS.has(d.root.tag) || /(?:^|\s)topic\/topic(?:\s|$)/.test(attrOf(d.xml, d.root, 'class') ?? '');
const NOT_A_TOPIC = 'This file\'s root is not a topic (for example a <dita> file holding several), so its metadata is read-only here. Edit it in the XML.';
/** The topic's short description: a head child, or the one inside its <abstract> (DITA allows shortdesc or abstract, not both; review finding 5). */
const shortdescOf = (d: Doc) => headKid(d, 'shortdesc') ?? firstKid(d, headKid(d, 'abstract'), 'shortdesc');
/** A glossary entry has no short description slot (its definition is <glossdef>). */
const noShortdesc = (d: Doc) => d.root.tag === 'glossentry' || /\bglossentry\/glossentry\b/.test(attrOf(d.xml, d.root, 'class') ?? '');
const firstKid = (d: Doc, el: ScannedElement | undefined, tag: string) => (el ? kids(d, el, tag)[0] : undefined);
const descendants = (d: Doc, el: ScannedElement | undefined, tag: string) =>
  el ? d.els.filter(e => e.tag === tag && e.index > el.index && e.end <= el.end) : [];
const prologOf = (d: Doc) => headKid(d, 'prolog');

// ── The collections each key indexes into ──────────────────────────────────

const authors = (d: Doc) => { const p = prologOf(d); return p ? kids(d, p, 'author') : []; };
const created = (d: Doc) => descendants(d, firstKid(d, prologOf(d), 'critdates'), 'created')[0];
const revised = (d: Doc) => descendants(d, firstKid(d, prologOf(d), 'critdates'), 'revised');
const keywords = (d: Doc) => descendants(d, prologOf(d), 'keywords').flatMap(k => kids(d, k, 'keyword'));
const prodnames = (d: Doc) => descendants(d, prologOf(d), 'prodinfo').map(p => firstKid(d, p, 'prodname')).filter((x): x is ScannedElement => !!x);
const vrms = (d: Doc) => descendants(d, prologOf(d), 'vrm');
const audiences = (d: Doc) => descendants(d, prologOf(d), 'audience');
const othermetas = (d: Doc) => descendants(d, prologOf(d), 'othermeta');

export const VRM_ATTRS = ['version', 'release', 'modification'];
export const AUDIENCE_ATTRS = ['type', 'job', 'experiencelevel'];
export const OTHERMETA_ATTRS = ['name', 'content'];

// ── Targets ────────────────────────────────────────────────────────────────

type Target =
  | { kind: 'attr'; el: ScannedElement; name: string }
  | { kind: 'text'; el: ScannedElement }
  | { kind: 'shortdesc-missing' };

const resolve = (d: Doc, key: string): Target | null => {
  const p = key.split('.');
  const nth = <T>(list: T[], i: string) => list[Number(i)];
  switch (p[0]) {
    case 'topic':
      if (p[1] === 'id') return { kind: 'attr', el: d.root, name: 'id' };
      if (p[1] === 'xml:lang') return { kind: 'attr', el: d.root, name: 'xml:lang' };
      if (p[1] === 'attr') return { kind: 'attr', el: d.root, name: p.slice(2).join('.') };
      if (p[1] === 'title') { const t = headKid(d, 'title'); return t ? { kind: 'text', el: t } : null; }
      if (p[1] === 'shortdesc') { const s = shortdescOf(d); return s ? { kind: 'text', el: s } : noShortdesc(d) || headKid(d, 'abstract') ? null : { kind: 'shortdesc-missing' }; }
      return null;
    case 'cond':
      return (CONDITIONAL_ATTRS as readonly string[]).includes(p[1]) ? { kind: 'attr', el: d.root, name: p[1] } : null;
    case 'prolog': {
      const pick = (el: ScannedElement | undefined, rest: string[]): Target | null => (!el ? null : rest.length ? { kind: 'attr', el, name: rest[0] } : { kind: 'text', el });
      if (p[1] === 'author') return pick(nth(authors(d), p[2]), []);
      if (p[1] === 'created') return pick(created(d), ['date']);
      if (p[1] === 'revised') return pick(nth(revised(d), p[2]), ['modified']);
      if (p[1] === 'keyword') return pick(nth(keywords(d), p[2]), []);
      if (p[1] === 'prodname') return pick(nth(prodnames(d), p[2]), []);
      if (p[1] === 'vrm' && VRM_ATTRS.includes(p[3])) return pick(nth(vrms(d), p[2]), [p[3]]);
      if (p[1] === 'audience' && AUDIENCE_ATTRS.includes(p[3])) return pick(nth(audiences(d), p[2]), [p[3]]);
      if (p[1] === 'othermeta' && OTHERMETA_ATTRS.includes(p[3])) return pick(nth(othermetas(d), p[2]), [p[3]]);
      return null;
    }
    default:
      return null;
  }
};

const currentValue = (d: Doc, t: Target): string | null =>
  t.kind === 'attr' ? attrOf(d.xml, t.el, t.name) ?? '' : t.kind === 'text' ? textOf(d.xml, t.el) : '';

// ── Edits ──────────────────────────────────────────────────────────────────

export type EditResult = { ok: true; xml: string } | { ok: false; error: string };

const childRank = (order: string[], role: string) => { const i = order.indexOf(role); return i < 0 ? order.length : i; };

/** Insert `fragment` (an element playing `role`) into `parent` at the place `order` gives it; siblings rank by their role. */
const insertOrdered = (d: Doc, parent: ScannedElement, role: string, fragment: string, order: string[]): string => {
  const rank = childRank(order, role);
  const siblings = kids(d, parent);
  const before = siblings.findIndex(s => childRank(order, roleOf(d.xml, s)) > rank);
  return insertChild(d.xml, parent, fragment, before < 0 ? null : before, d.els);
};

/** Check an edit's result: well-formed, and no content-model violation the document did not already have. */
const checked = (before: string, after: string): EditResult => {
  const scan = scanXml(after);
  if (!scan.ok) return { ok: false, error: `The edit would make the XML unreadable, so it was not made. ${scan.error}` };
  // Compare the violations themselves (element in parent), not their count, so swapping one for another is caught too.
  const sig = (xmlText: string) => validateContentModel(xmlText).map(v => `<${v.element}> in <${v.parent}>`);
  const was = sig(before);
  const added = sig(after);
  for (const v of was) { const i = added.indexOf(v); if (i >= 0) added.splice(i, 1); }
  if (added.length) return { ok: false, error: `The edit would break DITA's content model (${added.join(', ')}), so it was not made.` };
  return { ok: true, xml: after };
};

/** Normalize a conditional attribute's tokens: one space between, none at the ends. */
export const normalizeTokens = (v: string) => v.trim().split(/\s+/).filter(Boolean).join(' ');

/** An XML name with no colon, which is what DITA's `id` must be. */
const XML_ID = /^[A-Za-z_][A-Za-z0-9_.-]*$/;

/**
 * Set the field `key` to `value`. `expected` is the value the panel showed; when
 * the document has something else there now, nothing changes. An empty
 * conditional attribute is removed; an empty shortdesc that does not exist yet
 * stays absent.
 */
export function applyDocumentEdit(xml: string, key: string, value: string, expected: string): EditResult {
  const d = readDoc(xml);
  if ('error' in d) return { ok: false, error: d.error };
  const t = resolve(d, key);
  if (!isTopicRoot(d)) return { ok: false, error: NOT_A_TOPIC };
  if (!t) return { ok: false, error: 'That field is no longer in the document, so nothing was changed. The panel now shows what the document has.' };
  const now = currentValue(d, t);
  if (now === null) return { ok: false, error: 'That element holds markup, so it can only be edited in the editor or the XML.' };
  if (now !== expected) return { ok: false, error: 'The document changed there since you started editing the field, so nothing was changed. The panel now shows what the document has.' };
  if (/[\r\n]/.test(now) || /[\r\n]/.test(value)) return { ok: false, error: 'That value spans several lines; edit it in the XML so its line breaks are kept.' };
  const isCond = key.startsWith('cond.');
  const next = isCond ? normalizeTokens(value) : value;
  if (next === now) return { ok: true, xml };
  if (t.kind === 'shortdesc-missing') {
    if (next === '') return { ok: true, xml };
    if (!headKid(d, 'title')) return { ok: false, error: 'The topic has no title to put a short description after.' };
    return checked(xml, insertOrdered(d, d.root, 'shortdesc', `<shortdesc>${encodeForText(next)}</shortdesc>`, TOPIC_HEAD_ORDER));
  }
  if (t.kind === 'text') return checked(xml, setText(xml, t.el, next));
  // `id` is required on a topic's root; an empty value is not a removal.
  if (key === 'topic.id' && next.trim() === '') return { ok: false, error: 'A topic must have an id.' };
  if (key === 'topic.id' && !XML_ID.test(next)) return { ok: false, error: 'An id starts with a letter or underscore and uses letters, digits, _ . and - only.' };
  return checked(xml, setAttribute(xml, t.el, t.name, isCond && next === '' ? null : next));
}

const encodeForText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export type AddAction = 'author' | 'created' | 'revised' | 'keyword' | 'product' | 'audience' | 'othermeta';

/** Ensure the prolog exists, and inside it the container `what` names; returns the new XML. Inserted where DITA's order puts each. */
const ensure = (xml: string, what: 'prolog' | 'metadata' | 'critdates' | 'keywords'): string => {
  let d = readDoc(xml) as Doc;
  if (!prologOf(d)) {
    xml = insertOrdered(d, d.root, 'prolog', '<prolog></prolog>', TOPIC_HEAD_ORDER);
    d = readDoc(xml) as Doc;
  }
  if (what === 'prolog') return xml;
  const prolog = prologOf(d)!;
  if (what === 'critdates') return firstKid(d, prolog, 'critdates') ? xml : insertOrdered(d, prolog, 'critdates', '<critdates></critdates>', PROLOG_ORDER);
  if (!firstKid(d, prolog, 'metadata')) {
    xml = insertOrdered(d, prolog, 'metadata', '<metadata></metadata>', PROLOG_ORDER);
    d = readDoc(xml) as Doc;
  }
  if (what === 'metadata') return xml;
  const metadata = firstKid(d, prologOf(d)!, 'metadata')!;
  return firstKid(d, metadata, 'keywords') ? xml : insertOrdered(d, metadata, 'keywords', '<keywords></keywords>', METADATA_ORDER);
};

/** Add one empty element of `what` where DITA's order puts it, creating its containers as needed. */
export function applyDocumentAdd(xml: string, what: AddAction): EditResult {
  const first = readDoc(xml);
  if ('error' in first) return { ok: false, error: first.error };
  if (!isTopicRoot(first)) return { ok: false, error: NOT_A_TOPIC };
  if (!headKid(first, 'title')) return { ok: false, error: 'The topic has no title, so there is nowhere to put a prolog.' };
  let out: string;
  if (what === 'author') {
    out = ensure(xml, 'prolog');
    const d = readDoc(out) as Doc;
    out = insertOrdered(d, prologOf(d)!, 'author', '<author></author>', PROLOG_ORDER);
  } else if (what === 'created' || what === 'revised') {
    out = ensure(xml, 'critdates');
    const d = readDoc(out) as Doc;
    const crit = firstKid(d, prologOf(d)!, 'critdates')!;
    if (what === 'created' && firstKid(d, crit, 'created')) return { ok: false, error: 'This topic already has a created date.' };
    out = insertOrdered(d, crit, what, what === 'created' ? '<created date=""/>' : '<revised modified=""/>', CRITDATES_ORDER);
  } else if (what === 'keyword') {
    out = ensure(xml, 'keywords');
    const d = readDoc(out) as Doc;
    const kw = descendants(d, prologOf(d), 'keywords')[0];
    out = insertChild(out, kw, '<keyword></keyword>', null, d.els);
  } else {
    out = ensure(xml, 'metadata');
    const d = readDoc(out) as Doc;
    const md = firstKid(d, prologOf(d)!, 'metadata')!;
    const frag = what === 'product'
      ? '<prodinfo><prodname></prodname><vrmlist><vrm version=""/></vrmlist></prodinfo>'
      : what === 'audience' ? '<audience/>' : '<othermeta name="" content=""/>';
    out = insertOrdered(d, md, what === 'product' ? 'prodinfo' : what, frag, METADATA_ORDER);
  }
  return checked(xml, out);
}

/** Remove the repeatable element `key` names (an author, a revised date, a keyword, an audience, an othermeta). */
export function applyDocumentRemove(xml: string, key: string, expected: string): EditResult {
  const d = readDoc(xml);
  if ('error' in d) return { ok: false, error: d.error };
  const t = resolve(d, key);
  if (!isTopicRoot(d)) return { ok: false, error: NOT_A_TOPIC };
  if (!t || t.kind === 'shortdesc-missing') return { ok: false, error: 'That field is no longer in the document, so nothing was removed. The panel now shows what the document has.' };
  if (currentValue(d, t) !== expected) return { ok: false, error: 'The document changed there since the panel showed it, so nothing was removed. The panel now shows what the document has.' };
  const removable = ['prolog.author.', 'prolog.revised.', 'prolog.keyword.', 'prolog.audience.', 'prolog.othermeta.'];
  if (!removable.some(r => key.startsWith(r))) return { ok: false, error: 'That field can\'t be removed here.' };
  return checked(xml, removeElement(xml, t.el));
}

// ── Models ─────────────────────────────────────────────────────────────────

const docField = (key: string, label: string, value: string | null, readOnly: boolean, extra: Partial<PanelField> = {}): PanelField => {
  // A one-line field would drop the line breaks of a hand-wrapped value (review finding 2), so that stays read-only.
  const multiLine = value !== null && /[\r\n]/.test(value);
  const note = value === null ? 'Holds markup or an entity; edit it in the editor or the XML.'
    : multiLine ? 'Spans several lines; edit it in the XML so its line breaks are kept.' : undefined;
  return {
    key, label, kind: 'text', source: 'document', value: value ?? '', original: value ?? '', commitOnBlur: true,
    readOnly: readOnly || value === null || multiLine, note,
    ...extra,
    ...(extra.note && note ? { note: `${note} ${extra.note}` } : {}),
  };
};

export interface DocModelInput {
  xml: string;
  /** Suggesting mode, or a pending API review: every document field is read-only. */
  readOnly: boolean;
}

export type DocModel = { ok: true; model: PanelModel } | { ok: false; error: string };

export function topicPanelModel({ xml, readOnly: ro }: DocModelInput): DocModel {
  const d = readDoc(xml);
  if ('error' in d) return { ok: false, error: d.error };
  const readOnly = ro || !isTopicRoot(d);
  const r = d.root;
  const title = headKid(d, 'title');
  const shortdesc = shortdescOf(d);
  const shortdescSlot = !!shortdesc || (!noShortdesc(d) && !headKid(d, 'abstract'));
  const identity: PanelField[] = [
    docField('topic.id', 'id', attrOf(xml, r, 'id') ?? '', readOnly, { note: 'Changing it breaks links and content references that point to this id.' }),
    { key: 'topic.type', label: 'topic type', kind: 'readonly', source: 'computed', value: r.tag, original: r.tag, readOnly: true },
    docField('topic.title', 'title', title ? textOf(xml, title) : '', readOnly || !title),
    docField('topic.shortdesc', 'short description', shortdesc ? textOf(xml, shortdesc) : '', readOnly || !shortdescSlot,
      shortdescSlot ? {} : { note: noShortdesc(d) ? 'A glossary entry has no short description; its definition is <glossdef>, in the editor.' : 'This topic has an <abstract>; add a short description inside it in the XML.' }),
    docField('topic.xml:lang', 'xml:lang', attrOf(xml, r, 'xml:lang') ?? '', readOnly),
  ];
  const others = r.attrs.filter(a => !['id', 'xml:lang'].includes(a.name) && !(CONDITIONAL_ATTRS as readonly string[]).includes(a.name) && !a.name.startsWith('xmlns'));
  const editable = others.filter(a => !DTD_ATTRS.has(a.name));
  const fixed = others.filter(a => DTD_ATTRS.has(a.name));
  const sections: PanelSection[] = [{ id: 'identity', title: 'Topic', fields: identity, note: isTopicRoot(d) ? undefined : NOT_A_TOPIC }];
  if (editable.length) sections.push({ id: 'attrs', title: 'Other attributes', fields: editable.map(a => docField(`topic.attr.${a.name}`, a.name, attrOf(xml, r, a.name), readOnly)) });
  if (fixed.length) {
    sections.push({ id: 'dtd', title: 'Set by the DTD', badge: 'read-only', collapsedByDefault: true,
      fields: fixed.map(a => ({ key: `topic.dtd.${a.name}`, label: a.name, kind: 'readonly', source: 'computed', value: attrOf(xml, r, a.name) ?? '', original: attrOf(xml, r, a.name) ?? '', readOnly: true, mono: true })) });
  }
  return { ok: true, model: { sections } };
}

export function prologPanelModel({ xml, readOnly: ro }: DocModelInput): DocModel {
  const d = readDoc(xml);
  if ('error' in d) return { ok: false, error: d.error };
  const readOnly = ro || !isTopicRoot(d);
  const add = (id: AddAction, label: string, disabled = false) => ({ id, label, disabled: readOnly || disabled });
  const rm = { removable: !readOnly };
  const hasProlog = !!prologOf(d);
  const crit = created(d);
  const sections: PanelSection[] = [
    { id: 'authors', title: 'Authors', note: !isTopicRoot(d) ? NOT_A_TOPIC : hasProlog ? undefined : 'This topic has no prolog yet; adding anything here creates one after the title and short description.',
      fields: authors(d).map((a, i) => docField(`prolog.author.${i}`, `author ${i + 1}`, textOf(xml, a), readOnly, rm)), actions: [add('author', 'Add author')] },
    { id: 'dates', title: 'Critical dates',
      fields: [
        ...(crit ? [docField('prolog.created.date', 'created', attrOf(xml, crit, 'date') ?? '', readOnly)] : []),
        ...revised(d).map((r, i) => docField(`prolog.revised.${i}.modified`, `revised ${i + 1}`, attrOf(xml, r, 'modified') ?? '', readOnly, rm)),
      ],
      actions: [add('created', 'Add created date', !!crit), add('revised', 'Add revised date')] },
    { id: 'keywords', title: 'Keywords',
      fields: keywords(d).map((k, i) => docField(`prolog.keyword.${i}`, `keyword ${i + 1}`, textOf(xml, k), readOnly, rm)), actions: [add('keyword', 'Add keyword')] },
    { id: 'product', title: 'Product',
      fields: [
        ...prodnames(d).map((p, i) => docField(`prolog.prodname.${i}`, prodnames(d).length > 1 ? `product ${i + 1}` : 'product', textOf(xml, p), readOnly)),
        ...vrms(d).flatMap((v, i) => VRM_ATTRS.map(a => docField(`prolog.vrm.${i}.${a}`, vrms(d).length > 1 ? `${a} ${i + 1}` : a, attrOf(xml, v, a) ?? '', readOnly))),
      ],
      actions: [add('product', 'Add product')] },
    { id: 'audience', title: 'Audience',
      fields: audiences(d).flatMap((a, i) => AUDIENCE_ATTRS.map(n => docField(`prolog.audience.${i}.${n}`, `${n} ${i + 1}`, attrOf(xml, a, n) ?? '', readOnly, n === 'type' ? rm : {}))),
      actions: [add('audience', 'Add audience')] },
    { id: 'othermeta', title: 'Other metadata',
      fields: othermetas(d).flatMap((o, i) => [
        docField(`prolog.othermeta.${i}.name`, `name ${i + 1}`, attrOf(xml, o, 'name') ?? '', readOnly, rm),
        docField(`prolog.othermeta.${i}.content`, `content ${i + 1}`, attrOf(xml, o, 'content') ?? '', readOnly),
      ]),
      actions: [add('othermeta', 'Add other metadata')] },
  ];
  return { ok: true, model: { sections } };
}

/** Every value the document uses for `attr` on any element, for suggestions. */
const tokensUsed = (d: Doc, attr: string): string[] => {
  const set = new Set<string>();
  for (const e of d.els) for (const a of e.attrs) if (a.name === attr) for (const t of (attrOf(d.xml, e, attr) ?? '').split(/\s+/)) if (t) set.add(t);
  return [...set].sort();
};

export function conditionsPanelModel({ xml, readOnly: ro }: DocModelInput): DocModel {
  const d = readDoc(xml);
  if ('error' in d) return { ok: false, error: d.error };
  const readOnly = ro || !isTopicRoot(d);
  const fields = CONDITIONAL_ATTRS.map(a => {
    const v = attrOf(xml, d.root, a) ?? '';
    const known = v.split(/\s+/).filter(t => KNOWN_TOKENS[t]).map(t => `${t}: ${KNOWN_TOKENS[t]}`);
    return docField(`cond.${a}`, a, v, readOnly, { kind: 'tokens', suggestions: tokensUsed(d, a), note: known.length ? known.join(' ') : undefined });
  });
  return { ok: true, model: { sections: [{ id: 'root', title: `On <${d.root.tag}>`, note: isTopicRoot(d) ? 'Space-separated values. Conditions on the element at the caret are not in this release; they are applied to the whole topic here.' : NOT_A_TOPIC, fields }] } };
}

/** Test seam (MD4): the bytes a key's edit may touch in `xml` — an attribute's value, or an element's content (its whole element when self-closing). */
export function spanOf(xml: string, key: string): [number, number] | null {
  const d = readDoc(xml);
  if ('error' in d) return null;
  const t = resolve(d, key);
  if (!t || t.kind === 'shortdesc-missing') return null;
  if (t.kind === 'text') return t.el.selfClosing ? [t.el.start, t.el.end] : [t.el.contentStart, t.el.contentEnd];
  const a = t.el.attrs.find(x => x.name === t.name);
  // An absent attribute is added just before the start tag closes.
  return a ? [a.valueStart, a.valueEnd] : [t.el.start, t.el.startTagEnd];
}

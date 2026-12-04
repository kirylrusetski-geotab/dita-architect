// @vitest-environment jsdom
//
// Session 4b's fresh-context adversarial review (2026-12-04): each fixed
// finding, pinned. Numbers are the review's.
import React, { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DocumentPanel } from '../components/workbench/panels/DocumentPanel';
import { useDocumentEdit } from '../hooks/useDocumentEdit';
import { topicPanelModel, prologPanelModel, conditionsPanelModel, applyDocumentEdit, applyDocumentAdd } from '../lib/document-fields';
import { scanXml, decodeText } from '../lib/document-splice';
import { createTab, type Tab } from '../types/tab';

const toast = vi.hoisted(() => ({ error: vi.fn() }));
vi.mock('sonner', () => ({ toast }));
beforeEach(() => { toast.error.mockReset(); });
afterEach(() => { cleanup(); });

const field = (r: ReturnType<typeof topicPanelModel>, key: string) => (r.ok ? r.model.sections.flatMap(s => s.fields).find(f => f.key === key) : undefined);

/** The real hook and panel over one tab, with a way to change the XML from outside (as the XML split or a sync would). */
function Harness({ xml, kind = 'topic' as const }: { xml: string; kind?: 'topic' | 'prolog' | 'conditions' }) {
  const [tabs, setTabs] = useState<Tab[]>([createTab(xml)]);
  const doc = useDocumentEdit({ activeTab: tabs[0], setTabs });
  const [shown, setShown] = useState(true);
  return (
    <>
      <output data-testid="xml">{tabs[0].xmlContent}</output>
      <button onClick={() => setTabs(p => [{ ...p[0], xmlContent: p[0].xmlContent.replace('<title>Old</title>', '<title>Changed elsewhere</title>') }])}>outside</button>
      <button onClick={() => setShown(false)}>hide</button>
      {shown && <DocumentPanel kind={kind} xml={tabs[0].xmlContent} readOnlyReason={doc.reason} onEdit={doc.edit} onRemove={doc.remove} onAdd={doc.add} />}
    </>
  );
}
const XML = '<concept id="c1" platform="x"><title>Old</title><conbody/></concept>';

describe('finding 1 — a bad character reference never throws', () => {
  it('a code point past U+10FFFF, a surrogate or a control is "not decodable", not a crash', () => {
    for (const ref of ['&#x110000;', '&#99999999;', '&#xD800;', '&#1;']) expect(decodeText(`a${ref}`)).toBeNull();
    expect(decodeText('&#x10FFFF;')).toBe('\u{10FFFF}');
  });

  it('every panel builds for such a topic; the field holding it is read-only', () => {
    const xml = '<concept id="c" audience="a&#x110000;"><title>x&#x110000;</title><conbody/></concept>';
    for (const build of [topicPanelModel, prologPanelModel, conditionsPanelModel]) expect(() => build({ xml, readOnly: false })).not.toThrow();
    expect(field(topicPanelModel({ xml, readOnly: false }), 'topic.title')).toMatchObject({ readOnly: true });
  });
});

describe('finding 2 — a multi-line value is never flattened', () => {
  it('a hand-wrapped short description is read-only with the reason, and an edit to it is refused', () => {
    const xml = '<concept id="c"><title>T</title><shortdesc>Configure the\n  rule.</shortdesc><conbody/></concept>';
    expect(field(topicPanelModel({ xml, readOnly: false }), 'topic.shortdesc')).toMatchObject({ readOnly: true, note: expect.stringMatching(/several lines/) });
    expect(applyDocumentEdit(xml, 'topic.shortdesc', 'Configure therule.', 'Configure the\n  rule.')).toEqual({ ok: false, error: expect.stringMatching(/several lines/) });
  });
});

describe('finding 3 — after a refused or no-op commit the field shows what the document holds', () => {
  it('a blank id is refused: the field goes back to the id, the document is unchanged, the message is true', () => {
    render(<Harness xml={XML} />);
    const id = screen.getByLabelText('id') as HTMLInputElement;
    fireEvent.focus(id);
    fireEvent.change(id, { target: { value: '' } });
    fireEvent.blur(id);
    expect(id.value).toBe('c1');
    expect(screen.getByTestId('xml').textContent).toBe(XML);
    expect(toast.error).toHaveBeenCalledWith('A topic must have an id.');
  });

  it('a value that normalizes to what is there already ("x " over "x") shows "x" again', () => {
    render(<Harness xml={XML} kind="conditions" />);
    const p = screen.getByLabelText('platform') as HTMLInputElement;
    fireEvent.focus(p);
    fireEvent.change(p, { target: { value: 'x ' } });
    fireEvent.blur(p);
    expect(p.value).toBe('x');
    expect(screen.getByTestId('xml').textContent).toBe(XML);
  });

  it('no refusal message claims the panel was refreshed', () => {
    expect(applyDocumentEdit(XML, 'topic.title', 'New', 'Other')).toEqual({ ok: false, error: expect.not.stringMatching(/has been refreshed/) });
  });
});

describe('finding 4 — the stale check runs from the UI', () => {
  it('the document changes the field while you type: your text stays, and the commit is refused, naming why', () => {
    render(<Harness xml={XML} />);
    const title = screen.getByLabelText('title') as HTMLInputElement;
    fireEvent.focus(title);
    fireEvent.change(title, { target: { value: 'Mine' } });
    fireEvent.click(screen.getByText('outside'));
    expect(title.value).toBe('Mine');
    fireEvent.blur(title);
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/changed there since you started editing/));
    expect(screen.getByTestId('xml').textContent).toContain('<title>Changed elsewhere</title>');
    expect(title.value).toBe('Changed elsewhere');
  });

  it('a change from elsewhere while the field is focused but untouched simply shows', () => {
    render(<Harness xml={XML} />);
    const title = screen.getByLabelText('title') as HTMLInputElement;
    fireEvent.focus(title);
    fireEvent.click(screen.getByText('outside'));
    expect(title.value).toBe('Changed elsewhere');
  });
});

describe('finding 5 — a short description inside <abstract>', () => {
  const xml = '<concept id="c"><title>T</title><abstract><shortdesc>S</shortdesc><p>More.</p></abstract><conbody/></concept>';

  it('is shown and edited in place', () => {
    expect(field(topicPanelModel({ xml, readOnly: false }), 'topic.shortdesc')?.value).toBe('S');
    const r = applyDocumentEdit(xml, 'topic.shortdesc', 'S2', 'S');
    expect(r).toEqual({ ok: true, xml: xml.replace('<shortdesc>S</shortdesc>', '<shortdesc>S2</shortdesc>') });
  });

  it('an <abstract> with no short description: nothing is ever added beside it', () => {
    const bare = '<concept id="c"><title>T</title><abstract><p>More.</p></abstract><conbody/></concept>';
    expect(field(topicPanelModel({ xml: bare, readOnly: false }), 'topic.shortdesc')).toMatchObject({ readOnly: true, note: expect.stringMatching(/abstract/) });
    expect(applyDocumentEdit(bare, 'topic.shortdesc', 'New', '').ok).toBe(false);
  });
});

describe('finding 6 — a root that is not a topic', () => {
  const dita = '<dita><topic id="a"><title>A</title></topic><topic id="b"><title>B</title></topic></dita>';

  it('every panel is read-only and says why; every edit and add is refused', () => {
    for (const build of [topicPanelModel, prologPanelModel, conditionsPanelModel]) {
      const r = build({ xml: dita, readOnly: false });
      expect(r.ok && r.model.sections.flatMap(s => s.fields).every(f => f.readOnly)).toBe(true);
      expect(r.ok && r.model.sections[0].note).toMatch(/root is not a topic/);
    }
    expect(applyDocumentEdit(dita, 'cond.audience', 'x', '')).toEqual({ ok: false, error: expect.stringMatching(/root is not a topic/) });
    expect(applyDocumentAdd(dita, 'author').ok).toBe(false);
  });

  it('a specialization whose class says - topic/topic is a topic', () => {
    const spec = '<learningContent id="l" class="- topic/topic learningBase/learningBase learningContent/learningContent "><title class="- topic/title ">L</title></learningContent>';
    expect(applyDocumentEdit(spec, 'topic.title', 'L2', 'L').ok).toBe(true);
  });
});

describe('finding 7 — typed text is not lost when the field goes away', () => {
  it('hiding the panel (a tab switch, a panel close) commits what was typed', () => {
    render(<Harness xml={XML} />);
    const title = screen.getByLabelText('title');
    fireEvent.focus(title);
    fireEvent.change(title, { target: { value: 'Typed, then the panel closed' } });
    fireEvent.click(screen.getByText('hide'));
    expect(screen.getByTestId('xml').textContent).toBe(XML.replace('>Old<', '>Typed, then the panel closed<'));
  });
});

describe('weaker points fixed', () => {
  it('a comment holding a quote inside a DOCTYPE internal subset does not stop the scanner', () => {
    const xml = '<!DOCTYPE concept [ <!-- don\'t --> <!ENTITY x "y"> ]><concept id="c"><title>T</title></concept>';
    expect(scanXml(xml).ok).toBe(true);
  });

  it('an id must be an XML name; the id field warns that links point to it', () => {
    expect(applyDocumentEdit(XML, 'topic.id', 'a b<', 'c1')).toEqual({ ok: false, error: expect.stringMatching(/starts with a letter/) });
    expect(field(topicPanelModel({ xml: XML, readOnly: false }), 'topic.id')?.note).toMatch(/breaks links/);
  });

  it('a field\'s note is linked to its input', () => {
    render(<DocumentPanel kind="topic" xml={XML} readOnlyReason={null} onEdit={() => 'unchanged'} onRemove={() => {}} onAdd={() => {}} />);
    const id = screen.getByLabelText('id');
    const note = document.getElementById(id.getAttribute('aria-describedby')!.split(' ').pop()!);
    expect(note?.textContent).toMatch(/breaks links/);
  });
});

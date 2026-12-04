// @vitest-environment jsdom
//
// ADR-019 amendment (Session 4b) — how a document panel's edit reaches the tab:
// one update with the spliced XML, `lastUpdatedBy: 'code'` and a sync trigger
// (so the visual editor re-parses at once, as for Ctrl+Enter in the XML split);
// nothing at all when the edit changes nothing; nothing and a message when it is
// refused; nothing in Suggesting mode or while an API review is pending (MD4's
// last clause), where XML → Lexical is suspended or the review's base would move.
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useState } from 'react';
import { useDocumentEdit } from '../hooks/useDocumentEdit';
import { createTab, type Tab } from '../types/tab';
import type { PanelField } from '../lib/metadata-panels';

const toast = vi.hoisted(() => ({ error: vi.fn() }));
vi.mock('sonner', () => ({ toast }));

const XML = '<concept id="c1"><title>Old</title><conbody><p>x</p></conbody></concept>';
const title: PanelField = { key: 'topic.title', label: 'title', kind: 'text', source: 'document', value: 'Old', original: 'Old' };

const setup = (over: Partial<Tab> = {}) => renderHook(() => {
  const [tabs, setTabs] = useState<Tab[]>([{ ...createTab(XML), ...over }]);
  const doc = useDocumentEdit({ activeTab: tabs[0], setTabs });
  return { tabs, doc };
});

describe('useDocumentEdit', () => {
  it('an edit is one tab update: the spliced XML, lastUpdatedBy code, the sync trigger bumped; savedXmlRef untouched', () => {
    const { result } = setup();
    const saved = result.current.tabs[0].savedXmlRef;
    act(() => { result.current.doc.edit(title, 'New & improved'); });
    const t = result.current.tabs[0];
    expect(t.xmlContent).toBe('<concept id="c1"><title>New &amp; improved</title><conbody><p>x</p></conbody></concept>');
    expect(t.lastUpdatedBy).toBe('code');
    expect(t.syncTrigger).toBe(1);
    expect(t.savedXmlRef).toBe(saved);
    expect(saved.current).toBe(XML);
  });

  it('an edit that changes nothing does not touch the tab', () => {
    const { result } = setup();
    const before = result.current.tabs[0];
    act(() => { result.current.doc.edit(title, 'Old'); });
    expect(result.current.tabs[0]).toBe(before);
  });

  it('a refused edit leaves the tab and says why', () => {
    const { result } = setup();
    const before = result.current.tabs[0];
    act(() => { result.current.doc.edit({ ...title, original: 'Something else' }, 'New'); });
    expect(result.current.tabs[0]).toBe(before);
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/changed there since/));
  });

  it.each([
    ['Suggesting mode', { documentMode: 'suggesting' as const }, /Suggesting/],
    ['a pending API review', { pendingReview: { proposedXml: XML, baseXml: XML } }, /review/],
  ])('%s: read-only with the reason, and no edit, add or remove runs', (_l, over, reason) => {
    const { result } = setup(over);
    expect(result.current.doc.readOnly).toBe(true);
    expect(result.current.doc.reason).toMatch(reason);
    const before = result.current.tabs[0];
    act(() => {
      result.current.doc.edit(title, 'New');
      result.current.doc.add('author');
      result.current.doc.remove({ ...title, key: 'prolog.author.0' });
    });
    expect(result.current.tabs[0]).toBe(before);
  });

  it('add and remove go through the same update', () => {
    const { result } = setup();
    act(() => { result.current.doc.add('author'); });
    expect(result.current.tabs[0].xmlContent).toBe('<concept id="c1"><title>Old</title><prolog><author></author></prolog><conbody><p>x</p></conbody></concept>');
    act(() => { result.current.doc.remove({ key: 'prolog.author.0', label: 'author 1', kind: 'text', source: 'document', value: '', original: '' }); });
    expect(result.current.tabs[0].xmlContent).toBe('<concept id="c1"><title>Old</title><prolog></prolog><conbody><p>x</p></conbody></concept>');
    expect(result.current.tabs[0].syncTrigger).toBe(2);
  });
});

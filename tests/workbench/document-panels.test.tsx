// @vitest-environment jsdom
//
// ADR-019 amendment (Session 4b) — the Topic, Prolog and Conditions panels as
// components. MD4's "an unedited open-and-close changes nothing" through the
// real form (every input focused and blurred, over the corpus), the commit rules
// (blur and Enter commit, Escape puts it back, typing alone commits nothing),
// read-only with its reason, add and remove, and MD6 in full: the six panels
// stacked with real content, a local tab's document panels working at once.
import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';
import { readFileSync, globSync } from 'fs';
import { join } from 'path';
import { DocumentPanel, type DocumentPanelKind } from '../../components/workbench/panels/DocumentPanel';
import { PanelColumn } from '../../components/workbench/PanelColumn';
import { HerettoPanel } from '../../components/workbench/panels/HerettoPanel';
import { LinksPanel } from '../../components/workbench/panels/LinksPanel';
import { useDocumentEdit } from '../../hooks/useDocumentEdit';
import { defaultLayout, togglePanel, STACK_PANEL_IDS } from '../../lib/workbench-layout';
import { createTab, type Tab } from '../../types/tab';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const root = join(__dirname, '..', '..');
const CORPUS = (globSync('tests/**/*.dita', { cwd: root }) as string[]).sort().map(p => ({ path: p, xml: readFileSync(join(root, p), 'utf-8') }));
const XML = '<concept id="c1" xml:lang="en-us"><title>Old</title><shortdesc>Short.</shortdesc><prolog><author>A</author></prolog><conbody><p>x</p></conbody></concept>';
const noop = () => {};

afterEach(() => { cleanup(); });

describe('MD4 — an unedited open-and-close changes nothing (corpus, through the real form)', () => {
  for (const kind of ['topic', 'prolog', 'conditions'] as DocumentPanelKind[]) {
    it(`${kind}: every input in every corpus topic focused and blurred, Enter pressed: no edit`, () => {
      const onEdit = vi.fn();
      for (const { xml } of CORPUS) {
        const { unmount } = render(<DocumentPanel kind={kind} xml={xml} readOnlyReason={null} onEdit={onEdit} onRemove={noop} onAdd={noop} />);
        for (const input of screen.queryAllByRole('textbox').concat(screen.queryAllByRole('combobox'))) {
          fireEvent.focus(input);
          fireEvent.keyDown(input, { key: 'Enter' });
          fireEvent.blur(input);
        }
        unmount();
      }
      expect(onEdit).not.toHaveBeenCalled();
      // 57 topics rendered and every input focused: about a second alone, several under the full suite's load.
    }, 60_000);
  }
});

describe('the commit rules', () => {
  const setup = () => {
    const onEdit = vi.fn();
    render(<DocumentPanel kind="topic" xml={XML} readOnlyReason={null} onEdit={onEdit} onRemove={noop} onAdd={noop} />);
    return { onEdit, title: screen.getByLabelText('title') as HTMLInputElement };
  };

  it('typing alone commits nothing; blur commits once, with the field', () => {
    const { onEdit, title } = setup();
    fireEvent.change(title, { target: { value: 'New' } });
    expect(onEdit).not.toHaveBeenCalled();
    fireEvent.blur(title);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ key: 'topic.title', original: 'Old' }), 'New');
  });

  it('Enter commits; Escape puts the shown value back and commits nothing', () => {
    const { onEdit, title } = setup();
    fireEvent.change(title, { target: { value: 'Typed' } });
    fireEvent.keyDown(title, { key: 'Escape' });
    expect(title.value).toBe('Old');
    fireEvent.blur(title);
    expect(onEdit).not.toHaveBeenCalled();
    fireEvent.change(title, { target: { value: 'Entered' } });
    fireEvent.keyDown(title, { key: 'Enter' });
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ key: 'topic.title' }), 'Entered');
  });

  it('a new value from the document replaces what the field shows', () => {
    const { rerender } = render(<DocumentPanel kind="topic" xml={XML} readOnlyReason={null} onEdit={noop} onRemove={noop} onAdd={noop} />);
    rerender(<DocumentPanel kind="topic" xml={XML.replace('>Old<', '>From the XML<')} readOnlyReason={null} onEdit={noop} onRemove={noop} onAdd={noop} />);
    expect((screen.getAllByLabelText('title').pop() as HTMLInputElement).value).toBe('From the XML');
  });
});

describe('read-only, add and remove', () => {
  it('read-only: the reason is shown, every text field is read-only (still focusable), every action disabled', () => {
    render(<DocumentPanel kind="prolog" xml={XML} readOnlyReason="Suggesting mode: these fields are read-only." onEdit={noop} onRemove={noop} onAdd={noop} />);
    expect(screen.getByRole('status')).toHaveTextContent('Suggesting mode');
    expect(screen.getAllByRole('textbox').every(i => (i as HTMLInputElement).readOnly && i.getAttribute('aria-readonly') === 'true' && !(i as HTMLInputElement).disabled)).toBe(true);
    expect(screen.getByRole('button', { name: '+ Add author' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /^Remove/ })).toBeNull();
  });

  it('Add calls onAdd with the action; a repeatable field\'s × calls onRemove with it', () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    render(<DocumentPanel kind="prolog" xml={XML} readOnlyReason={null} onEdit={noop} onRemove={onRemove} onAdd={onAdd} />);
    fireEvent.click(screen.getByRole('button', { name: '+ Add keyword' }));
    expect(onAdd).toHaveBeenCalledWith('keyword');
    fireEvent.click(screen.getByRole('button', { name: 'Remove author 1' }));
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ key: 'prolog.author.0', original: 'A' }));
  });

  it('a topic whose XML cannot be read says so instead of showing fields', () => {
    render(<DocumentPanel kind="topic" xml="<concept><title>T</concept>" readOnlyReason={null} onEdit={noop} onRemove={noop} onAdd={noop} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/can't read the topic until its XML is fixed/);
  });
});

// ── MD6 in full ─────────────────────────────────────────────────────────────

function Column({ initial }: { initial: Tab }) {
  const [tabs, setTabs] = useState([initial]);
  const tab = tabs[0];
  const doc = useDocumentEdit({ activeTab: tab, setTabs });
  let layout = defaultLayout();
  for (const id of STACK_PANEL_IDS) layout = togglePanel(layout, id);
  return (
    <>
      <output data-testid="xml">{tab.xmlContent}</output>
      <PanelColumn open={[...STACK_PANEL_IDS]} panels={layout.panels} width={360} onResizeColumn={noop} onResizePanel={noop} onClose={noop}
        renderContent={id => id === 'heretto'
          ? <HerettoPanel fileName={null} entry={undefined} tenant={null} tenantFailed={false} me="" onEdit={noop} onRemoveAdded={noop} onDiscard={noop} onSave={noop} onReload={noop} onSaveAs={noop} />
          : id === 'links' ? <LinksPanel fileName={null} entry={undefined} onOpen={noop} onRefresh={noop} />
          : id === 'ai' ? null
          : <DocumentPanel kind={id} xml={tab.xmlContent} readOnlyReason={doc.reason} onEdit={doc.edit} onRemove={doc.remove} onAdd={doc.add} />} />
    </>
  );
}

describe('MD6 — the six panels with real content', () => {
  it('a local tab: Topic, Prolog and Conditions work at once; Heretto and Links explain; AI is a placeholder; edits land in the XML', () => {
    render(<Column initial={createTab(XML)} />);
    expect(screen.getAllByRole('region').map(r => r.getAttribute('data-panel'))).toEqual([...STACK_PANEL_IDS]);
    expect(screen.getByText('This tab is not in Heretto yet')).toBeInTheDocument();
    expect(screen.getByText('No links to check yet')).toBeInTheDocument();
    expect(screen.getByText('AI panel')).toBeInTheDocument();
    const topic = screen.getByTestId('topic-panel');
    const title = within(topic).getByLabelText('title');
    fireEvent.change(title, { target: { value: 'New title' } });
    fireEvent.blur(title);
    fireEvent.click(within(screen.getByTestId('prolog-panel')).getByRole('button', { name: '+ Add keyword' }));
    const aud = within(screen.getByTestId('conditions-panel')).getByLabelText('audience');
    fireEvent.change(aud, { target: { value: 'admin' } });
    fireEvent.keyDown(aud, { key: 'Enter' });
    expect(screen.getByTestId('xml').textContent).toBe('<concept id="c1" xml:lang="en-us" audience="admin"><title>New title</title><shortdesc>Short.</shortdesc><prolog><author>A</author><metadata><keywords><keyword></keyword></keywords></metadata></prolog><conbody><p>x</p></conbody></concept>');
    // The new keyword appears as a field, ready to type in.
    expect(within(screen.getByTestId('prolog-panel')).getByLabelText('keyword 1')).toHaveValue('');
  });

  it('Suggesting mode: the document panels are read-only and nothing changes', () => {
    render(<Column initial={{ ...createTab(XML), documentMode: 'suggesting' }} />);
    expect((within(screen.getByTestId('topic-panel')).getByLabelText('title') as HTMLInputElement).readOnly).toBe(true);
    fireEvent.click(within(screen.getByTestId('prolog-panel')).getByRole('button', { name: '+ Add keyword' }));
    expect(screen.getByTestId('xml').textContent).toBe(XML);
  });
});

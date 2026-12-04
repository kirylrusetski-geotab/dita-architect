import { useCallback } from 'react';
import { toast } from 'sonner';
import type { Tab } from '../types/tab';
import { applyDocumentAdd, applyDocumentEdit, applyDocumentRemove, type AddAction, type EditResult } from '../lib/document-fields';
import type { PanelField } from '../lib/metadata-panels';
import type { EditOutcome } from '../components/workbench/panels/PanelForm';

/**
 * ADR-019 amendment (Session 4b) — the one place a document panel's edit
 * becomes a tab update. The splice (lib/document-fields.ts) makes the new XML;
 * this commits it as `lastUpdatedBy: 'code'` with the sync trigger bumped, so the
 * visual editor re-parses it at once and the dirty flag behaves as for any
 * XML-split edit (`savedXmlRef` is never touched). In Suggesting mode XML →
 * Lexical is suspended, and while an API change awaits review its base must not
 * move (ADR-008), so then nothing runs and the panels are read-only.
 */
export function useDocumentEdit({ activeTab, setTabs }: { activeTab: Tab; setTabs: React.Dispatch<React.SetStateAction<Tab[]>> }) {
  const reason = activeTab.documentMode === 'suggesting'
    ? 'Suggesting mode: these fields are read-only, because XML changes wait until the suggestions are resolved. Switch to Editing to change them.'
    : activeTab.pendingReview
      ? 'An API change is waiting for review in the XML split. Accept or reject it first; changing the document now would move the base it was made against.'
      : null;
  const readOnly = reason !== null;
  const tabId = activeTab.id;
  const xml = activeTab.xmlContent;

  const commit = useCallback((result: EditResult): EditOutcome => {
    if (!result.ok) { toast.error(result.error); return 'refused'; }
    if (result.xml === xml) return 'unchanged';
    setTabs(prev => prev.map(t => (t.id === tabId ? { ...t, xmlContent: result.xml, lastUpdatedBy: 'code' as const, syncTrigger: t.syncTrigger + 1 } : t)));
    return 'changed';
  }, [setTabs, tabId, xml]);

  /** `field.original` is the value the field had when editing began: an edit the document has moved under is refused. */
  const edit = useCallback((field: PanelField, value: string): EditOutcome =>
    (readOnly ? 'refused' : commit(applyDocumentEdit(xml, field.key, value, field.original))), [readOnly, commit, xml]);
  const add = useCallback((what: AddAction) => {
    if (!readOnly) commit(applyDocumentAdd(xml, what));
  }, [readOnly, commit, xml]);
  const remove = useCallback((field: PanelField) => {
    if (!readOnly) commit(applyDocumentRemove(xml, field.key, field.original));
  }, [readOnly, commit, xml]);

  return { readOnly, reason, edit, add, remove };
}

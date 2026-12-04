import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { topicPanelModel, prologPanelModel, conditionsPanelModel, type AddAction } from '../../../lib/document-fields';
import type { PanelField } from '../../../lib/metadata-panels';
import { PanelForm } from './PanelForm';

/**
 * ADR-019 amendment (Session 4b) — the Topic, Prolog and Conditions panels.
 * Each draws the model `lib/document-fields.ts` reads from the document; every
 * edit, add and remove goes out through a callback, which splices the document
 * (MD5: this component reads nothing and writes nothing itself). Read-only, with
 * the reason, in Suggesting mode and while an API change awaits review.
 */
export type DocumentPanelKind = 'topic' | 'prolog' | 'conditions';

export interface DocumentPanelProps {
  kind: DocumentPanelKind;
  /** The document as the panels read it. */
  xml: string;
  /** Why the fields are read-only, or null when they can be edited. */
  readOnlyReason: string | null;
  onEdit: (field: PanelField, value: string) => void;
  onRemove: (field: PanelField) => void;
  onAdd: (what: AddAction) => void;
}

const BUILD = { topic: topicPanelModel, prolog: prologPanelModel, conditions: conditionsPanelModel };

export const DocumentPanel = ({ kind, xml, readOnlyReason, onEdit, onRemove, onAdd }: DocumentPanelProps) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const res = useMemo(() => BUILD[kind]({ xml, readOnly: readOnlyReason !== null }), [kind, xml, readOnlyReason]);

  if (!res.ok) {
    return (
      <div role="alert" className="mx-2.5 mt-2 rounded-md px-2.5 py-2 text-[11.5px] leading-snug flex gap-2"
        style={{ backgroundColor: 'rgba(239,68,68,.12)', border: '1px solid rgba(239,68,68,.45)', color: 'var(--app-text-secondary)' }}>
        <AlertTriangle className="w-[15px] h-[15px] shrink-0 mt-px" style={{ color: '#ef4444' }} />
        <div>This panel can't read the topic until its XML is fixed. {res.error}</div>
      </div>
    );
  }
  const model = res.model;
  return (
    <div className="flex flex-col min-h-0 h-full" data-testid={`${kind}-panel`}>
      <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
        {readOnlyReason && (
          <div role="status" className="mx-2.5 mt-2 rounded-md px-2.5 py-2 text-[11.5px] leading-snug flex gap-2"
            style={{ backgroundColor: 'color-mix(in srgb, var(--editor-accent) 12%, transparent)', border: '1px solid color-mix(in srgb, var(--editor-accent) 35%, transparent)', color: 'var(--app-text-secondary)' }}>
            <Info className="w-[15px] h-[15px] shrink-0 mt-px" style={{ color: 'var(--editor-accent)' }} />
            <div>{readOnlyReason}</div>
          </div>
        )}
        <PanelForm
          model={model}
          collapsed={collapsed}
          onToggleSection={id => setCollapsed(c => ({ ...c, [id]: !(c[id] ?? model.sections.find(s => s.id === id)?.collapsedByDefault ?? false) }))}
          onEdit={onEdit}
          onRemove={onRemove}
          onAction={(_section, id) => onAdd(id as AddAction)}
        />
      </div>
    </div>
  );
};

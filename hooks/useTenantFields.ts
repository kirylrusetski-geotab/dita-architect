import { useEffect, useRef, useState } from 'react';
import { fetchTenantFields, type TenantField } from '../lib/heretto-fields';

/**
 * ADR-019 decision 9 — the tenant's metadata fields, read once per host and
 * content root, the first time they are wanted (the Heretto panel opens).
 * Closing the panel neither forgets that it asked nor throws the answer away,
 * so reopening it sends no second request (review finding 5). `fields` is null
 * while unread or when the request failed; `failed` says which.
 */
export function useTenantFields(host: string, rootUuid: string, wanted: boolean, fetcher: typeof fetchTenantFields = fetchTenantFields) {
  const [state, setState] = useState<{ key: string; fields: TenantField[] | null; failed: boolean } | null>(null);
  const asked = useRef<string | null>(null);
  const currentKey = useRef('');
  const key = `${host}\n${rootUuid}`;
  currentKey.current = key;

  useEffect(() => {
    if (!wanted || !host || !rootUuid || asked.current === key) return;
    asked.current = key;
    void fetcher(host, rootUuid).then(fields => {
      // A host or root changed while this was in flight: its answer is for the old one.
      if (currentKey.current === key) setState({ key, fields, failed: fields === null });
    });
  }, [wanted, host, rootUuid, key, fetcher]);

  const current = state?.key === key ? state : null;
  return { fields: current?.fields ?? null, failed: current?.failed ?? false };
}

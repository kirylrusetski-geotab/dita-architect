/**
 * ADR-019 decision 7 — the metadata backup file, written before every Heretto
 * metadata write (Heretto keeps no history of API writes).
 *
 * Node-only: the dev server's `/metadata-backup` route calls this. The native
 * shell's route (`DITASchemeHandler.swift`, `handleMetadataBackup`) writes the
 * same file in the same place and shape; `tests/metadata-backup.test.ts` keeps
 * the two equal. The shape is headless-heretto's (`_write_meta_backup`), so
 * either tool can read the other's backups.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';

export const BACKUP_ROUTE = '/metadata-backup';
export const BACKUP_FOLDER = ['Library', 'Application Support', 'DITA Architect', 'backups'] as const;
const UUID_RE = /^[A-Za-z0-9-]+$/;

/** `20261203T140006_123000Z`: headless-heretto's stamp (UTC, microseconds), so names sort in time order. */
export const backupStamp = (d: Date): string =>
  d.toISOString().replace(/[-:]/g, '').replace(/\.(\d{3})Z$/, '_$1000Z');

/** `status` is the HTTP status both shells answer with: 400 for a request that is wrong, 500 when the disk refused. */
export type BackupResult = { ok: true; path: string } | { ok: false; error: string; status: 400 | 500 };

/** The largest body the route accepts (a file's metadata is a few kilobytes). */
export const BACKUP_MAX_BYTES = 1_000_000;

export function writeMetadataBackup(
  input: unknown,
  opts: { home?: string; now?: Date } = {},
): BackupResult {
  const body = input as { uuid?: unknown; metadata?: unknown } | null;
  const uuid = typeof body?.uuid === 'string' ? body.uuid : '';
  if (!UUID_RE.test(uuid)) return { ok: false, error: 'unexpected UUID format', status: 400 };
  const meta = body?.metadata;
  if (!meta || typeof meta !== 'object' || Array.isArray(meta) || Object.values(meta).some(v => typeof v !== 'string')) {
    return { ok: false, error: 'metadata must be an object of strings', status: 400 };
  }
  const now = opts.now ?? new Date();
  const folder = path.join(opts.home ?? os.homedir(), ...BACKUP_FOLDER, uuid);
  const file = path.join(folder, `metadata-${backupStamp(now)}.json`);
  try {
    fs.mkdirSync(folder, { recursive: true });
    // `wx`: never replace an earlier backup, even one written in the same microsecond.
    fs.writeFileSync(file, JSON.stringify({ uuid, saved_at: now.toISOString().replace(/\.\d{3}Z$/, '+00:00'), metadata: meta }, null, 2), { flag: 'wx' });
  } catch (e) {
    return { ok: false, error: (e as Error).message, status: 500 };
  }
  return { ok: true, path: file };
}

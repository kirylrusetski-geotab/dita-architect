// ADR-019 decision 7 — the metadata backup: the dev server's writer
// (lib/metadata-backup-file.ts) and a wiring check that the native shell's
// route writes the same file in the same place and shape (the Swift shell has
// no unit harness; tests/heretto-search-proxy.test.ts is the pattern).
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, mkdtempSync, rmSync, readdirSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { writeMetadataBackup, backupStamp, BACKUP_FOLDER, BACKUP_ROUTE } from '../lib/metadata-backup-file';

const root = join(__dirname, '..');
const swift = readFileSync(join(root, 'macos', 'Sources', 'DITAArchitect', 'DITASchemeHandler.swift'), 'utf-8');
const vite = readFileSync(join(root, 'vite.config.ts'), 'utf-8');

let home = '';
afterEach(() => { if (home) rmSync(home, { recursive: true, force: true }); home = ''; });
const tmpHome = () => (home = mkdtempSync(join(tmpdir(), 'da-backup-')));

describe('the backup file', () => {
  it('headless-heretto\'s shape and stamp, under Application Support, one folder per file', () => {
    const now = new Date('2026-12-03T14:00:06.123Z');
    expect(backupStamp(now)).toBe('20261203T140006_123000Z');
    const res = writeMetadataBackup({ uuid: 'abc-123', metadata: { status: 'draft', Product: '' } }, { home: tmpHome(), now });
    expect(res).toEqual({ ok: true, path: join(home, 'Library', 'Application Support', 'DITA Architect', 'backups', 'abc-123', 'metadata-20261203T140006_123000Z.json') });
    const saved = JSON.parse(readFileSync((res as { path: string }).path, 'utf-8'));
    expect(saved).toEqual({ uuid: 'abc-123', saved_at: '2026-12-03T14:00:06+00:00', metadata: { status: 'draft', Product: '' } });
  });

  it('an earlier backup is never replaced', () => {
    const now = new Date('2026-12-03T14:00:06.123Z');
    tmpHome();
    expect(writeMetadataBackup({ uuid: 'u', metadata: { a: '1' } }, { home, now }).ok).toBe(true);
    expect(writeMetadataBackup({ uuid: 'u', metadata: { a: '2' } }, { home, now })).toEqual({ ok: false, error: expect.stringMatching(/exist/i), status: 500 });
    const dir = join(home, ...BACKUP_FOLDER, 'u');
    expect(readdirSync(dir).length).toBe(1);
    expect(JSON.parse(readFileSync(join(dir, readdirSync(dir)[0]), 'utf-8')).metadata).toEqual({ a: '1' });
  });

  it.each([
    [{ uuid: '../../etc', metadata: {} }], [{ uuid: 'a/b', metadata: {} }], [{ uuid: '', metadata: {} }], [{ metadata: {} }],
    [{ uuid: 'u', metadata: null }], [{ uuid: 'u', metadata: ['x'] }], [{ uuid: 'u', metadata: { a: 1 } }], [null], ['x'],
  ])('%j is refused and writes nothing', input => {
    tmpHome();
    expect(writeMetadataBackup(input, { home })).toMatchObject({ ok: false, status: 400 });
    expect(existsSync(join(home, 'Library'))).toBe(false);
  });
});

describe('the route exists in both run modes, the same way', () => {
  it('Vite: POST only, loopback only, through the shared writer', () => {
    expect(BACKUP_ROUTE).toBe('/metadata-backup');
    const at = vite.indexOf("server.middlewares.use('/metadata-backup'");
    expect(at).toBeGreaterThan(0);
    const entry = vite.slice(at, at + 3000);
    expect(entry).toMatch(/host\.startsWith\('localhost:'\)/);
    expect(entry).toMatch(/req\.method === 'POST'/);
    expect(entry).toMatch(/writeMetadataBackup\(/);
    // Review findings 8 and 9: the exact path, JSON only, a size cap, and the writer's own status.
    expect(entry).toMatch(/req\.url !== '\/' && req\.url !== ''/);
    expect(entry).toMatch(/application\\\/json/);
    expect(entry).toMatch(/BACKUP_MAX_BYTES/);
    expect(entry).toMatch(/result\.ok \? 200 : result\.status/);
    expect(vite).toMatch(/import \{ writeMetadataBackup, BACKUP_MAX_BYTES \} from '\.\/lib\/metadata-backup-file'/);
  });

  it('Swift: the route, POST only, the same folder, UUID check, file name, no-replace write and JSON keys', () => {
    expect(swift).toMatch(/path == "\/metadata-backup"/);
    const at = swift.indexOf('private func handleMetadataBackup');
    expect(at).toBeGreaterThan(0);
    const fn = swift.slice(at, at + 4000);
    expect(fn).toMatch(/"POST"/);
    expect(fn).toMatch(/"Library\/Application Support\/DITA Architect\/backups"/);
    expect(fn).toMatch(/\^\[A-Za-z0-9-\]\+\$/);
    expect(fn).toMatch(/"metadata-\\\(stamp\)\.json"/);
    expect(fn).toMatch(/withoutOverwriting/);
    for (const key of ['"uuid"', '"saved_at"', '"metadata"', '"ok"', '"path"']) expect(fn).toContain(key);
    // The same stamp and saved_at formats as backupStamp and the writer (review finding 9).
    expect(fn).toContain(`stampFormat.dateFormat = "yyyyMMdd'T'HHmmss"`);
    expect(fn).toContain('String(format: "%06d", micros))Z');
    expect(fn).toContain(`savedFormat.dateFormat = "yyyy-MM-dd'T'HH:mm:ss'+00:00'"`);
    expect(fn).toContain('.withoutEscapingSlashes');
    expect(fn).toMatch(/reply\(400,[\s\S]*reply\(500,/);
  });
});

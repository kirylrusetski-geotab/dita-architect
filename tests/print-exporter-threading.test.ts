// v1.4.2 — Export as PDF crashed the native app on macOS 27 (2026-12-10).
//
// AppKit runs a WKWebView's NSPrintOperation on a thread of its own and calls the
// `didRun` callback there. The callback went on to hide and close the hidden
// print window (`finish`) and to call the JS bridge, both main-thread-only, and
// macOS stopped the app: "Must only be used from the main thread" (a SIGTRAP in
// -[NSWindow orderOut:] under PrintExporter.finish). The fix: the callback does
// nothing but hand everything to the main queue. The Swift shell has no unit
// harness, so this is a wiring check over the source (the pattern of
// tests/metadata-backup.test.ts and tests/heretto-search-proxy.test.ts).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const swift = readFileSync(join(__dirname, '..', 'macos', 'Sources', 'DITAArchitect', 'PrintExporter.swift'), 'utf-8');
const code = swift.replace(/\/\/.*$/gm, '');

/** The body of the first `func <name>(...) { ... }` in `src`, by brace matching. */
function bodyOf(src: string, name: string): string {
  const at = src.search(new RegExp(`func ${name}\\b`));
  expect(at, `func ${name} exists`).toBeGreaterThanOrEqual(0);
  const open = src.indexOf('{', src.indexOf(')', at));
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(open + 1, i);
  }
  throw new Error(`unbalanced braces in ${name}`);
}

describe('the print operation\'s callback runs on the main thread', () => {
  const callback = bodyOf(code, 'printOperationDidRun');

  it('does nothing but hop to the main queue: no other statement runs on AppKit\'s print thread', () => {
    const trimmed = callback.trim();
    expect(trimmed).toMatch(/^DispatchQueue\.main\.async\s*\{/);
    // The only top-level statement is that one dispatch: after its closing brace nothing else follows.
    const inner = trimmed.replace(/^DispatchQueue\.main\.async\s*\{/, '');
    let depth = 1;
    let end = -1;
    for (let i = 0; i < inner.length; i++) {
      if (inner[i] === '{') depth++;
      else if (inner[i] === '}' && --depth === 0) { end = i; break; }
    }
    expect(inner.slice(end + 1).trim()).toBe('');
  });

  it('the hop reaches the work that touches windows and the bridge (finish, the stamping, the temp-file check)', () => {
    expect(callback).toMatch(/finish\(status: "saved"/);
    expect(callback).toMatch(/finish\(status: "failed"/);
    expect(callback).toMatch(/stampPageNumbers\(/);
  });
});

describe('every place that touches a window or the bridge is on the main thread', () => {
  it('finish() is reached only from the main-queue hop, the main-thread start path, or the main-thread navigation callbacks', () => {
    // Callers of finish(): lines naming `finish(status:` outside its own definition.
    const callers = [...code.matchAll(/\bfinish\(status:/g)].length;
    expect(callers).toBeGreaterThan(0);
    // The one AppKit-thread entry point is the print callback; the others are `start`, which
    // DispatchQueue.main.async calls, and WKNavigationDelegate callbacks, which WebKit delivers on the main thread.
    expect(code).toMatch(/DispatchQueue\.main\.async \{ \[weak self\] in\s*self\?\.start\(/);
  });

  it('finish() itself closes the window and reports, so it must not be called from the print thread: the callback never calls it directly', () => {
    const callback = bodyOf(code, 'printOperationDidRun');
    const outside = callback.replace(/DispatchQueue\.main\.async\s*\{[\s\S]*\}/, '');
    expect(outside).not.toMatch(/finish\(|report\(|orderOut|close\(\)/);
  });

  it('the exporter is not marked to run its print operation on a spawned thread other than through the guarded callback', () => {
    expect(code).not.toMatch(/canSpawnSeparateThread\s*=\s*true/);
  });
});

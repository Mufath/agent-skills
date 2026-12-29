import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scannerPath = path.join(__dirname, 'anti-slop-scan.mjs');

function withTempFile(filename, content, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'anti-slop-test-'));
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, content, 'utf8');
  try {
    return fn(filePath);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runScan(args) {
  return spawnSync(process.execPath, [scannerPath, ...args], { encoding: 'utf8' });
}

test('accepts outline:none when paired with nearby :focus-visible styling', () => {
  const css = `.input {\n  border: 1px solid #ccc;\n  outline: none;\n}\n.input:focus-visible {\n  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.25);\n}\n`;
  withTempFile('clean.css', css, (filePath) => {
    const res = runScan([filePath, '--strict']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /Scan PASSED/);
  });
});

test('fails when outline:none has no focus replacement', () => {
  const css = `.btn {\n  color: #111;\n  outline: none;\n}\n`;
  withTempFile('nofocus.css', css, (filePath) => {
    const res = runScan([filePath]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /outline-none-no-focus/);
  });
});

test('flags em-dash, transition:all, and hype badge copy under --strict', () => {
  const tsx = `export const Hero = () => <div className="transition-all">Supercharge your app \u2014 New ✨</div>;\n`;
  withTempFile('slop.tsx', tsx, (filePath) => {
    const res = runScan([filePath, '--strict']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /em-dash/);
    assert.match(res.stdout, /transition-all/);
    assert.match(res.stdout, /hype-badge-copy/);
  });
});

test('flags viewport meta tags that disable pinch-to-zoom under --strict', () => {
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" /></head></html>\n`;
  withTempFile('nozoom.html', html, (filePath) => {
    const res = runScan([filePath, '--strict']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /viewport-no-zoom/);
  });
});

test('allows accessible viewport meta tags with viewport-fit=cover', () => {
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" /></head></html>\n`;
  withTempFile('okzoom.html', html, (filePath) => {
    const res = runScan([filePath, '--strict']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /Scan PASSED/);
  });
});

test('flags global localStorage.clear() and sessionStorage.clear() under --strict', () => {
  const js = `export const reset = () => { localStorage.clear(); sessionStorage.clear(); };\n`;
  withTempFile('storage.js', js, (filePath) => {
    const res = runScan([filePath, '--strict']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /global-storage-clear/);
  });
});

test('allows namespaced removeItem and commented clear()', () => {
  const js = `// Avoid localStorage.clear()\nexport const reset = () => localStorage.removeItem('app_session');\n`;
  withTempFile('storage-ok.js', js, (filePath) => {
    const res = runScan([filePath, '--strict']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /Scan PASSED/);
  });
});

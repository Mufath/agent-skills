#!/usr/bin/env node
/**
 * Zero-dependency static anti-slop UI scanner for living-ui-craft.
 * Scans HTML, CSS, JS, JSX, TS, TSX, Astro, Vue, and Svelte files for common
 * AI-generated UI tells and hygiene issues without requiring an LLM call.
 *
 * Usage:
 *   node anti-slop-scan.mjs <file-or-dir> [--strict] [--ext .css,.tsx,.html]
 */

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_EXTS = new Set(['.html', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.astro', '.vue', '.svelte']);
const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.astro', 'coverage', '.cache']);

const RULES = [
  {
    id: 'em-dash',
    severity: 'warn',
    message: 'Em-dash (U+2014) found in UI source. Replace with ":", "-", commas, or parentheses.',
    test: (line) => line.includes('\u2014'),
  },
  {
    id: 'transition-all',
    severity: 'warn',
    message: 'Avoid "transition: all" / "transition-all"; animate compositor properties (transform, opacity) explicitly.',
    test: (line) => /\btransition\s*:\s*all\b|\btransition-all\b/i.test(line),
  },
  {
    id: 'outline-none-no-focus',
    severity: 'error',
    message: 'outline: none / outline-none detected without visible focus replacement nearby.',
    test: (line, lines, idx) => {
      if (!/(?:outline\s*:\s*(?:none|0)\b|\boutline-none\b)/i.test(line)) return false;
      const windowText = lines.slice(Math.max(0, idx - 2), Math.min(lines.length, idx + 10)).join('\n');
      return !/(?:focus-visible|:focus\b|focus:ring|ring-)/i.test(windowText);
    },
  },
  {
    id: 'purple-neon-gradient',
    severity: 'warn',
    message: 'Potential generic purple/pink/indigo neon gradient slop. Verify it matches PRODUCT.md & DESIGN.md intentionally.',
    test: (line) =>
      /(?:from-(?:purple|violet|fuchsia|indigo)-(?:4|5|6|7)00.*to-(?:pink|cyan|blue|purple)-(?:4|5|6)00|linear-gradient\([^)]*(?:#(?:7c3aed|8b5cf6|a855f7|9333ea|c026d3)|#(?:ec4899|06b6d4))[^)]*(?:#(?:ec4899|06b6d4|3b82f6|6366f1|8b5cf6)))/i.test(line),
  },
  {
    id: 'hype-badge-copy',
    severity: 'warn',
    message: 'Generic AI hype phrasing or decorative version/sparkle badge detected.',
    test: (line) =>
      /\b(?:Supercharge your|Revolutionize your|Unlock the power of|AI-powered magic|New\s*✨|v\d+\.\d+\s*✨|Seamless AI synergy)\b/i.test(line),
  },
  {
    id: 'native-dialog',
    severity: 'warn',
    message: 'Native alert()/confirm()/prompt() found. Prefer inline accessible UI feedback or a custom dialog.',
    test: (line) => /(?:^|[^\w.])(?:window\.)?(?:alert|confirm|prompt)\s*\(/.test(line) && !/\/\//.test(line.split(/(?:alert|confirm|prompt)\s*\(/)[0]),
  },
  {
    id: 'global-storage-clear',
    severity: 'warn',
    message: 'Global localStorage.clear()/sessionStorage.clear() wipes unrelated keys on the same origin. Remove only namespaced keys owned by this app.',
    test: (line) =>
      /\b(?:localStorage|sessionStorage)\.clear\s*\(/.test(line) &&
      !/\/\//.test(line.split(/(?:localStorage|sessionStorage)\.clear\s*\(/)[0]),
  },
  {
    id: 'inter-only-stack',
    severity: 'info',
    message: 'Inter-only font-family declaration detected. Consider pairing an intentional display font with UI sans + mono.',
    test: (line) =>
      /font-family\s*:\s*['"]?Inter['"]?\s*(?:,\s*(?:sans-serif|system-ui))?\s*;/i.test(line),
  },
  {
    id: 'important-spam',
    severity: 'info',
    message: 'Avoid "!important" unless overriding a third-party stylesheet or reduced-motion reset.',
    test: (line) => /!important\b/.test(line) && !/prefers-reduced-motion|animation-duration|transition-duration/i.test(line),
  },
  {
    id: 'viewport-no-zoom',
    severity: 'warn',
    message: 'Viewport meta disables pinch-to-zoom (user-scalable=no or maximum-scale=1). Remove it for WCAG zoom accessibility.',
    test: (line) => /name=["']viewport["']/i.test(line) && /(?:user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0+)?(?=["'\s,;]|$))/i.test(line),
  },
];

function parseArgs(argv) {
  const args = { target: null, strict: false, exts: DEFAULT_EXTS };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--strict') {
      args.strict = true;
    } else if (token === '--ext' && argv[i + 1]) {
      args.exts = new Set(
        argv[++i]
          .split(',')
          .map((e) => (e.startsWith('.') ? e.toLowerCase() : `.${e.toLowerCase()}`))
      );
    } else if (!token.startsWith('--') && !args.target) {
      args.target = path.resolve(token);
    }
  }
  return args;
}

function walkFiles(targetPath, exts, out = []) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    if (exts.has(path.extname(targetPath).toLowerCase())) out.push(targetPath);
    return out;
  }
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walkFiles(path.join(targetPath, entry.name), exts, out);
    } else if (exts.has(path.extname(entry.name).toLowerCase())) {
      out.push(path.join(targetPath, entry.name));
    }
  }
  return out;
}

function scanFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const findings = [];
  let maxBorderDepthHint = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const rule of RULES) {
      if (rule.test(line, lines, i)) {
        findings.push({
          file: filePath,
          line: i + 1,
          severity: rule.severity,
          rule: rule.id,
          message: rule.message,
          snippet: line.trim().slice(0, 120),
        });
      }
    }
    const borderMatches = line.match(/\bborder\b/g);
    if (borderMatches && borderMatches.length > maxBorderDepthHint) {
      maxBorderDepthHint = borderMatches.length;
    }
  }

  return findings;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.target) {
    console.error('Usage: node anti-slop-scan.mjs <file-or-dir> [--strict] [--ext .css,.tsx,.html]');
    process.exit(2);
  }
  if (!fs.existsSync(args.target)) {
    console.error(`Target not found: ${args.target}`);
    process.exit(2);
  }

  const files = walkFiles(args.target, args.exts);
  const allFindings = [];
  for (const file of files) {
    allFindings.push(...scanFile(file));
  }

  const errors = allFindings.filter((f) => f.severity === 'error');
  const warns = allFindings.filter((f) => f.severity === 'warn');
  const infos = allFindings.filter((f) => f.severity === 'info');

  console.log(`=== living-ui-craft anti-slop scan ===`);
  console.log(`Files scanned: ${files.length} | Errors: ${errors.length} | Warnings: ${warns.length} | Info: ${infos.length}`);

  const baseDir = fs.statSync(args.target).isDirectory() ? args.target : path.dirname(args.target);
  for (const f of allFindings) {
    const rel = path.relative(baseDir, f.file) || path.basename(f.file);
    const tag = f.severity === 'error' ? '[FAIL]' : f.severity === 'warn' ? '[WARN]' : '[INFO]';
    console.log(`${tag} ${rel}:${f.line} (${f.rule}) ${f.message}`);
  }

  const failed = errors.length > 0 || (args.strict && warns.length > 0);
  if (failed) {
    console.log(`\nScan FAILED (${errors.length} errors, ${warns.length} warnings).`);
    process.exit(1);
  }
  console.log(`\nScan PASSED (${errors.length} errors, ${warns.length} warnings, ${infos.length} info).`);
}

main();

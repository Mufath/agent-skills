#!/usr/bin/env node
/**
 * Zero-dependency leak and hygiene scanner for extracted agent skills.
 * Detects source-project identifiers (--deny-terms), local absolute paths,
 * secret/token patterns, em-dashes (U+2014), invalid SKILL.md frontmatter,
 * and oversized SKILL.md routers (> 200 lines).
 *
 * Usage:
 *   node check-skill-leaks.mjs <skill-dir> [--deny-terms term1,term2] [--strict]
 */

import fs from 'node:fs';
import path from 'node:path';

const TEXT_EXTS = new Set(['.md', '.txt', '.json', '.mjs', '.js', '.ts', '.tsx', '.css', '.html', '.yml', '.yaml', '.ps1', '.py', '.sql', '.svg']);
const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '__pycache__']);

const SECRET_PATTERNS = [
  { id: 'github-token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/ },
  { id: 'aws-access-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: 'openai-key', re: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { id: 'private-key-header', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const LOCAL_PATH_PATTERNS = [
  { id: 'win-user-path', re: /[A-Za-z]:\\Users\\[^\s"'`<>]+/ },
  { id: 'mac-user-path', re: /\/Users\/[A-Za-z0-9._-]+\/[^\s"'`<>]+/ },
  { id: 'linux-home-path', re: /\/home\/[A-Za-z0-9._-]+\/[^\s"'`<>]+/ },
  { id: 'file-uri', re: /file:\/\/\/[^\s"'`<>)]+/i },
];

function parseArgs(argv) {
  const args = { target: null, denyTerms: [], strict: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--deny-terms' && argv[i + 1]) {
      args.denyTerms = argv[++i]
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    } else if (token === '--strict') {
      args.strict = true;
    } else if (!token.startsWith('--') && !args.target) {
      args.target = path.resolve(token);
    }
  }
  return args;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walkFiles(full, out);
    } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

function checkSkillFrontmatter(skillDir, findings) {
  const skillMd = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillMd)) {
    findings.push({ severity: 'error', rule: 'missing-skill-md', file: skillDir, line: 0, message: 'Missing SKILL.md in skill directory.' });
    return;
  }
  const content = fs.readFileSync(skillMd, 'utf8');
  const lines = content.split(/\r?\n/);
  if (lines.length > 200) {
    findings.push({
      severity: 'error',
      rule: 'skill-md-too-long',
      file: skillMd,
      line: lines.length,
      message: `SKILL.md has ${lines.length} lines (max 200 for progressive disclosure).`,
    });
  }
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    findings.push({ severity: 'error', rule: 'missing-frontmatter', file: skillMd, line: 1, message: 'SKILL.md is missing YAML frontmatter.' });
    return;
  }
  const folderName = path.basename(skillDir);
  const nameMatch = fmMatch[1].match(/^name:\s*(.+)$/m);
  const descOk = /^description:\s*\S+/m.test(fmMatch[1]);
  const parsedName = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '';
  if (parsedName !== folderName) {
    findings.push({
      severity: 'error',
      rule: 'name-mismatch',
      file: skillMd,
      line: 1,
      message: `Frontmatter name "${parsedName}" does not match folder "${folderName}".`,
    });
  }
  if (!descOk) {
    findings.push({ severity: 'error', rule: 'missing-description', file: skillMd, line: 1, message: 'Frontmatter is missing description.' });
  }
}

function scanContent(filePath, denyRegexes, findings, skillDir) {
  const text = fs.readFileSync(filePath, 'utf8');
  const lines = text.split(/\r?\n/);
  const isMarkdown = filePath.toLowerCase().endsWith('.md');
  const rel = path.relative(skillDir, filePath) || path.basename(filePath);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    if (isMarkdown && line.includes('\u2014')) {
      findings.push({ severity: 'warn', rule: 'em-dash', file: rel, line: lineNum, message: 'Em-dash (U+2014) found in markdown.' });
    }

    for (const pat of SECRET_PATTERNS) {
      if (pat.re.test(line)) {
        findings.push({ severity: 'error', rule: `secret-${pat.id}`, file: rel, line: lineNum, message: `Possible hardcoded secret (${pat.id}) detected.` });
      }
    }

    for (const pat of LOCAL_PATH_PATTERNS) {
      if (pat.re.test(line)) {
        findings.push({ severity: 'error', rule: `local-path-${pat.id}`, file: rel, line: lineNum, message: `Local machine path or file:/// URI (${pat.id}) detected.` });
      }
    }

    for (const deny of denyRegexes) {
      if (deny.re.test(line)) {
        findings.push({ severity: 'error', rule: 'project-term-leak', file: rel, line: lineNum, message: `Forbidden project term leaked: "${deny.term}".` });
      }
    }
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.target || !fs.existsSync(args.target)) {
    console.error('Usage: node check-skill-leaks.mjs <skill-dir> [--deny-terms term1,term2] [--strict]');
    process.exit(2);
  }
  const stat = fs.statSync(args.target);
  if (!stat.isDirectory()) {
    console.error('Target must be a skill directory.');
    process.exit(2);
  }

  const findings = [];
  checkSkillFrontmatter(args.target, findings);

  const denyRegexes = args.denyTerms.map((term) => ({
    term,
    re: new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i'),
  }));

  const files = walkFiles(args.target);
  for (const file of files) {
    // Skip checking this scanner's own pattern definitions/tests for literal regex triggers.
    const base = path.basename(file);
    if (base === 'check-skill-leaks.mjs' || base === 'check-skill-leaks.test.mjs') continue;
    scanContent(file, denyRegexes, findings, args.target);
  }

  const errors = findings.filter((f) => f.severity === 'error');
  const warns = findings.filter((f) => f.severity === 'warn');

  console.log(`=== skill-distiller leak scan: ${path.basename(args.target)} ===`);
  console.log(`Files scanned: ${files.length} | Errors: ${errors.length} | Warnings: ${warns.length}`);
  for (const f of findings) {
    const tag = f.severity === 'error' ? '[FAIL]' : '[WARN]';
    console.log(`${tag} ${f.file}:${f.line} (${f.rule}) ${f.message}`);
  }

  if (errors.length > 0 || (args.strict && warns.length > 0)) {
    console.log(`\nLeak scan FAILED (${errors.length} errors, ${warns.length} warnings).`);
    process.exit(1);
  }
  console.log(`\nLeak scan PASSED (0 errors, ${warns.length} warnings).`);
}

main();

#!/usr/bin/env node
/**
 * Zero-dependency lexical trigger-routing benchmark for Mufath/agent-skills.
 * Evaluates SKILL.md frontmatter (name + description) against every
 * shouldTrigger and shouldNotTrigger prompt in evals/golden-prompts.json.
 *
 * Note: This is a fast, deterministic CI smoke benchmark for frontmatter
 * disambiguation (no LLM API call required). Use --emit-prompt to export
 * prompts for optional live LLM evaluation.
 *
 * Usage:
 *   node scripts/eval-triggers.mjs [--strict] [--emit-prompt]
 */

import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const skillsDir = path.join(rootDir, 'skills');
const evalPath = path.join(rootDir, 'evals', 'golden-prompts.json');

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'into', 'is', 'it',
  'of', 'on', 'or', 'that', 'the', 'this', 'to', 'use', 'when', 'whenever', 'with', 'without',
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'ini', 'itu', 'dengan', 'atau', 'buat', 'bikin',
  'pada', 'tidak', 'bukan', 'saat', 'agar', 'supaya', 'dalam', 'bisa', 'sudah', 'akan', 'juga',
  'build', 'create', 'design', 'make', 'write', 'set', 'up', 'run', 'add', 'using', 'used',
  'based', 'style', 'real', 'app', 'apps', 'file', 'files', 'work', 'workflow', 'workflows',
  'system', 'systems', 'pattern', 'patterns', 'universal', 'across', 'any', 'your', 'our',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[`'"()[\]{},.;:!?/\\|<>+=*~]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function expandTokens(tokens) {
  const out = new Set();
  for (const tok of tokens) {
    out.add(tok);
    if (tok.includes('-')) {
      for (const part of tok.split('-')) {
        if (part.length >= 2 && !STOP_WORDS.has(part)) out.add(part);
      }
    }
    if (tok.length > 4 && tok.endsWith('s') && !tok.endsWith('ss')) {
      out.add(tok.slice(0, -1));
    }
  }
  return Array.from(out);
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { name: '', description: '' };
  const lines = match[1].split(/\r?\n/);
  let name = '';
  let description = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^name:\s*/.test(line)) {
      name = line.replace(/^name:\s*/, '').trim().replace(/^["']|["']$/g, '');
    } else if (/^description:\s*/.test(line)) {
      const rest = line.replace(/^description:\s*/, '').trim();
      if (/^[>|][+-]?$/.test(rest)) {
        const cont = [];
        while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === '')) {
          cont.push(lines[++i].trim());
        }
        description = cont.filter(Boolean).join(' ');
      } else {
        description = rest.replace(/^["']|["']$/g, '');
      }
    }
  }
  return { name, description };
}

function loadSkills() {
  const dirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const docs = dirs.map((name) => {
    const md = fs.readFileSync(path.join(skillsDir, name, 'SKILL.md'), 'utf8');
    const fm = parseFrontmatter(md);
    const bodyExcerpt = md.slice(0, 1200);
    const nameTokens = expandTokens(tokenize(name.replace(/-/g, ' ')));
    const descTokens = expandTokens(tokenize(fm.description));
    const tf = new Map();
    for (const t of descTokens) tf.set(t, (tf.get(t) || 0) + 1);
    for (const t of nameTokens) tf.set(t, (tf.get(t) || 0) + 2.5);
    return {
      name,
      description: fm.description,
      tf,
      docLen: Math.max(1, descTokens.length + nameTokens.length),
      rawLower: `${name} ${fm.description} ${bodyExcerpt}`.toLowerCase(),
    };
  });

  // Compute IDF across all skill frontmatters so rare domain words dominate.
  const df = new Map();
  for (const doc of docs) {
    for (const tok of doc.tf.keys()) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
  }
  const N = docs.length;
  const idf = new Map();
  for (const [tok, count] of df.entries()) {
    idf.set(tok, Math.log((N + 1) / (count + 0.5)) + 0.25);
  }
  return { docs, idf };
}

function scorePrompt(prompt, docs, idf) {
  const queryTokens = expandTokens(tokenize(prompt));
  const avgLen = docs.reduce((s, d) => s + d.docLen, 0) / Math.max(1, docs.length);
  const k1 = 1.2;
  const b = 0.55;

  const scores = docs.map((doc) => {
    let score = 0;
    for (const q of queryTokens) {
      const freq = doc.tf.get(q) || 0;
      if (freq > 0) {
        const w = idf.get(q) || 0.25;
        const denom = freq + k1 * (1 - b + b * (doc.docLen / avgLen));
        score += w * ((freq * (k1 + 1)) / denom);
      } else if (prompt.toLowerCase().includes(doc.name)) {
        score += 3;
      }
    }
    return { skill: doc.name, score: Number(score.toFixed(3)) };
  });

  scores.sort((a, b) => b.score - a.score || a.skill.localeCompare(b.skill));
  return scores;
}

function main() {
  const strict = process.argv.includes('--strict');
  const emitPrompt = process.argv.includes('--emit-prompt');
  const { docs, idf } = loadSkills();
  const data = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
  const evals = Array.isArray(data.evals) ? data.evals : [];

  if (emitPrompt) {
    console.log(JSON.stringify({ skills: docs.map((d) => ({ name: d.name, description: d.description })), evals }, null, 2));
    return;
  }

  let top1Pass = 0;
  let negPass = 0;
  const failures = [];

  console.log(`=== agent-skills deterministic trigger benchmark (${docs.length} skills, ${evals.length} evals) ===`);

  for (const item of evals) {
    const posRank = scorePrompt(item.shouldTrigger, docs, idf);
    const posWinner = posRank[0];
    const posTargetIdx = posRank.findIndex((r) => r.skill === item.skill);
    if (posWinner.skill === item.skill && posWinner.score > 0) {
      top1Pass++;
    } else {
      failures.push(
        `[POS] ${item.skill}: ranked #${posTargetIdx + 1} (top1="${posWinner.skill}" ${posWinner.score} vs target ${posRank[posTargetIdx]?.score ?? 0})`
      );
    }

    const negRank = scorePrompt(item.shouldNotTrigger, docs, idf);
    const negWinner = negRank[0];
    if (negWinner.skill !== item.skill) {
      negPass++;
    } else {
      failures.push(
        `[NEG] ${item.skill}: falsely won shouldNotTrigger prompt ("${item.shouldNotTrigger}") with score ${negWinner.score}`
      );
    }
  }

  const total = evals.length;
  console.log(`Positive Top-1 Accuracy: ${top1Pass}/${total} (${((top1Pass / Math.max(1, total)) * 100).toFixed(1)}%)`);
  console.log(`Negative Non-Trigger Pass: ${negPass}/${total} (${((negPass / Math.max(1, total)) * 100).toFixed(1)}%)`);

  for (const f of failures) {
    console.log(`[MISS] ${f}`);
  }

  if (failures.length > 0 && strict) {
    console.log(`\nTrigger benchmark FAILED (${failures.length} miss(es)).`);
    process.exit(1);
  }
  console.log(failures.length === 0 ? '\nTrigger benchmark PASSED (100% lexical disambiguation).' : `\nTrigger benchmark completed with ${failures.length} miss(es) (non-strict).`);
}

main();

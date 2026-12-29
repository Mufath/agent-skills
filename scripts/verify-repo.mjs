#!/usr/bin/env node
/**
 * Zero-dependency repository integrity check for Mufath/agent-skills.
 * Verifies every skill's SKILL.md frontmatter, README presence, relative link
 * hygiene, zero em-dashes in root READMEs, and absence of stale preview embeds.
 */

import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const skillsDir = path.join(rootDir, 'skills');
const errors = [];

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const block = match[1];
  const nameMatch = block.match(/^name:\s*(.+)$/m);
  const descPresent = /^description:\s*\S+/m.test(block);
  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '',
    hasDescription: descPresent,
  };
}

function checkReadme(filePath, { requireNoEmDash = false } = {}) {
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing README: ${path.relative(rootDir, filePath)}`);
    return;
  }
  const text = fs.readFileSync(filePath, 'utf8');
  const rel = path.relative(rootDir, filePath);

  if (requireNoEmDash && text.includes('\u2014')) {
    errors.push(`${rel} contains an em-dash (U+2014).`);
  }
  if (/file:\/\/\//i.test(text)) {
    errors.push(`${rel} contains a local file:/// link.`);
  }
  if (/docs\/previews\/[^)\s"']+\.png/i.test(text)) {
    errors.push(`${rel} still references a legacy docs/previews/*.png image.`);
  }
}

function checkAllSkillMarkdownNoEmDash(skillPath, skillName) {
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith('.md')) {
        const text = fs.readFileSync(full, 'utf8');
        if (text.includes('\u2014')) {
          errors.push(`${path.relative(rootDir, full)} contains an em-dash (U+2014).`);
        }
      }
    }
  }
  walk(skillPath);
}

function checkGoldenEvals(skillDirs) {
  const evalPath = path.join(rootDir, 'evals', 'golden-prompts.json');
  if (!fs.existsSync(evalPath)) {
    errors.push('Missing evals/golden-prompts.json.');
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in evals/golden-prompts.json: ${err.message}`);
    return;
  }
  const list = Array.isArray(parsed.evals) ? parsed.evals : [];
  const seen = new Set();
  for (const item of list) {
    if (!item?.skill || typeof item.skill !== 'string') {
      errors.push('evals/golden-prompts.json entry is missing string "skill".');
      continue;
    }
    if (seen.has(item.skill)) {
      errors.push(`Duplicate eval entry for skill "${item.skill}".`);
    }
    seen.add(item.skill);
    if (!skillDirs.includes(item.skill)) {
      errors.push(`Eval references unknown skill "${item.skill}".`);
    }
    if (!item.shouldTrigger || !item.shouldNotTrigger) {
      errors.push(`Eval for "${item.skill}" must include shouldTrigger and shouldNotTrigger.`);
    }
    if (!Array.isArray(item.passCriteria) || item.passCriteria.length < 2) {
      errors.push(`Eval for "${item.skill}" must include at least 2 passCriteria items.`);
    }
  }
  for (const dirName of skillDirs) {
    if (!seen.has(dirName)) {
      errors.push(`Skill "${dirName}" is missing a golden prompt eval in evals/golden-prompts.json.`);
    }
  }
}

checkReadme(path.join(rootDir, 'README.md'), { requireNoEmDash: true });
checkReadme(path.join(rootDir, 'README.id.md'), { requireNoEmDash: true });

const skillDirs = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

if (skillDirs.length === 0) {
  errors.push('No skill directories found under skills/.');
}

for (const dirName of skillDirs) {
  const skillPath = path.join(skillsDir, dirName);
  const skillMdPath = path.join(skillPath, 'SKILL.md');

  if (!fs.existsSync(skillMdPath)) {
    errors.push(`skills/${dirName} is missing SKILL.md.`);
    continue;
  }

  const content = fs.readFileSync(skillMdPath, 'utf8');
  const fm = parseFrontmatter(content);
  if (!fm) {
    errors.push(`skills/${dirName}/SKILL.md is missing valid YAML frontmatter.`);
  } else {
    if (fm.name !== dirName) {
      errors.push(`skills/${dirName}/SKILL.md frontmatter name "${fm.name}" does not match folder "${dirName}".`);
    }
    if (!fm.hasDescription) {
      errors.push(`skills/${dirName}/SKILL.md frontmatter is missing a description.`);
    }
  }

  const lineCount = content.split(/\r?\n/).length;
  if (lineCount > 200) {
    errors.push(`skills/${dirName}/SKILL.md has ${lineCount} lines (keep <= 200 for progressive disclosure).`);
  }

  checkReadme(path.join(skillPath, 'README.md'), { requireNoEmDash: false });
  checkAllSkillMarkdownNoEmDash(skillPath, dirName);
}

checkGoldenEvals(skillDirs);

console.log(`=== agent-skills integrity check ===`);
console.log(`Skills verified: ${skillDirs.length}`);

if (errors.length > 0) {
  for (const err of errors) {
    console.log(`[FAIL] ${err}`);
  }
  console.log(`\nCheck FAILED (${errors.length} error(s)).`);
  process.exit(1);
}

console.log(`Check PASSED (0 errors).`);

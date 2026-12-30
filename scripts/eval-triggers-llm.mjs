#!/usr/bin/env node
/**
 * Optional live-LLM trigger-routing evaluator for Mufath/agent-skills.
 * Zero external dependencies (uses Node 22 built-in fetch).
 *
 * Supports:
 *   - gemini    (GEMINI_API_KEY, default model: gemini-3.5-flash-lite)
 *   - openai    (OPENAI_API_KEY, default model: gpt-4o-mini)
 *   - anthropic (ANTHROPIC_API_KEY, default model: claude-haiku-4-5-20251001)
 *
 * Usage:
 *   node scripts/eval-triggers-llm.mjs --dry-run
 *   EVAL_PROVIDER=gemini GEMINI_API_KEY=... node scripts/eval-triggers-llm.mjs
 *   node scripts/eval-triggers-llm.mjs --provider openai --model gpt-4o-mini --min-accuracy 90
 */

import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const skillsDir = path.join(rootDir, 'skills');
const evalPath = path.join(rootDir, 'evals', 'golden-prompts.json');

const DEFAULT_MODELS = {
  gemini: 'gemini-3.5-flash-lite',
  openai: 'gpt-4o-mini',
  anthropic: 'claude-haiku-4-5-20251001',
};

function parseArgs(argv) {
  const args = {
    provider: (process.env.EVAL_PROVIDER || '').toLowerCase(),
    model: process.env.EVAL_MODEL || '',
    dryRun: false,
    minAccuracy: 90,
    maxFalseTrigger: 5,
    timeoutMs: 25000,
    delayMs: null,
    maxRetries: 4,
  };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--dry-run') args.dryRun = true;
    else if (t === '--provider' && argv[i + 1]) args.provider = argv[++i].toLowerCase();
    else if (t === '--model' && argv[i + 1]) args.model = argv[++i];
    else if (t === '--min-accuracy' && argv[i + 1]) args.minAccuracy = Number(argv[++i]);
    else if (t === '--max-false-trigger' && argv[i + 1]) args.maxFalseTrigger = Number(argv[++i]);
    else if (t === '--delay-ms' && argv[i + 1]) args.delayMs = Math.max(0, Number(argv[++i]));
    else if (t === '--max-retries' && argv[i + 1]) args.maxRetries = Math.max(0, Number(argv[++i]));
  }
  if (!args.provider) {
    if (process.env.GEMINI_API_KEY) args.provider = 'gemini';
    else if (process.env.OPENAI_API_KEY) args.provider = 'openai';
    else if (process.env.ANTHROPIC_API_KEY) args.provider = 'anthropic';
  }
  if (!args.model && args.provider) args.model = DEFAULT_MODELS[args.provider] || '';
  if (args.delayMs === null) args.delayMs = args.provider === 'gemini' ? 4200 : 250;
  return args;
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

function loadCatalogAndEvals() {
  const skillNames = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  const skills = skillNames.map((dir) => {
    const md = fs.readFileSync(path.join(skillsDir, dir, 'SKILL.md'), 'utf8');
    return parseFrontmatter(md);
  });
  const evals = JSON.parse(fs.readFileSync(evalPath, 'utf8')).evals || [];
  return { skills, evals };
}

function buildSystemPrompt(skills) {
  const lines = skills.map((s) => `- ${s.name}: ${s.description}`).join('\n');
  return [
    'You are an AI agent skill router. Given a user request, pick the SINGLE best matching skill name from the catalog below, or "none" if no skill applies.',
    'Respond strictly with valid JSON matching: {"skill":"<skill-name-or-none>","reason":"short 1-line reason"}',
    '',
    'Available skills:',
    lines,
  ].join('\n');
}

function extractJsonObject(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`No JSON object in model response: ${cleaned.slice(0, 140)}`);
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

function parseRetryAfterMs(headers, bodyText, status, attempt) {
  const header = headers?.get?.('retry-after');
  if (header) {
    const secs = Number(header);
    if (Number.isFinite(secs) && secs >= 0) return Math.min(60000, Math.round(secs * 1000));
    const dateMs = Date.parse(header) - Date.now();
    if (Number.isFinite(dateMs) && dateMs > 0) return Math.min(60000, dateMs);
  }
  const match = String(bodyText || '').match(/"retryDelay"\s*:\s*"([\d.]+)s"/);
  if (match) {
    const secs = Number(match[1]);
    if (Number.isFinite(secs) && secs > 0) return Math.min(60000, Math.ceil(secs * 1000) + 500);
  }
  const base = status === 429 ? 15000 : 2000;
  const backoff = Math.min(60000, base * 2 ** attempt);
  return Math.round(backoff + Math.random() * 1000);
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callModel(provider, model, systemPrompt, userPrompt, timeoutMs) {
  if (provider === 'gemini') {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('Missing GEMINI_API_KEY.');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0, responseMimeType: 'application/json' },
        }),
      },
      timeoutMs
    );
    if (!res.ok) {
      const text = await res.text();
      const err = new Error(`Gemini API HTTP ${res.status}: ${text.slice(0, 320)}`);
      err.status = res.status;
      err.headers = res.headers;
      err.bodyText = text;
      throw err;
    }
    const json = await res.json();
    return json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  if (provider === 'openai') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('Missing OPENAI_API_KEY.');
    const res = await fetchWithTimeout(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      },
      timeoutMs
    );
    if (!res.ok) {
      const text = await res.text();
      const err = new Error(`OpenAI API HTTP ${res.status}: ${text.slice(0, 320)}`);
      err.status = res.status;
      err.headers = res.headers;
      err.bodyText = text;
      throw err;
    }
    const json = await res.json();
    return json?.choices?.[0]?.message?.content || '';
  }

  if (provider === 'anthropic') {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('Missing ANTHROPIC_API_KEY.');
    const res = await fetchWithTimeout(
      'https://api.anthropic.com/v1/messages',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 120,
          temperature: 0,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      },
      timeoutMs
    );
    if (!res.ok) {
      const text = await res.text();
      const err = new Error(`Anthropic API HTTP ${res.status}: ${text.slice(0, 320)}`);
      err.status = res.status;
      err.headers = res.headers;
      err.bodyText = text;
      throw err;
    }
    const json = await res.json();
    return json?.content?.[0]?.text || '';
  }

  throw new Error(`Unsupported provider "${provider}". Expected gemini, openai, or anthropic.`);
}

async function callModelWithRetry(args, systemPrompt, userPrompt, label) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await callModel(args.provider, args.model, systemPrompt, userPrompt, args.timeoutMs);
    } catch (err) {
      const transient = RETRYABLE_STATUSES.has(err.status) || err.name === 'AbortError' || err instanceof TypeError;
      if (!transient || attempt >= args.maxRetries) throw err;
      const waitMs = parseRetryAfterMs(err.headers, err.bodyText, err.status, attempt);
      console.log(`[RETRY] ${label}: ${err.status ? `HTTP ${err.status}` : err.name}, waiting ${(waitMs / 1000).toFixed(1)}s (${attempt + 1}/${args.maxRetries})`);
      await sleep(waitMs);
    }
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { skills, evals } = loadCatalogAndEvals();
  const allowed = new Set([...skills.map((s) => s.name), 'none']);
  const systemPrompt = buildSystemPrompt(skills);
  const totalPrompts = evals.length * 2;

  if (args.dryRun) {
    const approxTokens = Math.ceil((systemPrompt.length * totalPrompts) / 4);
    console.log('=== Live LLM Trigger Eval (DRY RUN) ===');
    console.log(`Skills loaded: ${skills.length} | Prompts queued: ${totalPrompts} (${evals.length} pos + ${evals.length} neg)`);
    console.log(`Provider: ${args.provider || '<unset>'} | Model: ${args.model || '<unset>'}`);
    console.log(`Approx input tokens (all requests combined): ~${approxTokens}`);
    console.log(`Thresholds: minAccuracy=${args.minAccuracy}% | maxFalseTrigger=${args.maxFalseTrigger}%`);
    return;
  }

  if (!args.provider || !DEFAULT_MODELS[args.provider]) {
    console.error('Set EVAL_PROVIDER (gemini|openai|anthropic) and matching API key, or pass --dry-run.');
    process.exit(2);
  }

  console.log(`=== Live LLM Trigger Eval (${args.provider} / ${args.model}, delay=${args.delayMs}ms, retries=${args.maxRetries}) ===`);
  let posPass = 0;
  let negFalseTriggers = 0;
  let invalidResponses = 0;
  let requestIndex = 0;
  const misses = [];

  for (const item of evals) {
    // Positive trigger check
    if (requestIndex > 0 && args.delayMs > 0) await sleep(args.delayMs);
    requestIndex++;
    try {
      const rawPos = await callModelWithRetry(args, systemPrompt, item.shouldTrigger, `POS:${item.skill}`);
      const parsedPos = extractJsonObject(rawPos);
      const picked = String(parsedPos.skill || '').trim();
      if (!allowed.has(picked)) {
        invalidResponses++;
        misses.push(`[POS-INVALID] expected="${item.skill}" got="${picked}"`);
      } else if (picked === item.skill) {
        posPass++;
      } else {
        misses.push(`[POS] expected="${item.skill}" got="${picked}" (${parsedPos.reason || ''})`);
      }
    } catch (err) {
      invalidResponses++;
      misses.push(`[POS-ERR] ${item.skill}: ${err.message}`);
    }

    // Negative disambiguation check
    if (requestIndex > 0 && args.delayMs > 0) await sleep(args.delayMs);
    requestIndex++;
    try {
      const rawNeg = await callModelWithRetry(args, systemPrompt, item.shouldNotTrigger, `NEG:${item.skill}`);
      const parsedNeg = extractJsonObject(rawNeg);
      const picked = String(parsedNeg.skill || '').trim();
      if (!allowed.has(picked)) {
        invalidResponses++;
        misses.push(`[NEG-INVALID] skill="${item.skill}" got="${picked}"`);
      } else if (picked === item.skill) {
        negFalseTriggers++;
        misses.push(`[NEG] "${item.skill}" falsely triggered on "${item.shouldNotTrigger}"`);
      }
    } catch (err) {
      invalidResponses++;
      misses.push(`[NEG-ERR] ${item.skill}: ${err.message}`);
    }
  }

  const total = Math.max(1, evals.length);
  const accuracyPct = (posPass / total) * 100;
  const falseTriggerPct = (negFalseTriggers / total) * 100;

  console.log(`Positive Top-1 Accuracy: ${posPass}/${evals.length} (${accuracyPct.toFixed(1)}%)`);
  console.log(`False Triggers: ${negFalseTriggers}/${evals.length} (${falseTriggerPct.toFixed(1)}%)`);
  console.log(`Invalid / Error responses: ${invalidResponses}`);
  for (const m of misses) console.log(`[MISS] ${m}`);

  const failed = accuracyPct < args.minAccuracy || falseTriggerPct > args.maxFalseTrigger || invalidResponses > 0;
  if (failed) {
    console.log('\nLive LLM eval FAILED thresholds.');
    process.exit(1);
  }
  console.log('\nLive LLM eval PASSED thresholds.');
}

main();

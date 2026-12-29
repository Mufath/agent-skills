/**
 * Zero-dependency guard helpers for LLM application & bot integrations.
 * Covers safe JSON extraction, strict structured-output validation,
 * ambiguity-aware entity matching, and transient retry backoff math.
 */

export function extractJsonObject(rawText) {
  if (typeof rawText !== 'string') {
    return { ok: false, error: 'Model output must be a string.' };
  }

  let cleaned = rawText.trim();
  const fenced = cleaned.match(/^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```$/i);
  if (fenced) {
    cleaned = fenced[1].trim();
  }

  try {
    const value = JSON.parse(cleaned);
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, error: 'Expected a JSON object.' };
    }
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: `Invalid JSON: ${err.message}` };
  }
}

export function validateStructuredOutput(payload, schema) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'Payload must be an object.' };
  }

  const allowedIntents = new Set(schema.intents ?? []);
  const rawIntent = typeof payload.intent === 'string' ? payload.intent.trim() : '';
  const intent = allowedIntents.has(rawIntent) ? rawIntent : (schema.fallbackIntent ?? 'UNKNOWN');

  const rawConfidence = typeof payload.confidence === 'number' && Number.isFinite(payload.confidence)
    ? payload.confidence
    : 0;
  const confidence = Math.min(1, Math.max(0, rawConfidence));

  const entitiesInput =
    payload.entities && typeof payload.entities === 'object' && !Array.isArray(payload.entities)
      ? payload.entities
      : {};

  const entities = {};
  const fieldDefs = schema.entities ?? {};

  for (const [key, rule] of Object.entries(fieldDefs)) {
    const val = entitiesInput[key];
    if (val === undefined || val === null || val === '') {
      if (rule.required) {
        return { ok: false, error: `Missing required entity "${key}".` };
      }
      continue;
    }

    if (rule.type === 'string') {
      if (typeof val !== 'string') {
        return { ok: false, error: `Entity "${key}" must be a string.` };
      }
      const trimmed = val.trim();
      const maxLen = rule.maxLength ?? 200;
      if (trimmed.length === 0) {
        if (rule.required) return { ok: false, error: `Entity "${key}" must not be empty.` };
        continue;
      }
      if (trimmed.length > maxLen) {
        return { ok: false, error: `Entity "${key}" exceeds max length ${maxLen}.` };
      }
      entities[key] = trimmed;
    } else if (rule.type === 'number') {
      if (typeof val !== 'number' || !Number.isFinite(val)) {
        return { ok: false, error: `Entity "${key}" must be a finite number.` };
      }
      if (rule.min !== undefined && val < rule.min) {
        return { ok: false, error: `Entity "${key}" is below minimum ${rule.min}.` };
      }
      if (rule.max !== undefined && val > rule.max) {
        return { ok: false, error: `Entity "${key}" exceeds maximum ${rule.max}.` };
      }
      entities[key] = val;
    }
  }

  const maxReplyLength = schema.maxReplyLength ?? 400;
  let replyText;
  if (typeof payload.replyText === 'string') {
    const trimmed = payload.replyText.trim();
    if (trimmed.length > 0) {
      replyText = trimmed.slice(0, maxReplyLength);
    }
  }

  return {
    ok: true,
    value: {
      intent,
      confidence,
      entities,
      ...(replyText !== undefined ? { replyText } : {}),
    },
  };
}

function normalizeText(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized) {
  if (!normalized) return [];
  return [...new Set(normalized.split(' ').filter((tok) => tok.length >= 2))];
}

function scorePair(normQuery, queryTokens, normTarget) {
  if (!normQuery || !normTarget) return 0;
  if (normQuery === normTarget) return 1.0;

  const targetTokens = tokenize(normTarget);
  if (queryTokens.length > 0 && targetTokens.length > 0) {
    const targetSet = new Set(targetTokens);
    const overlap = queryTokens.filter((tok) => targetSet.has(tok)).length;
    if (overlap > 0) {
      const queryCoverage = overlap / queryTokens.length;
      const targetCoverage = overlap / targetTokens.length;
      return Math.min(0.95, 0.55 * queryCoverage + 0.4 * targetCoverage);
    }
  }

  const shorter = Math.min(normQuery.length, normTarget.length);
  if (shorter >= 4 && (normTarget.includes(normQuery) || normQuery.includes(normTarget))) {
    const longer = Math.max(normQuery.length, normTarget.length);
    return Math.min(0.65, 0.45 + 0.2 * (shorter / longer));
  }

  return 0;
}

export function matchEntityByName(
  query,
  candidates,
  { minScore = 0.55, ambiguityMargin = 0.15 } = {}
) {
  const normQuery = normalizeText(query);
  if (!normQuery || !Array.isArray(candidates) || candidates.length === 0) {
    return { status: 'not_found', candidates: [] };
  }

  const queryTokens = tokenize(normQuery);
  const scored = candidates
    .map((item) => {
      const labels = [item.name, ...(Array.isArray(item.aliases) ? item.aliases : [])];
      let bestScore = 0;
      for (const label of labels) {
        const s = scorePair(normQuery, queryTokens, normalizeText(label));
        if (s > bestScore) bestScore = s;
      }
      return { item, score: Number(bestScore.toFixed(4)) };
    })
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { status: 'not_found', candidates: [] };
  }

  const top = scored[0];
  const second = scored[1];
  if (second && top.score - second.score < ambiguityMargin) {
    return {
      status: 'ambiguous',
      candidates: scored.slice(0, 3),
    };
  }

  return {
    status: 'matched',
    match: top.item,
    score: top.score,
    candidates: scored.slice(0, 3),
  };
}

export function isRetryableLlmError(err) {
  if (!err || typeof err !== 'object') return false;
  const status = err.status ?? err.statusCode ?? err.response?.status;
  if (status === 429 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const code = err.code ?? '';
  if (['ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN', 'ENETUNREACH'].includes(code)) {
    return true;
  }
  if (err.name === 'AbortError' || err.name === 'TimeoutError') {
    return true;
  }
  return false;
}

export function computeBackoffMs(
  attempt,
  { baseMs = 500, maxMs = 10_000, jitterRatio = 0.2, retryAfterMs, randomFn = Math.random } = {}
) {
  if (typeof retryAfterMs === 'number' && Number.isFinite(retryAfterMs) && retryAfterMs >= 0) {
    return Math.min(maxMs, Math.round(retryAfterMs));
  }
  const safeAttempt = Math.max(1, Math.floor(attempt));
  const exp = Math.min(maxMs, baseMs * 2 ** (safeAttempt - 1));
  const spread = exp * Math.max(0, Math.min(1, jitterRatio));
  const offset = (randomFn() * 2 - 1) * spread;
  return Math.max(0, Math.min(maxMs, Math.round(exp + offset)));
}

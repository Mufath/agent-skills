import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractJsonObject,
  validateStructuredOutput,
  matchEntityByName,
  isRetryableLlmError,
  computeBackoffMs,
} from './llm-guards.mjs';

test('extractJsonObject parses plain and markdown-fenced JSON objects safely', () => {
  const plain = extractJsonObject('{"intent":"LOG_HABIT","confidence":0.9}');
  assert.equal(plain.ok, true);
  assert.equal(plain.value.intent, 'LOG_HABIT');

  const fenced = extractJsonObject('  ```json\n  {"intent":"ADD_TASK"}\n  ```  ');
  assert.equal(fenced.ok, true);
  assert.equal(fenced.value.intent, 'ADD_TASK');

  assert.equal(extractJsonObject('[1,2,3]').ok, false);
  assert.equal(extractJsonObject('sorry I cannot do that').ok, false);
});

test('validateStructuredOutput enforces intent allowlist, bounds, and confidence clamp', () => {
  const schema = {
    intents: ['LOG_ACTIVITY', 'ADD_TASK', 'UNKNOWN'],
    entities: {
      name: { type: 'string', required: true, maxLength: 60 },
      value: { type: 'number', min: 0.1, max: 1000 },
    },
    maxReplyLength: 50,
  };

  const valid = validateStructuredOutput(
    {
      intent: 'LOG_ACTIVITY',
      confidence: 1.5,
      entities: { name: '  Morning Run  ', value: 5, extraIgnored: true },
      replyText: 'Great job! '.repeat(10),
    },
    schema
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.value.intent, 'LOG_ACTIVITY');
  assert.equal(valid.value.confidence, 1);
  assert.equal(valid.value.entities.name, 'Morning Run');
  assert.equal(valid.value.entities.value, 5);
  assert.equal('extraIgnored' in valid.value.entities, false);
  assert.equal(valid.value.replyText.length, 50);

  const hallucinatedIntent = validateStructuredOutput(
    { intent: 'DELETE_ALL_DATA', confidence: 0.99, entities: { name: 'run' } },
    schema
  );
  assert.equal(hallucinatedIntent.ok, true);
  assert.equal(hallucinatedIntent.value.intent, 'UNKNOWN');

  const outOfBounds = validateStructuredOutput(
    { intent: 'LOG_ACTIVITY', confidence: 0.8, entities: { name: 'water', value: 9999 } },
    schema
  );
  assert.equal(outOfBounds.ok, false);

  const missingRequired = validateStructuredOutput(
    { intent: 'LOG_ACTIVITY', confidence: 0.8, entities: {} },
    schema
  );
  assert.equal(missingRequired.ok, false);
});

test('matchEntityByName avoids naive short substring false positives and flags ambiguity', () => {
  const candidates = [
    { id: '1', name: 'Parkir Motor', aliases: ['parking'] },
    { id: '2', name: 'Minum Air', aliases: ['hidrasi', 'water'] },
    { id: '3', name: 'Lari Pagi', aliases: ['jogging'] },
    { id: '4', name: 'Lari Sore', aliases: ['evening run'] },
  ];

  // "air" must match "Minum Air" via whole token, NOT "Parkir Motor" via substring
  const air = matchEntityByName('air', candidates);
  assert.equal(air.status, 'matched');
  assert.equal(air.match.id, '2');

  // Alias exact match
  const alias = matchEntityByName('hidrasi', candidates);
  assert.equal(alias.status, 'matched');
  assert.equal(alias.match.id, '2');

  // Short unrelated query must not falsely match
  const shortNoise = matchEntityByName('a', candidates);
  assert.equal(shortNoise.status, 'not_found');

  // Ambiguous query returns ambiguous with top options
  const ambig = matchEntityByName('lari', candidates);
  assert.equal(ambig.status, 'ambiguous');
  assert.equal(ambig.candidates.length, 2);
});

test('isRetryableLlmError and computeBackoffMs handle transient vs permanent errors', () => {
  assert.equal(isRetryableLlmError({ status: 429 }), true);
  assert.equal(isRetryableLlmError({ status: 503 }), true);
  assert.equal(isRetryableLlmError({ code: 'ETIMEDOUT' }), true);
  assert.equal(isRetryableLlmError({ name: 'TimeoutError' }), true);
  assert.equal(isRetryableLlmError({ status: 400 }), false);
  assert.equal(isRetryableLlmError({ status: 401 }), false);

  assert.equal(
    computeBackoffMs(1, { baseMs: 500, jitterRatio: 0.2, randomFn: () => 0.5 }),
    500
  );
  assert.equal(
    computeBackoffMs(3, { baseMs: 500, maxMs: 10_000, jitterRatio: 0.2, randomFn: () => 1 }),
    2400
  );
  assert.equal(
    computeBackoffMs(2, { baseMs: 500, maxMs: 5000, retryAfterMs: 3200 }),
    3200
  );
  assert.equal(
    computeBackoffMs(5, { baseMs: 1000, maxMs: 5000, retryAfterMs: 99_000 }),
    5000
  );
});

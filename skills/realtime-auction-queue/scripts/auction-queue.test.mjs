import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOARD_STATUSES,
  ENTRY_STATUSES,
  QUEUE_EVENTS,
  SORT_ORDERS,
  buildPriorityQueue,
  detectLeaderChange,
  evaluateAntiSniping,
  maskIdentifier,
  rankEntries,
  sanitizeCsvCell,
  validateEntrySubmission,
} from './auction-queue.mjs';

test('validateEntrySubmission rejects non-active, expired, invalid, and regressing entries', () => {
  const nowMs = Date.parse('2026-06-01T12:00:00Z');
  const activeBoard = {
    status: BOARD_STATUSES.ACTIVE,
    sortOrder: SORT_ORDERS.DESC,
    deadline: '2026-06-01T13:00:00Z',
    minValue: 100,
    maxValue: 10000,
    minIncrement: 50,
  };

  assert.equal(validateEntrySubmission({ board: { ...activeBoard, status: BOARD_STATUSES.LOCKED }, value: 200, nowMs }).code, 'BOARD_NOT_ACTIVE');
  assert.equal(validateEntrySubmission({ board: activeBoard, value: 200, nowMs: Date.parse('2026-06-01T13:00:00Z') }).code, 'BOARD_EXPIRED');
  assert.equal(validateEntrySubmission({ board: activeBoard, value: 'abc', nowMs }).code, 'INVALID_VALUE');
  assert.equal(validateEntrySubmission({ board: activeBoard, value: 50, nowMs }).code, 'BELOW_MIN_VALUE');
  assert.equal(validateEntrySubmission({ board: activeBoard, value: 20000, nowMs }).code, 'ABOVE_MAX_VALUE');
  assert.equal(validateEntrySubmission({ board: activeBoard, value: 500, existingEntry: { value: 500 }, nowMs }).code, 'MUST_INCREASE');
  assert.equal(validateEntrySubmission({ board: activeBoard, value: 525, existingEntry: { value: 500 }, nowMs }).code, 'INCREMENT_TOO_SMALL');
  assert.deepEqual(validateEntrySubmission({ board: activeBoard, value: 550, existingEntry: { value: 500 }, nowMs }), { ok: true, value: 550 });

  const ascBoard = {
    status: BOARD_STATUSES.ACTIVE,
    sortOrder: SORT_ORDERS.ASC,
    minValue: 1,
    minIncrement: 5,
  };
  assert.equal(validateEntrySubmission({ board: ascBoard, value: 50, existingEntry: { value: 40 }, nowMs }).code, 'MUST_DECREASE');
  assert.equal(validateEntrySubmission({ board: ascBoard, value: 38, existingEntry: { value: 40 }, nowMs }).code, 'DECREMENT_TOO_SMALL');
  assert.deepEqual(validateEntrySubmission({ board: ascBoard, value: 35, existingEntry: { value: 40 }, nowMs }), { ok: true, value: 35 });
});

test('evaluateAntiSniping extends within window and respects maxExtensions and hardCloseAt caps', () => {
  const baseBoard = {
    status: BOARD_STATUSES.ACTIVE,
    deadline: '2026-06-01T12:01:00Z',
    extensionCount: 0,
    config: {
      enableAntiSniping: true,
      antiSnipingThresholdSec: 60,
      antiSnipingExtensionSec: 120,
      antiSnipingMode: 'from_now',
      maxExtensions: 2,
    },
  };

  // Outside window (90s remaining)
  const outside = evaluateAntiSniping({ board: baseBoard, nowMs: Date.parse('2026-06-01T11:59:30Z') });
  assert.equal(outside.triggered, false);
  assert.equal(outside.reason, 'OUTSIDE_WINDOW');

  // Inside window (30s remaining, from_now -> now + 120s)
  const inside = evaluateAntiSniping({ board: baseBoard, nowMs: Date.parse('2026-06-01T12:00:30Z') });
  assert.equal(inside.triggered, true);
  assert.equal(inside.newDeadline, '2026-06-01T12:02:30.000Z');
  assert.equal(inside.extensionCount, 1);

  // from_deadline mode -> deadline + 120s
  const fromDeadline = evaluateAntiSniping({
    board: { ...baseBoard, config: { ...baseBoard.config, antiSnipingMode: 'from_deadline' } },
    nowMs: Date.parse('2026-06-01T12:00:30Z'),
  });
  assert.equal(fromDeadline.triggered, true);
  assert.equal(fromDeadline.newDeadline, '2026-06-01T12:03:00.000Z');

  // Capped by maxExtensions
  const maxHit = evaluateAntiSniping({
    board: { ...baseBoard, extensionCount: 2 },
    nowMs: Date.parse('2026-06-01T12:00:30Z'),
  });
  assert.equal(maxHit.triggered, false);
  assert.equal(maxHit.capped, true);
  assert.equal(maxHit.reason, 'MAX_EXTENSIONS_REACHED');

  // Clamped by hardCloseAt
  const hardClamped = evaluateAntiSniping({
    board: {
      ...baseBoard,
      config: { ...baseBoard.config, hardCloseAt: '2026-06-01T12:01:45Z' },
    },
    nowMs: Date.parse('2026-06-01T12:00:30Z'),
  });
  assert.equal(hardClamped.triggered, true);
  assert.equal(hardClamped.capped, true);
  assert.equal(hardClamped.newDeadline, '2026-06-01T12:01:45.000Z');
  assert.equal(hardClamped.addedSeconds, 45);
});

test('rankEntries sorts deterministically with first-mover tie-breaking and status filtering', () => {
  const entries = [
    { id: 'c', name: 'Charlie', value: 500, status: ENTRY_STATUSES.VERIFIED, acceptedAt: '2026-06-01T10:02:00Z' },
    { id: 'b', name: 'Bella', value: 500, status: ENTRY_STATUSES.VERIFIED, acceptedAt: '2026-06-01T10:01:00Z' },
    { id: 'p', name: 'Pending', value: 999, status: ENTRY_STATUSES.PENDING, acceptedAt: '2026-06-01T10:00:00Z' },
    { id: 'a', name: 'Alex', value: 700, status: ENTRY_STATUSES.VERIFIED, acceptedAt: '2026-06-01T10:03:00Z' },
  ];

  const desc = rankEntries(entries, { sortOrder: SORT_ORDERS.DESC, includeStatuses: [ENTRY_STATUSES.VERIFIED] });
  assert.deepEqual(desc.map((e) => [e.rank, e.id]), [[1, 'a'], [2, 'b'], [3, 'c']]);

  const asc = rankEntries(entries, { sortOrder: SORT_ORDERS.ASC, includeStatuses: [ENTRY_STATUSES.VERIFIED] });
  assert.deepEqual(asc.map((e) => [e.rank, e.id]), [[1, 'b'], [2, 'c'], [3, 'a']]);
});

test('detectLeaderChange reports only real #1 transitions', () => {
  const prev = [{ id: 'a', name: 'Alex', value: 500, rank: 1 }];
  const sameLeader = [{ id: 'a', name: 'Alex', value: 600, rank: 1 }];
  const newLeader = [{ id: 'b', name: 'Bella', value: 700, rank: 1 }];

  assert.equal(detectLeaderChange(prev, sameLeader), null);
  assert.deepEqual(detectLeaderChange(prev, newLeader), {
    previousLeaderId: 'a',
    previousLeaderName: 'Alex',
    newLeaderId: 'b',
    newLeaderName: 'Bella',
    value: 700,
  });
});

test('maskIdentifier, sanitizeCsvCell, and buildPriorityQueue protect privacy and spreadsheets', () => {
  assert.equal(maskIdentifier('alice@example.com'), 'al***@example.com');
  assert.equal(maskIdentifier('123456789012'), '123******012');
  assert.equal(maskIdentifier('abc'), 'a**');

  assert.equal(sanitizeCsvCell('=SUM(A1:A5)'), `"'=SUM(A1:A5)"`);
  assert.equal(sanitizeCsvCell('+cmd'), `"'+cmd"`);
  assert.equal(sanitizeCsvCell('Team "Alpha"'), `"Team ""Alpha"""`);

  const ranked = [
    { id: '1', name: 'Alpha', identifier: 'alice@example.com', value: 900, status: ENTRY_STATUSES.VERIFIED, customMeta: { note: 'vip', delayOffsetMs: 5 } },
    { id: '2', name: 'Beta', identifier: '123456789012', value: 800, status: ENTRY_STATUSES.VERIFIED, customMeta: { note: 'std' } },
  ];

  const publicQueue = buildPriorityQueue(ranked, {
    limit: 1,
    includePrivate: false,
    nowMs: Date.parse('2026-06-01T12:00:00Z'),
    deadline: '2026-06-01T12:01:30Z',
  });
  assert.equal(publicQueue.count, 1);
  assert.equal(publicQueue.deadlineSecondsRemaining, 90);
  assert.equal(publicQueue.queue[0].identifier, 'al***@example.com');
  assert.equal(publicQueue.queue[0].delayOffsetMs, 5);
  assert.equal('meta' in publicQueue.queue[0], false);

  const privateQueue = buildPriorityQueue(ranked, { includePrivate: true });
  assert.equal(privateQueue.queue[0].identifier, 'alice@example.com');
  assert.deepEqual(privateQueue.queue[0].meta, { note: 'vip', delayOffsetMs: 5 });
  assert.equal(privateQueue.queue[1].delayOffsetMs, 10);

  assert.equal(QUEUE_EVENTS.LEADER_CHANGED, 'LEADER_CHANGED');
});

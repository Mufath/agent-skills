/**
 * Zero-dependency universal helpers for live leaderboards, timed auctions,
 * and priority execution queues.
 */

export const SORT_ORDERS = Object.freeze({
  DESC: 'DESC', // Highest value wins (auctions, votes, points)
  ASC: 'ASC',   // Lowest value wins (latency, elapsed time, speedruns)
});

export const BOARD_STATUSES = Object.freeze({
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  LOCKED: 'LOCKED',
  ARCHIVED: 'ARCHIVED',
});

export const ENTRY_STATUSES = Object.freeze({
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  DISQUALIFIED: 'DISQUALIFIED',
});

export const QUEUE_EVENTS = Object.freeze({
  CONNECTED: 'CONNECTED',
  INITIAL_SNAPSHOT: 'INITIAL_SNAPSHOT',
  RANK_UPDATED: 'RANK_UPDATED',
  LEADER_CHANGED: 'LEADER_CHANGED',
  DEADLINE_EXTENDED: 'DEADLINE_EXTENDED',
  BOARD_UPDATED: 'BOARD_UPDATED',
  PING: 'PING',
});

function toTimestampMs(value) {
  if (value === null || value === undefined || value === '') return Number.POSITIVE_INFINITY;
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

/**
 * Validate a candidate entry submission against board rules and current state.
 */
export function validateEntrySubmission({
  board,
  value,
  existingEntry = null,
  nowMs = Date.now(),
} = {}) {
  if (!board || typeof board !== 'object') {
    return { ok: false, code: 'BOARD_NOT_FOUND', error: 'Board configuration is required.' };
  }

  if (board.status !== BOARD_STATUSES.ACTIVE) {
    return {
      ok: false,
      code: 'BOARD_NOT_ACTIVE',
      error: `Board is ${board.status} and no longer accepts submissions.`,
    };
  }

  if (board.deadline) {
    const deadlineMs = toTimestampMs(board.deadline);
    if (Number.isFinite(deadlineMs) && nowMs >= deadlineMs) {
      return {
        ok: false,
        code: 'BOARD_EXPIRED',
        error: 'Submission window has closed.',
      };
    }
  }

  const numericValue = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(numericValue)) {
    return { ok: false, code: 'INVALID_VALUE', error: 'Value must be a finite number.' };
  }

  const minValue = board.minValue ?? 0;
  if (numericValue < minValue) {
    return {
      ok: false,
      code: 'BELOW_MIN_VALUE',
      error: `Value must be at least ${minValue}.`,
    };
  }

  if (board.maxValue !== undefined && board.maxValue !== null && numericValue > board.maxValue) {
    return {
      ok: false,
      code: 'ABOVE_MAX_VALUE',
      error: `Value must not exceed ${board.maxValue}.`,
    };
  }

  const sortOrder = board.sortOrder === SORT_ORDERS.ASC ? SORT_ORDERS.ASC : SORT_ORDERS.DESC;
  const strictImprovement = board.strictImprovement ?? true;
  const minIncrement = Math.max(0, Number(board.minIncrement ?? 0));

  if (existingEntry && Number.isFinite(Number(existingEntry.value))) {
    const prevValue = Number(existingEntry.value);
    if (sortOrder === SORT_ORDERS.DESC) {
      const requiredMin = minIncrement > 0 ? prevValue + minIncrement : prevValue;
      if (strictImprovement && numericValue <= prevValue) {
        return {
          ok: false,
          code: 'MUST_INCREASE',
          error: `New value must be greater than current value (${prevValue}).`,
        };
      }
      if (minIncrement > 0 && numericValue < requiredMin) {
        return {
          ok: false,
          code: 'INCREMENT_TOO_SMALL',
          error: `New value must be at least ${requiredMin} (min increment: ${minIncrement}).`,
        };
      }
    } else {
      const requiredMax = minIncrement > 0 ? prevValue - minIncrement : prevValue;
      if (strictImprovement && numericValue >= prevValue) {
        return {
          ok: false,
          code: 'MUST_DECREASE',
          error: `New value must be lower than current value (${prevValue}).`,
        };
      }
      if (minIncrement > 0 && numericValue > requiredMax) {
        return {
          ok: false,
          code: 'DECREMENT_TOO_SMALL',
          error: `New value must be at most ${requiredMax} (min step: ${minIncrement}).`,
        };
      }
    }
  }

  return { ok: true, value: numericValue };
}

/**
 * Pure soft-close anti-sniping evaluator with optional maxExtensions and hardCloseAt caps.
 */
export function evaluateAntiSniping({ board, nowMs = Date.now() } = {}) {
  if (!board || board.status !== BOARD_STATUSES.ACTIVE || !board.deadline) {
    return { triggered: false, reason: 'INACTIVE_OR_NO_DEADLINE' };
  }

  const config = board.config ?? {};
  if (config.enableAntiSniping === false) {
    return { triggered: false, reason: 'DISABLED' };
  }

  const thresholdSec = Math.max(1, Number(config.antiSnipingThresholdSec ?? 60));
  const extensionSec = Math.max(1, Number(config.antiSnipingExtensionSec ?? 120));
  const mode = config.antiSnipingMode === 'from_deadline' ? 'from_deadline' : 'from_now';
  const maxExtensions =
    config.maxExtensions === null || config.maxExtensions === undefined
      ? null
      : Math.max(0, Number(config.maxExtensions));
  const currentExtensions = Math.max(0, Number(board.extensionCount ?? 0));

  const deadlineMs = toTimestampMs(board.deadline);
  if (!Number.isFinite(deadlineMs)) {
    return { triggered: false, reason: 'INVALID_DEADLINE' };
  }

  const remainingMs = deadlineMs - nowMs;
  const remainingSec = Math.floor(remainingMs / 1000);

  if (remainingMs <= 0) {
    return { triggered: false, reason: 'EXPIRED', remainingSecondsBeforeBid: remainingSec };
  }

  if (remainingMs > thresholdSec * 1000) {
    return { triggered: false, reason: 'OUTSIDE_WINDOW', remainingSecondsBeforeBid: remainingSec };
  }

  if (maxExtensions !== null && currentExtensions >= maxExtensions) {
    return {
      triggered: false,
      capped: true,
      reason: 'MAX_EXTENSIONS_REACHED',
      extensionCount: currentExtensions,
      remainingSecondsBeforeBid: remainingSec,
    };
  }

  const baseMs = mode === 'from_deadline' ? deadlineMs : nowMs;
  let candidateMs = baseMs + extensionSec * 1000;
  let capped = false;

  if (config.hardCloseAt) {
    const hardCloseMs = toTimestampMs(config.hardCloseAt);
    if (Number.isFinite(hardCloseMs) && candidateMs > hardCloseMs) {
      candidateMs = hardCloseMs;
      capped = true;
    }
  }

  if (candidateMs <= deadlineMs) {
    return {
      triggered: false,
      capped,
      reason: 'HARD_CLOSE_REACHED',
      extensionCount: currentExtensions,
      remainingSecondsBeforeBid: remainingSec,
    };
  }

  const addedSeconds = Math.round((candidateMs - deadlineMs) / 1000);

  return {
    triggered: true,
    capped,
    mode,
    oldDeadline: new Date(deadlineMs).toISOString(),
    newDeadline: new Date(candidateMs).toISOString(),
    addedSeconds,
    extensionCount: currentExtensions + 1,
    remainingSecondsBeforeBid: remainingSec,
  };
}

/**
 * Deterministic ranking with first-mover tie-breaking (earliest acceptedAt, then id).
 */
export function rankEntries(
  entries,
  { sortOrder = SORT_ORDERS.DESC, includeStatuses = null } = {}
) {
  const allowed = Array.isArray(includeStatuses) && includeStatuses.length > 0
    ? new Set(includeStatuses)
    : null;

  const filtered = (Array.isArray(entries) ? entries : []).filter((entry) => {
    if (!entry) return false;
    if (allowed && !allowed.has(entry.status)) return false;
    return Number.isFinite(Number(entry.value));
  });

  const sorted = [...filtered].sort((a, b) => {
    const diff = sortOrder === SORT_ORDERS.ASC
      ? Number(a.value) - Number(b.value)
      : Number(b.value) - Number(a.value);
    if (diff !== 0) return diff;

    const timeA = toTimestampMs(a.acceptedAt ?? a.updatedAt ?? a.createdAt);
    const timeB = toTimestampMs(b.acceptedAt ?? b.updatedAt ?? b.createdAt);
    if (timeA !== timeB) return timeA - timeB;

    return String(a.id ?? '').localeCompare(String(b.id ?? ''));
  });

  return sorted.map((entry, idx) => ({
    ...entry,
    value: Number(entry.value),
    rank: idx + 1,
  }));
}

/**
 * Detect whether rank #1 changed between two ranked snapshots.
 */
export function detectLeaderChange(prevRanked, nextRanked) {
  const prevTop = Array.isArray(prevRanked) ? prevRanked[0] : null;
  const nextTop = Array.isArray(nextRanked) ? nextRanked[0] : null;

  if (!nextTop) return null;
  if (!prevTop) {
    return {
      previousLeaderId: null,
      previousLeaderName: null,
      newLeaderId: nextTop.id,
      newLeaderName: nextTop.name,
      value: nextTop.value,
    };
  }

  if (prevTop.id === nextTop.id) return null;

  return {
    previousLeaderId: prevTop.id,
    previousLeaderName: prevTop.name,
    newLeaderId: nextTop.id,
    newLeaderName: nextTop.name,
    value: nextTop.value,
  };
}

/**
 * Server-side identifier masking for emails, phone/member IDs, and short tokens.
 */
export function maskIdentifier(identifier) {
  if (identifier === null || identifier === undefined) return '';
  const str = String(identifier).trim();
  if (!str) return '';

  if (str.includes('@')) {
    const atIndex = str.indexOf('@');
    const local = str.slice(0, atIndex);
    const domain = str.slice(atIndex + 1);
    const prefix = local.slice(0, Math.min(2, local.length));
    return `${prefix}${'*'.repeat(Math.max(2, local.length - prefix.length))}@${domain}`;
  }

  if (str.length <= 4) {
    return `${str[0]}${'*'.repeat(Math.max(2, str.length - 1))}`;
  }

  const prefixLen = Math.min(3, Math.floor(str.length / 3));
  const suffixLen = Math.min(3, Math.floor(str.length / 3));
  const maskLen = Math.max(3, str.length - prefixLen - suffixLen);
  return `${str.slice(0, prefixLen)}${'*'.repeat(maskLen)}${str.slice(str.length - suffixLen)}`;
}

/**
 * RFC 4180 CSV cell escaping with spreadsheet formula-injection neutralization.
 */
export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Build a bounded, privacy-safe machine-readable priority queue payload.
 */
export function buildPriorityQueue(
  rankedEntries,
  {
    limit = null,
    maxLimit = 500,
    includePrivate = false,
    defaultStepMs = 10,
    nowMs = Date.now(),
    deadline = null,
  } = {}
) {
  const safeMax = Math.max(1, Number(maxLimit) || 500);
  const effectiveLimit =
    limit === null || limit === undefined
      ? safeMax
      : Math.min(safeMax, Math.max(1, Math.floor(Number(limit) || safeMax)));

  const sliced = (Array.isArray(rankedEntries) ? rankedEntries : []).slice(0, effectiveLimit);
  const queue = sliced.map((entry, idx) => {
    const item = {
      priorityIndex: idx + 1,
      alias: entry.name,
      identifier: includePrivate ? String(entry.identifier ?? '') : maskIdentifier(entry.identifier),
      value: Number(entry.value),
      status: entry.status,
      delayOffsetMs: Number.isFinite(Number(entry.customMeta?.delayOffsetMs))
        ? Number(entry.customMeta.delayOffsetMs)
        : idx * defaultStepMs,
    };
    if (includePrivate && entry.customMeta !== undefined) {
      item.meta = entry.customMeta;
    }
    return item;
  });

  const deadlineMs = deadline ? toTimestampMs(deadline) : Number.NaN;
  const deadlineSecondsRemaining = Number.isFinite(deadlineMs)
    ? Math.max(0, Math.floor((deadlineMs - nowMs) / 1000))
    : null;

  return {
    count: queue.length,
    deadlineSecondsRemaining,
    queue,
  };
}

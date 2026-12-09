export type TargetSizeUnit = 'KB' | 'MB';

export type EncodedCandidate = {
  bytes: number;
  quality: number;
};

export type PixelDimensions = {
  width: number;
  height: number;
};

export type TargetSizeResult<T extends EncodedCandidate> = {
  candidate: T;
  actualBytes: number;
  targetBytes: number;
  targetMet: boolean;
  reason?: 'target-infeasible';
};

const UNIT_BYTES: Record<TargetSizeUnit, number> = {
  KB: 1024,
  MB: 1024 * 1024,
};

/** Converts a user-entered target into an integer byte budget. */
export function parseTargetBytes(value: string | number, unit: TargetSizeUnit): number | null {
  const amount = typeof value === 'number' ? value : Number(value.trim());
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const bytes = Math.floor(amount * UNIT_BYTES[unit]);
  return Number.isSafeInteger(bytes) && bytes > 0 ? bytes : null;
}

/**
 * Returns deterministic lossy-encoder quality samples from best to lowest.
 * A complete sample set avoids assuming encoded size is strictly monotonic.
 */
export function getQualityCandidates(): number[] {
  return [0.98, 0.90, 0.82, 0.74, 0.66, 0.58, 0.50, 0.42, 0.34, 0.26, 0.18, 0.10, 0.03];
}

/** Chooses the highest-quality candidate that stays within the byte budget. */
export function selectBestCandidate<T extends EncodedCandidate>(
  candidates: readonly T[],
  targetBytes: number,
): T | null {
  if (!Number.isSafeInteger(targetBytes) || targetBytes <= 0) return null;
  return candidates
    .filter(candidate => Number.isFinite(candidate.bytes) && candidate.bytes >= 0 && candidate.bytes <= targetBytes)
    .sort((a, b) => b.quality - a.quality || b.bytes - a.bytes)[0] ?? null;
}

/** Returns the smallest valid encoded candidate when the budget is infeasible. */
export function selectSmallestCandidate<T extends EncodedCandidate>(candidates: readonly T[]): T | null {
  return candidates
    .filter(candidate => Number.isFinite(candidate.bytes) && candidate.bytes >= 0)
    .sort((a, b) => a.bytes - b.bytes || b.quality - a.quality)[0] ?? null;
}

/**
 * Calculates the next proportional downsample. Stops before the shorter edge
 * falls below the configured minimum useful dimension.
 */
export function getNextDimensions(
  current: PixelDimensions,
  scale = 0.9,
  minimumShortEdge = 64,
): PixelDimensions | null {
  const { width, height } = current;
  if (
    !Number.isInteger(width) || !Number.isInteger(height) ||
    width < 1 || height < 1 ||
    !Number.isFinite(scale) || scale <= 0 || scale >= 1 ||
    !Number.isInteger(minimumShortEdge) || minimumShortEdge < 1 ||
    Math.min(width, height) <= minimumShortEdge
  ) return null;

  const next = {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
  if (next.width === width && next.height === height) return null;
  if (Math.min(next.width, next.height) < minimumShortEdge) return null;
  return next;
}

export function createTargetSizeResult<T extends EncodedCandidate>(
  candidate: T,
  targetBytes: number,
): TargetSizeResult<T> {
  const targetMet = candidate.bytes <= targetBytes;
  return {
    candidate,
    actualBytes: candidate.bytes,
    targetBytes,
    targetMet,
    ...(targetMet ? {} : { reason: 'target-infeasible' as const }),
  };
}

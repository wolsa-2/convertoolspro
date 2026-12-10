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


/** Keeps the acceptance window proportional even for very small targets. */
export function getTargetToleranceBytes(targetBytes: number, relativeTolerance = 0.01): number {
  if (!Number.isSafeInteger(targetBytes) || targetBytes <= 0 ||
    !Number.isFinite(relativeTolerance) || relativeTolerance < 0 || relativeTolerance > 0.05) {
    throw new RangeError('Target bytes must be positive and tolerance must be between 0 and 5%.');
  }
  return Math.max(1, Math.floor(targetBytes * relativeTolerance));
}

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


/**
 * Estimates an efficient upscaling step from the remaining byte gap.
 * Growth is capped per pass and always respects browser output limits.
 */
export function getNextLargerDimensions(
  current: PixelDimensions,
  targetBytes: number,
  largestCandidateBytes: number,
  maxDimension = 12000,
  maxPixels = 40_000_000,
  maxScale = 1.8,
): PixelDimensions | null {
  if (!Number.isInteger(current.width) || !Number.isInteger(current.height) ||
    current.width < 1 || current.height < 1 ||
    !Number.isSafeInteger(targetBytes) || targetBytes <= 0 ||
    !Number.isFinite(largestCandidateBytes) || largestCandidateBytes <= 0 ||
    !Number.isInteger(maxDimension) || maxDimension < 1 ||
    !Number.isSafeInteger(maxPixels) || maxPixels < 1 ||
    !Number.isFinite(maxScale) || maxScale <= 1) return null;

  const currentPixels = current.width * current.height;
  if (current.width > maxDimension || current.height > maxDimension || currentPixels > maxPixels) return null;

  const estimatedScale = Math.sqrt(targetBytes / largestCandidateBytes);
  const desiredScale = Math.max(1.1, Math.min(maxScale, estimatedScale));
  const safeScale = Math.min(
    desiredScale,
    maxDimension / current.width,
    maxDimension / current.height,
    Math.sqrt(maxPixels / currentPixels),
  );
  if (!Number.isFinite(safeScale) || safeScale <= 1.005) return null;

  const next = {
    width: Math.max(current.width + 1, Math.floor(current.width * safeScale)),
    height: Math.max(current.height + 1, Math.floor(current.height * safeScale)),
  };
  if (next.width > maxDimension || next.height > maxDimension || next.width * next.height > maxPixels) return null;
  return next;
}

/**
 * Estimates a larger downsampling step from the current byte overshoot.
 * The scale is bounded to avoid destroying detail in one pass while still
 * avoiding many slow fixed 10% resize passes on large images.
 */
export function getNextSmallerDimensions(
  current: PixelDimensions,
  targetBytes: number,
  smallestCandidateBytes: number,
  minimumShortEdge = 64,
  minScale = 0.45,
  maxScale = 0.9,
): PixelDimensions | null {
  if (!Number.isInteger(current.width) || !Number.isInteger(current.height) ||
    current.width < 1 || current.height < 1 ||
    !Number.isSafeInteger(targetBytes) || targetBytes <= 0 ||
    !Number.isFinite(smallestCandidateBytes) || smallestCandidateBytes <= 0 ||
    !Number.isInteger(minimumShortEdge) || minimumShortEdge < 1 ||
    !Number.isFinite(minScale) || minScale <= 0 || minScale >= 1 ||
    !Number.isFinite(maxScale) || maxScale <= 0 || maxScale >= 1 ||
    minScale > maxScale || Math.min(current.width, current.height) <= minimumShortEdge) {
    return null;
  }

  const estimatedScale = Math.sqrt(targetBytes / smallestCandidateBytes);
  const scale = Math.max(minScale, Math.min(maxScale, estimatedScale));
  const next = {
    width: Math.max(1, Math.round(current.width * scale)),
    height: Math.max(1, Math.round(current.height * scale)),
  };
  if (next.width >= current.width && next.height >= current.height) return null;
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

/** True when an encoded candidate satisfies every configured size bound. */
export function isWithinTargetRange(bytes: number, minimumBytes: number | null, maximumBytes: number | null): boolean {
  if (!Number.isFinite(bytes) || bytes < 0) return false;
  if (minimumBytes !== null && (!Number.isSafeInteger(minimumBytes) || minimumBytes <= 0)) return false;
  if (maximumBytes !== null && (!Number.isSafeInteger(maximumBytes) || maximumBytes <= 0)) return false;
  if (minimumBytes !== null && maximumBytes !== null && minimumBytes > maximumBytes) return false;
  return (minimumBytes === null || bytes >= minimumBytes) &&
    (maximumBytes === null || bytes <= maximumBytes);
}

/** Distance in bytes from a candidate to the nearest allowed edge (zero means in range). */
export function getTargetRangeDistance(bytes: number, minimumBytes: number | null, maximumBytes: number | null): number {
  if (!Number.isFinite(bytes) || bytes < 0) return Number.POSITIVE_INFINITY;
  if (minimumBytes !== null && bytes < minimumBytes) return minimumBytes - bytes;
  if (maximumBytes !== null && bytes > maximumBytes) return bytes - maximumBytes;
  return 0;
}

/** Selects the highest-quality candidate inside the requested inclusive range. */
export function selectCandidateInRange<T extends EncodedCandidate>(
  candidates: readonly T[],
  minimumBytes: number | null,
  maximumBytes: number | null,
): T | null {
  if (minimumBytes === null && maximumBytes === null) return null;
  return candidates
    .filter(candidate => isWithinTargetRange(candidate.bytes, minimumBytes, maximumBytes))
    .sort((a, b) => b.quality - a.quality || a.bytes - b.bytes)[0] ?? null;
}

/** Selects the closest feasible candidate when no candidate satisfies the range. */
export function selectClosestToRange<T extends EncodedCandidate>(
  candidates: readonly T[],
  minimumBytes: number | null,
  maximumBytes: number | null,
): T | null {
  if (minimumBytes === null && maximumBytes === null) return null;
  return candidates
    .filter(candidate => Number.isFinite(candidate.bytes) && candidate.bytes >= 0)
    .sort((a, b) =>
      getTargetRangeDistance(a.bytes, minimumBytes, maximumBytes) -
      getTargetRangeDistance(b.bytes, minimumBytes, maximumBytes) ||
      b.quality - a.quality
    )[0] ?? null;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTargetSizeResult,
  getNextDimensions,
  getNextSmallerDimensions,
  getNextLargerDimensions,
  getTargetRangeDistance,
  getTargetToleranceBytes,
  isWithinTargetRange,
  selectCandidateInRange,
  selectClosestToRange,
  getQualityCandidates,
  parseTargetBytes,
  selectBestCandidate,
  selectSmallestCandidate,
} from '../../src/lib/image-processing/target-size.ts';

test('parses KB and MB as binary byte units', () => {
  assert.equal(parseTargetBytes('100', 'KB'), 102400);
  assert.equal(parseTargetBytes('1.5', 'MB'), 1572864);
  assert.equal(parseTargetBytes('0.1', 'KB'), 102);
});

test('rejects invalid or unsafe target values', () => {
  for (const value of ['', '0', '-1', 'NaN', 'Infinity', '1e100']) {
    assert.equal(parseTargetBytes(value, 'KB'), null);
  }
});

test('quality candidates are descending and do not rely on monotonic size search', () => {
  const values = getQualityCandidates();
  assert.ok(values.length >= 10);
  assert.equal(values[0], 0.98);
  assert.equal(values.at(-1), 0.03);
  assert.ok(values.every((value, index) => index === 0 || values[index - 1] > value));
});

test('selects the highest quality candidate under the maximum byte budget', () => {
  const candidates = [
    { bytes: 900, quality: 0.98 },
    { bytes: 700, quality: 0.82 },
    { bytes: 650, quality: 0.90 },
    { bytes: 500, quality: 0.74 },
  ];
  assert.deepEqual(selectBestCandidate(candidates, 700), candidates[2]);
  assert.equal(selectBestCandidate(candidates, 400), null);
});

test('selects the smallest candidate when no candidate meets the budget', () => {
  const candidates = [
    { bytes: 900, quality: 0.98 },
    { bytes: 700, quality: 0.82 },
    { bytes: 700, quality: 0.90 },
  ];
  assert.deepEqual(selectSmallestCandidate(candidates), candidates[2]);
});

test('returns explicit target-met and infeasible result states', () => {
  assert.deepEqual(createTargetSizeResult({ bytes: 900, quality: 0.8 }, 1000), {
    candidate: { bytes: 900, quality: 0.8 },
    actualBytes: 900,
    targetBytes: 1000,
    targetMet: true,
  });
  assert.equal(createTargetSizeResult({ bytes: 1200, quality: 0.8 }, 1000).reason, 'target-infeasible');
});

test('downsamples proportionally while preserving the minimum short edge', () => {
  assert.deepEqual(getNextDimensions({ width: 4000, height: 3000 }), { width: 3600, height: 2700 });
  assert.equal(getNextDimensions({ width: 200, height: 64 }), null);
  assert.equal(getNextDimensions({ width: 100, height: 100 }, 1), null);
});

test('supports minimum-only, maximum-only and inclusive min/max ranges', () => {
  assert.equal(isWithinTargetRange(2048, 2048, null), true);
  assert.equal(isWithinTargetRange(2047, 2048, null), false);
  assert.equal(isWithinTargetRange(2048, null, 2048), true);
  assert.equal(isWithinTargetRange(2049, null, 2048), false);
  assert.equal(isWithinTargetRange(1500, 1000, 2000), true);
  assert.equal(isWithinTargetRange(999, 1000, 2000), false);
  assert.equal(isWithinTargetRange(2001, 1000, 2000), false);
  assert.equal(isWithinTargetRange(1500, 2000, 1000), false);
});

test('selects highest-quality candidate inside a user-defined range', () => {
  const candidates = [
    { bytes: 900, quality: 0.98 },
    { bytes: 1200, quality: 0.82 },
    { bytes: 1500, quality: 0.90 },
    { bytes: 2200, quality: 0.99 },
  ];
  assert.deepEqual(selectCandidateInRange(candidates, 1000, 2000), candidates[2]);
  assert.deepEqual(selectCandidateInRange(candidates, 1000, null), candidates[3]);
  assert.deepEqual(selectCandidateInRange(candidates, null, 1000), candidates[0]);
  assert.equal(selectCandidateInRange(candidates, null, null), null);
});

test('returns the nearest candidate when a requested size range is infeasible', () => {
  const candidates = [
    { bytes: 700, quality: 0.98 },
    { bytes: 950, quality: 0.80 },
    { bytes: 2100, quality: 0.90 },
  ];
  assert.deepEqual(selectClosestToRange(candidates, 1000, 2000), candidates[1]);
  assert.equal(getTargetRangeDistance(950, 1000, 2000), 50);
  assert.equal(getTargetRangeDistance(2100, 1000, 2000), 100);
});


test('keeps target-size tolerance proportional for tiny and large targets', () => {
  assert.equal(getTargetToleranceBytes(15 * 1024), 153);
  assert.equal(getTargetToleranceBytes(1024), 10);
  assert.equal(getTargetToleranceBytes(2 * 1024 * 1024), 20971);
  assert.equal(getTargetToleranceBytes(1), 1);
  assert.throws(() => getTargetToleranceBytes(0), RangeError);
  assert.throws(() => getTargetToleranceBytes(1024, 0.1), RangeError);
});


test('uses adaptive downsampling to avoid repeated fixed 10% passes', () => {
  const next = getNextSmallerDimensions(
    { width: 4000, height: 3000 },
    2 * 1024 * 1024,
    12 * 1024 * 1024,
  );
  assert.ok(next);
  assert.ok(next.width < 4000 && next.height < 3000);
  assert.ok(next.width / 4000 >= 0.45);
  assert.ok(next.width / 4000 <= 0.995);
  assert.deepEqual(
    getNextSmallerDimensions({ width: 4000, height: 3000 }, 2 * 1024 * 1024, 12 * 1024 * 1024),
    { width: 1800, height: 1350 },
  );
  assert.equal(getNextSmallerDimensions({ width: 200, height: 64 }, 1000, 5000), null);
  assert.equal(getNextSmallerDimensions({ width: 4000, height: 3000 }, 0, 5000), null);
  assert.equal(getNextSmallerDimensions({ width: 4000, height: 3000 }, 1000, 0), null);
});

test('estimates larger dimensions from the target gap within browser limits', () => {
  const next = getNextLargerDimensions({ width: 400, height: 300 }, 2 * 1024 * 1024, 77 * 1024);
  assert.ok(next);
  assert.ok(next.width > 400 && next.height > 300);
  assert.ok(next.width / 400 <= 1.8);
  assert.ok(next.width * next.height <= 40_000_000);
  const bounded = getNextLargerDimensions({ width: 400, height: 300 }, 2 * 1024 * 1024, 77 * 1024, 12000, 40_000_000, 1.25);
  assert.ok(bounded);
  assert.ok(bounded.width / 400 <= 1.25 && bounded.height / 300 <= 1.25);
  assert.deepEqual(getNextLargerDimensions({ width: 6000, height: 4000 }, 2_000_000, 100_000), { width: 7745, height: 5163 });
  assert.equal(getNextLargerDimensions({ width: 12000, height: 12000 }, 2_000_000, 100_000), null);
  assert.equal(getNextLargerDimensions({ width: 400, height: 300 }, 2_000_000, 0), null);
});


test('uses a small adaptive downscale for a small target-size overshoot', () => {
  const next = getNextSmallerDimensions({ width: 4000, height: 3000 }, 102400, 112640);
  assert.ok(next);
  assert.ok(next.width < 4000 && next.height < 3000);
  assert.ok(next.width / 4000 > 0.9);
  assert.ok(next.width / 4000 < 1);
});

test('uses a small adaptive upscale for a small target-size undershoot', () => {
  const next = getNextLargerDimensions({ width: 4000, height: 3000 }, 112640, 102400);
  assert.ok(next);
  assert.ok(next.width > 4000 && next.height > 3000);
  assert.ok(next.width / 4000 > 1);
  assert.ok(next.width / 4000 < 1.1);
});

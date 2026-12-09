import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTargetSizeResult,
  getNextDimensions,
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

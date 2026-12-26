import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCropRect,
  drawCropRect,
  getCropExportDimensions,
  getCropSourcePixels,
  moveCropRect,
  nudgeCropWithKey,
  resizeCropWithHandle,
  updateCropRectForPixelDimension,
  type CropHandle,
} from '../../src/lib/image-processing/crop-geometry.ts';

test('moveCropRect clamps selection within image bounds', () => {
  const start = { x: 10, y: 10, w: 50, h: 40 };
  assert.deepEqual(moveCropRect(start, -30, -30), { x: 0, y: 0, w: 50, h: 40 });
  assert.deepEqual(moveCropRect(start, 80, 90), { x: 50, y: 60, w: 50, h: 40 });
});

test('resizeCropWithHandle preserves aspect ratio across all 8 handles when keepRatio is true', () => {
  const start = { x: 20, y: 20, w: 60, h: 40 }; // normalized ratio 1.5
  const handles: CropHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  for (const handle of handles) {
    const resized = resizeCropWithHandle(start, handle, -8, -6, true);
    assert.ok(resized.x >= 0 && resized.y >= 0);
    assert.ok(resized.x + resized.w <= 100.0001);
    assert.ok(resized.y + resized.h <= 100.0001);
    assert.ok(Math.abs(resized.w / resized.h - 1.5) < 0.001, `Handle ${handle} drifted ratio`);
  }
});

test('resizeCropWithHandle allows independent axis resize when keepRatio is false', () => {
  const start = { x: 10, y: 10, w: 80, h: 80 };
  const resized = resizeCropWithHandle(start, 'e', -20, 0, false);
  assert.deepEqual(resized, { x: 10, y: 10, w: 60, h: 80 });
});

test('nudgeCropWithKey preserves aspect ratio on keyboard arrow edits when keepRatio is true', () => {
  const start = { x: 10, y: 10, w: 80, h: 80 };
  const nudged = nudgeCropWithKey(start, 'e', 'ArrowLeft', 5, true);
  assert.ok(Math.abs(nudged.w / nudged.h - 1) < 0.001);
  assert.equal(Math.round(nudged.w), 75);
  assert.equal(Math.round(nudged.h), 75);
});

test('updateCropRectForPixelDimension syncs width/height and maintains ratio within image bounds', () => {
  // 1000x500 image, 500x500 square crop (w=50%, h=100%)
  const squareCrop = { x: 25, y: 0, w: 50, h: 100 };
  const expanded = updateCropRectForPixelDimension(squareCrop, 1000, 500, 'width', 800, true);
  assert.equal(Math.round((expanded.w / 100) * 1000), 500);
  assert.equal(Math.round((expanded.h / 100) * 500), 500);

  const shrunk = updateCropRectForPixelDimension(squareCrop, 1000, 500, 'width', 250, true);
  assert.equal(Math.round((shrunk.w / 100) * 1000), 250);
  assert.equal(Math.round((shrunk.h / 100) * 500), 250);

  const stretched = updateCropRectForPixelDimension(squareCrop, 1000, 500, 'width', 800, false);
  assert.equal(Math.round((stretched.w / 100) * 1000), 800);
  assert.equal(Math.round((stretched.h / 100) * 500), 500);
});

test('drawCropRect and export dimensions handle tall, wide, and square images within 1px', () => {
  const rect = drawCropRect(85, 75, 15, 25);
  assert.deepEqual(rect, { x: 15, y: 25, w: 70, h: 50 });

  for (const [imgW, imgH] of [[1600, 900], [400, 2000], [2000, 400], [1000, 1000]]) {
    const src = getCropSourcePixels(rect, imgW, imgH);
    const out = getCropExportDimensions(src, Math.round(src.sw), Math.round(src.sh), true);
    assert.ok(Math.abs(out.width - Math.round(src.sw)) <= 1);
    assert.ok(Math.abs(out.height - Math.round(src.sh)) <= 1);
  }
});

test('clampCropRect prevents invalid or out-of-bounds rectangles', () => {
  const clamped = clampCropRect({ x: -10, y: 120, w: 200, h: 0 });
  assert.ok(clamped.x >= 0 && clamped.y >= 0);
  assert.ok(clamped.x + clamped.w <= 100.0001);
  assert.ok(clamped.y + clamped.h <= 100.0001);
  assert.ok(clamped.w >= 0.1 && clamped.h >= 0.1);
});

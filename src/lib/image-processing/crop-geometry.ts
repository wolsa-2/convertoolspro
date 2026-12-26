export type CropRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type CropHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

const MIN_PERCENT_SPAN = 0.1;
const MIN_INTERACTIVE_SPAN = 2;

export function clampCropRect(rect: CropRect, minSpan = MIN_PERCENT_SPAN): CropRect {
  const safeMin = Math.max(MIN_PERCENT_SPAN, Math.min(100, minSpan));
  const x = Math.max(0, Math.min(100 - safeMin, Number.isFinite(rect.x) ? rect.x : 0));
  const y = Math.max(0, Math.min(100 - safeMin, Number.isFinite(rect.y) ? rect.y : 0));
  const w = Math.max(safeMin, Math.min(100 - x, Number.isFinite(rect.w) ? rect.w : 100));
  const h = Math.max(safeMin, Math.min(100 - y, Number.isFinite(rect.h) ? rect.h : 100));
  return { x, y, w, h };
}

export function moveCropRect(startRect: CropRect, dx: number, dy: number): CropRect {
  const safe = clampCropRect(startRect);
  return {
    ...safe,
    x: Math.max(0, Math.min(100 - safe.w, safe.x + dx)),
    y: Math.max(0, Math.min(100 - safe.h, safe.y + dy)),
  };
}

export function drawCropRect(startX: number, startY: number, currentX: number, currentY: number): CropRect {
  const x1 = Math.max(0, Math.min(100, startX));
  const y1 = Math.max(0, Math.min(100, startY));
  const x2 = Math.max(0, Math.min(100, currentX));
  const y2 = Math.max(0, Math.min(100, currentY));
  return clampCropRect({
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    w: Math.abs(x2 - x1),
    h: Math.abs(y2 - y1),
  });
}

export function resizeCropWithHandle(
  startRect: CropRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  keepRatio: boolean,
  minSpan = MIN_INTERACTIVE_SPAN,
): CropRect {
  const r = clampCropRect(startRect);
  if (!keepRatio) {
    let left = r.x;
    let top = r.y;
    let right = r.x + r.w;
    let bottom = r.y + r.h;
    if (handle.includes('w')) left = Math.max(0, Math.min(right - minSpan, r.x + dx));
    if (handle.includes('e')) right = Math.min(100, Math.max(left + minSpan, r.x + r.w + dx));
    if (handle.includes('n')) top = Math.max(0, Math.min(bottom - minSpan, r.y + dy));
    if (handle.includes('s')) bottom = Math.min(100, Math.max(top + minSpan, r.y + r.h + dy));
    return clampCropRect({ x: left, y: top, w: right - left, h: bottom - top });
  }

  // Preserving source pixel aspect ratio is equivalent to preserving w / h in normalized percentages.
  const ratio = r.w / Math.max(MIN_PERCENT_SPAN, r.h);
  const minW = Math.min(100, Math.max(minSpan, minSpan * ratio));

  if (handle === 'e' || handle === 'w') {
    const anchorX = handle === 'e' ? r.x : r.x + r.w;
    const rawW = handle === 'e' ? r.w + dx : r.w - dx;
    const maxAvailW = handle === 'e' ? 100 - anchorX : anchorX;
    const maxW = Math.min(maxAvailW, 100 * ratio);
    const nextW = Math.max(Math.min(minW, maxW), Math.min(maxW, rawW));
    const nextH = Math.max(MIN_PERCENT_SPAN, Math.min(100, nextW / ratio));
    const finalW = nextH * ratio;
    const centerY = r.y + r.h / 2;
    const nextY = Math.max(0, Math.min(100 - nextH, centerY - nextH / 2));
    const nextX = handle === 'e' ? anchorX : anchorX - finalW;
    return clampCropRect({ x: nextX, y: nextY, w: finalW, h: nextH });
  }

  if (handle === 'n' || handle === 's') {
    const anchorY = handle === 's' ? r.y : r.y + r.h;
    const rawH = handle === 's' ? r.h + dy : r.h - dy;
    const maxAvailH = handle === 's' ? 100 - anchorY : anchorY;
    const maxH = Math.min(maxAvailH, 100 / ratio);
    const minH = Math.min(100, Math.max(minSpan, minSpan / ratio));
    const nextH = Math.max(Math.min(minH, maxH), Math.min(maxH, rawH));
    const nextW = Math.max(MIN_PERCENT_SPAN, Math.min(100, nextH * ratio));
    const finalH = nextW / ratio;
    const centerX = r.x + r.w / 2;
    const nextX = Math.max(0, Math.min(100 - nextW, centerX - nextW / 2));
    const nextY = handle === 's' ? anchorY : anchorY - finalH;
    return clampCropRect({ x: nextX, y: nextY, w: nextW, h: finalH });
  }

  // Corner handles: nw, ne, sw, se
  const anchorX = handle.includes('w') ? r.x + r.w : r.x;
  const anchorY = handle.includes('n') ? r.y + r.h : r.y;
  const maxAvailW = handle.includes('w') ? anchorX : 100 - anchorX;
  const maxAvailH = handle.includes('n') ? anchorY : 100 - anchorY;
  const maxW = Math.min(maxAvailW, maxAvailH * ratio);

  const rawW = handle.includes('w') ? r.w - dx : r.w + dx;
  const rawH = handle.includes('n') ? r.h - dy : r.h + dy;
  const widthDelta = Math.abs(rawW - r.w) / Math.max(1, r.w);
  const heightDelta = Math.abs(rawH - r.h) / Math.max(1, r.h);
  const candidateW = widthDelta >= heightDelta ? rawW : rawH * ratio;

  const finalW = Math.max(Math.min(minW, maxW), Math.min(maxW, candidateW));
  const finalH = finalW / ratio;
  const nextX = handle.includes('w') ? anchorX - finalW : anchorX;
  const nextY = handle.includes('n') ? anchorY - finalH : anchorY;

  return clampCropRect({ x: nextX, y: nextY, w: finalW, h: finalH });
}

export function nudgeCropWithKey(
  rect: CropRect,
  handle: CropHandle,
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight',
  step: number,
  keepRatio: boolean,
): CropRect {
  let dx = 0;
  let dy = 0;
  if (key === 'ArrowLeft') dx = -step;
  if (key === 'ArrowRight') dx = step;
  if (key === 'ArrowUp') dy = -step;
  if (key === 'ArrowDown') dy = step;
  return resizeCropWithHandle(rect, handle, dx, dy, keepRatio);
}

export function updateCropRectForPixelDimension(
  rect: CropRect,
  sourceWidth: number,
  sourceHeight: number,
  dimension: 'width' | 'height',
  targetPixels: number,
  keepRatio: boolean,
): CropRect {
  if (sourceWidth < 1 || sourceHeight < 1 || !Number.isFinite(targetPixels) || targetPixels <= 0) {
    return clampCropRect(rect);
  }
  const currentW = Math.max(1, (sourceWidth * rect.w) / 100);
  const currentH = Math.max(1, (sourceHeight * rect.h) / 100);
  const aspect = currentW / currentH;

  let nextW: number;
  let nextH: number;
  if (dimension === 'width') {
    nextW = Math.min(sourceWidth, Math.max(1, targetPixels));
    if (keepRatio) {
      nextH = Math.max(1, nextW / aspect);
      if (nextH > sourceHeight) {
        nextH = sourceHeight;
        nextW = Math.max(1, Math.min(sourceWidth, nextH * aspect));
      }
    } else {
      nextH = currentH;
    }
  } else {
    nextH = Math.min(sourceHeight, Math.max(1, targetPixels));
    if (keepRatio) {
      nextW = Math.max(1, nextH * aspect);
      if (nextW > sourceWidth) {
        nextW = sourceWidth;
        nextH = Math.max(1, Math.min(sourceHeight, nextW / aspect));
      }
    } else {
      nextW = currentW;
    }
  }

  const w = (nextW / sourceWidth) * 100;
  const h = (nextH / sourceHeight) * 100;
  return clampCropRect({
    x: Math.min(rect.x, 100 - w),
    y: Math.min(rect.y, 100 - h),
    w,
    h,
  });
}

export function getCropSourcePixels(rect: CropRect, imageWidth: number, imageHeight: number) {
  const safe = clampCropRect(rect);
  return {
    sx: imageWidth * (safe.x / 100),
    sy: imageHeight * (safe.y / 100),
    sw: Math.max(1, imageWidth * (safe.w / 100)),
    sh: Math.max(1, imageHeight * (safe.h / 100)),
  };
}

export function getCropExportDimensions(
  cropSource: { sw: number; sh: number },
  targetWidth: number,
  targetHeight: number,
  keepRatio: boolean,
) {
  if (!keepRatio) {
    return {
      width: Math.max(1, Math.round(targetWidth)),
      height: Math.max(1, Math.round(targetHeight)),
    };
  }
  const scale = Math.min(targetWidth / cropSource.sw, targetHeight / cropSource.sh);
  return {
    width: Math.max(1, Math.round(cropSource.sw * scale)),
    height: Math.max(1, Math.round(cropSource.sh * scale)),
  };
}

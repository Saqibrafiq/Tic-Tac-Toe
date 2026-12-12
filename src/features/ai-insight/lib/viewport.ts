/** Pan and zoom: screen = tree * k + (x, y). */
export interface Transform {
  readonly x: number;
  readonly y: number;
  readonly k: number;
}

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 2.5;
export const ZOOM_STEP = 1.25;
/** Space kept around the tree when fitting it, in px. */
const FIT_PADDING = 32;

export function clampZoom(k: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, k));
}

/** Zooms by `factor` keeping the screen point (cx, cy) fixed. */
export function zoomAt(transform: Transform, factor: number, cx: number, cy: number): Transform {
  const k = clampZoom(transform.k * factor);
  const ratio = k / transform.k;
  return { k, x: cx - (cx - transform.x) * ratio, y: cy - (cy - transform.y) * ratio };
}

/** Fits the tree's bounds into a width × height viewport, never zooming in past 1. */
export function fitTransform(
  bounds: { minX: number; maxX: number; maxY: number },
  width: number,
  height: number,
): Transform {
  const treeWidth = bounds.maxX - bounds.minX;
  const k = clampZoom(
    Math.min(
      1,
      (width - 2 * FIT_PADDING) / Math.max(treeWidth, 1),
      (height - 2 * FIT_PADDING) / Math.max(bounds.maxY, 1),
    ),
  );
  return {
    k,
    x: width / 2 - ((bounds.minX + bounds.maxX) / 2) * k,
    y: FIT_PADDING,
  };
}

/** Whether a tree point is on screen, with a margin so nodes appear before they scroll in. */
export function isOnScreen(
  point: { x: number; y: number },
  transform: Transform,
  width: number,
  height: number,
  margin: number,
) {
  const sx = point.x * transform.k + transform.x;
  const sy = point.y * transform.k + transform.y;
  return sx >= -margin && sx <= width + margin && sy >= -margin && sy <= height + margin;
}

/** Pans so `point` is centred, keeping the zoom. */
export function centerOn(
  point: { x: number; y: number },
  transform: Transform,
  width: number,
  height: number,
): Transform {
  return {
    k: transform.k,
    x: width / 2 - point.x * transform.k,
    y: height / 2 - point.y * transform.k,
  };
}

// Fills a drawn shape with an exact number of evenly spaced dots.

const hitTestContext = document.createElement('canvas').getContext('2d');
const filledShapes = new Map();

const SAMPLE_GRID = 90;
const ROW_HEIGHT = 0.866; // rows of a honeycomb pattern, relative to the dot spacing
const COLUMN_OFFSETS = [0.5, 0.25, 0, 0.75];
const ROW_OFFSETS = [0.5, 0.2, 0.8, 0.35];

function estimateArea({ width, height }, isInside) {
  let hits = 0;
  for (let row = 0; row < SAMPLE_GRID; row += 1) {
    for (let column = 0; column < SAMPLE_GRID; column += 1) {
      const x = ((column + 0.5) * width) / SAMPLE_GRID;
      const y = ((row + 0.5) * height) / SAMPLE_GRID;
      if (isInside(x, y)) hits += 1;
    }
  }
  return (hits / SAMPLE_GRID ** 2) * width * height;
}

function honeycombPoints({ width, height }, isInside, spacing, columnOffset, rowOffset) {
  const points = [];
  let row = 0;
  for (let y = spacing * rowOffset; y < height; y += spacing * ROW_HEIGHT) {
    const shift = row % 2 ? 0.5 : 0;
    for (let x = spacing * (columnOffset + shift); x < width; x += spacing) {
      if (isInside(x, y)) points.push([x, y]);
    }
    row += 1;
  }
  return points;
}

const byColumnThenRow = (a, b) => a[0] - b[0] || a[1] - b[1];

/** Takes evenly spread points away until exactly `count` are left. */
function dropExtraPoints(points, count) {
  const extra = points.length - count;
  for (let i = 0; i < extra; i += 1) {
    points.splice(Math.floor(((i + 0.5) * points.length) / extra) % points.length, 1);
  }
}

/**
 * @param shape { id, width, height, path }
 * @param count how many dots the shape must hold
 * @returns { points: [[x, y]], spacing, width, height } in the shape's own units
 */
export function fillShape(shape, count) {
  const cacheKey = `${shape.id}-${count}`;
  if (filledShapes.has(cacheKey)) return filledShapes.get(cacheKey);

  const outline = new Path2D(shape.path);
  const isInside = (x, y) => hitTestContext.isPointInPath(outline, x, y);

  // Start with dots too far apart, then tighten until enough of them fit.
  let spacing = Math.sqrt(estimateArea(shape, isInside) / count / ROW_HEIGHT) * 1.3;
  let points = [];
  for (let attempt = 0; attempt < 200 && points.length === 0; attempt += 1) {
    for (const columnOffset of COLUMN_OFFSETS) {
      for (const rowOffset of ROW_OFFSETS) {
        const candidate = honeycombPoints(shape, isInside, spacing, columnOffset, rowOffset);
        const fits = candidate.length >= count;
        if (fits && (points.length === 0 || candidate.length < points.length)) points = candidate;
      }
    }
    if (points.length === 0) spacing *= 0.993;
  }

  points.sort(byColumnThenRow);
  dropExtraPoints(points, count);

  const filled = { points, spacing, width: shape.width, height: shape.height };
  filledShapes.set(cacheKey, filled);
  return filled;
}

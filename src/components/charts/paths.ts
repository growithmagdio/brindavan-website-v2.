export type Point = { x: number; y: number };

/**
 * Monotone cubic interpolation (Fritsch–Carlson). Smooth like a spline, but it never
 * overshoots the data — a curve that dips below zero between two months would lie.
 */
export function monotonePath(points: Point[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;

  const n = points.length;
  const slopes: number[] = [];
  const deltas: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;
    deltas.push(dx);
    slopes.push((points[i + 1].y - points[i].y) / dx);
  }

  const tangents: number[] = [slopes[0]];
  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents.push(0);
    } else {
      const w1 = 2 * deltas[i] + deltas[i - 1];
      const w2 = deltas[i] + 2 * deltas[i - 1];
      tangents.push((w1 + w2) / (w1 / slopes[i - 1] + w2 / slopes[i]));
    }
  }
  tangents.push(slopes[n - 2]);

  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < n - 1; i += 1) {
    const dx = deltas[i] / 3;
    d += `C${points[i].x + dx},${points[i].y + tangents[i] * dx} ${points[i + 1].x - dx},${points[i + 1].y - tangents[i + 1] * dx} ${points[i + 1].x},${points[i + 1].y}`;
  }
  return d;
}

/** A bar whose data end (top) has rounded corners and whose baseline end is square. */
export function topRoundedRect(x: number, y: number, width: number, height: number, radius = 4) {
  if (height <= 0 || width <= 0) return "";
  const r = Math.min(radius, width / 2, height);
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
}

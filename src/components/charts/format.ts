const integer = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-SG", { notation: "compact", maximumFractionDigits: 1 });
const oneDecimal = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 1 });

export function formatInteger(value: number) {
  return integer.format(Math.round(value));
}

/** 1,284 stays exact; 12,900 becomes 12.9K. */
export function formatCompact(value: number) {
  return Math.abs(value) < 10_000 ? formatInteger(value) : compact.format(value);
}

export function formatOneDecimal(value: number) {
  return oneDecimal.format(value);
}

export function formatStorage(bytes: number) {
  if (bytes < 1024 * 1024) return `${oneDecimal.format(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${oneDecimal.format(bytes / (1024 * 1024))} MB`;
  return `${oneDecimal.format(bytes / (1024 * 1024 * 1024))} GB`;
}

/** Rounds an axis maximum up to a clean number and returns evenly spaced ticks. */
export function niceScale(max: number, tickCount = 4) {
  if (max <= 0) return { max: tickCount, ticks: Array.from({ length: tickCount + 1 }, (_, i) => i) };
  const rough = max / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const residual = rough / magnitude;
  // Counts are whole numbers, so a step never drops below 1 (no "0, 1, 1" axes).
  const step = Math.max((residual > 5 ? 10 : residual > 2 ? 5 : residual > 1 ? 2 : 1) * magnitude, 1);
  const niceMax = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let value = 0; value <= niceMax + step / 2; value += step) ticks.push(value);
  return { max: niceMax, ticks };
}

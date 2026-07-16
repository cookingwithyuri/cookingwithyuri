const FRACTIONS: [number, string][] = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [1 / 3, "⅓"],
  [0.5, "½"],
  [2 / 3, "⅔"],
  [0.75, "¾"],
];

/** Scales a quantity by factor and formats it: whole numbers as-is, common
 * cooking fractions (½ ¼ ⅓ ¾ etc.) where close, otherwise 1 decimal max. */
export function formatScaledQty(qty: number, factor: number): string {
  const value = qty * factor;
  const whole = Math.floor(value);
  const frac = value - whole;

  if (frac < 0.04) return `${whole || value.toFixed(0)}`;
  if (frac > 0.96) return `${whole + 1}`;

  for (const [f, symbol] of FRACTIONS) {
    if (Math.abs(frac - f) < 0.035) {
      return whole > 0 ? `${whole}${symbol}` : symbol;
    }
  }

  const rounded = Math.round(value * 10) / 10;
  return `${rounded}`;
}

export function scaleFactor(targetCount: number, baseCount: number): number {
  if (baseCount <= 0) return 1;
  return targetCount / baseCount;
}

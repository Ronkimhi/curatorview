export type Unit = "in" | "cm" | "ft" | "m";

export const UNIT_LABELS: Record<Unit, string> = {
  in: "inches",
  cm: "centimeters",
  ft: "feet",
  m: "meters",
};

export const UNIT_ABBREVIATIONS: Record<Unit, string> = {
  in: "in",
  cm: "cm",
  ft: "ft",
  m: "m",
};

export function toInches(value: number, unit: Unit): number {
  switch (unit) {
    case "in":
      return value;
    case "cm":
      return value / 2.54;
    case "ft":
      return value * 12;
    case "m":
      return value * 39.3701;
  }
}

export function fromInches(inches: number, unit: Unit): number {
  switch (unit) {
    case "in":
      return inches;
    case "cm":
      return inches * 2.54;
    case "ft":
      return inches / 12;
    case "m":
      return inches / 39.3701;
  }
}

export function formatDimension(value: number, unit: Unit): string {
  const rounded =
    unit === "m" || unit === "cm"
      ? Math.round(value * 10) / 10
      : Math.round(value * 100) / 100;
  return `${rounded} ${UNIT_ABBREVIATIONS[unit]}`;
}

export function formatDimensions(
  width: number,
  height: number,
  unit: Unit
): string {
  const w = formatDimension(width, unit);
  const h = formatDimension(height, unit);
  const uAbbr = UNIT_ABBREVIATIONS[unit];
  const wNum = w.replace(` ${uAbbr}`, "");
  const hNum = h.replace(` ${uAbbr}`, "");
  return `${wNum} × ${hNum} ${uAbbr}`;
}

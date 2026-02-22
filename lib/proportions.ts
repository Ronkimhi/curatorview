import { toInches, type Unit } from "./units";

export interface ProportionInput {
  artworkWidth: number;
  artworkHeight: number;
  artworkUnit: Unit;
  wallWidth: number;
  wallHeight: number;
  wallUnit: Unit;
  canvasPixelWidth: number;
  padding?: number;
}

export interface ProportionResult {
  wallPixelWidth: number;
  wallPixelHeight: number;
  artworkPixelWidth: number;
  artworkPixelHeight: number;
  pixelsPerInch: number;
  artworkWidthRatio: number;
  artworkHeightRatio: number;
}

export function calculateProportions(input: ProportionInput): ProportionResult {
  const padding = input.padding ?? 40;

  const wallWidthInches = toInches(input.wallWidth, input.wallUnit);
  const wallHeightInches = toInches(input.wallHeight, input.wallUnit);
  const artWidthInches = toInches(input.artworkWidth, input.artworkUnit);
  const artHeightInches = toInches(input.artworkHeight, input.artworkUnit);

  const availableWidth = input.canvasPixelWidth - padding * 2;
  const wallAspect = wallWidthInches / wallHeightInches;

  // Fit wall into available canvas space preserving aspect ratio
  // Use available width as the constraint, calculate height from it
  let wallPixelWidth = availableWidth;
  let wallPixelHeight = wallPixelWidth / wallAspect;

  // If height exceeds a reasonable viewport height, constrain by height instead
  const maxHeight = availableWidth * 0.75;
  if (wallPixelHeight > maxHeight) {
    wallPixelHeight = maxHeight;
    wallPixelWidth = wallPixelHeight * wallAspect;
  }

  const pixelsPerInch = wallPixelWidth / wallWidthInches;

  const artworkPixelWidth = artWidthInches * pixelsPerInch;
  const artworkPixelHeight = artHeightInches * pixelsPerInch;

  const artworkWidthRatio = artWidthInches / wallWidthInches;
  const artworkHeightRatio = artHeightInches / wallHeightInches;

  return {
    wallPixelWidth,
    wallPixelHeight,
    artworkPixelWidth,
    artworkPixelHeight,
    pixelsPerInch,
    artworkWidthRatio,
    artworkHeightRatio,
  };
}

export function inchesToPosition(
  inches: number,
  pixelsPerInch: number
): number {
  return inches * pixelsPerInch;
}

export function positionToInches(
  pixels: number,
  pixelsPerInch: number
): number {
  return pixels / pixelsPerInch;
}

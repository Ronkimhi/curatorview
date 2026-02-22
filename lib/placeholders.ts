const MAX_PX = 400;
const BG_COLOR = "#F0EDE8";
const BORDER_COLOR = "#C4A35A";
const TEXT_COLOR = "#8A8077";

export function generatePlaceholderImage(
  widthInches: number,
  heightInches: number
): string {
  const aspect = widthInches / heightInches;
  const w = aspect >= 1 ? MAX_PX : Math.round(MAX_PX * aspect);
  const h = aspect >= 1 ? Math.round(MAX_PX / aspect) : MAX_PX;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, w, h);

  const inset = Math.round(Math.min(w, h) * 0.06);
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = BORDER_COLOR;
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  ctx.setLineDash([]);

  const label = `${widthInches}" × ${heightInches}"`;
  const fontSize = Math.max(14, Math.round(Math.min(w, h) * 0.1));
  ctx.font = `${fontSize}px "SF Mono", "JetBrains Mono", monospace`;
  ctx.fillStyle = TEXT_COLOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, w / 2, h / 2);

  return canvas.toDataURL("image/png");
}

import { calculateProportions } from "./proportions";
import { formatDimensions, fromInches } from "./units";
import type { Unit } from "./units";
import type { ArtworkOnWall } from "@/stores/useProjectStore";

interface ExportOptions {
  wallWidthInches: number;
  wallHeightInches: number;
  wallColor: string;
  artworksOnWall: ArtworkOnWall[];
  displayUnit: Unit;
  exportWidth?: number;
  projectName?: string;
  wallName?: string;
}

export async function exportWallAsPNG(options: ExportOptions): Promise<void> {
  const {
    wallWidthInches,
    wallHeightInches,
    wallColor,
    artworksOnWall,
    displayUnit,
    exportWidth = 2400,
    projectName = "CuratorView",
    wallName = "Wall",
  } = options;

  const props = calculateProportions({
    artworkWidth: 1,
    artworkHeight: 1,
    artworkUnit: "in",
    wallWidth: wallWidthInches,
    wallHeight: wallHeightInches,
    wallUnit: "in",
    canvasPixelWidth: exportWidth,
    padding: 80,
  });

  const canvasHeight = props.wallPixelHeight + 160;
  const canvas = document.createElement("canvas");
  canvas.width = exportWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = "#E8E8E8";
  ctx.fillRect(0, 0, exportWidth, canvasHeight);

  const wallX = (exportWidth - props.wallPixelWidth) / 2;
  const wallY = (canvasHeight - props.wallPixelHeight) / 2;

  // Wall shadow
  ctx.shadowColor = "rgba(0,0,0,0.1)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;

  // Wall
  ctx.fillStyle = wallColor;
  ctx.fillRect(wallX, wallY, props.wallPixelWidth, props.wallPixelHeight);

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Wall border
  ctx.strokeStyle = "#D1D5DB";
  ctx.lineWidth = 1;
  ctx.strokeRect(wallX, wallY, props.wallPixelWidth, props.wallPixelHeight);

  // Load all artwork images
  const imagePromises = artworksOnWall.map(
    (aw) =>
      new Promise<{ aw: ArtworkOnWall; img: HTMLImageElement }>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve({ aw, img });
        img.onerror = () => resolve({ aw, img });
        img.src = aw.imageUrl;
      })
  );

  const loaded = await Promise.all(imagePromises);

  // Draw artworks
  for (const { aw, img } of loaded) {
    const awPixelW = aw.widthInches * props.pixelsPerInch;
    const awPixelH = aw.heightInches * props.pixelsPerInch;
    const awX = wallX + aw.xInches * props.pixelsPerInch;
    const awY = wallY + aw.yInches * props.pixelsPerInch;

    ctx.shadowColor = "rgba(0,0,0,0.15)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;

    ctx.drawImage(img, awX, awY, awPixelW, awPixelH);

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Dimension label
    const dimText = formatDimensions(
      fromInches(aw.widthInches, displayUnit),
      fromInches(aw.heightInches, displayUnit),
      displayUnit
    );
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    const tw = ctx.measureText(dimText).width + 16;
    const labelX = awX + awPixelW / 2;
    const labelY = awY + awPixelH + 24;
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(labelX - tw / 2, labelY - 12, tw, 20);
    ctx.fillStyle = "#1A1A1A";
    ctx.fillText(dimText, labelX, labelY + 3);
  }

  // Wall dimension label
  const wallDimText = formatDimensions(
    fromInches(wallWidthInches, displayUnit),
    fromInches(wallHeightInches, displayUnit),
    displayUnit
  );
  ctx.font = '14px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillStyle = "#6B7280";
  ctx.fillText(
    `Wall: ${wallDimText}`,
    wallX + props.wallPixelWidth / 2,
    wallY + props.wallPixelHeight + 50
  );

  // Download
  const link = document.createElement("a");
  const filename = `${projectName}_${wallName}`.replace(/\s+/g, "_");
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

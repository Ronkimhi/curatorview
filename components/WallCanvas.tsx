"use client";

import { useRef, useEffect, useCallback } from "react";
import { useProjectStore, FRAME_CATALOG, FURNITURE_CATALOG } from "@/stores/useProjectStore";
import { calculateProportions } from "@/lib/proportions";
import { formatDimensions, fromInches } from "@/lib/units";

export function WallCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const wallWidthInches = useProjectStore((s) => s.wallWidthInches);
  const wallHeightInches = useProjectStore((s) => s.wallHeightInches);
  const wallColor = useProjectStore((s) => s.wallColor);
  const wallTexture = useProjectStore((s) => s.wallTexture);
  const artworksOnWall = useProjectStore((s) => s.artworksOnWall);
  const selectedArtworkId = useProjectStore((s) => s.selectedArtworkId);
  const displayUnit = useProjectStore((s) => s.displayUnit);
  const furnitureItems = useProjectStore((s) => s.furnitureItems);
  const selectArtwork = useProjectStore((s) => s.selectArtwork);
  const updateArtworkPosition = useProjectStore((s) => s.updateArtworkPosition);

  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const textureImgRef = useRef<HTMLImageElement | null>(null);
  const renderCanvasRef = useRef<() => void>(() => {});
  const dragRef = useRef<{
    artworkId: string;
    offsetX: number;
    offsetY: number;
    pixelsPerInch: number;
    wallOffsetX: number;
    wallOffsetY: number;
  } | null>(null);

  // Load artwork images
  useEffect(() => {
    artworksOnWall.forEach((aw) => {
      if (!imagesRef.current.has(aw.artworkId)) {
        const img = new Image();
        img.src = aw.imageUrl;
        img.onload = () => {
          imagesRef.current.set(aw.artworkId, img);
          renderCanvasRef.current();
        };
      }
    });
    const currentIds = new Set(artworksOnWall.map((a) => a.artworkId));
    imagesRef.current.forEach((_, key) => {
      if (!currentIds.has(key)) imagesRef.current.delete(key);
    });
  }, [artworksOnWall]);

  // Load texture image
  useEffect(() => {
    if (wallTexture === "smooth") {
      textureImgRef.current = null;
      return;
    }
    const img = new Image();
    img.src = `/textures/${wallTexture}.svg`;
    img.onload = () => {
      textureImgRef.current = img;
      renderCanvasRef.current();
    };
    img.onerror = () => {
      textureImgRef.current = null;
    };
  }, [wallTexture]);

  const renderCanvas = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      // Clear
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Calculate proportions
      const props = calculateProportions({
        artworkWidth: 1,
        artworkHeight: 1,
        artworkUnit: "in",
        wallWidth: wallWidthInches,
        wallHeight: wallHeightInches,
        wallUnit: "in",
        canvasPixelWidth: rect.width,
        padding: 60,
      });

      // Center the wall in the container
      const wallX = (rect.width - props.wallPixelWidth) / 2;
      const wallY = (rect.height - props.wallPixelHeight) / 2;

      // Wall shadow
      ctx.shadowColor = "rgba(0,0,0,0.08)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;

      // Draw wall
      ctx.fillStyle = wallColor;
      ctx.fillRect(wallX, wallY, props.wallPixelWidth, props.wallPixelHeight);

      // Reset shadow
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Draw texture overlay
      if (textureImgRef.current && wallTexture !== "smooth") {
        ctx.globalAlpha = 0.2;
        const pattern = ctx.createPattern(textureImgRef.current, "repeat");
        if (pattern) {
          ctx.fillStyle = pattern;
          ctx.fillRect(
            wallX,
            wallY,
            props.wallPixelWidth,
            props.wallPixelHeight
          );
        }
        ctx.globalAlpha = 1;
      }

      // Wall border
      ctx.strokeStyle = "#D1D5DB";
      ctx.lineWidth = 1;
      ctx.strokeRect(wallX, wallY, props.wallPixelWidth, props.wallPixelHeight);

      // Draw wall-mounted furniture items
      furnitureItems
        .filter((f) => f.placement === "wall")
        .forEach((item) => {
          const wInches = item.widthFeet * 12;
          const hInches = item.heightFeet * 12;
          const centerXInches = wallWidthInches / 2 + item.xFeet * 12;
          const centerYInches = wallHeightInches - item.yFeet * 12;
          const drawXInches = centerXInches - wInches / 2;
          const drawYInches = centerYInches - hInches / 2;

          const px = wallX + drawXInches * props.pixelsPerInch;
          const py = wallY + drawYInches * props.pixelsPerInch;
          const pw = wInches * props.pixelsPerInch;
          const ph = hInches * props.pixelsPerInch;

          ctx.save();
          if (item.type === "window") {
            ctx.fillStyle = "#CEDFEA";
            ctx.fillRect(px, py, pw, ph);
            ctx.strokeStyle = "#D0CCC4";
            ctx.lineWidth = Math.max(1, props.pixelsPerInch * 0.15 * 12);
            ctx.strokeRect(px, py, pw, ph);
            ctx.beginPath();
            ctx.moveTo(px + pw / 2, py);
            ctx.lineTo(px + pw / 2, py + ph);
            ctx.moveTo(px, py + ph / 2);
            ctx.lineTo(px + pw, py + ph / 2);
            ctx.strokeStyle = "#C0BCB4";
            ctx.lineWidth = Math.max(1, props.pixelsPerInch * 0.06 * 12);
            ctx.stroke();
          } else if (item.type === "tv") {
            ctx.fillStyle = "#1A1A1A";
            ctx.fillRect(px, py, pw, ph);
            ctx.fillStyle = "#2A2A2A";
            const bezel = Math.max(2, props.pixelsPerInch * 0.1 * 12);
            ctx.fillRect(px + bezel, py + bezel, pw - bezel * 2, ph - bezel * 2);
          } else if (item.type === "mirror") {
            ctx.fillStyle = "#A0845C";
            ctx.fillRect(px, py, pw, ph);
            const bezel = Math.max(2, props.pixelsPerInch * 0.1 * 12);
            ctx.fillStyle = "#C8D8E0";
            ctx.fillRect(px + bezel, py + bezel, pw - bezel * 2, ph - bezel * 2);
          } else if (item.type === "shelf") {
            ctx.fillStyle = "#A0845C";
            ctx.fillRect(px, py, pw, ph);
            ctx.strokeStyle = "#7A6240";
            ctx.lineWidth = 1;
            ctx.strokeRect(px, py, pw, ph);
          } else {
            ctx.fillStyle = "#D0D0D0";
            ctx.fillRect(px, py, pw, ph);
            ctx.strokeStyle = "#B0B0B0";
            ctx.lineWidth = 1;
            ctx.strokeRect(px, py, pw, ph);
          }

          // Label
          const label = FURNITURE_CATALOG[item.type]?.label ?? item.type;
          ctx.font = `${Math.max(9, Math.min(12, pw / 6))}px "Inter", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = item.type === "tv" ? "#666" : "#555";
          ctx.fillText(label, px + pw / 2, py + ph / 2);
          ctx.restore();
        });

      // Draw artworks
      artworksOnWall.forEach((aw) => {
        const img = imagesRef.current.get(aw.artworkId);
        if (!img) return;

        const awPixelW = aw.widthInches * props.pixelsPerInch;
        const awPixelH = aw.heightInches * props.pixelsPerInch;
        const awX = wallX + aw.xInches * props.pixelsPerInch;
        const awY = wallY + aw.yInches * props.pixelsPerInch;

        const frameStyle = aw.frameStyle ?? "none";
        const frameColor = aw.frameColor ?? "#1A1A1A";
        const frameDef = FRAME_CATALOG[frameStyle];
        const fPx = frameDef.widthInches * props.pixelsPerInch;

        // Frame
        if (frameStyle !== "none" && fPx > 0) {
          ctx.shadowColor = "rgba(0,0,0,0.2)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 3;

          ctx.fillStyle = frameColor;
          ctx.fillRect(awX - fPx, awY - fPx, awPixelW + fPx * 2, awPixelH + fPx * 2);

          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;

          // Inner bevel for classic/ornate styles
          if (frameStyle === "classic" || frameStyle === "ornate") {
            const inset = fPx * 0.3;
            ctx.strokeStyle = "rgba(255,255,255,0.2)";
            ctx.lineWidth = 1;
            ctx.strokeRect(awX - fPx + inset, awY - fPx + inset, awPixelW + fPx * 2 - inset * 2, awPixelH + fPx * 2 - inset * 2);
          }
          if (frameStyle === "ornate") {
            const inset2 = fPx * 0.65;
            ctx.strokeStyle = "rgba(0,0,0,0.15)";
            ctx.lineWidth = 1;
            ctx.strokeRect(awX - fPx + inset2, awY - fPx + inset2, awPixelW + fPx * 2 - inset2 * 2, awPixelH + fPx * 2 - inset2 * 2);
          }
        } else {
          ctx.shadowColor = "rgba(0,0,0,0.15)";
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 2;
        }

        ctx.drawImage(img, awX, awY, awPixelW, awPixelH);

        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Selection border
        if (aw.id === selectedArtworkId) {
          ctx.strokeStyle = "#C4A35A";
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 3]);
          ctx.strokeRect(awX - fPx - 1, awY - fPx - 1, awPixelW + fPx * 2 + 2, awPixelH + fPx * 2 + 2);
          ctx.setLineDash([]);

          const dimText = formatDimensions(
            fromInches(aw.widthInches, displayUnit),
            fromInches(aw.heightInches, displayUnit),
            displayUnit
          );
          ctx.font = '11px "JetBrains Mono", "SF Mono", monospace';
          ctx.textAlign = "center";
          const labelBgW = ctx.measureText(dimText).width + 12;
          const labelX = awX + awPixelW / 2;
          const labelY = awY + awPixelH + fPx + 18;
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillRect(labelX - labelBgW / 2, labelY - 10, labelBgW, 16);
          ctx.fillStyle = "#1A1A1A";
          ctx.fillText(dimText, labelX, labelY + 2);
        } else if (frameStyle === "none") {
          ctx.strokeStyle = "rgba(0,0,0,0.06)";
          ctx.lineWidth = 1;
          ctx.strokeRect(awX, awY, awPixelW, awPixelH);
        }
      });

      // Wall dimension label
      const wallDimText = formatDimensions(
        fromInches(wallWidthInches, displayUnit),
        fromInches(wallHeightInches, displayUnit),
        displayUnit
      );
      ctx.font = '12px "JetBrains Mono", "SF Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = "#6B7280";
      ctx.fillText(
        `Wall: ${wallDimText}`,
        wallX + props.wallPixelWidth / 2,
        wallY + props.wallPixelHeight + 28
      );
    });
  }, [
    wallWidthInches,
    wallHeightInches,
    wallColor,
    wallTexture,
    artworksOnWall,
    furnitureItems,
    selectedArtworkId,
    displayUnit,
  ]);

  renderCanvasRef.current = renderCanvas;

  // Render on state changes
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => renderCanvas());
    observer.observe(container);
    return () => observer.disconnect();
  }, [renderCanvas]);

  // Mouse interactions
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const props = calculateProportions({
        artworkWidth: 1,
        artworkHeight: 1,
        artworkUnit: "in",
        wallWidth: wallWidthInches,
        wallHeight: wallHeightInches,
        wallUnit: "in",
        canvasPixelWidth: rect.width,
        padding: 60,
      });

      const wallX = (rect.width - props.wallPixelWidth) / 2;
      const wallY = (rect.height - props.wallPixelHeight) / 2;

      // Check if clicked on an artwork or its frame (reverse order for top-most first)
      for (let i = artworksOnWall.length - 1; i >= 0; i--) {
        const aw = artworksOnWall[i];
        const awPixelW = aw.widthInches * props.pixelsPerInch;
        const awPixelH = aw.heightInches * props.pixelsPerInch;
        const awX = wallX + aw.xInches * props.pixelsPerInch;
        const awY = wallY + aw.yInches * props.pixelsPerInch;
        const fPx = FRAME_CATALOG[aw.frameStyle ?? "none"].widthInches * props.pixelsPerInch;

        if (
          mouseX >= awX - fPx &&
          mouseX <= awX + awPixelW + fPx &&
          mouseY >= awY - fPx &&
          mouseY <= awY + awPixelH + fPx
        ) {
          selectArtwork(aw.id);
          useProjectStore.getState().pushUndo();
          dragRef.current = {
            artworkId: aw.id,
            offsetX: mouseX - awX,
            offsetY: mouseY - awY,
            pixelsPerInch: props.pixelsPerInch,
            wallOffsetX: wallX,
            wallOffsetY: wallY,
          };
          return;
        }
      }

      selectArtwork(null);
    },
    [wallWidthInches, wallHeightInches, artworksOnWall, selectArtwork]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!dragRef.current || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const d = dragRef.current;

      let newXPx = mouseX - d.offsetX - d.wallOffsetX;
      let newYPx = mouseY - d.offsetY - d.wallOffsetY;

      const xInches = newXPx / d.pixelsPerInch;
      const yInches = newYPx / d.pixelsPerInch;

      const aw = artworksOnWall.find((a) => a.id === d.artworkId);
      if (!aw) return;

      // Clamp within wall
      const clampedX = Math.max(
        0,
        Math.min(xInches, wallWidthInches - aw.widthInches)
      );
      const clampedY = Math.max(
        0,
        Math.min(yInches, wallHeightInches - aw.heightInches)
      );

      updateArtworkPosition(d.artworkId, clampedX, clampedY);
    },
    [artworksOnWall, wallWidthInches, wallHeightInches, updateArtworkPosition]
  );

  const handleMouseUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  return (
    <div ref={containerRef} className="flex-1 relative cursor-crosshair">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="absolute inset-0"
      />
    </div>
  );
}

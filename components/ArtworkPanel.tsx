"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { useProjectStore } from "@/stores/useProjectStore";
import { DimensionInput } from "./DimensionInput";
import { toInches, type Unit } from "@/lib/units";
import { generatePlaceholderImage } from "@/lib/placeholders";
import { saveArtwork, getAllArtworks, deleteArtwork } from "@/db";
import type { Artwork } from "@/db/schema";

const PLACEHOLDER_PRESETS = [
  { label: "Small", w: 12, h: 16 },
  { label: "Medium", w: 24, h: 36 },
  { label: "Large", w: 36, h: 48 },
  { label: "Square", w: 24, h: 24 },
  { label: "Panoramic", w: 48, h: 24 },
] as const;

interface LibraryItem {
  id: string;
  name: string;
  widthInches: number;
  heightInches: number;
  imageUrl: string;
}

export function ArtworkPanel() {
  const addArtworkToWall = useProjectStore((s) => s.addArtworkToWall);

  const [artWidth, setArtWidth] = useState(24);
  const [artHeight, setArtHeight] = useState(36);
  const [artUnit, setArtUnit] = useState<Unit>("in");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load artwork library from IndexedDB
  useEffect(() => {
    async function loadLibrary() {
      try {
        const artworks = await getAllArtworks();
        const items: LibraryItem[] = artworks.map((a) => ({
          id: a.id,
          name: a.name,
          widthInches: a.widthInches,
          heightInches: a.heightInches,
          imageUrl: URL.createObjectURL(a.imageBlob),
        }));
        setLibrary(items);
      } catch {
        // DB not available yet
      }
    }
    loadLibrary();
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    if (file.size > 50 * 1024 * 1024) {
      alert("File too large. Maximum 50MB.");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setImageFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const createThumbnail = useCallback(
    (file: File): Promise<Blob> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxW = 200;
          const scale = maxW / img.width;
          canvas.width = maxW;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => resolve(blob!),
            "image/jpeg",
            0.8
          );
        };
        img.src = URL.createObjectURL(file);
      });
    },
    []
  );

  const handleAddToWall = useCallback(async () => {
    if (!previewUrl || !imageFile) return;

    const widthInches = toInches(artWidth, artUnit);
    const heightInches = toInches(artHeight, artUnit);

    if (widthInches <= 0 || heightInches <= 0) return;

    const artworkId = uuidv4();
    const placementId = uuidv4();

    // Create thumbnail and save to DB
    const thumbnailBlob = await createThumbnail(imageFile);
    const imageBlob = imageFile;

    await saveArtwork({
      id: artworkId,
      name: imageFile.name.replace(/\.[^.]+$/, ""),
      widthInches,
      heightInches,
      imageBlob,
      thumbnailBlob,
      createdAt: new Date(),
    });

    // Add to local library state
    setLibrary((prev) => [
      {
        id: artworkId,
        name: imageFile.name.replace(/\.[^.]+$/, ""),
        widthInches,
        heightInches,
        imageUrl: previewUrl,
      },
      ...prev,
    ]);

    // Place on wall
    addArtworkToWall({
      id: placementId,
      artworkId,
      name: imageFile.name.replace(/\.[^.]+$/, ""),
      widthInches,
      heightInches,
      imageUrl: previewUrl,
    });

    setPreviewUrl(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [previewUrl, artWidth, artHeight, artUnit, imageFile, addArtworkToWall, createThumbnail]);

  const handleLibraryItemClick = useCallback(
    (item: LibraryItem) => {
      const placementId = uuidv4();
      addArtworkToWall({
        id: placementId,
        artworkId: item.id,
        name: item.name,
        widthInches: item.widthInches,
        heightInches: item.heightInches,
        imageUrl: item.imageUrl,
      });
    },
    [addArtworkToWall]
  );

  const handlePlaceholder = useCallback(
    (w: number, h: number) => {
      const imageUrl = generatePlaceholderImage(w, h);
      addArtworkToWall({
        id: uuidv4(),
        artworkId: uuidv4(),
        name: `Placeholder ${w}×${h}`,
        widthInches: w,
        heightInches: h,
        imageUrl,
      });
    },
    [addArtworkToWall]
  );

  const handleDeleteFromLibrary = useCallback(
    async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      await deleteArtwork(id);
      setLibrary((prev) => prev.filter((item) => item.id !== id));
    },
    []
  );

  return (
    <aside className="w-[260px] border-r border-border bg-surface flex flex-col shrink-0 overflow-hidden">
      <div className="p-3 border-b border-border">
        <h2 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
          Artwork
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-4">
        {/* Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-accent bg-accent/5"
              : "border-border hover:border-text-muted"
          }`}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-32 object-contain rounded"
            />
          ) : (
            <div className="py-4">
              <svg
                className="w-8 h-8 mx-auto text-text-muted mb-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-xs text-text-secondary">
                Drop artwork here or click to browse
              </p>
              <p className="text-[10px] text-text-muted mt-1">
                JPG, PNG, WebP &mdash; max 50MB
              </p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className="hidden"
          />
        </div>

        {/* Dimension Input */}
        {previewUrl && (
          <div className="space-y-3">
            <DimensionInput
              label="Art Dimensions"
              width={artWidth}
              height={artHeight}
              unit={artUnit}
              onWidthChange={setArtWidth}
              onHeightChange={setArtHeight}
              onUnitChange={setArtUnit}
            />
            <button
              onClick={handleAddToWall}
              className="w-full h-9 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-md transition-colors"
            >
              Add to Wall
            </button>
          </div>
        )}

        {/* Placeholders */}
        <div>
          <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
            Placeholders
          </h3>
          <p className="text-[10px] text-text-muted mb-2">
            Quick-place a size reference on the wall
          </p>
          <div className="grid grid-cols-2 gap-1">
            {PLACEHOLDER_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => handlePlaceholder(p.w, p.h)}
                className="px-2 py-1.5 text-[10px] font-medium text-text-secondary border border-border rounded hover:border-accent hover:text-accent transition-colors text-left"
              >
                {p.label}
                <span className="block text-[9px] text-text-muted">
                  {p.w}&Prime; &times; {p.h}&Prime;
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Library */}
        {library.length > 0 && (
          <div>
            <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
              Library
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {library.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleLibraryItemClick(item)}
                  className="group relative aspect-square rounded-md overflow-hidden border border-border hover:border-accent transition-colors"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-1.5">
                    <p className="text-[9px] text-white truncate">
                      {item.name}
                    </p>
                  </div>
                  <span
                    onClick={(e) => handleDeleteFromLibrary(item.id, e)}
                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center text-white text-[10px] hover:bg-danger transition-all"
                  >
                    &times;
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

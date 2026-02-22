"use client";

import { useProjectStore, FURNITURE_CATALOG, FRAME_CATALOG, FRAME_COLOR_PRESETS, type FurnitureType, type FrameStyle } from "@/stores/useProjectStore";
import { DimensionInput } from "./DimensionInput";
import { EditableNumber } from "./EditableNumber";
import { ColorPicker } from "./ColorPicker";
import { TextureSelector } from "./TextureSelector";
import { fromInches, toInches, type Unit } from "@/lib/units";
import type { FurnitureItem } from "@/stores/useProjectStore";

const FLOOR_ITEMS: FurnitureType[] = ["bed", "sofa", "coffee-table", "dining-table", "floor-lamp", "nightstand", "rug"];
const WALL_ITEMS: FurnitureType[] = ["shelf", "tv", "mirror", "window"];

const INPUT_CLASS = "flex-1 h-7 px-2 text-xs bg-surface border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent";

const ROTATION_PRESETS = [
  { label: "0°", deg: 0 },
  { label: "90°", deg: 90 },
  { label: "180°", deg: 180 },
  { label: "270°", deg: 270 },
];

function SelectedFurniturePanel({
  furniture,
  displayUnit,
  onRemove,
  onUpdateDimensions,
  onUpdateRotation,
  onUnitChange,
}: {
  furniture: FurnitureItem;
  displayUnit: Unit;
  onRemove: () => void;
  onUpdateDimensions: (wFt: number, dFt: number, hFt: number) => void;
  onUpdateRotation: (deg: number) => void;
  onUnitChange: (u: Unit) => void;
}) {
  const cat = FURNITURE_CATALOG[furniture.type];
  const wFeet = furniture.widthFeet ?? cat.defaultW;
  const dFeet = furniture.depthFeet ?? cat.defaultD;
  const hFeet = furniture.heightFeet ?? cat.defaultH;
  const currentRot = furniture.rotationDeg ?? 0;
  const step = displayUnit === "m" ? 0.01 : displayUnit === "cm" ? 1 : displayUnit === "ft" ? 0.1 : 1;

  const feetToDisplay = (ft: number) =>
    Math.round(fromInches(ft * 12, displayUnit) * 100) / 100;
  const displayToFeet = (val: number) =>
    toInches(val, displayUnit) / 12;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[11px] font-semibold text-accent uppercase tracking-wider">
          Selected Object
        </label>
        <button
          onClick={onRemove}
          className="text-[10px] text-text-muted hover:text-danger transition-colors"
        >
          Remove
        </button>
      </div>
      <p className="text-xs text-text-primary truncate mb-2">
        {cat.label}
      </p>

      <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
        Object Size
      </label>
      <div className="mt-1.5 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] text-text-muted w-5 shrink-0">W</label>
          <EditableNumber
            value={feetToDisplay(wFeet)}
            onChange={(v) => onUpdateDimensions(displayToFeet(v), dFeet, hFeet)}
            step={step}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] text-text-muted w-5 shrink-0">D</label>
          <EditableNumber
            value={feetToDisplay(dFeet)}
            onChange={(v) => onUpdateDimensions(wFeet, displayToFeet(v), hFeet)}
            step={step}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] text-text-muted w-5 shrink-0">H</label>
          <EditableNumber
            value={feetToDisplay(hFeet)}
            onChange={(v) => onUpdateDimensions(wFeet, dFeet, displayToFeet(v))}
            step={step}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex justify-end">
          <select
            value={displayUnit}
            onChange={(e) => onUnitChange(e.target.value as Unit)}
            className="w-14 h-7 px-1 text-[10px] bg-surface border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
          >
            {(["in", "cm", "ft", "m"] as Unit[]).map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      {furniture.placement === "floor" && (
        <div className="mt-3">
          <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
            Rotation
          </label>
          <div className="mt-1.5 flex gap-1">
            {ROTATION_PRESETS.map((r) => (
              <button
                key={r.deg}
                onClick={() => onUpdateRotation(r.deg)}
                className={`flex-1 px-1.5 py-1 text-[10px] font-medium rounded transition-colors ${
                  currentRot === r.deg
                    ? "border-2 border-accent text-accent bg-accent/5"
                    : "border border-border text-text-secondary hover:border-text-muted"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={359}
            value={currentRot}
            onChange={(e) => onUpdateRotation(Number(e.target.value))}
            className="mt-2 w-full h-1.5 accent-[#C4A35A] cursor-pointer"
          />
          <div className="flex justify-between text-[9px] text-text-muted mt-0.5">
            <span>0°</span>
            <span className="text-text-secondary font-medium">{currentRot}°</span>
            <span>359°</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function WallSettingsPanel() {
  const wallWidthInches = useProjectStore((s) => s.wallWidthInches);
  const wallHeightInches = useProjectStore((s) => s.wallHeightInches);
  const wallColor = useProjectStore((s) => s.wallColor);
  const wallTexture = useProjectStore((s) => s.wallTexture);
  const wallUnit = useProjectStore((s) => s.wallUnit);
  const displayUnit = useProjectStore((s) => s.displayUnit);
  const setWallDimensions = useProjectStore((s) => s.setWallDimensions);
  const setWallColor = useProjectStore((s) => s.setWallColor);
  const setWallTexture = useProjectStore((s) => s.setWallTexture);
  const setWallUnit = useProjectStore((s) => s.setWallUnit);
  const setDisplayUnit = useProjectStore((s) => s.setDisplayUnit);

  const selectedArtworkId = useProjectStore((s) => s.selectedArtworkId);
  const artworksOnWall = useProjectStore((s) => s.artworksOnWall);
  const updateArtworkDimensions = useProjectStore((s) => s.updateArtworkDimensions);
  const updateArtworkFrame = useProjectStore((s) => s.updateArtworkFrame);
  const removeArtworkFromWall = useProjectStore((s) => s.removeArtworkFromWall);
  const centerArtwork = useProjectStore((s) => s.centerArtwork);

  const viewMode = useProjectStore((s) => s.viewMode);
  const furnitureItems = useProjectStore((s) => s.furnitureItems);
  const selectedFurnitureId = useProjectStore((s) => s.selectedFurnitureId);
  const addFurniture = useProjectStore((s) => s.addFurniture);
  const removeFurniture = useProjectStore((s) => s.removeFurniture);
  const updateFurnitureDimensions = useProjectStore((s) => s.updateFurnitureDimensions);
  const updateFurnitureRotation = useProjectStore((s) => s.updateFurnitureRotation);
  const selectFurniture = useProjectStore((s) => s.selectFurniture);

  const selectedArtwork = artworksOnWall.find((a) => a.id === selectedArtworkId);
  const selectedFurniture = furnitureItems.find((f) => f.id === selectedFurnitureId);

  const wallW = fromInches(wallWidthInches, wallUnit);
  const wallH = fromInches(wallHeightInches, wallUnit);

  const handleWidthChange = (value: number) => {
    const inches = toInches(value, wallUnit);
    setWallDimensions(inches, wallHeightInches);
  };

  const handleHeightChange = (value: number) => {
    const inches = toInches(value, wallUnit);
    setWallDimensions(wallWidthInches, inches);
  };

  const handleUnitChange = (unit: Unit) => {
    setWallUnit(unit);
    setDisplayUnit(unit);
  };

  return (
    <aside className="w-[240px] border-l border-border bg-surface flex flex-col shrink-0 overflow-hidden">
      <div className="p-3 border-b border-border">
        <h2 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
          Wall Settings
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-5">
        {/* Selected Artwork */}
        {selectedArtwork && (
          <>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-accent uppercase tracking-wider">
                  Selected Art
                </label>
                <button
                  onClick={() => removeArtworkFromWall(selectedArtwork.id)}
                  className="text-[10px] text-text-muted hover:text-danger transition-colors"
                >
                  Remove
                </button>
              </div>
              <p className="text-xs text-text-primary truncate mb-2">
                {selectedArtwork.name}
              </p>
              <DimensionInput
                label="Art Size"
                width={Math.round(fromInches(selectedArtwork.widthInches, displayUnit) * 100) / 100}
                height={Math.round(fromInches(selectedArtwork.heightInches, displayUnit) * 100) / 100}
                unit={displayUnit}
                onWidthChange={(v) => {
                  const inches = toInches(v, displayUnit);
                  if (inches > 0) updateArtworkDimensions(selectedArtwork.id, inches, selectedArtwork.heightInches);
                }}
                onHeightChange={(v) => {
                  const inches = toInches(v, displayUnit);
                  if (inches > 0) updateArtworkDimensions(selectedArtwork.id, selectedArtwork.widthInches, inches);
                }}
                onUnitChange={(u) => setDisplayUnit(u)}
              />
              {/* Frame */}
              <div className="mt-3">
                <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
                  Frame
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {(Object.keys(FRAME_CATALOG) as FrameStyle[]).map((style) => (
                    <button
                      key={style}
                      onClick={() => updateArtworkFrame(selectedArtwork.id, style, selectedArtwork.frameColor ?? "#1A1A1A")}
                      className={`px-2 py-1 text-[10px] font-medium rounded transition-colors ${
                        (selectedArtwork.frameStyle ?? "none") === style
                          ? "border-2 border-accent text-accent bg-accent/5"
                          : "border border-border text-text-secondary hover:border-text-muted"
                      }`}
                    >
                      {FRAME_CATALOG[style].label}
                    </button>
                  ))}
                </div>
                {(selectedArtwork.frameStyle ?? "none") !== "none" && (
                  <div className="mt-2 grid grid-cols-6 gap-1.5">
                    {FRAME_COLOR_PRESETS.map((p) => (
                      <button
                        key={p.hex}
                        onClick={() => updateArtworkFrame(selectedArtwork.id, selectedArtwork.frameStyle ?? "none", p.hex)}
                        title={p.name}
                        className={`w-full aspect-square rounded-md border-2 transition-all ${
                          (selectedArtwork.frameColor ?? "#1A1A1A") === p.hex
                            ? "border-accent scale-110 shadow-sm"
                            : "border-border hover:border-text-muted"
                        }`}
                        style={{ backgroundColor: p.hex }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => centerArtwork(selectedArtwork.id)}
                className="mt-2 w-full h-7 text-[11px] font-medium text-text-secondary border border-border rounded-md hover:border-accent hover:text-accent transition-colors"
              >
                Center on Wall
              </button>
            </div>
            <div className="border-t border-border" />
          </>
        )}

        {/* Wall Dimensions */}
        <DimensionInput
          label="Wall Size"
          width={Math.round(wallW * 100) / 100}
          height={Math.round(wallH * 100) / 100}
          unit={wallUnit}
          onWidthChange={handleWidthChange}
          onHeightChange={handleHeightChange}
          onUnitChange={handleUnitChange}
        />

        {/* Preset Wall Sizes */}
        <div>
          <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
            Presets
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {[
              { label: "Gallery", w: 120, h: 96 },
              { label: "Residential", w: 144, h: 96 },
              { label: "Hallway", w: 72, h: 96 },
              { label: "Large", w: 240, h: 120 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => setWallDimensions(preset.w, preset.h)}
                className="px-2 py-1 text-[10px] font-medium text-text-secondary border border-border rounded hover:border-accent hover:text-accent transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-border" />
        <ColorPicker value={wallColor} onChange={setWallColor} />
        <div className="border-t border-border" />
        <TextureSelector value={wallTexture} onChange={setWallTexture} />

        {/* Room Objects - 3D mode only */}
        {viewMode === "3d" && (
          <>
            <div className="border-t border-border" />

            {selectedFurniture && <SelectedFurniturePanel
              furniture={selectedFurniture}
              displayUnit={displayUnit}
              onRemove={() => removeFurniture(selectedFurniture.id)}
              onUpdateDimensions={(wFt, dFt, hFt) => updateFurnitureDimensions(selectedFurniture.id, wFt, dFt, hFt)}
              onUpdateRotation={(deg) => updateFurnitureRotation(selectedFurniture.id, deg)}
              onUnitChange={(u) => setDisplayUnit(u)}
            />}

            <div>
              <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
                Room Objects
              </label>
              <p className="text-[10px] text-text-muted mt-0.5 mb-2">
                Click to add to room
              </p>

              <p className="text-[10px] text-text-muted mb-1 mt-2">Floor</p>
              <div className="grid grid-cols-2 gap-1">
                {FLOOR_ITEMS.map((type) => (
                  <button
                    key={type}
                    onClick={() => addFurniture(type)}
                    className="px-2 py-1.5 text-[10px] font-medium text-text-secondary border border-border rounded hover:border-accent hover:text-accent transition-colors text-left"
                  >
                    {FURNITURE_CATALOG[type].label}
                  </button>
                ))}
              </div>

              <p className="text-[10px] text-text-muted mb-1 mt-3">Wall</p>
              <div className="grid grid-cols-2 gap-1">
                {WALL_ITEMS.map((type) => (
                  <button
                    key={type}
                    onClick={() => addFurniture(type)}
                    className="px-2 py-1.5 text-[10px] font-medium text-text-secondary border border-border rounded hover:border-accent hover:text-accent transition-colors text-left"
                  >
                    {FURNITURE_CATALOG[type].label}
                  </button>
                ))}
              </div>
            </div>

            {furnitureItems.length > 0 && (
              <div>
                <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
                  Placed ({furnitureItems.length})
                </label>
                <div className="mt-1.5 space-y-1">
                  {furnitureItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => selectFurniture(item.id)}
                      className={`flex items-center justify-between px-2 py-1 rounded text-[11px] cursor-pointer ${
                        selectedFurnitureId === item.id
                          ? "bg-accent/10 text-accent"
                          : "text-text-secondary hover:bg-app"
                      }`}
                    >
                      <span>{FURNITURE_CATALOG[item.type].label}</span>
                      <button
                        onClick={() => removeFurniture(item.id)}
                        className="text-text-muted hover:text-danger transition-colors"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

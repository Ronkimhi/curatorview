"use client";

import { type Unit, UNIT_ABBREVIATIONS } from "@/lib/units";
import { EditableNumber } from "./EditableNumber";

interface DimensionInputProps {
  label: string;
  width: number;
  height: number;
  unit: Unit;
  onWidthChange: (v: number) => void;
  onHeightChange: (v: number) => void;
  onUnitChange: (u: Unit) => void;
}

const UNITS: Unit[] = ["in", "cm", "ft", "m"];

export function DimensionInput({
  label,
  width,
  height,
  unit,
  onWidthChange,
  onHeightChange,
  onUnitChange,
}: DimensionInputProps) {
  return (
    <div>
      <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-1.5">
        <div className="flex-1">
          <label className="text-[10px] text-text-muted">W</label>
          <EditableNumber
            value={width}
            onChange={onWidthChange}
            step={unit === "m" ? 0.1 : 1}
            className="w-full h-8 px-2 text-sm bg-surface border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
        <span className="text-text-muted mt-4">×</span>
        <div className="flex-1">
          <label className="text-[10px] text-text-muted">H</label>
          <EditableNumber
            value={height}
            onChange={onHeightChange}
            step={unit === "m" ? 0.1 : 1}
            className="w-full h-8 px-2 text-sm bg-surface border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
        <div className="w-14 mt-4">
          <select
            value={unit}
            onChange={(e) => onUnitChange(e.target.value as Unit)}
            className="w-full h-8 px-1 text-xs bg-surface border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {UNIT_ABBREVIATIONS[u]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

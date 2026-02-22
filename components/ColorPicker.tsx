"use client";

const PRESETS = [
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Gallery White", hex: "#F5F5F0" },
  { name: "Warm White", hex: "#FAF3E8" },
  { name: "Cool White", hex: "#F0F4F8" },
  { name: "Light Gray", hex: "#E8E8E8" },
  { name: "Medium Gray", hex: "#B0B0B0" },
  { name: "Charcoal", hex: "#3A3A3A" },
  { name: "Navy", hex: "#1A2744" },
  { name: "Forest", hex: "#2D3E2F" },
  { name: "Burgundy", hex: "#5C1A2A" },
  { name: "Cream", hex: "#F5E6C8" },
  { name: "Black", hex: "#1A1A1A" },
  { name: "Terracotta", hex: "#C67D5B" },
];

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div>
      <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
        Wall Color
      </label>

      {/* Preset Grid */}
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.hex}
            onClick={() => onChange(p.hex)}
            title={p.name}
            className={`w-full aspect-square rounded-md border-2 transition-all ${
              value === p.hex
                ? "border-accent scale-110 shadow-sm"
                : "border-border hover:border-text-muted"
            }`}
            style={{ backgroundColor: p.hex }}
          />
        ))}
      </div>

      {/* Custom Color */}
      <div className="mt-3 flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border border-border"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v);
          }}
          className="flex-1 h-8 px-2 text-xs font-mono bg-surface border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
          placeholder="#F5F5F0"
        />
      </div>
    </div>
  );
}

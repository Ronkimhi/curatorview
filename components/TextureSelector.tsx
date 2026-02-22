"use client";

import type { TextureType } from "@/db/schema";

const TEXTURES: { id: TextureType; name: string }[] = [
  { id: "smooth", name: "Smooth" },
  { id: "linen", name: "Linen" },
  { id: "canvas-weave", name: "Canvas" },
  { id: "concrete", name: "Concrete" },
  { id: "brick", name: "Brick" },
  { id: "wood-panel", name: "Wood" },
  { id: "plaster", name: "Plaster" },
];

interface TextureSelectorProps {
  value: TextureType;
  onChange: (t: TextureType) => void;
}

export function TextureSelector({ value, onChange }: TextureSelectorProps) {
  return (
    <div>
      <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
        Wall Texture
      </label>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {TEXTURES.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`px-2.5 py-2 text-xs font-medium rounded-md border transition-colors ${
              value === t.id
                ? "border-accent text-accent bg-accent/5"
                : "border-border text-text-secondary hover:border-text-muted"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
    </div>
  );
}

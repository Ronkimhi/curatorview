"use client";

import { useCallback, useMemo, useState } from "react";
import { createWall, deleteWall } from "@/db";
import type { Wall, WallPosition } from "@/db/schema";

const POSITION_LABELS: Record<WallPosition, string> = {
  back: "Back",
  left: "Left",
  right: "Right",
};

const POSITION_ORDER: WallPosition[] = ["back", "left", "right"];

interface WallSubTabsProps {
  walls: Wall[];
  activeWallId: string | null;
  spaceId: string;
  projectId: string;
  onWallChange: (wallId: string) => void;
  onWallsUpdate: (walls: Wall[]) => void;
}

export function WallSubTabs({
  walls,
  activeWallId,
  spaceId,
  projectId,
  onWallChange,
  onWallsUpdate,
}: WallSubTabsProps) {
  const [showAddPicker, setShowAddPicker] = useState(false);

  const occupiedPositions = useMemo(
    () => new Set(walls.map((w) => w.position)),
    [walls]
  );

  const sortedWalls = useMemo(
    () => [...walls].sort((a, b) => POSITION_ORDER.indexOf(a.position) - POSITION_ORDER.indexOf(b.position)),
    [walls]
  );

  const availablePositions = useMemo(
    () => POSITION_ORDER.filter((p) => !occupiedPositions.has(p)),
    [occupiedPositions]
  );

  const handleAddWall = useCallback(
    async (position: WallPosition) => {
      const wall = await createWall(spaceId, projectId, position);
      const updated = [...walls, wall];
      onWallsUpdate(updated);
      onWallChange(wall.id);
      setShowAddPicker(false);
    },
    [walls, spaceId, projectId, onWallsUpdate, onWallChange]
  );

  const handleDeleteWall = useCallback(
    async (wallId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const wall = walls.find((w) => w.id === wallId);
      if (!wall || wall.position === "back") return;
      if (!confirm(`Delete the ${POSITION_LABELS[wall.position]} wall?`)) return;
      await deleteWall(wallId);
      const updated = walls.filter((w) => w.id !== wallId);
      onWallsUpdate(updated);
      if (activeWallId === wallId) {
        const backWall = updated.find((w) => w.position === "back");
        if (backWall) onWallChange(backWall.id);
      }
    },
    [walls, activeWallId, onWallsUpdate, onWallChange]
  );

  return (
    <div className="h-8 border-b border-border bg-app/50 flex items-center px-4 gap-1 shrink-0">
      <span className="text-[10px] text-text-muted uppercase tracking-wider mr-2">Walls</span>
      {sortedWalls.map((wall) => (
        <button
          key={wall.id}
          onClick={() => onWallChange(wall.id)}
          className={`group flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded transition-colors ${
            activeWallId === wall.id
              ? "bg-surface text-text-primary shadow-sm"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          {POSITION_LABELS[wall.position]}
          {wall.position !== "back" && (
            <span
              onClick={(e) => handleDeleteWall(wall.id, e)}
              className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-danger transition-all ml-0.5 text-[10px]"
            >
              &times;
            </span>
          )}
        </button>
      ))}
      {availablePositions.length > 0 && (
        <>
          {showAddPicker ? (
            <div className="flex items-center gap-0.5 bg-surface rounded px-1 py-0.5">
              {availablePositions.map((pos) => (
                <button
                  key={pos}
                  onClick={() => handleAddWall(pos)}
                  className="px-2 py-0.5 text-[10px] font-medium text-text-secondary hover:text-accent hover:bg-app rounded transition-colors"
                >
                  {POSITION_LABELS[pos]}
                </button>
              ))}
              <button
                onClick={() => setShowAddPicker(false)}
                className="px-1 py-0.5 text-[10px] text-text-muted hover:text-text-secondary"
              >
                &times;
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddPicker(true)}
              className="px-2 py-0.5 text-[10px] text-text-muted hover:text-text-secondary transition-colors"
            >
              + Wall
            </button>
          )}
        </>
      )}
    </div>
  );
}

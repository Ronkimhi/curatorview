"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useProjectStore } from "@/stores/useProjectStore";
import { updateProject } from "@/db";
import { exportWallAsPNG } from "@/lib/export";

interface TopBarProps {
  projectName?: string;
  projectId?: string;
}

export function TopBar({ projectName, projectId }: TopBarProps) {
  const router = useRouter();
  const viewMode = useProjectStore((s) => s.viewMode);
  const setViewMode = useProjectStore((s) => s.setViewMode);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(projectName || "Untitled Project");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleNameSave = useCallback(async () => {
    setEditing(false);
    if (projectId && name.trim()) {
      await updateProject(projectId, { name: name.trim() });
    }
  }, [projectId, name]);

  const handleExport = useCallback(() => {
    const state = useProjectStore.getState();

    if (state.viewMode === "3d") {
      const canvas = document.querySelector("main canvas") as HTMLCanvasElement | null;
      if (!canvas) return;
      const link = document.createElement("a");
      link.download = `${name.replace(/\s+/g, "_")}_3D_Room.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      return;
    }

    exportWallAsPNG({
      wallWidthInches: state.wallWidthInches,
      wallHeightInches: state.wallHeightInches,
      wallColor: state.wallColor,
      artworksOnWall: state.artworksOnWall,
      displayUnit: state.displayUnit,
      projectName: name,
      wallName: "Wall",
    });
  }, [name]);

  return (
    <header className="h-14 border-b border-border bg-surface flex items-center px-4 justify-between shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-7 h-7 bg-accent rounded flex items-center justify-center">
            <span className="text-white text-xs font-bold">CV</span>
          </div>
          <span className="font-semibold text-sm text-text-primary tracking-tight">
            CuratorView
          </span>
        </button>

        {projectId && (
          <>
            <div className="w-px h-6 bg-border mx-1" />
            {editing ? (
              <input
                ref={inputRef}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
                autoFocus
                className="text-sm text-text-primary bg-transparent border-b border-accent outline-none px-1 py-0.5"
              />
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                {name}
              </button>
            )}
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        {projectId && (
          <div className="flex items-center bg-app rounded-md p-0.5">
            <button
              onClick={() => setViewMode("2d")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === "2d"
                  ? "bg-surface text-text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              2D Wall
            </button>
            <button
              onClick={() => setViewMode("3d")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === "3d"
                  ? "bg-surface text-text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              3D Room
            </button>
          </div>
        )}

        {projectId && (
          <>
            <div className="w-px h-6 bg-border mx-1" />
            <button
              onClick={handleExport}
              className="px-3 py-1.5 text-xs font-medium text-text-secondary border border-border rounded-md hover:bg-app transition-colors"
            >
              Export PNG
            </button>
          </>
        )}
      </div>
    </header>
  );
}

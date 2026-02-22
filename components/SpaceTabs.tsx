"use client";

import { useCallback, useState, useRef, useEffect } from "react";
import { createSpace, updateSpace, deleteSpace as deleteSpaceDB } from "@/db";
import type { Space } from "@/db/schema";

interface SpaceTabsProps {
  spaces: Space[];
  activeSpaceId: string | null;
  projectId: string;
  onSpaceChange: (spaceId: string) => void;
  onSpacesUpdate: (spaces: Space[]) => void;
}

export function SpaceTabs({
  spaces,
  activeSpaceId,
  projectId,
  onSpaceChange,
  onSpacesUpdate,
}: SpaceTabsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const handleAddSpace = useCallback(async () => {
    const letter = String.fromCharCode(65 + spaces.length);
    const name = `Space ${letter}`;
    const space = await createSpace(projectId, name);
    const updated = [...spaces, space];
    onSpacesUpdate(updated);
    onSpaceChange(space.id);
  }, [spaces, projectId, onSpacesUpdate, onSpaceChange]);

  const handleDeleteSpace = useCallback(
    async (spaceId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (spaces.length <= 1) return;
      if (!confirm("Delete this space and all its walls?")) return;
      await deleteSpaceDB(spaceId);
      const updated = spaces.filter((s) => s.id !== spaceId);
      onSpacesUpdate(updated);
      if (activeSpaceId === spaceId && updated.length > 0) {
        onSpaceChange(updated[0].id);
      }
    },
    [spaces, activeSpaceId, onSpacesUpdate, onSpaceChange]
  );

  const startRename = useCallback((space: Space, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(space.id);
    setEditName(space.name);
  }, []);

  const commitRename = useCallback(async () => {
    if (!editingId) return;
    const trimmed = editName.trim();
    if (trimmed) {
      await updateSpace(editingId, { name: trimmed });
      onSpacesUpdate(
        spaces.map((s) => (s.id === editingId ? { ...s, name: trimmed } : s))
      );
    }
    setEditingId(null);
  }, [editingId, editName, spaces, onSpacesUpdate]);

  return (
    <div className="h-9 border-b border-border bg-surface flex items-center px-4 gap-1 shrink-0">
      {spaces.map((space) => (
        <div key={space.id} className="flex items-center">
          <button
            onClick={() => onSpaceChange(space.id)}
            className={`group flex items-center gap-1 px-3 py-1 text-xs font-medium rounded transition-colors ${
              activeSpaceId === space.id
                ? "bg-app text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {editingId === space.id ? (
              <input
                ref={inputRef}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitRename();
                  if (e.key === "Escape") setEditingId(null);
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-20 text-xs bg-transparent border-b border-accent outline-none px-0 py-0"
              />
            ) : (
              <span onDoubleClick={(e) => startRename(space, e)}>
                {space.name}
              </span>
            )}
            {spaces.length > 1 && editingId !== space.id && (
              <span
                onClick={(e) => handleDeleteSpace(space.id, e)}
                className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-danger transition-all ml-0.5"
              >
                &times;
              </span>
            )}
          </button>
        </div>
      ))}
      <button
        onClick={handleAddSpace}
        className="px-2 py-1 text-xs text-text-muted hover:text-text-secondary transition-colors"
      >
        + Add Space
      </button>
    </div>
  );
}

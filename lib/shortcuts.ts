"use client";

import { useEffect } from "react";
import { useProjectStore } from "@/stores/useProjectStore";

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const state = useProjectStore.getState();
      const isMod = e.metaKey || e.ctrlKey;
      const selected = state.selectedArtworkId;

      // Undo
      if (isMod && !e.shiftKey && e.key === "z") {
        e.preventDefault();
        state.undo();
        return;
      }

      // Redo
      if (isMod && e.shiftKey && e.key === "z") {
        e.preventDefault();
        state.redo();
        return;
      }

      // Don't handle shortcuts when typing in inputs
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      // Delete selected artwork or furniture
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selected) {
          e.preventDefault();
          state.removeArtworkFromWall(selected);
          return;
        }
        if (state.selectedFurnitureId) {
          e.preventDefault();
          state.removeFurniture(state.selectedFurnitureId);
          return;
        }
      }

      // Center selected artwork
      if (e.key === "c" && !isMod && selected) {
        e.preventDefault();
        state.centerArtwork(selected);
        return;
      }

      // Nudge with arrow keys
      if (selected && e.key.startsWith("Arrow")) {
        e.preventDefault();
        const amount = e.shiftKey ? 0.1 : 0.5; // inches
        const artwork = state.artworksOnWall.find(
          (a) => a.id === selected
        );
        if (!artwork) return;

        let { xInches, yInches } = artwork;

        switch (e.key) {
          case "ArrowUp":
            yInches = Math.max(0, yInches - amount);
            break;
          case "ArrowDown":
            yInches = Math.min(
              state.wallHeightInches - artwork.heightInches,
              yInches + amount
            );
            break;
          case "ArrowLeft":
            xInches = Math.max(0, xInches - amount);
            break;
          case "ArrowRight":
            xInches = Math.min(
              state.wallWidthInches - artwork.widthInches,
              xInches + amount
            );
            break;
        }

        state.updateArtworkPosition(selected, xInches, yInches);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
}

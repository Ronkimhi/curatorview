"use client";

export function StatusBar() {
  return (
    <footer className="h-8 border-t border-border bg-surface flex items-center px-4 shrink-0">
      <div className="flex items-center gap-4 text-[11px] text-text-muted font-mono">
        <span>
          <kbd className="px-1 py-0.5 bg-app rounded text-[10px]">Arrow</kbd>{" "}
          Nudge
        </span>
        <span>
          <kbd className="px-1 py-0.5 bg-app rounded text-[10px]">Del</kbd>{" "}
          Remove
        </span>
        <span>
          <kbd className="px-1 py-0.5 bg-app rounded text-[10px]">C</kbd>{" "}
          Center
        </span>
        <span>
          <kbd className="px-1 py-0.5 bg-app rounded text-[10px]">Cmd+Z</kbd>{" "}
          Undo
        </span>
        <span>
          <kbd className="px-1 py-0.5 bg-app rounded text-[10px]">
            Cmd+Shift+Z
          </kbd>{" "}
          Redo
        </span>
      </div>
    </footer>
  );
}

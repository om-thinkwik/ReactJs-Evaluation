import { useEffect } from "react";

// A small hook to handle global keyboard shortcuts like Cmd+K or Esc
export function useKeyboardShortcut(
  key: string,
  callback: (e: KeyboardEvent) => void,
  requireCtrlOrCmd: boolean = false
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if the pressed key matches
      const isKeyMatch = e.key.toLowerCase() === key.toLowerCase();
      if (!isKeyMatch) return;

      if (requireCtrlOrCmd) {
        const hasModifier = e.ctrlKey || e.metaKey;
        
        if (hasModifier) {
          callback(e);
        }
      } else {
        // For keys without modifier like Escape, ensure ctrl/meta are not pressed
        if (!e.ctrlKey && !e.metaKey) {
          callback(e);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [key, callback, requireCtrlOrCmd]);
}

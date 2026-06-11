import { useEffect, useRef, useState } from "react";
import { useCommandPalette } from "./useCommandPalette";
import { searchCommands } from "../../commands";
import { useKeyboardShortcut } from "../../hooks/useKeyboardShortcut";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);

  // Global shortcut to open palette (Cmd+K / Ctrl+K)
  useKeyboardShortcut("k", (e) => {
    e.preventDefault();
    setOpen(true);
  }, true);


  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<Element | null>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});

  const {
    query,
    setQuery,
    results,
    status,
    highlightedIndex,
    setHighlightedIndex,
    groupedResults,
  } = useCommandPalette(open, searchCommands);

  const onClose = () => setOpen(false);

  // Focus trap and opening logic
  useEffect(() => {
    if (open) {
      // Save previously focused element to restore it later
      previousFocus.current = document.activeElement;
      
      // Reset query so old results are not preserved
      setQuery("");
      // Focus the input field right after the palette opens
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      // On close, restore the focus to where it was
      (previousFocus.current as HTMLElement)?.focus();
    }
  }, [open]);

  // Keep highlighted item in view
  useEffect(() => {
    if (!open || results.length === 0) return;
    const highlightedCmd = results[highlightedIndex];
    if (highlightedCmd) {
      const el = itemRefs.current[highlightedCmd.id];
      if (el) {
        el.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedIndex, open, results]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      // next item, wrap from last back to first
      setHighlightedIndex((prev) => (prev === results.length - 1 ? 0 : prev + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      // previous item, wrap from first back to last
      setHighlightedIndex((prev) => (prev === 0 ? results.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selectedCommand = results[highlightedIndex];
      if (selectedCommand) {
        selectedCommand.action();
        onClose();
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      e.preventDefault();
      inputRef.current?.focus();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const highlightedCommandId = results[highlightedIndex]?.id;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-between w-80 px-4 py-2.5 rounded-lg bg-white border border-neutral-200 hover:border-neutral-400 shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer"
      >
        <span className="text-sm text-neutral-400">Search commands...</span>
        <span className="flex items-center gap-1.5">
          <span className="bg-neutral-100 border border-neutral-200 text-neutral-500 text-xs rounded px-1.5 py-0.5 font-mono">
            ⌘K
          </span>
          <span className="bg-neutral-100 border border-neutral-200 text-neutral-500 text-xs rounded px-1.5 py-0.5 font-mono">
            Ctrl+K
          </span>
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-neutral-900/30 backdrop-blur-sm"
          onClick={handleBackdropClick}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            className={`w-full max-w-[560px] mx-4 bg-white border border-neutral-200 rounded-xl shadow-xl overflow-hidden transition-all duration-150 ease-out ${
              open ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 px-4 h-[52px] border-b border-neutral-100">
              <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>

              <input
                ref={inputRef}
                role="combobox"
                aria-expanded={true}
                aria-controls="cp-listbox"
                aria-activedescendant={highlightedCommandId ? `cp-option-${highlightedCommandId}` : undefined}
                type="text"
                className="flex-1 bg-transparent outline-none text-sm text-neutral-900 placeholder:text-neutral-400"
                placeholder="Search commands..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />

              {status === "loading" ? (
                <svg className="animate-spin w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="bg-neutral-100 border border-neutral-200 text-neutral-400 text-[11px] rounded px-1.5 py-0.5 font-mono">
                    ⌘K
                  </span>
                  <span className="bg-neutral-100 border border-neutral-200 text-neutral-400 text-[11px] rounded px-1.5 py-0.5 font-mono">
                    Ctrl+K
                  </span>
                  <span className="bg-neutral-100 border border-neutral-200 text-neutral-400 text-[11px] rounded px-1.5 py-0.5 font-mono">
                    esc
                  </span>
                </div>
              )}
            </div>

            {status === "empty" ? (
              <div className="px-4 py-10 text-center text-sm text-neutral-400 select-none">
                No results for "{query}"
              </div>
            ) : status === "idle" ? null : (
              <ul id="cp-listbox" role="listbox" className="max-h-[320px] overflow-y-auto py-2">
                {Object.entries(groupedResults).map(([groupName, commandsInGroup]: [string, any[]]) => (
                  <li key={groupName} role="presentation">
                    <div role="group" aria-label={groupName}>
                      <div className="px-4 py-2 pt-3 text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50/50 select-none">
                        {groupName}
                      </div>
                      <ul>
                        {commandsInGroup.map((command) => {
                          // Find index of command in the flat results array
                          const globalIndex = results.findIndex((c) => c.id === command.id);
                          const isHighlighted = globalIndex === highlightedIndex;

                          return (
                            <li
                              key={command.id}
                              id={`cp-option-${command.id}`}
                              role="option"
                              aria-selected={isHighlighted}
                              ref={(el) => {
                                itemRefs.current[command.id] = el;
                              }}
                              onClick={() => {
                                command.action();
                                onClose();
                              }}
                              onMouseEnter={() => setHighlightedIndex(globalIndex)}
                              className={`flex items-center justify-between px-4 py-2.5 cursor-pointer select-none text-sm ${
                                isHighlighted ? "bg-blue-100 text-blue-900 font-medium" : "text-neutral-500 hover:bg-neutral-50"
                              }`}
                            >
                              <span>{command.label}</span>
                              {isHighlighted && (
                                <span className="bg-white border border-neutral-200 text-neutral-400 text-[11px] rounded px-1.5 py-0.5 font-mono">
                                  enter
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-neutral-100 text-[11px] text-neutral-400">
              <div>↑↓ navigate · enter select · esc close</div>
              <div>{results.length} results</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

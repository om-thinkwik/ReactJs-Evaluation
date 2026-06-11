import { useState, useRef, useEffect, useMemo } from "react";
import type { Command } from "../../types/commands";

type PaletteState = "idle" | "loading" | "results" | "empty";

export function useCommandPalette(
  open: boolean,
  searchFn: (q: string) => Promise<Command[]>
) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Command[]>([]);
  const [status, setStatus] = useState<PaletteState>("idle");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  // We use this ref to fix the race condition for slow network requests
  const reqId = useRef(0);

  // Reset to idle state when closed or query is empty
  useEffect(() => {
    if (!open || query.trim() === "") {
      reqId.current++; // Invalidate any pending searches
      setStatus("idle");
      setResults([]);
      setHighlightedIndex(0);
    }
  }, [open, query]);

  // Handle the search logic when query changes
  useEffect(() => {
    if (!open) return;
    if (query.trim() === "") return; // handled by the other useEffect

    // Keep old results visible, but show loading spinner
    setStatus("loading");
    
    // every time user types, increment and capture the id
    const thisId = ++reqId.current;

    searchFn(query).then((matched) => {
      // inside the search callback, ignore old responses
      if (thisId !== reqId.current) return;
      
      setResults(matched);
      // Reset index to 0 when a new search completes
      setHighlightedIndex(0);
      
      // Update status based on results
      setStatus(matched.length === 0 ? "empty" : "results");
    });
  }, [query, open, searchFn]);

  // Group results by their group field dynamically
  const groupedResults = useMemo(() => {
    const groups: Record<string, Command[]> = {};
    
    // Populate the groups dynamically based on current results
    results.forEach((cmd) => {
      if (!groups[cmd.group]) {
        groups[cmd.group] = []; 
      }
      groups[cmd.group].push(cmd);
    });

    return groups;
  }, [results]);

  return {
    query,
    setQuery,
    results,
    status,
    highlightedIndex,
    setHighlightedIndex,
    groupedResults
  };
}

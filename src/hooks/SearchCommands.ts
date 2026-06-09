import { ALL_COMMANDS } from "../data";
import type { Command } from "../types/commands";

export function useSearchCommands(query: string): Promise<Command[]> {
  const delay = 150 + Math.random() * 600; // 150–750ms, varies per call
  return new Promise((resolve) => {
    setTimeout(() => {
      const q = query.trim().toLowerCase();
      const matched = ALL_COMMANDS.filter((c) => {
        const haystack = [c.label, ...(c.keywords ?? [])]
          .join(" ")
          .toLowerCase();
        return q === "" ? true : haystack.includes(q);
      });
      resolve(matched);
    }, delay);
  });
}

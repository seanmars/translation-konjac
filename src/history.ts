import { useLocalStorage } from "@raycast/utils";
import { useRef } from "react";

export interface HistoryEntry {
  id: string;
  text: string;
  translation: string;
  detectedSourceLanguage?: string;
  targetLanguage: string;
  createdAt: number;
}

const STORAGE_KEY = "history";
const MAX_ENTRIES = 100;
const NO_ENTRIES: HistoryEntry[] = [];

/** The same text and target language always give the same id, so history has no duplicates. */
export function historyId(text: string, targetLanguage: string): string {
  return `${targetLanguage}:${text}`;
}

export function useHistory() {
  const { value, setValue, removeValue, isLoading } = useLocalStorage<HistoryEntry[]>(STORAGE_KEY, NO_ENTRIES);
  const entries = value ?? NO_ENTRIES;

  // add() runs after a network request. The ref gives it the entries of the latest render.
  const latestEntries = useRef(entries);
  latestEntries.current = entries;

  return {
    entries,
    isLoading,
    /** Puts the entry first. An older entry with the same id is replaced. */
    add: (entry: HistoryEntry) =>
      setValue([entry, ...latestEntries.current.filter((item) => item.id !== entry.id)].slice(0, MAX_ENTRIES)),
    remove: (id: string) => setValue(latestEntries.current.filter((item) => item.id !== id)),
    clear: removeValue,
  };
}

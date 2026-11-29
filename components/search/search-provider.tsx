"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SearchOverlay } from "@/components/search/search-overlay";

type SearchContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openSearch: () => void;
};

const SearchContext = createContext<SearchContextValue | null>(null);

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error("useSearch must be used within SearchProvider");
  }
  return ctx;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openSearch = useCallback(() => setOpen(true), []);

  const value = useMemo(
    () => ({ open, setOpen, openSearch }),
    [open, openSearch],
  );

  return (
    <SearchContext.Provider value={value}>
      {children}
      <SearchOverlay />
    </SearchContext.Provider>
  );
}
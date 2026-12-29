import { Search, X } from "lucide-react";

import { IconButton } from "../components/ui/IconButton";

export function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div
      role="search"
      className="mb-3 flex min-h-11 items-center gap-2 rounded-full border border-outline-variant bg-card pl-4 focus-within:border-primary"
    >
      <Search aria-hidden className="size-5 shrink-0 text-on-surface-variant" />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        aria-label="Search notes"
        placeholder="Search notes"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-body-lg outline-none"
      />
      {value ? (
        <IconButton icon={X} label="Clear search" onClick={() => onChange("")} />
      ) : (
        <span className="w-4" />
      )}
    </div>
  );
}

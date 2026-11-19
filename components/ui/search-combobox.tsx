"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Type-to-filter dropdown (hand-rolled, not Radix): typing narrows the list, arrow
// keys move, Enter picks. Used for the state fields and the facility field.

export type ComboboxOption = { value: string; label: string };

// Text-field look shared by the comboboxes and plain inputs on the question
// pages. Text color is left to the caller (comboboxes dim it when empty).
export const FIELD_INPUT_CLASS = cn(
  "h-15 w-full rounded-lg border border-(--ijl-input-border) bg-white px-4",
  "font-proxima text-[16px] font-medium leading-[22.4px] placeholder:font-normal placeholder:text-(--ijl-muted)",
  "focus:outline-none focus:ring-2 focus:ring-(--ijl-accent) focus:ring-offset-2 focus:ring-offset-white"
);

interface SearchComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  placeholder: string;
  searchPlaceholder: string;
  noResultsText: string;
  clearLabel: string;
  /** Input id, so the field's visible <label htmlFor> names it for screen readers. */
  id?: string;
  /** Shown in place of the list while options are loading. */
  loading?: ReactNode;
  onValueChange: (value: string) => void;
  onClear: () => void;
}

export function SearchCombobox({
  options,
  value,
  placeholder,
  searchPlaceholder,
  noResultsText,
  clearLabel,
  id,
  loading,
  onValueChange,
  onClear,
}: SearchComboboxProps) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const filtered = q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  const selectedLabel = options.find((o) => o.value === value)?.label ?? "";

  // When open, show what the user is typing; when closed, show the selected option or empty
  const displayValue = open ? query : selectedLabel;

  function openDropdown() {
    setQuery("");
    setHighlightedIndex(-1);
    setOpen(true);
  }

  function closeDropdown() {
    setQuery("");
    setHighlightedIndex(-1);
    setOpen(false);
  }

  function handleSelect(option: ComboboxOption) {
    onValueChange(option.value);
    closeDropdown();
  }

  function handleBlur() {
    // Small delay so onMouseDown on list items fires first
    setTimeout(closeDropdown, 100);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") openDropdown();
      return;
    }
    if (e.key === "Escape") {
      closeDropdown();
      inputRef.current?.blur();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && filtered[highlightedIndex]) {
        handleSelect(filtered[highlightedIndex]);
        inputRef.current?.blur();
      }
    }
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onClear();
    closeDropdown();
  }

  return (
    <div className="relative">
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          role="combobox"
          id={id}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : undefined
          }
          value={displayValue}
          placeholder={open ? searchPlaceholder : placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlightedIndex(-1);
          }}
          onFocus={openDropdown}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={cn(
            FIELD_INPUT_CLASS,
            "pe-12",
            open || value ? "text-foreground" : "text-(--ijl-muted)"
          )}
        />
        <span className="pointer-events-none absolute end-3 flex items-center gap-1">
          {value && !open && (
            <span
              role="button"
              tabIndex={0}
              aria-label={clearLabel}
              onMouseDown={(e) => {
                e.preventDefault();
                handleClear(e as unknown as React.MouseEvent);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleClear(e as unknown as React.MouseEvent)}
              className="pointer-events-auto cursor-pointer rounded p-0.5 hover:bg-(--ijl-cta-bg)"
            >
              <X className="h-3.5 w-3.5 text-(--ijl-muted)" />
            </span>
          )}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-[#2F2E2E] transition-transform duration-150",
              open && "rotate-180"
            )}
          />
        </span>
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-md border border-(--ijl-border) bg-white shadow-md"
        >
          {loading ? (
            <li>{loading}</li>
          ) : filtered.length === 0 ? (
            <li className="px-4 py-3 font-proxima text-[14px] text-(--ijl-muted)">
              {noResultsText}
            </li>
          ) : (
            filtered.map((option, i) => (
              <li
                key={option.value}
                id={`${listboxId}-option-${i}`}
                role="option"
                aria-selected={value === option.value}
                onMouseEnter={() => setHighlightedIndex(i)}
                onMouseDown={(e) => {
                  // Prevent blur from firing before click
                  e.preventDefault();
                  handleSelect(option);
                }}
                className={cn(
                  "cursor-pointer px-4 py-3 font-proxima text-[16px] text-foreground",
                  i === highlightedIndex && "bg-(--ijl-highlight) text-white",
                  value === option.value && i !== highlightedIndex && "font-semibold"
                )}
              >
                {option.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

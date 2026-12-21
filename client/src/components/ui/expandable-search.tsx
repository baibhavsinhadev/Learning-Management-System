import { useEffect, useRef, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";

interface ExpandableSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function ExpandableSearch({
  value,
  onChange,
  placeholder = "Search...",
}: ExpandableSearchProps) {
  const [expanded, setExpanded] = useState(Boolean(value));

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isExpanded = expanded || Boolean(value);

  const openSearch = () => {
    setExpanded(true);
    inputRef.current?.focus();
  };

  const closeSearch = () => {
    onChange("");
    setExpanded(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isExpanded) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node) && !value) {
        setExpanded(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isExpanded, value]);

  return (
    <div
      ref={containerRef}
      className={`expandable-search ${isExpanded ? "is-expanded" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeSearch();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={openSearch}
        aria-label="Open search"
        aria-expanded={isExpanded}
        className="expandable-search-trigger"
      >
        <SearchIcon className="size-4" />
      </button>

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Search courses"
        tabIndex={isExpanded ? 0 : -1}
        className="expandable-search-input"
      />

      <button
        type="button"
        onClick={closeSearch}
        aria-label="Clear and close search"
        tabIndex={isExpanded ? 0 : -1}
        className="expandable-search-close"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
}

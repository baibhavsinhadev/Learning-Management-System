import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { CheckIcon, ChevronDownIcon } from "lucide-react";

import useOutsideClick from "@/hooks/use-outside-click";

import type { SelectOption } from "./floating-select";

interface CustomSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  icon?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
  align?: "start" | "end";
}

export default function CustomSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  placeholder = "Select option",
  disabled = false,
  className = "",
  id,
  name,
  align = "start",
}: CustomSelectProps<T>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listboxId = `${selectId}-listbox`;

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedOption = options.find((option) => option.value === value);
  const open = isOpen && !disabled;

  const closeSelect = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  useOutsideClick(containerRef, closeSelect, open);

  const scrollToOption = (index: number) => {
    document.getElementById(`${listboxId}-option-${index}`)?.scrollIntoView({
      block: "nearest",
    });
  };

  const activateOption = (index: number) => {
    setActiveIndex(index);

    if (index >= 0) {
      scrollToOption(index);
    }
  };

  const openSelect = () => {
    if (disabled) return;

    const selectedIndex = options.findIndex(
      (option) => option.value === value && !option.disabled,
    );

    const firstEnabledIndex = options.findIndex((option) => !option.disabled);

    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabledIndex);
    setIsOpen(true);
  };

  const handleSelect = (option: SelectOption<T>) => {
    if (option.disabled || disabled) return;

    onChange(option.value);
    closeSelect();

    triggerRef.current?.focus();
  };

  const moveActiveIndex = (direction: 1 | -1) => {
    if (!options.length) return;

    let nextIndex = activeIndex === -1 && direction === -1 ? 0 : activeIndex;

    for (let i = 0; i < options.length; i++) {
      nextIndex = (nextIndex + direction + options.length) % options.length;

      const option = options[nextIndex];
      if (option && !option.disabled) {
        activateOption(nextIndex);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();

        if (!open) {
          openSelect();
        } else {
          moveActiveIndex(event.key === "ArrowDown" ? 1 : -1);
        }

        break;

      case "Enter":
      case " ":
        event.preventDefault();

        if (!open) {
          openSelect();
        } else {
          const option = options[activeIndex];

          if (option) {
            handleSelect(option);
          }
        }

        break;

      case "Escape":
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          closeSelect();
        }

        break;

      case "Home":
        if (!open) break;

        event.preventDefault();
        activateOption(options.findIndex((option) => !option.disabled));

        break;

      case "End":
        if (!open) break;

        event.preventDefault();

        for (let i = options.length - 1; i >= 0; i--) {
          if (!options[i]?.disabled) {
            activateOption(i);
            break;
          }
        }

        break;

      case "Tab":
        closeSelect();
        break;
    }
  };

  return (
    <div ref={containerRef} className={`custom-select ${className}`}>
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}

      {/* Trigger */}
      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open && activeIndex >= 0 && options[activeIndex]
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        disabled={disabled}
        className={`custom-select-trigger ${open ? "is-open" : ""}`}
        onClick={() => (open ? closeSelect() : openSelect())}
        onKeyDown={handleKeyDown}
        onBlur={closeSelect}
      >
        <span className="custom-select-value">
          {(icon || selectedOption?.icon) && (
            <span className="custom-select-trigger-icon" aria-hidden="true">
              {icon ?? selectedOption?.icon}
            </span>
          )}

          <span className="truncate">
            {selectedOption?.label ?? placeholder}
          </span>
        </span>

        <ChevronDownIcon
          aria-hidden="true"
          className={`custom-select-chevron ${open ? "is-open" : ""}`}
        />
      </button>

      {/* Animated dropdown */}
      <div
        className={`custom-select-dropdown ${open ? "is-open" : ""} ${
          align === "end" ? "custom-select-align-end" : ""
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="custom-select-dropdown-inner">
          <div
            id={listboxId}
            role="listbox"
            aria-label={label}
            className="custom-select-options"
          >
            {options.length === 0 && (
              <p className="custom-select-empty">No options available</p>
            )}

            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = activeIndex === index;

              return (
                <div
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  tabIndex={index}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled}
                  className={`custom-select-option ${
                    isSelected ? "is-selected" : ""
                  } ${isActive ? "is-active" : ""} ${
                    option.disabled ? "is-disabled" : ""
                  }`}
                  onPointerEnter={() => {
                    if (!option.disabled) {
                      setActiveIndex(index);
                    }
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelect(option)}
                >
                  {option.icon && (
                    <span
                      className="custom-select-option-icon"
                      aria-hidden="true"
                    >
                      {option.icon}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="custom-select-option-label">{option.label}</p>

                    {option.description && (
                      <p className="custom-select-option-description">
                        {option.description}
                      </p>
                    )}
                  </div>

                  {isSelected && (
                    <CheckIcon
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-primary"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

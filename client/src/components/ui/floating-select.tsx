import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import {
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  InfoIcon,
} from "lucide-react";

import useOutsideClick from "@/hooks/use-outside-click";

export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
  icon?: ReactNode;
  description?: string;
  disabled?: boolean;
}

interface FloatingSelectProps<T extends string> {
  label: string;
  value: T | "";
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  id?: string;
  name?: string;
}

export default function FloatingSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  error,
  required = false,
  disabled = false,
  placeholder = "",
  className = "",
  id,
  name,
}: FloatingSelectProps<T>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  const labelId = `${selectId}-label`;
  const listboxId = `${selectId}-listbox`;
  const errorId = `${selectId}-error`;
  const hintId = `${selectId}-hint`;

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedOption = options.find((option) => option.value === value);

  const open = isOpen && !disabled;
  const isFloating = open || Boolean(value) || Boolean(placeholder);

  const closeSelect = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  useOutsideClick(containerRef, closeSelect, open);

  const openSelect = () => {
    if (disabled) return;

    const selectedIndex = options.findIndex(
      (option) => option.value === value && !option.disabled,
    );

    setActiveIndex(
      selectedIndex >= 0
        ? selectedIndex
        : options.findIndex((option) => !option.disabled),
    );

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
        setActiveIndex(nextIndex);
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
        } else if (activeIndex >= 0 && options[activeIndex]) {
          handleSelect(options[activeIndex]);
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
        setActiveIndex(options.findIndex((option) => !option.disabled));

        break;

      case "End":
        if (!open) break;

        event.preventDefault();

        for (let i = options.length - 1; i >= 0; i--) {
          const option = options[i];
          if (option && !option.disabled) {
            setActiveIndex(i);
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
    <div ref={containerRef} className={`floating-select ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}

      <div className="floating-field">
        {/* Select trigger */}
        <button
          ref={triggerRef}
          id={selectId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-labelledby={labelId}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          aria-activedescendant={
            open && activeIndex >= 0 && options[activeIndex]
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          disabled={disabled}
          className={`floating-select-trigger ${
            open ? "is-open" : ""
          } ${error ? "floating-select-error" : ""}`}
          onClick={() => (open ? closeSelect() : openSelect())}
          onKeyDown={handleKeyDown}
          onBlur={closeSelect}
        >
          <span className="floating-select-value">
            {selectedOption?.icon}

            <span className="truncate">
              {selectedOption?.label || placeholder}
            </span>
          </span>

          <ChevronDownIcon
            className={`floating-select-chevron ${open ? "is-open" : ""}`}
          />
        </button>

        {/* Floating label */}
        <label
          id={labelId}
          htmlFor={selectId}
          className={`floating-label floating-select-label ${
            isFloating ? "is-floating" : ""
          } ${open ? "is-active" : ""} ${error ? "is-error" : ""}`}
        >
          {label}

          {required && <span className="floating-required">*</span>}
        </label>

        {/* Animated dropdown */}
        <div
          className={`floating-select-dropdown ${open ? "is-open" : ""}`}
          aria-hidden={!open}
          inert={!open}
        >
          <div className="floating-select-dropdown-inner">
            <div
              id={listboxId}
              role="listbox"
              aria-labelledby={labelId}
              className="floating-select-options"
            >
              {options.length === 0 && (
                <p className="floating-select-empty">No options available</p>
              )}

              {options.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = activeIndex === index;

                return (
                  <div
                    key={option.value}
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    tabIndex={-1}
                    aria-selected={isSelected}
                    aria-disabled={option.disabled}
                    className={`floating-select-option ${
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
                      <span className="floating-select-option-icon">
                        {option.icon}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="floating-select-option-label">
                        {option.label}
                      </p>

                      {option.description && (
                        <p className="floating-select-option-description">
                          {option.description}
                        </p>
                      )}
                    </div>

                    {isSelected && (
                      <CheckIcon className="size-4 shrink-0 text-primary" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Validation error */}
      <div className={`floating-error-wrapper ${error ? "is-visible" : ""}`}>
        <div className="overflow-hidden">
          <p id={errorId} aria-live="polite" className="floating-error">
            {error && (
              <>
                <CircleAlertIcon className="size-3 shrink-0" />
                <span>{error}</span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Hint */}
      {hint && !error && (
        <p id={hintId} className="floating-hint">
          <InfoIcon className="mt-0.5 size-3 shrink-0" />
          <span>{hint}</span>
        </p>
      )}
    </div>
  );
}

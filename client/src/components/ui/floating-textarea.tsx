import { useId, type ComponentProps } from "react";
import { CircleAlertIcon, InfoIcon } from "lucide-react";

interface FloatingTextareaProps extends ComponentProps<"textarea"> {
  label: string;
  error?: string;
  hint?: string;
  showCount?: boolean;
}

export default function FloatingTextarea({
  label,
  error,
  hint,
  showCount = false,
  id,
  className = "",
  rows = 5,
  ...props
}: FloatingTextareaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const characterCount = String(props.value ?? "").length;

  const describedBy = [
    props["aria-describedby"],
    error ? errorId : hint ? hintId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="floating-field-wrapper">
      <div className="floating-field">
        <textarea
          {...props}
          id={inputId}
          rows={rows}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`floating-input floating-textarea ${
            error ? "floating-input-error" : ""
          } ${className}`}
        />

        <label
          htmlFor={inputId}
          className="floating-label floating-textarea-label"
        >
          {label}

          {props.required && <span className="floating-required">*</span>}
        </label>
      </div>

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

      {((hint && !error) || showCount) && (
        <div className="floating-field-footer">
          {hint && !error && (
            <p id={hintId} className="floating-hint">
              <InfoIcon className="mt-0.5 size-3 shrink-0" />
              <span>{hint}</span>
            </p>
          )}

          {showCount && (
            <span className="floating-character-count">
              {characterCount}
              {props.maxLength !== undefined && ` / ${props.maxLength}`}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

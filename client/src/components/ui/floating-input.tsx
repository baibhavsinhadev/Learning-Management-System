import { useId, type ComponentProps } from "react";
import { CircleAlertIcon, InfoIcon } from "lucide-react";

interface FloatingInputProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
  hint?: string;
}

export default function FloatingInput({
  label,
  error,
  hint,
  id,
  className = "",
  ...props
}: FloatingInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [
    props["aria-describedby"],
    error ? errorId : hint ? hintId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="floating-field-wrapper">
      <div className="floating-field">
        <input
          {...props}
          id={inputId}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`floating-input ${
            error ? "floating-input-error" : ""
          } ${className}`}
        />

        <label htmlFor={inputId} className="floating-label">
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

      {hint && !error && (
        <p id={hintId} className="floating-hint">
          <InfoIcon className="size-3 shrink-0 mt-0.5" />
          <span>{hint}</span>
        </p>
      )}
    </div>
  );
}

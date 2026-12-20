import { useId, type ComponentProps } from "react";
import { CircleAlertIcon } from "lucide-react";

interface FloatingInputProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

const FloatingInput = ({
  label,
  error,
  id,
  className = "",
  ...props
}: FloatingInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div>
      <div className="floating-field">
        <input
          {...props}
          id={inputId}
          placeholder=" "
          aria-invalid={!!error}
          aria-describedby={error ? errorId : props["aria-describedby"]}
          className={`floating-input ${
            error ? "floating-input-error" : ""
          } ${className}`}
        />

        <label htmlFor={inputId} className="floating-label">
          {label}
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
    </div>
  );
};

export default FloatingInput;

import { useEffect, useRef, useState } from "react";
import {
  LogOutIcon,
  MonitorIcon,
  SmartphoneIcon,
  XIcon,
  LoaderCircleIcon,
  CheckCircle2Icon,
  CircleIcon,
} from "lucide-react";

export type LogoutScope = "current" | "all";

interface LogoutModalProps {
  onClose: () => void;
  onConfirm: (scope: LogoutScope) => Promise<void>;
}

const LOGOUT_OPTIONS = [
  {
    value: "current",
    title: "This device only",
    description: "Sign out of your current session.",
    icon: MonitorIcon,
  },
  {
    value: "all",
    title: "All devices",
    description: "Sign out of all your active sessions.",
    icon: SmartphoneIcon,
  },
] as const;

export default function LogoutModal({ onClose, onConfirm }: LogoutModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submittingRef = useRef(false);

  const [scope, setScope] = useState<LogoutScope>("current");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleClose = () => {
    if (!submittingRef.current) {
      onClose();
    }
  };

  const handleConfirm = async () => {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setIsLoading(true);
    setError("");

    try {
      await onConfirm(scope);
      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="logout-modal-title"
      aria-describedby="logout-modal-description"
      className="logout-modal"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="logout-modal-card">
        {/* Header */}
        <div className="logout-modal-header">
          <div className="logout-modal-icon">
            <LogOutIcon className="size-6" />
          </div>

          <button
            type="button"
            aria-label="Close logout modal"
            disabled={isLoading}
            onClick={handleClose}
            className="logout-modal-close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Introduction */}
        <div className="space-y-1.5">
          <h2 id="logout-modal-title" className="logout-modal-title">
            Sign out of GreatSkills
          </h2>

          <p id="logout-modal-description" className="logout-modal-description">
            Choose how you would like to sign out of your account.
          </p>
        </div>

        {/* Logout Options */}
        <fieldset disabled={isLoading} className="logout-options">
          <legend className="sr-only">Select logout scope</legend>

          {LOGOUT_OPTIONS.map(({ value, title, description, icon: Icon }) => {
            const isSelected = scope === value;

            return (
              <label
                key={value}
                className={`logout-option ${
                  isSelected ? "logout-option-active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="logout-scope"
                  value={value}
                  checked={isSelected}
                  onChange={() => {
                    setScope(value);
                    setError("");
                  }}
                  className="sr-only"
                />

                <span className="logout-option-icon">
                  <Icon className="size-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="logout-option-title">{title}</span>

                  <span className="logout-option-description">
                    {description}
                  </span>
                </span>

                {isSelected ? (
                  <CheckCircle2Icon
                    aria-hidden="true"
                    className="size-4.5 shrink-0 text-primary"
                  />
                ) : (
                  <CircleIcon
                    aria-hidden="true"
                    className="size-4.5 shrink-0 text-zinc-300"
                  />
                )}
              </label>
            );
          })}
        </fieldset>

        {/* Error Message */}
        {error && (
          <p role="alert" className="logout-modal-error">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="logout-modal-actions">
          <button
            type="button"
            disabled={isLoading}
            onClick={handleClose}
            className="logout-cancel-button"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isLoading}
            aria-busy={isLoading}
            onClick={() => void handleConfirm()}
            className="logout-confirm-button"
          >
            {isLoading ? (
              <>
                <LoaderCircleIcon className="size-4 animate-spin" />
                Signing out...
              </>
            ) : (
              <>
                <LogOutIcon className="size-4" />

                {scope === "all" ? "Sign out everywhere" : "Sign out"}
              </>
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}

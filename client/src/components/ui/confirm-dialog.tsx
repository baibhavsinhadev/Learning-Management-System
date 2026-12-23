import { useEffect, useRef } from "react";
import { Trash2Icon, XIcon, LoaderCircleIcon } from "lucide-react";

import useScrollLock from "@/hooks/use-scroll-lock";
import useOutsideClick from "@/hooks/use-outside-click";
import useHoldToConfirm from "@/hooks/use-hold-to-confirm";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  itemName?: string;
  itemLabel?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  holdDuration?: number;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  itemName,
  itemLabel = "Selected item",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isLoading = false,
  holdDuration = 1500,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const { isHolding, startHold, cancelHold } = useHoldToConfirm({
    onConfirm,
    duration: holdDuration,
    disabled: !isOpen || isLoading,
  });

  const modalRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useScrollLock(isOpen);
  useOutsideClick(modalRef, onClose, isOpen && !isLoading);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;

    cancelRef.current?.focus();

    return () => {
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || isLoading) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div className="confirm-dialog-backdrop">
      <div
        ref={modalRef}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        aria-describedby="confirm-dialog-description"
        aria-busy={isLoading}
        className="confirm-dialog-card"
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="confirm-dialog-icon">
            <Trash2Icon className="size-5" strokeWidth={1.75} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close confirmation dialog"
            className="confirm-dialog-close"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        {/* Content */}
        <h2 className="confirm-dialog-title">{title}</h2>

        <p
          id="confirm-dialog-description"
          className="confirm-dialog-description"
        >
          {description}
        </p>

        {/* Selected item */}
        {itemName && (
          <div className="confirm-dialog-item">
            <span className="confirm-dialog-item-label">{itemLabel}</span>

            <p className="confirm-dialog-item-name">{itemName}</p>
          </div>
        )}

        {/* Actions */}
        <div className="confirm-dialog-actions">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn-confirm-cancel"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isLoading}
            aria-label={`Hold to ${confirmLabel.toLowerCase()}`}
            aria-describedby="confirm-hold-hint"
            className={`btn-confirm-danger btn-hold-confirm ${
              isHolding ? "btn-hold-confirm-active" : ""
            }`}
            style={{
              transitionDuration: `${holdDuration}ms`,
            }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;

              event.currentTarget.focus();
              event.currentTarget.setPointerCapture(event.pointerId);

              startHold();
            }}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onPointerCancel={cancelHold}
            onLostPointerCapture={cancelHold}
            onBlur={cancelHold}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();

                if (!event.repeat) startHold();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                cancelHold();
              }
            }}
          >
            {/* Animated progress fill */}
            <span
              aria-hidden="true"
              className="confirm-hold-progress"
              style={{
                transitionDuration: isHolding ? `${holdDuration}ms` : "200ms",
              }}
            />

            {/* Button content */}
            <span className="confirm-hold-content">
              {isLoading ? (
                <>
                  <LoaderCircleIcon className="size-4 animate-spin motion-reduce:animate-none" />
                  Please wait...
                </>
              ) : (
                <>
                  <Trash2Icon className="size-3.5" />

                  {isHolding ? "Keep holding..." : `Hold to ${confirmLabel}`}
                </>
              )}
            </span>
          </button>
        </div>

        <p id="confirm-hold-hint" className="confirm-hold-hint">
          Press and hold for {holdDuration / 1000} seconds to confirm.
        </p>
      </div>
    </div>
  );
}

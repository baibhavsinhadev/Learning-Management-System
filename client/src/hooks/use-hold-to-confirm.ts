import { useCallback, useEffect, useRef, useState } from "react";

interface UseHoldToConfirmOptions {
  onConfirm: () => void | Promise<void>;
  duration?: number;
  disabled?: boolean;
}

export default function useHoldToConfirm({
  onConfirm,
  duration = 1500,
  disabled = false,
}: UseHoldToConfirmOptions) {
  const [isHolding, setIsHolding] = useState(false);

  const timerRef = useRef<number | null>(null);
  const confirmedRef = useRef(false);
  const onConfirmRef = useRef(onConfirm);

  useEffect(() => {
    onConfirmRef.current = onConfirm;
  }, [onConfirm]);

  const cancelHold = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setIsHolding(false);
    confirmedRef.current = false;
  }, []);

  const startHold = useCallback(() => {
    if (disabled || timerRef.current !== null || confirmedRef.current) {
      return;
    }

    setIsHolding(true);

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      confirmedRef.current = true;

      setIsHolding(false);

      void onConfirmRef.current();
    }, duration);
  }, [disabled, duration]);

  useEffect(() => {
    if (disabled) cancelHold();
  }, [disabled, cancelHold]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    isHolding,
    startHold,
    cancelHold,
  };
}

import { useEffect, useState } from "react";

interface QueryState<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export default function useApiQuery<T>(
  queryKey: string,
  queryFn: (signal: AbortSignal) => Promise<T>,
  delay = 0,
) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<QueryState<T> | null>(null);

  const key = JSON.stringify([queryKey, revision]);

  useEffect(() => {
    const controller = new AbortController();

    const execute = async () => {
      try {
        const data = await queryFn(controller.signal);

        if (!controller.signal.aborted) {
          setState({
            key,
            data,
            error: null,
          });
        }
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setState({
            key,
            data: null,
            error:
              error instanceof Error
                ? error.message
                : "Something went wrong. Please try again.",
          });
        }
      }
    };

    const timeout = window.setTimeout(() => {
      void execute();
    }, delay);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [key, queryFn, delay]);

  const currentState = state?.key === key ? state : null;

  return {
    data: currentState?.data ?? null,
    error: currentState?.error ?? null,
    loading: currentState === null,
    refetch: () => setRevision((previous) => previous + 1),
  };
}

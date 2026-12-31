import { useCallback, useEffect, useRef } from "react";

/**
 * Wraps a refresh so it never overlaps itself: a call made while it is running
 * queues exactly one more run, so an older response cannot land last.
 * `run` starts now; `schedule` waits `delay` ms to absorb bursts of events.
 */
export function useCoalesced(task: () => Promise<unknown>, delay = 300) {
  const taskRef = useRef(task);
  useEffect(() => {
    taskRef.current = task;
  });

  const inFlight = useRef<Promise<void> | null>(null);
  const again = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const run = useCallback(() => {
    if (inFlight.current) {
      again.current = true;
      return inFlight.current;
    }
    const promise = (async () => {
      try {
        do {
          again.current = false;
          await taskRef.current();
        } while (again.current);
      } finally {
        inFlight.current = null;
      }
    })();
    inFlight.current = promise;
    return promise;
  }, []);

  const schedule = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      run().catch(() => {}); // the fallback poll retries
    }, delay);
  }, [run, delay]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { run, schedule };
}

import { useCallback, useEffect, useRef, useState } from "react";

interface RestTimerState {
  timeRemaining: number;
  totalTime: number;
  isRunning: boolean;
  isVisible: boolean;
}

interface RestTimerActions {
  start: (seconds?: number) => void;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  addTime: (seconds: number) => void;
  hide: () => void;
}

export function useRestTimer(
  defaultSeconds = 90,
): RestTimerState & RestTimerActions {
  const [state, setState] = useState<RestTimerState>({
    timeRemaining: defaultSeconds,
    totalTime: defaultSeconds,
    isRunning: false,
    isVisible: false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (state.isRunning && state.isVisible) {
      intervalRef.current = setInterval(() => {
        setState((prev) => {
          if (prev.timeRemaining <= 1) {
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
            return { ...prev, timeRemaining: 0, isRunning: false };
          }
          return { ...prev, timeRemaining: prev.timeRemaining - 1 };
        });
      }, 1000);
    } else {
      clear();
    }
    return clear;
  }, [state.isRunning, state.isVisible, clear]);

  const start = useCallback(
    (seconds?: number) => {
      const secs = seconds ?? defaultSeconds;
      setState({
        timeRemaining: secs,
        totalTime: secs,
        isRunning: true,
        isVisible: true,
      });
    },
    [defaultSeconds],
  );

  const pause = useCallback(
    () => setState((prev) => ({ ...prev, isRunning: false })),
    [],
  );

  const resume = useCallback(
    () =>
      setState((prev) =>
        prev.timeRemaining > 0 ? { ...prev, isRunning: true } : prev,
      ),
    [],
  );

  const skip = useCallback(() => {
    clear();
    setState((prev) => ({
      ...prev,
      timeRemaining: 0,
      isRunning: false,
      isVisible: false,
    }));
  }, [clear]);

  const addTime = useCallback(
    (seconds: number) =>
      setState((prev) => ({
        ...prev,
        timeRemaining: Math.max(0, prev.timeRemaining + seconds),
        totalTime: prev.totalTime + seconds,
      })),
    [],
  );

  const hide = useCallback(() => {
    clear();
    setState((prev) => ({ ...prev, isVisible: false, isRunning: false }));
  }, [clear]);

  return { ...state, start, pause, resume, skip, addTime, hide };
}

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks a brief navigation loading indicator so tapped buttons show a spinner
 * before React Navigation finishes mounting the destination screen.
 */
export function useNavLoading(navigation) {
  const [navigatingKey, setNavigatingKey] = useState(null);
  const isMountedRef = useRef(true);
  const timerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    const unsubscribe =
      typeof navigation?.addListener === "function"
        ? navigation.addListener("blur", () => {
            if (timerRef.current) {
              clearTimeout(timerRef.current);
              timerRef.current = null;
            }
            if (isMountedRef.current) {
              setNavigatingKey(null);
            }
          })
        : null;

    return () => {
      isMountedRef.current = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, [navigation]);

  const navigateWithLoading = useCallback((key, navigateFn) => {
    setNavigatingKey(key);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setNavigatingKey(null);
      }
      timerRef.current = null;
    }, 500);

    requestAnimationFrame(() => {
      if (typeof navigateFn === "function") {
        navigateFn();
      }
    });
  }, []);

  return { navigatingKey, navigateWithLoading };
}

import { useState, useEffect } from "react";

/**
 * Tracks whether the current viewport should use the Mobile App interface (< 900px)
 * or the PC Dashboard interface (>= 900px).
 */
export function useViewport(mobileBreakpoint = 900) {
  const getIsMobile = () => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < mobileBreakpoint;
  };

  const [isMobile, setIsMobile] = useState(getIsMobile);

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${mobileBreakpoint - 1}px)`);
    const updateMatch = () => {
      setIsMobile(mediaQuery.matches || window.innerWidth < mobileBreakpoint);
    };

    updateMatch();
    window.addEventListener("resize", updateMatch);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", updateMatch);
      return () => {
        window.removeEventListener("resize", updateMatch);
        mediaQuery.removeEventListener("change", updateMatch);
      };
    }
    mediaQuery.addListener(updateMatch);
    return () => {
      window.removeEventListener("resize", updateMatch);
      mediaQuery.removeListener(updateMatch);
    };
  }, [mobileBreakpoint]);

  return { isMobile };
}

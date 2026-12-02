import { useEffect, useState } from "react";

/**
 * Tracks whether the viewport has scrolled past `threshold` px using a passive listener,
 * powering the Dynamic-Island floating glass navbar morph across all pages.
 */
export default function useScrolled(threshold = 72) {
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== "undefined" ? window.scrollY > threshold : false
  );

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > threshold;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}

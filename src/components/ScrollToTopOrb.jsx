import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import "./ScrollToTopOrb.css";

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Pro-level floating honey-glass scroll-progress orb.
 * Updates SVG progress ring via DOM ref inside a passive rAF scroll listener
 * (0 React re-renders during scrolling) and lifts cleanly above mobile docks.
 */
export default function ScrollToTopOrb({ elevated = false }) {
  const btnRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (btnRef.current) {
        btnRef.current.classList.toggle("is-visible", scrollTop > 380);
      }
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - progress)}`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`scroll-top-orb ${elevated ? "is-elevated" : ""}`}
      onClick={handleClick}
      aria-label="Yukarı çık"
      title="Yukarı çık"
    >
      <svg className="scroll-top-ring" viewBox="0 0 46 46" aria-hidden="true">
        <circle className="scroll-top-track" cx="23" cy="23" r={RADIUS} />
        <circle
          ref={ringRef}
          className="scroll-top-progress"
          cx="23"
          cy="23"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <ArrowUp size={16} className="scroll-top-icon" />
    </button>
  );
}

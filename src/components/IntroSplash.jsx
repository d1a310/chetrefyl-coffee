import { useCallback, useEffect, useRef, useState } from "react";
import "./IntroSplash.css";

/**
 * 6 crisp machined Z-axis metallic-copper extrusion slices behind the front logo face,
 * giving sculpted 3D depth at silky 60fps across mobile, tablet, and desktop.
 */
const EXTRUSION_LAYERS = Array.from({ length: 6 }, (_, idx) => {
  const depth = idx + 1;
  const t = idx / 5;
  return {
    depth,
    z: `-${(depth * 1.45).toFixed(2)}px`,
    opacity: Number((0.9 - t * 0.44).toFixed(2)),
  };
});

/**
 * Full-screen opening splash featuring the real chetrefyl© logo as a
 * frameless, razor-sharp 3D extruded metallic-copper sculpture that blinks/ignites
 * rhythmically in warm studio light, then FLIP-morphs directly into the live
 * top-left navbar logo slot as the warm espresso veil dissolves.
 */
export default function IntroSplash() {
  const [phase, setPhase] = useState(() => {
    try {
      return window.sessionStorage.getItem("chetrefyl_intro_seen") ? "done" : "active";
    } catch {
      return "active";
    }
  });
  const [flightStyle, setFlightStyle] = useState(null);
  const logoRef = useRef(null);
  const phaseRef = useRef(phase);
  const isDone = phase === "done";

  const beginMorphToNavbar = useCallback(() => {
    if (phaseRef.current !== "active") return;

    const logoEl = logoRef.current;
    const targetEl = document.querySelector(".site-header .brand-logo-3d-wrap");

    if (logoEl && targetEl) {
      const fromRect = logoEl.getBoundingClientRect();
      const toRect = targetEl.getBoundingClientRect();

      if (fromRect.width > 0 && toRect.width > 0) {
        const fromCx = fromRect.left + fromRect.width / 2;
        const fromCy = fromRect.top + fromRect.height / 2;
        const toCx = toRect.left + toRect.width / 2;
        const toCy = toRect.top + toRect.height / 2;
        const dx = toCx - fromCx;
        const dy = toCy - fromCy;
        const scale = toRect.width / fromRect.width;

        setFlightStyle({
          "--fly-x": `${dx.toFixed(1)}px`,
          "--fly-y": `${dy.toFixed(1)}px`,
          "--fly-scale": scale.toFixed(4),
        });
        phaseRef.current = "morphing";
        setPhase("morphing");
        return;
      }
    }

    phaseRef.current = "exiting";
    setPhase("exiting");
  }, []);

  const skipImmediately = useCallback(() => {
    if (phaseRef.current === "done") return;
    phaseRef.current = "exiting";
    setPhase("exiting");
  }, []);

  useEffect(() => {
    if (isDone) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const morphDelay = reduced ? 360 : 1120;
    const morphTimer = window.setTimeout(() => {
      if (reduced) {
        setPhase("exiting");
      } else {
        beginMorphToNavbar();
      }
    }, morphDelay);

    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        skipImmediately();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(morphTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isDone, beginMorphToNavbar, skipImmediately]);

  useEffect(() => {
    if (phase === "morphing") {
      const finishTimer = window.setTimeout(() => {
        try {
          window.sessionStorage.setItem("chetrefyl_intro_seen", "1");
        } catch {
          // ignore private storage blocks
        }
        setPhase("done");
      }, 600);
      return () => window.clearTimeout(finishTimer);
    }
    if (phase === "exiting") {
      const finishTimer = window.setTimeout(() => {
        try {
          window.sessionStorage.setItem("chetrefyl_intro_seen", "1");
        } catch {
          // ignore private storage blocks
        }
        setPhase("done");
      }, 360);
      return () => window.clearTimeout(finishTimer);
    }
    return undefined;
  }, [phase]);

  if (isDone) return null;

  return (
    <div
      className={`intro-splash ${phase === "morphing" ? "is-morphing" : ""} ${
        phase === "exiting" ? "is-exiting" : ""
      }`}
      role="presentation"
      onClick={skipImmediately}
    >
      <div className="intro-backdrop" aria-hidden="true" />
      <div className="intro-splash-grain" aria-hidden="true" />
      <div className="intro-backglow" aria-hidden="true" />

      <div className="intro-scene" style={flightStyle || undefined}>
        {/* Frameless, razor-sharp 3D extruded chetrefyl© logo */}
        <div
          ref={logoRef}
          className="intro-logo-3d"
          aria-label="chetrefyl — işler çetrefilleşti?"
        >
          {/* Deep soft cast shadow behind the 3D sculpture */}
          <img
            src="/media/chetrefyl-logo-copper.png"
            alt=""
            aria-hidden="true"
            className="intro-logo-layer intro-logo-backshadow"
            draggable={false}
          />

          {/* 10 crisp metallic-copper 3D extrusion slices */}
          {EXTRUSION_LAYERS.map((layer) => (
            <img
              key={layer.depth}
              src="/media/chetrefyl-logo-copper.png"
              alt=""
              aria-hidden="true"
              className="intro-logo-layer intro-logo-extrude"
              style={{
                "--z": layer.z,
                "--layer-op": layer.opacity,
              }}
              draggable={false}
            />
          ))}

          {/* Separate luminous bloom halo BEHIND the front face so text edges stay 100% razor-sharp */}
          <img
            src="/media/chetrefyl-logo-cutout.png"
            alt=""
            aria-hidden="true"
            className="intro-logo-layer intro-logo-glow"
            draggable={false}
          />

          {/* Razor-sharp crisp front face */}
          <img
            src="/media/chetrefyl-logo-cutout.png"
            alt="chetrefyl© — işler çetrefilleşti?"
            className="intro-logo-layer intro-logo-face"
            draggable={false}
          />

          {/* Subtle molten-gold specular sheen sweeping across the 3D silhouette */}
          <div className="intro-logo-sheen" aria-hidden="true" />
        </div>

        {/* Floating warm ambient floor reflection synced with blinks */}
        <div className="intro-floor-glow" aria-hidden="true" />
      </div>

      <button
        type="button"
        className="intro-skip-btn"
        onClick={(e) => {
          e.stopPropagation();
          skipImmediately();
        }}
      >
        ATLA
      </button>
    </div>
  );
}

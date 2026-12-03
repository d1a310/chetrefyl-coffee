import { useEffect, useRef } from "react";
import "./ScrollCoffeePour.css";

// Inner glass chamber vertical coordinates in the 360x300 cup SVG viewBox
const CUP_VIEWBOX_H = 300;
const LIQUID_BOTTOM_Y = 248; // Empty base inside double-wall glass
const LIQUID_FULL_Y = 64;    // 100% full barista rim level

/**
 * Scroll-driven pouring espresso & filling crystal barista cup backdrop.
 * - Zero React state updates on scroll (direct SVG/DOM transforms inside auto-sleeping rAF)
 * - Zero <canvas> and zero CSS filter: blur() for locked 60–120fps on mobile & desktop
 */
export default function ScrollCoffeePour({ active = true }) {
  const columnRef = useRef(null);
  const tideRef = useRef(null);
  const streamWrapRef = useRef(null);
  const streamCoreRef = useRef(null);
  const cupWrapRef = useRef(null);
  const liquidGroupRef = useRef(null);
  const wavePathRef = useRef(null);
  const cremaPathRef = useRef(null);
  const impactGroupRef = useRef(null);
  const steamGroupRef = useRef(null);
  const readoutRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;

    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let velocity = 0;
    let wavePhase = 0;
    let maxScrollCache = 1;
    let viewportH = window.innerHeight || 800;
    let cupTopPx = viewportH - 260;
    let cupHeightPx = 240;
    let spoutExitPx = 46;

    const measureGeometry = () => {
      viewportH = window.innerHeight || 800;
      const docH = Math.max(
        document.body ? document.body.scrollHeight : 0,
        document.documentElement ? document.documentElement.scrollHeight : 0
      );
      maxScrollCache = Math.max(1, docH - viewportH);

      if (cupWrapRef.current) {
        const rect = cupWrapRef.current.getBoundingClientRect();
        if (rect.height > 0) {
          cupTopPx = rect.top;
          cupHeightPx = rect.height;
        }
      }
      spoutExitPx = window.innerWidth <= 760 ? 38 : 48;
    };

    const readScrollTarget = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      // Re-check document height cheaply in case content expanded
      const docH = document.documentElement.scrollHeight - viewportH;
      if (docH > 1) maxScrollCache = docH;
      targetProgress = Math.min(1, Math.max(0, y / maxScrollCache));
    };

    const renderFrame = () => {
      const diff = targetProgress - currentProgress;
      velocity = velocity * 0.82 + diff * 0.35;
      currentProgress += diff * 0.14;

      if (Math.abs(diff) < 0.0005 && Math.abs(velocity) < 0.0005) {
        currentProgress = targetProgress;
        velocity = 0;
      }

      // Start with a subtle 5% espresso kiss at the bottom so the pour & glass read immediately at top of page
      const fillRatio = 0.05 + currentProgress * 0.95;
      const surfaceSvgY =
        LIQUID_BOTTOM_Y - fillRatio * (LIQUID_BOTTOM_Y - LIQUID_FULL_Y);

      // Slosh wave amplitude reacts organically to scroll speed
      wavePhase += 0.22 + Math.min(0.45, Math.abs(velocity) * 14);
      const slosh = Math.max(-9, Math.min(9, velocity * 155));
      const ripple = Math.sin(wavePhase) * (1.4 + Math.min(4.5, Math.abs(velocity) * 65));

      const c1y = (surfaceSvgY + slosh + ripple).toFixed(1);
      const c2y = (surfaceSvgY - slosh - ripple).toFixed(1);
      const midY = (surfaceSvgY + ripple * 0.45).toFixed(1);
      const sY = surfaceSvgY.toFixed(1);

      // Update rising espresso body + golden tiger-crema band inside clipped glass chamber
      if (wavePathRef.current) {
        wavePathRef.current.setAttribute(
          "d",
          `M 48 ${sY} Q 114 ${c1y} 180 ${midY} T 312 ${c2y} L 312 268 L 48 268 Z`
        );
      }

      if (cremaPathRef.current) {
        const cremaThick = (9 + fillRatio * 9.5).toFixed(1);
        const botY = (surfaceSvgY + Number(cremaThick)).toFixed(1);
        const b1y = (Number(c1y) + Number(cremaThick)).toFixed(1);
        const b2y = (Number(c2y) + Number(cremaThick)).toFixed(1);
        cremaPathRef.current.setAttribute(
          "d",
          `M 48 ${sY} Q 114 ${c1y} 180 ${midY} T 312 ${c2y} L 312 ${botY} Q 246 ${b2y} 180 ${botY} T 48 ${b1y} Z`
        );
      }

      // Position impact splash rings right on the rising coffee surface
      if (impactGroupRef.current) {
        const pourFade = currentProgress > 0.985 ? 0.25 : 1;
        impactGroupRef.current.setAttribute(
          "transform",
          `translate(180, ${sY})`
        );
        impactGroupRef.current.style.opacity = `${pourFade}`;
      }

      // Stretch pouring stream from top portafilter spout straight into the rising coffee surface!
      if (streamWrapRef.current) {
        const surfaceScreenY =
          cupTopPx + (surfaceSvgY / CUP_VIEWBOX_H) * cupHeightPx;
        const streamPx = Math.max(40, surfaceScreenY - spoutExitPx + 6);
        const surgeScaleX =
          currentProgress > 0.985
            ? 0.42
            : 1 + Math.min(0.32, Math.abs(velocity) * 9);
        const streamOpacity = currentProgress > 0.992 ? 0.38 : 0.96;

        streamWrapRef.current.style.height = `${streamPx.toFixed(1)}px`;
        streamWrapRef.current.style.opacity = `${streamOpacity}`;
        if (streamCoreRef.current) {
          streamCoreRef.current.setAttribute(
            "transform",
            `translate(50, 0) scale(${surgeScaleX.toFixed(3)}, 1) translate(-50, 0)`
          );
        }
      }

      // Ambient lower backdrop espresso tide
      if (tideRef.current) {
        const tideScale = 0.1 + currentProgress * 0.9;
        tideRef.current.style.transform = `scaleY(${tideScale.toFixed(3)})`;
      }

      // Warm rising aroma steam grows richer as hot coffee fills the cup
      if (steamGroupRef.current) {
        const steamOpacity = Math.min(0.9, Math.max(0, (fillRatio - 0.22) * 1.15));
        steamGroupRef.current.style.opacity = steamOpacity.toFixed(2);
      }

      // Etched barista ml / % readout on glass
      if (readoutRef.current) {
        const ml = Math.round(fillRatio * 120);
        readoutRef.current.textContent = `${ml} ML · %${Math.round(currentProgress * 100)}`;
      }

      if (Math.abs(diff) >= 0.0005 || Math.abs(velocity) >= 0.0005) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const scheduleUpdate = () => {
      readScrollTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleResize = () => {
      measureGeometry();
      scheduleUpdate();
    };

    measureGeometry();
    readScrollTarget();
    currentProgress = targetProgress;
    rafId = window.requestAnimationFrame(renderFrame);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined" && document.documentElement) {
      resizeObserver = new ResizeObserver(() => {
        measureGeometry();
        scheduleUpdate();
      });
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="scroll-coffee-pour" aria-hidden="true">
      {/* Subtle rising espresso horizon across bottom backdrop */}
      <div className="scp-ambient-tide" ref={tideRef} />

      <div className="scp-column" ref={columnRef}>
        {/* 1. TOP BRUSHED-COPPER PORTAFILTER DOUBLE SPOUT */}
        <svg
          className="scp-spout-svg"
          viewBox="0 0 160 74"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="scpBrassBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3a1e0c" />
              <stop offset="26%" stopColor="#b87634" />
              <stop offset="50%" stopColor="#f5c97b" />
              <stop offset="74%" stopColor="#a66426" />
              <stop offset="100%" stopColor="#341a09" />
            </linearGradient>
            <linearGradient id="scpDarkCollar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#170b04" />
              <stop offset="50%" stopColor="#432310" />
              <stop offset="100%" stopColor="#140903" />
            </linearGradient>
          </defs>

          {/* Grouphead collar */}
          <path
            d="M 28 0 L 132 0 L 124 22 C 122 27 117 30 111 30 L 49 30 C 43 30 38 27 36 22 Z"
            fill="url(#scpDarkCollar)"
            stroke="rgba(255, 222, 162, 0.34)"
            strokeWidth="1"
          />
          {/* Brushed copper portafilter basket */}
          <path
            d="M 46 28 L 114 28 L 106 44 C 104 48 99 50 93 50 L 67 50 C 61 50 56 48 54 44 Z"
            fill="url(#scpBrassBody)"
          />
          {/* Central espresso extraction nozzle */}
          <path
            d="M 68 49 L 92 49 L 87 64 C 86 67 83 68 80 68 C 77 68 74 67 73 64 Z"
            fill="url(#scpBrassBody)"
          />
          {/* Glossy espresso bead emerging at nozzle tip */}
          <ellipse cx="80" cy="67" rx="7.5" ry="3.5" fill="#2c1305" />
          <ellipse cx="78" cy="66.5" rx="3.5" ry="1.4" fill="#f3b861" opacity="0.85" />
        </svg>

        {/* 2. DYNAMIC LAMINAR ESPRESSO & GOLDEN CREMA STREAM */}
        <div className="scp-stream-wrap" ref={streamWrapRef}>
          <svg
            className="scp-stream-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="scpStreamAura" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f4b659" stopOpacity="0" />
                <stop offset="50%" stopColor="#f4b659" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#f4b659" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="scpEspressoCore" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#210e04" />
                <stop offset="32%" stopColor="#5e2f11" />
                <stop offset="54%" stopColor="#d98c36" />
                <stop offset="74%" stopColor="#4a220b" />
                <stop offset="100%" stopColor="#1c0b03" />
              </linearGradient>
              <linearGradient id="scpCremaRibbon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffe3a3" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#eca446" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#ffd788" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            {/* Ambient golden-amber light column around falling stream */}
            <rect x="24" y="0" width="52" height="100" fill="url(#scpStreamAura)" />

            <g ref={streamCoreRef}>
              {/* Gravity-tapered laminar espresso stream with splash flare at cup surface */}
              <path
                d="M 40 0 C 44 26, 46.2 64, 44.5 92 L 41 100 L 59 100 L 55.5 92 C 53.8 64, 56 26, 60 0 Z"
                fill="url(#scpEspressoCore)"
              />
              {/* Animated downward golden crema specular threads */}
              <path
                className="scp-stream-sheen"
                d="M 48.2 0 Q 51.5 25 48.6 50 T 49.2 100"
                fill="none"
                stroke="url(#scpCremaRibbon)"
                strokeWidth="2.4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                className="scp-stream-sheen-alt"
                d="M 52.4 0 Q 49.2 30 51.8 62 T 50.6 100"
                fill="none"
                stroke="#fff2cf"
                strokeOpacity="0.58"
                strokeWidth="1.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          {/* Falling coffee micro-droplets */}
          <span className="scp-droplet" />
          <span className="scp-droplet scp-droplet-2" />
          <span className="scp-droplet scp-droplet-3" />
        </div>

        {/* 3. CRYSTAL DOUBLE-WALLED BARISTA GLASS CUP AT BOTTOM */}
        <div className="scp-cup-wrap" ref={cupWrapRef}>
          <svg
            className="scp-cup-svg"
            viewBox="0 0 360 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Inner borosilicate glass chamber clip path */}
              <clipPath id="scpCupInnerClip">
                <path d="M 74 56 C 74 182, 98 248, 180 248 C 262 248, 286 182, 286 56 Z" />
              </clipPath>

              <linearGradient id="scpLiquidBodyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6a3513" />
                <stop offset="28%" stopColor="#3c1b08" />
                <stop offset="72%" stopColor="#220e04" />
                <stop offset="100%" stopColor="#120702" />
              </linearGradient>

              <linearGradient id="scpLiquidSideDepth" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0f0501" stopOpacity="0.55" />
                <stop offset="24%" stopColor="#c4782c" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#000000" stopOpacity="0" />
                <stop offset="82%" stopColor="#e89f48" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0f0501" stopOpacity="0.6" />
              </linearGradient>

              <linearGradient id="scpCremaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff0c4" />
                <stop offset="36%" stopColor="#f1b457" />
                <stop offset="78%" stopColor="#bc6f22" />
                <stop offset="100%" stopColor="#6c3612" />
              </linearGradient>

              <linearGradient id="scpGlassWallGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#fff7e6" stopOpacity="0.34" />
                <stop offset="18%" stopColor="#ffe7be" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.03" />
                <stop offset="84%" stopColor="#ffdca4" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#fff5df" stopOpacity="0.32" />
              </linearGradient>

              <linearGradient id="scpSaucerGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2a1508" stopOpacity="0.7" />
                <stop offset="30%" stopColor="#c7833b" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#ffe2a6" stopOpacity="0.78" />
                <stop offset="70%" stopColor="#b9752f" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#2a1508" stopOpacity="0.7" />
              </linearGradient>

              <radialGradient id="scpFloorShadow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#140802" stopOpacity="0.76" />
                <stop offset="65%" stopColor="#241005" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#241005" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* RISING HOT AROMA STEAM WISPS */}
            <g className="scp-steam-group" ref={steamGroupRef}>
              <path
                className="scp-steam-path"
                d="M 142 46 C 132 28, 152 14, 140 -6"
                stroke="rgba(255, 240, 208, 0.44)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                className="scp-steam-path scp-steam-path-2"
                d="M 180 42 C 192 22, 168 8, 182 -14"
                stroke="rgba(255, 236, 196, 0.52)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                className="scp-steam-path scp-steam-path-3"
                d="M 218 46 C 228 28, 208 12, 220 -6"
                stroke="rgba(255, 240, 208, 0.4)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>

            {/* SAUCER & TABLE SHADOW */}
            <ellipse cx="180" cy="282" rx="142" ry="15" fill="url(#scpFloorShadow)" />
            <path
              d="M 56 266 C 84 282, 276 282, 304 266 C 282 273, 78 273, 56 266 Z"
              fill="url(#scpSaucerGrad)"
            />

            {/* BOROSILICATE GLASS HANDLE (RIGHT) */}
            <path
              d="M 286 86 C 344 86, 346 192, 272 204"
              stroke="rgba(255, 238, 204, 0.44)"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M 286 86 C 338 86, 340 188, 272 200"
              stroke="rgba(42, 20, 8, 0.48)"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* OUTER DOUBLE-WALL GLASS BODY */}
            <path
              d="M 60 48 C 60 194, 88 266, 180 266 C 272 266, 300 194, 300 48 Z"
              fill="url(#scpGlassWallGrad)"
              stroke="rgba(255, 238, 204, 0.48)"
              strokeWidth="2"
            />

            {/* INNER GLASS CHAMBER WALL */}
            <path
              d="M 74 56 C 74 182, 98 248, 180 248 C 262 248, 286 182, 286 56 Z"
              fill="rgba(24, 11, 4, 0.24)"
              stroke="rgba(255, 232, 188, 0.22)"
              strokeWidth="1.2"
            />

            {/* CLIPPED RISING ESPRESSO + GOLDEN CREMA FOAM */}
            <g clipPath="url(#scpCupInnerClip)" ref={liquidGroupRef}>
              {/* Deep roasted coffee body */}
              <path
                ref={wavePathRef}
                d="M 48 238 Q 114 238 180 238 T 312 238 L 312 268 L 48 268 Z"
                fill="url(#scpLiquidBodyGrad)"
              />
              {/* Cylindrical 3D shading across liquid */}
              <rect
                x="68"
                y="50"
                width="224"
                height="210"
                fill="url(#scpLiquidSideDepth)"
              />
              {/* Velvety golden-amber tiger crema floating on top */}
              <path
                ref={cremaPathRef}
                d="M 48 238 Q 114 238 180 238 T 312 238 L 312 248 Q 246 248 180 248 T 48 248 Z"
                fill="url(#scpCremaGrad)"
              />

              {/* Impact ripples & splash crown right where the stream plunges into the cup */}
              <g ref={impactGroupRef} transform="translate(180, 238)">
                <ellipse
                  className="scp-impact-ring"
                  cx="0"
                  cy="2"
                  rx="24"
                  ry="4.5"
                  stroke="#fff3d1"
                  strokeWidth="1.6"
                />
                <ellipse
                  className="scp-impact-ring scp-impact-ring-2"
                  cx="0"
                  cy="2"
                  rx="36"
                  ry="6.5"
                  stroke="#f6be66"
                  strokeWidth="1.2"
                />
                {/* Tiny golden crema bubbles rising near impact zone */}
                <circle className="scp-crema-bubble" cx="-18" cy="14" r="2.2" fill="#ffd98e" opacity="0.7" />
                <circle className="scp-crema-bubble scp-crema-bubble-2" cx="22" cy="18" r="1.8" fill="#ffe8b8" opacity="0.65" />
                <circle className="scp-crema-bubble scp-crema-bubble-3" cx="8" cy="24" r="2.5" fill="#f3b659" opacity="0.6" />
              </g>
            </g>

            {/* FOREGROUND SPECULAR GLASS REFLECTIONS & BARISTA SCALE (OVER LIQUID FOR REAL 3D GLASS DEPTH) */}
            <path
              d="M 80 68 C 80 166, 98 224, 136 242"
              stroke="rgba(255, 250, 240, 0.46)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M 90 74 C 90 152, 104 202, 130 222"
              stroke="rgba(255, 244, 218, 0.2)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M 278 72 C 276 158, 260 214, 230 236"
              stroke="rgba(255, 236, 196, 0.24)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Etched Barista Volume Ticks on Glass */}
            <g opacity="0.82">
              <line x1="242" y1="202" x2="254" y2="202" stroke="rgba(255,236,198,0.5)" strokeWidth="1.2" />
              <text x="236" y="204.5" textAnchor="end" className="scp-gauge-label">30</text>

              <line x1="248" y1="156" x2="262" y2="156" stroke="rgba(255,236,198,0.5)" strokeWidth="1.2" />
              <text x="242" y="158.5" textAnchor="end" className="scp-gauge-label">60</text>

              <line x1="252" y1="110" x2="266" y2="110" stroke="rgba(255,236,198,0.5)" strokeWidth="1.2" />
              <text x="246" y="112.5" textAnchor="end" className="scp-gauge-label">90</text>

              <line x1="254" y1="68" x2="270" y2="68" stroke="rgba(255,222,158,0.75)" strokeWidth="1.5" />
              <text x="248" y="70.5" textAnchor="end" className="scp-gauge-label">120 ML</text>
            </g>

            {/* Live Barista Extraction Readout */}
            <text
              ref={readoutRef}
              x="180"
              y="261"
              textAnchor="middle"
              className="scp-fill-readout"
            >
              6 ML · %0
            </text>

            {/* Glossy Top Borosilicate Rim Ellipse */}
            <ellipse
              cx="180"
              cy="48"
              rx="120"
              ry="11"
              fill="rgba(255, 244, 220, 0.08)"
              stroke="rgba(255, 242, 214, 0.62)"
              strokeWidth="2.2"
            />
            <ellipse
              cx="180"
              cy="55"
              rx="106"
              ry="8"
              stroke="rgba(255, 236, 198, 0.28)"
              strokeWidth="1.1"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

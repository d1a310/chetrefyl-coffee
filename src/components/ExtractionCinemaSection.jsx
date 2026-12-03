import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import "./ExtractionCinemaSection.css";

const LOGICAL_W = 520;
const LOGICAL_H = 600;

const EXTRACTION_STEPS = [
  {
    num: "01",
    title: "Ön Demleme · Uyanış",
    desc: "9 bar basınçla sıcak su taze kavrumla buluşur; ilk yoğun aromatik yağlar süzülür.",
    range: "0 – 20 ML",
  },
  {
    num: "02",
    title: "Kadife Gövde · Akış",
    desc: "İpeksi espresso akışı hızlanır; bitter çikolata, karamel ve kavrulmuş fındık yoğunlaşır.",
    range: "20 – 45 ML",
  },
  {
    num: "03",
    title: "Altın Krema · İmza",
    desc: "Kaplan desenli yoğun altın krema fincanın zirvesinde taçlanır; kusursuz shot tamamlanır.",
    range: "45 – 60 ML",
  },
];

// Deterministic effervescent micro-bubbles so zero allocations happen during rAF
const MICRO_BUBBLES = Array.from({ length: 64 }, (_, i) => ({
  seedX: ((i * 73) % 100) / 100,
  seedY: ((i * 41) % 100) / 100,
  radius: 0.8 + ((i * 19) % 16) * 0.1,
  speed: 0.35 + ((i * 29) % 20) * 0.035,
  alpha: 0.25 + ((i * 13) % 15) * 0.035,
}));

/**
 * Helper: horizontal radius of the inner borosilicate tasting chamber at a given y
 */
function getInnerRadiusAtY(y) {
  // Inner rim y=256 (rx=96) -> widest belly y=365 (rx=102) -> curved bottom y=476 (rx=52)
  const t = Math.max(0, Math.min(1, (y - 256) / (476 - 256)));
  if (t < 0.5) {
    const u = t / 0.5;
    return 96 + Math.sin(u * Math.PI * 0.5) * 6;
  }
  const u = (t - 0.5) / 0.5;
  return 102 - Math.pow(u, 1.85) * 52;
}

/**
 * Traces the inner double-wall tasting glass path on ctx
 */
function traceInnerCupPath(ctx, cx) {
  ctx.beginPath();
  ctx.moveTo(cx - 96, 256);
  ctx.bezierCurveTo(cx - 105, 345, cx - 102, 435, cx - 50, 470);
  ctx.quadraticCurveTo(cx, 486, cx + 50, 470);
  ctx.bezierCurveTo(cx + 102, 435, cx + 105, 345, cx + 96, 256);
  ctx.closePath();
}

/**
 * Traces the outer borosilicate crystal vessel path on ctx
 */
function traceOuterCupPath(ctx, cx) {
  ctx.beginPath();
  ctx.moveTo(cx - 110, 248);
  ctx.bezierCurveTo(cx - 120, 355, cx - 114, 456, cx - 72, 504);
  ctx.quadraticCurveTo(cx, 522, cx + 72, 504);
  ctx.bezierCurveTo(cx + 114, 456, cx + 120, 355, cx + 110, 248);
  ctx.closePath();
}

/**
 * Draws a photorealistic studio macro espresso extraction & double-wall crystal cup frame
 */
function drawExtractionFrame(ctx, progress, velocity, time) {
  const cx = LOGICAL_W * 0.5;
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  const fillRatio = 0.04 + progress * 0.96;
  const surfaceY = 468 - fillRatio * (468 - 278); // rises from 468 -> 278
  const surfaceRx = getInnerRadiusAtY(surfaceY);
  const surfaceRy = 9.5 + (1 - fillRatio) * 2.5;
  const cremaThickness = 7 + fillRatio * 22;

  // Pour intensity: ramps in immediately, stays lush through 92%, tapers cleanly into final drops at 94-100%
  const pourStrength =
    progress < 0.015
      ? 0.35 + (progress / 0.015) * 0.65
      : progress > 0.93
        ? Math.max(0, 1 - (progress - 0.93) / 0.068)
        : 1;

  // 1. STUDIO CYCLORAMA + VOLUMETRIC AMBER BACKLIGHT
  const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  bgGrad.addColorStop(0, "#120804");
  bgGrad.addColorStop(0.65, "#190b05");
  bgGrad.addColorStop(0.86, "#100603");
  bgGrad.addColorStop(1, "#090301");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  const haloIntensity = 0.32 + fillRatio * 0.16;
  const halo = ctx.createRadialGradient(cx, 360, 18, cx, 360, 255);
  halo.addColorStop(0, `rgba(226, 134, 48, ${haloIntensity})`);
  halo.addColorStop(0.45, `rgba(128, 60, 18, ${haloIntensity * 0.52})`);
  halo.addColorStop(1, "rgba(18, 8, 4, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 2. POLISHED DARK WALNUT ESPRESSO COUNTER + REALISTIC TABLE REFLECTION
  const counterY = 508;
  const counterGrad = ctx.createLinearGradient(0, counterY, 0, LOGICAL_H);
  counterGrad.addColorStop(0, "#261308");
  counterGrad.addColorStop(0.14, "#170b04");
  counterGrad.addColorStop(1, "#070301");
  ctx.fillStyle = counterGrad;
  ctx.fillRect(0, counterY, LOGICAL_W, LOGICAL_H - counterY);

  // Horizon specular edge
  const horizonLine = ctx.createLinearGradient(40, 0, LOGICAL_W - 40, 0);
  horizonLine.addColorStop(0, "rgba(255, 220, 160, 0)");
  horizonLine.addColorStop(0.5, "rgba(255, 224, 166, 0.32)");
  horizonLine.addColorStop(1, "rgba(255, 220, 160, 0)");
  ctx.fillStyle = horizonLine;
  ctx.fillRect(0, counterY, LOGICAL_W, 1.2);

  // Warm amber caustic reflection cast onto the glossy bar counter
  const tableGlow = ctx.createRadialGradient(cx, 528, 8, cx, 536, 135);
  tableGlow.addColorStop(0, `rgba(232, 148, 56, ${0.18 + fillRatio * 0.22})`);
  tableGlow.addColorStop(0.55, "rgba(96, 44, 14, 0.14)");
  tableGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.translate(cx, 528);
  ctx.scale(1.35, 0.32);
  ctx.translate(-cx, -528);
  ctx.fillStyle = tableGlow;
  ctx.beginPath();
  ctx.arc(cx, 528, 135, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Deep contact shadow directly under glass pedestal
  const contactShadow = ctx.createRadialGradient(cx, 512, 12, cx, 512, 92);
  contactShadow.addColorStop(0, "rgba(4, 1, 0, 0.88)");
  contactShadow.addColorStop(0.65, "rgba(8, 3, 1, 0.48)");
  contactShadow.addColorStop(1, "rgba(8, 3, 1, 0)");
  ctx.save();
  ctx.translate(cx, 512);
  ctx.scale(1.15, 0.18);
  ctx.translate(-cx, -512);
  ctx.fillStyle = contactShadow;
  ctx.beginPath();
  ctx.arc(cx, 512, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. MACHINED NAKED PORTAFILTER AT TOP OF STUDIO
  // Polished walnut & chrome handle extending to the right
  ctx.save();
  const handleGrad = ctx.createLinearGradient(0, 42, 0, 68);
  handleGrad.addColorStop(0, "#5c3419");
  handleGrad.addColorStop(0.35, "#8f5429");
  handleGrad.addColorStop(0.75, "#32190b");
  handleGrad.addColorStop(1, "#160a04");
  ctx.fillStyle = handleGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 80, 46);
  ctx.lineTo(LOGICAL_W + 10, 34);
  ctx.lineTo(LOGICAL_W + 10, 66);
  ctx.lineTo(cx + 80, 64);
  ctx.closePath();
  ctx.fill();

  // Chrome ferrule collar
  const ferruleGrad = ctx.createLinearGradient(0, 44, 0, 66);
  ferruleGrad.addColorStop(0, "#6d5238");
  ferruleGrad.addColorStop(0.4, "#fff1d6");
  ferruleGrad.addColorStop(0.7, "#9c7348");
  ferruleGrad.addColorStop(1, "#2a180b");
  ctx.fillStyle = ferruleGrad;
  ctx.fillRect(cx + 76, 45, 22, 20);
  ctx.restore();

  // Grouphead dark anodized housing (y=0..40)
  const headGrad = ctx.createLinearGradient(cx - 104, 0, cx + 104, 0);
  headGrad.addColorStop(0, "#0c0502");
  headGrad.addColorStop(0.22, "#2f190c");
  headGrad.addColorStop(0.46, "#57321a");
  headGrad.addColorStop(0.75, "#241208");
  headGrad.addColorStop(1, "#0a0402");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 104, 0);
  ctx.lineTo(cx + 104, 0);
  ctx.lineTo(cx + 94, 38);
  ctx.lineTo(cx - 94, 38);
  ctx.closePath();
  ctx.fill();

  // Machined solid-brass naked portafilter ring (y=38..74)
  const brassGrad = ctx.createLinearGradient(cx - 86, 0, cx + 86, 0);
  brassGrad.addColorStop(0, "#241105");
  brassGrad.addColorStop(0.18, "#8f551e");
  brassGrad.addColorStop(0.36, "#ffdca0");
  brassGrad.addColorStop(0.52, "#d18b39");
  brassGrad.addColorStop(0.74, "#683a13");
  brassGrad.addColorStop(0.88, "#e3a252");
  brassGrad.addColorStop(1, "#221004");
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 88, 38);
  ctx.lineTo(cx + 88, 38);
  ctx.lineTo(cx + 76, 72);
  ctx.quadraticCurveTo(cx, 78, cx - 76, 72);
  ctx.closePath();
  ctx.fill();

  // Specular brass rim bevel
  ctx.strokeStyle = "rgba(255, 236, 194, 0.48)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 86, 39);
  ctx.lineTo(cx + 86, 39);
  ctx.stroke();

  // Exposed bottomless filter basket & rich coalescing espresso extraction dome
  const basketGrad = ctx.createLinearGradient(cx - 58, 0, cx + 58, 0);
  basketGrad.addColorStop(0, "#1c0d04");
  basketGrad.addColorStop(0.35, "#78441a");
  basketGrad.addColorStop(0.5, "#caa26a");
  basketGrad.addColorStop(0.7, "#5e3312");
  basketGrad.addColorStop(1, "#1a0c04");
  ctx.fillStyle = basketGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 58, 72);
  ctx.quadraticCurveTo(cx, 81, cx + 58, 72);
  ctx.lineTo(cx + 50, 82);
  ctx.quadraticCurveTo(cx, 89, cx - 50, 82);
  ctx.closePath();
  ctx.fill();

  // Coalescing glossy espresso extraction cone under naked basket
  const spoutY = 83;
  const coneGrad = ctx.createRadialGradient(cx - 4, spoutY + 4, 2, cx, spoutY + 6, 36);
  coneGrad.addColorStop(0, "#f2b052");
  coneGrad.addColorStop(0.45, "#6b310e");
  coneGrad.addColorStop(1, "#1e0b03");
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 34, spoutY);
  ctx.bezierCurveTo(cx - 18, spoutY + 14, cx + 18, spoutY + 14, cx + 34, spoutY);
  ctx.closePath();
  ctx.fill();

  // 4. BACK WALL OF CRYSTAL GLASS (drawn BEFORE stream & liquid for realistic refraction)
  const backGlassGrad = ctx.createLinearGradient(cx - 112, 0, cx + 112, 0);
  backGlassGrad.addColorStop(0, "rgba(255, 244, 224, 0.16)");
  backGlassGrad.addColorStop(0.18, "rgba(255, 234, 198, 0.05)");
  backGlassGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.015)");
  backGlassGrad.addColorStop(0.82, "rgba(255, 228, 182, 0.06)");
  backGlassGrad.addColorStop(1, "rgba(255, 244, 224, 0.15)");
  traceOuterCupPath(ctx, cx);
  ctx.fillStyle = backGlassGrad;
  ctx.fill();

  // Thick solid borosilicate crystal pedestal lens glow (y=474..512)
  const baseLens = ctx.createRadialGradient(cx, 494, 4, cx, 496, 68);
  baseLens.addColorStop(0, `rgba(244, 168, 72, ${0.22 + fillRatio * 0.25})`);
  baseLens.addColorStop(0.6, "rgba(255, 236, 200, 0.12)");
  baseLens.addColorStop(1, "rgba(255, 244, 224, 0.02)");
  ctx.fillStyle = baseLens;
  ctx.beginPath();
  ctx.ellipse(cx, 494, 66, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back half of top glass rim ellipse
  ctx.strokeStyle = "rgba(255, 238, 206, 0.28)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, 248, 110, 13.5, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  // 5. VISCOUS "MOUSE-TAIL" TIGER-STRIPED ESPRESSO STREAM (Spout -> Liquid Meniscus)
  if (pourStrength > 0.04) {
    const streamEnd = surfaceY + 3;
    const steps = 44;
    const surge = 1 + Math.min(0.34, Math.abs(velocity) * 14);
    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = spoutY + u * (streamEnd - spoutY);
      // Hyperbolic gravity necking + organic viscous wave + impact flare
      const coneNeck = 19 * Math.pow(1 - u, 3.2);
      const impactFlare = u > 0.88 ? Math.pow((u - 0.88) / 0.12, 2) * 4.2 : 0;
      const wave =
        Math.sin(u * 14 - time * 9.5) * 0.55 +
        Math.cos(u * 23 - time * 6.2) * 0.3;
      const sway = Math.sin(u * Math.PI) * Math.sin(time * 2.8) * 1.1;
      const halfW =
        (4.2 + coneNeck + impactFlare + wave) * pourStrength * surge;

      leftPts.push([cx + sway - halfW, y]);
      rightPts.push([cx + sway + halfW, y]);
    }

    // Soft warm amber glow behind the pouring stream
    const streamAura = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
    streamAura.addColorStop(0, "rgba(240, 166, 68, 0)");
    streamAura.addColorStop(0.5, `rgba(240, 166, 68, ${0.18 * pourStrength})`);
    streamAura.addColorStop(1, "rgba(240, 166, 68, 0)");
    ctx.fillStyle = streamAura;
    ctx.fillRect(cx - 26, spoutY, 52, streamEnd - spoutY);

    // Core 3D cylindrical wet espresso body
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
    ctx.closePath();

    const coreGrad = ctx.createLinearGradient(cx - 12, 0, cx + 12, 0);
    coreGrad.addColorStop(0, "#140602");
    coreGrad.addColorStop(0.28, "#56250b");
    coreGrad.addColorStop(0.52, "#d88a32");
    coreGrad.addColorStop(0.76, "#3f1907");
    coreGrad.addColorStop(1, "#120501");
    ctx.fillStyle = coreGrad;
    ctx.fill();

    // Helical golden-hazelnut tiger-crema filaments flowing downward
    ctx.save();
    ctx.clip();
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = spoutY + u * (streamEnd - spoutY);
        const x =
          cx +
          Math.sin(u * 18 - time * 11 + s * 2.4) * (2.6 * pourStrength);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        s === 0
          ? `rgba(255, 214, 132, ${0.72 * pourStrength})`
          : `rgba(218, 132, 44, ${0.65 * pourStrength})`;
      ctx.lineWidth = s === 0 ? 2.1 : 1.5;
      ctx.stroke();
    }

    // Razor-sharp wet studio softbox specular highlight along left stream edge
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const [lx, ly] = leftPts[i];
      const [rx] = rightPts[i];
      const hx = lx + (rx - lx) * 0.28;
      if (i === 0) ctx.moveTo(hx, ly);
      else ctx.lineTo(hx, ly);
    }
    ctx.strokeStyle = `rgba(255, 248, 230, ${0.84 * pourStrength})`;
    ctx.lineWidth = 1.35;
    ctx.stroke();
    ctx.restore();
  } else {
    // End-of-shot glistening espresso droplets falling into the completed crema crown
    const dropCycle = (time * 1.35) % 1;
    const dropY = spoutY + 8 + dropCycle * (surfaceY - spoutY - 8);
    ctx.fillStyle = "#d98c36";
    ctx.beginPath();
    ctx.ellipse(cx, dropY, 2.8, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    ctx.arc(cx - 0.8, dropY - 1.2, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. CLIPPED 3-LAYER ESPRESSO HEART, EFFERVESCENT BUBBLES & GOLDEN CREMA INSIDE GLASS
  ctx.save();
  traceInnerCupPath(ctx, cx);
  ctx.clip();

  // Layer A: Deep roasted espresso liquid body
  const espressoVert = ctx.createLinearGradient(0, surfaceY, 0, 482);
  espressoVert.addColorStop(0, "#6b3311");
  espressoVert.addColorStop(0.18, "#381807");
  espressoVert.addColorStop(0.62, "#1c0a03");
  espressoVert.addColorStop(1, "#0d0401");
  ctx.fillStyle = espressoVert;
  ctx.fillRect(cx - 115, surfaceY, 230, 490 - surfaceY);

  // Cylindrical 3D volume shading across espresso body
  const cylShade = ctx.createLinearGradient(cx - 102, 0, cx + 102, 0);
  cylShade.addColorStop(0, "rgba(6, 2, 0, 0.65)");
  cylShade.addColorStop(0.24, "rgba(196, 110, 38, 0.14)");
  cylShade.addColorStop(0.5, "rgba(0, 0, 0, 0)");
  cylShade.addColorStop(0.8, "rgba(224, 138, 52, 0.12)");
  cylShade.addColorStop(1, "rgba(6, 2, 0, 0.68)");
  ctx.fillStyle = cylShade;
  ctx.fillRect(cx - 115, surfaceY, 230, 490 - surfaceY);

  // Layer B: Buoyant rising crema micro-pearls suspended inside the espresso
  const liquidDepth = Math.max(12, 476 - surfaceY);
  for (let i = 0; i < MICRO_BUBBLES.length; i++) {
    const b = MICRO_BUBBLES[i];
    const rise = (b.seedY - time * b.speed * 0.28) % 1;
    const normY = rise < 0 ? rise + 1 : rise;
    const by = surfaceY + 4 + normY * Math.min(liquidDepth * 0.82, 130);
    const maxR = getInnerRadiusAtY(by) - 8;
    const bx = cx + (b.seedX - 0.5) * 2 * maxR;
    ctx.fillStyle = `rgba(246, 186, 96, ${b.alpha * (1 - normY * 0.7)})`;
    ctx.beginPath();
    ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Layer C: Velvety golden-hazelnut crema collar visible through side glass wall
  const sloshTilt = Math.max(-5.5, Math.min(5.5, velocity * 95));
  const cremaSideGrad = ctx.createLinearGradient(
    0,
    surfaceY - 2,
    0,
    surfaceY + cremaThickness
  );
  cremaSideGrad.addColorStop(0, "#ffe5ad");
  cremaSideGrad.addColorStop(0.35, "#e69f42");
  cremaSideGrad.addColorStop(0.78, "#9e5519");
  cremaSideGrad.addColorStop(1, "rgba(92, 44, 14, 0)");
  ctx.fillStyle = cremaSideGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 112, surfaceY + sloshTilt);
  ctx.quadraticCurveTo(cx, surfaceY + surfaceRy, cx + 112, surfaceY - sloshTilt);
  ctx.lineTo(cx + 112, surfaceY + cremaThickness - sloshTilt);
  ctx.quadraticCurveTo(
    cx,
    surfaceY + cremaThickness + surfaceRy * 0.85,
    cx - 112,
    surfaceY + cremaThickness + sloshTilt
  );
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // 7. 3D PERSPECTIVE TOP CREMA MENISCUS ELLIPSE (TIGER-MARBLED FOAM CROWN)
  ctx.save();
  ctx.translate(cx, surfaceY);
  ctx.rotate(sloshTilt * 0.012);

  const meniscusGrad = ctx.createRadialGradient(-10, -2, 3, 0, 0, surfaceRx);
  meniscusGrad.addColorStop(0, pourStrength > 0.1 ? "#3c1907" : "#fff1c7");
  meniscusGrad.addColorStop(0.14, "#f7c772");
  meniscusGrad.addColorStop(0.42, "#d88c33");
  meniscusGrad.addColorStop(0.72, "#a85c1b");
  meniscusGrad.addColorStop(0.92, "#e8a84e");
  meniscusGrad.addColorStop(1, "#7a3d12");

  ctx.fillStyle = meniscusGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, surfaceRx, surfaceRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Concentric golden crema ripples radiating from the central pour impact
  for (let r = 0; r < 3; r++) {
    const phase = ((time * 1.15 + r * 0.33) % 1);
    const ringRx = 10 + phase * (surfaceRx - 14);
    const ringRy = (ringRx / surfaceRx) * (surfaceRy - 1.5);
    const alpha = (1 - phase) * (0.24 + pourStrength * 0.28);
    ctx.strokeStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ringRx, Math.max(1.2, ringRy), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glossy meniscus rim highlight where crema meets inner glass wall
  ctx.strokeStyle = "rgba(255, 244, 214, 0.45)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, surfaceRx - 0.8, surfaceRy - 0.5, 0, 0, Math.PI);
  ctx.stroke();
  ctx.restore();

  // Tiny golden splash crown micro-droplets right at stream impact
  if (pourStrength > 0.15) {
    for (let d = 0; d < 4; d++) {
      const p = (time * 2.6 + d * 0.25) % 1;
      const arc = Math.sin(p * Math.PI);
      const dir = d % 2 === 0 ? -1 : 1;
      const dx = cx + dir * (5 + p * (10 + d * 3));
      const dy = surfaceY - arc * (7 + (d % 2) * 4);
      ctx.fillStyle = `rgba(255, 216, 138, ${(1 - p) * 0.85 * pourStrength})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 8. FOREGROUND BOROSILICATE GLASS WALL REFLECTIONS & OPTICS
  // Outer & inner glass contour strokes
  traceOuterCupPath(ctx, cx);
  ctx.strokeStyle = "rgba(255, 238, 208, 0.38)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  traceInnerCupPath(ctx, cx);
  ctx.strokeStyle = "rgba(255, 232, 190, 0.18)";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Left studio softbox specular reflection ribbon
  ctx.save();
  const leftReflect = ctx.createLinearGradient(0, 260, 0, 488);
  leftReflect.addColorStop(0, "rgba(255, 252, 244, 0.52)");
  leftReflect.addColorStop(0.55, "rgba(255, 244, 222, 0.24)");
  leftReflect.addColorStop(1, "rgba(255, 236, 200, 0)");
  ctx.strokeStyle = leftReflect;
  ctx.lineWidth = 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 98, 268);
  ctx.bezierCurveTo(cx - 106, 350, cx - 101, 434, cx - 64, 484);
  ctx.stroke();

  // Secondary crisp inner refraction line
  ctx.strokeStyle = "rgba(255, 248, 232, 0.22)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 86, 274);
  ctx.bezierCurveTo(cx - 93, 348, cx - 89, 424, cx - 54, 464);
  ctx.stroke();

  // Right warm copper rim reflection
  const rightReflect = ctx.createLinearGradient(0, 266, 0, 484);
  rightReflect.addColorStop(0, "rgba(255, 222, 166, 0.34)");
  rightReflect.addColorStop(0.6, "rgba(236, 172, 92, 0.18)");
  rightReflect.addColorStop(1, "rgba(236, 172, 92, 0)");
  ctx.strokeStyle = rightReflect;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx + 99, 270);
  ctx.bezierCurveTo(cx + 107, 352, cx + 101, 434, cx + 65, 482);
  ctx.stroke();
  ctx.restore();

  // Subtle laser-etched barista graduation ticks on glass
  const marks = [
    { y: 410, label: "20 ML" },
    { y: 344, label: "40 ML" },
    { y: 282, label: "60 ML" },
  ];
  ctx.font = "600 8.5px Plus Jakarta Sans, sans-serif";
  ctx.textAlign = "right";
  marks.forEach((m) => {
    const passed = surfaceY <= m.y + 2;
    ctx.strokeStyle = passed
      ? "rgba(255, 224, 158, 0.78)"
      : "rgba(255, 236, 204, 0.28)";
    ctx.lineWidth = passed ? 1.4 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + 62, m.y);
    ctx.lineTo(cx + 76, m.y);
    ctx.stroke();
    ctx.fillStyle = passed
      ? "rgba(255, 232, 182, 0.88)"
      : "rgba(255, 236, 204, 0.38)";
    ctx.fillText(m.label, cx + 57, m.y + 3);
  });

  // Front half of top borosilicate rim ellipse (bright specular lip!)
  ctx.strokeStyle = "rgba(255, 246, 226, 0.72)";
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(cx, 248, 110, 13.5, 0, 0, Math.PI);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 238, 204, 0.32)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(cx, 256, 96, 11.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 9. SILKY CURLING HOT AROMA STEAM WISPS (grows as hot shot fills glass)
  if (fillRatio > 0.28) {
    const steamAlpha = Math.min(0.42, (fillRatio - 0.28) * 0.58);
    ctx.save();
    ctx.lineCap = "round";
    for (let w = 0; w < 3; w++) {
      const baseX = cx + (w - 1) * 34;
      const sway1 = Math.sin(time * 1.4 + w * 1.9) * 14;
      const sway2 = Math.cos(time * 1.1 + w * 2.3) * 18;
      const steamGrad = ctx.createLinearGradient(0, surfaceY - 10, 0, 125);
      steamGrad.addColorStop(0, "rgba(255, 242, 218, 0)");
      steamGrad.addColorStop(0.35, `rgba(255, 240, 212, ${steamAlpha})`);
      steamGrad.addColorStop(1, "rgba(255, 240, 212, 0)");
      ctx.strokeStyle = steamGrad;
      ctx.lineWidth = 5.5 - w * 0.8;
      ctx.beginPath();
      ctx.moveTo(baseX, surfaceY - 8);
      ctx.bezierCurveTo(
        baseX + sway1,
        surfaceY - 58,
        baseX - sway2,
        185,
        baseX + sway2 * 0.6,
        125
      );
      ctx.stroke();
    }
    ctx.restore();
  }
}

export default function ExtractionCinemaSection() {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const fillBarRef = useRef(null);
  const mlTextRef = useRef(null);
  const stepRefs = useRef([]);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let isVisible = false;
    let targetProgress = 0;
    let smoothProgress = 0;
    let velocity = 0;
    let lastActiveStep = -1;
    const startClock = performance.now();

    const computeScrollProgress = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      targetProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
    };

    const syncTelemetryDom = (p) => {
      if (fillBarRef.current) {
        fillBarRef.current.style.transform = `scaleX(${Math.max(0.04, p).toFixed(3)})`;
      }
      if (mlTextRef.current) {
        const ml = Math.round(2 + p * 58);
        mlTextRef.current.textContent = `${ml} ML · %${Math.round(p * 100)}`;
      }
      const nextStep = p < 0.34 ? 0 : p < 0.74 ? 1 : 2;
      if (nextStep !== lastActiveStep) {
        lastActiveStep = nextStep;
        stepRefs.current.forEach((el, idx) => {
          if (el) el.classList.toggle("is-active", idx === nextStep);
        });
      }
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const tick = (now) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      computeScrollProgress();
      const diff = targetProgress - smoothProgress;
      velocity = velocity * 0.8 + diff * 0.3;
      smoothProgress += reducedMotion ? diff : diff * 0.14;

      if (Math.abs(diff) < 0.0004) {
        smoothProgress = targetProgress;
      }

      const elapsed = reducedMotion ? 0 : (now - startClock) * 0.001;
      drawExtractionFrame(ctx, smoothProgress, velocity, elapsed);
      syncTelemetryDom(smoothProgress);

      if (!reducedMotion || Math.abs(diff) > 0.0004) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Draw initial crisp frame immediately so there is zero blank flash
    computeScrollProgress();
    smoothProgress = targetProgress;
    drawExtractionFrame(ctx, smoothProgress, 0, 0);
    syncTelemetryDom(smoothProgress);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry && entry.isIntersecting);
        if (isVisible) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "180px 0px" }
    );
    observer.observe(track);

    const onScroll = () => {
      if (reducedMotion && isVisible) startLoop();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      className="extraction-cinema-track"
      ref={trackRef}
      aria-label="Sinematik Espresso Ekstraksiyon Stüdyosu"
    >
      <div className="extraction-cinema-sticky">
        <div className="extraction-cinema-inner">
          {/* LEFT: EDITORIAL STORY & LIVE EXTRACTION CHAPTERS */}
          <div className="extraction-copy-col">
            <span className="extraction-kicker">
              <i className="extraction-kicker-dot" aria-hidden="true" />
              01 · LIVE EXTRACTION ATELIER
            </span>

            <h2 className="extraction-heading">
              Damla damla
              <br />
              <em>altın krema.</em>
            </h2>

            <p className="extraction-lead">
              Ekranı aşağı kaydırdıkça 9 bar basınçla süzülen taze kavrulmuş
              espressonun çift cidarlı tadım kadehinde katman katman yükselişini
              ve kaplan desenli kremasını canlı izle.
            </p>

            <div className="extraction-steps">
              {EXTRACTION_STEPS.map((step, idx) => (
                <div
                  key={step.num}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  className={`extraction-step-card ${idx === 0 ? "is-active" : ""}`}
                >
                  <span className="extraction-step-num">{step.num}</span>
                  <div className="extraction-step-body">
                    <strong>{step.title}</strong>
                    <p>{step.desc}</p>
                  </div>
                  <span className="extraction-step-range">{step.range}</span>
                </div>
              ))}
            </div>

            <div className="extraction-telemetry">
              <div className="extraction-telemetry-top">
                <div className="extraction-metrics-inline">
                  <span>
                    BASINÇ <b>9.0 BAR</b>
                  </span>
                  <span>
                    ISI <b>93°C</b>
                  </span>
                </div>
                <strong className="extraction-live-ml" ref={mlTextRef}>
                  2 ML · %0
                </strong>
              </div>

              <div className="extraction-progress-rail" aria-hidden="true">
                <span className="extraction-progress-fill" ref={fillBarRef} />
              </div>

              <div className="extraction-footer-row">
                <span className="extraction-scroll-hint">
                  KAYDIRDIKÇA KADEH DOLAR
                </span>
                <a href="/lab" className="extraction-lab-cta">
                  <span>Kendi harmanını 3D Lab&apos;de yarat</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT: MACRO STUDIO FLUID EXTRACTION STAGE */}
          <div className="extraction-stage-col">
            <div className="extraction-studio-frame">
              <canvas
                ref={canvasRef}
                className="extraction-canvas"
                aria-hidden="true"
              />
              <span className="extraction-frame-badge">
                NAKED PORTAFILTER · DOUBLE SHOT
              </span>
              <span className="extraction-frame-corner">
                CHETREFYL© MACRO STUDIO
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

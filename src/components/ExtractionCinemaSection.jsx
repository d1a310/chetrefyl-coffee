import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import "./ExtractionCinemaSection.css";

const EMPTY_PLATE_SRC = "/media/extraction-empty.jpg";
const FULL_PLATE_SRC = "/media/extraction-full.jpg";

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

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Dual-Plate Hasselblad Studio Photo + Real-Time PBR Viscous Espresso Stream & Rising Cellular Crema Shader
const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform sampler2D uEmptyTex;
uniform sampler2D uFullTex;
uniform float uProgress;
uniform float uVelocity;
uniform float uTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03;
    a *= 0.5;
  }
  return v;
}

// Analytical inner double-wall chamber half-width measured directly from the 896x1200 studio plate
float innerCupHalfWidth(float y) {
  float t = clamp((y - 0.566) / (0.846 - 0.566), 0.0, 1.0);
  return mix(0.196, 0.072, pow(t, 2.15));
}

void main() {
  vec2 uv = vUv;
  vec3 emptyCol = texture2D(uEmptyTex, uv).rgb;
  vec3 fullCol  = texture2D(uFullTex, uv).rgb;

  // Fill level maps scroll 0..1 -> rising meniscus from bottom of inner chamber (0.834) up to full rim (0.5685)
  float fill = 0.035 + clamp(uProgress, 0.0, 1.0) * 0.965;
  float baseSurfaceY = mix(0.834, 0.5685, fill);

  // Pouring strength: immediate extraction start, rich steady shot through 93%, graceful final drip finish 93..100%
  float pourStrength = smoothstep(0.0, 0.012, uProgress + 0.006) * (1.0 - smoothstep(0.925, 0.992, uProgress));
  float surge = 1.0 + clamp(abs(uVelocity) * 14.0, 0.0, 0.34);

  // Organic sloshing meniscus wave driven by scroll velocity & pour impact
  float dxCup = uv.x - 0.498;
  float slosh = clamp(uVelocity * 0.22, -0.011, 0.011) * (dxCup * 4.5);
  float impactRipple = sin(abs(dxCup) * 95.0 - uTime * 8.5) * exp(-abs(dxCup) * 18.0) * 0.0022 * pourStrength;
  float gentleWave = sin(uv.x * 26.0 + uTime * 3.4) * 0.0009 * (0.4 + pourStrength);
  float surfaceY = baseSurfaceY + slosh + impactRipple + gentleWave;

  // Photographic difference mask guarantees 0% bleed into the outer double-wall air gap!
  float photoDiff = length(fullCol - emptyCol);
  float halfW = innerCupHalfWidth(uv.y);
  float analyticChamber = (1.0 - smoothstep(halfW - 0.006, halfW + 0.008, abs(dxCup)))
                        * smoothstep(0.556, 0.568, uv.y)
                        * (1.0 - smoothstep(0.840, 0.854, uv.y));
  float chamberMask = analyticChamber * smoothstep(0.025, 0.095, photoDiff + 0.035 * step(0.62, uv.y));

  vec3 col = emptyCol;

  // 1. RISING REAL PHOTOGRAPHED ESPRESSO & CELLULAR GOLDEN TIGER-CREMA
  if (chamberMask > 0.001 && uv.y >= surfaceY - 0.004) {
    float liquidMask = smoothstep(surfaceY - 0.0025, surfaceY + 0.0025, uv.y) * chamberMask;
    float cremaThick = mix(0.019, 0.0545, fill);

    vec3 liquidSample;
    if (uv.y < surfaceY + cremaThick) {
      // Remap the real photographed cellular golden crema band (y = 0.5685..0.6230 in uFullTex)
      // onto the current rising meniscus height so real photographic micro-foam rises smoothly!
      float tCrema = clamp((uv.y - surfaceY) / cremaThick, 0.0, 1.0);
      float fullCremaY = mix(0.5685, 0.6230, tCrema);
      float widthScale = 0.194 / max(0.075, halfW);
      float swirl = (fbm(vec2(uv.x * 22.0, tCrema * 8.0 - uTime * 0.55)) - 0.5) * 0.014 * pourStrength * (1.0 - tCrema);
      float fullCremaX = clamp(0.498 + dxCup * widthScale + swirl, 0.306, 0.690);
      liquidSample = texture2D(uFullTex, vec2(fullCremaX, fullCremaY)).rgb;

      // Central golden crema brightening & concentric ripple sheen where the hot espresso plunges in
      float centerGlow = exp(-abs(dxCup) * 26.0) * (1.0 - tCrema) * 0.24 * pourStrength;
      liquidSample += vec3(0.95, 0.68, 0.30) * centerGlow;
    } else {
      // Deep Italian espresso heart directly from the pixel-matched full photograph
      liquidSample = fullCol;
    }

    // Preserve real studio foreground glass reflections from the empty crystal plate
    float emptyGlassLuma = dot(emptyCol, vec3(0.299, 0.587, 0.114));
    vec3 preservedGlassSpec = max(vec3(0.0), emptyCol - vec3(0.11)) * smoothstep(0.14, 0.45, emptyGlassLuma) * 0.42;
    vec3 combinedLiquid = liquidSample + preservedGlassSpec;

    // Crisp warm golden meniscus rim highlight right along the liquid-glass contact line
    float meniscusLine = exp(-pow((uv.y - surfaceY) / 0.0024, 2.0)) * chamberMask;
    combinedLiquid += vec3(0.88, 0.62, 0.28) * meniscusLine * 0.28;

    col = mix(col, combinedLiquid, liquidMask);
  }

  // 2. COALESCING PRE-INFUSION ESPRESSO DOME ON NAKED PORTAFILTER MESH (y = 0.298..0.318)
  float spoutX = 0.498;
  float spoutY = 0.305;
  if (uv.y > 0.295 && uv.y < 0.332 && abs(uv.x - spoutX) < 0.095) {
    float domeRx = 0.048 * (0.45 + 0.55 * pourStrength);
    float domeH = 0.013 * (0.4 + 0.6 * pourStrength);
    float normX = (uv.x - spoutX) / max(0.008, domeRx);
    float domeBot = spoutY + domeH * max(0.0, 1.0 - normX * normX);
    if (abs(normX) < 1.0 && uv.y >= spoutY - 0.003 && uv.y <= domeBot) {
      float domeMask = (1.0 - smoothstep(domeBot - 0.002, domeBot + 0.002, uv.y))
                     * smoothstep(spoutY - 0.003, spoutY + 0.003, uv.y)
                     * (1.0 - smoothstep(0.72, 1.0, abs(normX)));
      float spec = pow(max(0.0, 1.0 - length(vec2(normX + 0.28, (uv.y - spoutY) / max(0.003, domeH) - 0.45))), 4.0);
      vec3 domeCol = mix(vec3(0.11, 0.04, 0.01), vec3(0.76, 0.44, 0.14), 0.35 + 0.45 * (1.0 - abs(normX)));
      domeCol += vec3(1.0, 0.88, 0.66) * spec * 0.65;
      col = mix(col, domeCol, domeMask);
    }
  }

  // 3. 3D RAY-SHADED VISCOUS "MOUSE-TAIL" ESPRESSO & TIGER-CREMA POURING STREAM
  float streamTop = spoutY + 0.004;
  float streamBot = surfaceY + 0.004;
  if (pourStrength > 0.02 && uv.y >= streamTop && uv.y <= streamBot) {
    float u = clamp((uv.y - streamTop) / max(0.01, streamBot - streamTop), 0.0, 1.0);

    // Physical Plateau-Rayleigh / gravity-accelerated viscous taper
    float coneNeck = 0.026 * pow(1.0 - u, 3.4);
    float entryFlare = smoothstep(0.90, 1.0, u) * 0.0045;
    float microWave = (sin(u * 22.0 - uTime * 11.5) * 0.0007 + cos(u * 37.0 - uTime * 7.8) * 0.0004);
    float sway = sin(u * 3.14159) * sin(uTime * 2.6) * 0.0016;

    float streamCenter = spoutX + sway;
    float streamHalfW = (0.0056 + coneNeck + entryFlare + microWave) * pourStrength * surge;
    float dist = abs(uv.x - streamCenter);

    if (dist < streamHalfW + 0.003) {
      float innerEdge = max(0.0, streamHalfW - 0.0012);
      float alpha = 1.0 - smoothstep(innerEdge, streamHalfW + 0.0018, dist);
      // Fade bottom tip smoothly into the crema foam impact vortex
      alpha *= 1.0 - smoothstep(0.96, 1.0, u) * 0.45;

      // 3D cylindrical surface normal + helical fluid striations
      float nx = clamp((uv.x - streamCenter) / max(0.0008, streamHalfW), -0.98, 0.98);
      float spiral = fbm(vec2(nx * 3.2 + sin(u * 16.0 - uTime * 10.5) * 0.65, u * 18.0 - uTime * 4.2));
      float nz = sqrt(max(0.02, 1.0 - nx * nx));
      vec3 N = normalize(vec3(nx + (spiral - 0.5) * 0.28, -0.08, nz));

      // Beer-Lambert syrupy roasted espresso + golden crema veins
      vec3 darkCore = vec3(0.07, 0.022, 0.006);
      vec3 amberMid = vec3(0.46, 0.21, 0.06);
      vec3 cremaVein = vec3(0.89, 0.59, 0.22);

      vec3 streamCol = mix(darkCore, amberMid, pow(nz, 1.5) * 0.72);
      float veinMask = smoothstep(0.46, 0.74, spiral) * (0.45 + 0.55 * nz);
      streamCol = mix(streamCol, cremaVein, veinMask * 0.68);

      // Studio keylight speculars matching the brushed-brass left & right studio lights in the photo!
      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 L_left = normalize(vec3(-0.62, 0.22, 0.75));
      vec3 L_right = normalize(vec3(0.68, 0.15, 0.72));
      float specLeft = pow(max(0.0, dot(reflect(-L_left, N), V)), 78.0);
      float specRight = pow(max(0.0, dot(reflect(-L_right, N), V)), 48.0);
      float fresnel = pow(1.0 - nz, 3.2);

      streamCol += vec3(1.0, 0.93, 0.78) * specLeft * 0.92;
      streamCol += vec3(0.96, 0.68, 0.34) * specRight * 0.42;
      streamCol += vec3(0.75, 0.45, 0.16) * fresnel * 0.24;

      col = mix(col, streamCol, alpha);
    }
  }

  // End-of-shot glistening espresso droplet when cup reaches 93..100%
  if (uProgress > 0.925 && uProgress < 0.998) {
    float dropT = fract(uTime * 1.45);
    float dropY = mix(spoutY + 0.015, surfaceY - 0.006, dropT * dropT);
    vec2 dVec = vec2((uv.x - spoutX) * 1.35, uv.y - dropY);
    float dR = length(dVec);
    if (dR < 0.0075) {
      float dMask = 1.0 - smoothstep(0.0045, 0.0075, dR);
      vec3 dCol = mix(vec3(0.18, 0.07, 0.02), vec3(0.92, 0.62, 0.24), 1.0 - smoothstep(0.0, 0.006, dR));
      dCol += vec3(1.0, 0.94, 0.8) * (1.0 - smoothstep(0.0, 0.003, length(dVec + vec2(0.0018, 0.0018))));
      col = mix(col, dCol, dMask);
    }
  }

  // 4. SUBTLE VOLUMETRIC HOT AROMA STEAM ABOVE GLASS RIM AS SHOT COMPLETES
  float steamStrength = smoothstep(0.38, 0.95, fill) * 0.16;
  if (steamStrength > 0.002 && uv.y > 0.33 && uv.y < 0.57 && abs(dxCup) < 0.22) {
    float vertFade = (1.0 - smoothstep(0.49, 0.565, uv.y)) * smoothstep(0.33, 0.44, uv.y);
    float horizFade = exp(-pow(dxCup / 0.115, 2.0));
    vec2 steamUv = vec2(uv.x * 6.5 + sin(uv.y * 9.0 - uTime * 0.65) * 0.35, uv.y * 5.2 + uTime * 0.48);
    float vapor = smoothstep(0.38, 0.82, fbm(steamUv));
    col += vec3(0.98, 0.90, 0.78) * vapor * vertFade * horizFade * steamStrength;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createPhotoTexture(gl, image) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return tex;
}

export default function ExtractionCinemaSection() {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const fillBarRef = useRef(null);
  const mlTextRef = useRef(null);
  const stepRefs = useRef([]);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return undefined;

    let disposed = false;
    let rafId = 0;
    let isVisible = false;
    let targetProgress = 0;
    let smoothProgress = 0;
    let velocity = 0;
    let lastActiveStep = -1;
    let gl = null;
    let program = null;
    let buffer = null;
    let emptyTex = null;
    let fullTex = null;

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

    // Load both pixel-matched studio plates (Empty + Full) in parallel
    const loadImg = (src) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    let startLoop = () => {};
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    Promise.all([loadImg(EMPTY_PLATE_SRC), loadImg(FULL_PLATE_SRC)])
      .then(([emptyImg, fullImg]) => {
        if (disposed) return;

        gl =
          canvas.getContext("webgl2", {
            alpha: false,
            antialias: false,
            powerPreference: "high-performance",
          }) ||
          canvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            powerPreference: "high-performance",
          });

        if (!gl) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.min(896, Math.round(448 * dpr));
        canvas.height = Math.min(1200, Math.round(600 * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        if (!vs || !fs) return;

        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

        gl.useProgram(program);

        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );

        const posLoc = gl.getAttribLocation(program, "aPos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        emptyTex = createPhotoTexture(gl, emptyImg);
        fullTex = createPhotoTexture(gl, fullImg);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, emptyTex);
        gl.uniform1i(gl.getUniformLocation(program, "uEmptyTex"), 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, fullTex);
        gl.uniform1i(gl.getUniformLocation(program, "uFullTex"), 1);

        const uProgressLoc = gl.getUniformLocation(program, "uProgress");
        const uVelocityLoc = gl.getUniformLocation(program, "uVelocity");
        const uTimeLoc = gl.getUniformLocation(program, "uTime");

        const startClock = performance.now();

        const renderGlFrame = (now) => {
          const elapsed = reducedMotion ? 0 : (now - startClock) * 0.001;
          gl.uniform1f(uProgressLoc, smoothProgress);
          gl.uniform1f(uVelocityLoc, velocity);
          gl.uniform1f(uTimeLoc, elapsed);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        };

        const tick = (now) => {
          if (disposed || !isVisible) {
            rafId = 0;
            return;
          }

          computeScrollProgress();
          const diff = targetProgress - smoothProgress;
          velocity = velocity * 0.82 + diff * 0.32;
          smoothProgress += reducedMotion ? diff : diff * 0.14;

          if (Math.abs(diff) < 0.0004) {
            smoothProgress = targetProgress;
          }

          renderGlFrame(now);
          syncTelemetryDom(smoothProgress);

          if (!reducedMotion || Math.abs(diff) > 0.0004) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            rafId = 0;
          }
        };

        startLoop = () => {
          if (!rafId && isVisible && !disposed) {
            rafId = window.requestAnimationFrame(tick);
          }
        };

        computeScrollProgress();
        smoothProgress = targetProgress;
        renderGlFrame(performance.now());
        syncTelemetryDom(smoothProgress);
        setWebglReady(true);

        if (isVisible) startLoop();
      })
      .catch(() => {
        // Fallback image stays visible gracefully
      });

    computeScrollProgress();
    syncTelemetryDom(targetProgress);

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
      { rootMargin: "220px 0px" }
    );
    observer.observe(track);

    const onScroll = () => {
      computeScrollProgress();
      if (!gl) syncTelemetryDom(targetProgress);
      else if (reducedMotion && isVisible) startLoop();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (gl) {
        if (emptyTex) gl.deleteTexture(emptyTex);
        if (fullTex) gl.deleteTexture(fullTex);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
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
              espressonun çift cidarlı kristal kadehte katman katman yükselişini
              ve gerçek kaplan desenli kremasını canlı izle.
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

          {/* RIGHT: HASSELBLAD DUAL-PLATE + WEBGL2 FLUID SHADER STAGE */}
          <div className="extraction-stage-col">
            <div className="extraction-studio-frame">
              {!webglReady && (
                <img
                  src={EMPTY_PLATE_SRC}
                  alt=""
                  className="extraction-fallback-img"
                  aria-hidden="true"
                />
              )}
              <canvas
                ref={canvasRef}
                className="extraction-canvas"
                aria-hidden="true"
              />
              <span className="extraction-frame-badge">
                NAKED PORTAFILTER · 60 ML SHOT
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

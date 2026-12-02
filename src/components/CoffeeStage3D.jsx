import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import * as THREE from "three";
import StudioLighting from "./stage3d/StudioLighting";
import {
  CoffeeLeaves,
  JuteSack,
  SteamingCoffeeMug,
  SteamWisps,
  VintageHandGrinder,
  WoodenTable,
} from "./stage3d/StudioProps";
import PourSimulation from "./stage3d/PourSimulation";
import {
  createCoffeeBeanVariants,
  createGroundCoffeeGeometry,
} from "./stage3d/textures";
import GlbAsset from "./stage3d/GlbAsset";
import "./CoffeeStage3D.css";

const CAMERA_PRESETS = {
  studio: {
    label: "Stüdyo",
    pos: [0.05, 0.41, 4.92],
    target: [0.02, -0.18, 0.0],
    sway: 0.045,
  },
  macro: {
    label: "Yakın",
    pos: [0.56, 0.28, 3.02],
    target: [0.1, -0.38, 0.14],
    sway: 0.022,
  },
  top: {
    label: "Üstten",
    pos: [0.06, 2.48, 2.38],
    target: [0.0, -0.76, 0.14],
    sway: 0.018,
  },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

/**
 * Safely checks whether the current device/browser can initialize a WebGL context
 * without throwing inside restricted mobile in-app WebViews.
 */
function detectWebGLSupport() {
  if (typeof window === "undefined" || typeof document === "undefined") return true;
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("experimental-webgl");
    if (!gl) return false;
    const loseExt = gl.getExtension("WEBGL_lose_context");
    if (loseExt) loseExt.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Luxury visual studio fallback when WebGL is disabled or temporarily unavailable,
 * so mobile users can still build & order their custom blend without disruption.
 */
function StageLuxuryFallback({ totalGrams = 0, mode = "beans", onRetry = null }) {
  return (
    <div className="stage-fallback">
      <img
        src="/media/catalog/single-origin.jpg"
        alt="chetrefyl© kahve stüdyosu"
        className="stage-fallback-img"
      />
      <div className="stage-fallback-scrim" />
      <div className="stage-fallback-content">
        <span>CHETREFYL© BLEND STUDIO</span>
        <strong>
          {totalGrams > 0
            ? `${totalGrams} gr ${mode === "beans" ? "Kavrulmuş Çekirdek" : "Taze Öğütülmüş"} Harman Hazır`
            : "Harmanını Aşağıdan Oluştur"}
        </strong>
        <p>
          Bu cihazda 3D hızlandırma şu an pasif; kahvelerini seçerek özel harmanını
          sorunsuzca sepete ekleyebilirsin.
        </p>
        {onRetry && (
          <button type="button" className="stage-fallback-btn" onClick={onRetry}>
            3D Stüdyoyu Yeniden Dene
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Graceful error boundary if WebGL fails unexpectedly during render.
 */
class StageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("[CoffeeStage3D]", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <StageLuxuryFallback
          totalGrams={this.props.totalGrams}
          mode={this.props.mode}
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}

/**
 * Smooth cinematic studio camera controller with selectable preset views
 * (Stüdyo / Yakın / Üstten), aspect-aware framing for narrow phones, wide compact
 * mobile stages, tablets & desktops, subtle pour-time focus pull, and immediate
 * yield on desktop Orbit drag.
 */
function CinematicCameraRig({ controlsRef, cameraPreset = "studio", isPouring = false }) {
  const userInteractingRef = useRef(false);
  const startTimeRef = useRef(null);

  useEffect(() => {
    userInteractingRef.current = false;
  }, [cameraPreset]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const onStart = () => {
      userInteractingRef.current = true;
    };
    controls.addEventListener("start", onStart);
    return () => {
      controls.removeEventListener("start", onStart);
    };
  }, [controlsRef]);

  useFrame((state, delta) => {
    if (userInteractingRef.current) return;
    const elapsed = state.clock.getElapsedTime();
    if (startTimeRef.current === null) startTimeRef.current = elapsed;
    const t = elapsed - startTimeRef.current;

    const preset = CAMERA_PRESETS[cameraPreset] || CAMERA_PRESETS.studio;
    const aspect = state.size.width / Math.max(1, state.size.height);

    // Adapt seamlessly for tall portrait viewports AND wide short sticky phone stages
    const portraitScale = aspect < 1.35 ? Math.min(1.52, 1.35 / Math.max(0.62, aspect)) : 1;
    const wideScale = aspect > 1.72 ? Math.min(1.16, aspect / 1.72) : 1;
    const aspectScale = Math.max(portraitScale, wideScale);

    const pushProgress = Math.min(1, t / 3.6);
    const introOffset = cameraPreset === "studio" ? 1 - Math.pow(1 - pushProgress, 3) : 1;
    const pourZoom = isPouring && cameraPreset === "studio" ? -0.2 : 0;

    const baseZ =
      (preset.pos[2] + (1 - introOffset) * 0.38 + pourZoom) *
      (cameraPreset === "top" ? Math.min(1.24, aspectScale) : aspectScale);
    const baseY =
      preset.pos[1] +
      (1 - introOffset) * 0.05 +
      (cameraPreset === "studio" ? (portraitScale - 1) * 0.22 : 0);

    const swayX = preset.pos[0] + Math.sin(t * 0.34) * preset.sway;
    const swayY = baseY + Math.cos(t * 0.27) * (preset.sway * 0.35);

    const smooth = 1 - Math.exp(-Math.min(delta, 0.05) * 4.4);

    _targetPos.set(swayX, swayY, baseZ);
    state.camera.position.lerp(_targetPos, smooth);

    if (controlsRef.current) {
      _targetLook.set(preset.target[0], preset.target[1], preset.target[2]);
      controlsRef.current.target.lerp(_targetLook, smooth);
      controlsRef.current.update();
    }
  });

  return null;
}

/**
 * Loads the optimized scanned coffee_bean_opt.glb mesh & photo PBR textures
 * inside its own Suspense boundary and reports { geometry, map, aoMap } up to the scene.
 */
function ScannedBeanLoader({ url, onLoaded }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    let found = null;
    scene.traverse((obj) => {
      if (!found && obj.isMesh && obj.geometry) {
        const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        const map = mat?.map || null;
        const aoMap = mat?.aoMap || null;
        if (map) map.anisotropy = 4;
        found = { geometry: obj.geometry, map, aoMap };
      }
    });
    if (found) onLoaded(found);
  }, [scene, onLoaded]);

  return null;
}

/**
 * Real-time photorealistic 3D physics coffee-pouring stage.
 * Hardened for phones, tablets, and desktops with automatic WebGL context-loss
 * recovery, offscreen/background pause, mobile GPU shadow optimization,
 * aspect-aware framing, camera presets, and fixed-step Rapier physics.
 */
export default function CoffeeStage3D({
  request,
  selectedDetails = [],
  mode = "beans",
  isPouring = false,
}) {
  const stageRef = useRef(null);
  const controlsRef = useRef(null);
  const bakeTimerRef = useRef(null);
  const glCleanupRef = useRef(null);
  const [cameraPreset, setCameraPreset] = useState("studio");
  const [webglReady] = useState(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [remountKey, setRemountKey] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );
  const [shadowBakeKey, setShadowBakeKey] = useState(0);
  const [manifest, setManifest] = useState({ hdr: null, models: {} });
  const [scannedBean, setScannedBean] = useState(null);
  const [viewport, setViewport] = useState(() => ({
    isMobile: typeof window !== "undefined" ? window.innerWidth <= 768 : false,
    isTablet:
      typeof window !== "undefined"
        ? window.innerWidth > 768 && window.innerWidth <= 1180
        : false,
    isTouch:
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(pointer: coarse)").matches
        : false,
  }));
  const beanVariants = useMemo(() => createCoffeeBeanVariants(), []);
  const groundGeometry = useMemo(() => createGroundCoffeeGeometry(), []);

  // Re-bake static ContactShadows once after async GLB props mount (0ms/frame afterward)
  const handleStaticPropReady = useCallback(() => {
    if (bakeTimerRef.current) window.clearTimeout(bakeTimerRef.current);
    bakeTimerRef.current = window.setTimeout(() => {
      setShadowBakeKey((k) => k + 1);
    }, 180);
  }, []);

  useEffect(() => {
    return () => {
      if (bakeTimerRef.current) window.clearTimeout(bakeTimerRef.current);
      if (glCleanupRef.current) glCleanupRef.current();
    };
  }, []);

  // Pause WebGL + Rapier physics whenever the 3D stage is scrolled offscreen
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause WebGL + Rapier physics whenever the browser tab or mobile app goes to background
  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        isMobile: window.innerWidth <= 768,
        isTablet: window.innerWidth > 768 && window.innerWidth <= 1180,
        isTouch:
          typeof window.matchMedia === "function"
            ? window.matchMedia("(pointer: coarse)").matches
            : false,
      });
    };
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/assets-manifest.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setManifest(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCanvasCreated = useCallback(({ gl }) => {
    if (glCleanupRef.current) glCleanupRef.current();
    const dom = gl.domElement;
    if (!dom) return;

    const onContextLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    dom.addEventListener("webglcontextlost", onContextLost, false);
    dom.addEventListener("webglcontextrestored", onContextRestored, false);

    glCleanupRef.current = () => {
      dom.removeEventListener("webglcontextlost", onContextLost, false);
      dom.removeEventListener("webglcontextrestored", onContextRestored, false);
    };
  }, []);

  const handleManualRecover = useCallback(() => {
    setContextLost(false);
    setRemountKey((k) => k + 1);
  }, []);

  const totalGrams = selectedDetails.reduce((sum, item) => sum + item.grams, 0);
  const fillRatio = Math.min(1, totalGrams / 1000);
  const blendColor =
    request?.color || selectedDetails[selectedDetails.length - 1]?.color || "#5c2f17";

  const shouldRenderFrame = (isInView || isPouring) && isTabVisible && !contextLost;

  if (!webglReady) {
    return (
      <div ref={stageRef} className="coffee-3d-stage" data-mode={mode}>
        <StageLuxuryFallback totalGrams={totalGrams} mode={mode} />
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className={`coffee-3d-stage ${isPouring ? "is-pouring" : ""}`}
      data-mode={mode}
      aria-label="Gerçek zamanlı 3D fizik simülasyonu: bakır kepçeden jüt çuvala kahve dökülüyor"
    >
      <StageErrorBoundary totalGrams={totalGrams} mode={mode}>
        <Canvas
          key={remountKey}
          frameloop={shouldRenderFrame ? "always" : "never"}
          shadows={viewport.isMobile ? false : { type: THREE.PCFShadowMap }}
          dpr={viewport.isMobile ? [1, 1.1] : viewport.isTablet ? [1, 1.25] : [1, 1.45]}
          camera={{ position: [0.05, 0.47, viewport.isMobile ? 5.9 : 5.34], fov: 30, near: 0.1, far: 28 }}
          gl={{
            antialias: true,
            powerPreference: viewport.isMobile ? "default" : "high-performance",
            preserveDrawingBuffer: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.22,
          }}
          onCreated={handleCanvasCreated}
        >
          <Suspense fallback={null}>
            {manifest.models?.bean && (
              <Suspense fallback={null}>
                <ScannedBeanLoader url={manifest.models.bean} onLoaded={setScannedBean} />
              </Suspense>
            )}

            <StudioLighting
              isPouring={isPouring}
              hdrUrl={viewport.isMobile ? null : manifest.hdr}
              isMobile={viewport.isMobile}
              isTablet={viewport.isTablet}
            />

            <Physics gravity={[0, -6.8, 0]} timeStep={1 / 60} interpolate={false}>
              <WoodenTable
                beanVariants={beanVariants}
                scannedBean={scannedBean}
                isMobile={viewport.isMobile}
                shadowBakeKey={shadowBakeKey}
              />

              <JuteSack
                fillRatio={fillRatio}
                blendColor={blendColor}
                mode={mode}
                sackUrl={manifest.models?.sack}
                onSackReady={handleStaticPropReady}
              />

              <PourSimulation
                request={request}
                mode={mode}
                isPouring={isPouring}
                beanVariants={beanVariants}
                groundGeometry={groundGeometry}
                scoopUrl={manifest.models?.scoop}
                scannedBean={scannedBean}
                isMobile={viewport.isMobile}
              />
            </Physics>

            {!viewport.isMobile && manifest.models?.grinder ? (
              <Suspense fallback={<VintageHandGrinder />}>
                <GlbAsset
                  url={manifest.models.grinder}
                  targetSize={1.12}
                  position={[-1.58, -1.34, -0.74]}
                  rotation={[0, 0.36, 0]}
                  envMapIntensity={1.38}
                  castShadow={false}
                  onReady={handleStaticPropReady}
                />
              </Suspense>
            ) : (
              <VintageHandGrinder />
            )}

            {!viewport.isMobile && manifest.models?.mug ? (
              <Suspense fallback={<SteamingCoffeeMug />}>
                <group position={[1.56, -1.34, -0.45]}>
                  <GlbAsset
                    url={manifest.models.mug}
                    targetSize={0.68}
                    rotation={[0, -0.45, 0]}
                    envMapIntensity={1.42}
                    castShadow={false}
                    onReady={handleStaticPropReady}
                  />
                  <SteamWisps position={[0, 0.25, 0]} />
                </group>
              </Suspense>
            ) : (
              <SteamingCoffeeMug />
            )}
            <CoffeeLeaves />

            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              enableZoom={false}
              enableRotate={!viewport.isTouch}
              enableDamping
              dampingFactor={0.05}
              target={[0.02, -0.18, 0]}
              minPolarAngle={Math.PI * 0.24}
              maxPolarAngle={Math.PI * 0.56}
              minAzimuthAngle={-0.44}
              maxAzimuthAngle={0.44}
            />

            <CinematicCameraRig
              controlsRef={controlsRef}
              cameraPreset={cameraPreset}
              isPouring={isPouring}
            />
          </Suspense>
        </Canvas>
      </StageErrorBoundary>

      {contextLost && (
        <StageLuxuryFallback
          totalGrams={totalGrams}
          mode={mode}
          onRetry={handleManualRecover}
        />
      )}

      {/* Sleek Studio Camera Angle Selector (works smoothly on phone, tablet & desktop) */}
      {!contextLost && (
        <div className="stage-camera-presets" role="group" aria-label="Kamera açısı seç">
          {Object.entries(CAMERA_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              className={cameraPreset === key ? "is-active" : ""}
              onClick={() => setCameraPreset(key)}
              aria-pressed={cameraPreset === key}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      <div className="coffee-3d-vignette" aria-hidden="true" />
      <div className="coffee-3d-film-grain" aria-hidden="true" />
    </div>
  );
}

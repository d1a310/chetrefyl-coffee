import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * Procedural warm golden-honey softbox studio environment (used as fallback while
 * the photographic studio.hdr loads, or if no HDRI is configured).
 */
function ProceduralEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 5, 0, 0]}>
        {/* Main sunlit honey softbox key */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#ffe6c2"
          position={[3.2, 2.9, 2.4]}
          scale={[4.5, 3.2, 1]}
          target={[0, 0, 0]}
        />
        {/* Golden amber rim strip */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffaa46"
          position={[3.4, 1.6, -2.4]}
          scale={[2.4, 4.6, 1]}
          target={[0, 0, 0]}
        />
        {/* Warm caramel fill bounce on left */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f6d2a4"
          position={[-4.0, 1.8, 1.4]}
          scale={[2.2, 4.0, 1]}
          target={[0, 0, 0]}
        />
        {/* Overhead studio cyclorama dome */}
        <Lightformer
          form="ring"
          intensity={1.9}
          color="#c8823c"
          position={[0, 5.0, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6.5, 6.5, 1]}
        />
      </group>
    </Environment>
  );
}

/**
 * Photorealistic GLSL golden-honey roastery studio backdrop behind the tabletop:
 * sunlit amber-honey softbox halo, angled commercial cinema light shafts,
 * and warm drifting depth-of-field roastery bokeh (zero hard plane edges).
 */
function LuxuryStudioAtmosphere() {
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh position={[0.1, 0.55, -2.95]}>
      <planeGeometry args={[11.2, 6.6]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying vec2 vUv;

          float bokehCircle(vec2 uv, vec2 pos, float r) {
            float d = length((uv - pos) * vec2(1.68, 1.0));
            float disc = smoothstep(r, r * 0.48, d);
            float rim = smoothstep(r * 0.96, r * 0.72, d) * smoothstep(r * 0.44, r * 0.86, d);
            return disc * 0.62 + rim * 0.38;
          }

          void main() {
            vec2 uv = vUv;

            // Smooth edge feathering so the backdrop never shows a hard rectangle edge
            float edgeFade =
              smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.78, uv.x) *
              smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);

            // Warm sunlit honey-amber studio cyclorama behind hero sack & pouring stream
            float dCenter = length((uv - vec2(0.50, 0.50)) * vec2(0.92, 1.08));
            float heroGlow = pow(max(0.0, 1.0 - dCenter * 1.18), 1.85) * 0.48;

            // Golden honey window warmth from upper right
            float dRight = length((uv - vec2(0.76, 0.62)) * vec2(1.15, 1.2));
            float rightGlow = pow(max(0.0, 1.0 - dRight * 1.38), 2.1) * 0.46;

            // Warm roasted caramel balance behind left grinder
            float dLeft = length((uv - vec2(0.22, 0.48)) * vec2(1.18, 1.25));
            float leftGlow = pow(max(0.0, 1.0 - dLeft * 1.42), 2.3) * 0.28;

            // Soft diagonal golden morning sunbeam sloping across the roastery wall
            float diag1 = (uv.x * 0.72 + uv.y * 0.68) - 0.86;
            float diag2 = (uv.x * 0.68 + uv.y * 0.72) - 1.02;
            float shaft = (exp(-diag1 * diag1 * 22.0) * 0.24 + exp(-diag2 * diag2 * 30.0) * 0.14)
              * smoothstep(0.06, 0.94, uv.y);

            // Delicate, natural 50mm lens roastery bokeh lights
            float t = uTime * 0.14;
            float b1 = bokehCircle(uv, vec2(0.20 + sin(t) * 0.012, 0.66 + cos(t * 0.8) * 0.012), 0.072) * 0.14;
            float b2 = bokehCircle(uv, vec2(0.31 + cos(t * 1.1) * 0.01, 0.76 + sin(t * 0.9) * 0.01), 0.044) * 0.12;
            float b3 = bokehCircle(uv, vec2(0.75 + sin(t * 0.9) * 0.012, 0.70 + cos(t * 1.1) * 0.012), 0.082) * 0.18;
            float b4 = bokehCircle(uv, vec2(0.84 + cos(t * 0.7) * 0.01, 0.52 + sin(t * 1.2) * 0.01), 0.052) * 0.14;
            float b5 = bokehCircle(uv, vec2(0.62 + sin(t * 1.3) * 0.008, 0.42 + cos(t * 0.8) * 0.008), 0.038) * 0.11;

            vec3 honeyGold = vec3(0.98, 0.64, 0.24);
            vec3 warmCaramel = vec3(0.82, 0.44, 0.15);
            vec3 sunlitBokeh = vec3(1.0, 0.82, 0.46);

            vec3 col =
              honeyGold * (heroGlow * 0.72 + rightGlow * 0.75 + shaft) +
              warmCaramel * (heroGlow * 0.35 + leftGlow) +
              sunlitBokeh * (b1 + b2 + b3 + b4 + b5);
            float alpha = clamp((heroGlow + rightGlow + leftGlow + shaft + b1 + b2 + b3 + b4 + b5) * edgeFade, 0.0, 0.9);
            gl_FragColor = vec4(col, alpha);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Floating warm sunlit aroma / coffee-chaff motes drifting through the studio key beam.
 */
function AromaMotes({ count = 36 }) {
  const meshRef = useRef(null);

  const particles = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      items.push({
        x: Math.sin(i * 12.9898) * 1.9,
        y: ((i * 0.37) % 3.2) - 1.1,
        z: Math.cos(i * 78.233) * 1.1 - 0.3,
        speed: 0.075 + (i % 7) * 0.022,
        phase: i * 0.9,
        scale: 0.0075 + (i % 4) * 0.0035,
      });
    }
    return items;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const y = ((p.y + t * p.speed + 1.2) % 3.2) - 1.2;
      const x = p.x + Math.sin(t * 0.5 + p.phase) * 0.14;
      const z = p.z + Math.cos(t * 0.4 + p.phase) * 0.1;
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(p.scale * (0.72 + 0.28 * Math.sin(t * 1.4 + p.phase)));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial
        color="#ffe0a6"
        transparent
        opacity={0.34}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

/**
 * Film-grade 4-point commercial roastery studio lighting & real studio.hdr reflections.
 * Dynamically blooms key & golden rim illumination during live coffee pours.
 */
export default function StudioLighting({
  isPouring = false,
  hdrUrl = null,
  isMobile = false,
  isTablet = false,
}) {
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (keyLightRef.current) {
      const target = isPouring ? 50 : 42;
      const pulse = Math.sin(t * 1.7) * 0.7;
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        target + pulse,
        0.06
      );
    }
    if (rimLightRef.current) {
      const rimTarget = isPouring ? 36 : 26;
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        rimTarget,
        0.06
      );
    }
  });

  const shadowRes = isMobile ? 512 : isTablet ? 1024 : 2048;

  return (
    <>
      <color attach="background" args={["#2d1709"]} />
      <fogExp2 attach="fog" args={["#2d1709", 0.052]} />

      {/* Warm sunlit roastery ambient & caramel-bounce hemisphere fill */}
      <ambientLight intensity={0.18} color="#6b3b1c" />
      <hemisphereLight args={["#ffe2b8", "#3d200d", 0.4]} />

      {/* 1. Primary golden-tungsten commercial key spotlight with crisp shadows */}
      <spotLight
        ref={keyLightRef}
        position={[3.0, 4.4, 3.3]}
        angle={0.54}
        penumbra={0.88}
        intensity={44}
        distance={14}
        decay={1.4}
        color="#ffe4bc"
        castShadow={!isMobile}
        shadow-mapSize-width={shadowRes}
        shadow-mapSize-height={shadowRes}
        shadow-camera-near={1.6}
        shadow-camera-far={9.2}
        shadow-bias={-0.00025}
        shadow-normalBias={0.024}
      />

      {/* 2. Liquid honey-amber back-rim light sculpting falling beans, copper scoop & steam */}
      <spotLight
        ref={rimLightRef}
        position={[2.3, 2.8, -2.8]}
        angle={0.72}
        penumbra={0.9}
        intensity={26}
        distance={12}
        decay={1.35}
        color="#ffac48"
      />

      {/* 3. Warm caramel left fill light illuminating vintage walnut grinder & coffee leaves */}
      <pointLight
        position={[-3.1, 1.55, 0.2]}
        intensity={12}
        distance={9}
        decay={1.55}
        color="#f5b874"
      />

      {/* 4. Warm front tabletop honey bounce filling burlap texture & bean creases */}
      <pointLight
        position={[0.1, -0.45, 2.25]}
        intensity={4.5}
        distance={6}
        decay={1.65}
        color="#df8c42"
      />

      {/* Photographic studio.hdr reflections & softly luminous roastery background */}
      {hdrUrl ? (
        <Suspense fallback={<ProceduralEnvironment />}>
          <Environment
            files={hdrUrl}
            background
            backgroundBlurriness={0.58}
            backgroundIntensity={0.44}
            environmentIntensity={1.25}
          />
        </Suspense>
      ) : (
        <ProceduralEnvironment />
      )}

      <LuxuryStudioAtmosphere />
      <AromaMotes count={isMobile ? 10 : 30} />
    </>
  );
}

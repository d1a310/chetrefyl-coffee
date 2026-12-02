import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const STEAM_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float sway = sin(uv.y * 3.8 - uTime * 1.05 + uSeed) * 0.055 * uv.y;
    float depthSway = cos(uv.y * 2.8 - uTime * 0.78 + uSeed * 1.7) * 0.035 * uv.y;
    pos.x += sway;
    pos.z += depthSway;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const STEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.54;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += amp * noise(p);
      p = rot * p * 2.04;
      amp *= 0.48;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;

    // Graceful S-curved rising meander of the steam plume
    float center = 0.5 + sin(uv.y * 4.8 - uTime * 0.75 + uSeed) * 0.1 * uv.y;
    float plumeWidth = mix(0.19, 0.47, pow(uv.y, 0.68));
    float distX = abs(uv.x - center) / plumeWidth;
    float radialMask = smoothstep(1.0, 0.05, distX);

    // Smooth emerge right above the coffee & velvety fade into upper studio air
    float verticalMask = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.18, uv.y);
    float envelope = radialMask * verticalMask;
    // Early-out before fBM noise skips ~70% of empty transparent plane fragments
    if (envelope < 0.004) discard;

    float t = uTime * 0.28;

    // Lightweight domain-warped 3-octave fBM for silky backlit vapor tendrils
    vec2 p = vec2((uv.x - 0.5) * 2.5 + uSeed, uv.y * 2.15 - t * 1.25);
    vec2 q = vec2(
      fbm(p + vec2(0.0, -t * 0.55)),
      fbm(p + vec2(5.2, 1.3 - t * 0.48))
    );

    float wisps = fbm(p + 1.95 * q + vec2(1.4, -t * 0.68));
    float filaments = pow(smoothstep(0.24, 0.78, wisps), 1.38);
    float fine = smoothstep(0.32, 0.82, fbm(p * 1.7 + q * 1.15 - vec2(0.0, t * 0.82)));
    float steam = mix(filaments, filaments * (0.7 + 0.5 * fine), 0.5);

    // Warm golden backlight glow near the lower third of the rising steam
    float warmCore = smoothstep(0.65, 0.05, uv.y) * 0.26;
    float alpha = steam * envelope * uOpacity;
    if (alpha < 0.003) discard;

    vec3 col = mix(uColor * 0.88, vec3(1.0, 0.94, 0.86), filaments * 0.65 + warmCore);
    gl_FragColor = vec4(col, alpha);
  }
`;

function SteamPlumeLayer({
  rotationY = 0,
  seed = 0,
  scale = [0.76, 1.32, 1],
  opacity = 0.56,
  color = "#f8e8d6",
}) {
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSeed: { value: seed },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    }),
    [seed, opacity, color]
  );

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh position={[0, scale[1] * 0.5, 0]} rotation={[0, rotationY, 0]} scale={scale}>
      <planeGeometry args={[1, 1, 8, 22]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={STEAM_VERTEX_SHADER}
        fragmentShader={STEAM_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.NormalBlending}
      />
    </mesh>
  );
}

/**
 * Volumetric multi-plane GLSL coffee steam rising naturally above the mug
 * (or ultra-delicate warm fresh-roast aroma wisp when `subtle` is true).
 */
export default function CoffeeSteam({ position = [0, 0.22, 0], subtle = false }) {
  if (subtle) {
    return (
      <group position={position}>
        <SteamPlumeLayer
          rotationY={-0.18}
          seed={7.4}
          scale={[0.88, 0.85, 1]}
          opacity={0.14}
          color="#f2d7bc"
        />
      </group>
    );
  }

  return (
    <group position={position}>
      <SteamPlumeLayer rotationY={-0.36} seed={1.2} scale={[0.78, 1.36, 1]} opacity={0.58} />
      <SteamPlumeLayer rotationY={0.44} seed={4.7} scale={[0.76, 1.42, 1]} opacity={0.44} />
    </group>
  );
}

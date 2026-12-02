import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import GlbAsset from "./GlbAsset";
import CoffeeSteam from "./CoffeeSteam";
import {
  createBeanSurfaceTextures,
  createBurlapTextures,
  createCoffeeLeafTextures,
  createCopperTextures,
  createGroundPowderTextures,
  createWoodTextures,
} from "./textures";

const ROAST_PALETTE = ["#3a1b0d", "#4d2512", "#5e3018", "#6b381c", "#442010"];
const BEAN_NORMAL_SCALE = new THREE.Vector2(0.5, 0.5);
const POWDER_NORMAL_SCALE = new THREE.Vector2(1.6, 1.6);
const BURLAP_NORMAL_SCALE = new THREE.Vector2(1.9, 1.9);
const WOOD_NORMAL_SCALE = new THREE.Vector2(1.25, 1.25);
const GRINDER_WOOD_NORMAL_SCALE = new THREE.Vector2(0.9, 0.9);
const GRINDER_COPPER_NORMAL_SCALE = new THREE.Vector2(0.35, 0.35);
const LEAF_NORMAL_SCALE = new THREE.Vector2(1.2, 1.2);

/**
 * GPU-efficient InstancedMesh renderer for static roasted coffee bean piles
 * with per-bean natural roast shade variation.
 */
function InstancedBeanPile({
  beans,
  geometry,
  baseColor,
  beanSurf,
  scannedBean = null,
  castShadow = false,
}) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const activeGeo = scannedBean?.geometry || geometry;
  const hasPhotoMap = Boolean(scannedBean?.map);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const tintBase = new THREE.Color(baseColor || "#6e3c1f");

    beans.forEach((b, i) => {
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (hasPhotoMap) {
        // Keep real scanned photo texture bright & rich, with gentle per-bean roast variation
        const variation = 0.88 + (i % 5) * 0.055;
        const c = new THREE.Color(variation, variation, variation);
        if (baseColor) c.lerp(tintBase, 0.16);
        mesh.setColorAt(i, c);
      } else {
        const shade = new THREE.Color(ROAST_PALETTE[i % ROAST_PALETTE.length]);
        if (baseColor) shade.lerp(tintBase, 0.55);
        mesh.setColorAt(i, shade);
      }
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beans, baseColor, activeGeo, dummy, hasPhotoMap]);

  const instKey = `${hasPhotoMap ? "photo" : "proc"}-${beans.length}`;

  return (
    <instancedMesh
      key={instKey}
      ref={meshRef}
      args={[activeGeo, undefined, beans.length]}
      castShadow={castShadow}
      receiveShadow
    >
      <meshStandardMaterial
        key={instKey}
        color="#ffffff"
        map={scannedBean?.map || null}
        aoMap={scannedBean?.aoMap || null}
        aoMapIntensity={hasPhotoMap ? 0.65 : 0}
        roughness={0.27}
        roughnessMap={beanSurf.roughnessMap}
        normalMap={hasPhotoMap ? null : beanSurf.normalMap}
        normalScale={BEAN_NORMAL_SCALE}
        metalness={0.07}
        envMapIntensity={1.62}
      />
    </instancedMesh>
  );
}

/**
 * High-subdivision pillow-bottomed open burlap/jute coffee sack with
 * irregular organic wrinkles and a naturally rolled burlap collar.
 */
function createJuteSackGeometry() {
  const points = [
    new THREE.Vector2(0.0, -0.56),
    new THREE.Vector2(0.55, -0.56),
    new THREE.Vector2(0.88, -0.55),
    new THREE.Vector2(1.09, -0.51),
    new THREE.Vector2(1.16, -0.38),
    new THREE.Vector2(1.14, -0.22),
    new THREE.Vector2(1.08, -0.06),
    new THREE.Vector2(1.0, 0.08),
    new THREE.Vector2(0.93, 0.21),
    new THREE.Vector2(0.9, 0.3),
    new THREE.Vector2(1.01, 0.41),
    new THREE.Vector2(1.08, 0.39),
    new THREE.Vector2(1.06, 0.3),
    new THREE.Vector2(0.95, 0.25),
    new THREE.Vector2(0.89, 0.34),
    new THREE.Vector2(0.82, 0.37),
    new THREE.Vector2(0.78, 0.2),
    new THREE.Vector2(0.75, -0.04),
    new THREE.Vector2(0.66, -0.26),
    new THREE.Vector2(0.0, -0.33),
  ];

  const geo = new THREE.LatheGeometry(points, 128);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const angle = Math.atan2(v.z, v.x);
    const radius = Math.hypot(v.x, v.z);

    if (radius > 0.08) {
      const pleat1 = Math.sin(angle * 5 + v.y * 2.7 + 0.4) * 0.052;
      const pleat2 = Math.cos(angle * 9 - v.y * 4.1) * 0.026;
      const pleat3 = Math.sin(angle * 19 + v.y * 6.2) * 0.011;
      const pillowFlare = v.y < -0.1 ? Math.cos(angle * 2) * 0.09 : 0;
      const rimWave = v.y > 0.16 ? Math.sin(angle * 5 + 1.0) * 0.055 : 0;

      const radialScale = 1 + pleat1 + pleat2 + pleat3 + pillowFlare;
      v.x *= radialScale;
      v.z *= radialScale * 0.84;
      v.y += rimWave * (v.y > 0.26 ? 1 : 0.45);
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted botanical coffee leaf geometry with central midrib & curved blade.
 */
function createCoffeeLeafGeometry() {
  const geo = new THREE.PlaneGeometry(0.42, 0.92, 10, 18);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = Math.max(0, Math.min(1, (v.y + 0.46) / 0.92));
    const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    v.x *= widthProfile;

    const midribFold = Math.abs(v.x) * 0.16;
    const droop = -Math.pow(t, 1.8) * 0.22;
    const wave = Math.sin(t * Math.PI * 3) * 0.014 * widthProfile;
    v.z = midribFold + droop + wave;

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Smoothly rising granular ground-coffee powder mound inside the bowl/sack
 * (ONLY rendered in `ground` mode once the user adds coffee).
 */
function GroundPowderMound({ fillRatio, blendColor, sackUrl }) {
  const groupRef = useRef(null);
  const powderTex = useMemo(() => createGroundPowderTextures(), []);
  const smoothFillRef = useRef(0);

  const moundGeometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const r = Math.hypot(v.x, v.z);
      // Softly peaked conical powder heap with subtle organic micro-unevenness
      const peak = Math.pow(Math.max(0, 1 - r), 1.4) * 0.45;
      const micro = (Math.sin(v.x * 11 + v.z * 9) * 0.025 + Math.cos(v.x * 17 - v.z * 13) * 0.015) * (1 - r * 0.5);
      v.y = v.y * 0.65 + peak + micro;
      pos.setXYZ(i, v.x, Math.max(0, v.y), v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    // Smoothly rise as powder pours in (instead of snapping instantaneously)
    smoothFillRef.current = THREE.MathUtils.lerp(smoothFillRef.current, fillRatio, 0.028);
    const f = smoothFillRef.current;
    if (f < 0.005) {
      g.visible = false;
      return;
    }
    g.visible = true;
    if (sackUrl) {
      g.position.y = -0.35 + f * 0.16;
      const radius = 0.52 + f * 0.24;
      const height = 0.06 + f * 0.22;
      g.scale.set(radius, height, radius);
    } else {
      g.position.y = -0.24 + f * 0.22;
      const radius = 0.48 + f * 0.12;
      const height = 0.07 + f * 0.2;
      g.scale.set(radius, height, radius * 0.86);
    }
  });

  const tintColor = useMemo(() => {
    const c = new THREE.Color("#ffffff");
    if (blendColor) c.lerp(new THREE.Color(blendColor), 0.35);
    return c;
  }, [blendColor]);

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={moundGeometry} receiveShadow castShadow>
        <meshStandardMaterial
          map={powderTex.map}
          normalMap={powderTex.normalMap}
          normalScale={POWDER_NORMAL_SCALE}
          color={tintColor}
          roughness={0.96}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
}

/**
 * Hero Open Jute Coffee Sack / Bowl with Rapier physics colliders.
 * - In `beans` mode: completely empty at start, ONLY real physics-poured whole beans accumulate.
 * - In `ground` mode: smoothly accumulating granular ground-coffee powder mound + falling fines.
 */
export function JuteSack({
  fillRatio = 0,
  blendColor = "#5c2f17",
  mode = "beans",
  sackUrl = null,
  onSackReady = null,
}) {
  const burlap = useMemo(() => (sackUrl ? null : createBurlapTextures()), [sackUrl]);
  const sackGeometry = useMemo(() => (sackUrl ? null : createJuteSackGeometry()), [sackUrl]);

  const clampedFill = Math.min(1, Math.max(0, fillRatio));
  const isGroundFilled = mode === "ground" && clampedFill > 0;
  const groundFloorY = sackUrl ? -0.35 + clampedFill * 0.18 : -0.24 + clampedFill * 0.22;

  const wallColliders = useMemo(() => {
    const count = 16;
    const radius = sackUrl ? 0.75 : 0.63;
    const yCenter = sackUrl ? -0.17 : 0.08;
    const tilt = sackUrl ? -0.36 : 0.1;
    const items = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      items.push({
        key: i,
        pos: [Math.cos(a) * radius, yCenter, Math.sin(a) * radius],
        rot: [0, -a, tilt],
      });
    }
    return items;
  }, [sackUrl]);

  return (
    <group position={[0, -0.9, 0.14]}>
      {sackUrl ? (
        <Suspense fallback={null}>
          <GlbAsset
            url={sackUrl}
            targetSize={1.78}
            position={[0, -0.44, 0]}
            envMapIntensity={1.25}
            onReady={onSackReady}
          />
        </Suspense>
      ) : (
        <group scale={0.78}>
          {/* Rotation Y = Math.PI places UV center (u=0.5, CHETREFLY) dead-center facing +Z camera */}
          <mesh
            geometry={sackGeometry}
            castShadow
            receiveShadow
            rotation={[0, Math.PI, 0]}
          >
            <meshPhysicalMaterial
              map={burlap.map}
              normalMap={burlap.normalMap}
              normalScale={BURLAP_NORMAL_SCALE}
              displacementMap={burlap.displacementMap}
              displacementScale={0.015}
              roughnessMap={burlap.roughnessMap}
              roughness={0.94}
              aoMap={burlap.aoMap}
              aoMapIntensity={0.65}
              metalness={0.0}
              sheen={0.94}
              sheenRoughness={0.75}
              sheenColor="#e8c6a0"
            />
          </mesh>

          {/* Left & right dangling burlap drawstring cords */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.96, 0.24, 0.02]}>
              <mesh position={[side * 0.07, -0.18, 0]} rotation={[0.05, 0, side * 0.14]} castShadow>
                <cylinderGeometry args={[0.016, 0.013, 0.44, 10]} />
                <meshStandardMaterial
                  color="#8f6c47"
                  normalMap={burlap.normalMap}
                  roughness={0.92}
                />
              </mesh>
              <mesh position={[side * 0.1, -0.4, 0.01]} castShadow>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshStandardMaterial color="#7d5c3a" roughness={0.92} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Ground coffee powder mound (ONLY in ground mode — whole beans accumulate purely via physics!) */}
      {mode === "ground" && (
        <GroundPowderMound
          fillRatio={clampedFill}
          blendColor={blendColor}
          sackUrl={sackUrl}
        />
      )}

      {/* Delicate fresh-roast warm aroma rising softly once coffee enters the bowl */}
      {clampedFill > 0 && <CoffeeSteam position={[0, 0.16, 0]} subtle />}

      {/* Physics Colliders matched to the real bowl interior */}
      <RigidBody type="fixed" colliders={false} restitution={0.14} friction={0.82}>
        <CylinderCollider
          args={[0.06, sackUrl ? 0.66 : 0.56]}
          position={[
            0,
            isGroundFilled ? groundFloorY : (sackUrl ? -0.36 : -0.34),
            0,
          ]}
        />
        {wallColliders.map((c) => (
          <CuboidCollider
            key={c.key}
            args={[0.06, sackUrl ? 0.28 : 0.44, 0.19]}
            position={c.pos}
            rotation={c.rot}
          />
        ))}
      </RigidBody>
    </group>
  );
}

/**
 * Weathered walnut planks, moody dark espresso studio backdrop, and instanced scattered beans.
 */
export function WoodenTable({
  beanVariants,
  scannedBean = null,
  isMobile = false,
  shadowBakeKey = 0,
}) {
  const { map, normalMap, roughnessMap } = useMemo(() => createWoodTextures(), []);
  const beanSurf = useMemo(() => createBeanSurfaceTextures(), []);

  const planks = useMemo(
    () => [
      { z: -2.2, y: -1.42, rotZ: 0.002 },
      { z: -1.25, y: -1.415, rotZ: -0.003 },
      { z: -0.3, y: -1.42, rotZ: 0.001 },
      { z: 0.65, y: -1.412, rotZ: -0.002 },
      { z: 1.6, y: -1.42, rotZ: 0.003 },
      { z: 2.55, y: -1.418, rotZ: -0.001 },
    ],
    []
  );

  const { strayAll, strayByVariant } = useMemo(() => {
    const coords = [
      [-1.58, 0.62, 0.6], [-1.42, 0.78, 1.8], [-1.72, 0.88, 2.5], [-1.24, 0.94, 0.9],
      [-1.08, 0.72, 2.1], [-0.92, 1.04, 1.3], [-1.36, 1.12, 0.4], [-1.62, 1.05, 2.9],
      [-0.84, 0.86, 1.7], [-1.18, 0.56, 2.3], [-1.48, 0.44, 0.2], [-0.72, 1.18, 1.1],
      [-1.28, 1.24, 2.7], [-0.98, 1.22, 0.5], [-1.82, 0.74, 1.4], [-1.52, 1.28, 2.1],
      [-0.64, 0.96, 0.8], [-1.12, 1.32, 1.9],
      [0.86, 1.08, 0.4], [1.04, 0.92, 2.1], [1.22, 0.74, 1.2], [1.38, 0.88, 2.6],
      [1.54, 0.64, 0.8], [1.66, 0.82, 1.9], [1.14, 1.14, 2.4], [1.44, 1.06, 0.3],
      [0.92, 0.68, 1.5], [1.72, 0.54, 2.8], [1.28, 1.22, 1.1], [0.68, 1.2, 2.2],
      [0.28, 1.24, 0.7], [-0.34, 1.21, 1.6], [1.84, 0.92, 0.5], [1.62, 1.24, 1.8],
      [0.98, 1.32, 2.5], [0.54, 1.3, 0.9],
    ];
    const groups = [[], [], []];
    const all = [];
    coords.forEach(([x, z, r], i) => {
      const bean = {
        pos: [x, -1.315, z],
        rot: [0.06 * ((i % 3) - 1), r, 0.05 * ((i % 2) - 0.5)],
        scale: 0.041 + (i % 4) * 0.004,
      };
      groups[i % 3].push(bean);
      all.push(bean);
    });
    return { strayAll: all, strayByVariant: groups };
  }, []);

  return (
    <group>
      <RigidBody type="fixed" colliders={false} restitution={0.22} friction={0.72}>
        <CuboidCollider args={[6, 0.15, 5]} position={[0, -1.49, 0]} />
      </RigidBody>

      {/* Bake soft table contact shadows once props finish loading (0ms/frame ongoing) */}
      <ContactShadows
        key={shadowBakeKey}
        frames={2}
        position={[0, -1.334, 0]}
        opacity={0.82}
        scale={7.4}
        blur={1.55}
        far={1.8}
        resolution={isMobile ? 192 : 384}
        color="#040100"
      />

      {planks.map((p, idx) => (
        <mesh
          key={idx}
          position={[0, p.y, p.z]}
          rotation={[0, 0, p.rotZ]}
          receiveShadow
        >
          <boxGeometry args={[12, 0.16, 0.92]} />
          <meshStandardMaterial
            map={map}
            normalMap={normalMap}
            normalScale={WOOD_NORMAL_SCALE}
            roughnessMap={roughnessMap}
            color="#e8ccb0"
            roughness={0.42}
            metalness={0.06}
            envMapIntensity={1.38}
          />
        </mesh>
      ))}

      {scannedBean ? (
        <InstancedBeanPile
          beans={strayAll}
          geometry={beanVariants[0]}
          beanSurf={beanSurf}
          scannedBean={scannedBean}
          castShadow={false}
        />
      ) : (
        beanVariants.map((variantGeo, vIdx) => (
          <InstancedBeanPile
            key={vIdx}
            beans={strayByVariant[vIdx]}
            geometry={variantGeo}
            beanSurf={beanSurf}
            castShadow={false}
          />
        ))
      )}
    </group>
  );
}

/**
 * Carved walnut bowl brimming with instanced roasted beans next to the left grinder.
 */
export function SmallBeanBowl({ beanVariants, scannedBean = null }) {
  const { map, normalMap, roughnessMap } = useMemo(() => createWoodTextures(), []);
  const beanSurf = useMemo(() => createBeanSurfaceTextures(), []);

  const bowlProfile = useMemo(
    () => [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.16, 0.0),
      new THREE.Vector2(0.24, 0.06),
      new THREE.Vector2(0.29, 0.16),
      new THREE.Vector2(0.27, 0.18),
      new THREE.Vector2(0.23, 0.09),
      new THREE.Vector2(0.0, 0.05),
    ],
    []
  );

  const { bowlBeansAll, bowlBeansByVariant } = useMemo(() => {
    const groups = [[], [], []];
    const all = [];
    for (let i = 0; i < 36; i++) {
      const r = Math.sqrt((i + 0.5) / 36) * 0.21;
      const theta = i * 2.39996;
      const mound = 0.14 + Math.cos((r / 0.24) * (Math.PI / 2)) * 0.07;
      const bean = {
        pos: [Math.cos(theta) * r, mound, Math.sin(theta) * r],
        rot: [(i % 5) * 0.5, theta, (i % 3) * 0.4],
        scale: 0.036 + (i % 3) * 0.004,
      };
      groups[i % 3].push(bean);
      all.push(bean);
    }
    return { bowlBeansAll: all, bowlBeansByVariant: groups };
  }, []);

  return (
    <group position={[-1.12, -1.34, -0.22]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[bowlProfile, 36]} />
        <meshStandardMaterial
          map={map}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          color="#7c4826"
          roughness={0.46}
          metalness={0.05}
          envMapIntensity={1.3}
        />
      </mesh>
      {scannedBean ? (
        <InstancedBeanPile
          beans={bowlBeansAll}
          geometry={beanVariants[0]}
          beanSurf={beanSurf}
          scannedBean={scannedBean}
        />
      ) : (
        beanVariants.map((variantGeo, vIdx) => (
          <InstancedBeanPile
            key={vIdx}
            beans={bowlBeansByVariant[vIdx]}
            geometry={variantGeo}
            beanSurf={beanSurf}
          />
        ))
      )}
    </group>
  );
}

/**
 * Antique walnut & hammered-copper hand coffee grinder on the LEFT mid-ground.
 */
export function VintageHandGrinder() {
  const { map, normalMap, roughnessMap } = useMemo(() => createWoodTextures(), []);
  const copperTex = useMemo(() => createCopperTextures(), []);

  const hopperProfile = useMemo(
    () => [
      new THREE.Vector2(0.08, 0.0),
      new THREE.Vector2(0.14, 0.05),
      new THREE.Vector2(0.26, 0.18),
      new THREE.Vector2(0.34, 0.28),
      new THREE.Vector2(0.37, 0.3),
      new THREE.Vector2(0.32, 0.31),
    ],
    []
  );

  const walnutMat = {
    map,
    normalMap,
    normalScale: GRINDER_WOOD_NORMAL_SCALE,
    roughnessMap,
    color: "#6b3b20",
    roughness: 0.6,
  };

  const copperMechanismMat = {
    color: "#d48d46",
    metalness: 0.92,
    roughness: 0.23,
    roughnessMap: copperTex.roughnessMap,
    normalMap: copperTex.normalMap,
    normalScale: GRINDER_COPPER_NORMAL_SCALE,
    envMapIntensity: 1.9,
  };

  return (
    <group position={[-1.58, -1.03, -0.74]} rotation={[0, 0.36, 0]} scale={0.76}>
      {/* Walnut Base Plinth */}
      <mesh position={[0, -0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.84, 0.08, 0.84]} />
        <meshStandardMaterial {...walnutMat} />
      </mesh>
      {/* Main Walnut Body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.7, 0.74]} />
        <meshStandardMaterial {...walnutMat} />
      </mesh>
      {/* Top Cornice */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[0.84, 0.08, 0.84]} />
        <meshStandardMaterial {...walnutMat} />
      </mesh>

      {/* Recessed Drawer & Brass Pull Knob */}
      <mesh position={[0, -0.05, 0.38]}>
        <boxGeometry args={[0.52, 0.28, 0.04]} />
        <meshStandardMaterial {...walnutMat} />
      </mesh>
      <mesh position={[0, -0.05, 0.405]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.015, 18]} />
        <meshStandardMaterial {...copperMechanismMat} />
      </mesh>
      <mesh position={[0, -0.05, 0.44]}>
        <sphereGeometry args={[0.044, 16, 12]} />
        <meshStandardMaterial {...copperMechanismMat} />
      </mesh>

      {/* Copper Grinding Mechanism Collar & Flared Hopper */}
      <mesh position={[0, 0.44, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.05, 24]} />
        <meshStandardMaterial {...copperMechanismMat} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <latheGeometry args={[hopperProfile, 36]} />
        <meshStandardMaterial {...copperMechanismMat} />
      </mesh>

      {/* Copper Spindle, Crank Arm & Turned Walnut Handle */}
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.34, 12]} />
        <meshStandardMaterial {...copperMechanismMat} />
      </mesh>
      <mesh position={[0.21, 0.93, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, 0.44, 12]} />
        <meshStandardMaterial {...copperMechanismMat} />
      </mesh>
      <mesh position={[0.42, 1.04, 0]}>
        <cylinderGeometry args={[0.058, 0.042, 0.22, 16]} />
        <meshStandardMaterial {...walnutMat} />
      </mesh>
    </group>
  );
}

/**
 * Film-realistic GLSL domain-warped fBM coffee steam export wrapper.
 */
export function SteamWisps({ position = [0, 0.24, 0] }) {
  return <CoffeeSteam position={position} />;
}

/**
 * Artisanal glazed ceramic coffee mug on a textured walnut coaster with rising steam.
 */
export function SteamingCoffeeMug() {
  const { map, normalMap, roughnessMap } = useMemo(() => createWoodTextures(), []);

  const mugProfile = useMemo(
    () => [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.16, 0.0),
      new THREE.Vector2(0.185, 0.04),
      new THREE.Vector2(0.195, 0.33),
      new THREE.Vector2(0.2, 0.36),
      new THREE.Vector2(0.182, 0.365),
      new THREE.Vector2(0.168, 0.33),
      new THREE.Vector2(0.162, 0.05),
      new THREE.Vector2(0.0, 0.05),
    ],
    []
  );

  return (
    <group position={[1.56, -1.34, -0.45]}>
      {/* Textured Walnut Coaster */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.31, 0.33, 0.06, 36]} />
        <meshStandardMaterial
          map={map}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          color="#6e3f23"
          roughness={0.62}
        />
      </mesh>

      {/* Lathe-Sculpted Glazed Ceramic Mug */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <latheGeometry args={[mugProfile, 40]} />
        <meshPhysicalMaterial
          color="#1d110b"
          roughness={0.28}
          metalness={0.06}
          clearcoat={0.62}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Hot Espresso Crema Surface */}
      <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.165, 28]} />
        <meshStandardMaterial color="#2a1308" roughness={0.16} />
      </mesh>

      {/* Mug Handle */}
      <mesh position={[0.19, 0.23, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.095, 0.022, 14, 28, Math.PI]} />
        <meshPhysicalMaterial
          color="#1d110b"
          roughness={0.28}
          clearcoat={0.62}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Rising Steam Wisps */}
      <SteamWisps position={[0, 0.24, 0]} />
    </group>
  );
}

/**
 * Lush coffee plant leaves framing the entire LEFT edge from top-left to bottom-left.
 */
export function CoffeeLeaves() {
  const leafGeometry = useMemo(() => createCoffeeLeafGeometry(), []);
  const leafTex = useMemo(() => createCoffeeLeafTextures(), []);

  const leaves = useMemo(
    () => [
      { pos: [-1.85, 1.15, 0.35], rot: [0.55, 0.35, -0.95], scale: 0.92 },
      { pos: [-1.42, 1.28, 0.18], rot: [0.45, -0.25, -0.62], scale: 0.78 },
      { pos: [-2.12, 0.84, 0.42], rot: [0.75, 0.2, -1.25], scale: 0.86 },
      { pos: [-2.18, 0.32, 0.55], rot: [0.65, 0.3, -1.45], scale: 0.9 },
      { pos: [-2.05, -0.25, 0.65], rot: [0.5, 0.4, -1.35], scale: 0.95 },
      { pos: [-2.15, -0.78, 0.72], rot: [0.45, 0.35, -1.15], scale: 0.98 },
      { pos: [-1.92, -1.15, 0.85], rot: [0.35, 0.25, -0.85], scale: 0.88 },
    ],
    []
  );

  return (
    <group>
      {leaves.map((leaf, i) => (
        <mesh
          key={i}
          geometry={leafGeometry}
          position={leaf.pos}
          rotation={leaf.rot}
          scale={leaf.scale}
        >
          <meshStandardMaterial
            map={leafTex.map}
            normalMap={leafTex.normalMap}
            normalScale={LEAF_NORMAL_SCALE}
            roughness={0.32}
            metalness={0.04}
            envMapIntensity={1.25}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

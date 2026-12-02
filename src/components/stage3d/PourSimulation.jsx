import { memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody, useRapier } from "@react-three/rapier";
import * as THREE from "three";
import GlbAsset from "./GlbAsset";
import {
  createBeanSurfaceTextures,
  createCopperTextures,
  createGroundPowderTextures,
  createWoodTextures,
} from "./textures";

const MAX_LIVE_PARTICLES_DESKTOP = 175;
const MAX_LIVE_PARTICLES_MOBILE = 60;

const COPPER_NORMAL_SCALE = new THREE.Vector2(0.35, 0.35);
const SCOOP_BEAN_NORMAL_SCALE = new THREE.Vector2(0.42, 0.42);
const SCOOP_POWDER_NORMAL_SCALE = new THREE.Vector2(1.4, 1.4);
const PARTICLE_NORMAL_SCALE = new THREE.Vector2(0.45, 0.45);

// Reusable scratch objects to keep per-frame instancing zero-allocation
const _instMat = new THREE.Matrix4();
const _instPos = new THREE.Vector3();
const _instQuat = new THREE.Quaternion();
const _instScale = new THREE.Vector3();
const _whiteColor = new THREE.Color("#ffffff");

/**
 * Builds a solid-walled, rolled-rim artisan copper coffee scoop geometry
 * with an angled spoon-cut pour lip and closed rounded heel.
 */
function createArtisanScoopGeometry() {
  const lengthSegs = 28;
  const arcSegs = 24;
  const thickness = 0.018;

  const positions = [];
  const uvs = [];
  const indices = [];

  const evalCrossSection = (t, s, isInner) => {
    const xBase = -0.52 + t * 1.0;
    const heelClose = t > 0.82 ? Math.cos(((t - 0.82) / 0.18) * (Math.PI / 2)) : 1.0;
    const lipFlare = t < 0.25 ? 1 + (0.25 - t) * 0.14 : 1.0;
    const rBase = (0.31 - t * 0.025) * heelClose * lipFlare;
    const r = Math.max(0.004, isInner ? rBase - thickness : rBase);

    const openAngle = Math.PI * (0.56 - t * 0.08);
    const theta = (s - 0.5) * 2 * openAngle;

    const y = -Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const lipCut = (1 - Math.cos(theta)) * (1 - t) * 0.14;
    const x = xBase + lipCut;

    return [x, y, z];
  };

  const ringStride = (arcSegs + 1) * 2;

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    for (let j = 0; j <= arcSegs; j++) {
      const s = j / arcSegs;
      const [x, y, z] = evalCrossSection(t, s, false);
      positions.push(x, y, z);
      uvs.push(t, s * 0.5);
    }
    for (let j = arcSegs; j >= 0; j--) {
      const s = j / arcSegs;
      const [x, y, z] = evalCrossSection(t, s, true);
      positions.push(x, y, z);
      uvs.push(t, 0.5 + (1 - s) * 0.5);
    }
  }

  for (let i = 0; i < lengthSegs; i++) {
    const rowA = i * ringStride;
    const rowB = (i + 1) * ringStride;
    for (let j = 0; j < ringStride; j++) {
      const nextJ = (j + 1) % ringStride;
      const a = rowA + j;
      const b = rowB + j;
      const c = rowB + nextJ;
      const d = rowA + nextJ;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  for (let j = 0; j < arcSegs; j++) {
    const o1 = j;
    const o2 = j + 1;
    const i1 = ringStride - 1 - j;
    const i2 = ringStride - 2 - j;
    indices.push(o1, i1, o2);
    indices.push(o2, i1, i2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Renders all resting coffee beans inside the copper scoop in ONE single GPU draw call.
 */
function ScoopInstancedBeans({ beans, geometry, activeColor, beanSurf, scannedBean = null }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const activeGeo = scannedBean?.geometry || geometry;
  const hasPhotoMap = Boolean(scannedBean?.map);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const base = new THREE.Color(activeColor || "#5c2f17");
    const color = new THREE.Color();

    for (let i = 0; i < beans.length; i++) {
      const b = beans[i];
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (hasPhotoMap) {
        const shade = 0.86 + (i % 5) * 0.045;
        color.setRGB(shade, shade * 0.96, shade * 0.92).lerp(base, 0.14);
      } else {
        const shade = 0.84 + (i % 5) * 0.06;
        color.setRGB(shade, shade * 0.96, shade * 0.92);
      }
      mesh.setColorAt(i, color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beans, activeColor, activeGeo, dummy, hasPhotoMap]);

  const instKey = `${hasPhotoMap ? "photo" : "proc"}-${beans.length}`;

  return (
    <instancedMesh
      key={instKey}
      ref={meshRef}
      args={[activeGeo, undefined, beans.length]}
      castShadow={false}
      receiveShadow
    >
      <meshStandardMaterial
        key={instKey}
        color={hasPhotoMap ? "#f4e8dc" : activeColor}
        map={scannedBean?.map || null}
        aoMap={scannedBean?.aoMap || null}
        aoMapIntensity={scannedBean?.aoMap ? 0.65 : 0}
        roughness={0.27}
        roughnessMap={beanSurf.roughnessMap}
        normalMap={hasPhotoMap ? null : beanSurf.normalMap}
        normalScale={SCOOP_BEAN_NORMAL_SCALE}
        metalness={0.07}
        envMapIntensity={1.65}
      />
    </instancedMesh>
  );
}

/**
 * Tilted hammered-copper scoop with walnut handle and kinematic Rapier colliders
 * so poured beans physically slide along the inside of the bowl and roll over the lip.
 */
function CopperScoop({
  beanVariants,
  isPouring,
  activeColor,
  mode,
  scoopPoseRef,
  scoopUrl = null,
  scannedBean = null,
}) {
  const scoopGroupRef = useRef(null);
  const scoopBodyRef = useRef(null);
  const pileRef = useRef(null);
  const copperTex = useMemo(() => (scoopUrl ? null : createCopperTextures()), [scoopUrl]);
  const woodTex = useMemo(() => (scoopUrl ? null : createWoodTextures()), [scoopUrl]);
  const beanSurf = useMemo(() => createBeanSurfaceTextures(), []);
  const powderTex = useMemo(() => createGroundPowderTextures(), []);
  const scoopGeometry = useMemo(() => (scoopUrl ? null : createArtisanScoopGeometry()), [scoopUrl]);

  const scoopBeans = useMemo(() => {
    const items = [];
    const count = scoopUrl ? 40 : 60;
    for (let i = 0; i < count; i++) {
      if (scoopUrl) {
        // Strictly inside scoop.glb's inner bowl cavity (never under the handle or bottom)
        const layer = Math.floor(i / 20);
        const t = (i % 20) / 20;
        const xOff = -0.38 + t * 0.44 + Math.sin(i * 7.3) * 0.025;
        const zOff = Math.sin(i * 3.7 + layer) * (0.1 - layer * 0.02);
        const bowlY = -0.02 + zOff * zOff * 1.1 + layer * 0.036;
        items.push({
          pos: [xOff, bowlY, zOff],
          rot: [(i % 5) * 0.6, i * 1.1, (i % 4) * 0.45],
          scale: 0.042 + (i % 4) * 0.004,
        });
      } else {
        const layer = Math.floor(i / 20);
        const t = (i % 20) / 20;
        const xOff = -0.22 + t * 0.58 + Math.sin(i * 7.3) * 0.03;
        const zOff = Math.sin(i * 3.7 + layer) * (0.16 - layer * 0.03);
        const bowlY = -0.19 + zOff * zOff * 1.5 + layer * 0.042;
        items.push({
          pos: [xOff, bowlY, zOff],
          rot: [(i % 5) * 0.6, i * 1.1, (i % 4) * 0.45],
          scale: 0.047 + (i % 4) * 0.004,
        });
      }
    }
    return items;
  }, [scoopUrl]);

  const tmpPos = useRef(new THREE.Vector3(0.84, 0.94, 0.1));
  const tmpEuler = useRef(new THREE.Euler(0.14, -0.18, 0.34));
  const tmpQuat = useRef(new THREE.Quaternion());

  useFrame(({ clock }) => {
    const group = scoopGroupRef.current;
    const body = scoopBodyRef.current;
    if (!group) return;
    const t = clock.getElapsedTime();

    const targetRotZ = isPouring
      ? 0.78 + Math.sin(t * 20) * 0.026
      : 0.34 + Math.sin(t * 1.1) * 0.012;
    const targetY = isPouring
      ? 0.68 + Math.sin(t * 16) * 0.008
      : 0.76 + Math.sin(t * 1.1) * 0.01;
    const targetX = isPouring ? 0.66 : 0.78;

    const posVec = tmpPos.current;
    const euler = tmpEuler.current;
    const quat = tmpQuat.current;

    posVec.x = THREE.MathUtils.lerp(posVec.x, targetX, 0.085);
    posVec.y = THREE.MathUtils.lerp(posVec.y, targetY, 0.085);
    euler.z = THREE.MathUtils.lerp(euler.z, targetRotZ, 0.085);
    quat.setFromEuler(euler);

    group.position.copy(posVec);
    group.quaternion.copy(quat);

    if (body) {
      body.setNextKinematicTranslation(posVec);
      body.setNextKinematicRotation(quat);
    }

    if (scoopPoseRef?.current) {
      scoopPoseRef.current.position.copy(posVec);
      scoopPoseRef.current.quaternion.copy(quat);
    }

    if (pileRef.current) {
      const targetSlideX = isPouring ? -0.09 : 0.02;
      pileRef.current.position.x = THREE.MathUtils.lerp(
        pileRef.current.position.x,
        targetSlideX,
        0.08
      );
    }
  });

  const copperMaterialProps = copperTex
    ? {
        color: "#d4854a",
        metalness: 0.94,
        roughness: 0.2,
        roughnessMap: copperTex.roughnessMap,
        normalMap: copperTex.normalMap,
        normalScale: COPPER_NORMAL_SCALE,
        envMapIntensity: 2.1,
      }
    : null;

  return (
    <>
      <RigidBody
        ref={scoopBodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[0.84, 0.94, 0.1]}
        friction={0.12}
        restitution={0.08}
      >
        {scoopUrl ? (
          <>
            <CuboidCollider args={[0.28, 0.016, 0.12]} position={[-0.1, -0.075, 0]} />
            <CuboidCollider
              args={[0.28, 0.08, 0.015]}
              position={[-0.1, 0.01, 0.14]}
              rotation={[0.3, 0, 0]}
            />
            <CuboidCollider
              args={[0.28, 0.08, 0.015]}
              position={[-0.1, 0.01, -0.14]}
              rotation={[-0.3, 0, 0]}
            />
            <CuboidCollider args={[0.015, 0.09, 0.14]} position={[0.14, 0.01, 0]} />
          </>
        ) : (
          <>
            <CuboidCollider args={[0.36, 0.02, 0.14]} position={[0.02, -0.23, 0]} />
            <CuboidCollider
              args={[0.36, 0.11, 0.02]}
              position={[0.02, -0.11, 0.18]}
              rotation={[0.35, 0, 0]}
            />
            <CuboidCollider
              args={[0.36, 0.11, 0.02]}
              position={[0.02, -0.11, -0.18]}
              rotation={[-0.35, 0, 0]}
            />
            <CuboidCollider args={[0.02, 0.14, 0.18]} position={[0.35, -0.1, 0]} />
          </>
        )}
      </RigidBody>

      <group
        ref={scoopGroupRef}
        position={[0.84, 0.94, 0.1]}
        rotation={[0.14, -0.18, 0.34]}
        scale={0.78}
      >
        {scoopUrl ? (
          <Suspense fallback={null}>
            <GlbAsset
              url={scoopUrl}
              targetSize={1.85}
              centerY
              position={[0.36, -0.02, 0]}
              envMapIntensity={1.85}
            />
          </Suspense>
        ) : (
          <>
            <mesh geometry={scoopGeometry} castShadow receiveShadow>
              <meshStandardMaterial {...copperMaterialProps} />
            </mesh>

            {/* Turned Copper Ferrule & Textured Walnut Handle */}
            <mesh position={[0.48, -0.02, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]} castShadow>
              <cylinderGeometry args={[0.075, 0.055, 0.12, 20]} />
              <meshStandardMaterial {...copperMaterialProps} />
            </mesh>
            <mesh position={[0.78, 0.04, 0]} rotation={[0, 0, Math.PI / 2 - 0.14]} castShadow>
              <cylinderGeometry args={[0.044, 0.06, 0.56, 20]} />
              <meshStandardMaterial
                map={woodTex.map}
                normalMap={woodTex.normalMap}
                roughnessMap={woodTex.roughnessMap}
                color="#68381d"
                roughness={0.54}
                metalness={0.05}
              />
            </mesh>
          </>
        )}

        {/* Resting coffee pile inside the scoop (1 GPU draw call) */}
        <group ref={pileRef}>
          {mode === "beans" ? (
            <ScoopInstancedBeans
              beans={scoopBeans}
              geometry={beanVariants[0]}
              activeColor={activeColor}
              beanSurf={beanSurf}
              scannedBean={scannedBean}
            />
          ) : (
            <mesh
              position={scoopUrl ? [-0.15, -0.005, 0] : [0.04, -0.14, 0]}
              scale={scoopUrl ? [0.22, 0.045, 0.105] : [0.36, 0.12, 0.21]}
            >
              <sphereGeometry args={[1, 18, 12]} />
              <meshStandardMaterial
                map={powderTex.map}
                normalMap={powderTex.normalMap}
                normalScale={SCOOP_POWDER_NORMAL_SCALE}
                color={activeColor}
                roughness={0.96}
                metalness={0.0}
              />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}

/**
 * Lightweight, memoized collider-only Rapier RigidBody for a single falling bean or fine.
 * Visual rendering is handled by a single shared GPU InstancedMesh below.
 * NOTE: @react-three/rapier only calls ref(body) on mount (never ref(null) on unmount),
 * so we ALWAYS unregister in useLayoutEffect cleanup BEFORE Rapier frees the WASM body.
 */
const PhysicsColliderBody = memo(function PhysicsColliderBody({
  item,
  onRegister,
  onUnregister,
}) {
  const isGround = item.mode === "ground";

  const handleBodyRef = useCallback(
    (body) => {
      if (body && typeof body.handle === "number") {
        onRegister(item, body.handle);
      }
    },
    [item, onRegister]
  );

  useLayoutEffect(() => {
    return () => {
      onUnregister(item.id);
    };
  }, [item.id, onUnregister]);

  return (
    <RigidBody
      ref={handleBodyRef}
      position={item.position}
      rotation={item.rotation}
      linearVelocity={item.velocity}
      angularVelocity={item.angularVelocity}
      colliders={false}
      canSleep
      restitution={isGround ? 0.04 : 0.22}
      friction={isGround ? 0.92 : 0.72}
      linearDamping={isGround ? 0.48 : 0.22}
      angularDamping={0.35}
    >
      <CuboidCollider
        args={isGround ? [0.018, 0.015, 0.018] : [0.029, 0.019, 0.039]}
      />
    </RigidBody>
  );
});

/**
 * Single GPU InstancedMesh that syncs directly with live Rapier RigidBody handles
 * via safe `world.getRigidBody(handle)` lookups (never dereferencing a freed WASM pointer).
 * Automatically skips GPU matrix uploads once all bodies go to sleep in the bowl.
 */
function InstancedPourParticles({
  bodyMapRef,
  dirtyRef,
  mode,
  maxParticles,
  beanGeometry,
  groundGeometry,
  beanSurf,
  scannedBean = null,
  isMobile = false,
}) {
  const meshRef = useRef(null);
  const { world } = useRapier();
  const isGround = mode === "ground";
  const hasPhotoMap = !isGround && Boolean(scannedBean?.map);
  const activeGeo = isGround ? groundGeometry : (scannedBean?.geometry || beanGeometry);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (mesh) {
      // Pre-allocate instanceColor before first draw to avoid mid-pour shader recompilation hitch
      mesh.setColorAt(0, _whiteColor);
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.count = 0;
    }
    dirtyRef.current = true;
  }, [activeGeo, maxParticles, mode, hasPhotoMap, dirtyRef]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh || !world) return;

    const map = bodyMapRef.current;
    let forceUpdate = dirtyRef.current;

    if (!forceUpdate) {
      let anyAwake = false;
      for (const [id, entry] of map.entries()) {
        if (entry.mode !== mode) continue;
        const rb = world.getRigidBody(entry.handle);
        if (!rb) {
          map.delete(id);
          forceUpdate = true;
          break;
        }
        if (!rb.isSleeping()) {
          anyAwake = true;
          break;
        }
      }
      if (!anyAwake && !forceUpdate) return;
    }

    const writeColors = forceUpdate || !mesh.instanceColor;
    let idx = 0;

    for (const [id, entry] of map.entries()) {
      if (entry.mode !== mode) continue;
      if (idx >= maxParticles) break;
      const rb = world.getRigidBody(entry.handle);
      if (!rb) {
        map.delete(id);
        continue;
      }

      const t = rb.translation();
      const r = rb.rotation();

      _instPos.set(t.x, t.y, t.z);
      _instQuat.set(r.x, r.y, r.z, r.w);
      _instScale.setScalar(entry.scale);
      _instMat.compose(_instPos, _instQuat, _instScale);
      mesh.setMatrixAt(idx, _instMat);

      if (writeColors) {
        mesh.setColorAt(idx, hasPhotoMap ? entry.photoTintObj : entry.colorObj);
      }
      idx++;
    }

    mesh.count = idx;
    if (idx > 0) {
      mesh.instanceMatrix.needsUpdate = true;
      if (writeColors && mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    }
    dirtyRef.current = false;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[activeGeo, undefined, maxParticles]}
      castShadow={!isGround && !isMobile}
      receiveShadow
      frustumCulled={false}
    >
      <meshStandardMaterial
        key={hasPhotoMap ? "photo" : "proc"}
        color="#ffffff"
        map={hasPhotoMap ? scannedBean.map : null}
        aoMap={hasPhotoMap ? scannedBean.aoMap : null}
        aoMapIntensity={hasPhotoMap ? 0.65 : 0}
        roughness={isGround ? 0.92 : 0.27}
        roughnessMap={isGround ? null : beanSurf.roughnessMap}
        normalMap={isGround || hasPhotoMap ? null : beanSurf.normalMap}
        normalScale={PARTICLE_NORMAL_SCALE}
        metalness={isGround ? 0.0 : 0.07}
        envMapIntensity={isGround ? 0.65 : 1.65}
      />
    </instancedMesh>
  );
}

/**
 * Coordinates the copper scoop tilt + real-time Rapier RigidBody particle emission
 * from inside the scoop bowl with GPU-instanced rendering, safe handle lookup,
 * and zero-unmount body recycling once the bowl reaches capacity.
 * Starts completely empty until the user adds coffee to the blend.
 */
export default function PourSimulation({
  request,
  mode = "beans",
  isPouring = false,
  beanVariants,
  groundGeometry,
  scoopUrl = null,
  scannedBean = null,
  isMobile = false,
}) {
  const { world } = useRapier();
  const worldRef = useRef(world);
  useEffect(() => {
    worldRef.current = world;
  }, [world]);

  const maxParticles = isMobile ? MAX_LIVE_PARTICLES_MOBILE : MAX_LIVE_PARTICLES_DESKTOP;
  const beanSurf = useMemo(() => createBeanSurfaceTextures(), []);
  const [particles, setParticles] = useState([]);
  const nextIdRef = useRef(1);
  const lastRequestIdRef = useRef(0);
  const timersRef = useRef([]);
  const bodyMapRef = useRef(new Map());
  const dirtyRef = useRef(true);
  const spawnedCountRef = useRef(0);
  const recycleCursorRef = useRef(0);
  const scoopUrlRef = useRef(scoopUrl);
  const maxParticlesRef = useRef(maxParticles);

  useEffect(() => {
    scoopUrlRef.current = scoopUrl;
  }, [scoopUrl]);

  useEffect(() => {
    maxParticlesRef.current = maxParticles;
  }, [maxParticles]);

  const scoopPoseRef = useRef({
    position: new THREE.Vector3(0.78, 0.76, 0.1),
    quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.14, -0.18, 0.34)),
  });

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(window.clearTimeout);
    timersRef.current = [];
  }, []);

  const handleRegisterBody = useCallback((item, handle) => {
    bodyMapRef.current.set(item.id, {
      handle,
      mode: item.mode,
      scale: item.scale,
      colorObj: item.colorObj,
      photoTintObj: item.photoTintObj,
    });
    dirtyRef.current = true;
  }, []);

  const handleUnregisterBody = useCallback((id) => {
    if (bodyMapRef.current.delete(id)) {
      dirtyRef.current = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const lastModeRef = useRef(mode);

  // Clear bowl particles whenever the user switches between whole beans and ground powder
  useEffect(() => {
    if (lastModeRef.current === mode) return;
    lastModeRef.current = mode;
    clearTimers();
    bodyMapRef.current.clear();
    spawnedCountRef.current = 0;
    recycleCursorRef.current = 0;
    dirtyRef.current = true;
    const clearTimer = window.setTimeout(() => setParticles([]), 0);
    return () => window.clearTimeout(clearTimer);
  }, [mode, clearTimers]);

  const emitBatch = useCallback(
    (count, baseColor, pourMode, delayStart = 340) => {
      clearTimers();
      const isGround = pourMode === "ground";
      const batchSize = isGround ? 2 : 1;
      const interval = isGround ? 28 : 36;
      const cap = isGround ? (isMobile ? 54 : 84) : (isMobile ? 38 : 60);
      const safeCount = Math.min(count, cap);
      const totalTicks = Math.ceil(safeCount / batchSize);
      const base = new THREE.Color(baseColor || "#5c2f17");

      for (let tick = 0; tick < totalTicks; tick++) {
        const timer = window.setTimeout(() => {
          const spawned = [];
          const remaining = Math.min(batchSize, safeCount - tick * batchSize);
          const limit = maxParticlesRef.current;
          const activeWorld = worldRef.current;

          for (let k = 0; k < remaining; k++) {
            const localSpawn = scoopUrlRef.current
              ? new THREE.Vector3(
                  -0.22 + (Math.random() - 0.5) * 0.12,
                  0.03 + Math.random() * 0.04,
                  (Math.random() - 0.5) * 0.14
                )
              : new THREE.Vector3(
                  -0.06 + (Math.random() - 0.5) * 0.14,
                  -0.11 + Math.random() * 0.05,
                  (Math.random() - 0.5) * 0.18
                );
            const worldPos = localSpawn
              .applyQuaternion(scoopPoseRef.current.quaternion)
              .add(scoopPoseRef.current.position);

            const localVel = new THREE.Vector3(
              -0.58 - Math.random() * 0.22,
              -0.04,
              (Math.random() - 0.5) * 0.16
            );
            const worldVel = localVel.applyQuaternion(scoopPoseRef.current.quaternion);

            const angVel = [
              (Math.random() - 0.5) * 8,
              (Math.random() - 0.5) * 8,
              (Math.random() - 0.5) * 8,
            ];

            const beanColor = base.clone().offsetHSL(
              (Math.random() - 0.5) * 0.025,
              (Math.random() - 0.5) * 0.07,
              (Math.random() - 0.5) * 0.09
            );
            const photoTint = new THREE.Color("#ffffff").lerp(beanColor, 0.18);
            const scale = isGround
              ? 0.011 + Math.random() * 0.008
              : 0.041 + Math.random() * 0.01;

            // Once pool is full, recycle existing Rapier RigidBodies in-place (zero WASM alloc/free!)
            if (spawnedCountRef.current >= limit && activeWorld) {
              const modeEntries = [];
              for (const entry of bodyMapRef.current.values()) {
                if (entry.mode === pourMode) modeEntries.push(entry);
              }
              if (modeEntries.length > 0) {
                const slot = modeEntries[recycleCursorRef.current % modeEntries.length];
                recycleCursorRef.current++;
                const rb = activeWorld.getRigidBody(slot.handle);
                if (rb) {
                  rb.setTranslation({ x: worldPos.x, y: worldPos.y, z: worldPos.z }, true);
                  rb.setLinvel({ x: worldVel.x, y: worldVel.y, z: worldVel.z }, true);
                  rb.setAngvel({ x: angVel[0], y: angVel[1], z: angVel[2] }, true);
                  slot.scale = scale;
                  slot.colorObj.copy(beanColor);
                  slot.photoTintObj.copy(photoTint);
                  dirtyRef.current = true;
                  continue;
                }
              }
            }

            const id = nextIdRef.current++;
            spawnedCountRef.current++;
            spawned.push({
              id,
              mode: pourMode,
              colorObj: beanColor,
              photoTintObj: photoTint,
              position: [worldPos.x, worldPos.y, worldPos.z],
              rotation: [
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2,
              ],
              velocity: [worldVel.x, worldVel.y, worldVel.z],
              angularVelocity: angVel,
              scale,
            });
          }

          if (spawned.length > 0) {
            setParticles((prev) => {
              const sameMode = prev.filter((p) => p.mode === pourMode);
              const next = [...sameMode, ...spawned];
              return next.length > limit ? next.slice(next.length - limit) : next;
            });
          }
        }, delayStart + tick * interval);

        timersRef.current.push(timer);
      }
    },
    [clearTimers, isMobile]
  );

  useEffect(() => {
    const reqId = request?.id ?? 0;
    if (reqId === 0 || reqId === lastRequestIdRef.current) return;
    lastRequestIdRef.current = reqId;

    if (!request?.productId || request?.count === 0) {
      clearTimers();
      bodyMapRef.current.clear();
      spawnedCountRef.current = 0;
      recycleCursorRef.current = 0;
      dirtyRef.current = true;
      const resetTimer = window.setTimeout(() => setParticles([]), 0);
      timersRef.current.push(resetTimer);
      return;
    }

    emitBatch(request.count, request.color, request.mode || mode, 280);
  }, [request, mode, clearTimers, emitBatch]);

  const activeColor = request?.color || "#5c2f17";
  const instKey = `${mode}-${scannedBean?.map ? "photo" : "proc"}-${maxParticles}`;

  return (
    <>
      <CopperScoop
        beanVariants={beanVariants}
        isPouring={isPouring}
        activeColor={activeColor}
        mode={mode}
        scoopPoseRef={scoopPoseRef}
        scoopUrl={scoopUrl}
        scannedBean={scannedBean}
      />

      <InstancedPourParticles
        key={instKey}
        bodyMapRef={bodyMapRef}
        dirtyRef={dirtyRef}
        mode={mode}
        maxParticles={maxParticles}
        beanGeometry={beanVariants[0]}
        groundGeometry={groundGeometry}
        beanSurf={beanSurf}
        scannedBean={scannedBean}
        isMobile={isMobile}
      />

      {particles.map((item) => (
        <PhysicsColliderBody
          key={item.id}
          item={item}
          onRegister={handleRegisterBody}
          onUnregister={handleUnregisterBody}
        />
      ))}
    </>
  );
}

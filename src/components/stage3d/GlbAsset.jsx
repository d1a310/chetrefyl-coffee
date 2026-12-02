import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

/**
 * Loads an external .glb 3D model, computes its true world-space bounds,
 * normalizes its largest dimension to `targetSize`, aligns its base to y=0
 * (or centers Y if `centerY`), and configures shadows & texture anisotropy.
 */
export default function GlbAsset({
  url,
  targetSize = 1,
  centerY = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  envMapIntensity = 1.05,
  castShadow = true,
  receiveShadow = true,
  onReady = null,
}) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;

    const wrapper = new THREE.Group();
    clone.scale.multiplyScalar(scale);
    clone.position.set(
      -center.x * scale,
      centerY ? -center.y * scale : -box.min.y * scale,
      -center.z * scale
    );
    wrapper.add(clone);

    clone.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (!mat) return;
          if ("envMapIntensity" in mat) {
            mat.envMapIntensity = envMapIntensity;
          }
          if (mat.map) mat.map.anisotropy = 4;
          if (mat.normalMap) mat.normalMap.anisotropy = 4;
          if (mat.roughnessMap) mat.roughnessMap.anisotropy = 4;
        });
      }
    });

    return wrapper;
  }, [scene, targetSize, centerY, envMapIntensity, castShadow, receiveShadow]);

  useEffect(() => {
    if (onReady) onReady();
  }, [normalized, onReady]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={normalized} />
    </group>
  );
}

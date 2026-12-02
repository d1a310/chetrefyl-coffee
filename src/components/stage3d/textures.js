import * as THREE from "three";

/**
 * Deterministic pseudo-random helper for repeatable procedural textures.
 */
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Converts a grayscale height canvas into a tangent-space RGB NormalMap CanvasTexture.
 */
function heightCanvasToNormalTexture(heightCanvas, strength = 2.4, repeat = [1, 1]) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext("2d");
  const src = ctx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext("2d");
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x, y) => {
    const cx = (x + w) % w;
    const cy = (y + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  return tex;
}

/**
 * Creates 3 distinct organic Arabica roasted coffee bean geometries
 * with natural asymmetry, flattened underside, and S-curved center crease.
 */
export function createCoffeeBeanVariants() {
  const configs = [
    { rx: 0.72, ry: 0.48, rz: 1.05, curve: 0.058, asym: 0.04 },
    { rx: 0.66, ry: 0.46, rz: 1.12, curve: -0.052, asym: -0.05 },
    { rx: 0.78, ry: 0.51, rz: 0.98, curve: 0.045, asym: 0.03 },
  ];

  return configs.map((cfg) => {
    const geo = new THREE.SphereGeometry(1, 28, 22);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);

      let x = v.x * cfg.rx;
      let y = v.y * cfg.ry;
      let z = v.z * cfg.rz;

      // Subtle natural bean asymmetry
      x += Math.sin(z * 1.8) * cfg.asym;

      if (y < 0) {
        y *= 0.38;
        const creaseCenter = Math.sin(z * 2.2) * cfg.curve;
        const distToCrease = Math.abs(x - creaseCenter);
        if (distToCrease < 0.17) {
          const depth = (1 - distToCrease / 0.17) * 0.18;
          y += depth * 0.9;
        }
        const radial = Math.hypot(x / cfg.rx, z / cfg.rz);
        if (radial > 0.72) {
          y -= (radial - 0.72) * 0.09;
        }
      } else {
        const nz = Math.min(1, Math.abs(z) / cfg.rz);
        const tipTaper = 1 - Math.pow(nz, 2.5) * 0.17;
        x *= tipTaper;
        y *= 1 - Math.pow(nz, 2.9) * 0.15;
      }

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  });
}

export function createCoffeeBeanGeometry() {
  return createCoffeeBeanVariants()[0];
}

/**
 * Creates a faceted irregular granule geometry for ground coffee mode.
 */
export function createGroundCoffeeGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const pos = geo.attributes.position;
  const rand = seededRandom(42);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * (0.72 + rand() * 0.55);
    const y = pos.getY(i) * (0.62 + rand() * 0.52);
    const z = pos.getZ(i) * (0.72 + rand() * 0.55);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

let cachedBurlap = null;
let cachedWood = null;
let cachedCopper = null;
let cachedBeanSurf = null;
let cachedGroundPowder = null;
let cachedCoffeeLeaf = null;

/**
 * Generates a full 5-map PBR suite (map, normalMap, roughnessMap, aoMap, displacementMap)
 * for high-resolution woven burlap/jute with CHETREFLY branding printed onto the weave.
 */
export function createBurlapTextures() {
  if (cachedBurlap) return cachedBurlap;
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  const aoCanvas = document.createElement("canvas");
  aoCanvas.width = size;
  aoCanvas.height = size;
  const aCtx = aoCanvas.getContext("2d");

  const rand = seededRandom(101);

  // Deep shadow crevices between woven jute threads
  cCtx.fillStyle = "#342212";
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = "#1a1a1a";
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#f2f2f2";
  rCtx.fillRect(0, 0, size, size);
  aCtx.fillStyle = "#3d3d3d";
  aCtx.fillRect(0, 0, size, size);

  const pitch = 8;

  // Horizontal weft threads
  for (let y = 0; y < size; y += pitch) {
    const tone = Math.floor((rand() - 0.5) * 30);
    cCtx.fillStyle = `rgb(${152 + tone}, ${115 + Math.floor(tone * 0.8)}, ${75 + Math.floor(tone * 0.55)})`;
    cCtx.fillRect(0, y + 1, size, pitch - 2);

    const hGrad = hCtx.createLinearGradient(0, y, 0, y + pitch);
    hGrad.addColorStop(0, "#2c2c2c");
    hGrad.addColorStop(0.5, "#d8d8d8");
    hGrad.addColorStop(1, "#2c2c2c");
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, y + 1, size, pitch - 2);

    aCtx.fillStyle = "#d0d0d0";
    aCtx.fillRect(0, y + 1, size, pitch - 2);
  }

  // Vertical warp threads alternating over/under
  for (let x = 0; x < size; x += pitch) {
    const colIdx = Math.floor(x / pitch);
    for (let y = 0; y < size; y += pitch * 2) {
      const yPos = (y + (colIdx % 2) * pitch) % size;
      const tone = Math.floor((rand() - 0.5) * 34);
      cCtx.fillStyle = `rgb(${168 + tone}, ${130 + Math.floor(tone * 0.8)}, ${88 + Math.floor(tone * 0.6)})`;
      cCtx.fillRect(x + 1, yPos, pitch - 2, pitch + 1);

      const hGrad = hCtx.createLinearGradient(x, 0, x + pitch, 0);
      hGrad.addColorStop(0, "#484848");
      hGrad.addColorStop(0.5, "#ffffff");
      hGrad.addColorStop(1, "#484848");
      hCtx.fillStyle = hGrad;
      hCtx.fillRect(x + 1, yPos, pitch - 2, pitch + 1);

      aCtx.fillStyle = "#f2f2f2";
      aCtx.fillRect(x + 1, yPos, pitch - 2, pitch + 1);
    }
  }

  // Fuzzy stray jute micro-fibers
  for (let i = 0; i < 3200; i++) {
    const fx = rand() * size;
    const fy = rand() * size;
    const len = 6 + rand() * 15;
    const ang = rand() * Math.PI * 2;
    cCtx.strokeStyle = rand() > 0.42 ? "rgba(205, 168, 122, 0.28)" : "rgba(48, 28, 13, 0.28)";
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(fx, fy);
    cCtx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
    cCtx.stroke();
  }

  // Fold / weight ambient occlusion gradient
  const vGrad = cCtx.createLinearGradient(0, 0, 0, size);
  vGrad.addColorStop(0, "rgba(255, 232, 200, 0.14)");
  vGrad.addColorStop(0.32, "rgba(255, 224, 185, 0.04)");
  vGrad.addColorStop(0.68, "rgba(26, 13, 5, 0.2)");
  vGrad.addColorStop(1, "rgba(14, 7, 2, 0.58)");
  cCtx.fillStyle = vGrad;
  cCtx.fillRect(0, 0, size, size);

  // Printed CHETREFLY logo on front center (u = 0.5)
  cCtx.save();
  cCtx.translate(size * 0.5, size * 0.36);
  cCtx.globalCompositeOperation = "multiply";
  cCtx.fillStyle = "rgba(30, 15, 7, 0.88)";

  cCtx.save();
  cCtx.translate(0, -48);
  cCtx.rotate(0.18);
  cCtx.beginPath();
  cCtx.ellipse(0, 0, 26, 38, 0, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.restore();

  for (const side of [-1, 1]) {
    cCtx.save();
    cCtx.translate(side * 46, -42);
    cCtx.rotate(side * -0.58);
    cCtx.beginPath();
    cCtx.ellipse(0, 0, 12, 26, 0, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }

  cCtx.font = "700 58px Georgia, 'Times New Roman', serif";
  cCtx.textAlign = "center";
  cCtx.textBaseline = "middle";
  cCtx.fillText("CHETREFLY", 0, 22);

  cCtx.beginPath();
  cCtx.moveTo(-125, 62);
  cCtx.quadraticCurveTo(0, 46, 128, 64);
  cCtx.quadraticCurveTo(0, 56, -125, 62);
  cCtx.fill();
  cCtx.restore();

  // Re-open bean S-crease
  cCtx.save();
  cCtx.translate(size * 0.5, size * 0.36 - 48);
  cCtx.rotate(0.18);
  cCtx.strokeStyle = "rgba(154, 118, 79, 0.9)";
  cCtx.lineWidth = 6.5;
  cCtx.lineCap = "round";
  cCtx.beginPath();
  cCtx.moveTo(0, -28);
  cCtx.bezierCurveTo(-9, -9, 9, 9, 0, 28);
  cCtx.stroke();
  cCtx.restore();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 3.1, [1, 1]);
  normalMap.anisotropy = 4;

  const displacementMap = new THREE.CanvasTexture(heightCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const aoMap = new THREE.CanvasTexture(aoCanvas);

  cachedBurlap = { map, normalMap, displacementMap, roughnessMap, aoMap };
  return cachedBurlap;
}

/**
 * Generates high-detail 512px weathered dark walnut plank wood textures.
 */
export function createWoodTextures() {
  if (cachedWood) return cachedWood;
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext("2d");

  const rand = seededRandom(202);

  cCtx.fillStyle = "#261309";
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = "#808080";
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#8a8a8a";
  rCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < size; y += 2) {
    const wave =
      Math.sin(y * 0.045) * 11 +
      Math.sin(y * 0.19) * 4 +
      (rand() - 0.5) * 14;
    const r = Math.max(15, Math.min(80, Math.floor(44 + wave)));
    const g = Math.max(8, Math.min(48, Math.floor(24 + wave * 0.55)));
    const b = Math.max(4, Math.min(30, Math.floor(13 + wave * 0.32)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, size, 2);

    const hv = Math.max(42, Math.min(212, Math.floor(128 + wave * 3.1)));
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(0, y, size, 2);
  }

  for (let y = 0; y < 512; y += 2) {
    const v = Math.floor(105 + Math.sin(y * 0.08) * 34 + (rand() - 0.5) * 28);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(0, y, 512, 2);
  }

  for (let k = 0; k < 4; k++) {
    const kx = 140 + rand() * (size - 280);
    const ky = 100 + rand() * (size - 200);
    const kr = 18 + rand() * 24;
    const kGrad = cCtx.createRadialGradient(kx, ky, 2, kx, ky, kr);
    kGrad.addColorStop(0, "rgba(18, 8, 3, 0.8)");
    kGrad.addColorStop(0.6, "rgba(38, 19, 9, 0.35)");
    kGrad.addColorStop(1, "rgba(38, 19, 9, 0)");
    cCtx.fillStyle = kGrad;
    cCtx.beginPath();
    cCtx.ellipse(kx, ky, kr * 1.7, kr * 0.85, 0, 0, Math.PI * 2);
    cCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 2.0, [1, 1]);
  normalMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  cachedWood = { map, normalMap, roughnessMap };
  return cachedWood;
}

/**
 * Generates brushed & lightly hammered copper normal + roughness maps.
 */
export function createCopperTextures() {
  if (cachedCopper) return cachedCopper;
  const size = 256;
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext("2d");

  const rand = seededRandom(303);

  rCtx.fillStyle = "#5c5c5c";
  rCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = "#808080";
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const y = rand() * size;
    const v = Math.floor(72 + rand() * 92);
    rCtx.strokeStyle = `rgba(${v},${v},${v},0.32)`;
    rCtx.lineWidth = 1;
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(size, y + (rand() - 0.5) * 4);
    rCtx.stroke();

    const hv = Math.floor(110 + rand() * 38);
    hCtx.strokeStyle = `rgba(${hv},${hv},${hv},0.28)`;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(size, y + (rand() - 0.5) * 3);
    hCtx.stroke();
  }

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 7 + rand() * 14;
    const grad = hCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(70, 70, 70, 0.36)");
    grad.addColorStop(0.7, "rgba(128, 128, 128, 0.12)");
    grad.addColorStop(1, "rgba(155, 155, 155, 0)");
    hCtx.fillStyle = grad;
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.5, [2, 2]);

  cachedCopper = { roughnessMap, normalMap };
  return cachedCopper;
}

/**
 * Generates roasted coffee bean micro-bump & oil-sheen roughness maps.
 */
export function createBeanSurfaceTextures() {
  if (cachedBeanSurf) return cachedBeanSurf;
  const size = 256;
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext("2d");

  const rand = seededRandom(404);
  rCtx.fillStyle = "#545454";
  rCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = "#808080";
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 950; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.5 + rand() * 4.5;
    const rv = Math.floor(60 + rand() * 88);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.3)`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();

    const hv = Math.floor(92 + rand() * 68);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.26)`;
    hCtx.beginPath();
    hCtx.arc(x, y, rad * 0.8, 0, Math.PI * 2);
    hCtx.fill();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const normalMap = heightCanvasToNormalTexture(heightCanvas, 0.95, [1, 1]);
  cachedBeanSurf = { roughnessMap, normalMap };
  return cachedBeanSurf;
}

/**
 * Generates realistic granular ground-coffee powder albedo + normal maps
 * (speckled roasted coffee fines with matte micro-grain relief).
 */
export function createGroundPowderTextures() {
  if (cachedGroundPowder) return cachedGroundPowder;
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext("2d");

  const rand = seededRandom(808);

  cCtx.fillStyle = "#3b1f10";
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = "#707070";
  hCtx.fillRect(0, 0, size, size);

  // Thousands of fine ground-coffee speckles & tiny chaff flecks
  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.7 + rand() * 1.9;
    const tone = rand();
    if (tone < 0.08) {
      // Subtle lighter chaff speck
      cCtx.fillStyle = "rgba(154, 106, 66, 0.55)";
    } else if (tone < 0.55) {
      const d = Math.floor(rand() * 24);
      cCtx.fillStyle = `rgb(${54 + d}, ${28 + Math.floor(d * 0.6)}, ${14 + Math.floor(d * 0.4)})`;
    } else {
      const d = Math.floor(rand() * 22);
      cCtx.fillStyle = `rgb(${30 + d}, ${15 + Math.floor(d * 0.5)}, ${8 + Math.floor(d * 0.3)})`;
    }
    cCtx.fillRect(x, y, r, r);

    const hv = Math.floor(40 + rand() * 190);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.anisotropy = 4;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 2.2, [3, 3]);
  normalMap.anisotropy = 4;

  cachedGroundPowder = { map, normalMap };
  return cachedGroundPowder;
}

/**
 * Generates botanical veined Arabica coffee leaf albedo + normal maps
 * so foreground leaves look realistic and catch warm specular studio rim light.
 */
export function createCoffeeLeafTextures() {
  if (cachedCoffeeLeaf) return cachedCoffeeLeaf;
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext("2d");

  // Deep waxy Arabica green gradient (darker at base, warmer olive-green at tip)
  const bg = cCtx.createLinearGradient(0, size, 0, 0);
  bg.addColorStop(0, "#172b0c");
  bg.addColorStop(0.5, "#243e14");
  bg.addColorStop(1, "#32521b");
  cCtx.fillStyle = bg;
  cCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = "#808080";
  hCtx.fillRect(0, 0, size, size);

  // Subtle organic leaf surface mottling
  const rand = seededRandom(707);
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 34;
    cCtx.fillStyle = rand() > 0.5 ? "rgba(68, 102, 32, 0.09)" : "rgba(12, 24, 6, 0.12)";
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Central midrib vein
  cCtx.strokeStyle = "rgba(116, 152, 58, 0.55)";
  cCtx.lineWidth = 7;
  cCtx.beginPath();
  cCtx.moveTo(size * 0.5, size);
  cCtx.lineTo(size * 0.5, 0);
  cCtx.stroke();

  hCtx.strokeStyle = "#e6e6e6";
  hCtx.lineWidth = 8;
  hCtx.beginPath();
  hCtx.moveTo(size * 0.5, size);
  hCtx.lineTo(size * 0.5, 0);
  hCtx.stroke();

  // Curved lateral veins branching outward from midrib
  for (let k = 1; k <= 8; k++) {
    const startY = size * (1 - k * 0.105);
    for (const side of [-1, 1]) {
      const endX = size * (0.5 + side * 0.48);
      const endY = startY - size * 0.16;
      const ctrlX = size * (0.5 + side * 0.24);
      const ctrlY = startY - size * 0.03;

      cCtx.strokeStyle = "rgba(104, 140, 52, 0.42)";
      cCtx.lineWidth = 3.2;
      cCtx.beginPath();
      cCtx.moveTo(size * 0.5, startY);
      cCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      cCtx.stroke();

      hCtx.strokeStyle = "#c8c8c8";
      hCtx.lineWidth = 4;
      hCtx.beginPath();
      hCtx.moveTo(size * 0.5, startY);
      hCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      hCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.8, [1, 1]);
  cachedCoffeeLeaf = { map, normalMap };
  return cachedCoffeeLeaf;
}

/**
 * Generates a soft, feathery wispy-vapor alpha texture for realistic rising coffee steam
 * (no hard sphere outlines — pure organic curling steam plumes).
 */
export function createSteamTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, size, size);

  // Layered soft organic smoke puffs forming an S-curved vapor curl
  const puffs = [
    { x: 128, y: 205, r: 42, a: 0.28 },
    { x: 112, y: 165, r: 52, a: 0.32 },
    { x: 138, y: 128, r: 58, a: 0.34 },
    { x: 118, y: 88, r: 56, a: 0.26 },
    { x: 136, y: 52, r: 44, a: 0.16 },
    { x: 126, y: 145, r: 68, a: 0.22 },
  ];

  for (const p of puffs) {
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    grad.addColorStop(0, `rgba(255, 246, 236, ${p.a})`);
    grad.addColorStop(0.45, `rgba(246, 232, 218, ${p.a * 0.52})`);
    grad.addColorStop(1, "rgba(240, 224, 208, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a luxury photographic studio backdrop: warm mottled dark-plaster
 * texture, golden-amber key light spill behind the hero & mug, deep vignetted
 * espresso corners, and subtle out-of-focus warm roastery bokeh highlights.
 */
export function createStudioBackdropTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const rand = seededRandom(505);

  // Deep espresso studio base
  ctx.fillStyle = "#090402";
  ctx.fillRect(0, 0, size, size);

  // Primary warm amber studio softbox glow behind hero sack & scoop
  const mainGlow = ctx.createRadialGradient(
    size * 0.56,
    size * 0.48,
    size * 0.04,
    size * 0.54,
    size * 0.48,
    size * 0.54
  );
  mainGlow.addColorStop(0, "rgba(98, 52, 24, 0.82)");
  mainGlow.addColorStop(0.32, "rgba(56, 28, 12, 0.68)");
  mainGlow.addColorStop(0.68, "rgba(22, 10, 4, 0.45)");
  mainGlow.addColorStop(1, "rgba(8, 4, 2, 0)");
  ctx.fillStyle = mainGlow;
  ctx.fillRect(0, 0, size, size);

  // Secondary warm golden light spill on the upper-right behind the mug & steam
  const rightGlow = ctx.createRadialGradient(
    size * 0.78,
    size * 0.36,
    size * 0.02,
    size * 0.78,
    size * 0.36,
    size * 0.36
  );
  rightGlow.addColorStop(0, "rgba(136, 72, 30, 0.58)");
  rightGlow.addColorStop(0.45, "rgba(68, 34, 14, 0.32)");
  rightGlow.addColorStop(1, "rgba(12, 6, 2, 0)");
  ctx.fillStyle = rightGlow;
  ctx.fillRect(0, 0, size, size);

  // Subtle mottled dark Venetian plaster / canvas studio texture
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 78;
    const warm = rand() > 0.45;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, warm ? "rgba(74, 40, 20, 0.055)" : "rgba(6, 3, 1, 0.09)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft out-of-focus warm roastery bokeh circles in the far distance
  const bokehSpots = [
    { x: 0.24, y: 0.34, r: 44, a: 0.09, c: "212, 134, 66" },
    { x: 0.31, y: 0.26, r: 28, a: 0.07, c: "235, 165, 92" },
    { x: 0.74, y: 0.28, r: 54, a: 0.11, c: "224, 142, 68" },
    { x: 0.82, y: 0.44, r: 36, a: 0.08, c: "242, 174, 102" },
    { x: 0.67, y: 0.54, r: 30, a: 0.07, c: "198, 118, 56" },
  ];
  for (const b of bokehSpots) {
    const bx = b.x * size;
    const by = b.y * size;
    const g = ctx.createRadialGradient(bx, by, b.r * 0.15, bx, by, b.r);
    g.addColorStop(0, `rgba(${b.c}, ${b.a})`);
    g.addColorStop(0.7, `rgba(${b.c}, ${b.a * 0.55})`);
    g.addColorStop(1, `rgba(${b.c}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep studio vignette framing edges
  const vig = ctx.createRadialGradient(
    size * 0.5,
    size * 0.48,
    size * 0.28,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, "rgba(4, 2, 1, 0.82)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

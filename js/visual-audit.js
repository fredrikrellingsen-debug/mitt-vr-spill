import * as THREE from 'three';

/**
 * VISUELL AUDIT & PBR-NORMALISERING (runde 2)
 * -------------------------------------------
 * Kjøres én gang etter at verdenen er bygget. Den rører ikke geometri,
 * spillmekanikk eller teksturbilder – bare materialparametre og tekstur-flagg,
 * og den rapporterer nøyaktig hva den endret.
 */

const ORGANIC_HINTS = [
  'wood', 'plank', 'timber', 'log', 'bark', 'tree', 'foliage', 'leaf', 'leaves',
  'grass', 'fern', 'bush', 'dirt', 'sand', 'soil', 'gravel', 'road', 'dust',
  'leather', 'cloth', 'fabric', 'canvas', 'denim', 'cotton', 'fur', 'hide',
  'skin', 'face', 'body', 'hair', 'bone', 'stone', 'rock', 'sandstone', 'mesa',
  'roof', 'shingle', 'paper', 'poster', 'rug', 'hay', 'straw', 'cactus', 'plant'
];
const METAL_HINTS = [
  'metal', 'iron', 'steel', 'brass', 'copper', 'gold', 'silver', 'gun', 'barrel',
  'revolver', 'rifle', 'shotgun', 'rail', 'spike', 'nail', 'chain', 'buckle', 'lantern'
];

function materialNameBlob(m) {
  let blob = (m.name || '') + '|';
  const slots = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'];
  for (let i = 0; i < slots.length; i++) {
    const t = m[slots[i]];
    if (t) blob += (t.name || '') + ',' + (t.image && t.image.src ? t.image.src : '') + '|';
  }
  return blob.toLowerCase();
}

export function normalizePBRMaterials({ scene, renderer, protectedObjects, stats }) {
  const maxAniso = renderer && renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 8;
  const anisoTarget = Math.min(4, maxAniso);
  const protectedMats = new Set();
  if (protectedObjects) {
    for (const obj of protectedObjects) {
      if (!obj || !obj.traverse) continue;
      obj.traverse((o) => {
        if (!o.material) return;
        const arr = Array.isArray(o.material) ? o.material : [o.material];
        for (let i = 0; i < arr.length; i++) if (arr[i]) protectedMats.add(arr[i]);
      });
    }
  }

  const seen = new Set();
  let colorSpaceFixed = 0;
  let anisotropyFixed = 0;
  let plasticFixed = 0;
  let metalKept = 0;
  let scanned = 0;

  scene.traverse((o) => {
    if (!o.material) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (let mi = 0; mi < mats.length; mi++) {
      const m = mats[mi];
      if (!m || !m.isMaterial || m.isShaderMaterial) continue;
      if (seen.has(m.uuid)) continue;
      seen.add(m.uuid);
      scanned++;

      // --- 1. Fargestandard: albedo i sRGB, data-teksturer lineære ---
      const srgbSlots = ['map', 'emissiveMap', 'sheenColorMap', 'specularColorMap'];
      const linearSlots = ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap', 'displacementMap', 'alphaMap', 'lightMap'];
      for (let i = 0; i < srgbSlots.length; i++) {
        const t = m[srgbSlots[i]];
        if (t && t.colorSpace !== THREE.SRGBColorSpace) {
          t.colorSpace = THREE.SRGBColorSpace;
          t.needsUpdate = true;
          colorSpaceFixed++;
        }
      }
      for (let i = 0; i < linearSlots.length; i++) {
        const t = m[linearSlots[i]];
        if (t && t.colorSpace !== THREE.NoColorSpace && t.colorSpace !== THREE.LinearSRGBColorSpace) {
          t.colorSpace = THREE.NoColorSpace;
          t.needsUpdate = true;
          colorSpaceFixed++;
        }
      }

      // --- 2. Anisotropi på bakke- og bygningsteksturer (skarpe veier i VR) ---
      for (let i = 0; i < srgbSlots.length; i++) {
        const t = m[srgbSlots[i]];
        if (t && t.anisotropy !== anisoTarget) { t.anisotropy = anisoTarget; t.needsUpdate = true; anisotropyFixed++; }
      }
      for (let i = 0; i < linearSlots.length; i++) {
        const t = m[linearSlots[i]];
        if (t && t.anisotropy !== anisoTarget) { t.anisotropy = anisoTarget; t.needsUpdate = true; anisotropyFixed++; }
      }

      // --- 3. Anti-plast på organiske flater, men ekte metall beholder glansen ---
      if (protectedMats.has(m)) continue;
      if (m.isMeshStandardMaterial !== true && m.isMeshPhysicalMaterial !== true) continue;
      const blob = materialNameBlob(m);
      const isOrganic = ORGANIC_HINTS.some((k) => blob.indexOf(k) >= 0);
      const isMetal = METAL_HINTS.some((k) => blob.indexOf(k) >= 0);
      if (isMetal && !isOrganic) { metalKept++; continue; }
      if (!isOrganic) continue;
      let changed = false;
      if (m.metalness > 0.06) { m.metalness = 0.0; changed = true; }
      if (m.roughness < 0.78) { m.roughness = 0.78; changed = true; }
      if (m.flatShading) { m.flatShading = false; changed = true; }
      if (changed) { m.needsUpdate = true; plasticFixed++; }
    }
  });

  stats.pbrScanned = scanned;
  stats.colorSpaceFixed = colorSpaceFixed;
  stats.anisotropyFixed = anisotropyFixed;
  stats.organicMaterialsFixed = plasticFixed;
  stats.metalMaterialsKept = metalKept;
  return stats;
}

/**
 * BAKKE-AUDIT: måler Box3.min.y mot getTerrainHeight(x, z) for alle
 * frittstående rekvisitter. Bygninger med fundament, interiørgulv, broer og
 * dørterskler holdes utenfor, slik at ingenting som skal ligge i plan blir flyttet.
 */
export function auditGrounding({ scene, getTerrainHeight, protectedObjects, stats, fix = false }) {
  const box = new THREE.Box3();
  const center = new THREE.Vector3();
  const point = new THREE.Vector3();

  // 1. Romlig rutenett av alle mesh-bokser: brukes til å avgjøre om noe BÆRER
  //    objektet (veranda, dekk, fjellhylle). Uten denne ville alt som står på en
  //    treplatt 42 cm over bakken blitt feilaktig meldt som «svevende».
  const CELL = 6;
  const grid = new Map();
  const cellKey = (x, y, z) => Math.floor(x / CELL) + ',' + Math.floor(y / CELL) + ',' + Math.floor(z / CELL);
  const addBox = (b) => {
    const x0 = Math.floor(b.min.x / CELL), x1 = Math.floor(b.max.x / CELL);
    const y0 = Math.floor(b.min.y / CELL), y1 = Math.floor(b.max.y / CELL);
    const z0 = Math.floor(b.min.z / CELL), z1 = Math.floor(b.max.z / CELL);
    if ((x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) > 4000) return; // enorme objekter hoppes over
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
      const k = x + ',' + y + ',' + z;
      let arr = grid.get(k);
      if (!arr) { arr = []; grid.set(k, arr); }
      arr.push(b);
    }
  };
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
    if (!o.geometry) return;
    const b = new THREE.Box3().setFromObject(o);
    if (!b.isEmpty()) addBox(b);
  });
  function isSupported(x, y, z) {
    const arr = grid.get(cellKey(x, y, z));
    if (!arr) return false;
    for (let i = 0; i < arr.length; i++) {
      const b = arr[i];
      if (x >= b.min.x - 0.05 && x <= b.max.x + 0.05 && z >= b.min.z - 0.05 && z <= b.max.z + 0.05 && y >= b.min.y - 0.12 && y <= b.max.y + 0.12) {
        return true;
      }
    }
    return false;
  }

  let checked = 0, floating = 0, sunk = 0, fixed = 0, supportedSkipped = 0;
  const samples = [];
  const SKIP = /bridge|bro|stair|trapp|door|dør|floor|gulv|interior|catacomb|katakomb|mine|tunnel|water|vann|river|elv|rail|track|sky|cloud|aurora|sun|moon|halo|glow|particle|smoke|mist|fog|lamp|light/i;

  scene.children.forEach((root) => {
    if (!root || !root.isObject3D || root.isLight || root.isCamera) return;
    const kids = [];
    root.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh) return;
      if (o.userData && o.userData.mergedChunk) return;
      if (protectedObjects && protectedObjects.has(o)) return;
      if (SKIP.test((o.name || '') + ' ' + (o.material && o.material.name ? o.material.name : ''))) return;
      kids.push(o);
    });
    if (kids.length === 0 || kids.length > 40) return;
    for (let i = 0; i < kids.length; i++) {
      const o = kids[i];
      box.setFromObject(o);
      if (box.isEmpty()) continue;
      box.getCenter(center);
      const h = getTerrainHeight(center.x, center.z);
      const delta = box.min.y - h;
      checked++;
      if (delta > 0.08) {
        // Står objektet på noe (dekk, veranda, klippe, plattform)? Da er det riktig.
        if (isSupported(center.x, box.min.y - 0.03, center.z)) { supportedSkipped++; continue; }
        floating++;
        if (samples.length < 10) samples.push({ group: root.name || root.type, minY: +box.min.y.toFixed(2), terrain: +h.toFixed(2), delta: +delta.toFixed(2) });
        if (fix) {
          o.position.y -= delta;
          o.updateMatrixWorld(true);
          fixed++;
        }
      } else if (delta < -0.45 && box.max.y < h - 0.05) {
        // Helt begravd (ikke bare en stein som stikker opp av sanden – det er meningen)
        sunk++;
        if (samples.length < 10) samples.push({ group: root.name || root.type, minY: +box.min.y.toFixed(2), maxY: +box.max.y.toFixed(2), terrain: +h.toFixed(2), delta: +delta.toFixed(2) });
      }
    }
  });

  stats.groundChecked = checked;
  stats.groundFloating = floating;
  stats.groundSupported = supportedSkipped;
  stats.groundSunk = sunk;
  stats.groundFixed = fixed;
  stats.groundSamples = samples;
  return stats;
}

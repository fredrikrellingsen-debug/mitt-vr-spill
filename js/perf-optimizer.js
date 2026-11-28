import * as THREE from 'three';
import { batchStaticMeshesInGroup } from './glb-utils.js';

/**
 * PERFORMANCE-OPTIMIZER FOR META QUEST (72–90 FPS)
 * ------------------------------------------------
 * Tre ting som koster VR-ytelse i denne verdenen, og som fikses her uten å
 * endre spillmekanikk, historie, EN/NO-tekster eller GLB-innhold:
 *
 *  1) Kontaktskygger: hver enkelt skygge var sin egen Mesh (117 bare i skogen),
 *     selv om alle deler ÉN geometri og ÉTT materiale. De samles til noen få
 *     InstancedMesh per 120 m sektor.
 *  2) Statisk geometri: bygninger og rekvisitter ble tegnet med én draw call
 *     per liten planke. Nå slås de sammen per materiale og sektor.
 *  3) Avstandsculling: fiender/dyr over 95 m og ferdig-mergede sektorklynger
 *     over 700 m skjules helt, og skyggelegging slås av på fjerne karakterer.
 *
 * Alt er datadrevet: objekter som spillkoden refererer til direkte (skilter,
 * butikknapper, dører, kolliderte meshes, raycast-mål) beskyttes eksplisitt.
 */

const CONTACT_SECTOR = 120;
const CREATURE_CULL_VR = 95;
const CREATURE_CULL_PC = 130;
const CHUNK_CULL_VR = 700;
const CHUNK_CULL_PC = 1250;
const SHADOW_CASTER_DIST = 26;

function isObjectWithHook(ud) {
  if (!ud) return false;
  for (const k in ud) {
    if (typeof ud[k] === 'function') return true;
  }
  return false;
}

/**
 * Slår alle kontaktskygger (samme geometri + materiale) sammen til InstancedMesh
 * per 120 m sektor. Returnerer antall fjernede draw calls.
 */
function instanceContactShadows(scene, contactShadowMat, contactShadowGeo, protectedObjects, stats) {
  if (!contactShadowMat) return 0;
  const buckets = new Map();
  const collected = [];

  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
    if (o.material !== contactShadowMat) return;
    if (contactShadowGeo && o.geometry !== contactShadowGeo) return;
    if (protectedObjects && protectedObjects.has(o)) return;
    collected.push(o);
  });

  for (let i = 0; i < collected.length; i++) {
    const mesh = collected[i];
    // Kontaktskygger under dyr/NPC-er henger på en animert gruppe. De må bli
    // stående der de er, ellers slipper skyggen fra karakteren.
    let p = mesh.parent;
    let dynamic = false;
    while (p && p !== scene) {
      if (p.isSkinnedMesh) { dynamic = true; break; }
      p = p.parent;
    }
    if (dynamic) continue;

    mesh.updateWorldMatrix(true, false);
    const e = mesh.matrixWorld.elements;
    const wx = e[12];
    const wz = e[14];
    const sx = Math.floor(wx / CONTACT_SECTOR);
    const sz = Math.floor(wz / CONTACT_SECTOR);
    const key = sx + ',' + sz;
    let arr = buckets.get(key);
    if (!arr) { arr = []; buckets.set(key, arr); }
    arr.push(mesh);
  }

  let removed = 0;
  const m4 = new THREE.Matrix4();
  const sharedGeo = contactShadowGeo || (collected.length ? collected[0].geometry : null);
  if (!sharedGeo) return 0;
  for (const arr of buckets.values()) {
    if (arr.length < 6) continue;
    const inst = new THREE.InstancedMesh(sharedGeo, contactShadowMat, arr.length);
    inst.renderOrder = 1;
    inst.castShadow = false;
    inst.receiveShadow = false;
    inst.frustumCulled = true;
    for (let i = 0; i < arr.length; i++) {
      const mesh = arr[i];
      m4.copy(mesh.matrixWorld);
      inst.setMatrixAt(i, m4);
      if (mesh.parent) mesh.parent.remove(mesh);
      mesh.geometry = null; // deles med instansen – ikke dispose
      removed++;
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.userData.mergedChunk = true;
    scene.add(inst);
    stats.contactShadowDrawsSaved += arr.length - 1;
  }
  stats.contactShadowsInstanced = removed;
  return removed;
}

/**
 * Kontaktskygger som henger på animerte karakterer (dyr, NPC-er, banditter) kan
 * ikke bakes inn i en statisk chunk – de må følge karakteren. I stedet samles de
 * i ÉN InstancedMesh som oppdateres fra karakterens verdensmatrise hver frame.
 * Det fjerner én draw call per karakter uten å endre hvordan skyggen ser ut.
 */
function instanceDynamicContactShadows(scene, contactShadowMat, stats) {
  if (!contactShadowMat) return 0;
  const entries = [];
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
    if (o.material !== contactShadowMat) return;
    if (!o.visible) return;
    // Karaktergrupper kjennetegnes på at de inneholder skinned meshes – det er
    // nettopp de som beveger seg, og som derfor ikke kan bakes statisk.
    const parent = o.parent;
    if (!parent) return;
    let isCharacter = false;
    parent.traverse((x) => { if (x.isSkinnedMesh) isCharacter = true; });
    if (!isCharacter) return;
    entries.push({ mesh: o, parent });
  });
  if (entries.length < 3) return 0;

  const geo = entries[0].mesh.geometry;
  const inst = new THREE.InstancedMesh(geo, contactShadowMat, entries.length);
  inst.renderOrder = 1;
  inst.castShadow = false;
  inst.receiveShadow = false;
  inst.frustumCulled = false;
  inst.userData.dynamicContactShadows = true;
  scene.add(inst);

  const localMatrices = [];
  const parents = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    e.mesh.updateWorldMatrix(true, false);
    const local = new THREE.Matrix4();
    if (e.parent && e.parent.matrixWorld) {
      local.copy(e.parent.matrixWorld).invert().multiply(e.mesh.matrixWorld);
    } else {
      local.copy(e.mesh.matrixWorld);
    }
    localMatrices.push(local);
    parents.push(e.parent);
    e.mesh.visible = false; // originals keep their place in the graph, just hidden
  }

  const tmp = new THREE.Matrix4();
  let primed = false;
  function refresh() {
    for (let i = 0; i < parents.length; i++) {
      const p = parents[i];
      if (p && p.visible === false) {
        tmp.makeScale(0, 0, 0);
      } else if (p) {
        tmp.multiplyMatrices(p.matrixWorld, localMatrices[i]);
      } else {
        tmp.copy(localMatrices[i]);
      }
      inst.setMatrixAt(i, tmp);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (!primed) { inst.computeBoundingSphere(); primed = true; }
  }
  refresh();

  stats.contactShadowsDynamic = entries.length;
  stats.contactShadowDynamicSaved = entries.length - 1;
  const prevUpdate = stats._dynamicRefresh;
  stats._dynamicRefresh = () => { refresh(); if (prevUpdate) prevUpdate(); };
  return entries.length;
}

function materialSignature(m) {
  const tex = (t) => (t ? t.uuid : '-');
  return [
    m.type, m.isMeshStandardMaterial ? 1 : 0,
    m.color ? m.color.getHexString() : '-',
    tex(m.map), tex(m.normalMap), tex(m.roughnessMap), tex(m.metalnessMap),
    tex(m.emissiveMap), tex(m.aoMap), tex(m.bumpMap), tex(m.alphaMap), tex(m.lightMap),
    m.emissive ? m.emissive.getHexString() : '-',
    m.roughness, m.metalness, m.side, m.vertexColors ? 1 : 0, m.flatShading ? 1 : 0,
    m.alphaTest, m.opacity, m.depthWrite ? 1 : 0, m.envMapIntensity,
    m.normalScale ? m.normalScale.x + '|' + m.normalScale.y : '-',
    m.emissiveIntensity, m.toneMapped ? 1 : 0, m.wireframe ? 1 : 0,
    m.polygonOffset ? m.polygonOffsetFactor + '|' + m.polygonOffsetUnits : '-',
    m.transparent ? 1 : 0, m.depthTest ? 1 : 0, m.blending,
  ].join('_');
}

/**
 * GLB-innlasting gir hvert bygningsdel sitt eget Material-objekt, selv når de er
 * bit for bit like. Da kan ikke batchStaticMeshesInGroup slå dem sammen.
 * Her gjenbrukes den første identiske materialforekomsten. Materialer som
 * spillkoden kan komme til å endre (interaktive objekter, egne shadere) røres ikke.
 */
function dedupeMaterials(groups, protectedMaterials, stats) {
  const canon = new Map();
  for (let gi = 0; gi < groups.length; gi++) {
    const group = groups[gi];
    if (!group || !group.isObject3D) continue;
    group.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
      if (Array.isArray(o.material)) return;
      const m = o.material;
      if (!m || !m.isMaterial) return;
      if (protectedMaterials && protectedMaterials.has(m)) return;
      if (m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return;
      if (m.userData && Object.keys(m.userData).length > 0) return;
      const key = materialSignature(m);
      const existing = canon.get(key);
      if (!existing) { canon.set(key, m); return; }
      if (existing === m) return;
      o.material = existing;
      stats.materialsDeduped++;
    });
  }
}

/**
 * Samler statisk geometri fra MANGE grupper (bygninger, rekvisitter, gatelys) i
 * én felles romlig chunking. Uten dette blir hver bygning sine egne 20–40
 * draw calls, selv om de deler materiale. Chunkenes bounding-sphere brukes
 * både til frustum-culling og til avstandsculling.
 */
function isDynamicDescendant(mesh, dynamicRoots, rootLimit) {
  if (!dynamicRoots || dynamicRoots.size === 0) return false;
  let p = mesh;
  while (p && p !== rootLimit) {
    if (dynamicRoots.has(p)) return true;
    p = p.parent;
  }
  return false;
}

function isMergeableTransparent(obj) {
  const m = obj.material;
  if (!m || !m.transparent) return false;
  if (m.isShaderMaterial) return false;
  if (obj.renderOrder !== 0) return false;
  // Additiv blending er rekkefølge-uavhengig: glør og lyshaloer kan slås sammen
  // uten at det endrer et eneste piksel. Vanlig alpha krever at vi er forsiktig.
  if (m.blending === THREE.AdditiveBlending) return true;
  if (m.blending !== THREE.NormalBlending) return false;
  if (m.opacity < 0.5) return false;
  return true;
}

function mergeSceneStatic(scene, roots, protectedObjects, sectorSize, stats, dynamicRoots) {
  const holder = new THREE.Group();
  holder.name = 'StaticSceneChunks';
  holder.matrixAutoUpdate = false;
  scene.add(holder);

  const movable = [];
  for (let i = 0; i < roots.length; i++) {
    const group = roots[i];
    if (!group || !group.isObject3D) continue;
    const visit = (o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
      if (isDynamicDescendant(o, dynamicRoots, scene)) return;
      if (!o.material || Array.isArray(o.material) || o.material.transparent) return;
      if (o.userData && (o.userData.neverBatch || isObjectWithHook(o.userData))) return;
      if (o.userData && o.userData.mergedChunk) return;
      if (protectedObjects && protectedObjects.has(o)) return;
      if (!o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
      if (o.material.isShaderMaterial) return;
      if (!o.geometry.attributes.normal) return;
      movable.push(o);
    };
    if (group.isMesh) visit(group);
    else group.traverse(visit);
  }
  if (movable.length < 12) {
    scene.remove(holder);
    return 0;
  }
  for (let i = 0; i < movable.length; i++) {
    holder.attach(movable[i]);
  }
  const saved = batchStaticMeshesInGroup(holder, { sectorSize, protectedObjects });
  if (saved > 0) {
    stats.sceneStaticMerged = movable.length;
    stats.sceneStaticDrawsSaved = saved;
    stats.groupStats.push({ name: 'StaticSceneChunks', saved });
  }

  // Transparente småting (glass, plakater, støv, glør) ble tidligere hoppet over.
  // De slås sammen for seg, men bare når de er trygge: additiv blending (som er
  // rekkefølge-uavhengig) eller normal blending med opacity ≥ 0.5, uten
  // animasjons-hooks og uten egne shadere.
  {
    const transp = [];
    for (let i = 0; i < roots.length; i++) {
      const group = roots[i];
      if (!group || !group.isObject3D) continue;
      group.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
        if (!o.material || Array.isArray(o.material) || !o.material.transparent) return;
        if (o.material.isShaderMaterial) return;
        if (o.material.blending === THREE.AdditiveBlending) {
          // trygt – tas med videre
        } else if (o.material.blending !== THREE.NormalBlending || o.material.opacity < 0.5) {
          return;
        }
        if (o.renderOrder !== 0) return;
        if (o.userData && (o.userData.neverBatch || isObjectWithHook(o.userData))) return;
        if (protectedObjects && protectedObjects.has(o)) return;
        if (isDynamicDescendant(o, dynamicRoots, scene)) return;
        if (!o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
        transp.push(o);
      });
    }
    if (transp.length >= 6) {
      for (let i = 0; i < transp.length; i++) holder.attach(transp[i]);
      const savedT = batchStaticMeshesInGroup(holder, { sectorSize, protectedObjects, allowTransparent: true, filter: isMergeableTransparent });
      if (savedT > 0) {
        stats.mergedDrawsSaved += savedT;
        stats.groupStats.push({ name: 'TransparentChunks', saved: savedT });
      }
    }
  }

  return saved;
}

function pruneShadowCasters(scene, protectedObjects, stats) {
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  let disabled = 0;
  scene.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    if (!o.castShadow) return;
    if (protectedObjects && protectedObjects.has(o)) return;
    if (o.isSkinnedMesh) return; // karakterer beholder skyggen sin (styres per avstand)
    o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox);
    box.getSize(size);
    const planar = Math.max(size.x, size.z);
    const tall = size.y;
    // Gras, blomster, småstein, spiker, glass og andre småting kaster ikke
    // lesbar skygge i 1024×1024-kartet – de koster bare en draw call.
    if (planar < 0.85 && tall < 0.85) {
      o.castShadow = false;
      disabled++;
      return;
    }
    if (o.material && (o.material.transparent || o.material.alphaTest > 0)) {
      o.castShadow = false;
      disabled++;
    }
  });
  stats.shadowCastersDisabled = disabled;
}

export function createPerformanceOptimizer(opts) {
  const {
    scene,
    protectedObjects = new Set(),
    contactShadowMat = null,
    contactShadowGeo = null,
    mergeTargets = [],
    mergeSectorSize = 100,
    creatureGroups = function () { return []; },
    chunkDistanceVR = CHUNK_CULL_VR,
    chunkDistancePC = CHUNK_CULL_PC,
  } = opts;

  const stats = {
    materialsDeduped: 0,
    contactShadowsInstanced: 0,
    contactShadowsDynamic: 0,
    contactShadowDynamicSaved: 0,
    contactShadowDrawsSaved: 0,
    mergedGroups: 0,
    mergedDrawsSaved: 0,
    sceneStaticMerged: 0,
    sceneStaticDrawsSaved: 0,
    shadowCastersDisabled: 0,
    cullTargets: 0,
    groupStats: [],
  };

  instanceContactShadows(scene, contactShadowMat, contactShadowGeo, protectedObjects, stats);
  instanceDynamicContactShadows(scene, contactShadowMat, stats);

  // Materialer som interaktive objekter bruker må aldri slås sammen med andre.
  const protectedMaterials = new Set();
  for (const obj of protectedObjects) {
    if (!obj) continue;
    if (Array.isArray(obj.material)) { obj.material.forEach((m) => m && protectedMaterials.add(m)); }
    else if (obj.material) protectedMaterials.add(obj.material);
    obj.traverse && obj.traverse((o) => {
      if (!o.material) return;
      if (Array.isArray(o.material)) o.material.forEach((m) => m && protectedMaterials.add(m));
      else protectedMaterials.add(o.material);
    });
  }
  dedupeMaterials(mergeTargets.map((t) => t.group), protectedMaterials, stats);
  // Én global chunking på tvers av alle statiske grupper gir vesentlig færre
  // draw calls enn per-gruppe-merge, fordi materialer gjenbrukes på tvers.
  const dynamicRoots = new Set();
  const creaturesNow = creatureGroups();
  for (let i = 0; i < creaturesNow.length; i++) {
    const g = creaturesNow[i] && creaturesNow[i].group;
    if (g) dynamicRoots.add(g);
  }
  if (opts.dynamicRoots) for (const r of opts.dynamicRoots) if (r) dynamicRoots.add(r);
  mergeSceneStatic(scene, mergeTargets.map((t) => t.group), protectedObjects, mergeSectorSize, stats, dynamicRoots);
  pruneShadowCasters(scene, protectedObjects, stats);

  // --- Avstandsculling -----------------------------------------------------
  const chunkList = [];
  scene.traverse((o) => {
    if (o.userData && o.userData.mergedChunk) chunkList.push(o);
  });
  stats.cullTargets = chunkList.length;

  const box = new THREE.Box3();
  const center = new THREE.Vector3();
  for (let i = 0; i < chunkList.length; i++) {
    const o = chunkList[i];
    box.setFromObject(o);
    if (box.isEmpty()) { chunkList[i] = null; continue; }
    box.getCenter(center);
    o.userData.cullX = center.x;
    o.userData.cullZ = center.z;
    o.userData.cullR = Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) * 0.5;
  }

  const creatureShadowState = new Map();
  let frame = 0;

  function setCreatureVisible(g, visible) {
    if (!g) return;
    if (g.visible === visible) return;
    g.visible = visible;
  }

  function update(playerPos, isXR) {
    // Dynamiske kontaktskygger må følge karakterene hver frame.
    if (stats._dynamicRefresh) stats._dynamicRefresh();
    frame = (frame + 1) | 0;
    // Culling hver 6. frame (Quest) / 10. frame (PC) – umerkelig og gratis.
    if (frame % (isXR ? 6 : 10) !== 0) return;

    const px = playerPos.x;
    const pz = playerPos.z;

    const chunkLimit = isXR ? chunkDistanceVR : chunkDistancePC;
    const chunkLimitSq = chunkLimit * chunkLimit;
    for (let i = 0; i < chunkList.length; i++) {
      const o = chunkList[i];
      if (!o) continue;
      const dx = o.userData.cullX - px;
      const dz = o.userData.cullZ - pz;
      const r = o.userData.cullR || 0;
      const lim = chunkLimit + r;
      const show = dx * dx + dz * dz < lim * lim;
      if (o.visible !== show) o.visible = show;
    }

    const creatureLimit = isXR ? CREATURE_CULL_VR : CREATURE_CULL_PC;
    const creatureLimitSq = creatureLimit * creatureLimit;
    const shadowSq = SHADOW_CASTER_DIST * SHADOW_CASTER_DIST;
    const groups = creatureGroups();
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!g || !g.group) continue;
      const dx = g.group.position.x - px;
      const dz = g.group.position.z - pz;
      const dSq = dx * dx + dz * dz;
      const wasCulled = !!g.group.userData._distCulled;
      if (dSq > creatureLimitSq) {
        if (!wasCulled) {
          g.group.userData._distCulled = true;
          g.group.userData._visibleBeforeCull = g.group.visible;
          g.group.visible = false;
        }
      } else if (wasCulled) {
        g.group.userData._distCulled = false;
        g.group.visible = g.group.userData._visibleBeforeCull !== false;
      }
      if (g.group.visible === false) continue;
      // Skyggelegging bare der den er synlig (≤26 m): sparer skygge-draws per frame.
      const wantShadow = dSq < shadowSq;
      const prev = creatureShadowState.get(g.group);
      if (prev === undefined || prev !== wantShadow) {
        creatureShadowState.set(g.group, wantShadow);
        g.group.traverse((o) => {
          if (o.isMesh || o.isSkinnedMesh) o.castShadow = wantShadow && !o.userData.noCastShadow;
        });
      }
    }
  }

  return { stats, update, chunkCount: chunkList.length };
}
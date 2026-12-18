import * as THREE from 'three';
import { createSeededRng } from './textures.js';
import { drawRoundedRect } from './i18n.js';
import { instantiateCharacterGLB } from './glb-utils.js';

// ============================================================================
// FRONTIER EXPANSION 6.0 (4.0 KM × 4.0 KM PHOTOREALISTIC CONTINENT):
// - 12 Ytterbyer med 100 % trygge Fristeder ("Safe Havens") og Handelsbutikker
// - Ekte Poly Haven fotogrammetri-trær, busker, bregner & vindsvaiende 3D-gress
// - Vedsanking (230+ vedstabler) & byggbart leirbål [X] som jager bort monstre
// - 8 Fotorealistiske skjelettanimerte dyrearter (Kronelg, Fjellbukk, Villsvin,
//   Prærieulv, Villmustang, Gaffelbukk, Fjellrev & Klapperslange)
// - 8 Regionale fiendetyper + 8 Kolossale Kontinent-Bosser (16 bosser totalt!)
// ============================================================================

export const WOOD_PER_CAMPFIRE = 3;
export const CAMPFIRE_BASE_DURATION = 120;
export const CAMPFIRE_MAX_DURATION = 180;
export const CAMPFIRE_SAFE_RADIUS = 9.5;
export const CAMPFIRE_REPEL_RADIUS = 11.2;
const CONTINENT_CLAMP = 1935;

export const OUTER_TOWNS = [
  {
    id: 'silver_creek',
    x: -275,
    z: -285,
    y: 2.60,
    travelX: -275,
    travelZ: -266,
    travelYaw: 0,
    shopTab: 'armor',
    theme: 'timber',
    enName: 'SILVER CREEK',
    noName: 'SILVER CREEK',
    enSub: 'TIMBER TOWN & SAFE HAVEN',
    noSub: 'TØMMERBY & TRYGT FRISTED',
    enShopTitle: 'TRAPPERS OUTFITTER',
    noShopTitle: 'PELSJEGER-BUTIKK',
    enShopSub: 'Armor, Clothes & Gold [Click / B]',
    noShopSub: 'Rustning, Klær & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN LODGE',
    noSafeTitle: '🛡 FRISTED — TØMMERHYTTE',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↖ Silver Creek Town (Safe Haven)',
    noTravelLabel: '↖ Silver Creek By (Fristed & Butikk)'
  },
  {
    id: 'copper_mesa',
    x: 290,
    z: -265,
    y: 1.85,
    travelX: 290,
    travelZ: -246,
    travelYaw: 0,
    shopTab: 'weapons',
    theme: 'canyon',
    enName: 'COPPER MESA',
    noName: 'COPPER MESA',
    enSub: 'CANYON TOWN & SAFE HAVEN',
    noSub: 'KLØFTEBY & TRYGT FRISTED',
    enShopTitle: 'MESA GUNSMITH & BANK',
    noShopTitle: 'MESA VÅPENSMED & BANK',
    enShopSub: 'Weapons, Upgrades & Gold [Click / B]',
    noShopSub: 'Våpen, Oppgradering & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN FORT',
    noSafeTitle: '🛡 FRISTED — STEINFORT',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↗ Copper Mesa Town (Safe Haven)',
    noTravelLabel: '↗ Copper Mesa By (Fristed & Våpen)'
  },
  {
    id: 'sanctuary_springs',
    x: -280,
    z: 285,
    y: 0.45,
    travelX: -280,
    travelZ: 266,
    travelYaw: Math.PI,
    shopTab: 'armor',
    theme: 'oasis',
    enName: 'SANCTUARY SPRINGS',
    noName: 'SANCTUARY SPRINGS',
    enSub: 'OASIS TOWN & SAFE HAVEN',
    noSub: 'OASEBY & TRYGT FRISTED',
    enShopTitle: 'OASIS BAZAAR & TAILOR',
    noShopTitle: 'OASE-HANDELSHUS',
    enShopSub: 'Armor, Supplies & Gold [Click / B]',
    noShopSub: 'Klær, Forsyninger & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN CHAPEL',
    noSafeTitle: '🛡 FRISTED — OASEKAPELL',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↙ Sanctuary Springs (Safe Haven)',
    noTravelLabel: '↙ Sanctuary Springs (Fristed & Oase)'
  },
  {
    id: 'ironwood_crossing',
    x: 285,
    z: 280,
    y: 1.10,
    travelX: 285,
    travelZ: 261,
    travelYaw: Math.PI,
    shopTab: 'weapons',
    theme: 'outpost',
    enName: 'IRONWOOD CROSSING',
    noName: 'IRONWOOD CROSSING',
    enSub: 'FRONTIER DEPOT & SAFE HAVEN',
    noSub: 'UTPOSTBY & TRYGT FRISTED',
    enShopTitle: 'IRONWOOD ARMORY',
    noShopTitle: 'IRONWOOD VÅPENDEPOT',
    enShopSub: 'Heavy Weapons & Gold [Click / B]',
    noShopSub: 'Tunge Våpen & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN BUNKER',
    noSafeTitle: '🛡 FRISTED — VAKTSTASJON',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↘ Ironwood Crossing (Safe Haven)',
    noTravelLabel: '↘ Ironwood Crossing (Fristed & Depot)'
  },
  {
    id: 'frostpeak_citadel',
    x: -860,
    z: -880,
    y: 6.20,
    travelX: -860,
    travelZ: -861,
    travelYaw: 0,
    shopTab: 'armor',
    theme: 'timber',
    enName: 'FROSTPEAK CITADEL',
    noName: 'FROSTPEAK CITADEL',
    enSub: 'NORTHERN GLACIER FORTRESS & HAVEN',
    noSub: 'SNØFJELLSBY & TRYGT FRISTED',
    enShopTitle: 'FROSTPEAK FURS & ARMOR',
    noShopTitle: 'FROSTPEAK RUSTNINGSHUS',
    enShopSub: 'Heavy Pelts, Armor & Gold [Click / B]',
    noShopSub: 'Vinterrustning, Klær & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN GREAT HALL',
    noSafeTitle: '🛡 FRISTED — FJELLHALLEN',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↖↖ Frostpeak Citadel (Far North 1.2km)',
    noTravelLabel: '↖↖ Frostpeak Citadel (Snøfjellsby 1,2 km)'
  },
  {
    id: 'sunfire_canyon',
    x: 890,
    z: -840,
    y: 3.85,
    travelX: 890,
    travelZ: -821,
    travelYaw: 0,
    shopTab: 'weapons',
    theme: 'canyon',
    enName: 'SUNFIRE CANYON CITY',
    noName: 'SUNFIRE KLØFTEBY',
    enSub: 'GOLDEN MESA CITADEL & SAFE HAVEN',
    noSub: 'SOLKLØFT-BY & TRYGT FRISTED',
    enShopTitle: 'SUNFIRE MASTER GUNSMITH',
    noShopTitle: 'SUNFIRE MESTERSMED',
    enShopSub: 'Legendary Weapons & Gold [Click / B]',
    noShopSub: 'Mestervåpen & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN CITADEL',
    noSafeTitle: '🛡 FRISTED — SOLBORG',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↗↗ Sunfire Canyon City (Far NE 1.2km)',
    noTravelLabel: '↗↗ Sunfire Kløfteby (Solkløft 1,2 km)'
  },
  {
    id: 'emerald_mirage',
    x: -880,
    z: 870,
    y: 0.55,
    travelX: -880,
    travelZ: 851,
    travelYaw: Math.PI,
    shopTab: 'armor',
    theme: 'oasis',
    enName: 'EMERALD MIRAGE LAGOON',
    noName: 'SMARAGD-LAGUNEN',
    enSub: 'LUSH OASIS & SAFE HAVEN',
    noSub: 'GRØNN OASEBY & TRYGT FRISTED',
    enShopTitle: 'EMERALD SILK & ARMOR BAZAAR',
    noShopTitle: 'SMARAGD-BASAREN',
    enShopSub: 'Exotic Gear & Gold [Click / B]',
    noShopSub: 'Rustning, Utstyr & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN SANCTUM',
    noSafeTitle: '🛡 FRISTED — HELLIGDOMMEN',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↙↙ Emerald Mirage Lagoon (Far SW 1.2km)',
    noTravelLabel: '↙↙ Smaragd-Lagunen (Oaseby 1,2 km)'
  },
  {
    id: 'ashenforge_bastion',
    x: 875,
    z: 885,
    y: 2.85,
    travelX: 875,
    travelZ: 866,
    travelYaw: Math.PI,
    shopTab: 'weapons',
    theme: 'outpost',
    enName: 'ASHENFORGE BASTION',
    noName: 'ASHENFORGE BASTION',
    enSub: 'OBSIDIAN FORGE TOWN & SAFE HAVEN',
    noSub: 'OBSIDIAN-BY & TRYGT FRISTED',
    enShopTitle: 'ASHENFORGE WAR-ARMORY',
    noShopTitle: 'ASHENFORGE VÅPENSMIE',
    enShopSub: 'Heavy Artillery & Gold [Click / B]',
    noShopSub: 'Tunge Våpen & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN FORTRESS',
    noSafeTitle: '🛡 FRISTED — JERNBASTION',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '↘↘ Ashenforge Bastion (Far SE 1.2km)',
    noTravelLabel: '↘↘ Ashenforge Bastion (Vulkanby 1,2 km)'
  },
  {
    id: 'redwood_hollow',
    x: -1460,
    z: -320,
    y: 3.40,
    travelX: -1460,
    travelZ: -301,
    travelYaw: 0,
    shopTab: 'armor',
    theme: 'timber',
    enName: 'REDWOOD HOLLOW',
    noName: 'REDWOOD HOLLOW',
    enSub: 'GIANT SEQUOIA CAMP & SAFE HAVEN',
    noSub: 'KJEMPESKOGBY & TRYGT FRISTED',
    enShopTitle: 'SEQUOIA PELT & ARMOR POST',
    noShopTitle: 'REDWOOD PELSHANDEL',
    enShopSub: 'Master Pelts, Armor & Gold [Click / B]',
    noShopSub: 'Skogrustning, Klær & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN RANGER HALL',
    noSafeTitle: '🛡 FRISTED — SKOGVOKTERHALLEN',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '⇐ Redwood Hollow (Far West 1.5km)',
    noTravelLabel: '⇐ Redwood Hollow (Kjempeskog 1,5 km)'
  },
  {
    id: 'saltflat_station',
    x: 1480,
    z: -260,
    y: 0.85,
    travelX: 1480,
    travelZ: -241,
    travelYaw: 0,
    shopTab: 'weapons',
    theme: 'canyon',
    enName: 'SALTFLAT STATION',
    noName: 'SALTFLAT STASJON',
    enSub: 'ALKALI RAIL DEPOT & SAFE HAVEN',
    noSub: 'SALTSLETTE-DEPOT & TRYGT FRISTED',
    enShopTitle: 'SALTFLAT RIFLE & ORDNANCE',
    noShopTitle: 'SALTFLAT VÅPENSMIE',
    enShopSub: 'Long-Range Rifles & Gold [Click / B]',
    noShopSub: 'Presisjonsrifler & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN TELEGRAPH FORT',
    noSafeTitle: '🛡 FRISTED — TELEGRAFFORTET',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '⇒ Saltflat Station (Far East 1.5km)',
    noTravelLabel: '⇒ Saltflat Stasjon (Saltsletten 1,5 km)'
  },
  {
    id: 'goldenreach_ranch',
    x: -310,
    z: 1490,
    y: 1.25,
    travelX: -310,
    travelZ: 1471,
    travelYaw: Math.PI,
    shopTab: 'armor',
    theme: 'outpost',
    enName: 'GOLDENREACH TOWN',
    noName: 'GOLDENREACH BY',
    enSub: 'SAVANNA CATTLE CAPITAL & SAFE HAVEN',
    noSub: 'PRÆRIEHOVEDSTAD & TRYGT FRISTED',
    enShopTitle: 'GOLDENREACH SADDLERY & TAILOR',
    noShopTitle: 'GOLDENREACH SALMAKERI',
    enShopSub: 'Rancher Gear, Armor & Gold [Click / B]',
    noShopSub: 'Prærierustning & Gull [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN STOCKADE',
    noSafeTitle: '🛡 FRISTED — PRÆRIEFORTET',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '⇓ Goldenreach Town (Far South 1.5km)',
    noTravelLabel: '⇓ Goldenreach By (Sørprærien 1,5 km)'
  },
  {
    id: 'glacier_watch',
    x: 330,
    z: -1510,
    y: 5.40,
    travelX: 330,
    travelZ: -1491,
    travelYaw: 0,
    shopTab: 'weapons',
    theme: 'timber',
    enName: 'GLACIER WATCH',
    noName: 'GLACIER WATCH',
    enSub: 'BOREAL FJORD BASTION & SAFE HAVEN',
    noSub: 'ISFJORD-FESTNING & TRYGT FRISTED',
    enShopTitle: 'FJORD IRONWORKS & ARMORY',
    noShopTitle: 'ISFJORD VÅPENVERKSTED',
    enShopSub: 'Silver & Heavy Arms [Click / B]',
    noShopSub: 'Sølvvåpen & Oppgradering [Klikk / B]',
    enSafeTitle: '🛡 SAFE HAVEN WATCHTOWER',
    noSafeTitle: '🛡 FRISTED — VAKTTÅRNET',
    enSafeSub: 'Monsters Cannot Enter!',
    noSafeSub: 'Monstre slipper aldri inn!',
    enTravelLabel: '⇑ Glacier Watch (Far North Fjord 1.5km)',
    noTravelLabel: '⇑ Glacier Watch (Isfjorden 1,5 km)'
  }
];

export function initFrontierExpansion(ctx) {
  const {
    scene,
    camera,
    renderer,
    playerRig,
    playerState,
    storyState,
    M,
    W,
    C,
    loadedAssets,
    getLang,
    getTerrainHeight,
    addWorldWallCollider,
    resolveWallCollisions,
    pointHitsSolidWall,
    segmentPointDistance,
    awardScaledGold,
    onBossSlainReward,
    recordQuestKill,
    checkStoryProgression,
    saveCareerProgress,
    updateStatusUI,
    showFrontierToast,
    spawnSparkBurst,
    spawnImpact,
    spawnVampireAshDissolution,
    damagePlayer,
    playerHeadPosition,
    playerChestPosition,
    updatePlayerBodyPoints,
    getWeaponDamage,
    getNightMonsterDamage,
    getExtraFoodBonus,
    getExtraPeltBonus,
    getPrestigeHpMult,
    getIsNight,
    getPlayerHiddenStatus,
    openStoreModal,
    entities,
    audio
  } = ctx;

  const expRoot = new THREE.Group();
  expRoot.name = 'FrontierExpansionRoot';
  scene.add(expRoot);

  const campfireBtnEl = document.getElementById('campfire-btn');
  const touchCampfireBtnEl = document.getElementById('btn-touch-campfire');

  const tmpVecA = new THREE.Vector3();
  const tmpVecB = new THREE.Vector3();
  const tmpVecC = new THREE.Vector3();

  // ==========================================================================
  // 1. EKTE PBR-MATERIALER (MED POLY HAVEN NORMAL-/ROUGHNESS-KART & ANTI-TILING)
  // ==========================================================================
  const adobeWallMat = new THREE.MeshStandardMaterial({
    color: 0xdcc5a4,
    map: M.sharedSandstoneTex || null,
    normalMap: M.sharedSandstoneNormalTex || null,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughnessMap: M.sharedSandstoneRoughTex || null,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.36
  });
  if (M.applyAntiTilingSurfaceShader) M.applyAntiTilingSurfaceShader(adobeWallMat, 0.14, 0.85);

  const terracottaRoofMat = new THREE.MeshStandardMaterial({
    color: 0xa84e2e,
    map: M.sharedShingleTex || null,
    normalMap: M.sharedShingleNormalTex || null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: M.sharedShingleRoughTex || null,
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.38
  });
  if (M.applyAntiTilingSurfaceShader) M.applyAntiTilingSurfaceShader(terracottaRoofMat, 0.14, 0.65);

  const safeGlowFloorMat = new THREE.MeshBasicMaterial({
    color: 0x62e88c,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const safeLanternBulbMat = new THREE.MeshBasicMaterial({
    color: 0xffdf88,
    toneMapped: false
  });
  const dryWoodLogMat = new THREE.MeshStandardMaterial({
    color: 0x8b6239,
    map: M.sharedBarkTex || null,
    normalMap: M.sharedBarkNormalTex || null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: M.sharedBarkRoughTex || null,
    roughness: 0.90,
    metalness: 0.0,
    envMapIntensity: 0.32
  });
  const splitWoodEndMat = new THREE.MeshStandardMaterial({
    color: 0xd6b07a,
    map: M.sharedWoodTex || null,
    normalMap: M.sharedWoodNormalTex || null,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: M.sharedWoodRoughTex || null,
    roughness: 0.85,
    metalness: 0.0,
    envMapIntensity: 0.34
  });
  const woodShimmerMat = new THREE.MeshBasicMaterial({
    color: 0xffcf68,
    transparent: true,
    opacity: 0.30,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const signUpdaters = [];
  function makeLocalizedSign(enTitle, noTitle, enSub, noSub, w = 4.2, h = 1.08) {
    const isNo = getLang() === 'no';
    const mesh = W.createWesternSign(isNo ? noTitle : enTitle, isNo ? noSub : enSub, w, h);
    signUpdaters.push(() => {
      const no = getLang() === 'no';
      mesh.userData.updateSign(no ? noTitle : enTitle, no ? noSub : enSub);
    });
    return mesh;
  }

  function createHealthBarOverhead(width = 1.45, height = 0.20) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 44;
    const c2d = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);

    const draw = (hp, maxHp, label, barHex = '#ff4738') => {
      c2d.clearRect(0, 0, 256, 44);
      drawRoundedRect(c2d, 4, 4, 248, 36, 9);
      c2d.fillStyle = 'rgba(20, 10, 6, 0.88)';
      c2d.fill();
      c2d.lineWidth = 2.5;
      c2d.strokeStyle = '#e5b25d';
      c2d.stroke();

      const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
      if (ratio > 0) {
        drawRoundedRect(c2d, 8, 22, Math.max(8, 240 * ratio), 13, 5);
        c2d.fillStyle = barHex;
        c2d.fill();
      }
      c2d.font = 'bold 12px sans-serif';
      c2d.textAlign = 'center';
      c2d.textBaseline = 'middle';
      c2d.fillStyle = '#fff5dc';
      c2d.fillText(`${label} (${Math.ceil(hp)}/${maxHp})`, 128, 13);
      tex.needsUpdate = true;
    };
    mesh.userData.drawBar = draw;
    return mesh;
  }

  function attachRiggedAnimController(charGroup) {
    if (!charGroup) return null;
    const clips = (charGroup.animations && charGroup.animations.length)
      ? charGroup.animations
      : (charGroup.userData && charGroup.userData.animations ? charGroup.userData.animations : null);
    if (!clips || clips.length === 0) return null;

    const root = (charGroup.userData && charGroup.userData.animRoot) || charGroup;
    const mixer = new THREE.AnimationMixer(root);
    let idleClip = null;
    let walkClip = null;
    let runClip = null;
    for (let i = 0; i < clips.length; i++) {
      const nm = (clips[i].name || '').toLowerCase();
      if (!idleClip && (nm.includes('idle') || nm.includes('stand') || nm.includes('eat') || nm.includes('breathe')) && !nm.includes('toidle')) {
        idleClip = clips[i];
      }
      if (!walkClip && nm.includes('walk')) {
        walkClip = clips[i];
      }
      if (!runClip && (nm.includes('gallop') || nm.includes('run') || nm.includes('sprint'))) {
        runClip = clips[i];
      }
    }
    if (!idleClip) idleClip = clips[0];
    if (!walkClip) walkClip = runClip || idleClip;
    if (!runClip) runClip = walkClip;

    const idleAction = mixer.clipAction(idleClip);
    const walkAction = walkClip !== idleClip ? mixer.clipAction(walkClip) : null;
    const runAction = runClip !== walkClip && runClip !== idleClip ? mixer.clipAction(runClip) : walkAction;
    idleAction.play();
    mixer.update(0.04);
    return { mixer, idleAction, walkAction, runAction, mode: 'idle', activeAction: idleAction };
  }

  function updateRiggedAnimController(anim, speed, dt) {
    if (!anim || !anim.mixer) return;
    let wantMode = 'idle';
    let targetAct = anim.idleAction;
    if (speed > 4.6 && anim.runAction) {
      wantMode = 'run';
      targetAct = anim.runAction;
    } else if (speed > 0.35 && anim.walkAction) {
      wantMode = 'walk';
      targetAct = anim.walkAction;
    }
    if (wantMode !== anim.mode && targetAct && targetAct !== anim.activeAction) {
      if (anim.activeAction) anim.activeAction.fadeOut(0.18);
      targetAct.reset().fadeIn(0.18).play();
      anim.activeAction = targetAct;
      anim.mode = wantMode;
    }
    anim.mixer.timeScale = wantMode === 'run' ? 1.18 : 1.0;
    anim.mixer.update(dt);
  }

  function extractFloraSubMeshes(gltfRoot, targetName, isFoliageWind = false) {
    if (!gltfRoot || !gltfRoot.scene) return null;
    const targetObj = gltfRoot.scene.getObjectByName(targetName);
    if (!targetObj) return null;

    gltfRoot.scene.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(targetObj.matrixWorld).invert();
    const parts = [];
    targetObj.traverse((node) => {
      if (!node.isMesh || !node.geometry || !node.material) return;
      const geo = node.geometry.clone();
      const rel = new THREE.Matrix4().multiplyMatrices(invRoot, node.matrixWorld);
      geo.applyMatrix4(rel);
      geo.computeBoundingSphere();

      const rawMat = Array.isArray(node.material) ? node.material[0] : node.material;
      const mat = rawMat.clone();
      const maxAniso = M.maxAnisotropy || 8;
      if (mat.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.anisotropy = maxAniso;
      }
      if (mat.normalMap) mat.normalMap.anisotropy = maxAniso;
      if (mat.roughnessMap) mat.roughnessMap.anisotropy = maxAniso;

      const isAlphaLeaf = mat.alphaTest > 0 || mat.transparent || (mat.name || '').toLowerCase().includes('leaf') || (mat.name || '').toLowerCase().includes('needle') || (mat.name || '').toLowerCase().includes('grass') || (mat.name || '').toLowerCase().includes('fern');
      if (isAlphaLeaf) {
        mat.alphaTest = Math.max(mat.alphaTest || 0, 0.42);
        mat.transparent = false;
        mat.depthWrite = true;
        mat.side = THREE.DoubleSide;
        mat.roughness = THREE.MathUtils.clamp(mat.roughness ?? 0.82, 0.72, 0.90);
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.42;
        if (isFoliageWind && W.applyWindSwayShader) {
          W.applyWindSwayShader(mat, 0.14, 0.25);
        }
      } else {
        mat.roughness = THREE.MathUtils.clamp(mat.roughness ?? 0.90, 0.84, 0.95);
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.34;
      }
      parts.push({ geo, mat, castShadow: false });
    });
    return parts.length > 0 ? parts : null;
  }

  // ==========================================================================
  // 2. 4 KM × 4 KM FOTOGRAMMETRI-NATUR I ROMLIGE SEKTORER (420m CHUNKS FOR 90 FPS VR!)
  // ==========================================================================
  const scenerySectors = [];
  const SECTOR_SIZE = 420;
  const sectorMap = new Map();
  function getOrCreateScenerySector(wx, wz, parentGroup) {
    const gx = Math.floor(wx / SECTOR_SIZE);
    const gz = Math.floor(wz / SECTOR_SIZE);
    const key = `${gx}_${gz}`;
    let sec = sectorMap.get(key);
    if (!sec) {
      const grp = new THREE.Group();
      grp.name = `WildSector_${key}`;
      grp.visible = false;
      parentGroup.add(grp);
      sec = { gx, gz, cx: (gx + 0.5) * SECTOR_SIZE, cz: (gz + 0.5) * SECTOR_SIZE, group: grp };
      sectorMap.set(key, sec);
      scenerySectors.push(sec);
    }
    return sec;
  }

  const outerLandmarkClearSpots = [
    { x: -390, z: -390, r: 32 }, // Silverpine Peak
    { x: 410, z: -370, r: 34 },  // Fort Rattlesnake
    { x: 410, z: 390, r: 34 },   // Brimstone Ghost Town
    { x: -400, z: 395, r: 34 },  // Ancient Stone Circle
    { x: -18, z: 420, r: 32 },   // Dead Man's Oasis
    { x: 14, z: -430, r: 32 },   // Frostfang Timber Mill
    { x: 480, z: 165, r: 32 },   // Diablo Caldera
    { x: -470, z: -175, r: 32 }  // Raven's Roost Observatory
  ];

  function buildOuterWildernessScenery() {
    const rng = createSeededRng(20261128);
    const sceneryGroup = new THREE.Group();
    expRoot.add(sceneryGroup);

    const isInRiverOrTownOrRoad = (x, z) => {
      for (let i = 0; i < OUTER_TOWNS.length; i++) {
        const t = OUTER_TOWNS[i];
        if (Math.hypot(x - t.x, z - t.z) < 35) return true;
      }
      for (let i = 0; i < outerLandmarkClearSpots.length; i++) {
        const lm = outerLandmarkClearSpots[i];
        if (Math.hypot(x - lm.x, z - lm.z) < lm.r) return true;
      }
      // Nordre elv & Søndre prærieelv
      const rNorthZ = -78 + Math.sin(x * 0.011) * 14.0 + Math.sin(x * 0.06) * 3.0;
      if (Math.abs(z - rNorthZ) < 13.5) return true;
      const rSouthZ = 520 + Math.sin(x * 0.0075) * 22.0 + Math.sin(x * 0.045) * 4.2;
      if (Math.abs(z - rSouthZ) < 15.0) return true;

      // Hovedveier N-S, Ø-V, diagonaler og de 4 nye ytterveiene
      if (Math.abs(x) < 9.5 && Math.abs(z) < 1900) return true;
      if (Math.abs(z + 1.5) < 9.5 && Math.abs(x) < 1900) return true;
      if (Math.abs(x - z * 0.985) < 10.5 && Math.abs(x) < 1300) return true;
      if (Math.abs(x + z * 1.015) < 10.5 && Math.abs(x) < 1300) return true;
      if (x < -180 && x > -1650 && Math.abs(z - (-320 * Math.min(1, (-x - 180) / 1280))) < 10.5) return true;
      if (x > 180 && x < 1680 && Math.abs(z - (-260 * Math.min(1, (x - 180) / 1300))) < 10.5) return true;
      if (z > 180 && z < 1680 && Math.abs(x - (-310 * Math.min(1, (z - 180) / 1310))) < 10.5) return true;
      if (z < -180 && z > -1690 && Math.abs(x - (330 * Math.min(1, (-z - 180) / 1330))) < 10.5) return true;
      return false;
    };

    const dummy = new THREE.Object3D();

    const mountInstancedBotanicalBatch = (parts, matrices, receiveShadow = true) => {
      if (!parts || matrices.length === 0) return;
      // Fordel instanser i 420m×420m sektorer slik at GPU kun rendrer skogen rundt spilleren!
      const buckets = new Map();
      for (let i = 0; i < matrices.length; i++) {
        const m = matrices[i];
        const wx = m.elements[12];
        const wz = m.elements[14];
        const sec = getOrCreateScenerySector(wx, wz, sceneryGroup);
        let arr = buckets.get(sec);
        if (!arr) {
          arr = [];
          buckets.set(sec, arr);
        }
        arr.push(m);
      }
      for (const [sec, secMats] of buckets.entries()) {
        for (let p = 0; p < parts.length; p++) {
          const im = new THREE.InstancedMesh(parts[p].geo, parts[p].mat, secMats.length);
          im.castShadow = false;
          im.receiveShadow = receiveShadow;
          for (let i = 0; i < secMats.length; i++) {
            im.setMatrixAt(i, secMats[i]);
          }
          im.instanceMatrix.needsUpdate = true;
          im.computeBoundingSphere();
          sec.group.add(im);
        }
      }
    };

    // --- A) EKTE POLY HAVEN FOTOGRAMMETRI-TRÆR OVER HELE 4 KM-KONTINENTET ---
    const pineAParts = extractFloraSubMeshes(loadedAssets && loadedAssets.trees, 'pine_a_lod0', true);
    const pineBParts = extractFloraSubMeshes(loadedAssets && loadedAssets.trees, 'pine_b_lod0', true);
    const oakParts = extractFloraSubMeshes(loadedAssets && loadedAssets.trees, 'oak_a_lod0', true);
    const deadParts = extractFloraSubMeshes(loadedAssets && loadedAssets.trees, 'dead_a_lod0', false);

    if (pineAParts || pineBParts) {
      const pineMatsA = [];
      const pineMatsB = [];
      const redwoodMats = [];
      // 1) Nordskogen, Frostpeak & Glacierfjord Boreal Taiga (760 furutrær)
      for (let i = 0; i < 4200 && (pineMatsA.length + pineMatsB.length) < 760; i++) {
        const px = -1820 + rng() * 3640;
        const pz = -1850 + rng() * 1660; // z: -1850 .. -190
        if (Math.abs(px) < 205 && Math.abs(pz) < 205) continue;
        if (px > 950 && pz > -650) continue; // Hold saltsletten åpen
        if (isInRiverOrTownOrRoad(px, pz)) continue;
        const py = getTerrainHeight(px, pz);
        const sc = 0.85 + rng() * 0.92;
        dummy.position.set(px, py - 0.08, pz);
        dummy.rotation.set((rng() - 0.5) * 0.05, rng() * Math.PI * 2, (rng() - 0.5) * 0.05);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        if (rng() < 0.54 || !pineBParts) pineMatsA.push(dummy.matrix.clone());
        else pineMatsB.push(dummy.matrix.clone());
      }

      // 2) Redwood Mist Valley i vest (x: -1850..-980, z: -880..+240) — Kolossale Sequoia-kjempetrær!
      for (let i = 0; i < 1600 && redwoodMats.length < 260; i++) {
        const rx = -1840 + rng() * 860;
        const rz = -860 + rng() * 1100;
        if (isInRiverOrTownOrRoad(rx, rz)) continue;
        const ry = getTerrainHeight(rx, rz);
        const sc = 1.45 + rng() * 1.40;
        dummy.position.set(rx, ry - 0.12, rz);
        dummy.rotation.set((rng() - 0.5) * 0.04, rng() * Math.PI * 2, (rng() - 0.5) * 0.04);
        dummy.scale.set(sc * 1.12, sc * 1.42, sc * 1.12);
        dummy.updateMatrix();
        redwoodMats.push(dummy.matrix.clone());
        if (sc > 2.1 && addWorldWallCollider) {
          addWorldWallCollider(rx - 0.85, rx + 0.85, rz - 0.85, rz + 0.85, ry + 8.0);
        }
      }

      mountInstancedBotanicalBatch(pineAParts || pineBParts, pineMatsA);
      if (pineBParts) mountInstancedBotanicalBatch(pineBParts, pineMatsB);
      mountInstancedBotanicalBatch(pineBParts || pineAParts, redwoodMats);
    } else {
      // Fallback hvis trees.glb mangler
      const fallbackCount = 420;
      const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.8, 7);
      const coneGeo = new THREE.ConeGeometry(1.85, 4.6, 8);
      const pineMat = new THREE.MeshStandardMaterial({ color: 0x355834, map: M.sharedFoliageTex || null, roughness: 0.88 });
      const instT = new THREE.InstancedMesh(trunkGeo, M.logTimberMat || dryWoodLogMat, fallbackCount);
      const instC = new THREE.InstancedMesh(coneGeo, pineMat, fallbackCount);
      let idx = 0;
      for (let i = 0; i < 2000 && idx < fallbackCount; i++) {
        const px = -1650 + rng() * 3300;
        const pz = -1750 + rng() * 1500;
        if (Math.abs(px) < 205 && Math.abs(pz) < 205) continue;
        if (isInRiverOrTownOrRoad(px, pz)) continue;
        const py = getTerrainHeight(px, pz);
        dummy.position.set(px, py + 1.4, pz);
        dummy.scale.setScalar(1.0);
        dummy.updateMatrix();
        instT.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(px, py + 3.8, pz);
        dummy.updateMatrix();
        instC.setMatrixAt(idx++, dummy.matrix);
      }
      instT.count = idx;
      instC.count = idx;
      sceneryGroup.add(instT, instC);
    }

    // 3) Cottonwood / Eiketrær langs Søndre Prærieelv & Golden Savanna (240 trær) + Døde ørkentrær i Saltflat/Brimstone (120 trær)
    if (oakParts) {
      const oakMats = [];
      for (let i = 0; i < 1800 && oakMats.length < 240; i++) {
        const ox = -1650 + rng() * 3100;
        const oz = 210 + rng() * 1580;
        if (ox > 520 && oz < 950) continue; // Vulkansk sone i SØ holdes tørr
        if (isInRiverOrTownOrRoad(ox, oz)) continue;
        const oy = getTerrainHeight(ox, oz);
        const sc = 0.85 + rng() * 0.85;
        dummy.position.set(ox, oy - 0.08, oz);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        oakMats.push(dummy.matrix.clone());
      }
      mountInstancedBotanicalBatch(oakParts, oakMats);
    }

    if (deadParts) {
      const deadMats = [];
      for (let i = 0; i < 1200 && deadMats.length < 130; i++) {
        const dx = 220 + rng() * 1600;
        const dz = -950 + rng() * 1900;
        if (isInRiverOrTownOrRoad(dx, dz)) continue;
        const dy = getTerrainHeight(dx, dz);
        const sc = 0.85 + rng() * 0.90;
        dummy.position.set(dx, dy - 0.06, dz);
        dummy.rotation.set((rng() - 0.5) * 0.08, rng() * Math.PI * 2, (rng() - 0.5) * 0.08);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        deadMats.push(dummy.matrix.clone());
      }
      mountInstancedBotanicalBatch(deadParts, deadMats);
    }

    // --- B) FOTOGRAMMETRI-BUSKER, BREGNER & VINDSVAIENDE 3D-PRÆRIEGRESS ---
    const bushParts = extractFloraSubMeshes(loadedAssets && loadedAssets.shrubs, 'bush_a_lod1', true);
    if (bushParts) {
      const bushMats = [];
      for (let i = 0; i < 2600 && bushMats.length < 520; i++) {
        const bx = -1820 + rng() * 3640;
        const bz = -1820 + rng() * 3640;
        if (Math.abs(bx) < 205 && Math.abs(bz) < 205) continue;
        if (bx > 1180 && bx < 1780 && bz > -520 && bz < -40) continue; // Åpen hvit saltslette
        if (isInRiverOrTownOrRoad(bx, bz)) continue;
        const by = getTerrainHeight(bx, bz);
        const sc = 0.85 + rng() * 0.95;
        dummy.position.set(bx, by - 0.04, bz);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        bushMats.push(dummy.matrix.clone());
      }
      mountInstancedBotanicalBatch(bushParts, bushMats, false);
    }

    const grassParts = extractFloraSubMeshes(loadedAssets && loadedAssets.undergrowth, 'grass_a', true);
    const fernParts = extractFloraSubMeshes(loadedAssets && loadedAssets.undergrowth, 'fern_a', true);
    const lupineParts = extractFloraSubMeshes(loadedAssets && loadedAssets.undergrowth, 'flower_lupine_a', true);

    if (grassParts) {
      const grassMats = [];
      for (let i = 0; i < 5500 && grassMats.length < 1350; i++) {
        const gx = -1820 + rng() * 3640;
        const gz = -1820 + rng() * 3640;
        if (Math.abs(gx) < 205 && Math.abs(gz) < 205) continue;
        if (gx > 1180 && gx < 1780 && gz > -520 && gz < -40) continue;
        if (isInRiverOrTownOrRoad(gx, gz)) continue;
        const gy = getTerrainHeight(gx, gz);
        const sc = 1.05 + rng() * 1.15;
        dummy.position.set(gx, gy - 0.03, gz);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.set(sc * 1.2, sc, sc * 1.2);
        dummy.updateMatrix();
        grassMats.push(dummy.matrix.clone());
      }
      mountInstancedBotanicalBatch(grassParts, grassMats, false);
    }

    if (fernParts) {
      const fernMats = [];
      for (let i = 0; i < 1800 && fernMats.length < 360; i++) {
        const fx = -1840 + rng() * 2300;
        const fz = -1800 + rng() * 2050;
        if (Math.abs(fx) < 205 && Math.abs(fz) < 205) continue;
        if (isInRiverOrTownOrRoad(fx, fz)) continue;
        const fy = getTerrainHeight(fx, fz);
        const sc = 1.0 + rng() * 1.1;
        dummy.position.set(fx, fy - 0.02, fz);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        fernMats.push(dummy.matrix.clone());
      }
      mountInstancedBotanicalBatch(fernParts, fernMats, false);
    }

    if (lupineParts) {
      const lupMats = [];
      for (let i = 0; i < 1400 && lupMats.length < 280; i++) {
        const lx = -1750 + rng() * 3200;
        const lz = -1750 + rng() * 3450;
        if (Math.abs(lx) < 205 && Math.abs(lz) < 205) continue;
        if (lx > 600) continue;
        if (isInRiverOrTownOrRoad(lx, lz)) continue;
        const ly = getTerrainHeight(lx, lz);
        const sc = 1.1 + rng() * 0.95;
        dummy.position.set(lx, ly - 0.02, lz);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        lupMats.push(dummy.matrix.clone());
      }
      mountInstancedBotanicalBatch(lupineParts, lupMats, false);
    }

    // --- C) PBR SAGUARO-KAKTUSER, SANDSTEINSBLOKKER OG VULKANSKE BASALT-SPIR ---
    const cactusCount = 380;
    const cacMainGeo = new THREE.CylinderGeometry(0.24, 0.30, 3.1, 10);
    const cacArmGeo = new THREE.CylinderGeometry(0.16, 0.19, 1.35, 8);
    const cactusMat = new THREE.MeshStandardMaterial({
      color: 0x4b773e,
      bumpMap: M.sharedOrganicNoiseBumpTex || null,
      bumpScale: 0.025,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.35
    });
    const cacMainMats = [];
    const cacArmMats = [];
    for (let i = 0; i < 3600 && cacMainMats.length < cactusCount; i++) {
      const cx = -1650 + rng() * 3450;
      const cz = -1250 + rng() * 3050;
      if (Math.abs(cx) < 208 && Math.abs(cz) < 208) continue;
      if (cx < -160 && cz < -140) continue; // Ingen kaktus i nordvestlig furu-/redwoodskog
      if (cz < -980) continue; // Ingen kaktus i arktisk isfjord
      if (isInRiverOrTownOrRoad(cx, cz)) continue;
      const cy = getTerrainHeight(cx, cz);
      const sc = 0.85 + rng() * 0.78;
      const yaw = rng() * Math.PI * 2;
      dummy.position.set(cx, cy + 1.5 * sc, cz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      cacMainMats.push(dummy.matrix.clone());

      dummy.position.set(cx + Math.cos(yaw) * 0.42 * sc, cy + 2.05 * sc, cz + Math.sin(yaw) * 0.42 * sc);
      dummy.rotation.set(0, yaw, -0.45);
      dummy.updateMatrix();
      cacArmMats.push(dummy.matrix.clone());
    }
    mountInstancedBotanicalBatch([{ geo: cacMainGeo, mat: cactusMat, castShadow: false }], cacMainMats, false);
    mountInstancedBotanicalBatch([{ geo: cacArmGeo, mat: cactusMat, castShadow: false }], cacArmMats, false);

    const boulderGeo = new THREE.DodecahedronGeometry(1.55, 1);
    const boulderMat = new THREE.MeshStandardMaterial({
      color: 0xa4795d,
      map: M.sharedSandstoneTex || null,
      normalMap: M.sharedSandstoneNormalTex || null,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: M.sharedSandstoneRoughTex || null,
      roughness: 0.93,
      metalness: 0.0,
      envMapIntensity: 0.34
    });
    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x3b363a,
      map: M.sharedSandstoneTex || null,
      normalMap: M.sharedSandstoneNormalTex || null,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: M.sharedSandstoneRoughTex || null,
      roughness: 0.90,
      metalness: 0.04,
      envMapIntensity: 0.36
    });
    const boulderMats = [];
    const basaltMats = [];
    for (let i = 0; i < 2400 && boulderMats.length < 320; i++) {
      const bx = -1840 + rng() * 3680;
      const bz = -1840 + rng() * 3680;
      if (Math.abs(bx) < 208 && Math.abs(bz) < 208) continue;
      if (isInRiverOrTownOrRoad(bx, bz)) continue;
      const by = getTerrainHeight(bx, bz);
      const sx = 1.1 + rng() * 2.4;
      const sy = 0.85 + rng() * 2.1;
      const sz = 1.1 + rng() * 2.3;
      dummy.position.set(bx, by + sy * 0.65, bz);
      dummy.rotation.set((rng() - 0.5) * 0.25, rng() * Math.PI * 2, (rng() - 0.5) * 0.25);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      boulderMats.push(dummy.matrix.clone());
      if (sx > 2.25 && addWorldWallCollider) {
        const rad = Math.max(sx, sz) * 1.12;
        addWorldWallCollider(bx - rad, bx + rad, bz - rad, bz + rad, by + sy * 2.2);
      }
    }
    for (let i = 0; i < 1100 && basaltMats.length < 140; i++) {
      const vx = 195 + rng() * 1580;
      const vz = 160 + rng() * 1580;
      if (isInRiverOrTownOrRoad(vx, vz)) continue;
      const vy = getTerrainHeight(vx, vz);
      const sc = 0.9 + rng() * 1.75;
      dummy.position.set(vx, vy + 2.3 * sc, vz);
      dummy.rotation.set((rng() - 0.5) * 0.16, rng() * Math.PI * 2, (rng() - 0.5) * 0.16);
      dummy.scale.set(sc, sc * (1.0 + rng() * 0.45), sc);
      dummy.updateMatrix();
      basaltMats.push(dummy.matrix.clone());
    }
    mountInstancedBotanicalBatch([{ geo: boulderGeo, mat: boulderMat, castShadow: false }], boulderMats, true);
    mountInstancedBotanicalBatch([{ geo: new THREE.ConeGeometry(1.55, 5.4, 7), mat: basaltMat, castShadow: false }], basaltMats, false);

    // --- D) 12 KONTINENTALE VEISKILT TIL ALLE MELLOM- OG YTTERBYER ---
    const trailSigns = [
      { x: -185, z: -192, yaw: 0.78, enT: '↖ SILVER CREEK & FROSTPEAK', noT: '↖ SILVER CREEK & FROSTPEAK', enS: 'Safe Havens & Northern Trail', noS: 'Trygge Fristeder & Nordveien' },
      { x: 196, z: -182, yaw: -0.78, enT: '↗ COPPER MESA & SUNFIRE', noT: '↗ COPPER MESA & SUNFIRE', enS: 'Safe Havens & Canyon Highway', noS: 'Trygge Fristeder & Kløfteveien' },
      { x: -190, z: 194, yaw: 2.35, enT: '↙ SANCTUARY & EMERALD LAGOON', noT: '↙ SANCTUARY & SMARAGDOASEN', enS: 'Oasis Safe Havens', noS: 'Oasebyer med Fristed' },
      { x: 194, z: 190, yaw: -2.35, enT: '↘ IRONWOOD & ASHENFORGE', noT: '↘ IRONWOOD & ASHENFORGE', enS: 'Safe Havens & Volcanic Trail', noS: 'Trygge Fristeder & Vulkanveien' },
      { x: -545, z: -555, yaw: 0.78, enT: '↖ FROSTPEAK CITADEL', noT: '↖ FROSTPEAK CITADEL', enS: 'Glacier Titan & Safe Hall', noS: 'Is-Titanen & Fjell-Fristed' },
      { x: 560, z: -540, yaw: -0.78, enT: '↗ SUNFIRE CANYON CITY', noT: '↗ SUNFIRE KLØFTEBY', enS: 'Sunstone Emperor & Armory', noS: 'Sol-Keiseren & Våpensmie' },
      { x: -555, z: 550, yaw: 2.35, enT: '↙ EMERALD MIRAGE LAGOON', noT: '↙ SMARAGD-LAGUNEN', enS: 'Lush Lagoon & Safe Haven', noS: 'Grønn Lagune & Fristed' },
      { x: 555, z: 560, yaw: -2.35, enT: '↘ ASHENFORGE BASTION', noT: '↘ ASHENFORGE BASTION', enS: 'Ignis Rex & War-Armory', noS: 'Ignis Rex & Våpensmie' },
      { x: -820, z: -195, yaw: 1.42, enT: '⇐ REDWOOD HOLLOW (650m)', noT: '⇐ REDWOOD HOLLOW (650m)', enS: 'Sequoia Valley & Kodiak Monarch', noS: 'Kjempeskogen & Thornback' },
      { x: 840, z: -155, yaw: -1.42, enT: '⇒ SALTFLAT STATION (640m)', noT: '⇒ SALTFLAT STASJON (640m)', enS: 'Alkali Flats & Colonel Vargas', noS: 'Saltsletten & Oberst Vargas' },
      { x: -185, z: 860, yaw: 2.92, enT: '⇓ GOLDENREACH TOWN (630m)', noT: '⇓ GOLDENREACH BY (630m)', enS: 'Golden Savanna & Wild Mustangs', noS: 'Sørprærien & Villmustanger' },
      { x: 195, z: -870, yaw: -0.22, enT: '⇑ GLACIER WATCH (640m)', noT: '⇑ GLACIER WATCH (640m)', enS: 'Boreal Fjord & Fenrir Matriarch', noS: 'Isfjorden & Fenrir-Matriarken' }
    ];
    trailSigns.forEach((ts) => {
      const postGrp = new THREE.Group();
      const sy = getTerrainHeight(ts.x, ts.z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.5, 8), M.darkWoodMat || dryWoodLogMat);
      post.position.y = 1.25;
      post.castShadow = true;
      postGrp.add(post);
      const sign = makeLocalizedSign(ts.enT, ts.noT, ts.enS, ts.noS, 3.5, 0.90);
      sign.position.set(0, 2.25, 0.08);
      postGrp.add(sign);
      postGrp.position.set(ts.x, sy, ts.z);
      postGrp.rotation.y = ts.yaw;
      sceneryGroup.add(postGrp);
    });
  }

  // ==========================================================================
  // 3. 12 YTTERBYER MED TRYGGE FRISTEDER ("SAFE HAVENS") OG HANDELSBUTIKKER
  // ==========================================================================
  const outerSafeZones = [];
  const outerTownGroups = [];
  const outerTownShopAnchors = [];
  const allOuterShopHitMeshes = [];
  const townCampfireFlames = [];

  function buildOuterTownsAndSafeHavens() {
    OUTER_TOWNS.forEach((town, tIdx) => {
      const townGrp = new THREE.Group();
      const baseY = getTerrainHeight(town.x, town.z);
      townGrp.position.set(town.x, baseY, town.z);
      townGrp.visible = false;
      expRoot.add(townGrp);
      outerTownGroups.push({ group: townGrp, x: town.x, z: town.z });

      const wallMat =
        town.theme === 'oasis' ? adobeWallMat :
        (town.theme === 'canyon' ? (M.crimsonRockMat || M.woodWallMat) :
        (town.theme === 'timber' ? (M.logTimberMat || M.woodWallMat) : M.woodWallMat));
      const trimMat = M.darkWoodMat || dryWoodLogMat;
      const roofMat = town.theme === 'oasis' ? terracottaRoofMat : (M.shingleMat || terracottaRoofMat);

      // --- A) BYPORT / VELKOMSTPORTAL ---
      const gateZ = town.z < 0 ? 15.5 : -15.5;
      const gateFaceYaw = town.z < 0 ? 0 : Math.PI;
      const gateGrp = new THREE.Group();
      gateGrp.position.set(0, 0, gateZ);
      gateGrp.rotation.y = gateFaceYaw;
      [-4.2, 4.2].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.6, 10), trimMat);
        pillar.position.set(px, 2.3, 0);
        pillar.castShadow = true;
        gateGrp.add(pillar);
      });
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.38, 0.38), trimMat);
      crossBeam.position.set(0, 4.5, 0);
      crossBeam.castShadow = true;
      gateGrp.add(crossBeam);
      const townSign = makeLocalizedSign(town.enName, town.noName, town.enSub, town.noSub, 6.2, 1.32);
      townSign.position.set(0, 4.55, 0.24);
      gateGrp.add(townSign);
      const townSignBack = makeLocalizedSign(town.enName, town.noName, town.enSub, town.noSub, 6.2, 1.32);
      townSignBack.position.set(0, 4.55, -0.24);
      townSignBack.rotation.y = Math.PI;
      gateGrp.add(townSignBack);
      townGrp.add(gateGrp);

      // --- B) FRISTED / SAFE HAVEN BYGNING (x = -9.5) ---
      const shX = -9.5;
      const shZ = 0;
      const shW = 8.4;
      const shD = 7.6;
      const shH = 3.5;
      const safeGrp = new THREE.Group();
      safeGrp.position.set(shX, 0, shZ);
      townGrp.add(safeGrp);

      if (M.createContactShadow) {
        const shShadow = M.createContactShadow(shW + 2.4, shD + 2.4, 0.42);
        shShadow.position.y = 0.02;
        safeGrp.add(shShadow);
      }

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(shW + 0.8, 0.22, shD + 0.8), M.stonePlinthMat || trimMat);
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      safeGrp.add(plinth);

      const safeRug = new THREE.Mesh(new THREE.PlaneGeometry(shW - 1.0, shD - 1.0), safeGlowFloorMat);
      safeRug.rotation.x = -Math.PI / 2;
      safeRug.position.y = 0.24;
      safeGrp.add(safeRug);

      const wallThick = 0.34;
      const backW = new THREE.Mesh(new THREE.BoxGeometry(wallThick, shH, shD), wallMat);
      backW.position.set(-shW * 0.5, shH * 0.5 + 0.2, 0);
      backW.castShadow = true;
      backW.receiveShadow = true;
      safeGrp.add(backW);

      const northW = new THREE.Mesh(new THREE.BoxGeometry(shW, shH, wallThick), wallMat);
      northW.position.set(0, shH * 0.5 + 0.2, -shD * 0.5);
      northW.castShadow = true;
      northW.receiveShadow = true;
      safeGrp.add(northW);

      const southW = new THREE.Mesh(new THREE.BoxGeometry(shW, shH, wallThick), wallMat);
      southW.position.set(0, shH * 0.5 + 0.2, shD * 0.5);
      southW.castShadow = true;
      southW.receiveShadow = true;
      safeGrp.add(southW);

      const doorHalf = 1.35;
      const segLen = (shD - doorHalf * 2) * 0.5;
      [-1, 1].forEach((side) => {
        const fw = new THREE.Mesh(new THREE.BoxGeometry(wallThick, shH, segLen), wallMat);
        fw.position.set(shW * 0.5, shH * 0.5 + 0.2, side * (doorHalf + segLen * 0.5));
        fw.castShadow = true;
        fw.receiveShadow = true;
        safeGrp.add(fw);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.06, 0.85, doorHalf * 2 + 0.2), wallMat);
      lintel.position.set(shW * 0.5, shH + 0.2 - 0.42, 0);
      safeGrp.add(lintel);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(shW + 1.8, 0.32, shD + 1.2), roofMat);
      roof.position.set(0.35, shH + 0.36, 0);
      roof.castShadow = true;
      roof.receiveShadow = true;
      safeGrp.add(roof);

      const falseFront = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.45, shD + 0.6), wallMat);
      falseFront.position.set(shW * 0.5 + 0.65, shH + 1.05, 0);
      falseFront.castShadow = true;
      safeGrp.add(falseFront);

      const safeSign = makeLocalizedSign(town.enSafeTitle, town.noSafeTitle, town.enSafeSub, town.noSafeSub, 4.8, 1.15);
      safeSign.position.set(shW * 0.5 + 0.84, shH + 1.05, 0);
      safeSign.rotation.y = Math.PI / 2;
      safeGrp.add(safeSign);

      [-1.75, 1.75].forEach((lz) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), safeLanternBulbMat);
        bulb.position.set(shW * 0.5 + 0.45, 2.55, lz);
        safeGrp.add(bulb);
      });
      if (W.registerWorldVirtualLight) {
        W.registerWorldVirtualLight(new THREE.Vector3(town.x + shX + 1.5, baseY + 2.6, town.z + shZ), 0xffcf70, 5.2, 22, 2);
      }

      const bunk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 2.4), trimMat);
      bunk.position.set(-shW * 0.5 + 1.05, 0.5, -1.8);
      safeGrp.add(bunk);
      const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.55, 10), M.wroughtIronMat || trimMat);
      brazier.position.set(-1.2, 0.5, 1.6);
      safeGrp.add(brazier);
      const brazierFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.65, 7),
        new THREE.MeshBasicMaterial({ color: 0xff9428, toneMapped: false })
      );
      brazierFlame.position.set(-1.2, 0.95, 1.6);
      brazierFlame.userData.baseY = 0.95;
      brazierFlame.userData.phase = tIdx * 1.7;
      safeGrp.add(brazierFlame);
      townCampfireFlames.push(brazierFlame);

      const wxMin = town.x + shX - shW * 0.5;
      const wxMax = town.x + shX + shW * 0.5;
      const wzMin = town.z + shZ - shD * 0.5;
      const wzMax = town.z + shZ + shD * 0.5;
      if (addWorldWallCollider) {
        addWorldWallCollider(wxMin - 0.22, wxMin + 0.22, wzMin - 0.2, wzMax + 0.2, baseY + 4.2);
        addWorldWallCollider(wxMin - 0.2, wxMax + 0.2, wzMin - 0.22, wzMin + 0.22, baseY + 4.2);
        addWorldWallCollider(wxMin - 0.2, wxMax + 0.2, wzMax - 0.22, wzMax + 0.22, baseY + 4.2);
        addWorldWallCollider(wxMax - 0.22, wxMax + 0.22, wzMin - 0.2, town.z + shZ - doorHalf, baseY + 4.2);
        addWorldWallCollider(wxMax - 0.22, wxMax + 0.22, town.z + shZ + doorHalf, wzMax + 0.2, baseY + 4.2);
      }

      outerSafeZones.push({
        townId: town.id,
        enName: town.enName,
        noName: town.noName,
        minX: wxMin - 0.4,
        maxX: wxMax + 1.6,
        minZ: wzMin - 0.4,
        maxZ: wzMax + 0.4,
        cx: town.x + shX,
        cz: town.z + shZ,
        repelPad: 2.2
      });

      // --- C) HANDELSSTASJON / BUTIKK (x = +9.5) ---
      const stX = 9.5;
      const stZ = 0;
      const storeGrp = new THREE.Group();
      storeGrp.position.set(stX, 0, stZ);
      townGrp.add(storeGrp);

      if (M.createContactShadow) {
        const stShadow = M.createContactShadow(9.6, 8.6, 0.42);
        stShadow.position.y = 0.02;
        storeGrp.add(stShadow);
      }

      const shopHitMeshes = [];
      const deck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 7.2), trimMat);
      deck.position.y = 0.12;
      deck.receiveShadow = true;
      storeGrp.add(deck);

      const storeBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 6.6), wallMat);
      storeBody.position.set(1.2, 1.92, 0);
      storeBody.castShadow = true;
      storeBody.receiveShadow = true;
      storeGrp.add(storeBody);
      shopHitMeshes.push(storeBody);

      const storeRoof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.30, 7.4), roofMat);
      storeRoof.position.set(0, 3.74, 0);
      storeRoof.castShadow = true;
      storeRoof.receiveShadow = true;
      storeGrp.add(storeRoof);

      const storeFrontCrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.4, 6.8), wallMat);
      storeFrontCrest.position.set(-3.85, 4.45, 0);
      storeFrontCrest.castShadow = true;
      storeGrp.add(storeFrontCrest);

      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.12, 3.8), M.lightWoodMat || trimMat);
      counter.position.set(-2.35, 0.80, 0);
      counter.castShadow = true;
      storeGrp.add(counter);
      shopHitMeshes.push(counter);

      if (C.createTailorNPC || C.createGunsmithNPC) {
        const clerk = town.shopTab === 'weapons' && C.createGunsmithNPC
          ? C.createGunsmithNPC(shopHitMeshes)
          : C.createTailorNPC(shopHitMeshes);
        clerk.position.set(-1.25, 0.24, 0);
        clerk.rotation.y = -Math.PI / 2;
        storeGrp.add(clerk);
      }

      const shopSign = makeLocalizedSign(town.enShopTitle, town.noShopTitle, town.enShopSub, town.noShopSub, 4.9, 1.15);
      shopSign.position.set(-4.04, 4.45, 0);
      shopSign.rotation.y = -Math.PI / 2;
      storeGrp.add(shopSign);
      shopHitMeshes.push(shopSign);

      if (W.createDetailedBarrel) {
        const b1 = W.createDetailedBarrel();
        b1.position.set(-2.6, 0.65, 2.55);
        storeGrp.add(b1);
      }
      if (W.createWagonWheel) {
        const wh = W.createWagonWheel();
        wh.position.set(-2.4, 0.78, -2.65);
        wh.rotation.y = Math.PI / 2;
        storeGrp.add(wh);
      }

      if (addWorldWallCollider) {
        addWorldWallCollider(town.x + stX - 1.5, town.x + stX + 3.9, town.z + stZ - 3.4, town.z + stZ + 3.4, baseY + 4.2);
      }

      shopHitMeshes.forEach((hm) => {
        hm.userData.outerShopTab = town.shopTab;
        allOuterShopHitMeshes.push(hm);
      });
      outerTownShopAnchors.push({
        town,
        x: town.x + stX - 2.35,
        y: baseY,
        z: town.z + stZ,
        tab: town.shopTab,
        hitMeshes: shopHitMeshes
      });

      // --- D) TORG-LEIRBÅL MIDT PÅ BYTORGET ---
      const plazaRing = new THREE.Group();
      for (let s = 0; s < 10; s++) {
        const ang = (s / 10) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), M.stonePlinthMat || trimMat);
        st.position.set(Math.cos(ang) * 0.95, 0.12, Math.sin(ang) * 0.95);
        plazaRing.add(st);
      }
      for (let l = 0; l < 4; l++) {
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 7), dryWoodLogMat);
        lg.position.y = 0.20;
        lg.rotation.z = Math.PI / 2 - 0.25;
        lg.rotation.y = (l / 4) * Math.PI;
        plazaRing.add(lg);
      }
      const pFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 1.05, 8),
        new THREE.MeshBasicMaterial({ color: 0xff8c24, toneMapped: false })
      );
      pFlame.position.y = 0.62;
      pFlame.userData.baseY = 0.62;
      pFlame.userData.phase = tIdx * 2.3 + 0.6;
      plazaRing.add(pFlame);
      townCampfireFlames.push(pFlame);
      townGrp.add(plazaRing);

      if (W.registerWorldVirtualLight) {
        W.registerWorldVirtualLight(new THREE.Vector3(town.x, baseY + 1.5, town.z), 0xff8a2b, 5.6, 24, 2);
      }

      if (town.theme === 'oasis') {
        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(4.4, 24),
          new THREE.MeshStandardMaterial({
            color: 0x1c788a,
            normalMap: M.sharedWaterRippleNormalTex || null,
            normalScale: new THREE.Vector2(0.45, 0.45),
            roughness: 0.08,
            metalness: 0.04,
            envMapIntensity: 1.15
          })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(0, 0.05, -7.2);
        townGrp.add(pool);

        const frondMat = new THREE.MeshStandardMaterial({
          color: 0x457d38,
          map: M.sharedFoliageTex || null,
          roughness: 0.82,
          metalness: 0.0,
          side: THREE.DoubleSide
        });
        [[-4.2, -7.5], [4.4, -7.0], [0.2, -11.4]].forEach(([px, pz]) => {
          const palm = new THREE.Group();
          const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 4.8, 9), dryWoodLogMat);
          pTrunk.position.y = 2.4;
          pTrunk.castShadow = true;
          palm.add(pTrunk);
          for (let f = 0; f < 7; f++) {
            const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 2.3), frondMat);
            const fa = (f / 7) * Math.PI * 2;
            frond.position.set(Math.sin(fa) * 0.98, 4.75, Math.cos(fa) * 0.98);
            frond.rotation.y = fa;
            frond.rotation.x = 0.42;
            frond.castShadow = true;
            palm.add(frond);
          }
          palm.position.set(px, 0, pz);
          townGrp.add(palm);
        });
      }
    });
  }

  // ==========================================================================
  // 4. VEDSANKING (230+ VEDSTABLER I HELE 4KM-KONTINENTET) & LEIRBÅL [X]
  // ==========================================================================
  const firewoodPickups = [];
  const firewoodHitMeshes = [];

  function buildFirewoodNodes() {
    const rng = createSeededRng(884422);
    const fixedSpots = [
      { x: -12.5, z: -26.5, amt: 2 },
      { x: 11.0, z: -31.0, amt: 2 },
      { x: -4.5, z: -42.0, amt: 2 },
      { x: 16.5, z: 26.0, amt: 1 },
      { x: -25.0, z: 18.0, amt: 1 },
      { x: 38.0, z: -8.0, amt: 2 },
      { x: -42.0, z: -12.0, amt: 2 }
    ];

    for (let i = 0; i < 65; i++) {
      let fx = -380 + rng() * 760;
      let fz = -380 + rng() * 760;
      if (Math.abs(fx) < 23 && Math.abs(fz) < 23) {
        fx = (fx < 0 ? -1 : 1) * (32 + rng() * 60);
      }
      fixedSpots.push({ x: fx, z: fz, amt: rng() < 0.42 ? 2 : 1 });
    }
    for (let i = 0; i < 84; i++) {
      let fx = -1090 + rng() * 2180;
      let fz = -1090 + rng() * 2180;
      if (Math.abs(fx) < 380 && Math.abs(fz) < 380) {
        fx = (fx < 0 ? -1 : 1) * (420 + rng() * 640);
      }
      fixedSpots.push({ x: fx, z: fz, amt: rng() < 0.55 ? 2 : 1 });
    }
    // 76 ekstra vedstabler ut i de nye 1.1..1.85 km ytterregionene (Redwood, Saltflat, Savanna, Glacierfjord)
    for (let i = 0; i < 76; i++) {
      let fx = -1820 + rng() * 3640;
      let fz = -1820 + rng() * 3640;
      if (Math.abs(fx) < 1050 && Math.abs(fz) < 1050) {
        fx = (fx < 0 ? -1 : 1) * (1120 + rng() * 680);
      }
      fixedSpots.push({ x: fx, z: fz, amt: rng() < 0.65 ? 2 : 1 });
    }

    const logGeo = new THREE.CylinderGeometry(0.095, 0.105, 0.92, 8);
    logGeo.rotateZ(Math.PI / 2);
    const ringGeo = new THREE.RingGeometry(0.46, 0.62, 16);
    ringGeo.rotateX(-Math.PI / 2);
    const hitGeo = new THREE.SphereGeometry(0.68, 8, 6);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    fixedSpots.forEach((sp, idx) => {
      const grp = new THREE.Group();
      const gy = getTerrainHeight(sp.x, sp.z);
      grp.position.set(sp.x, gy, sp.z);
      grp.rotation.y = (idx * 1.37) % (Math.PI * 2);

      const l1 = new THREE.Mesh(logGeo, dryWoodLogMat);
      l1.position.set(0, 0.10, -0.13);
      l1.rotation.y = 0.14;
      const l2 = new THREE.Mesh(logGeo, dryWoodLogMat);
      l2.position.set(0, 0.10, 0.13);
      l2.rotation.y = -0.16;
      const l3 = new THREE.Mesh(logGeo, splitWoodEndMat);
      l3.position.set(0, 0.24, 0);
      l3.rotation.y = 0.55;
      grp.add(l1, l2, l3);

      const ring = new THREE.Mesh(ringGeo, woodShimmerMat);
      ring.position.y = 0.03;
      grp.add(ring);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 0.25;
      grp.add(hitMesh);

      grp.visible = Math.hypot(sp.x, sp.z) < 105;
      expRoot.add(grp);
      const entry = {
        id: `wood_${idx}`,
        group: grp,
        ring,
        hitMesh,
        amount: sp.amt,
        collected: false,
        respawnTimer: 0,
        worldPos: new THREE.Vector3(sp.x, gy + 0.22, sp.z)
      };
      hitMesh.userData.firewoodEntry = entry;
      firewoodPickups.push(entry);
      firewoodHitMeshes.push(hitMesh);
    });
  }

  function collectFirewood(entry) {
    if (!entry || entry.collected) return false;
    entry.collected = true;
    entry.respawnTimer = 48;
    entry.group.visible = false;

    playerState.wood = Math.max(0, (playerState.wood || 0)) + entry.amount;
    if (spawnSparkBurst) spawnSparkBurst(entry.worldPos, 10, 0xffc864, 0.95);
    if (audio && audio.playCollectSound) audio.playCollectSound();
    else if (audio && audio.playGoldPickupSound) audio.playGoldPickupSound();

    const isNo = getLang() === 'no';
    const have = playerState.wood;
    const readyHint = have >= WOOD_PER_CAMPFIRE
      ? (isNo ? 'Klar til å tenne bål [X]!' : 'Ready to build campfire [X]!')
      : `${have}/${WOOD_PER_CAMPFIRE}`;
    showFrontierToast(
      isNo
        ? `🪵 +${entry.amount} Ved sanket! (Ved: ${have} — ${readyHint})`
        : `🪵 +${entry.amount} Firewood gathered! (Wood: ${have} — ${readyHint})`,
      3.4
    );

    saveCareerProgress();
    syncCampfireButtonsUI();
    updateStatusUI();
    return true;
  }

  const activeCampfire = {
    active: false,
    x: 0,
    y: 0,
    z: 0,
    timeLeft: 0,
    healAccum: 0
  };

  const campfireGroup = new THREE.Group();
  campfireGroup.visible = false;
  expRoot.add(campfireGroup);

  const playerCampfireFlames = [];
  const playerCampfireSparks = [];
  let campfireBannerCanvas = null;
  let campfireBannerCtx = null;
  let campfireBannerTex = null;
  let campfireBannerMesh = null;
  let campfireLastShownSec = -1;
  let campfireLastShownLang = '';
  let campfireSanctuaryRing = null;
  let campfirePointLight = null;

  function initPlayerCampfireMesh() {
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.20, 0),
        M.stonePlinthMat || dryWoodLogMat
      );
      rock.position.set(Math.cos(ang) * 0.92, 0.11, Math.sin(ang) * 0.92);
      rock.scale.set(1.15, 0.75, 1.0);
      campfireGroup.add(rock);
    }

    const coalBed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 0.80, 0.10, 14),
      new THREE.MeshBasicMaterial({ color: 0xff5214, toneMapped: false })
    );
    coalBed.position.y = 0.06;
    campfireGroup.add(coalBed);

    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 1.38, 8), dryWoodLogMat);
      log.position.set(Math.cos(ang) * 0.24, 0.28, Math.sin(ang) * 0.24);
      log.rotation.z = 0.88;
      log.rotation.y = ang;
      log.castShadow = true;
      campfireGroup.add(log);
    }

    const flameColors = [0xff6a14, 0xff9d24, 0xffcc38, 0xff7b1a, 0xffe46b];
    for (let f = 0; f < 5; f++) {
      const fl = new THREE.Mesh(
        new THREE.ConeGeometry(f === 0 ? 0.38 : 0.24, f === 0 ? 1.15 : 0.82, 7),
        new THREE.MeshBasicMaterial({
          color: flameColors[f],
          transparent: true,
          opacity: 0.90,
          toneMapped: false
        })
      );
      const ang = (f / 5) * Math.PI * 2;
      const rad = f === 0 ? 0 : 0.20;
      const baseY = f === 0 ? 0.68 : 0.52;
      fl.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
      fl.userData.baseY = baseY;
      fl.userData.phase = f * 1.4;
      campfireGroup.add(fl);
      playerCampfireFlames.push(fl);
    }

    const sparkGeo = new THREE.SphereGeometry(0.045, 5, 5);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd258, toneMapped: false });
    for (let s = 0; s < 8; s++) {
      const sp = new THREE.Mesh(sparkGeo, sparkMat);
      sp.userData.offset = s / 8;
      sp.userData.angle = s * 0.9;
      campfireGroup.add(sp);
      playerCampfireSparks.push(sp);
    }

    campfirePointLight = new THREE.PointLight(0xff8e2b, 5.8, 22, 1.8);
    campfirePointLight.position.set(0, 1.25, 0);
    campfireGroup.add(campfirePointLight);

    const ringGeo = new THREE.RingGeometry(CAMPFIRE_SAFE_RADIUS - 0.22, CAMPFIRE_SAFE_RADIUS, 48);
    ringGeo.rotateX(-Math.PI / 2);
    campfireSanctuaryRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffaa38,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false
      })
    );
    campfireSanctuaryRing.position.y = 0.08;
    campfireGroup.add(campfireSanctuaryRing);

    campfireBannerCanvas = document.createElement('canvas');
    campfireBannerCanvas.width = 512;
    campfireBannerCanvas.height = 96;
    campfireBannerCtx = campfireBannerCanvas.getContext('2d');
    campfireBannerTex = new THREE.CanvasTexture(campfireBannerCanvas);
    campfireBannerTex.colorSpace = THREE.SRGBColorSpace;
    campfireBannerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.22),
      new THREE.MeshBasicMaterial({
        map: campfireBannerTex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false
      })
    );
    campfireBannerMesh.position.set(0, 1.38, 0);
    campfireGroup.add(campfireBannerMesh);
  }

  function updateCampfireBannerTexture(secLeft) {
    if (!campfireBannerCtx) return;
    const isNo = getLang() === 'no';
    campfireBannerCtx.clearRect(0, 0, 512, 96);
    drawRoundedRect(campfireBannerCtx, 6, 6, 500, 84, 18);
    campfireBannerCtx.fillStyle = 'rgba(44, 20, 8, 0.92)';
    campfireBannerCtx.fill();
    campfireBannerCtx.lineWidth = 4;
    campfireBannerCtx.strokeStyle = '#ffae42';
    campfireBannerCtx.stroke();

    campfireBannerCtx.textAlign = 'center';
    campfireBannerCtx.textBaseline = 'middle';
    campfireBannerCtx.font = 'bold 25px Georgia, serif';
    campfireBannerCtx.fillStyle = '#ffe596';
    campfireBannerCtx.fillText(
      isNo ? `🔥 TRYGT LEIRBÅL (${secLeft}s)` : `🔥 SAFE CAMPFIRE (${secLeft}s)`,
      256,
      34
    );
    campfireBannerCtx.font = 'bold 18px sans-serif';
    campfireBannerCtx.fillStyle = '#9ef7a8';
    campfireBannerCtx.fillText(
      isNo ? 'Holder alle monstre unna • +Helse' : 'Repels all monsters • +Warmth Heal',
      256,
      68
    );
    campfireBannerTex.needsUpdate = true;
  }

  function syncCampfireButtonsUI() {
    const isNo = getLang() === 'no';
    const wood = playerState.wood || 0;
    const nearOwnFire =
      activeCampfire.active &&
      Math.hypot(playerRig.position.x - activeCampfire.x, playerRig.position.z - activeCampfire.z) <= 12.0;

    if (campfireBtnEl) {
      if (nearOwnFire) {
        const sec = Math.max(1, Math.ceil(activeCampfire.timeLeft));
        campfireBtnEl.textContent = isNo
          ? `🔥 Bål aktivt (${sec}s) • Legg på ved (${wood}) [X]`
          : `🔥 Fire Lit (${sec}s) • Add Wood (${wood}) [X]`;
        campfireBtnEl.style.borderColor = '#ffae42';
        campfireBtnEl.style.background = 'rgba(92, 42, 12, 0.96)';
      } else {
        campfireBtnEl.textContent = isNo
          ? `🔥 Lag bål (${wood}/${WOOD_PER_CAMPFIRE} Ved) [X]`
          : `🔥 Campfire (${wood}/${WOOD_PER_CAMPFIRE} Wood) [X]`;
        campfireBtnEl.style.borderColor = wood >= WOOD_PER_CAMPFIRE ? '#92f588' : '#e5b25d';
        campfireBtnEl.style.background = wood >= WOOD_PER_CAMPFIRE
          ? 'rgba(42, 72, 24, 0.95)'
          : 'rgba(58, 33, 16, 0.94)';
      }
    }

    if (touchCampfireBtnEl) {
      touchCampfireBtnEl.textContent = nearOwnFire
        ? `🔥 +VED (${wood})`
        : (isNo ? `🔥 BÅL (${wood}/${WOOD_PER_CAMPFIRE})` : `🔥 FIRE (${wood}/${WOOD_PER_CAMPFIRE})`);
    }
  }

  function tryBuildOrStokeCampfire() {
    const isNo = getLang() === 'no';
    const wood = playerState.wood || 0;

    if (
      activeCampfire.active &&
      Math.hypot(playerRig.position.x - activeCampfire.x, playerRig.position.z - activeCampfire.z) <= 12.0
    ) {
      if (wood < 1) {
        if (audio && audio.playShopDenySound) audio.playShopDenySound();
        showFrontierToast(
          isNo
            ? '🪵 Ingen ved igjen å legge på bålet! Sank tørre vedkubber langs skog og stier.'
            : '🪵 No firewood left to stoke the fire! Gather drywood bundles along trails & woods.',
          3.8
        );
        return false;
      }
      playerState.wood = wood - 1;
      activeCampfire.timeLeft = Math.min(CAMPFIRE_MAX_DURATION, activeCampfire.timeLeft + 45);
      campfireLastShownSec = -1;
      if (spawnSparkBurst) spawnSparkBurst(campfireGroup.position, 18, 0xffaa32, 1.35);
      if (audio && audio.playUpgradeSound) audio.playUpgradeSound();
      showFrontierToast(
        isNo
          ? `🔥 La 1 Ved på bålet! Brennetid: ${Math.ceil(activeCampfire.timeLeft)}s — monstre holdes borte!`
          : `🔥 Added 1 Wood to the campfire! Burn time: ${Math.ceil(activeCampfire.timeLeft)}s!`,
        3.8
      );
      saveCareerProgress();
      syncCampfireButtonsUI();
      updateStatusUI();
      return true;
    }

    if (wood < WOOD_PER_CAMPFIRE) {
      if (audio && audio.playShopDenySound) audio.playShopDenySound();
      showFrontierToast(
        isNo
          ? `🪵 Du må sanke ${WOOD_PER_CAMPFIRE} Ved først for å lage bål (har ${wood}/${WOOD_PER_CAMPFIRE})! Se etter vedstabler i skog og langs veier.`
          : `🪵 Gather ${WOOD_PER_CAMPFIRE} Firewood first to build a campfire (have ${wood}/${WOOD_PER_CAMPFIRE})! Look for log piles along trails & woods.`,
        4.5
      );
      return false;
    }

    if (playerRig.position.y < -1.8) {
      if (audio && audio.playShopDenySound) audio.playShopDenySound();
      showFrontierToast(
        isNo ? '🔥 Gå opp til overflaten for å tenne leirbål!' : '🔥 Head back to the surface to light a campfire!',
        3.2
      );
      return false;
    }

    const yaw = playerRig.rotation.y;
    let fx = playerRig.position.x - Math.sin(yaw) * 2.25;
    let fz = playerRig.position.z - Math.cos(yaw) * 2.25;
    fx = THREE.MathUtils.clamp(fx, -CONTINENT_CLAMP, CONTINENT_CLAMP);
    fz = THREE.MathUtils.clamp(fz, -CONTINENT_CLAMP, CONTINENT_CLAMP);
    const fy = getTerrainHeight(fx, fz, playerRig.position.y);

    playerState.wood = wood - WOOD_PER_CAMPFIRE;
    activeCampfire.active = true;
    activeCampfire.x = fx;
    activeCampfire.y = fy;
    activeCampfire.z = fz;
    activeCampfire.timeLeft = CAMPFIRE_BASE_DURATION;
    activeCampfire.healAccum = 0;

    campfireGroup.position.set(fx, fy, fz);
    campfireGroup.visible = true;
    campfireLastShownSec = -1;
    updateCampfireBannerTexture(CAMPFIRE_BASE_DURATION);

    repelAllHostilesNow();

    if (spawnSparkBurst) spawnSparkBurst(campfireGroup.position, 24, 0xff9c2a, 1.5);
    if (audio && audio.playUpgradeSound) audio.playUpgradeSound();
    showFrontierToast(
      isNo
        ? `🔥 Leirbål tent (${CAMPFIRE_BASE_DURATION}s)! Stå innenfor ildringen — alle monstre skremmes unna og du helbredes!`
        : `🔥 Campfire lit (${CAMPFIRE_BASE_DURATION}s)! Stay inside the firelight ring — monsters are repelled & health regenerates!`,
      5.0
    );

    saveCareerProgress();
    syncCampfireButtonsUI();
    updateStatusUI();
    return true;
  }

  if (campfireBtnEl) {
    campfireBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      tryBuildOrStokeCampfire();
    });
  }
  if (touchCampfireBtnEl) {
    touchCampfireBtnEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      tryBuildOrStokeCampfire();
    });
  }

  function isPointSafeFromMonsters(px, pz) {
    if (activeCampfire.active && activeCampfire.timeLeft > 0) {
      const dx = px - activeCampfire.x;
      const dz = pz - activeCampfire.z;
      if (dx * dx + dz * dz <= CAMPFIRE_SAFE_RADIUS * CAMPFIRE_SAFE_RADIUS) {
        return true;
      }
    }
    for (let i = 0; i < outerSafeZones.length; i++) {
      const sz = outerSafeZones[i];
      if (px >= sz.minX && px <= sz.maxX && pz >= sz.minZ && pz <= sz.maxZ) {
        return true;
      }
    }
    return false;
  }

  function repelGroupFromSafeZonesAndCampfires(group, radius = 0.5) {
    if (!group) return false;
    let pushed = false;

    if (activeCampfire.active && activeCampfire.timeLeft > 0) {
      const minR = CAMPFIRE_REPEL_RADIUS + radius;
      const dx = group.position.x - activeCampfire.x;
      const dz = group.position.z - activeCampfire.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minR * minR) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const pen = minR - dist;
          group.position.x += (dx / dist) * pen;
          group.position.z += (dz / dist) * pen;
        } else {
          group.position.x = activeCampfire.x + minR;
        }
        pushed = true;
      }
    }

    for (let i = 0; i < outerSafeZones.length; i++) {
      const sz = outerSafeZones[i];
      const pad = radius + sz.repelPad;
      const bMinX = sz.minX - 0.5;
      const bMaxX = sz.maxX + 0.5;
      const bMinZ = sz.minZ - 0.5;
      const bMaxZ = sz.maxZ + 0.5;

      const x = group.position.x;
      const z = group.position.z;
      const cx = x < bMinX ? bMinX : (x > bMaxX ? bMaxX : x);
      const cz = z < bMinZ ? bMinZ : (z > bMaxZ ? bMaxZ : z);
      const dx = x - cx;
      const dz = z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq >= pad * pad) continue;

      if (dSq > 1e-8) {
        const d = Math.sqrt(dSq);
        const pen = pad - d;
        group.position.x += (dx / d) * pen;
        group.position.z += (dz / d) * pen;
      } else {
        group.position.x = bMaxX + pad;
      }
      pushed = true;
    }

    return pushed;
  }

  function repelAllHostilesNow() {
    if (entities) {
      const lists = [entities.nightEnemies, entities.wolfList, entities.bearList];
      lists.forEach((arr) => {
        if (!Array.isArray(arr)) return;
        for (let i = 0; i < arr.length; i++) {
          if (arr[i] && arr[i].alive && arr[i].group) {
            repelGroupFromSafeZonesAndCampfires(arr[i].group, 0.55);
          }
        }
      });
      if (entities.bossEnemy && entities.bossEnemy.alive) {
        repelGroupFromSafeZonesAndCampfires(entities.bossEnemy.group, 0.7);
      }
      if (entities.wendigoBossEnemy && entities.wendigoBossEnemy.alive) {
        repelGroupFromSafeZonesAndCampfires(entities.wendigoBossEnemy.group, 0.7);
      }
    }
    for (let i = 0; i < regionalMonsters.length; i++) {
      if (regionalMonsters[i].alive) {
        repelGroupFromSafeZonesAndCampfires(regionalMonsters[i].group, regionalMonsters[i].radius);
      }
    }
  }

  // ==========================================================================
  // 5. 8 FOTOREALISTISKE, SKJELETTANIMERTE PBR-DYREARTER PÅ TVERS AV KONTINENTET
  // ==========================================================================
  const regionalAnimals = [];

  const sharedHornKeratinMat = new THREE.MeshStandardMaterial({
    color: 0xdacbb2,
    bumpMap: M.sharedOrganicNoiseBumpTex || null,
    bumpScale: 0.025,
    roughness: 0.62,
    metalness: 0.0,
    envMapIntensity: 0.40
  });
  const sharedDarkKeratinMat = new THREE.MeshStandardMaterial({
    color: 0x2c2724,
    bumpMap: M.sharedOrganicNoiseBumpTex || null,
    bumpScale: 0.025,
    roughness: 0.58,
    metalness: 0.02,
    envMapIntensity: 0.42
  });

  function createDiamondbackRattlesnakeMesh() {
    const g = new THREE.Group();
    const scaleMat = new THREE.MeshStandardMaterial({
      color: 0x8f744c,
      map: M.sharedLeatherTex || null,
      normalMap: M.sharedLeatherNormalTex || null,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: M.sharedLeatherRoughTex || null,
      roughness: 0.58,
      metalness: 0.03,
      envMapIntensity: 0.46
    });
    const rattleMat = new THREE.MeshStandardMaterial({
      color: 0xd4be92,
      roughness: 0.55,
      metalness: 0.02
    });

    // S-buktende klapperslange med løftet hode og klaprende haletipp
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.26, -0.68),
      new THREE.Vector3(0.16, 0.07, -0.38),
      new THREE.Vector3(-0.22, 0.06, -0.05),
      new THREE.Vector3(0.20, 0.06, 0.30),
      new THREE.Vector3(-0.14, 0.06, 0.62),
      new THREE.Vector3(0.0, 0.24, 0.82)
    ]);
    const bodyGeo = new THREE.TubeGeometry(curve, 28, 0.068, 9, false);
    const body = new THREE.Mesh(bodyGeo, scaleMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 8), scaleMat);
    head.rotation.x = -Math.PI / 2;
    head.scale.set(1.25, 0.65, 1.0);
    head.position.set(0, 0.27, -0.76);
    head.castShadow = true;
    g.add(head);

    const rattlePivot = new THREE.Group();
    rattlePivot.position.set(0, 0.24, 0.82);
    for (let r = 0; r < 5; r++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.038 - r * 0.005, 7, 6), rattleMat);
      bead.position.set(0, r * 0.045, r * 0.012);
      rattlePivot.add(bead);
    }
    g.add(rattlePivot);
    g.userData.rattlePivot = rattlePivot;

    if (M.createContactShadow) {
      const sh = M.createContactShadow(0.9, 1.6, 0.32);
      sh.position.y = 0.015;
      g.add(sh);
    }
    return g;
  }

  function makeFallbackQuadrupedMesh(spec) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: spec.tintHex || 0x7c5d41,
      bumpMap: M.sharedOrganicNoiseBumpTex || null,
      bumpScale: 0.022,
      roughness: 0.88,
      metalness: 0.0
    });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.88, 6, 12), bodyMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.y = spec.targetH * 0.56;
    torso.castShadow = true;
    g.add(torso);
    const legs = [];
    const legGeo = new THREE.CylinderGeometry(0.055, 0.042, spec.targetH * 0.52, 7);
    legGeo.translate(0, -spec.targetH * 0.26, 0);
    [[-0.2, -0.35], [0.2, -0.35], [-0.2, 0.35], [0.2, 0.35]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, bodyMat);
      leg.position.set(lx, spec.targetH * 0.52, lz);
      leg.castShadow = true;
      g.add(leg);
      legs.push(leg);
    });
    g.userData.legs = legs;
    return g;
  }

  function createPhotorealAnimalMesh(spec) {
    if (spec.species === 'rattlesnake') {
      return { group: createDiamondbackRattlesnakeMesh(), anim: null };
    }

    const gltfMap = {
      deer: loadedAssets && loadedAssets.deer,
      wolf: loadedAssets && loadedAssets.wolf,
      bear: loadedAssets && loadedAssets.bear,
      horse: loadedAssets && loadedAssets.horse
    };
    const gltf = gltfMap[spec.baseAsset];
    let group;
    let anim = null;

    if (gltf && gltf.scene) {
      const inst = instantiateCharacterGLB(gltf, M, {
        prefix: spec.species,
        targetHeight: spec.targetH,
        desiredForwardZ: -1,
        tintColorHex: spec.tintHex || null,
        castShadow: false
      });
      group = inst.group;
      if (spec.scaleXZ && spec.scaleXZ !== 1) {
        inst.wrapper.scale.x *= spec.scaleXZ;
        inst.wrapper.scale.z *= spec.scaleXZ;
      }
      anim = attachRiggedAnimController(group);
    } else {
      group = makeFallbackQuadrupedMesh(spec);
    }

    // Anatomiske trofé-detaljer (elggevir, fjellbukkhorn, gaffelbukkhorn, villsvinstøttenner)
    if (spec.species === 'moose') {
      [-1, 1].forEach((s) => {
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.30, 0.12), sharedHornKeratinMat);
        palm.position.set(s * 0.42, spec.targetH * 0.96, -spec.targetH * 0.34);
        palm.rotation.z = s * -0.32;
        palm.rotation.y = s * 0.24;
        palm.castShadow = true;
        group.add(palm);
        for (let t = -1; t <= 1; t++) {
          const tine = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.28, 6), sharedHornKeratinMat);
          tine.position.set(s * (0.54 + (t + 1) * 0.08), spec.targetH * 1.07, -spec.targetH * 0.34 + t * 0.11);
          group.add(tine);
        }
      });
    } else if (spec.species === 'bighorn') {
      [-1, 1].forEach((s) => {
        const curl = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.064, 8, 16, Math.PI * 1.55), sharedHornKeratinMat);
        curl.position.set(s * 0.19, spec.targetH * 0.92, -spec.targetH * 0.34);
        curl.rotation.y = Math.PI / 2 + s * 0.22;
        curl.castShadow = true;
        group.add(curl);
      });
    } else if (spec.species === 'pronghorn') {
      [-1, 1].forEach((s) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.34, 7), sharedDarkKeratinMat);
        horn.position.set(s * 0.11, spec.targetH * 1.02, -spec.targetH * 0.33);
        horn.rotation.x = -0.22;
        horn.rotation.z = s * -0.14;
        group.add(horn);
      });
    } else if (spec.species === 'boar') {
      [-1, 1].forEach((s) => {
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.24, 6), sharedHornKeratinMat);
        tusk.position.set(s * 0.15, spec.targetH * 0.44, -spec.targetH * 0.64);
        tusk.rotation.x = -0.45;
        tusk.rotation.z = s * -0.35;
        group.add(tusk);
      });
    }

    if (M.createContactShadow) {
      const sh = M.createContactShadow(spec.shadowW || 1.15, spec.shadowL || 1.75, 0.38);
      sh.position.y = 0.02;
      group.add(sh);
    }

    return { group, anim };
  }

  function spawnRegionalAnimals() {
    const animalRegions = [
      {
        species: 'moose',
        baseAsset: 'deer',
        targetH: 2.22,
        scaleXZ: 1.08,
        tintHex: 0x6b4b35,
        shadowW: 1.45,
        shadowL: 2.35,
        enName: 'Bull Moose',
        noName: 'Kronelg',
        hp: 5,
        food: 4,
        pelts: 3,
        gold: 26,
        speedWalk: 2.0,
        speedFlee: 7.4,
        defensiveCharge: false,
        questTags: ['wild_beast', 'deer_any', 'deer', 'moose'],
        spawns: [
          { x: -135, z: -245 }, { x: -45, z: -268 }, { x: 48, z: -285 },
          { x: 122, z: -252 }, { x: -88, z: -332 }, { x: 15, z: -348 },
          { x: -520, z: -640 }, { x: -280, z: -780 }, { x: 140, z: -760 },
          { x: -1280, z: -260 }, { x: -1540, z: -420 }, { x: 240, z: -1380 }
        ]
      },
      {
        species: 'bighorn',
        baseAsset: 'deer',
        targetH: 1.42,
        scaleXZ: 1.12,
        tintHex: 0xa89884,
        shadowW: 1.05,
        shadowL: 1.65,
        enName: 'Bighorn Mountain Ram',
        noName: 'Alpin Fjellbukk',
        hp: 3,
        food: 2,
        pelts: 2,
        gold: 20,
        speedWalk: 2.2,
        speedFlee: 7.8,
        defensiveCharge: false,
        questTags: ['wild_beast', 'deer_any', 'bighorn'],
        spawns: [
          { x: -225, z: -235 }, { x: -328, z: -255 }, { x: -310, z: -338 },
          { x: -238, z: -342 }, { x: -355, z: -292 }, { x: -780, z: -790 },
          { x: -940, z: -840 }, { x: -1390, z: -180 }, { x: -1580, z: -240 }, { x: 420, z: -1440 }
        ]
      },
      {
        species: 'boar',
        baseAsset: 'bear',
        targetH: 0.92,
        scaleXZ: 0.95,
        tintHex: 0x5c4a3e,
        shadowW: 0.98,
        shadowL: 1.45,
        enName: 'Razorback Wild Boar',
        noName: 'Villsvin',
        hp: 4,
        food: 3,
        pelts: 2,
        gold: 19,
        speedWalk: 2.3,
        speedFlee: 6.9,
        defensiveCharge: true,
        questTags: ['wild_beast', 'boar'],
        spawns: [
          { x: 212, z: -195 }, { x: 245, z: -318 }, { x: 338, z: -235 },
          { x: 342, z: -312 }, { x: 225, z: -145 }, { x: 640, z: -590 },
          { x: 810, z: -780 }, { x: 760, z: 680 }, { x: -1340, z: -430 }, { x: -420, z: 1350 }
        ]
      },
      {
        species: 'coyote',
        baseAsset: 'wolf',
        targetH: 0.82,
        scaleXZ: 0.94,
        tintHex: 0xd4aa74,
        shadowW: 0.82,
        shadowL: 1.38,
        enName: 'Desert Coyote',
        noName: 'Prærieulv',
        hp: 2,
        food: 1,
        pelts: 2,
        gold: 16,
        speedWalk: 2.8,
        speedFlee: 8.6,
        defensiveCharge: false,
        questTags: ['wild_beast', 'wolf', 'coyote'],
        spawns: [
          { x: -225, z: 225 }, { x: -332, z: 255 }, { x: -315, z: 338 },
          { x: -228, z: 342 }, { x: -95, z: 265 }, { x: 65, z: 275 },
          { x: -640, z: 620 }, { x: -810, z: 790 }, { x: 1290, z: -190 }, { x: 1410, z: -380 }
        ]
      },
      {
        species: 'mustang',
        baseAsset: 'horse',
        targetH: 1.76,
        scaleXZ: 1.0,
        tintHex: 0xb87b48,
        shadowW: 1.25,
        shadowL: 2.25,
        enName: 'Wild Prairie Mustang',
        noName: 'Villmustang',
        hp: 5,
        food: 3,
        pelts: 3,
        gold: 28,
        speedWalk: 2.6,
        speedFlee: 9.4,
        defensiveCharge: false,
        questTags: ['wild_beast', 'deer_any', 'mustang'],
        spawns: [
          { x: -210, z: 1280 }, { x: -380, z: 1390 }, { x: -240, z: 1580 },
          { x: -460, z: 1520 }, { x: -120, z: 1440 }, { x: -580, z: 1180 },
          { x: 180, z: 1260 }, { x: -720, z: 1020 }
        ]
      },
      {
        species: 'pronghorn',
        baseAsset: 'deer',
        targetH: 1.36,
        scaleXZ: 0.96,
        tintHex: 0xdfb079,
        shadowW: 0.96,
        shadowL: 1.58,
        enName: 'Pronghorn Antelope',
        noName: 'Gaffelbukk',
        hp: 3,
        food: 2,
        pelts: 2,
        gold: 22,
        speedWalk: 2.7,
        speedFlee: 9.8,
        defensiveCharge: false,
        questTags: ['wild_beast', 'deer_any', 'pronghorn'],
        spawns: [
          { x: -150, z: 1180 }, { x: -420, z: 1290 }, { x: 95, z: 1390 },
          { x: -290, z: 1620 }, { x: 1160, z: -120 }, { x: 1260, z: -360 },
          { x: 1080, z: 240 }, { x: -640, z: 1380 }
        ]
      },
      {
        species: 'arctic_fox',
        baseAsset: 'wolf',
        targetH: 0.66,
        scaleXZ: 0.90,
        tintHex: 0xf0f5fc,
        shadowW: 0.72,
        shadowL: 1.18,
        enName: 'Arctic Snow Fox',
        noName: 'Fjellrev',
        hp: 2,
        food: 1,
        pelts: 3,
        gold: 24,
        speedWalk: 2.9,
        speedFlee: 8.9,
        defensiveCharge: false,
        questTags: ['wild_beast', 'arctic_fox'],
        spawns: [
          { x: 240, z: -1360 }, { x: 410, z: -1450 }, { x: 290, z: -1610 },
          { x: 460, z: -1580 }, { x: 150, z: -1490 }, { x: -790, z: -920 },
          { x: -910, z: -780 }, { x: 520, z: -1320 }
        ]
      },
      {
        species: 'rattlesnake',
        baseAsset: 'snake',
        targetH: 0.34,
        scaleXZ: 1.0,
        tintHex: 0x8f744c,
        enName: 'Diamondback Rattlesnake',
        noName: 'Klapperslange',
        hp: 2,
        food: 1,
        pelts: 2,
        gold: 21,
        speedWalk: 1.6,
        speedFlee: 4.8,
        defensiveCharge: true,
        questTags: ['wild_beast', 'rattlesnake'],
        spawns: [
          { x: 1340, z: -190 }, { x: 1420, z: -330 }, { x: 1560, z: -220 },
          { x: 1590, z: -350 }, { x: 1380, z: -410 }, { x: 960, z: -790 },
          { x: 840, z: -890 }, { x: 350, z: -220 }
        ]
      }
    ];

    animalRegions.forEach((def) => {
      def.spawns.forEach((pt, idx) => {
        const { group, anim } = createPhotorealAnimalMesh(def);
        const gy = getTerrainHeight(pt.x, pt.z);
        group.position.set(pt.x, gy, pt.z);
        group.rotation.y = (idx * 1.9) % (Math.PI * 2);
        group.visible = false;
        expRoot.add(group);

        regionalAnimals.push({
          kind: 'exp_animal',
          species: def.species,
          def,
          group,
          anim,
          homeX: pt.x,
          homeZ: pt.z,
          targetX: pt.x + 8,
          targetZ: pt.z - 6,
          alive: true,
          hp: def.hp,
          maxHp: def.hp,
          fleeTimer: 0,
          provokedTimer: 0,
          attackCooldown: 0,
          respawnTimer: 0,
          stride: idx * 0.8,
          radius: Math.max(0.36, def.targetH * 0.28),
          hitCenterY: Math.max(0.28, def.targetH * 0.54),
          hitRadius: Math.max(0.68, def.targetH * 0.62)
        });
      });
    });
  }

  // ==========================================================================
  // 6. 8 FIENDETYPER + 8 KONTINENT-BOSSER (MED PBR-TEKSTURER & SKJELETTANIMASJON)
  // ==========================================================================
  const regionalMonsters = [];
  const monsterProjectiles = [];

  const venomOrbGeo = new THREE.SphereGeometry(0.13, 8, 8);
  const projMats = {
    bullet: new THREE.MeshBasicMaterial({ color: 0xffe082, toneMapped: false }),
    venom: new THREE.MeshBasicMaterial({ color: 0x76e048, toneMapped: false }),
    frost: new THREE.MeshBasicMaterial({ color: 0x7cd8f0, toneMapped: false }),
    magma: new THREE.MeshBasicMaterial({ color: 0xff6a24, toneMapped: false }),
    shadow: new THREE.MeshBasicMaterial({ color: 0xc254e8, toneMapped: false })
  };

  function spawnMonsterProjectile(origin, targetPos, speed, damage, style = 'bullet') {
    const mesh = new THREE.Mesh(venomOrbGeo, projMats[style] || projMats.bullet);
    mesh.position.copy(origin);
    scene.add(mesh);
    const dir = targetPos.clone().sub(origin).normalize();
    monsterProjectiles.push({
      mesh,
      dir,
      prev: origin.clone(),
      speed,
      damage,
      style,
      life: 3.6
    });
  }

  function createScorpionModel() {
    const g = new THREE.Group();
    const chitinMat = new THREE.MeshStandardMaterial({
      color: 0x422519,
      map: M.sharedLeatherTex || null,
      normalMap: M.sharedLeatherNormalTex || null,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: M.sharedLeatherRoughTex || null,
      roughness: 0.48,
      metalness: 0.08,
      envMapIntensity: 0.55
    });
    const segMat = new THREE.MeshStandardMaterial({
      color: 0x5c3320,
      normalMap: M.sharedLeatherNormalTex || null,
      roughness: 0.56,
      metalness: 0.05
    });
    const venomGlowMat = new THREE.MeshStandardMaterial({
      color: 0x68b836,
      emissive: 0x3b8c1a,
      emissiveIntensity: 0.85,
      roughness: 0.35
    });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.95, 6, 12), chitinMat);
    body.rotation.x = Math.PI / 2;
    body.scale.set(1.18, 0.68, 1.0);
    body.position.y = 0.56;
    body.castShadow = true;
    g.add(body);

    [-0.16, 0.16].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), sharedDarkKeratinMat);
      eye.position.set(ex, 0.66, -0.78);
      g.add(eye);
    });

    const pincers = [];
    [-1, 1].forEach((s) => {
      const arm = new THREE.Group();
      arm.position.set(s * 0.48, 0.56, -0.62);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.62, 7), segMat);
      upper.rotation.x = Math.PI / 2;
      upper.rotation.z = s * -0.35;
      upper.position.set(s * 0.16, 0, -0.28);
      arm.add(upper);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 7), chitinMat);
      claw.rotation.x = -Math.PI / 2;
      claw.position.set(s * 0.26, 0.02, -0.65);
      claw.castShadow = true;
      arm.add(claw);
      g.add(arm);
      pincers.push(arm);
    });

    const legs = [];
    const legGeo = new THREE.CylinderGeometry(0.048, 0.032, 0.78, 6);
    legGeo.translate(0, -0.39, 0);
    for (let i = 0; i < 4; i++) {
      const lz = -0.42 + i * 0.32;
      [-1, 1].forEach((s) => {
        const leg = new THREE.Mesh(legGeo, segMat);
        leg.position.set(s * 0.48, 0.54, lz);
        leg.rotation.z = s * 0.62;
        leg.castShadow = true;
        g.add(leg);
        legs.push(leg);
      });
    }

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.66, 0.65);
    const tailPts = [[0, 0.22, 0.22], [0, 0.56, 0.36], [0, 0.94, 0.30], [0, 1.28, 0.08], [0, 1.48, -0.22]];
    tailPts.forEach(([tx, ty, tz], idx) => {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.18 - idx * 0.018, 8, 8), idx % 2 === 0 ? chitinMat : segMat);
      seg.position.set(tx, ty, tz);
      seg.castShadow = true;
      tailPivot.add(seg);
    });
    const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.40, 7), venomGlowMat);
    stinger.position.set(0, 1.48, -0.48);
    stinger.rotation.x = -Math.PI * 0.62;
    tailPivot.add(stinger);
    g.add(tailPivot);

    if (M.createContactShadow) {
      const sh = M.createContactShadow(1.6, 2.0, 0.40);
      sh.position.y = 0.02;
      g.add(sh);
    }

    const hpBar = createHealthBarOverhead(1.45, 0.20);
    hpBar.position.set(0, 2.55, 0);
    g.add(hpBar);

    g.userData.legs = legs;
    g.userData.pincers = pincers;
    g.userData.tailPivot = tailPivot;
    g.userData.hpBar = hpBar;
    return { group: g, anim: null };
  }

  function createChupacabraModel() {
    const g = new THREE.Group();
    const hideMat = new THREE.MeshStandardMaterial({
      color: 0x342633,
      bumpMap: M.sharedOrganicNoiseBumpTex || null,
      bumpScale: 0.03,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.35
    });
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0x8c222e,
      emissive: 0x520b14,
      emissiveIntensity: 0.65,
      roughness: 0.55
    });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.76, 6, 10), hideMat);
    torso.rotation.x = Math.PI / 2 - 0.28;
    torso.position.y = 0.72;
    torso.castShadow = true;
    g.add(torso);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.52, 8), hideMat);
    head.rotation.x = -Math.PI / 2;
    head.position.set(0, 0.96, -0.58);
    head.castShadow = true;
    g.add(head);

    [-0.10, 0.10].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), spineMat);
      eye.position.set(ex, 1.02, -0.74);
      g.add(eye);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), hideMat);
      ear.position.set(ex * 1.8, 1.22, -0.50);
      ear.rotation.z = ex < 0 ? 0.35 : -0.35;
      g.add(ear);
    });

    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.32 - s * 0.03, 6), spineMat);
      sp.position.set(0, 1.05 - s * 0.05, -0.30 + s * 0.18);
      sp.rotation.x = -0.35;
      g.add(sp);
    }

    const legs = [];
    const legGeo = new THREE.CylinderGeometry(0.055, 0.04, 0.68, 6);
    legGeo.translate(0, -0.34, 0);
    [[-0.24, -0.32], [0.24, -0.32], [-0.26, 0.34], [0.26, 0.34]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, hideMat);
      leg.position.set(lx, 0.66, lz);
      leg.castShadow = true;
      g.add(leg);
      legs.push(leg);
    });

    if (M.createContactShadow) {
      const sh = M.createContactShadow(1.1, 1.5, 0.38);
      sh.position.y = 0.02;
      g.add(sh);
    }

    const hpBar = createHealthBarOverhead(1.35, 0.19);
    hpBar.position.set(0, 1.75, 0);
    g.add(hpBar);

    g.userData.legs = legs;
    g.userData.hpBar = hpBar;
    return { group: g, anim: null };
  }

  function createSkinwalkerModel() {
    const g = new THREE.Group();
    const cloakMat = new THREE.MeshStandardMaterial({
      color: 0x2a2723,
      map: M.sharedBarkTex || null,
      normalMap: M.sharedBarkNormalTex || null,
      roughness: 0.93,
      metalness: 0.0
    });
    const soulGlowMat = new THREE.MeshStandardMaterial({
      color: 0x62d4dc,
      emissive: 0x248b96,
      emissiveIntensity: 0.9,
      roughness: 0.4
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 1.45, 9), cloakMat);
    torso.position.y = 1.42;
    torso.castShadow = true;
    g.add(torso);

    const skull = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 7), sharedHornKeratinMat);
    skull.rotation.x = -Math.PI / 2 + 0.25;
    skull.position.set(0, 2.28, -0.18);
    skull.castShadow = true;
    g.add(skull);

    [-0.09, 0.09].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), soulGlowMat);
      eye.position.set(ex, 2.34, -0.34);
      g.add(eye);
    });

    [-1, 1].forEach((s) => {
      const mainBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.85, 6), sharedHornKeratinMat);
      mainBranch.position.set(s * 0.28, 2.68, -0.05);
      mainBranch.rotation.z = s * -0.48;
      g.add(mainBranch);
      const tine = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.42, 6), sharedHornKeratinMat);
      tine.position.set(s * 0.44, 2.95, -0.16);
      tine.rotation.x = -0.35;
      g.add(tine);
    });

    const arms = [];
    [-1, 1].forEach((s) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 1.18, 6), cloakMat);
      arm.geometry.translate(0, -0.55, 0);
      arm.position.set(s * 0.42, 1.98, 0);
      arm.rotation.x = -0.55;
      arm.castShadow = true;
      g.add(arm);
      arms.push(arm);
    });

    const legs = [];
    [-0.18, 0.18].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.92, 6), cloakMat);
      leg.geometry.translate(0, -0.46, 0);
      leg.position.set(lx, 0.88, 0);
      leg.castShadow = true;
      g.add(leg);
      legs.push(leg);
    });

    if (M.createContactShadow) {
      const sh = M.createContactShadow(1.25, 1.25, 0.42);
      sh.position.y = 0.02;
      g.add(sh);
    }

    const hpBar = createHealthBarOverhead(1.55, 0.21);
    hpBar.position.set(0, 3.35, 0);
    g.add(hpBar);

    g.userData.arms = arms;
    g.userData.legs = legs;
    g.userData.hpBar = hpBar;
    return { group: g, anim: null };
  }

  function createMagmaGolemModel() {
    const g = new THREE.Group();
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x352e30,
      map: M.sharedSandstoneTex || null,
      normalMap: M.sharedSandstoneNormalTex || null,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: M.sharedSandstoneRoughTex || null,
      roughness: 0.88,
      metalness: 0.08
    });
    const lavaGlowMat = new THREE.MeshStandardMaterial({
      color: 0xff6e24,
      emissive: 0xd93800,
      emissiveIntensity: 1.15,
      roughness: 0.45
    });

    const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), obsidianMat);
    chest.position.y = 1.62;
    chest.scale.set(1.22, 1.05, 0.92);
    chest.castShadow = true;
    g.add(chest);

    const magmaHeart = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), lavaGlowMat);
    magmaHeart.position.set(0, 1.62, -0.36);
    g.add(magmaHeart);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), obsidianMat);
    head.position.set(0, 2.42, -0.14);
    head.castShadow = true;
    g.add(head);

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), lavaGlowMat);
      eye.position.set(ex, 2.46, -0.44);
      g.add(eye);
    });

    const arms = [];
    [-1, 1].forEach((s) => {
      const armGrp = new THREE.Group();
      armGrp.position.set(s * 0.96, 1.98, 0);
      const boulderShoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), obsidianMat);
      armGrp.add(boulderShoulder);
      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.38), obsidianMat);
      forearm.position.set(0, -0.62, -0.10);
      forearm.castShadow = true;
      armGrp.add(forearm);
      const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), lavaGlowMat);
      fist.position.set(0, -1.12, -0.14);
      armGrp.add(fist);
      g.add(armGrp);
      arms.push(armGrp);
    });

    const legs = [];
    [-0.42, 0.42].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.98, 0.44), obsidianMat);
      leg.geometry.translate(0, -0.49, 0);
      leg.position.set(lx, 0.98, 0);
      leg.castShadow = true;
      g.add(leg);
      legs.push(leg);
    });

    if (M.createContactShadow) {
      const sh = M.createContactShadow(1.85, 1.85, 0.45);
      sh.position.y = 0.02;
      g.add(sh);
    }

    const hpBar = createHealthBarOverhead(1.65, 0.22);
    hpBar.position.set(0, 3.08, 0);
    g.add(hpBar);

    g.userData.arms = arms;
    g.userData.legs = legs;
    g.userData.hpBar = hpBar;
    return { group: g, anim: null };
  }

  function createRiggedFrontierEnemyModel(baseAsset, targetH, tintHex, barHeight, isBoss = false) {
    return () => {
      const gltf = loadedAssets && loadedAssets[baseAsset];
      let group;
      let anim = null;
      if (gltf && gltf.scene) {
        const inst = instantiateCharacterGLB(gltf, M, {
          prefix: `exp_${baseAsset}`,
          targetHeight: targetH,
          desiredForwardZ: -1,
          tintColorHex: tintHex
        });
        group = inst.group;
        anim = attachRiggedAnimController(group);
      } else {
        group = C && C.createBanditModel ? C.createBanditModel(isBoss) : makeFallbackQuadrupedMesh({ targetH, tintHex });
      }

      if (M.createContactShadow) {
        const sz = baseAsset === 'bandit' ? 1.15 : 1.75;
        const sh = M.createContactShadow(sz, sz * 1.25, 0.42);
        sh.position.y = 0.02;
        group.add(sh);
      }

      const hpBar = createHealthBarOverhead(isBoss ? 1.85 : 1.45, isBoss ? 0.23 : 0.20);
      hpBar.position.set(0, barHeight, 0);
      group.add(hpBar);
      group.userData.hpBar = hpBar;
      return { group, anim };
    };
  }

  function spawnRegionalMonsters() {
    const monsterDefs = [
      {
        species: 'scorpion',
        enName: 'GIANT DESERT SCORPION',
        noName: 'KJEMPESKORPION',
        barColor: '#6ad846',
        impactColor: 0x6ad846,
        projStyle: 'venom',
        hp: 11,
        speed: 3.35,
        meleeDmg: 22,
        rangedDmg: 15,
        rangedCooldown: 3.4,
        gold: 38,
        pelts: 1,
        radius: 0.72,
        hitCenterY: 0.85,
        hitRadius: 1.15,
        undeadBonus: false,
        questTags: ['combat_any', 'elite_foe', 'bandit_any', 'caldera_foe', 'scorpion'],
        buildMesh: createScorpionModel,
        spawns: [
          { x: 225, z: -185 }, { x: 342, z: -195 }, { x: 348, z: -315 },
          { x: 242, z: -328 }, { x: 258, z: -45 }, { x: 325, z: 32 },
          { x: 680, z: -660 }, { x: 820, z: -915 }, { x: 965, z: -810 }, { x: 760, z: -420 }
        ]
      },
      {
        species: 'chupacabra',
        enName: 'DUNE STALKER',
        noName: 'SKYGGE-CHUPACABRA',
        barColor: '#e84258',
        impactColor: 0xe84258,
        projStyle: '',
        hp: 9,
        speed: 4.45,
        meleeDmg: 20,
        rangedDmg: 0,
        rangedCooldown: 99,
        gold: 36,
        pelts: 1,
        radius: 0.52,
        hitCenterY: 0.82,
        hitRadius: 0.92,
        undeadBonus: true,
        questTags: ['combat_any', 'night_any', 'oasis_foe', 'apex_predator'],
        buildMesh: createChupacabraModel,
        spawns: [
          { x: -222, z: 215 }, { x: -342, z: 238 }, { x: -345, z: 342 },
          { x: -225, z: 348 }, { x: -175, z: 295 }, { x: -355, z: 185 },
          { x: -680, z: 690 }, { x: -815, z: 935 }, { x: -960, z: 830 }, { x: -740, z: 480 }
        ]
      },
      {
        species: 'skinwalker',
        enName: 'ANTLERED SKINWALKER',
        noName: 'BEIN-SKINNVANDRER',
        barColor: '#56d8e4',
        impactColor: 0x56d8e4,
        projStyle: 'frost',
        hp: 14,
        speed: 3.15,
        meleeDmg: 24,
        rangedDmg: 17,
        rangedCooldown: 3.8,
        gold: 48,
        pelts: 2,
        radius: 0.58,
        hitCenterY: 1.45,
        hitRadius: 1.05,
        undeadBonus: true,
        questTags: ['combat_any', 'night_any', 'wendigo', 'elite_foe'],
        buildMesh: createSkinwalkerModel,
        spawns: [
          { x: -215, z: -218 }, { x: -342, z: -228 }, { x: -348, z: -345 },
          { x: -228, z: -352 }, { x: -185, z: -312 }, { x: -358, z: -185 },
          { x: -690, z: -710 }, { x: -790, z: -945 }, { x: -945, z: -830 }, { x: -580, z: -820 }
        ]
      },
      {
        species: 'magma_golem',
        enName: 'BASALT CRAG COLOSSUS',
        noName: 'MAGMA-GOLEM',
        barColor: '#ff7424',
        impactColor: 0xff5a18,
        projStyle: 'magma',
        hp: 18,
        speed: 2.55,
        meleeDmg: 28,
        rangedDmg: 20,
        rangedCooldown: 4.2,
        gold: 58,
        pelts: 0,
        radius: 0.85,
        hitCenterY: 1.55,
        hitRadius: 1.28,
        undeadBonus: false,
        questTags: ['combat_any', 'caldera_foe', 'brimstone_foe', 'elite_foe'],
        buildMesh: createMagmaGolemModel,
        spawns: [
          { x: 218, z: 215 }, { x: 342, z: 225 }, { x: 348, z: 342 },
          { x: 228, z: 348 }, { x: 235, z: 162 }, { x: 345, z: 168 },
          { x: 690, z: 685 }, { x: 810, z: 945 }, { x: 955, z: 840 }, { x: 740, z: 510 }
        ]
      },
      // --- 4 NYE REALISTISKE WESTERN-FIENDER FOR DE NYE 4KM-BIOMENE ---
      {
        species: 'highwayman',
        enName: 'SALTFLAT HIGHWAYMAN',
        noName: 'LANDEVEISRØVER',
        barColor: '#f5b642',
        impactColor: 0xffe082,
        projStyle: 'bullet',
        hp: 15,
        speed: 3.45,
        meleeDmg: 22,
        rangedDmg: 18,
        rangedCooldown: 2.6,
        gold: 52,
        pelts: 0,
        radius: 0.45,
        hitCenterY: 1.12,
        hitRadius: 0.95,
        undeadBonus: false,
        questTags: ['combat_any', 'bandit_any', 'fort_bandit', 'highwayman', 'elite_foe'],
        buildMesh: createRiggedFrontierEnemyModel('bandit', 1.84, 0xc7a882, 2.22, false),
        spawns: [
          { x: 1290, z: -220 }, { x: 1380, z: -180 }, { x: 1560, z: -195 },
          { x: 1575, z: -335 }, { x: 1395, z: -345 }, { x: 1680, z: -250 },
          { x: 1180, z: -290 }, { x: 1490, z: -410 }
        ]
      },
      {
        species: 'dire_kodiak',
        enName: 'REDWOOD DIRE GRIZZLY',
        noName: 'REDWOOD KAMPBJØRN',
        barColor: '#d96b38',
        impactColor: 0xd96b38,
        projStyle: '',
        hp: 20,
        speed: 3.85,
        meleeDmg: 30,
        rangedDmg: 0,
        rangedCooldown: 99,
        gold: 62,
        pelts: 4,
        radius: 0.78,
        hitCenterY: 1.05,
        hitRadius: 1.32,
        undeadBonus: false,
        questTags: ['combat_any', 'grizzly', 'apex_predator', 'dire_kodiak', 'elite_foe', 'wild_beast'],
        buildMesh: createRiggedFrontierEnemyModel('bear', 1.88, 0x593a24, 2.25, false),
        spawns: [
          { x: -1320, z: -250 }, { x: -1395, z: -415 }, { x: -1545, z: -245 },
          { x: -1565, z: -410 }, { x: -1680, z: -310 }, { x: -1240, z: -365 },
          { x: -1480, z: -165 }, { x: -1610, z: -480 }
        ]
      },
      {
        species: 'tundra_raider',
        enName: 'FJORD TUNDRA RAIDER',
        noName: 'ISFJORD-RØVER',
        barColor: '#7ec8ff',
        impactColor: 0x9fd8ff,
        projStyle: 'bullet',
        hp: 16,
        speed: 3.35,
        meleeDmg: 24,
        rangedDmg: 19,
        rangedCooldown: 2.8,
        gold: 56,
        pelts: 1,
        radius: 0.45,
        hitCenterY: 1.12,
        hitRadius: 0.95,
        undeadBonus: false,
        questTags: ['combat_any', 'bandit_any', 'tundra_raider', 'elite_foe'],
        buildMesh: createRiggedFrontierEnemyModel('bandit', 1.86, 0x8ea6bd, 2.24, false),
        spawns: [
          { x: 240, z: -1410 }, { x: 420, z: -1430 }, { x: 430, z: -1585 },
          { x: 245, z: -1595 }, { x: 335, z: -1340 }, { x: 495, z: -1510 },
          { x: 185, z: -1520 }, { x: 355, z: -1710 }
        ]
      },
      {
        species: 'blood_hound',
        enName: 'SAVANNA PACK HOUND',
        noName: 'SAVANNE-BLODHUND',
        barColor: '#ff5242',
        impactColor: 0xff5242,
        projStyle: '',
        hp: 12,
        speed: 4.85,
        meleeDmg: 22,
        rangedDmg: 0,
        rangedCooldown: 99,
        gold: 46,
        pelts: 2,
        radius: 0.48,
        hitCenterY: 0.72,
        hitRadius: 1.0,
        undeadBonus: false,
        questTags: ['combat_any', 'wolf', 'alpha_wolf', 'blood_hound', 'apex_predator'],
        buildMesh: createRiggedFrontierEnemyModel('wolf', 1.08, 0x7a3b26, 1.52, false),
        spawns: [
          { x: -215, z: 1390 }, { x: -405, z: 1410 }, { x: -415, z: 1575 },
          { x: -220, z: 1585 }, { x: -310, z: 1320 }, { x: -485, z: 1495 },
          { x: -145, z: 1510 }, { x: -330, z: 1715 }
        ]
      },
      // --- 8 KOLOSSALE KONTINENT-BOSSER (4 I 1.2KM RINGEN + 4 I 1.65KM YTTERSONEN!) ---
      {
        species: 'boss_kaelith',
        isContinentBoss: true,
        bossId: 'kaelith',
        enName: '★ KAELITH — GLACIER TITAN',
        noName: '★ KAELITH — ISBRE-TITANEN',
        barColor: '#5cf2ff',
        impactColor: 0x5cf2ff,
        projStyle: 'frost',
        hp: 85,
        speed: 2.95,
        meleeDmg: 34,
        rangedDmg: 24,
        rangedCooldown: 3.1,
        gold: 280,
        pelts: 5,
        scaleMult: 1.68,
        radius: 1.15,
        hitCenterY: 2.35,
        hitRadius: 1.75,
        undeadBonus: true,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'wendigo', 'night_any'],
        buildMesh: createSkinwalkerModel,
        spawns: [{ x: -990, z: -985 }]
      },
      {
        species: 'boss_solaris',
        isContinentBoss: true,
        bossId: 'solaris',
        enName: '★ SOLARIS — SUNSTONE EMPEROR',
        noName: '★ SOLARIS — SOLKLØFT-KEISEREN',
        barColor: '#ffd447',
        impactColor: 0xffd447,
        projStyle: 'venom',
        hp: 90,
        speed: 3.25,
        meleeDmg: 35,
        rangedDmg: 25,
        rangedCooldown: 2.9,
        gold: 295,
        pelts: 4,
        scaleMult: 1.85,
        radius: 1.25,
        hitCenterY: 1.55,
        hitRadius: 1.95,
        undeadBonus: false,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'bandit_any', 'caldera_foe'],
        buildMesh: createScorpionModel,
        spawns: [{ x: 1005, z: -955 }]
      },
      {
        species: 'boss_mirage',
        isContinentBoss: true,
        bossId: 'mirage_sovereign',
        enName: '★ MIRAGE SOVEREIGN — DUNE HYDRA',
        noName: '★ OASE-HERSKEREN — SKYGGEBEIST',
        barColor: '#ff4278',
        impactColor: 0xff4278,
        projStyle: 'shadow',
        hp: 95,
        speed: 4.15,
        meleeDmg: 36,
        rangedDmg: 24,
        rangedCooldown: 3.2,
        gold: 310,
        pelts: 5,
        scaleMult: 1.95,
        radius: 1.10,
        hitCenterY: 1.55,
        hitRadius: 1.75,
        undeadBonus: true,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'oasis_foe', 'night_any'],
        buildMesh: createChupacabraModel,
        spawns: [{ x: -995, z: 985 }]
      },
      {
        species: 'boss_ignis',
        isContinentBoss: true,
        bossId: 'ignis_rex',
        enName: '★ IGNIS REX — OVERLORD OF ASHENFORGE',
        noName: '★ IGNIS REX — VULKAN-OVERHERREN',
        barColor: '#ff5e18',
        impactColor: 0xff5e18,
        projStyle: 'magma',
        hp: 115,
        speed: 2.75,
        meleeDmg: 40,
        rangedDmg: 28,
        rangedCooldown: 2.8,
        gold: 350,
        pelts: 4,
        scaleMult: 1.72,
        radius: 1.38,
        hitCenterY: 2.55,
        hitRadius: 2.10,
        undeadBonus: false,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'caldera_foe', 'brimstone_foe'],
        buildMesh: createMagmaGolemModel,
        spawns: [{ x: 995, z: 995 }]
      },
      {
        species: 'boss_vargas',
        isContinentBoss: true,
        bossId: 'vargas',
        enName: '★ COLONEL VARGAS — IRONCLAD BARON',
        noName: '★ OBERST VARGAS — SALTSLETTENS BARON',
        barColor: '#ffbd42',
        impactColor: 0xffe082,
        projStyle: 'bullet',
        hp: 125,
        speed: 3.35,
        meleeDmg: 38,
        rangedDmg: 26,
        rangedCooldown: 2.3,
        gold: 380,
        pelts: 3,
        radius: 0.95,
        hitCenterY: 1.45,
        hitRadius: 1.55,
        undeadBonus: false,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'bandit_any', 'highwayman', 'vargas'],
        buildMesh: createRiggedFrontierEnemyModel('bandit', 2.48, 0x8f6b4a, 2.95, true),
        spawns: [{ x: 1640, z: -310 }]
      },
      {
        species: 'boss_thornback',
        isContinentBoss: true,
        bossId: 'thornback',
        enName: '★ THORNBACK — REDWOOD KODIAK MONARCH',
        noName: '★ THORNBACK — KJEMPESKOGENS KONGEBJØRN',
        barColor: '#ff7b38',
        impactColor: 0xff7b38,
        projStyle: '',
        hp: 135,
        speed: 4.10,
        meleeDmg: 42,
        rangedDmg: 0,
        rangedCooldown: 99,
        gold: 395,
        pelts: 8,
        radius: 1.25,
        hitCenterY: 1.55,
        hitRadius: 1.95,
        undeadBonus: false,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'grizzly', 'apex_predator', 'dire_kodiak', 'thornback'],
        buildMesh: createRiggedFrontierEnemyModel('bear', 2.85, 0x452b1a, 3.25, true),
        spawns: [{ x: -1620, z: -360 }]
      },
      {
        species: 'boss_skar',
        isContinentBoss: true,
        bossId: 'skar',
        enName: '★ WARCHIEF SKAR — SAVANNA OVERLORD',
        noName: '★ KRIGSHERRE SKAR — PRÆRIENS OVERHERRE',
        barColor: '#ff4848',
        impactColor: 0xff5242,
        projStyle: 'bullet',
        hp: 130,
        speed: 3.55,
        meleeDmg: 39,
        rangedDmg: 27,
        rangedCooldown: 2.4,
        gold: 390,
        pelts: 5,
        radius: 0.98,
        hitCenterY: 1.48,
        hitRadius: 1.58,
        undeadBonus: false,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'bandit_any', 'skar'],
        buildMesh: createRiggedFrontierEnemyModel('bandit', 2.52, 0x943828, 3.00, true),
        spawns: [{ x: -350, z: 1650 }]
      },
      {
        species: 'boss_valkyr',
        isContinentBoss: true,
        bossId: 'valkyr',
        enName: '★ FENRIR MATRIARCH — GLACIER TERROR',
        noName: '★ FENRIR-MATRIARKEN — ISFJORDENS SKREKK',
        barColor: '#7cf2ff',
        impactColor: 0x7cf2ff,
        projStyle: 'frost',
        hp: 140,
        speed: 4.35,
        meleeDmg: 42,
        rangedDmg: 26,
        rangedCooldown: 2.7,
        gold: 420,
        pelts: 7,
        radius: 1.18,
        hitCenterY: 1.35,
        hitRadius: 1.85,
        undeadBonus: true,
        questTags: ['combat_any', 'any_boss', 'elite_foe', 'wolf', 'alpha_wolf', 'apex_predator', 'valkyr'],
        buildMesh: createRiggedFrontierEnemyModel('wolf', 2.15, 0xdbeeff, 2.65, true),
        spawns: [{ x: 370, z: -1660 }]
      }
    ];

    monsterDefs.forEach((def) => {
      def.spawns.forEach((pt, idx) => {
        const built = def.buildMesh();
        const group = built.group || built;
        const anim = built.anim || null;
        if (def.scaleMult) {
          group.scale.setScalar(def.scaleMult);
        }
        const gy = getTerrainHeight(pt.x, pt.z);
        group.position.set(pt.x, gy, pt.z);
        repelGroupFromSafeZonesAndCampfires(group, def.radius);
        const alreadyDefeatedBoss = Boolean(
          def.isContinentBoss &&
          def.bossId &&
          Array.isArray(storyState.continentBossesSlain) &&
          storyState.continentBossesSlain.includes(def.bossId)
        );
        group.visible = false;
        expRoot.add(group);

        const maxHp = Math.round(def.hp * (getPrestigeHpMult ? getPrestigeHpMult() : 1));
        const label = getLang() === 'no' ? def.noName : def.enName;
        if (group.userData.hpBar) {
          group.userData.hpBar.userData.drawBar(maxHp, maxHp, label, def.barColor);
        }

        regionalMonsters.push({
          kind: 'exp_monster',
          species: def.species,
          def,
          group,
          anim,
          homeX: pt.x,
          homeZ: pt.z,
          wanderX: pt.x + 6,
          wanderZ: pt.z - 6,
          alive: !alreadyDefeatedBoss,
          permanentlyDefeated: alreadyDefeatedBoss,
          hp: alreadyDefeatedBoss ? 0 : maxHp,
          maxHp,
          attackCooldown: 1.0 + (idx % 3) * 0.4,
          rangedTimer: def.rangedCooldown * (0.5 + (idx % 3) * 0.25),
          leapTimer: 2.5 + idx * 0.5,
          igniteTimer: 0,
          igniteTick: 0,
          respawnTimer: 0,
          stride: idx * 1.1,
          radius: def.radius,
          hitCenterY: def.hitCenterY,
          hitRadius: def.hitRadius
        });
      });
    });
  }

  let existingMonstersDecorated = false;
  function decorateExistingMonstersAsEvolved() {
    if (existingMonstersDecorated || !entities) return;
    existingMonstersDecorated = true;

    if (Array.isArray(entities.nightEnemies)) {
      entities.nightEnemies.forEach((ne, idx) => {
        if (!ne || !ne.group || ne.isSandwraithBoss) return;
        if (idx % 2 === 0 || ne.isAlwaysActiveSurface) {
          ne.isEvolvedFiend = true;
          ne.evoShotTimer = 3.6 + (idx % 4) * 0.8;
        }
      });
    }

    if (Array.isArray(entities.wolfList)) {
      entities.wolfList.forEach((w, idx) => {
        if (!w || !w.group) return;
        if (idx % 2 === 1 || w.isAlphaWolf || w.isHellhound) {
          w.isEvolvedPredator = true;
          w.evoLungeTimer = 3.8 + (idx % 3);
        }
      });
    }
  }

  // ==========================================================================
  // 7. KAMPTREFF, SKADE, DYNAMITT OG QUEST-RESPAWN
  // ==========================================================================
  function considerExpansionHits(a, b, considerFn) {
    for (let i = 0; i < regionalAnimals.length; i++) {
      const an = regionalAnimals[i];
      if (!an.alive || !an.group.visible) continue;
      considerFn(a, b, an, 'exp_animal', an.hitCenterY, an.hitRadius);
    }
    for (let i = 0; i < regionalMonsters.length; i++) {
      const mo = regionalMonsters[i];
      if (!mo.alive || !mo.group.visible) continue;
      considerFn(a, b, mo, 'exp_monster', mo.hitCenterY, mo.hitRadius);
    }
  }

  function computePlayerHitDamage(bulletInfo, undeadBonus = false) {
    const baseWep = getWeaponDamage ? getWeaponDamage() : 1;
    const mult = bulletInfo && bulletInfo.dmgMult ? bulletInfo.dmgMult : 1;
    const isSilver = !!(bulletInfo && bulletInfo.isSilverBolt);
    const uMult = undeadBonus ? (isSilver ? 2.6 : Math.max(1, getNightMonsterDamage ? getNightMonsterDamage() * 0.75 : 1)) : 1;
    return Math.max(1, baseWep * mult * uMult);
  }

  function damageRegionalAnimal(animal, bulletInfo, rawOverride = 0) {
    if (!animal || !animal.alive) return;
    const dmg = rawOverride > 0 ? rawOverride : computePlayerHitDamage(bulletInfo, false);
    animal.hp = Math.max(0, animal.hp - dmg);
    if (audio && audio.playFleshHitSound) audio.playFleshHitSound(animal.group.position);

    if (animal.hp > 0) {
      if (animal.def.defensiveCharge) {
        animal.provokedTimer = 4.5;
      } else {
        animal.fleeTimer = 5.5;
      }
      return;
    }

    animal.alive = false;
    animal.group.visible = false;
    animal.respawnTimer = 26;
    if (spawnSparkBurst) spawnSparkBurst(animal.group.position, 10, 0xffe082, 1.0);

    const foodGain = animal.def.food + (getExtraFoodBonus ? getExtraFoodBonus() : 0);
    const peltGain = animal.def.pelts + (getExtraPeltBonus ? getExtraPeltBonus() : 0);
    playerState.food += foodGain;
    playerState.pelt += peltGain;
    awardScaledGold(animal.def.gold);

    storyState.act1Deer = (storyState.act1Deer || 0) + 1;
    storyState.outerBeastsHunted = (storyState.outerBeastsHunted || 0) + 1;
    storyState.totalKills = (storyState.totalKills || 0) + 1;
    if (storyState.currentLevel >= 76) {
      storyState.prestigeBeasts = (storyState.prestigeBeasts || 0) + 1;
    }
    if (audio && audio.playGoldPickupSound) audio.playGoldPickupSound();

    const isNo = getLang() === 'no';
    const aName = isNo ? animal.def.noName : animal.def.enName;
    showFrontierToast(
      isNo
        ? `🦌 ${aName} felt! +${foodGain} Mat, +${peltGain} Skinn & Gull!`
        : `🦌 ${aName} hunted! +${foodGain} Food, +${peltGain} Pelts & Gold!`,
      3.0
    );

    recordQuestKill(animal.def.questTags || ['wild_beast', 'deer_any', 'deer']);
    checkStoryProgression();
    updateStatusUI();
  }

  function damageRegionalMonster(monster, bulletInfo, rawOverride = 0) {
    if (!monster || !monster.alive) return;
    const isSilver = !!(bulletInfo && bulletInfo.isSilverBolt);
    const dmg = rawOverride > 0 ? rawOverride : computePlayerHitDamage(bulletInfo, monster.def.undeadBonus);
    monster.hp = Math.max(0, monster.hp - dmg);
    if (isSilver && monster.def.undeadBonus) {
      monster.igniteTimer = 2.8;
      monster.igniteTick = 0.45;
    }
    if (audio && audio.playFleshHitSound) audio.playFleshHitSound(monster.group.position);

    const isNo = getLang() === 'no';
    const mName = isNo ? monster.def.noName : monster.def.enName;
    if (monster.group.userData.hpBar) {
      monster.group.userData.hpBar.userData.drawBar(monster.hp, monster.maxHp, mName, monster.def.barColor);
    }

    if (monster.hp > 0) return;

    monster.alive = false;
    monster.igniteTimer = 0;
    monster.group.visible = false;
    // Unike verdensbosser forblir PERMANENT beseiret når de er drept (ingen 75s respawn!)
    if (monster.def.isContinentBoss) {
      monster.respawnTimer = 0;
      monster.permanentlyDefeated = true;
    } else {
      monster.respawnTimer = 36;
    }

    if (monster.def.isContinentBoss && monster.def.bossId) {
      if (!Array.isArray(storyState.continentBossesSlain)) {
        storyState.continentBossesSlain = [];
      }
      if (!storyState.continentBossesSlain.includes(monster.def.bossId)) {
        storyState.continentBossesSlain.push(monster.def.bossId);
      }
      if (storyState.currentLevel >= 76) {
        storyState.prestigeBosses = (storyState.prestigeBosses || 0) + 1;
      }
    } else if (storyState.currentLevel >= 76) {
      storyState.prestigeFoes = (storyState.prestigeFoes || 0) + 1;
    }

    tmpVecA.copy(monster.group.position);
    tmpVecA.y += 1.1;
    if (spawnImpact) spawnImpact(tmpVecA, monster.def.impactColor, 0.85);
    if (monster.def.undeadBonus && spawnVampireAshDissolution) {
      spawnVampireAshDissolution(monster.group.position, 1.25);
    }

    const goldGain = awardScaledGold(monster.def.gold);
    const xpGain = monster.def.isContinentBoss ? 380 : 45;
    if (monster.def.pelts > 0) {
      playerState.pelt += monster.def.pelts + (getExtraPeltBonus ? getExtraPeltBonus() : 0);
    }
    storyState.eliteKills = (storyState.eliteKills || 0) + 1;
    storyState.totalKills = (storyState.totalKills || 0) + 1;
    if (audio && audio.playGoldPickupSound) audio.playGoldPickupSound();
    if (onBossSlainReward) {
      onBossSlainReward(mName, goldGain, xpGain, !!monster.def.isContinentBoss);
    }

    if (monster.def.isContinentBoss) {
      showFrontierToast(
        isNo
          ? `🏆 VERDENSBOSS BESEIRET FOR GODT: ${mName}! +${goldGain} Gull & +${xpGain} Poeng/XP!`
          : `🏆 WORLD BOSS PERMANENTLY SLAIN: ${mName}! +${goldGain} Gold & +${xpGain} XP Points!`,
        6.0
      );
      saveCareerProgress();
    } else {
      showFrontierToast(
        isNo
          ? `⚔ ${mName} beseiret! +${goldGain} Gull & +${xpGain} XP${monster.def.pelts > 0 ? ` • +${monster.def.pelts} Skinn` : ''}`
          : `⚔ ${mName} slain! +${goldGain} Gold & +${xpGain} XP${monster.def.pelts > 0 ? ` • +${monster.def.pelts} Pelt` : ''}`,
        3.2
      );
    }

    recordQuestKill(monster.def.questTags);
    checkStoryProgression();
    updateStatusUI();
  }

  function damageExpansionTarget(hit, _direction, bulletInfo) {
    if (!hit) return false;
    if (hit.type === 'exp_animal') {
      damageRegionalAnimal(hit.entity || hit.target, bulletInfo);
      return true;
    }
    if (hit.type === 'exp_monster') {
      damageRegionalMonster(hit.entity || hit.target, bulletInfo);
      return true;
    }
    return false;
  }

  function applyDynamiteToExpansion(blastPos, radius) {
    for (let i = 0; i < regionalMonsters.length; i++) {
      const mo = regionalMonsters[i];
      if (!mo.alive || !mo.group.visible) continue;
      const d = Math.hypot(mo.group.position.x - blastPos.x, mo.group.position.z - blastPos.z);
      if (d < radius) {
        const dmg = Math.max(4, Math.round(10 * (1 - d / (radius * 1.15))));
        damageRegionalMonster(mo, null, dmg);
      }
    }
    for (let i = 0; i < regionalAnimals.length; i++) {
      const an = regionalAnimals[i];
      if (!an.alive || !an.group.visible) continue;
      const d = Math.hypot(an.group.position.x - blastPos.x, an.group.position.z - blastPos.z);
      if (d < radius) {
        damageRegionalAnimal(an, null, 6);
      }
    }
  }

  function respawnExpansionTargetsForQuest(targetType) {
    if (!targetType) return;
    for (let i = 0; i < regionalAnimals.length; i++) {
      const an = regionalAnimals[i];
      if (!an.alive && an.def.questTags && an.def.questTags.includes(targetType)) {
        an.respawnTimer = 0;
      }
    }
    for (let i = 0; i < regionalMonsters.length; i++) {
      const mo = regionalMonsters[i];
      if (mo.permanentlyDefeated || (mo.def && mo.def.isContinentBoss)) continue;
      if (!mo.alive && mo.def.questTags && mo.def.questTags.includes(targetType)) {
        mo.respawnTimer = 0;
      }
    }
  }

  function checkBulletFirewoodHit(prevPos, currPos) {
    for (let i = 0; i < firewoodPickups.length; i++) {
      const fw = firewoodPickups[i];
      if (fw.collected) continue;
      if (segmentPointDistance(prevPos, currPos, fw.worldPos) < 0.72) {
        collectFirewood(fw);
        return true;
      }
    }
    return false;
  }

  function tryRayExpansionInteractions(raycaster) {
    if (allOuterShopHitMeshes.length > 0) {
      const hits = raycaster.intersectObjects(allOuterShopHitMeshes, false);
      if (hits.length > 0 && hits[0].distance <= 13.5) {
        const tab = hits[0].object.userData.outerShopTab || 'armor';
        if (openStoreModal) openStoreModal(true, tab);
        return true;
      }
    }
    if (firewoodHitMeshes.length > 0) {
      const fHits = raycaster.intersectObjects(firewoodHitMeshes, false);
      if (fHits.length > 0 && fHits[0].distance <= 6.5) {
        const fw = fHits[0].object.userData.firewoodEntry;
        if (fw && !fw.collected) {
          collectFirewood(fw);
          return true;
        }
      }
    }
    return false;
  }

  function getNearbyOuterTownShop() {
    const px = playerRig.position.x;
    const pz = playerRig.position.z;
    for (let i = 0; i < outerTownShopAnchors.length; i++) {
      const a = outerTownShopAnchors[i];
      if (Math.hypot(px - a.x, pz - a.z) <= 6.5) {
        return a;
      }
    }
    return null;
  }

  // ==========================================================================
  // 8. HOVEDLØKKE-OPPDATERING (0 PER-FRAME GC-ALLOKERINGER + AVSTANDS-CULLING)
  // ==========================================================================
  function stepToward(group, tx, tz, speed, dt, radius) {
    const dx = tx - group.position.x;
    const dz = tz - group.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.05) {
      const step = Math.min(dist, speed * dt);
      group.position.x += (dx / dist) * step;
      group.position.z += (dz / dist) * step;
      group.rotation.y = Math.atan2(-dx, -dz);
    }
    repelGroupFromSafeZonesAndCampfires(group, radius);
    resolveWallCollisions(group.position, radius, true);
    group.position.x = THREE.MathUtils.clamp(group.position.x, -CONTINENT_CLAMP, CONTINENT_CLAMP);
    group.position.z = THREE.MathUtils.clamp(group.position.z, -CONTINENT_CLAMP, CONTINENT_CLAMP);
    group.position.y = getTerrainHeight(group.position.x, group.position.z);
  }

  function animateSimpleLegs(legs, stride, amp = 0.45) {
    if (!legs || legs.length === 0) return;
    for (let i = 0; i < legs.length; i++) {
      const phase = i % 2 === 0 ? 0 : Math.PI;
      legs[i].rotation.x = Math.sin(stride + phase) * amp;
    }
  }

  function updateFrontierExpansion(dt, worldTime) {
    decorateExistingMonstersAsEvolved();

    const px = playerRig.position.x;
    const pz = playerRig.position.z;
    const isVR = !!(renderer && renderer.xr && renderer.xr.isPresenting);
    const playerSafe = getPlayerHiddenStatus ? getPlayerHiddenStatus() : isPointSafeFromMonsters(px, pz);

    // 1) Romlig sektor-culling for skog/busker/gress/steiner (kutter >2 millioner usynlige trekanter!)
    const sectorVisRange = isVR ? 350 : 520;
    for (let i = 0; i < scenerySectors.length; i++) {
      const sec = scenerySectors[i];
      const showSec = Math.abs(sec.cx - px) < sectorVisRange && Math.abs(sec.cz - pz) < sectorVisRange;
      if (sec.group.visible !== showSec) sec.group.visible = showSec;
    }
    const townVisSq = isVR ? (240 * 240) : (380 * 380);
    for (let i = 0; i < outerTownGroups.length; i++) {
      const tg = outerTownGroups[i];
      const dSq = (tg.x - px) ** 2 + (tg.z - pz) ** 2;
      const showTown = dSq < townVisSq;
      if (tg.group.visible !== showTown) tg.group.visible = showTown;
    }

    const fwVisSq = isVR ? (62 * 62) : (105 * 105);
    for (let i = 0; i < firewoodPickups.length; i++) {
      const fw = firewoodPickups[i];
      if (fw.collected) {
        fw.respawnTimer -= dt;
        if (fw.respawnTimer <= 0) {
          fw.collected = false;
        }
        if (fw.group.visible) fw.group.visible = false;
        continue;
      }
      const dx = px - fw.worldPos.x;
      const dz = pz - fw.worldPos.z;
      const dSq = dx * dx + dz * dz;
      const showFw = dSq < fwVisSq;
      if (fw.group.visible !== showFw) fw.group.visible = showFw;
      if (!showFw) continue;
      fw.ring.material.opacity = 0.22 + Math.sin(worldTime * 3.2 + i) * 0.10;
      if (dSq < 7.6 && Math.abs(playerRig.position.y - fw.group.position.y) < 2.6) {
        collectFirewood(fw);
      }
    }

    for (let i = 0; i < townCampfireFlames.length; i++) {
      const fl = townCampfireFlames[i];
      const ph = fl.userData.phase || 0;
      const sy = 0.85 + Math.sin(worldTime * 11.5 + ph) * 0.20;
      fl.scale.set(0.94, sy, 0.94);
      fl.position.y = fl.userData.baseY * (0.92 + 0.08 * sy);
    }

    if (activeCampfire.active) {
      activeCampfire.timeLeft -= dt;
      if (activeCampfire.timeLeft <= 0) {
        activeCampfire.active = false;
        activeCampfire.timeLeft = 0;
        campfireGroup.visible = false;
        showFrontierToast(
          getLang() === 'no'
            ? '🔥 Leirbålet sluknet! Sank 3 Ved og trykk [X] for å tenne nytt bål.'
            : '🔥 Your campfire burned out! Gather 3 Wood and press [X] to light a new fire.',
          4.2
        );
        syncCampfireButtonsUI();
        updateStatusUI();
      } else {
        for (let f = 0; f < playerCampfireFlames.length; f++) {
          const fl = playerCampfireFlames[f];
          const ph = fl.userData.phase;
          const sy = 0.84 + Math.sin(worldTime * 13.5 + ph) * 0.24 + Math.cos(worldTime * 21.0 + ph) * 0.08;
          fl.scale.set(0.92 + Math.cos(worldTime * 9.5 + ph) * 0.08, sy, 0.92);
          fl.position.y = fl.userData.baseY * (0.9 + 0.1 * sy);
        }
        for (let s = 0; s < playerCampfireSparks.length; s++) {
          const sp = playerCampfireSparks[s];
          const u = (worldTime * 0.75 + sp.userData.offset) % 1;
          const ang = sp.userData.angle + worldTime * 1.8;
          sp.position.set(Math.cos(ang) * (0.18 + u * 0.35), 0.45 + u * 1.65, Math.sin(ang) * (0.18 + u * 0.35));
          sp.scale.setScalar(Math.max(0.15, 1.0 - u));
        }
        if (campfirePointLight) {
          campfirePointLight.intensity = 5.4 + Math.sin(worldTime * 12.2) * 0.9 + Math.cos(worldTime * 23.0) * 0.45;
        }
        if (campfireSanctuaryRing) {
          campfireSanctuaryRing.material.opacity = 0.28 + Math.sin(worldTime * 2.8) * 0.09;
        }
        if (campfireBannerMesh && camera) {
          campfireBannerMesh.lookAt(camera.getWorldPosition(tmpVecA));
        }
        const secNow = Math.max(1, Math.ceil(activeCampfire.timeLeft));
        const langNow = getLang();
        if (secNow !== campfireLastShownSec || langNow !== campfireLastShownLang) {
          campfireLastShownSec = secNow;
          campfireLastShownLang = langNow;
          updateCampfireBannerTexture(secNow);
          syncCampfireButtonsUI();
        }

        const distFireSq = (px - activeCampfire.x) ** 2 + (pz - activeCampfire.z) ** 2;
        if (distFireSq <= CAMPFIRE_SAFE_RADIUS * CAMPFIRE_SAFE_RADIUS && playerState.health < playerState.maxHealth) {
          activeCampfire.healAccum += dt * 3.5;
          if (activeCampfire.healAccum >= 1.0) {
            const addHp = Math.floor(activeCampfire.healAccum);
            activeCampfire.healAccum -= addHp;
            playerState.health = Math.min(playerState.maxHealth, playerState.health + addHp);
            updateStatusUI();
          }
        }
      }
    }

    if (playerState.health < playerState.maxHealth) {
      for (let i = 0; i < outerSafeZones.length; i++) {
        const sz = outerSafeZones[i];
        if (px >= sz.minX && px <= sz.maxX && pz >= sz.minZ && pz <= sz.maxZ) {
          activeCampfire.healAccum += dt * 4.0;
          if (activeCampfire.healAccum >= 1.0) {
            const addHp = Math.floor(activeCampfire.healAccum);
            activeCampfire.healAccum -= addHp;
            playerState.health = Math.min(playerState.maxHealth, playerState.health + addHp);
            updateStatusUI();
          }
          break;
        }
      }
    }

    // Oppdater alle 8 regionale dyrearter med ekte synlighets-culling (kutter millioner av skjelett-trekanter!)
    const animalVisDist = isVR ? 92 : 145;
    for (let i = 0; i < regionalAnimals.length; i++) {
      const an = regionalAnimals[i];
      if (!an.alive) {
        if (an.group.visible) an.group.visible = false;
        an.respawnTimer -= dt;
        if (an.respawnTimer <= 0) {
          an.alive = true;
          an.hp = an.maxHp;
          an.fleeTimer = 0;
          an.provokedTimer = 0;
          an.group.position.set(an.homeX, getTerrainHeight(an.homeX, an.homeZ), an.homeZ);
        }
        continue;
      }

      const dPlayer = Math.hypot(px - an.group.position.x, pz - an.group.position.z);
      const showAnimal = dPlayer < animalVisDist;
      if (an.group.visible !== showAnimal) an.group.visible = showAnimal;
      if (!showAnimal) continue;

      let moveSpd = 0;
      if (an.provokedTimer > 0 && !playerSafe && dPlayer < 18) {
        an.provokedTimer = Math.max(0, an.provokedTimer - dt);
        if (dPlayer > 1.7) {
          stepToward(an.group, px, pz, an.def.speedFlee * 0.92, dt, an.radius);
          moveSpd = an.def.speedFlee;
        } else {
          an.attackCooldown = Math.max(0, an.attackCooldown - dt);
          if (an.attackCooldown <= 0) {
            an.attackCooldown = 1.4;
            damagePlayer(an.species === 'rattlesnake' ? 16 : 12);
          }
        }
      } else if (an.fleeTimer > 0 || (dPlayer < 10.5 && !an.def.defensiveCharge)) {
        an.fleeTimer = Math.max(0, an.fleeTimer - dt);
        const awayX = an.group.position.x + (an.group.position.x - px) * 2.0;
        const awayZ = an.group.position.z + (an.group.position.z - pz) * 2.0;
        stepToward(an.group, awayX, awayZ, an.def.speedFlee, dt, an.radius);
        moveSpd = an.def.speedFlee;
      } else if (an.species === 'rattlesnake' && dPlayer < 8.5 && !playerSafe) {
        an.provokedTimer = 2.5;
      } else {
        const dTarget = Math.hypot(an.targetX - an.group.position.x, an.targetZ - an.group.position.z);
        if (dTarget < 2.0) {
          const ang = (worldTime * 0.7 + i * 2.1) % (Math.PI * 2);
          an.targetX = THREE.MathUtils.clamp(an.homeX + Math.cos(ang) * 24, -CONTINENT_CLAMP, CONTINENT_CLAMP);
          an.targetZ = THREE.MathUtils.clamp(an.homeZ + Math.sin(ang) * 24, -CONTINENT_CLAMP, CONTINENT_CLAMP);
        }
        stepToward(an.group, an.targetX, an.targetZ, an.def.speedWalk, dt, an.radius);
        moveSpd = an.def.speedWalk;
      }

      if (an.anim && dPlayer < 135) {
        updateRiggedAnimController(an.anim, moveSpd, dt);
      } else if (an.group.userData.legs) {
        an.stride += dt * (moveSpd > 3.5 ? 13 : 6);
        animateSimpleLegs(an.group.userData.legs, an.stride, moveSpd > 3.5 ? 0.55 : 0.28);
      }
      if (an.group.userData.rattlePivot) {
        an.group.userData.rattlePivot.rotation.z = Math.sin(worldTime * (dPlayer < 12 ? 36 : 10) + i) * 0.24;
      }
    }

    // Oppdater alle regionale fiender og 8 permanente kontinent-bosser med ekte synlighets-culling
    const monsterVisDist = isVR ? 105 : 165;
    if (camera) camera.getWorldPosition(tmpVecC);
    for (let i = 0; i < regionalMonsters.length; i++) {
      const mo = regionalMonsters[i];
      if (!mo.alive) {
        if (mo.group.visible) mo.group.visible = false;
        if (mo.permanentlyDefeated || mo.def.isContinentBoss) continue;
        mo.respawnTimer -= dt;
        if (mo.respawnTimer <= 0) {
          mo.maxHp = Math.round(mo.def.hp * (getPrestigeHpMult ? getPrestigeHpMult() : 1));
          mo.hp = mo.maxHp;
          mo.alive = true;
          mo.igniteTimer = 0;
          mo.group.position.set(mo.homeX, getTerrainHeight(mo.homeX, mo.homeZ), mo.homeZ);
          repelGroupFromSafeZonesAndCampfires(mo.group, mo.radius);
          if (mo.group.userData.hpBar) {
            const mName = getLang() === 'no' ? mo.def.noName : mo.def.enName;
            mo.group.userData.hpBar.userData.drawBar(mo.hp, mo.maxHp, mName, mo.def.barColor);
          }
        }
        continue;
      }

      const dPlayer = Math.hypot(px - mo.group.position.x, pz - mo.group.position.z);
      const showMonster = dPlayer < monsterVisDist;
      if (mo.group.visible !== showMonster) mo.group.visible = showMonster;
      if (!showMonster && mo.igniteTimer <= 0) continue;

      if (mo.igniteTimer > 0) {
        mo.igniteTimer = Math.max(0, mo.igniteTimer - dt);
        mo.igniteTick -= dt;
        if (mo.igniteTick <= 0) {
          mo.igniteTick = 0.5;
          if (spawnSparkBurst) spawnSparkBurst(mo.group.position, 4, 0xff7824, 0.8);
          damageRegionalMonster(mo, null, 1);
          if (!mo.alive) continue;
        }
      }

      if (mo.group.userData.hpBar && camera && dPlayer < 95) {
        mo.group.userData.hpBar.lookAt(tmpVecC);
      }

      const dFire = activeCampfire.active ? Math.hypot(activeCampfire.x - mo.group.position.x, activeCampfire.z - mo.group.position.z) : 999;
      let moveSpd = 0;

      if (dFire < CAMPFIRE_REPEL_RADIUS + 2.4) {
        const fleeX = mo.group.position.x + (mo.group.position.x - activeCampfire.x) * 2.2;
        const fleeZ = mo.group.position.z + (mo.group.position.z - activeCampfire.z) * 2.2;
        stepToward(mo.group, fleeX, fleeZ, mo.def.speed * 1.15, dt, mo.radius);
        moveSpd = mo.def.speed * 1.15;
      } else if (!playerSafe && dPlayer < 52) {
        let chaseSpd = mo.def.speed;
        if ((mo.species === 'chupacabra' || mo.species === 'blood_hound') && dPlayer > 4.5 && dPlayer < 16) {
          mo.leapTimer -= dt;
          if (mo.leapTimer <= 0) {
            mo.leapTimer = 3.6;
            chaseSpd *= 2.25;
          } else if (mo.leapTimer > 3.1) {
            chaseSpd *= 2.05;
          }
        }

        const stopRange = mo.def.projStyle === 'bullet' && !mo.def.isContinentBoss ? 9.5 : 2.3;
        if (dPlayer > stopRange) {
          stepToward(mo.group, px, pz, chaseSpd, dt, mo.radius);
          moveSpd = chaseSpd;
        } else {
          mo.group.rotation.y = Math.atan2(-(px - mo.group.position.x), -(pz - mo.group.position.z));
          if (dPlayer <= 2.45) {
            mo.attackCooldown -= dt;
            if (mo.attackCooldown <= 0) {
              mo.attackCooldown = 1.25;
              damagePlayer(mo.def.meleeDmg);
              if (audio && audio.playMonsterRoarSound) audio.playMonsterRoarSound(mo.group.position);
              if (spawnImpact) spawnImpact(playerChestPosition, mo.def.impactColor, 0.24);
            }
          }
        }

        if (mo.def.rangedDmg > 0 && dPlayer > 4.5 && dPlayer < 36) {
          mo.rangedTimer -= dt;
          if (mo.rangedTimer <= 0) {
            mo.rangedTimer = mo.def.rangedCooldown;
            tmpVecA.copy(mo.group.position);
            tmpVecA.y += mo.hitCenterY + 0.28;
            updatePlayerBodyPoints();
            const projSpd = mo.def.projStyle === 'bullet' ? 32 : 19;
            spawnMonsterProjectile(tmpVecA, playerChestPosition, projSpd, mo.def.rangedDmg, mo.def.projStyle);
            if (audio && audio.playBanditShotSound) audio.playBanditShotSound(tmpVecA);
          }
        }
      } else {
        const dWander = Math.hypot(mo.wanderX - mo.group.position.x, mo.wanderZ - mo.group.position.z);
        if (dWander < 2.2) {
          const ang = (worldTime * 0.55 + i * 1.7) % (Math.PI * 2);
          mo.wanderX = THREE.MathUtils.clamp(mo.homeX + Math.cos(ang) * 20, -CONTINENT_CLAMP, CONTINENT_CLAMP);
          mo.wanderZ = THREE.MathUtils.clamp(mo.homeZ + Math.sin(ang) * 20, -CONTINENT_CLAMP, CONTINENT_CLAMP);
        }
        stepToward(mo.group, mo.wanderX, mo.wanderZ, mo.def.speed * 0.58, dt, mo.radius);
        moveSpd = mo.def.speed * 0.58;
      }

      if (mo.anim && dPlayer < 135) {
        updateRiggedAnimController(mo.anim, moveSpd, dt);
      } else {
        mo.stride += dt * (moveSpd > 0.2 ? 9.5 : 2.0);
        animateSimpleLegs(mo.group.userData.legs, mo.stride, moveSpd > 0.2 ? 0.42 : 0.06);
        if (mo.group.userData.tailPivot) {
          mo.group.userData.tailPivot.rotation.x = Math.sin(worldTime * 4.2 + i) * 0.18;
        }
        if (mo.group.userData.arms) {
          const armSwing = Math.sin(mo.stride) * 0.35;
          mo.group.userData.arms[0].rotation.x = -0.45 + armSwing;
          mo.group.userData.arms[1].rotation.x = -0.45 - armSwing;
        }
      }
    }

    if (entities && !playerSafe) {
      if (Array.isArray(entities.nightEnemies)) {
        for (let i = 0; i < entities.nightEnemies.length; i++) {
          const ne = entities.nightEnemies[i];
          if (!ne || !ne.alive || !ne.group.visible || !ne.isEvolvedFiend || ne.burning) continue;
          const d = Math.hypot(px - ne.group.position.x, pz - ne.group.position.z);
          if (d > 6.5 && d < 25) {
            ne.evoShotTimer = (ne.evoShotTimer || 3.5) - dt;
            if (ne.evoShotTimer <= 0) {
              ne.evoShotTimer = 4.2;
              tmpVecA.copy(ne.group.position);
              tmpVecA.y += 1.45;
              updatePlayerBodyPoints();
              spawnMonsterProjectile(tmpVecA, playerChestPosition, 17.5, 13, 'shadow');
            }
          }
        }
      }
      if (Array.isArray(entities.wolfList)) {
        for (let i = 0; i < entities.wolfList.length; i++) {
          const w = entities.wolfList[i];
          if (!w || !w.alive || !w.group.visible || !w.isEvolvedPredator) continue;
          const d = Math.hypot(px - w.group.position.x, pz - w.group.position.z);
          if (d > 3.5 && d < 13.5) {
            w.evoLungeTimer = (w.evoLungeTimer || 3.5) - dt;
            if (w.evoLungeTimer <= 0) {
              w.evoLungeTimer = 4.4;
              const lx = (px - w.group.position.x) / d;
              const lz = (pz - w.group.position.z) / d;
              w.group.position.x += lx * 1.65;
              w.group.position.z += lz * 1.65;
              repelGroupFromSafeZonesAndCampfires(w.group, 0.42);
              if (spawnSparkBurst) spawnSparkBurst(w.group.position, 5, 0xff5a28, 0.75);
            }
          }
        }
      }
    }

    updatePlayerBodyPoints();
    for (let i = monsterProjectiles.length - 1; i >= 0; i--) {
      const p = monsterProjectiles[i];
      p.prev.copy(p.mesh.position);
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.life -= dt;

      if (
        isPointSafeFromMonsters(p.mesh.position.x, p.mesh.position.z) ||
        pointHitsSolidWall(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z)
      ) {
        if (spawnSparkBurst) spawnSparkBurst(p.mesh.position, 6, 0xffb84d, 0.75);
        scene.remove(p.mesh);
        monsterProjectiles.splice(i, 1);
        continue;
      }

      if (
        !playerSafe &&
        (segmentPointDistance(p.prev, p.mesh.position, playerHeadPosition) < 0.44 ||
          segmentPointDistance(p.prev, p.mesh.position, playerChestPosition) < 0.52)
      ) {
        damagePlayer(p.damage);
        if (spawnImpact) spawnImpact(p.mesh.position, 0xff4828, 0.22);
        scene.remove(p.mesh);
        monsterProjectiles.splice(i, 1);
        continue;
      }

      const gy = getTerrainHeight(p.mesh.position.x, p.mesh.position.z);
      if (p.life <= 0 || p.mesh.position.y < gy + 0.05) {
        scene.remove(p.mesh);
        monsterProjectiles.splice(i, 1);
      }
    }
  }

  function drawExpansionOnMinimap(minimapCtx, toRadar) {
    for (let i = 0; i < OUTER_TOWNS.length; i++) {
      const t = OUTER_TOWNS[i];
      const pt = toRadar(t.x, t.z);
      minimapCtx.fillStyle = '#58f288';
      minimapCtx.beginPath();
      minimapCtx.arc(pt.sx, pt.sy, pt.clamped ? 3.4 : 4.6, 0, Math.PI * 2);
      minimapCtx.fill();
      minimapCtx.strokeStyle = '#0c3318';
      minimapCtx.lineWidth = 1.4;
      minimapCtx.stroke();
    }

    if (activeCampfire.active && activeCampfire.timeLeft > 0) {
      const fp = toRadar(activeCampfire.x, activeCampfire.z);
      minimapCtx.fillStyle = '#ff9d2e';
      minimapCtx.beginPath();
      minimapCtx.arc(fp.sx, fp.sy, 4.6, 0, Math.PI * 2);
      minimapCtx.fill();
      minimapCtx.strokeStyle = '#fff0a6';
      minimapCtx.lineWidth = 1.4;
      minimapCtx.stroke();
    }
  }

  function refreshLanguage() {
    for (let i = 0; i < signUpdaters.length; i++) {
      signUpdaters[i]();
    }
    campfireLastShownLang = '';
    syncCampfireButtonsUI();
    for (let i = 0; i < regionalMonsters.length; i++) {
      const mo = regionalMonsters[i];
      if (mo.group.userData.hpBar) {
        const mName = getLang() === 'no' ? mo.def.noName : mo.def.enName;
        mo.group.userData.hpBar.userData.drawBar(mo.hp, mo.maxHp, mName, mo.def.barColor);
      }
    }
  }

  buildOuterWildernessScenery();
  buildOuterTownsAndSafeHavens();
  buildFirewoodNodes();
  initPlayerCampfireMesh();
  spawnRegionalAnimals();
  spawnRegionalMonsters();
  syncCampfireButtonsUI();

  return {
    OUTER_TOWNS,
    outerSafeZones,
    firewoodPickups,
    activeCampfire,
    regionalAnimals,
    regionalMonsters,
    tryBuildOrStokeCampfire,
    syncCampfireButtonsUI,
    isPointSafeFromMonsters,
    repelGroupFromSafeZonesAndCampfires,
    considerExpansionHits,
    damageExpansionTarget,
    applyDynamiteToExpansion,
    respawnExpansionTargetsForQuest,
    checkBulletFirewoodHit,
    tryRayExpansionInteractions,
    getNearbyOuterTownShop,
    updateFrontierExpansion,
    drawExpansionOnMinimap,
    refreshLanguage
  };
}

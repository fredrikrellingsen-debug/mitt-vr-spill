import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { buildOuterFrontierLandmarks } from './world-outer.js';
import { createWorldBotanyAndWildlife } from './world-botany.js';
import { drawRoundedRect } from './i18n.js';
import { createSeededRng } from './textures.js';
import { instantiateBuildingGLB, ensureGeometryUVs, smoothSplitVertexNormals, batchStaticMeshesInGroup } from './glb-utils.js';

export function applySkyShaderParams(skyObj, nightAmt, outSunDir) {
  const uniforms = skyObj.material.uniforms;
  const elevationDeg = THREE.MathUtils.lerp(14.5, -14.0, nightAmt);
  const azimuthDeg = THREE.MathUtils.lerp(146, 205, nightAmt);
  const phi = THREE.MathUtils.degToRad(90 - elevationDeg);
  const theta = THREE.MathUtils.degToRad(azimuthDeg);
  outSunDir.setFromSphericalCoords(1, phi, theta);

  uniforms.turbidity.value = THREE.MathUtils.lerp(8.5, 2.2, nightAmt);
  uniforms.rayleigh.value = THREE.MathUtils.lerp(2.65, 0.32, nightAmt);
  uniforms.mieCoefficient.value = THREE.MathUtils.lerp(0.0065, 0.0012, nightAmt);
  uniforms.mieDirectionalG.value = THREE.MathUtils.lerp(0.84, 0.65, nightAmt);
  uniforms.sunPosition.value.copy(outSunDir);
}

// =========================================================================
// BAKKE-SAMPLER: den analytiske høyden og den faktiske mesh-flaten er ikke
// identiske, fordi terrenget er et rutenett (6,4 m / 23,5 m celler) som
// interpolerer lineært mellom hjørnene. Her registreres den EKSAKTE triangulerte
// flaten til både det indre terrenget og ytterkontinentet, slik at
// getTerrainHeight() alltid svarer med samme høyde som det som faktisk tegnes.
// =========================================================================
const groundSurfaces = [];

export function registerGroundSurface(geometry, width, depth, segX, segZ, centerX = 0, centerZ = 0, holeHalf = 0) {
  if (!geometry || !geometry.attributes || !geometry.attributes.position) return;
  const pos = geometry.attributes.position;
  const nx = segX + 1;
  const nz = segZ + 1;
  if (pos.count < nx * nz) return;
  const heights = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      heights[j * nx + i] = pos.getY(j * nx + i);
    }
  }
  groundSurfaces.push({
    heights, nx, nz, segX, segZ, holeHalf,
    minX: centerX - width * 0.5, minZ: centerZ - depth * 0.5,
    dx: width / segX, dz: depth / segZ,
  });
  // Sorter slik at det mest detaljerte (innerste) terrenget spørres først.
  groundSurfaces.sort((a, b) => (a.dx * a.dz) - (b.dx * b.dz));
}

export function sampleGroundSurface(x, z) {
  let best = null;
  for (let s = 0; s < groundSurfaces.length; s++) {
    const g = groundSurfaces[s];
    // Ytterkontinentet har et utskåret hull rundt Dustwood – der tegnes den
    // ikke, og skal derfor ikke gi høyde heller.
    if (g.holeHalf > 0 && Math.abs(x) < g.holeHalf && Math.abs(z) < g.holeHalf) continue;
    const fx = (x - g.minX) / g.dx;
    const fz = (z - g.minZ) / g.dz;
    if (fx < 0 || fz < 0 || fx >= g.segX || fz >= g.segZ) continue;
    const i = fx | 0;
    const j = fz | 0;
    const u = fx - i;
    const v = fz - j;
    const h00 = g.heights[j * g.nx + i];
    const h10 = g.heights[j * g.nx + i + 1];
    const h01 = g.heights[(j + 1) * g.nx + i];
    const h11 = g.heights[(j + 1) * g.nx + i + 1];
    // PlaneGeometry deler hver rute langs diagonalen (i,j+1)-(i+1,j):
    // u + v <= 1 er den ene trekanten, ellers den andre. Barysentrisk = eksakt.
    const y = (u + v <= 1)
      ? h00 + (h10 - h00) * u + (h01 - h00) * v
      : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
    // I sømbeltet mellom indre- og ytterterrenget ligger begge flatene oppå
    // hverandre. Raycast treffer den øverste – derfor returnerer vi max().
    if (best === null || y > best) best = y;
  }
  return best;
}

export function getTerrainBaseHeight(x, z) {
  const cheb = Math.max(Math.abs(x), Math.abs(z));
  // Dustwood Town i sentrum (x: -24..24, z: -24..24) holdes 100 % flatt på y = 0
  if (cheb <= 24.0) return 0;

  const t = Math.min(1, (cheb - 24.0) / 10.0);
  const blend = t * t * (3 - 2 * t);

  const dunePrimary =
    Math.sin(x * 0.044 + Math.cos(z * 0.036) * 1.2) * 1.05 +
    Math.cos(z * 0.052 - x * 0.025) * 0.78;
  const duneSecondary =
    Math.sin((x + z) * 0.095) * 0.24 +
    Math.cos((x - z * 1.2) * 0.075) * 0.20;

  const outerFactor = Math.min(3.45, Math.max(0, (cheb - 175.0) / 480.0));
  const rimLift = outerFactor * outerFactor * (1.42 + 0.68 * Math.sin(x * 0.014) * Math.cos(z * 0.014));
  const macroRidge = cheb > 480.0
    ? Math.min(1, (cheb - 480.0) / 360.0) * (Math.sin(x * 0.0055 + z * 0.0042) * 2.35 + Math.cos(z * 0.0068 - x * 0.0035) * 1.85)
    : 0.0;

  let h = (dunePrimary + duneSecondary + rimLift + macroRidge + 0.18) * blend;

  // Glitrende nordlig elveleie gjennom Whispering Woods og ut over hele 4.0km-kontinentet (rundt z = -78)
  if (z < -44 && z > -118 && Math.abs(x) < 2060) {
    const riverCenterZ = -78.0 + Math.sin(x * 0.065) * 3.6 + Math.sin(x * 0.008) * 14.0 * Math.min(1, Math.max(0, (Math.abs(x) - 90) / 140));
    const distRiver = Math.abs(z - riverCenterZ);
    if (distRiver < 6.2) {
      const rNorm = distRiver / 6.2;
      const carve = (1 - rNorm * rNorm) * 1.18;
      h -= carve;
    }
  }

  // Sørlig Prærie- og Kløfteelv over ytterkontinentet (rundt z = +520, x = -2060..+2060)
  if (z > 475 && z < 565 && Math.abs(x) < 2060) {
    const southRiverZ = 520.0 + Math.sin(x * 0.0075) * 22.0 + Math.sin(x * 0.045) * 4.2;
    const distSR = Math.abs(z - southRiverZ);
    if (distSR < 7.4) {
      const srNorm = distSR / 7.4;
      h -= (1 - srNorm * srNorm) * 1.32;
    }
  }

  // Jevn flate foran og langs den dype gullgruven (x ~ 116..175, z ~ -1.5)
  if (x >= 108 && x <= 182 && Math.abs(z + 1.5) < 14) {
    const fx = Math.min(
      x < 120 ? Math.max(0, (x - 108) / 12.0) : 1.0,
      x > 170 ? Math.max(0, (182 - x) / 12.0) : 1.0
    );
    const fz = 1.0 - Math.max(0, Math.min(1, (Math.abs(z + 1.5) - 6.0) / 8.0));
    const fm = fx * fz;
    const smoothMine = fm * fm * (3 - 2 * fm);
    h = THREE.MathUtils.lerp(h, 0.65, smoothMine);
  }

  // Sørlig jernbanevoll ved z = +75 (x = -135..+50) og sprengt kløft ved broen (x = +52..+86)
  if (x >= -145 && x <= 52 && Math.abs(z - 75) < 13) {
    const fx = Math.min(
      x < -130 ? Math.max(0, (x + 145) / 15.0) : 1.0,
      x > 46 ? Math.max(0, (52 - x) / 6.0) : 1.0
    );
    const fz = 1.0 - Math.max(0, Math.min(1, (Math.abs(z - 75) - 5.5) / 7.5));
    const ft = fx * fz;
    const smoothRail = ft * ft * (3 - 2 * ft);
    h = THREE.MathUtils.lerp(h, 0.25, smoothRail);
  }
  if (x >= 50 && x <= 88 && Math.abs(z - 75) < 18) {
    const gx = Math.sin(THREE.MathUtils.clamp((x - 50) / 38.0, 0, 1) * Math.PI);
    const gz = 1.0 - Math.max(0, Math.min(1, (Math.abs(z - 75) - 5.0) / 13.0));
    h -= gx * gz * 5.8;
  }
  // Sørlig grusvei fra Dustwood til jernbanen (|x| < 5, z = 22..72)
  if (Math.abs(x) < 6.0 && z >= 22 && z <= 73) {
    const fr = 1.0 - Math.max(0, Math.min(1, (Math.abs(x) - 2.4) / 3.6));
    const smoothRoad = fr * fr * (3 - 2 * fr);
    const targetH = THREE.MathUtils.lerp(0.0, 0.25, (z - 22) / 51.0);
    h = THREE.MathUtils.lerp(h, targetH, smoothRoad);
  }

  // Jevn kirkegårdsbakke rundt det ødelagte steinkapellet på Boot Hill (x ~ -120, z ~ 0)
  const dChapel = Math.hypot((x + 118) * 0.7, z);
  if (dChapel < 16.0) {
    const fChap = Math.max(0, Math.min(1, (dChapel - 8.0) / 8.0));
    const smoothChap = fChap * fChap * (3 - 2 * fChap);
    h = THREE.MathUtils.lerp(0.55, h, smoothChap);
  }

  // 4 Hovedregion-landemerker spredt ut i yttermarka (420–566m unna Dustwood så byen får luft!):
  // (A) NV Silverpine Peak høyfjellsplatå (x = -390, z = -390, h = 4.65)
  const dSilverpine = Math.hypot(x + 390.0, z + 390.0);
  if (dSilverpine < 34.0) {
    const fp = Math.max(0, Math.min(1, (dSilverpine - 16.0) / 18.0));
    h = THREE.MathUtils.lerp(4.65, h, fp * fp * (3 - 2 * fp));
  }
  // (B) NØ Fort Rattlesnake i Sunscorch Badlands (x = 410, z = -370, h = 2.85)
  const dFort = Math.max(Math.abs(x - 410.0), Math.abs(z + 370.0));
  if (dFort < 30.0) {
    const ff = Math.max(0, Math.min(1, (dFort - 16.0) / 14.0));
    h = THREE.MathUtils.lerp(2.85, h, ff * ff * (3 - 2 * ff));
  }
  // (C) SØ Brimstone Ghost Town i Devil's Basin (x = 410, z = 390, h = 1.65)
  const dBrim = Math.max(Math.abs(x - 410.0), Math.abs(z - 390.0));
  if (dBrim < 30.0) {
    const fb = Math.max(0, Math.min(1, (dBrim - 16.0) / 14.0));
    h = THREE.MathUtils.lerp(1.65, h, fb * fb * (3 - 2 * fb));
  }
  // (D) SV Ancient Stone Circle på Thunder Plains (x = -400, z = 395, h = 1.95)
  const dStoneCircle = Math.hypot(x + 400.0, z - 395.0);
  if (dStoneCircle < 32.0) {
    const fs = Math.max(0, Math.min(1, (dStoneCircle - 16.0) / 16.0));
    h = THREE.MathUtils.lerp(1.95, h, fs * fs * (3 - 2 * fs));
  }

  // 4 Ekstra region-landemerker spredt ut til 420–510m fra byen:
  // (E) Sør: Dead Man's Oasis & Sunken Temple (x = -18.0, z = 420.0, h = 0.95)
  const dOasis = Math.hypot(x + 18.0, z - 420.0);
  if (dOasis < 30.0) {
    const fo = Math.max(0, Math.min(1, (dOasis - 16.0) / 14.0));
    h = THREE.MathUtils.lerp(0.95, h, fo * fo * (3 - 2 * fo));
  }
  // (F) Nord: Frostfang Timber Mill & Kodiak Den (x = 14.0, z = -430.0, h = 3.25)
  const dMill = Math.max(Math.abs(x - 14.0), Math.abs(z + 430.0));
  if (dMill < 30.0) {
    const fm2 = Math.max(0, Math.min(1, (dMill - 15.5) / 14.5));
    h = THREE.MathUtils.lerp(3.25, h, fm2 * fm2 * (3 - 2 * fm2));
  }
  // (G) Øst-Sørøst: Diablo Caldera & Obsidian Forge (x = 480.0, z = 165.0, h = 2.40)
  const dCaldera = Math.hypot(x - 480.0, z - 165.0);
  if (dCaldera < 30.0) {
    const fc = Math.max(0, Math.min(1, (dCaldera - 15.5) / 14.5));
    h = THREE.MathUtils.lerp(2.40, h, fc * fc * (3 - 2 * fc));
  }
  // (H) Vest-Nordvest: Raven's Roost Observatory (x = -470.0, z = -175.0, h = 3.55)
  const dObs = Math.hypot(x + 470.0, z + 175.0);
  if (dObs < 30.0) {
    const fob = Math.max(0, Math.min(1, (dObs - 15.5) / 14.5));
    h = THREE.MathUtils.lerp(3.55, h, fob * fob * (3 - 2 * fob));
  }

  // 4 Nye Ytterbyer med Trygge Fristeder (840m x 840m Utvidelse):
  // 1) Silver Creek (NV: x = -275, z = -285, h = 2.60)
  const dSilverCreek = Math.max(Math.abs(x + 275.0), Math.abs(z + 285.0));
  if (dSilverCreek < 34.0) {
    const ft1 = Math.max(0, Math.min(1, (dSilverCreek - 20.0) / 14.0));
    h = THREE.MathUtils.lerp(2.60, h, ft1 * ft1 * (3 - 2 * ft1));
  }
  // 2) Copper Mesa (NØ: x = 290, z = -265, h = 1.85)
  const dCopperMesa = Math.max(Math.abs(x - 290.0), Math.abs(z + 265.0));
  if (dCopperMesa < 34.0) {
    const ft2 = Math.max(0, Math.min(1, (dCopperMesa - 20.0) / 14.0));
    h = THREE.MathUtils.lerp(1.85, h, ft2 * ft2 * (3 - 2 * ft2));
  }
  // 3) Sanctuary Springs (SV: x = -280, z = 285, h = 0.45)
  const dSanctuary = Math.max(Math.abs(x + 280.0), Math.abs(z - 285.0));
  if (dSanctuary < 34.0) {
    const ft3 = Math.max(0, Math.min(1, (dSanctuary - 20.0) / 14.0));
    h = THREE.MathUtils.lerp(0.45, h, ft3 * ft3 * (3 - 2 * ft3));
  }
  // 4) Ironwood Crossing (SØ: x = 285, z = 280, h = 1.10)
  const dIronwood = Math.max(Math.abs(x - 285.0), Math.abs(z - 280.0));
  if (dIronwood < 34.0) {
    const ft4 = Math.max(0, Math.min(1, (dIronwood - 20.0) / 14.0));
    h = THREE.MathUtils.lerp(1.10, h, ft4 * ft4 * (3 - 2 * ft4));
  }

  // 4 Fjerne Kontinent-Hovedsteder / Citadeller (~860..890m ut i 2.4km x 2.4km-verdenen):
  // 5) Frostpeak Citadel (Fjernt NV Høyfjell: x = -860, z = -880, h = 6.20)
  const dFrostpeak = Math.max(Math.abs(x + 860.0), Math.abs(z + 880.0));
  if (dFrostpeak < 42.0) {
    const ft5 = Math.max(0, Math.min(1, (dFrostpeak - 24.0) / 18.0));
    h = THREE.MathUtils.lerp(6.20, h, ft5 * ft5 * (3 - 2 * ft5));
  }
  // 6) Sunfire Canyon City (Fjernt NØ Solkløft: x = 890, z = -840, h = 3.85)
  const dSunfire = Math.max(Math.abs(x - 890.0), Math.abs(z + 840.0));
  if (dSunfire < 42.0) {
    const ft6 = Math.max(0, Math.min(1, (dSunfire - 24.0) / 18.0));
    h = THREE.MathUtils.lerp(3.85, h, ft6 * ft6 * (3 - 2 * ft6));
  }
  // 7) Emerald Mirage Lagoon (Fjernt SV Smaragdoase: x = -880, z = 870, h = 0.55)
  const dEmerald = Math.max(Math.abs(x + 880.0), Math.abs(z - 870.0));
  if (dEmerald < 44.0) {
    const ft7 = Math.max(0, Math.min(1, (dEmerald - 26.0) / 18.0));
    h = THREE.MathUtils.lerp(0.55, h, ft7 * ft7 * (3 - 2 * ft7));
  }
  // 8) Ashenforge Bastion (Fjernt SØ Vulkankrater: x = 875, z = 885, h = 2.85)
  const dAshen = Math.max(Math.abs(x - 875.0), Math.abs(z - 885.0));
  if (dAshen < 42.0) {
    const ft8 = Math.max(0, Math.min(1, (dAshen - 24.0) / 18.0));
    h = THREE.MathUtils.lerp(2.85, h, ft8 * ft8 * (3 - 2 * ft8));
  }

  // 4 Nye Ytterkontinent-Biomer, Byer & Boss-Arenaer for 300-Timers Utvidelse (4.0 km x 4.0 km):
  // 9) Redwood Hollow & Twin-Falls Mist Valley (Vest: x = -1460, z = -320, h = 3.40; Boss x = -1620, z = -360)
  const dRedwood = Math.max(Math.abs(x + 1460.0), Math.abs(z + 320.0));
  if (dRedwood < 46.0) {
    const ft9 = Math.max(0, Math.min(1, (dRedwood - 26.0) / 20.0));
    h = THREE.MathUtils.lerp(3.40, h, ft9 * ft9 * (3 - 2 * ft9));
  }
  const dRedwoodBoss = Math.hypot(x + 1620.0, z + 360.0);
  if (dRedwoodBoss < 36.0) {
    const frb = Math.max(0, Math.min(1, (dRedwoodBoss - 20.0) / 16.0));
    h = THREE.MathUtils.lerp(2.65, h, frb * frb * (3 - 2 * frb));
  }

  // 10) Saltflat Station & Alkali Salt Pan (Øst: x = 1280..1760, z = -480..-80 -> flat saltørken h = 0.85!)
  if (x > 1220.0 && x < 1800.0 && z > -520.0 && z < -40.0) {
    const sxIn = Math.min(Math.max(0, (x - 1220.0) / 80.0), Math.max(0, (1800.0 - x) / 80.0), 1.0);
    const szIn = Math.min(Math.max(0, (z + 520.0) / 70.0), Math.max(0, (-40.0 - z) / 70.0), 1.0);
    const sMask = sxIn * szIn;
    h = THREE.MathUtils.lerp(h, 0.85, sMask * sMask * (3 - 2 * sMask));
  }

  // 11) Goldenreach Ranch-Town & Savanna Delta (Sør: x = -310, z = 1490, h = 1.25; Boss x = -350, z = 1650)
  const dGoldenreach = Math.max(Math.abs(x + 310.0), Math.abs(z - 1490.0));
  if (dGoldenreach < 46.0) {
    const ft11 = Math.max(0, Math.min(1, (dGoldenreach - 26.0) / 20.0));
    h = THREE.MathUtils.lerp(1.25, h, ft11 * ft11 * (3 - 2 * ft11));
  }
  const dSavannaBoss = Math.hypot(x + 350.0, z - 1650.0);
  if (dSavannaBoss < 36.0) {
    const fsb = Math.max(0, Math.min(1, (dSavannaBoss - 20.0) / 16.0));
    h = THREE.MathUtils.lerp(1.45, h, fsb * fsb * (3 - 2 * fsb));
  }

  // 12) Glacier Watch & Boreal Fjord (Nord: x = 330, z = -1510, h = 5.40; Boss/Lake x = 370, z = -1660)
  const dGlacierWatch = Math.max(Math.abs(x - 330.0), Math.abs(z + 1510.0));
  if (dGlacierWatch < 46.0) {
    const ft12 = Math.max(0, Math.min(1, (dGlacierWatch - 26.0) / 20.0));
    h = THREE.MathUtils.lerp(5.40, h, ft12 * ft12 * (3 - 2 * ft12));
  }
  const dGlacierBoss = Math.hypot(x - 370.0, z + 1660.0);
  if (dGlacierBoss < 38.0) {
    const fgb = Math.max(0, Math.min(1, (dGlacierBoss - 22.0) / 16.0));
    h = THREE.MathUtils.lerp(4.60, h, fgb * fgb * (3 - 2 * fgb));
  }

  return h;
}

export function getBridgeDeckY(z) {
  const southBank = getTerrainBaseHeight(0, -72.0) + 0.05;
  const northBank = getTerrainBaseHeight(0, -84.0) + 0.05;
  const u = THREE.MathUtils.clamp((-72.0 - z) / 12.0, 0, 1);
  const baseLine = THREE.MathUtils.lerp(southBank, northBank, u);
  const spanT = (z + 78.0) / 6.0; // -1..+1
  return baseLine + Math.max(0, 1 - spanT * spanT) * 0.62;
}

export function getTerrainHeight(x, z, refY = 0) {
  // Steintrapp ned til Den sunkne katakombe under Boot Hill-kapellet (x = -122..-134, z = -3.05..+0.05)
  if (x >= -134.2 && x <= -121.8 && z >= -3.05 && z <= 0.05) {
    const u = THREE.MathUtils.clamp((-122.0 - x) / 12.0, 0, 1);
    return THREE.MathUtils.lerp(0.55, -6.5, u);
  }
  // Underjordisk katakombe-kammer (gulv på y = -6.5 når spilleren er nede i katakomben)
  if (refY < -1.8 && x >= -172.5 && x <= -133.5 && z >= -14.0 && z <= 11.0) {
    return -6.5;
  }
  // Bruk den faktiske, triangulerte mesh-flaten når den er registrert – da står
  // spilleren og alle rekvisitter på nøyaktig det som tegnes (0 avvik).
  const sampledH = sampleGroundSurface(x, z);
  const baseH = sampledH !== null ? sampledH : getTerrainBaseHeight(x, z);
  // Trebroen over elveleiet i Whispering Woods (x = -2.05..+2.05, z = -84.0..-72.0)
  if (Math.abs(x) <= 2.05 && z >= -84.0 && z <= -72.0) {
    return Math.max(baseH, getBridgeDeckY(z));
  }
  // Trerampe opp til Gatling-flakvognen (x = 12.15..15.05, z = 70.20..73.95)
  if (x >= 12.15 && x <= 15.05 && z >= 70.2 && z <= 73.95) {
    const t = THREE.MathUtils.clamp((z - 70.2) / 3.75, 0, 1);
    return Math.max(baseH, THREE.MathUtils.lerp(0.25, 1.46, t));
  }
  // Gatling-flakvognen på Southern Railway (x = 11.15..20.55, z = 73.75..76.25)
  if (x >= 11.15 && x <= 20.55 && z >= 73.75 && z <= 76.25) {
    return Math.max(baseH, 1.46);
  }
  return baseH;
}

export function buildEnvironmentAndScenery({ scene, renderer, L, M, maxAnisotropy, Sky: SkyClass = Sky }) {
  const {
    sharedDesertSandTex, sharedDesertSandNormalTex, sharedDesertSandRoughTex,
    sharedRoadSandTex, sharedRoadNormalTex, sharedRoadRoughTex,
    sharedSandstoneTex, sharedSandstoneNormalTex, sharedSandstoneRoughTex,
    sharedMesaTex, sharedMesaNormalTex, sharedMesaRoughTex,
    sharedBarkTex, sharedBarkNormalTex, sharedBarkRoughTex,
    sharedFoliageTex, sharedFoliageNormalTex, sharedFoliageRoughTex,
    woodWallMat, lightWoodMat, darkWoodMat,
    weatheredPlankMatA, weatheredPlankMatB, shutterWoodMat, logTimberMat,
    wroughtIronMat, polishedBrassMat, stonePlinthMat, crimsonRockMat, darkGraveStoneMat, windowMat,
    sharedParticleGlowTex, sharedSparkGlowTex, sharedSmokePuffTex, sharedGodRayTex, createContactShadow
  } = M;

  const windUniforms = { uWindTime: { value: 0 } };

  // --- 3f. Ekte HDRI-miljølys (.hdr + PMREMGenerator) med prosedyrisk Sky-fallback ---
  const sky = new SkyClass();
  sky.scale.setScalar(5600);
  scene.add(sky);

  const skySunVec = new THREE.Vector3();
  applySkyShaderParams(sky, 0, skySunVec);

  function bakeFallbackSkyEnvironment(pmrem, nightAmt) {
    const envScene = new THREE.Scene();
    const envSky = new SkyClass();
    envSky.scale.setScalar(80);
    const tmpSun = new THREE.Vector3();
    applySkyShaderParams(envSky, nightAmt, tmpSun);
    envScene.add(envSky);

    const bounceGround = new THREE.Mesh(
      new THREE.SphereGeometry(38, 16, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({
        color: nightAmt > 0.5 ? 0x151828 : 0xc98b52,
        side: THREE.BackSide
      })
    );
    envScene.add(bounceGround);

    const rt = pmrem.fromScene(envScene, 0.035);
    envSky.geometry.dispose();
    envSky.material.dispose();
    bounceGround.geometry.dispose();
    bounceGround.material.dispose();
    return rt;
  }

  const initPmrem = new THREE.PMREMGenerator(renderer);
  initPmrem.compileEquirectangularShader();
  let dayEnvRT = bakeFallbackSkyEnvironment(initPmrem, 0);
  let nightEnvRT = bakeFallbackSkyEnvironment(initPmrem, 1);
  initPmrem.dispose();

  const HDRI_ROT_Y = 2.25;
  const hdrState = {
    hasRealHDRI: false,
    dayBgTex: null,
    nightBgTex: null,
    dayEnvTex: dayEnvRT.texture,
    nightEnvTex: nightEnvRT.texture,
    // Eksakt målt sol- og måneretning i desert_sunset.hdr (12.8 deg Golden Hour) og moonlit_night.hdr (30.1 deg)
    daySunDir: new THREE.Vector3(0.788, 0.222, 0.574).applyAxisAngle(new THREE.Vector3(0, 1, 0), -HDRI_ROT_Y).normalize(),
    nightMoonDir: new THREE.Vector3(0.700, 0.501, 0.509).applyAxisAngle(new THREE.Vector3(0, 1, 0), -HDRI_ROT_Y).normalize()
  };

  function mountHDRIEnvironments(dayHdrTex, nightHdrTex) {
    if (!dayHdrTex && !nightHdrTex) return false;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    if (dayHdrTex) {
      dayHdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const newDayRT = pmrem.fromEquirectangular(dayHdrTex);
      if (dayEnvRT) dayEnvRT.dispose();
      dayEnvRT = newDayRT;
      hdrState.dayBgTex = dayHdrTex;
      hdrState.dayEnvTex = newDayRT.texture;
    }
    if (nightHdrTex) {
      nightHdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const newNightRT = pmrem.fromEquirectangular(nightHdrTex);
      if (nightEnvRT) nightEnvRT.dispose();
      nightEnvRT = newNightRT;
      hdrState.nightBgTex = nightHdrTex;
      hdrState.nightEnvTex = newNightRT.texture;
    }
    pmrem.dispose();

    hdrState.hasRealHDRI = Boolean(dayHdrTex);
    if (hdrState.hasRealHDRI) {
      sky.visible = false;
      sunMesh.visible = false;
      if (scene.backgroundRotation) scene.backgroundRotation.set(0, HDRI_ROT_Y, 0);
      if (scene.environmentRotation) scene.environmentRotation.set(0, HDRI_ROT_Y, 0);
      scene.background = hdrState.dayBgTex;
      scene.environment = hdrState.dayEnvTex;
    }
    return hdrState.hasRealHDRI;
  }

  scene.environment = hdrState.dayEnvTex;
  scene.environmentIntensity = 1.05;

  // Kinematisk «Golden Hour» lyssetting: varm ravfarget himmeltopp + dype kjølige blå-fiolette skygger
  const hemiLight = new THREE.HemisphereLight(0xffd6a8, 0x4c4778, 0.78);
  scene.add(hemiLight);

  // Skarp 1024x1024 hovedsol med tett frustum (+-28m) rundt spilleren (4x raskere skygge-GPU for Meta Quest VR og skarpere texels!)
  const sunLight = new THREE.DirectionalLight(0xffb86b, 2.35);
  sunLight.position.copy(hdrState.daySunDir).multiplyScalar(88);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 8;
  sunLight.shadow.camera.far = 118;
  sunLight.shadow.camera.left = -24;
  sunLight.shadow.camera.right = 24;
  sunLight.shadow.camera.top = 26;
  sunLight.shadow.camera.bottom = -24;
  sunLight.shadow.bias = -0.00032;
  sunLight.shadow.normalBias = 0.022;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(5.8, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff0c4, fog: false, toneMapped: false })
  );
  sunMesh.position.copy(skySunVec).multiplyScalar(295);
  scene.add(sunMesh);

  // --- 3g. Kraftig utvidet landskap (-460 til +460 = 920m x 920m) med 4-biome PBR Terrain Splatting ---
  const desertGroundGeo = new THREE.PlaneGeometry(920, 920, 144, 144);
  desertGroundGeo.rotateX(-Math.PI / 2);
  {
    const pos = desertGroundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, getTerrainBaseHeight(vx, vz));
    }
    // Åpne fysisk sjakt over steintrappen ned til Den sunkne katakombe (x: -133.4..-122.2, z: -3.05..0.05)
    const idxAttr = desertGroundGeo.index;
    if (idxAttr) {
      const filtered = [];
      const arr = idxAttr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const a = arr[i], b = arr[i + 1], c = arr[i + 2];
        const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
        const cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
        if (cx >= -133.4 && cx <= -122.2 && cz >= -3.05 && cz <= 0.05) {
          continue;
        }
        filtered.push(a, b, c);
      }
      desertGroundGeo.setIndex(filtered);
    }
    desertGroundGeo.computeVertexNormals();
    // Registrer den eksakte flaten slik at getTerrainHeight matcher mesh-en 1:1
    registerGroundSurface(desertGroundGeo, 920, 920, 144, 144, 0, 0);
  }

  const desertGroundMat = new THREE.MeshStandardMaterial({
    color: 0xdcb488,
    map: sharedDesertSandTex,
    normalMap: sharedDesertSandNormalTex,
    normalScale: new THREE.Vector2(0.84, 0.84),
    roughnessMap: sharedDesertSandRoughTex,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.36
  });
  desertGroundMat.customProgramCacheKey = () => 'western_photo_terrain_v5_photoreal_4km';
  desertGroundMat.onBeforeCompile = (shader) => {
    shader.uniforms.uRoadPhotoMap = { value: sharedRoadSandTex };
    shader.uniforms.uRockPhotoMap = { value: sharedSandstoneTex };
    shader.uniforms.uForestPhotoMap = { value: sharedFoliageTex };
    shader.uniforms.uCloudTime = windUniforms.uWindTime;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vTerrainWorldPos;\nvarying vec3 vTerrainWorldNormal;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;
        uniform sampler2D uRoadPhotoMap;
        uniform sampler2D uRockPhotoMap;
        uniform sampler2D uForestPhotoMap;
        uniform float uCloudTime;

        float wHash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float wNoise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = wHash21(i);
          float b = wHash21(i + vec2(1.0, 0.0));
          float c = wHash21(i + vec2(0.0, 1.0));
          float d = wHash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }
        float wFbm(vec2 p) {
          float v = 0.5 * wNoise2(p);
          p = mat2(0.80, -0.60, 0.60, 0.80) * p * 2.07 + vec2(13.7, 9.2);
          v += 0.25 * wNoise2(p);
          p = mat2(0.80, -0.60, 0.60, 0.80) * p * 2.05 + vec2(7.1, 4.3);
          v += 0.125 * wNoise2(p);
          return v * 1.1428;
        }
        float wFbmFast(vec2 p) {
          float v = 0.666 * wNoise2(p);
          p = mat2(0.80, -0.60, 0.60, 0.80) * p * 2.11 + vec2(11.3, 5.7);
          v += 0.334 * wNoise2(p);
          return v;
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          float wx = vTerrainWorldPos.x;
          float wz = vTerrainWorldPos.z;
          float wy = vTerrainWorldPos.y;
          vec2 wp = vec2(wx, wz);

          // Trelags rotert verdens-UV + mikro-korn som fjerner 100 % av flisegjentakelse helt ut til 4.0 km!
          vec2 uvFine = wp * 0.155;
          vec2 uvMid = vec2(wx * 0.866 - wz * 0.5, wx * 0.5 + wz * 0.866) * 0.042;
          vec2 uvMacro = vec2(wx * 0.643 + wz * 0.766, -wx * 0.766 + wz * 0.643) * 0.012;
          vec3 sandFine = texture2D(map, uvFine).rgb;
          vec3 sandMacro = texture2D(map, uvMid).rgb;
          float macroN = wFbmFast(wp * 0.038);
          float megaN = wNoise2(uvMacro);
          vec3 antiTiledSand = mix(sandFine * diffuseColor.rgb * 1.12, sandMacro * vec3(1.02, 0.94, 0.85), 0.44 * macroN);
          antiTiledSand *= mix(0.92, 1.07, megaN);

          float detailGrain = (wNoise2(wp * 4.6) - 0.5) * 0.085;
          antiTiledSand *= (1.0 + detailGrain);

          // Ekte støybasert veikant-blending på tvers av hele 4.0 km x 4.0 km kontinentet
          float sandDrift = (wFbmFast(wp * 0.24) - 0.48) * 1.65;
          float swayNS = (wNoise2(vec2(wz * 0.055, 3.1)) - 0.5) * 0.85;
          float swayEW = (wNoise2(vec2(wx * 0.055, 8.7)) - 0.5) * 0.85;

          float spanNS = smoothstep(-1880.0, -1780.0, wz) * smoothstep(1880.0, 1780.0, wz);
          float halfW_NS = mix(2.35, 3.45, exp(-pow(wz / 18.0, 2.0))) + sandDrift;
          float dNS = smoothstep(halfW_NS + 1.35, max(0.35, halfW_NS - 1.25), abs(wx - swayNS)) * spanNS;

          float spanEW = smoothstep(-1880.0, -1780.0, wx) * smoothstep(1880.0, 1780.0, wx);
          float halfW_EW = mix(2.25, 2.95, exp(-pow(wx / 18.0, 2.0))) + sandDrift;
          float dEW = smoothstep(halfW_EW + 1.35, max(0.35, halfW_EW - 1.20), abs((wz + 1.5) - swayEW)) * spanEW;

          float spanDiag = smoothstep(24.0, 42.0, max(abs(wx), abs(wz))) * smoothstep(1380.0, 1280.0, max(abs(wx), abs(wz)));
          float dDiagA = smoothstep(3.2 + sandDrift * 0.5, 1.0, abs(wx - wz * 0.985) * 0.707) * spanDiag;
          float dDiagB = smoothstep(3.2 + sandDrift * 0.5, 1.0, abs(wx + wz * 1.015) * 0.707) * spanDiag;

          // Nye ytterveier til Redwood Hollow (-1460,-320), Saltflat Station (1480,-260), Goldenreach (-310,1490) og Glacier Watch (330,-1510)
          float spanRedwoodRd = smoothstep(-1650.0, -1600.0, wx) * smoothstep(-80.0, -140.0, wx);
          float dRedwoodRd = smoothstep(3.3 + sandDrift * 0.45, 1.1, abs(wz - (wx * 0.218))) * spanRedwoodRd;
          float spanSaltRd = smoothstep(80.0, 140.0, wx) * smoothstep(1680.0, 1620.0, wx);
          float dSaltRd = smoothstep(3.3 + sandDrift * 0.45, 1.1, abs(wz + (wx * 0.175))) * spanSaltRd;
          float spanGoldRd = smoothstep(80.0, 140.0, wz) * smoothstep(1680.0, 1620.0, wz);
          float dGoldRd = smoothstep(3.3 + sandDrift * 0.45, 1.1, abs(wx + (wz * 0.208))) * spanGoldRd;
          float spanGlacierRd = smoothstep(-1680.0, -1620.0, wz) * smoothstep(-80.0, -140.0, wz);
          float dGlacierRd = smoothstep(3.3 + sandDrift * 0.45, 1.1, abs(wx - (-wz * 0.218))) * spanGlacierRd;
          float dOuterRds = max(max(dRedwoodRd, dSaltRd), max(dGoldRd, dGlacierRd));

          float spanRail = smoothstep(-146.0, -132.0, wx) * smoothstep(54.0, 44.0, wx);
          float dRail = smoothstep(3.4 + sandDrift * 0.6, 1.35, abs(wz - 75.0)) * spanRail;

          float townCourt = exp(-(wx * wx) / 38.0 - ((wz - 1.5) * (wz - 1.5)) / 185.0) * (0.68 + 0.32 * macroN);
          float roadMask = clamp(max(max(max(dNS, dEW), max(dDiagA, dDiagB)), max(max(dRail, townCourt), dOuterRds)), 0.0, 1.0);

          vec3 baseSand = antiTiledSand * mix(0.90, 1.05, clamp(wy * 0.15 + 0.46, 0.0, 1.0));
          vec3 splatted = baseSand;

          if (roadMask > 0.008) {
            float rutBreak = smoothstep(0.28, 0.78, wFbmFast(wp * 0.38 + vec2(4.2, -7.1)));
            float rutNS = smoothstep(0.42, 0.06, abs(abs(wx - swayNS) - 0.82)) * dNS;
            float rutEW = smoothstep(0.42, 0.06, abs(abs((wz + 1.5) - swayEW) - 0.82)) * dEW;
            float rutMask = max(rutNS, rutEW) * (0.45 + 0.55 * rutBreak);

            vec3 roadTex = mix(texture2D(uRoadPhotoMap, uvFine * 1.15).rgb, texture2D(uRoadPhotoMap, uvMid * 1.9).rgb, 0.34);
            vec3 gravelCol = mix(roadTex * vec3(0.94, 0.83, 0.71), roadTex * vec3(0.62, 0.50, 0.39), rutMask * 0.70);
            float sandOverRoad = smoothstep(0.56, 0.86, rutBreak) * 0.30;
            float finalRoadBlend = clamp(roadMask * (0.68 - sandOverRoad), 0.0, 0.76);
            splatted = mix(splatted, gravelCol, finalRoadBlend);
          }

          float edgeN = (wFbmFast(wp * 0.075) - 0.5) * 18.0;
          float forestMask = smoothstep(-22.0, -46.0, wz + edgeN) * (1.0 - roadMask * 0.68);
          // Redwood Mist Valley i langt vest (x < -980, z rundt -320)
          float redwoodMask = smoothstep(-940.0, -1180.0, wx + edgeN) * smoothstep(260.0, -40.0, wz + edgeN) * (1.0 - roadMask * 0.68);
          // Golden Savanna & Delta i sør (z > 960, x rundt -320)
          float savannaMask = smoothstep(940.0, 1180.0, wz + edgeN) * smoothstep(420.0, 120.0, wx - edgeN) * (1.0 - roadMask * 0.65);

          if ((forestMask + redwoodMask + savannaMask) > 0.008) {
            vec3 forestTex = mix(texture2D(uForestPhotoMap, uvFine * 0.92).rgb, texture2D(uForestPhotoMap, uvMid * 1.75).rgb, 0.36);
            splatted = mix(splatted, forestTex * vec3(0.72, 0.80, 0.58), forestMask * 0.78);
            splatted = mix(splatted, forestTex * vec3(0.52, 0.66, 0.42), redwoodMask * 0.84);
            splatted = mix(splatted, mix(forestTex * vec3(0.98, 0.88, 0.54), baseSand, 0.25), savannaMask * 0.76);
          }

          // Naturlig bratt-skråning eksponerer ekte berggrunn (ingen dratt sand i skrenter!)
          float slopeRock = smoothstep(0.94, 0.76, clamp(vTerrainWorldNormal.y, 0.0, 1.0));
          float canyonMask = smoothstep(42.0, 76.0, wx + edgeN) * (1.0 - roadMask * 0.65);
          float bootMask = smoothstep(-42.0, -74.0, wx - edgeN) * (1.0 - roadMask * 0.65);
          if ((canyonMask + bootMask + slopeRock) > 0.008) {
            vec3 rockTex = mix(texture2D(uRockPhotoMap, uvFine * 0.85).rgb, texture2D(uRockPhotoMap, uvMid * 1.35).rgb, 0.42);
            splatted = mix(splatted, rockTex * vec3(0.84, 0.66, 0.53), canyonMask * 0.66);
            splatted = mix(splatted, rockTex * vec3(0.56, 0.55, 0.58), bootMask * 0.68);
            splatted = mix(splatted, rockTex * vec3(0.72, 0.64, 0.56), slopeRock * 0.78);
          }

          // Saltflat Badlands i langt øst (sprukket hvit saltørken!)
          float saltMask = smoothstep(1120.0, 1320.0, wx + edgeN) * smoothstep(-620.0, -460.0, wz - edgeN) * smoothstep(20.0, -120.0, wz + edgeN) * (1.0 - roadMask * 0.72);
          if (saltMask > 0.01) {
            float polyCrack = smoothstep(0.46, 0.50, abs(wNoise2(wp * 0.55) - 0.5));
            vec3 saltCol = mix(vec3(0.88, 0.86, 0.82), vec3(0.68, 0.62, 0.55), polyCrack * 0.55);
            splatted = mix(splatted, saltCol * (0.94 + 0.10 * detailGrain), saltMask * 0.84);
          }

          // Smaragd-oase i SV, vulkansk basalt/aske i SØ og arktisk høyfjell/snø i Nord (Frostpeak & Glacierfjord)
          float oasisLush = smoothstep(210.0, 340.0, -wx + edgeN) * smoothstep(210.0, 340.0, wz - edgeN) * (1.0 - roadMask * 0.7);
          if (oasisLush > 0.01) {
            splatted = mix(splatted, vec3(0.26, 0.46, 0.25) * (0.85 + 0.3 * macroN), oasisLush * 0.64);
          }
          float volcanicSE = smoothstep(360.0, 560.0, wx + edgeN) * smoothstep(360.0, 560.0, wz + edgeN) * (1.0 - roadMask * 0.6);
          if (volcanicSE > 0.01) {
            float lavaVein = smoothstep(0.80, 0.94, wFbmFast(wp * 0.09));
            vec3 ashCol = mix(vec3(0.19, 0.17, 0.18), vec3(0.88, 0.30, 0.06), lavaVein * 0.52);
            splatted = mix(splatted, ashCol, volcanicSE * 0.74);
          }
          float tundraNorth = smoothstep(-980.0, -1260.0, wz + edgeN) * (1.0 - roadMask * 0.72);
          float silverpineCap = smoothstep(88.0, 28.0, length(wp - vec2(-390.0, -390.0))) * smoothstep(3.2, 4.8, wy + macroN * 0.8);
          float alpineNorth = smoothstep(4.6, 6.9, wy + macroN * 1.25) * smoothstep(-660.0, -960.0, wz);
          float snowMask = clamp(alpineNorth + silverpineCap * 0.65 + tundraNorth * smoothstep(3.2, 5.4, wy + macroN * 1.4), 0.0, 1.0) * (1.0 - roadMask * 0.78);
          if (tundraNorth > 0.01) {
            splatted = mix(splatted, vec3(0.42, 0.45, 0.44) * (0.85 + 0.28 * macroN), tundraNorth * 0.58);
          }
          if (snowMask > 0.01) {
            vec3 snowDetail = vec3(0.90, 0.93, 0.97) * (0.95 + 0.08 * wNoise2(wp * 1.8));
            splatted = mix(splatted, snowDetail, snowMask * 0.85);
          }

          // Fuktig mørk elvebredd langs nord- og sørelven for ekte fysisk vannkant!
          float nRiverC = -78.0 + sin(wx * 0.065) * 3.6 + sin(wx * 0.008) * 14.0 * clamp((abs(wx) - 90.0) / 140.0, 0.0, 1.0);
          float sRiverC = 520.0 + sin(wx * 0.0075) * 22.0 + sin(wx * 0.045) * 4.2;
          float wetShore = max(smoothstep(6.6, 3.8, abs(wz - nRiverC)), smoothstep(7.8, 4.6, abs(wz - sRiverC)));
          splatted *= mix(1.0, 0.62, wetShore * (1.0 - snowMask * 0.6));

          // Levende sky-skygger som glir rolig over hele 4.0 km-kontinentet!
          float cloudNoise = wFbmFast(wp * 0.0065 + vec2(uCloudTime * 0.011, uCloudTime * 0.006));
          float cloudLight = mix(0.82, 1.05, smoothstep(0.28, 0.72, cloudNoise));
          diffuseColor.rgb = splatted * cloudLight;
        }`
      );
  };
  const desertGround = new THREE.Mesh(desertGroundGeo, desertGroundMat);
  desertGround.receiveShadow = true;
  scene.add(desertGround);

  // Grusveier gjennom Dustwood og ut til alle 4 ytterregionene rendres sømløst i terreng-splatshaderen over (0 harde kanter!).
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0xb8844f,
    map: sharedRoadSandTex,
    normalMap: sharedRoadNormalTex,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: sharedRoadRoughTex,
    roughness: 0.94,
    metalness: 0.01
  });

  // --- 3h. Forrevne, skarpt lagdelte sandsteinsklipper i dempede jordfarger som matcher HDRI-fjellene ---
  const mesaMat = new THREE.MeshStandardMaterial({
    color: 0x8b7b69,
    map: sharedMesaTex,
    normalMap: sharedMesaNormalTex,
    normalScale: new THREE.Vector2(1.55, 1.55),
    roughnessMap: sharedMesaRoughTex,
    roughness: 0.93,
    metalness: 0.0,
    envMapIntensity: 0.32
  });
  const mesaCapMat = new THREE.MeshStandardMaterial({
    color: 0x726455,
    map: sharedMesaTex,
    normalMap: sharedMesaNormalTex,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughnessMap: sharedMesaRoughTex,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.30
  });
  if (M.applyAntiTilingSurfaceShader) {
    M.applyAntiTilingSurfaceShader(mesaMat, 0.24, 0.85);
    M.applyAntiTilingSurfaceShader(mesaCapMat, 0.24, 0.85);
  }

  function createFlutedCliffGeo(rTop, rBot, height, radialSegs, heightSegs, seed) {
    const rng = createSeededRng(seed);
    const geo = new THREE.CylinderGeometry(rTop, rBot, height, radialSegs, heightSegs + 4);
    const pos = geo.attributes.position;
    const angleNoise = new Float32Array(radialSegs);
    for (let a = 0; a < radialSegs; a++) {
      // Skarpe, forrevne klippefremspring og sprekker rundt omkretsen
      angleNoise[a] = 0.68 + Math.pow(rng(), 0.75) * 0.56;
    }
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 0.001) continue;
      const ang = Math.atan2(z, x);
      const idx = ((Math.round(((ang + Math.PI) / (Math.PI * 2)) * radialSegs) % radialSegs) + radialSegs) % radialSegs;
      const hFrac = (y + height * 0.5) / height;
      // Tydelige horisontale sedimentære klippehyller (trappetrinns-lagdeling)
      const terrace = Math.floor(hFrac * 5.0) / 5.0;
      const ledgeStep = 1.0 + (hFrac - terrace) * 0.42 + Math.sin(hFrac * Math.PI * 10.0) * 0.07;
      const crag = angleNoise[idx] * ledgeStep;
      // Ujevn taggete overkant i stedet for flat sylinderkant
      if (hFrac > 0.92) {
        y += (angleNoise[idx] - 0.95) * height * 0.14;
      }
      pos.setXYZ(i, x * crag, y, z * crag);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const staticDesertPropsGroup = new THREE.Group();
  scene.add(staticDesertPropsGroup);

  function spawnMonumentMesa(x, z, baseR, totalH, seed, hasMittenSpire = false) {
    const g = new THREE.Group();
    const groundY = getTerrainHeight(x, z) - 0.8;

    // Bred talus-skråning nederst (erosjonskjegle)
    const talusH = totalH * 0.36;
    const talus = new THREE.Mesh(
      createFlutedCliffGeo(baseR * 0.64, baseR * 1.25, talusH, 18, 4, seed),
      mesaMat
    );
    talus.position.y = talusH * 0.5;
    g.add(talus);

    // Steil midtseksjon med vertikale klippelag
    const midH = totalH * 0.44;
    const midCliff = new THREE.Mesh(
      createFlutedCliffGeo(baseR * 0.54, baseR * 0.66, midH, 18, 5, seed + 17),
      mesaMat
    );
    midCliff.position.y = talusH + midH * 0.5 - 0.3;
    g.add(midCliff);

    // Flat, overhengende caprock-platå på toppen
    const capH = totalH * 0.20;
    const capRock = new THREE.Mesh(
      createFlutedCliffGeo(baseR * 0.57, baseR * 0.52, capH, 16, 2, seed + 43),
      mesaCapMat
    );
    capRock.position.y = talusH + midH + capH * 0.5 - 0.5;
    g.add(capRock);

    // Valgfri Monument Valley «Mitten»-søyle/tårn ved siden av hovedplatået
    if (hasMittenSpire) {
      const spireH = totalH * 0.88;
      const spire = new THREE.Mesh(
        createFlutedCliffGeo(baseR * 0.11, baseR * 0.22, spireH, 12, 4, seed + 91),
        mesaCapMat
      );
      spire.position.set(baseR * 0.72, spireH * 0.46, baseR * 0.18);
      g.add(spire);
    }

    g.position.set(x, groundY, z);
    g.rotation.y = (seed % 628) * 0.01;
    staticDesertPropsGroup.add(g);
  }

  // Plasser Monument Valley-platåer som majestetiske landemerker i mellom- og ytterkontinentet (god klaring til alle veier!)
  [
    { x: -345, z: -565, r: 44, h: 58, seed: 101, spire: true },
    { x: 245, z: -585, r: 48, h: 54, seed: 202, spire: false },
    { x: 565, z: -385, r: 46, h: 62, seed: 303, spire: true },
    { x: -585, z: -225, r: 42, h: 54, seed: 404, spire: false },
    { x: 590, z: -185, r: 44, h: 56, seed: 505, spire: true },
    { x: -575, z: 220, r: 40, h: 50, seed: 606, spire: false },
    { x: 585, z: 235, r: 42, h: 54, seed: 707, spire: true },
    { x: -255, z: 575, r: 46, h: 58, seed: 808, spire: true },
    { x: 265, z: 585, r: 48, h: 60, seed: 909, spire: false },
    { x: -640, z: -460, r: 46, h: 64, seed: 951, spire: true },
    { x: 650, z: 465, r: 48, h: 64, seed: 977, spire: true }
  ].forEach((m) => spawnMonumentMesa(m.x, m.z, m.r, m.h, m.seed, m.spire));

  // Forrevne, skarpt lagdelte sandsteinsklipper (erstatter glatte kuler/bobler med ekte kløvede klippeblokker + boks-UV!)
  const rockColliders = [];
  const rockMeasureBox = new THREE.Box3();

  function createJaggedSandstoneOutcropGeo(seed) {
    const rng = createSeededRng(seed);
    const radialSegs = 18;
    const heightSegs = 10;
    const baseGeo = new THREE.CylinderGeometry(0.56, 1.06, 1.85, radialSegs, heightSegs);
    const pos = baseGeo.attributes.position;

    const sectorRadius = new Float32Array(radialSegs);
    const sectorCrest = new Float32Array(radialSegs);
    for (let s = 0; s < radialSegs; s++) {
      sectorRadius[s] = 0.68 + rng() * 0.48;
      sectorCrest[s] = (rng() - 0.45) * 0.34;
    }

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const hNorm = (y + 0.925) / 1.85;
      if (r > 0.001) {
        const ang = Math.atan2(z, x);
        const sExact = (((ang + Math.PI) / (Math.PI * 2)) * radialSegs + radialSegs) % radialSegs;
        const s0 = Math.floor(sExact) % radialSegs;
        const s1 = (s0 + 1) % radialSegs;
        const sf = sExact - Math.floor(sExact);
        const smoothRad = THREE.MathUtils.lerp(sectorRadius[s0], sectorRadius[s1], sf);
        // Naturlig sedimentær lagdeling med kløfter og ujevne fjellhyller (ingen store flate trapeser)
        const strata = Math.sin(hNorm * Math.PI * 7.5 + ang * 1.4) * 0.085 + Math.cos(hNorm * Math.PI * 15.0 - ang * 2.3) * 0.038;
        const band = Math.floor(hNorm * 4.5) / 4.5;
        const shelfLedge = 1.0 + (hNorm - band) * 0.36 + strata;
        const crevice = 1.0 - Math.pow(Math.max(0, Math.sin(ang * 3.0 + seed * 0.17)), 6.0) * 0.24;
        const microCrag = 1.0 + (rng() - 0.5) * 0.09;
        const shearX = (hNorm - 0.5) * (seed % 2 === 0 ? 0.22 : -0.20);
        const totalScale = smoothRad * shelfLedge * crevice * microCrag;
        x = x * totalScale + shearX;
        z = z * totalScale * (0.92 + 0.16 * Math.sin(ang * 2.0 + seed));
        if (hNorm > 0.82) {
          y += THREE.MathUtils.lerp(sectorCrest[s0], sectorCrest[s1], sf) * ((hNorm - 0.82) / 0.18);
        }
      } else if (y > 0) {
        y += 0.10;
      }
      pos.setXYZ(i, x, y, z);
    }

    // Beholder skarpe fjellhyller (>44 grader) men glatter ut kunstige trekantfasetter (<44 grader) + boks-UV
    const sharpGeo = baseGeo.toNonIndexed();
    baseGeo.dispose();
    sharpGeo.computeVertexNormals();
    smoothSplitVertexNormals(sharpGeo, 0.72);
    sharpGeo.deleteAttribute('uv');
    ensureGeometryUVs(sharpGeo, 2.4);
    return sharpGeo;
  }

  const cragVariants = [
    createJaggedSandstoneOutcropGeo(7101),
    createJaggedSandstoneOutcropGeo(7202),
    createJaggedSandstoneOutcropGeo(7303),
    createJaggedSandstoneOutcropGeo(7404)
  ];

  function spawnBanditRockCluster(cx, cz, scale, seed, useCrimson = false) {
    const rng = createSeededRng(seed);
    const cluster = new THREE.Group();
    const baseGround = getTerrainBaseHeight(cx, cz);
    const primaryMat = useCrimson && crimsonRockMat ? crimsonRockMat : mesaMat;
    const specs = [
      { ox: 0, oz: 0, sx: 2.6, sy: 2.1, sz: 2.2, mat: primaryMat, v: 0 },
      { ox: -2.0, oz: 1.0, sx: 1.9, sy: 1.35, sz: 1.7, mat: mesaCapMat, v: 1 },
      { ox: 1.9, oz: -0.9, sx: 2.1, sy: 1.65, sz: 1.8, mat: primaryMat, v: 2 },
      { ox: 0.35, oz: 1.65, sx: 1.55, sy: 0.92, sz: 1.35, mat: stonePlinthMat, v: 3 }
    ];
    const boulders = [];
    specs.forEach((sp, idx) => {
      const geo = cragVariants[(sp.v + seed) & 3];
      const b = new THREE.Mesh(geo, sp.mat);
      b.scale.set(sp.sx * scale, sp.sy * scale, sp.sz * scale);
      b.position.set(sp.ox * scale, sp.sy * scale * 0.72 - 0.22, sp.oz * scale);
      b.rotation.set((rng() - 0.5) * 0.14, rng() * Math.PI * 2, (rng() - 0.5) * 0.14);
      b.castShadow = true;
      b.receiveShadow = true;
      cluster.add(b);
      boulders.push(b);
      if (createContactShadow && idx < 3) {
        const sh = createContactShadow(sp.sx * scale * 0.85, sp.sz * scale * 0.85, 0.025);
        sh.position.x = sp.ox * scale;
        sh.position.z = sp.oz * scale;
        cluster.add(sh);
      }
    });
    cluster.position.set(cx, baseGround, cz);
    staticDesertPropsGroup.add(cluster);
    cluster.updateMatrixWorld(true);

    for (let i = 0; i < boulders.length; i++) {
      rockMeasureBox.setFromObject(boulders[i]);
      const shrinkX = (rockMeasureBox.max.x - rockMeasureBox.min.x) * 0.12;
      const shrinkZ = (rockMeasureBox.max.z - rockMeasureBox.min.z) * 0.12;
      rockColliders.push({
        minX: rockMeasureBox.min.x + shrinkX,
        maxX: rockMeasureBox.max.x - shrinkX,
        minZ: rockMeasureBox.min.z + shrinkZ,
        maxZ: rockMeasureBox.max.z - shrinkZ
      });
    }
  }

  [
    { x: -31.5, z: 9.5, s: 1.05, seed: 1111, crimson: false },
    { x: 33.5, z: -16.5, s: 1.15, seed: 1212, crimson: true },
    { x: -50.0, z: -45.0, s: 1.25, seed: 1313, crimson: false },
    // Crimson Canyon kløftvegger på begge sider av østveien (x: +45 til +135)
    { x: 52.0, z: -13.5, s: 1.65, seed: 2101, crimson: true },
    { x: 56.0, z: 12.5, s: 1.55, seed: 2102, crimson: true },
    { x: 74.0, z: -17.0, s: 1.85, seed: 2103, crimson: true },
    { x: 78.0, z: 16.5, s: 1.75, seed: 2104, crimson: true },
    { x: 98.0, z: -16.0, s: 1.95, seed: 2105, crimson: true },
    { x: 102.0, z: 15.5, s: 1.90, seed: 2106, crimson: true },
    { x: 120.0, z: -14.5, s: 2.10, seed: 2107, crimson: true },
    { x: 120.0, z: 14.5, s: 2.10, seed: 2108, crimson: true }
  ].forEach((oc) => spawnBanditRockCluster(oc.x, oc.z, oc.s, oc.seed, oc.crimson));

  // =========================================================================
  // 4. OPPDATERBARE 3D-SKILT MED CANVASTEXTURE OG FELLES PBR-BYGNINGSMATERIALER
  // =========================================================================
  function renderWesternSignCanvas(canvas, ctx, title, subtitle) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawRoundedRect(ctx, 6, 6, 756, 188, 16);
    ctx.fillStyle = '#381f0f';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#d9a04e';
    ctx.stroke();

    drawRoundedRect(ctx, 20, 20, 728, 160, 10);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(245, 205, 130, 0.55)';
    ctx.stroke();

    // Små messingnagler i hjørnene
    [
      [34, 34], [734, 34], [34, 166], [734, 166]
    ].forEach(([nx, ny]) => {
      ctx.fillStyle = '#e5b35c';
      ctx.beginPath();
      ctx.arc(nx, ny, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (subtitle) {
      let titleSize = 80;
      ctx.font = `bold ${titleSize}px Georgia, serif`;
      while (titleSize > 44 && ctx.measureText(title).width > 690) {
        titleSize -= 2;
        ctx.font = `bold ${titleSize}px Georgia, serif`;
      }
      ctx.fillStyle = '#fff1cf';
      ctx.fillText(title, 384, 82);

      ctx.font = 'bold 29px Georgia, serif';
      ctx.fillStyle = '#e8b563';
      ctx.fillText(subtitle, 384, 148);
    } else {
      ctx.font = 'bold 92px Georgia, serif';
      ctx.fillStyle = '#fff1cf';
      ctx.fillText(title, 384, 102);
    }
  }

  function createWesternSign(title, subtitle, width = 4.0, height = 1.05) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    renderWesternSignCanvas(canvas, ctx, title, subtitle);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = maxAnisotropy;

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })
    );
    mesh.userData.updateSign = (newTitle, newSub) => {
      renderWesternSignCanvas(canvas, ctx, newTitle, newSub);
      texture.needsUpdate = true;
    };
    return mesh;
  }

  // Felles hjelpere for arkitektoniske detaljer: tønne med buede staver, vognhjul, vindu med skodder og slitte planker
  const barrelProfile = [
    new THREE.Vector2(0.001, -0.41),
    new THREE.Vector2(0.255, -0.41),
    new THREE.Vector2(0.305, -0.22),
    new THREE.Vector2(0.328, 0.0),
    new THREE.Vector2(0.305, 0.22),
    new THREE.Vector2(0.255, 0.41),
    new THREE.Vector2(0.001, 0.41)
  ];
  const barrelBodyGeo = new THREE.LatheGeometry(barrelProfile, 16);
  const barrelHoopGeo = new THREE.TorusGeometry(0.312, 0.016, 6, 18);
  barrelHoopGeo.rotateX(Math.PI / 2);

  function createDetailedBarrel() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(barrelBodyGeo, lightWoodMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    [-0.25, -0.08, 0.12, 0.27].forEach((hy, idx) => {
      const hoop = new THREE.Mesh(barrelHoopGeo, wroughtIronMat);
      const s = idx === 0 || idx === 3 ? 0.96 : 1.03;
      hoop.scale.set(s, 1, s);
      hoop.position.y = hy;
      g.add(hoop);
    });
    if (createContactShadow) {
      const sh = createContactShadow(0.36, 0.36, -0.395);
      g.add(sh);
    }
    return g;
  }

  const wheelRimGeo = new THREE.TorusGeometry(0.52, 0.048, 8, 20);
  const wheelIronTireGeo = new THREE.TorusGeometry(0.562, 0.018, 6, 20);
  const wheelHubGeo = new THREE.CylinderGeometry(0.09, 0.105, 0.18, 12);
  const wheelSpokeGeo = new THREE.CylinderGeometry(0.016, 0.024, 0.98, 7);

  function createWagonWheel() {
    const wheel = new THREE.Group();
    const rim = new THREE.Mesh(wheelRimGeo, darkWoodMat);
    rim.castShadow = true;
    wheel.add(rim);

    const tire = new THREE.Mesh(wheelIronTireGeo, wroughtIronMat);
    wheel.add(tire);

    const hub = new THREE.Mesh(wheelHubGeo, darkWoodMat);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);

    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.21, 10), wroughtIronMat);
    hubCap.rotation.x = Math.PI / 2;
    wheel.add(hubCap);

    for (let s = 0; s < 6; s++) {
      const spoke = new THREE.Mesh(wheelSpokeGeo, lightWoodMat);
      spoke.rotation.z = (s * Math.PI) / 6;
      wheel.add(spoke);
    }
    return wheel;
  }

  function createFramedWindow(width = 1.1, height = 1.2, withShutters = true) {
    const winGroup = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), windowMat);
    winGroup.add(glass);

    const frameDepth = 0.07;
    const barThick = 0.068;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, barThick + 0.02, frameDepth + 0.02), darkWoodMat);
    topBar.position.set(0, height / 2 + barThick / 2, 0.025);
    topBar.castShadow = true;
    winGroup.add(topBar);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.08, 0.13), darkWoodMat);
    sill.position.set(0, -height / 2 - 0.032, 0.042);
    sill.castShadow = true;
    winGroup.add(sill);

    [-width / 2 - 0.028, width / 2 + 0.028].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(barThick, height + 0.06, frameDepth), darkWoodMat);
      side.position.set(sx, 0, 0.022);
      winGroup.add(side);
    });

    // Sprosse-kryss
    const vMullion = new THREE.Mesh(new THREE.BoxGeometry(0.032, height, 0.032), darkWoodMat);
    vMullion.position.z = 0.02;
    winGroup.add(vMullion);
    const hMullion = new THREE.Mesh(new THREE.BoxGeometry(width, 0.032, 0.032), darkWoodMat);
    hMullion.position.z = 0.02;
    winGroup.add(hMullion);

    // Håndlagde treskodder med skråstilte lameller og smijernshengsler på hver side
    if (withShutters) {
      const shutterW = width * 0.44;
      const shutterH = height - 0.02;
      const slatGeo = new THREE.BoxGeometry(shutterW - 0.07, 0.042, 0.018);

      [-1, 1].forEach((side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * (width * 0.5 + 0.055), 0, 0.045);
        // Litt ulik vinkel gir ekte levd western-preg
        pivot.rotation.y = side * (side < 0 ? -0.32 : -0.22);

        const leafX = side * (shutterW * 0.5);
        const stileGeo = new THREE.BoxGeometry(0.042, shutterH, 0.032);
        [-shutterW * 0.5 + 0.021, shutterW * 0.5 - 0.021].forEach((stx) => {
          const stile = new THREE.Mesh(stileGeo, shutterWoodMat);
          stile.position.set(leafX + stx, 0, 0);
          stile.castShadow = true;
          pivot.add(stile);
        });

        const railGeo = new THREE.BoxGeometry(shutterW, 0.055, 0.032);
        [-shutterH * 0.5 + 0.028, 0, shutterH * 0.5 - 0.028].forEach((ry) => {
          const rail = new THREE.Mesh(railGeo, shutterWoodMat);
          rail.position.set(leafX, ry, 0);
          pivot.add(rail);
        });

        for (let sy = -shutterH * 0.38; sy <= shutterH * 0.39; sy += 0.11) {
          if (Math.abs(sy) < 0.04) continue;
          const slat = new THREE.Mesh(slatGeo, shutterWoodMat);
          slat.position.set(leafX, sy, 0.004);
          slat.rotation.x = 0.42;
          pivot.add(slat);
        }

        [-shutterH * 0.34, shutterH * 0.34].forEach((hy) => {
          const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.04), wroughtIronMat);
          hinge.position.set(side * 0.05, hy, 0.012);
          pivot.add(hinge);
        });

        winGroup.add(pivot);
      });
    }

    return winGroup;
  }

  // Legger på håndlagde, lett skjeve/slitte fasadeplanker så vegger brytes opp organisk
  function addWeatheredFacadePlanks(parent, width, yStart, yEnd, zFront, seed) {
    const rng = createSeededRng(seed);
    const plankGeo = new THREE.BoxGeometry(1, 0.23, 0.032);
    for (let y = yStart; y <= yEnd; y += 0.255) {
      if (rng() < 0.22) continue;
      const segW = width * (0.42 + rng() * 0.54);
      const offsetX = (rng() - 0.5) * (width - segW) * 0.85;
      const mat = rng() > 0.5 ? weatheredPlankMatA : weatheredPlankMatB;
      const plank = new THREE.Mesh(plankGeo, mat);
      plank.scale.x = segW;
      plank.position.set(offsetX, y, zFront + (rng() - 0.5) * 0.014);
      plank.rotation.z = (rng() - 0.5) * 0.022;
      plank.rotation.y = (rng() - 0.5) * 0.012;
      plank.castShadow = true;
      plank.receiveShadow = true;
      parent.add(plank);
    }
  }

  const fencePostGeo = new THREE.CylinderGeometry(0.058, 0.072, 1.12, 8);
  function createWoodenFence(length = 3.4, postCount = 3) {
    const fence = new THREE.Group();
    for (let i = 0; i < postCount; i++) {
      const px = -length / 2 + (length / (postCount - 1)) * i;
      const post = new THREE.Mesh(fencePostGeo, darkWoodMat);
      post.position.set(px, 0.55, 0);
      post.rotation.z = ((i % 2) * 2 - 1) * 0.035;
      post.castShadow = true;
      fence.add(post);
      if (createContactShadow) {
        const sh = createContactShadow(0.24, 0.24, 0.022);
        sh.position.x = px;
        fence.add(sh);
      }
    }
    [0.38, 0.78].forEach((ry, rIdx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(length + 0.22, 0.082, 0.045), lightWoodMat);
      rail.position.set(0, ry, 0.05);
      rail.rotation.z = rIdx === 0 ? 0.015 : -0.018;
      rail.castShadow = true;
      fence.add(rail);
    });
    return fence;
  }

  // Utskåret Saloon-svingdørblad (batwing) med svungen topp, lameller og messinghengsler
  function createCarvedBatwingDoor(isRightWing) {
    const wing = new THREE.Group();
    const sign = isRightWing ? 1 : -1;
    const w = 0.64;

    const stileOuter = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.32, 0.055), darkWoodMat);
    stileOuter.position.set(sign * 0.032, 0, 0);
    stileOuter.castShadow = true;
    wing.add(stileOuter);

    const stileInner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, 0.055), darkWoodMat);
    stileInner.position.set(sign * (w - 0.03), -0.08, 0);
    stileInner.castShadow = true;
    wing.add(stileInner);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.052), darkWoodMat);
    botRail.position.set(sign * (w * 0.5), -0.56, 0);
    wing.add(botRail);

    const midRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.052), darkWoodMat);
    midRail.position.set(sign * (w * 0.5), -0.1, 0);
    wing.add(midRail);

    // Svungen toppbue skulpturert langs en kurve
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.03, 0.62, 0),
      new THREE.Vector3(sign * (w * 0.36), 0.66, 0),
      new THREE.Vector3(sign * (w * 0.72), 0.52, 0),
      new THREE.Vector3(sign * (w - 0.03), 0.45, 0)
    ]);
    const archTop = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 10, 0.034, 7, false), darkWoodMat);
    archTop.castShadow = true;
    wing.add(archTop);

    // Lameller og utskåret medaljong i dørbladet
    for (let ly = -0.40; ly <= 0.36; ly += 0.105) {
      if (Math.abs(ly + 0.1) < 0.06) continue;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.11, 0.048, 0.025), lightWoodMat);
      slat.position.set(sign * (w * 0.5), ly, 0);
      slat.rotation.x = 0.34;
      wing.add(slat);
    }

    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 10), polishedBrassMat);
    rosette.rotation.x = Math.PI / 2;
    rosette.position.set(sign * (w * 0.5), -0.1, 0);
    wing.add(rosette);

    [-0.46, 0.46].forEach((hy) => {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 8), polishedBrassMat);
      hinge.position.set(0, hy, 0);
      wing.add(hinge);
    });

    return wing;
  }

  // Gjerder, hestebom, reflekterende vanntrau med enkeltplanker/jernbånd og flakkende cowboy-leirbål
  const hitchPost = new THREE.Group();
  [-1.1, 1.1].forEach((hx) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 1.1, 10), darkWoodMat);
    p.position.set(hx, 0.55, 0);
    p.castShadow = true;
    hitchPost.add(p);

    if (createContactShadow) {
      const sh = createContactShadow(0.26, 0.26, 0.022);
      sh.position.x = hx;
      hitchPost.add(sh);
    }

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 6, 12), wroughtIronMat);
    ring.position.set(hx * 0.65, 0.92, 0.055);
    hitchPost.add(ring);
  });
  const hitchBar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 2.55, 10), lightWoodMat);
  hitchBar.rotation.z = Math.PI / 2;
  hitchBar.position.set(0, 1.0, 0);
  hitchBar.castShadow = true;
  hitchPost.add(hitchBar);
  hitchPost.position.set(-4.6, 0, 6.6);
  hitchPost.rotation.y = 0.45;
  staticDesertPropsGroup.add(hitchPost);

  // Håndlaget western-vanntrau med synlige enkeltplanker, smijernsbånd m/ nagler og reflekterende vannflate med krusninger
  function createWaterTrough() {
    const trough = new THREE.Group();
    const len = 2.02;
    const wid = 0.76;
    const h = 0.54;

    if (createContactShadow) {
      trough.add(createContactShadow(1.08, 0.48, 0.024));
    }

    // Tunge tømmersviller nederst i sanden
    [-0.72, 0, 0.72].forEach((lx) => {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, wid + 0.12), darkWoodMat);
      skid.position.set(lx, 0.045, 0);
      skid.castShadow = true;
      skid.receiveShadow = true;
      trough.add(skid);
    });

    // Mørk bunn og innside slik at sprekker mellom plankene gir ekte dybdeskygge
    const innerLiner = new THREE.Mesh(new THREE.BoxGeometry(len - 0.09, h - 0.04, wid - 0.09), M.darkInteriorMat || darkWoodMat);
    innerLiner.position.y = 0.09 + (h - 0.04) * 0.5;
    trough.add(innerLiner);

    const bottomFloor = new THREE.Mesh(new THREE.BoxGeometry(len - 0.06, 0.05, wid - 0.06), darkWoodMat);
    bottomFloor.position.y = 0.11;
    trough.add(bottomFloor);

    // 3 tydelig adskilte horisontale planker på langsidene (med glipe og lett variasjon)
    const plankRows = 3;
    const plankH = (h - 0.04) / plankRows - 0.014;
    for (let r = 0; r < plankRows; r++) {
      const py = 0.115 + plankH * 0.5 + r * (plankH + 0.014);
      const pMat = r % 2 === 0 ? weatheredPlankMatA : weatheredPlankMatB;
      [-1, 1].forEach((side) => {
        const sz = side * (wid * 0.5 - 0.026);
        const plank = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, plankH, 0.052), pMat);
        plank.position.set(0, py, sz);
        plank.rotation.z = (r === 1 ? -0.005 : 0.004) * side;
        plank.castShadow = true;
        plank.receiveShadow = true;
        trough.add(plank);
      });

      // 3 horisontale kortende-planker i hver gavl
      [-1, 1].forEach((endSgn) => {
        const ex = endSgn * (len * 0.5 - 0.028);
        const endPlank = new THREE.Mesh(new THREE.BoxGeometry(0.054, plankH, wid - 0.06), r % 2 === 1 ? weatheredPlankMatA : weatheredPlankMatB);
        endPlank.position.set(ex, py, 0);
        endPlank.castShadow = true;
        endPlank.receiveShadow = true;
        trough.add(endPlank);
      });
    }

    // Slitte overkantbord (coping rim) langs alle fire sider av vanntrauet
    [-1, 1].forEach((side) => {
      const topRimLong = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.042, 0.095), lightWoodMat);
      topRimLong.position.set(0, 0.10 + h, side * (wid * 0.5 - 0.022));
      topRimLong.castShadow = true;
      topRimLong.receiveShadow = true;
      trough.add(topRimLong);
    });
    [-1, 1].forEach((endSgn) => {
      const topRimEnd = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.044, wid + 0.04), darkWoodMat);
      topRimEnd.position.set(endSgn * (len * 0.5 - 0.02), 0.102 + h, 0);
      topRimEnd.castShadow = true;
      trough.add(topRimEnd);
    });

    // 3 kraftige smijernsbånd + hjørnebeslag med nagler rundt plankene
    const boltGeo = new THREE.SphereGeometry(0.014, 6, 5);
    [-0.74, 0.0, 0.74].forEach((bx) => {
      [-1, 1].forEach((side) => {
        const vStrap = new THREE.Mesh(new THREE.BoxGeometry(0.052, h + 0.03, 0.018), wroughtIronMat);
        vStrap.position.set(bx, 0.10 + h * 0.5, side * (wid * 0.5 + 0.006));
        vStrap.castShadow = true;
        trough.add(vStrap);

        [0.19, 0.36, 0.53].forEach((by) => {
          const rivet = new THREE.Mesh(boltGeo, wroughtIronMat);
          rivet.position.set(bx, by, side * (wid * 0.5 + 0.016));
          trough.add(rivet);
        });
      });
      const botStrap = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.018, wid + 0.03), wroughtIronMat);
      botStrap.position.set(bx, 0.092, 0);
      trough.add(botStrap);
    });

    // Hjørnevinkler i smijern
    [-1, 1].forEach((ex) => {
      [-1, 1].forEach((sz) => {
        const cornerIron = new THREE.Mesh(new THREE.BoxGeometry(0.075, h + 0.02, 0.075), wroughtIronMat);
        cornerIron.position.set(ex * (len * 0.5 - 0.012), 0.10 + h * 0.5, sz * (wid * 0.5 - 0.012));
        trough.add(cornerIron);
      });
    });

    // Reflekterende vannoverflate med svake krusninger inni trauet (speiler HDRI-himmel og Saloon)
    const waterSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(len - 0.14, wid - 0.14, 12, 6),
      new THREE.MeshStandardMaterial({
        color: 0x203a46,
        roughness: 0.06,
        metalness: 0.12,
        normalMap: M.sharedWaterRippleNormalTex || sharedDesertSandNormalTex,
        normalScale: new THREE.Vector2(0.22, 0.22),
        envMapIntensity: 1.45
      })
    );
    waterSurface.rotation.x = -Math.PI / 2;
    waterSurface.position.y = 0.54;
    trough.add(waterSurface);

    // Klassisk støpejernspumpe ved enden av trauet
    const pumpCol = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 1.05, 12), wroughtIronMat);
    pumpCol.position.set(-len * 0.5 - 0.16, 0.52, 0);
    pumpCol.castShadow = true;
    trough.add(pumpCol);

    if (createContactShadow) {
      const pSh = createContactShadow(0.24, 0.24, 0.022);
      pSh.position.x = -len * 0.5 - 0.16;
      trough.add(pSh);
    }

    const pumpCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), wroughtIronMat);
    pumpCap.position.set(-len * 0.5 - 0.16, 1.06, 0);
    trough.add(pumpCap);

    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-len * 0.5 - 0.14, 0.78, 0),
      new THREE.Vector3(-len * 0.5 + 0.04, 0.76, 0),
      new THREE.Vector3(-len * 0.5 + 0.13, 0.67, 0)
    ]);
    trough.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.024, 8, false), wroughtIronMat));

    const pumpHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.52, 8), wroughtIronMat);
    pumpHandle.position.set(-len * 0.5 - 0.32, 0.88, 0);
    pumpHandle.rotation.z = 0.85;
    trough.add(pumpHandle);

    return trough;
  }

  const townWaterTrough = createWaterTrough();
  townWaterTrough.position.set(-5.3, 0, 8.0);
  townWaterTrough.rotation.y = 0.45;
  staticDesertPropsGroup.add(townWaterTrough);

  // Stemningsfullt flakkende leirbål ved utkanten av gata (konstant PointLight for høy Quest-FPS)
  const campfireFlameMeshes = [];
  let campfireLight = null;
  let campfireEmberMat = null;

  function createCampfire() {
    const fire = new THREE.Group();
    const stoneCount = 10;
    const stoneGeo = new THREE.DodecahedronGeometry(0.14, 0);
    for (let i = 0; i < stoneCount; i++) {
      const ang = (i / stoneCount) * Math.PI * 2;
      const st = new THREE.Mesh(stoneGeo, stonePlinthMat);
      st.position.set(Math.cos(ang) * 0.54, 0.08, Math.sin(ang) * 0.54);
      st.scale.set(1.15, 0.72, 0.95);
      st.rotation.y = ang;
      st.castShadow = true;
      fire.add(st);
    }

    campfireEmberMat = new THREE.MeshStandardMaterial({
      color: 0x3b180a,
      emissive: 0xff4d12,
      emissiveIntensity: 1.3,
      roughness: 0.95
    });
    const emberBed = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.09, 12), campfireEmberMat);
    emberBed.position.y = 0.045;
    fire.add(emberBed);

    const charredLogMat = new THREE.MeshStandardMaterial({
      color: 0x2b1a10,
      map: sharedBarkTex,
      normalMap: sharedBarkNormalTex,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: sharedBarkRoughTex,
      roughness: 0.94
    });
    const logGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.86, 8);
    for (let l = 0; l < 3; l++) {
      const lg = new THREE.Mesh(logGeo, charredLogMat);
      lg.position.y = 0.14;
      lg.rotation.z = Math.PI / 2 - 0.24;
      lg.rotation.y = (l * Math.PI) / 3 + 0.2;
      lg.castShadow = true;
      fire.add(lg);
    }

    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: 0xff6a1a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false
    });
    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false
    });

    [
      { x: 0, z: 0, r: 0.19, h: 0.56, mat: outerFlameMat, phase: 0.0 },
      { x: 0.08, z: -0.05, r: 0.13, h: 0.44, mat: outerFlameMat, phase: 1.7 },
      { x: -0.07, z: 0.06, r: 0.12, h: 0.40, mat: outerFlameMat, phase: 3.1 },
      { x: 0, z: 0, r: 0.11, h: 0.36, mat: innerFlameMat, phase: 0.8 }
    ].forEach((f) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(f.r, f.h, 7), f.mat);
      cone.position.set(f.x, 0.12 + f.h * 0.45, f.z);
      cone.userData.baseH = 0.12 + f.h * 0.45;
      cone.userData.phase = f.phase;
      fire.add(cone);
      campfireFlameMeshes.push(cone);
    });

    const vLight = {
      intensity: 2.4,
      colorHex: 0xff842e,
      distance: 16,
      decay: 2,
      anchor: new THREE.Object3D()
    };
    vLight.anchor.position.set(0, 0.58, 0);
    fire.add(vLight.anchor);
    fire.userData.virtualLight = vLight;
    if (!campfireLight) campfireLight = vLight;

    return fire;
  }

  const worldVirtualLights = [];
  const townCampfire = createCampfire();
  townCampfire.position.set(5.1, 0, 7.6);
  scene.add(townCampfire);
  if (townCampfire.userData.virtualLight) worldVirtualLights.push(townCampfire.userData.virtualLight);

  const eastTownFence = createWoodenFence(3.6, 3);
  eastTownFence.position.set(6.3, 0, 10.2);
  eastTownFence.rotation.y = -0.35;
  staticDesertPropsGroup.add(eastTownFence);

  const southWestFence = createWoodenFence(3.6, 3);
  southWestFence.position.set(-6.3, 0, 10.2);
  southWestFence.rotation.y = 0.35;
  staticDesertPropsGroup.add(southWestFence);

  // --- Skulpturerte Saguaro-kaktuser med riller, buede armer og ørkenblomster ---
  function createRibbedCactusStemGeo(rTop, rBot, height) {
    const radialSegs = 20;
    const geo = new THREE.CylinderGeometry(rTop, rBot, height, radialSegs, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 0.001) continue;
      const ang = Math.atan2(z, x);
      const rib = 1.0 + 0.09 * Math.cos(ang * 10);
      pos.setX(i, x * rib);
      pos.setZ(i, z * rib);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const cactusStemGeo = createRibbedCactusStemGeo(0.20, 0.25, 2.35);
  const cactusCapGeo = new THREE.SphereGeometry(0.205, 12, 8);
  const cactusMat = new THREE.MeshStandardMaterial({
    color: 0x427c3d,
    map: sharedFoliageTex,
    normalMap: sharedFoliageNormalTex,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: sharedFoliageRoughTex,
    roughness: 0.76
  });
  const cactusFlowerCoralMat = new THREE.MeshStandardMaterial({
    color: 0xff6b57,
    emissive: 0x3b0c06,
    roughness: 0.55
  });
  const cactusFlowerGoldMat = new THREE.MeshStandardMaterial({
    color: 0xffd24d,
    emissive: 0x382600,
    roughness: 0.5
  });
  const cactusPetalGeo = new THREE.ConeGeometry(0.055, 0.09, 6);

  function createCactusFlower(isGold) {
    const fl = new THREE.Group();
    const petalMat = isGold ? cactusFlowerGoldMat : cactusFlowerCoralMat;
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(cactusPetalGeo, petalMat);
      petal.position.set(Math.cos(ang) * 0.036, 0.02, Math.sin(ang) * 0.036);
      petal.rotation.z = -Math.cos(ang) * 0.65;
      petal.rotation.x = Math.sin(ang) * 0.65;
      fl.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), cactusFlowerGoldMat);
    center.position.y = 0.03;
    fl.add(center);
    return fl;
  }

  function spawnCactus(x, z, scale = 1, variant = 0) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(cactusStemGeo, cactusMat);
    stem.position.y = 1.16;
    stem.castShadow = true;
    stem.receiveShadow = true;
    g.add(stem);

    const topDome = new THREE.Mesh(cactusCapGeo, cactusMat);
    topDome.position.y = 2.33;
    g.add(topDome);

    const topBloom = createCactusFlower(variant % 2 === 0);
    topBloom.position.set(0.02, 2.51, 0.02);
    g.add(topBloom);

    // Ekte buet høyre Saguaro-arm (TubeGeometry)
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, 1.18, 0),
      new THREE.Vector3(0.48, 1.20, 0),
      new THREE.Vector3(0.62, 1.42, 0),
      new THREE.Vector3(0.63, 1.98, 0)
    ]);
    const rightArm = new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 12, 0.128, 10, false), cactusMat);
    rightArm.castShadow = true;
    g.add(rightArm);

    const rightTip = new THREE.Mesh(new THREE.SphereGeometry(0.128, 10, 8), cactusMat);
    rightTip.position.set(0.63, 1.98, 0);
    g.add(rightTip);

    const rightBloom = createCactusFlower(variant % 2 !== 0);
    rightBloom.position.set(0.63, 2.1, 0);
    g.add(rightBloom);

    // Venstre arm for variasjon
    if (variant % 3 !== 1) {
      const leftCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, 0.96, 0.02),
        new THREE.Vector3(-0.44, 0.99, 0.03),
        new THREE.Vector3(-0.56, 1.22, 0.03),
        new THREE.Vector3(-0.56, 1.68, 0.03)
      ]);
      const leftArm = new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 11, 0.115, 10, false), cactusMat);
      leftArm.castShadow = true;
      g.add(leftArm);

      const leftTip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), cactusMat);
      leftTip.position.set(-0.56, 1.68, 0.03);
      g.add(leftTip);
    }

    g.position.set(x, getTerrainHeight(x, z), z);
    g.rotation.y = variant * 1.15;
    g.scale.setScalar(scale);
    staticDesertPropsGroup.add(g);
  }

  [
    [-15, 6, 1.05], [16, 8, 0.92], [14, -10, 1.15], [-17, -12, 0.88],
    [-28, 18, 1.22], [29, 20, 1.1], [-34, -16, 1.0], [36, -6, 1.28],
    [-22, 32, 0.95], [24, 35, 1.12]
  ].forEach(([cx, cz, cs], idx) => spawnCactus(cx, cz, cs, idx));

  // =========================================================================
  // 6. SKOG- OG JAKTOMRÅDE MED NATURLIGE TRÆR (BARK + BUMP + LAGDELTE KRONER) OG STEINER
  // =========================================================================
  const forestGroup = new THREE.Group();
  scene.add(forestGroup);

  // Delte geometrier og PBR-materialer for naturlige trær med organiske greinkranser (72–90 FPS i Quest)
  function createScallopedPineTierGeo(radius, height, radialSegs = 14, seed = 1) {
    const geo = new THREE.ConeGeometry(radius, height, radialSegs, 3);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 0.02) continue;
      const ang = Math.atan2(z, x);
      const hNorm = (y + height * 0.5) / height;
      const boughWave = 1.0 + (1.0 - hNorm) * (0.16 * Math.sin(ang * 7 + seed) + 0.09 * Math.cos(ang * 5 - seed));
      const droop = (1.0 - hNorm) * 0.14 * Math.cos(ang * 7 + seed);
      pos.setXYZ(i, x * boughWave, y - droop, z * boughWave);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.38, 2.7, 9);
  const rootFlareGeo = new THREE.ConeGeometry(0.52, 0.55, 8);
  const branchGeo = new THREE.CylinderGeometry(0.055, 0.11, 0.98, 6);
  const tier1Geo = createScallopedPineTierGeo(1.86, 1.96, 14, 1.1);
  const tier2Geo = createScallopedPineTierGeo(1.48, 1.82, 14, 2.7);
  const tier3Geo = createScallopedPineTierGeo(1.10, 1.60, 12, 4.3);
  const boughClumpGeo = new THREE.DodecahedronGeometry(0.8, 1);

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x784b28,
    map: sharedBarkTex,
    normalMap: sharedBarkNormalTex,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: sharedBarkRoughTex,
    roughness: 0.92
  });
  function applyWindSwayShader(mat, amp = 0.08, minY = 1.6) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniforms.uWindTime;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float uWindTime;'
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          {
            vec4 wPos = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              wPos = instanceMatrix * wPos;
            #endif
            wPos = modelMatrix * wPos;
            float hWeight = clamp((position.y - (${minY.toFixed(2)})) * 0.45, 0.0, 1.25);
            float gust = sin(uWindTime * 1.9 + wPos.x * 0.14 + wPos.z * 0.11) * ${amp.toFixed(3)}
                       + cos(uWindTime * 3.1 + wPos.z * 0.27) * ${(amp * 0.35).toFixed(3)};
            transformed.x += gust * hWeight;
            transformed.z += gust * 0.45 * hWeight;
          }`
        );
    };
  }

  const foliageMatA = new THREE.MeshStandardMaterial({
    color: 0x607c4c,
    map: sharedFoliageTex,
    normalMap: sharedFoliageNormalTex,
    normalScale: new THREE.Vector2(0.92, 0.92),
    roughnessMap: sharedFoliageRoughTex,
    roughness: 0.9
  });
  const foliageMatB = new THREE.MeshStandardMaterial({
    color: 0x708b55,
    map: sharedFoliageTex,
    normalMap: sharedFoliageNormalTex,
    normalScale: new THREE.Vector2(0.92, 0.92),
    roughnessMap: sharedFoliageRoughTex,
    roughness: 0.88
  });
  const foliageMatDark = new THREE.MeshStandardMaterial({
    color: 0x455e38,
    map: sharedFoliageTex,
    normalMap: sharedFoliageNormalTex,
    normalScale: new THREE.Vector2(0.98, 0.98),
    roughnessMap: sharedFoliageRoughTex,
    roughness: 0.92
  });
  applyWindSwayShader(foliageMatA, 0.085, 0.0);
  applyWindSwayShader(foliageMatB, 0.095, 0.0);
  applyWindSwayShader(foliageMatDark, 0.070, 0.0);

  let fallbackGrassInst = null;
  const proceduralTreeGroups = [];
  // Fallback ørken-gress (fjernes automatisk straks undergrowth.glb monteres!)
  {
    const bladeGeo = new THREE.ConeGeometry(0.18, 0.72, 4, 2);
    bladeGeo.translate(0, 0.36, 0);
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x9c8b4e,
      roughness: 0.9,
      metalness: 0.02
    });
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniforms.uWindTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWindTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          {
            vec4 instPos = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              instPos = instanceMatrix * instPos;
            #endif
            float hW = clamp(position.y * 1.4, 0.0, 1.2);
            float sway = sin(uWindTime * 2.5 + instPos.x * 0.25 + instPos.z * 0.19) * 0.11;
            transformed.x += sway * hW;
            transformed.z += sway * 0.55 * hW;
          }`
        );
    };
    const gRng = createSeededRng(4041);
    const grassCount = 260;
    const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, grassCount);
    const dummy = new THREE.Object3D();
    const gCol = new THREE.Color();
    let placed = 0;
    for (let i = 0; i < 600 && placed < grassCount; i++) {
      const gx = (gRng() - 0.5) * 340;
      const gz = (gRng() - 0.5) * 340;
      if (Math.abs(gx) < 26 && Math.abs(gz) < 26) continue;
      if (Math.abs(gx) < 3.8 || Math.abs(gz + 1.5) < 3.8 || Math.abs(gz - 75) < 5.0) continue;
      if (gx < -118 && gx > -176 && Math.abs(gz + 1.5) < 16) continue;
      if (gx > 116 && gx < 176 && Math.abs(gz + 1.5) < 12) continue;
      const gy = getTerrainBaseHeight(gx, gz);
      dummy.position.set(gx, gy - 0.04, gz);
      dummy.rotation.set((gRng() - 0.5) * 0.15, gRng() * Math.PI * 2, (gRng() - 0.5) * 0.15);
      const sc = 0.75 + gRng() * 0.9;
      dummy.scale.set(sc, sc * (0.7 + gRng() * 0.6), sc);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placed, dummy.matrix);
      gCol.setHSL(gz < -28 ? 0.24 : 0.12 + gRng() * 0.05, 0.34, gz < -28 ? 0.28 : 0.42 + gRng() * 0.12);
      grassInst.setColorAt(placed, gCol);
      placed++;
    }
    grassInst.count = placed;
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    fallbackGrassInst = grassInst;
    scene.add(grassInst);
  }

  function addTree(x, z, scale = 1, variant = 0) {
    const tree = new THREE.Group();
    const leafMain = variant % 2 === 0 ? foliageMatA : foliageMatB;
    const castTreeShadow = z > -46; // Skygger på de nærmeste trærne for høy FPS

    const rootFlare = new THREE.Mesh(rootFlareGeo, trunkMat);
    rootFlare.position.y = 0.22;
    tree.add(rootFlare);

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.3;
    trunk.rotation.z = ((variant % 3) - 1) * 0.032;
    trunk.castShadow = castTreeShadow;
    trunk.receiveShadow = true;
    tree.add(trunk);

    // To synlige sidegrener som bryter opp stammen
    const branchL = new THREE.Mesh(branchGeo, trunkMat);
    branchL.position.set(-0.28, 1.88, 0.06);
    branchL.rotation.z = 0.72;
    tree.add(branchL);

    const branchR = new THREE.Mesh(branchGeo, trunkMat);
    branchR.position.set(0.26, 2.18, -0.08);
    branchR.rotation.z = -0.68;
    tree.add(branchR);

    // Lagdelte, lett forskjøvne trekroner + organiske løvklynger på sidene
    const t1 = new THREE.Mesh(tier1Geo, foliageMatDark);
    t1.position.set(0.04, 2.58, -0.03);
    t1.rotation.y = variant * 0.7;
    t1.castShadow = castTreeShadow;
    tree.add(t1);

    const t2 = new THREE.Mesh(tier2Geo, leafMain);
    t2.position.set(-0.05, 3.58, 0.04);
    t2.rotation.y = variant * 1.3 + 0.4;
    t2.rotation.z = 0.04;
    t2.castShadow = castTreeShadow;
    tree.add(t2);

    const t3 = new THREE.Mesh(tier3Geo, leafMain);
    t3.position.set(0.02, 4.54, 0);
    t3.rotation.y = variant * 0.9;
    t3.rotation.x = -0.04;
    tree.add(t3);

    // Organiske sideklynger + rund eikekrone-variant + myk kontaktsygge ved roten
    const clumpA = new THREE.Mesh(boughClumpGeo, leafMain);
    clumpA.position.set(-0.68, 2.65, 0.28);
    clumpA.scale.set(1.05, 0.72, 0.95);
    tree.add(clumpA);

    const clumpB = new THREE.Mesh(boughClumpGeo, foliageMatDark);
    clumpB.position.set(0.64, 3.1, -0.24);
    clumpB.scale.set(0.95, 0.68, 0.9);
    tree.add(clumpB);

    if (variant % 3 === 2) {
      // Fyldig eikekrone som gir variasjon i Whispering Woods
      const oakCrown = new THREE.Mesh(boughClumpGeo, foliageMatB);
      oakCrown.position.set(0, 3.45, 0);
      oakCrown.scale.set(1.95, 1.38, 1.88);
      tree.add(oakCrown);
    }

    if (createContactShadow) {
      tree.add(createContactShadow(1.35, 1.35, 0.06));
    }

    tree.position.set(x, getTerrainBaseHeight(x, z) - 0.04, z);
    tree.rotation.y = (variant * 1.9) % (Math.PI * 2);
    tree.scale.setScalar(scale);
    forestGroup.add(tree);
    proceduralTreeGroups.push(tree);
  }

  const treeCoords = [
    [-6.5, -26, 1.05], [6.2, -27, 1.1], [-11.5, -29, 1.25], [10.8, -30, 0.95],
    [-4.8, -33, 1.15], [5.0, -34, 1.2], [-15.0, -35, 1.3], [14.5, -36, 1.1],
    [-8.5, -39, 1.35], [8.8, -40, 1.0], [-19.5, -41, 1.25], [19.0, -40, 1.3],
    [-5.4, -44, 1.1], [5.8, -45, 1.25], [-13.5, -46, 1.4], [13.0, -47, 1.15],
    [-23.0, -49, 1.2], [22.5, -48, 1.35], [-7.5, -52, 1.3], [7.2, -53, 1.05],
    [-16.5, -55, 1.25], [16.8, -56, 1.4], [-4.8, -58, 1.15], [5.2, -59, 1.2],
    [-11.5, -62, 1.35], [11.2, -63, 1.1], [-20.0, -64, 1.3], [19.2, -65, 1.25],
    [-6.5, -68, 1.4], [6.8, -69, 1.2], [-14.0, -71, 1.15], [13.5, -71, 1.3],
    // Nord for elven og trebroen (z: -86 til -142) – dype Whispering Woods med bjørnehi
    [-6.5, -87, 1.35], [6.8, -88, 1.25], [-15.5, -90, 1.45], [15.2, -91, 1.3],
    [-26.0, -92, 1.4], [25.5, -93, 1.35], [-9.2, -96, 1.5], [9.5, -97, 1.25],
    [-19.5, -101, 1.4], [19.0, -102, 1.45], [-5.8, -105, 1.3], [6.2, -106, 1.35],
    [-31.0, -108, 1.5], [30.5, -109, 1.4], [-13.5, -112, 1.45], [13.8, -113, 1.35],
    [-23.5, -117, 1.55], [23.0, -118, 1.45], [-7.2, -121, 1.35], [7.5, -122, 1.4],
    [-17.0, -126, 1.5], [17.5, -127, 1.45], [-29.0, -131, 1.55], [28.5, -132, 1.5],
    [-10.5, -136, 1.45], [10.8, -137, 1.4], [-21.0, -140, 1.5], [20.5, -141, 1.5]
  ];
  treeCoords.forEach(([x, z, s], idx) => addTree(x, z, s, idx));

  // Forrevne natursteiner med ru sandsteinstekstur, normalMap og roughnessMap (aldri glatte kuler/bobler)
  const rockMatA = new THREE.MeshStandardMaterial({
    color: 0x7c7164,
    map: sharedSandstoneTex,
    normalMap: sharedSandstoneNormalTex,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: sharedSandstoneRoughTex,
    roughness: 0.93,
    metalness: 0.0,
    envMapIntensity: 0.30
  });
  const rockMatB = new THREE.MeshStandardMaterial({
    color: 0x685f54,
    map: sharedSandstoneTex,
    normalMap: sharedSandstoneNormalTex,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughnessMap: sharedSandstoneRoughTex,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.28
  });

  const rockCoords = [
    [-4.6, -26, 0.9, 0.6, 1.1], [4.8, -28, 1.2, 0.75, 0.95],
    [-9.2, -31, 1.5, 0.9, 1.3], [8.4, -34, 1.1, 0.7, 1.2],
    [-13.5, -42, 1.7, 1.05, 1.4], [13.2, -48, 1.6, 0.95, 1.3],
    [-8.8, -56, 1.45, 0.8, 1.25], [9.5, -60, 1.3, 0.85, 1.1],
    [-12.0, -95, 1.8, 1.1, 1.5], [12.5, -104, 1.7, 1.0, 1.4],
    [-16.0, -124, 2.0, 1.25, 1.7], [15.5, -130, 1.9, 1.2, 1.6]
  ];
  rockCoords.forEach(([x, z, sx, sy, sz], idx) => {
    const rock = new THREE.Mesh(cragVariants[idx % cragVariants.length], idx % 2 === 0 ? rockMatA : rockMatB);
    rock.position.set(x, getTerrainBaseHeight(x, z) + sy * 0.48, z);
    rock.scale.set(sx * 0.82, sy * 0.75, sz * 0.82);
    rock.rotation.set(0, idx * 1.37, 0);
    rock.castShadow = z > -42;
    rock.receiveShadow = true;
    forestGroup.add(rock);

    const halfX = sx * 0.88;
    const halfZ = sz * 0.88;
    rockColliders.push({
      minX: x - halfX,
      maxX: x + halfX,
      minZ: z - halfZ,
      maxZ: z + halfZ
    });
  });

  // =========================================================================
  // 6b. ELVELEIE & TREBRO I WHISPERING WOODS (z ~ -78)
  // =========================================================================
  const structureWallColliders = [];

  function pushMeasuredWorldBoxCollider(meshOrGroup, maxY = 4.2, shrinkPad = 0.04, minY = -20) {
    meshOrGroup.updateMatrixWorld(true);
    rockMeasureBox.setFromObject(meshOrGroup);
    const col = {
      minX: rockMeasureBox.min.x + shrinkPad,
      maxX: rockMeasureBox.max.x - shrinkPad,
      minZ: rockMeasureBox.min.z + shrinkPad,
      maxZ: rockMeasureBox.max.z - shrinkPad,
      minY,
      maxY,
      disabled: false
    };
    structureWallColliders.push(col);
    return col;
  }

  // Mørk, våt elvebunnsflate under det 4 km lange fysiske vannspeilet gjennom Whispering Woods
  const creekWaterMat = new THREE.MeshStandardMaterial({
    color: 0x163236,
    roughness: 0.22,
    metalness: 0.06,
    normalMap: M.sharedWaterRippleNormalTex || sharedDesertSandNormalTex,
    normalScale: new THREE.Vector2(0.18, 0.18),
    envMapIntensity: 0.38
  });
  const creekGeo = new THREE.PlaneGeometry(116, 4.2, 72, 6);
  creekGeo.rotateX(-Math.PI / 2);
  {
    const cPos = creekGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const wx = cPos.getX(i);
      const localZ = cPos.getZ(i);
      const centerZ = -78.0 + Math.sin(wx * 0.065) * 3.6;
      const wz = centerZ + localZ;
      const centerBedY = getTerrainBaseHeight(wx, centerZ);
      cPos.setZ(i, wz);
      cPos.setY(i, centerBedY + 0.08);
    }
    creekGeo.computeVertexNormals();
  }
  const creekMesh = new THREE.Mesh(creekGeo, creekWaterMat);
  creekMesh.receiveShadow = true;
  scene.add(creekMesh);

  // Solid buet trebro ved (x = 0, z = -78) som flukter 100 % med elvebreddene + bærestolper ned i elva
  const bridgeGroup = new THREE.Group();
  for (let bz = -84.0; bz <= -72.0; bz += 0.48) {
    const deckY = getBridgeDeckY(bz);
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.10, 0.43),
      Math.round(bz * 2) % 2 === 0 ? lightWoodMat : weatheredPlankMatA
    );
    plank.position.set(0, deckY - 0.04, bz);
    plank.receiveShadow = true;
    plank.castShadow = true;
    bridgeGroup.add(plank);
  }
  [-1.95, 1.95].forEach((bx) => {
    // Langsgående bærebjelker under brodekket
    for (let bz = -83.5; bz <= -72.5; bz += 1.0) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.08), darkWoodMat);
      beam.position.set(bx * 0.88, getBridgeDeckY(bz) - 0.15, bz);
      bridgeGroup.add(beam);
    }
    for (let pz = -83.0; pz <= -73.0; pz += 2.5) {
      const deckY = getBridgeDeckY(pz);
      const bedY = getTerrainBaseHeight(bx, pz) - 0.25;
      const postTop = deckY + 1.05;
      const totalH = Math.max(1.2, postTop - bedY);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.17, totalH, 0.17), darkWoodMat);
      post.position.set(bx, bedY + totalH * 0.5, pz);
      post.castShadow = true;
      bridgeGroup.add(post);

      if (pz < -73.0) {
        const nextZ = pz + 2.5;
        const y1 = deckY + 0.96;
        const y2 = getBridgeDeckY(nextZ) + 0.96;
        const dy = y2 - y1;
        const segLen = Math.hypot(2.5, dy) + 0.06;
        const railSeg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, segLen), darkWoodMat);
        railSeg.position.set(bx, (y1 + y2) * 0.5, pz + 1.25);
        railSeg.rotation.x = -Math.atan2(dy, 2.5);
        bridgeGroup.add(railSeg);
      }
    }
    // Rekkverk-kollisjonsboks målt langs hver side av broen (fri bredde imellom = 3,58 m)
    structureWallColliders.push({
      minX: bx - 0.16,
      maxX: bx + 0.16,
      minZ: -84.0,
      maxZ: -72.0,
      maxY: 2.2
    });
  });
  scene.add(bridgeGroup);

  // =========================================================================
  // 6c. CRIMSON CANYON BANDITTLEIR, FORLATT GULLGRUVE & GULLKLUMPER (Øst, x: +35..+145)
  // =========================================================================
  const canyonGroup = new THREE.Group();
  scene.add(canyonGroup);

  // Bandittleir rundt (x = 82, z = 4.5) med leirbål, barrikader og tønner
  const outlawCampfire = createCampfire();
  outlawCampfire.position.set(82.0, getTerrainBaseHeight(82.0, 4.5), 4.5);
  canyonGroup.add(outlawCampfire);
  if (outlawCampfire.userData.virtualLight) worldVirtualLights.push(outlawCampfire.userData.virtualLight);

  [
    { x: 76.5, z: -5.8, ry: 0.25 },
    { x: 88.5, z: 7.2, ry: -0.35 },
    { x: 96.0, z: -6.5, ry: 0.15 }
  ].forEach((bar) => {
    const barricade = createWoodenFence(3.8, 4);
    barricade.position.set(bar.x, getTerrainBaseHeight(bar.x, bar.z), bar.z);
    barricade.rotation.y = bar.ry;
    canyonGroup.add(barricade);
    pushMeasuredWorldBoxCollider(barricade, 1.4, 0.02);
  });

  [
    [79.2, -5.2], [80.0, -4.5], [89.8, 6.2], [106.5, -4.8], [116.5, 4.4]
  ].forEach(([bx, bz]) => {
    const brl = createDetailedBarrel();
    const gy = getTerrainBaseHeight(bx, bz);
    brl.position.set(bx, gy + 0.41, bz);
    canyonGroup.add(brl);
    if (createContactShadow) {
      const sh = createContactShadow(0.45, 0.45, gy + 0.03);
      sh.position.x = bx;
      sh.position.z = bz;
      canyonGroup.add(sh);
    }
  });

  // Forsterket dyp gullgruve (Abandoned Gold Mine) ved x = 124..168, z = -1.5 (vendt mot -X vest)
  const mineOriginX = 124.0;
  const mineOriginZ = -1.5;
  const mineBaseY = getTerrainBaseHeight(mineOriginX, mineOriginZ); // 0.65
  const mineGroup = new THREE.Group();
  mineGroup.position.set(mineOriginX, mineBaseY, mineOriginZ);
  canyonGroup.add(mineGroup);

  // Røde klippeblokker rundt og langs hele den 44 m dype gruvegjenget (fri passasje z_local = -1.75..+1.75)
  const mineCliffLeft = new THREE.Mesh(new THREE.BoxGeometry(46.0, 7.2, 6.0), crimsonRockMat || mesaMat);
  mineCliffLeft.position.set(22.5, 3.5, -4.85);
  mineCliffLeft.castShadow = true;
  mineCliffLeft.receiveShadow = true;
  mineGroup.add(mineCliffLeft);

  const mineCliffRight = new THREE.Mesh(new THREE.BoxGeometry(46.0, 7.2, 6.0), crimsonRockMat || mesaMat);
  mineCliffRight.position.set(22.5, 3.5, 4.85);
  mineCliffRight.castShadow = true;
  mineCliffRight.receiveShadow = true;
  mineGroup.add(mineCliffRight);

  const mineCliffTop = new THREE.Mesh(new THREE.BoxGeometry(46.5, 3.6, 4.4), crimsonRockMat || mesaMat);
  mineCliffTop.position.set(22.5, 5.4, 0);
  mineCliffTop.castShadow = true;
  mineGroup.add(mineCliffTop);

  // Stort endekammer innerst (x_local = 33..45) for kamp mot Foreman Slade
  const mineChamberFloor = new THREE.Mesh(new THREE.BoxGeometry(45.0, 0.24, 4.2), darkGraveStoneMat || stonePlinthMat);
  mineChamberFloor.position.set(22.0, -0.08, 0);
  mineChamberFloor.receiveShadow = true;
  mineGroup.add(mineChamberFloor);

  const mineBackWall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.6, 5.6), darkGraveStoneMat || mesaCapMat);
  mineBackWall.position.set(44.8, 2.7, 0);
  mineGroup.add(mineBackWall);

  // Kraftige tømmerrammer og hengende gruvelykter hele veien inn til x = 166
  for (let tx = -0.2; tx <= 42.5; tx += 3.5) {
    [-1.68, 1.68].forEach((tz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.5, 0.32), logTimberMat);
      post.position.set(tx, 1.72, tz);
      post.castShadow = true;
      mineGroup.add(post);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 3.9), logTimberMat);
    beam.position.set(tx, 3.52, 0);
    beam.castShadow = true;
    mineGroup.add(beam);

    if (tx > 4.0 && Math.round(tx * 10) % 2 === 0) {
      const lGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: sharedSparkGlowTex || sharedParticleGlowTex,
          color: 0xffb347,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      lGlow.scale.set(1.65, 1.65, 1);
      lGlow.position.set(tx, 3.15, 0);
      mineGroup.add(lGlow);
    }
  }
  {
    const mA = new THREE.Object3D();
    mA.position.set(24.0, 2.9, 0);
    mineGroup.add(mA);
    worldVirtualLights.push({ intensity: 2.4, colorHex: 0xffa94a, distance: 34, decay: 1.6, anchor: mA });
    const mB = new THREE.Object3D();
    mB.position.set(39.0, 2.9, 0);
    mineGroup.add(mB);
    worldVirtualLights.push({ intensity: 2.8, colorHex: 0xff9b3a, distance: 28, decay: 1.6, anchor: mB });
  }

  // Gruveskinner (x_local = -20..+42) + stål-gruvevogn full av gullmalm!
  [-0.48, 0.48].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(62.0, 0.07, 0.07), wroughtIronMat);
    rail.position.set(11.0, 0.08, rz);
    mineGroup.add(rail);
  });
  for (let sx = -19.0; sx <= 41.5; sx += 1.05) {
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 1.38), darkWoodMat);
    sleeper.position.set(sx, 0.03, 0);
    mineGroup.add(sleeper);
  }

  // Gruvevogn (plassert på siden av sporet foran inngangen slik at midtgangen inn i gruven er åpen)
  const minecart = new THREE.Group();
  const cartTub = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.96), wroughtIronMat);
  cartTub.position.y = 0.62;
  cartTub.castShadow = true;
  minecart.add(cartTub);
  [-0.48, 0.48].forEach((wx) => {
    [-0.50, 0.50].forEach((wz) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), wroughtIronMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.24, wz);
      minecart.add(wh);
    });
  });
  const oreMat = new THREE.MeshStandardMaterial({
    color: 0xffd248,
    emissive: 0x523600,
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.6
  });
  for (let oi = 0; oi < 6; oi++) {
    const nugget = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), oreMat);
    nugget.position.set((oi % 3 - 1) * 0.34, 1.02 + (oi % 2) * 0.08, (oi < 3 ? -0.16 : 0.16));
    minecart.add(nugget);
  }
  minecart.position.set(-7.5, 0.04, 2.35);
  minecart.rotation.y = 0.22;
  mineGroup.add(minecart);

  const dInit = L ? L() : {
    signMineTitle: 'ABANDONED MINE', signMineSub: 'CRIMSON GOLD VEIN',
    signChapelTitle: 'BOOT HILL CHAPEL', signChapelSub: 'ALTAR OF MALAKOR',
    roadWoodsTitle: '↑ WHISPERING WOODS', roadWoodsSub: 'River Bridge • Deer • Grizzlies',
    roadCanyonTitle: '→ CRIMSON CANYON', roadCanyonSub: 'Outlaw Camp & Gold Mine',
    roadGraveyardTitle: '← BOOT HILL', roadGraveyardSub: 'Graveyard & Ruined Chapel',
    roadTownTitle: 'DUSTWOOD TOWN', roadTownSub: 'Saloon • Gunsmith • Safe House'
  };

  const mineSignMesh = createWesternSign(dInit.signMineTitle, dInit.signMineSub, 3.8, 0.96);
  mineSignMesh.position.set(-0.45, 4.25, 0);
  mineSignMesh.rotation.y = -Math.PI / 2;
  mineGroup.add(mineSignMesh);

  // Varm gruvelykt med halo
  const mineGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sharedSparkGlowTex || sharedParticleGlowTex,
      color: 0xffad42,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  mineGlow.scale.set(1.9, 1.9, 1);
  mineGlow.position.set(-0.35, 3.15, -1.55);
  mineGroup.add(mineGlow);

  // Mål gruvevegger nøyaktig med THREE.Box3 (fri inngang hele veien innover til Foreman Slade!)
  canyonGroup.updateMatrixWorld(true);
  pushMeasuredWorldBoxCollider(mineCliffLeft, 7.2, 0.05);
  pushMeasuredWorldBoxCollider(mineCliffRight, 7.2, 0.05);
  pushMeasuredWorldBoxCollider(mineBackWall, 5.6, 0.05);
  pushMeasuredWorldBoxCollider(minecart, 1.3, 0.04);

  // 2 Sprengbare Dynamitt-barrikader inne i gruvetunnelen (x = 136 og x = 150)
  const mineBarricades = [];
  const barricadeHitMeshes = [];
  const tntBarrelMat = new THREE.MeshStandardMaterial({
    color: 0xb9221d,
    emissive: 0x330400,
    roughness: 0.55,
    metalness: 0.15
  });
  [12.0, 26.0].forEach((localX, bIdx) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(localX, 0, 0);
    // Kryssede tømmerbjelker og kasser
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 3.1), logTimberMat);
    b1.position.set(0, 0.75, 0);
    b1.rotation.x = 0.24;
    bGroup.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 3.1), logTimberMat);
    b2.position.set(0, 1.35, 0);
    b2.rotation.x = -0.22;
    bGroup.add(b2);
    const crateL = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.96), darkWoodMat);
    crateL.position.set(0, 0.44, -0.78);
    bGroup.add(crateL);
    const tntKeg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.92, 12), tntBarrelMat);
    tntKeg.position.set(-0.22, 0.46, 0.18);
    bGroup.add(tntKeg);
    const crateR = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.96), darkWoodMat);
    crateR.position.set(0, 0.44, 0.88);
    bGroup.add(crateR);

    const tntGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sharedSparkGlowTex || sharedParticleGlowTex,
        color: 0xff5a22,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    tntGlow.scale.set(1.2, 1.2, 1);
    tntGlow.position.set(-0.22, 1.15, 0.18);
    bGroup.add(tntGlow);

    mineGroup.add(bGroup);
    bGroup.updateMatrixWorld(true);
    const colRef = pushMeasuredWorldBoxCollider(bGroup, 3.5, 0.04);
    const barEntry = {
      index: bIdx,
      group: bGroup,
      worldPos: new THREE.Vector3(mineOriginX + localX, mineBaseY + 0.6, mineOriginZ),
      hp: 4,
      destroyed: false,
      colliderRef: colRef,
      meshes: [b1, b2, crateL, tntKeg, crateR]
    };
    barEntry.meshes.forEach((bm) => {
      bm.userData.barricadeEntry = barEntry;
      barricadeHitMeshes.push(bm);
    });
    mineBarricades.push(barEntry);
  });

  // Gammelt Gruvekart (Old Mine Map) på ambolt innerst i gruven (x = 163.5, z = -1.5)
  const mineMapGroup = new THREE.Group();
  mineMapGroup.position.set(39.5, 0, 0);
  const mapPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.95), darkWoodMat);
  mapPedestal.position.y = 0.41;
  mineMapGroup.add(mapPedestal);
  const scrollMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.12, 0.72),
    new THREE.MeshStandardMaterial({ color: 0xf4dfb4, emissive: 0x3b2a10, roughness: 0.55 })
  );
  scrollMesh.position.y = 0.90;
  scrollMesh.rotation.y = 0.25;
  mineMapGroup.add(scrollMesh);
  const mapHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sharedSparkGlowTex || sharedParticleGlowTex,
      color: 0xffe066,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  mapHalo.scale.set(1.65, 1.65, 1);
  mapHalo.position.y = 1.15;
  mineMapGroup.add(mapHalo);
  mineGroup.add(mineMapGroup);
  const mineMapPickup = {
    group: mineMapGroup,
    hitMesh: scrollMesh,
    worldPos: new THREE.Vector3(mineOriginX + 39.5, mineBaseY + 0.9, mineOriginZ),
    collected: false
  };
  scrollMesh.userData.mineMapPickup = mineMapPickup;
  mapPedestal.userData.mineMapPickup = mineMapPickup;

  // 12 Glitrende gullklumper / skattekister i gruven og i de 4 nye hjørnebiomene som gir Gull (Gold)
  const goldPickups = [];
  const goldHitMeshes = [];
  [
    { x: 129.2, z: -1.5, amount: 20, isChest: true },
    { x: 126.4, z: -0.6, amount: 15, isChest: false },
    { x: 122.2, z: -2.4, amount: 12, isChest: false },
    { x: 114.5, z: 2.2, amount: 15, isChest: true },
    { x: 91.5, z: -2.8, amount: 12, isChest: false },
    { x: 83.8, z: 6.4, amount: 15, isChest: true },
    { x: -142.0, z: -133.5, amount: 25, isChest: true },
    { x: 145.5, z: -136.5, amount: 28, isChest: true },
    { x: 134.0, z: -127.0, amount: 22, isChest: false },
    { x: 144.8, z: 136.2, amount: 26, isChest: true },
    { x: -145.0, z: 131.5, amount: 24, isChest: true },
    { x: -58.0, z: -118.0, amount: 18, isChest: false }
  ].forEach((gpSpec) => {
    const gHolder = new THREE.Group();
    const gy = getTerrainBaseHeight(gpSpec.x, gpSpec.z);
    gHolder.position.set(gpSpec.x, gy, gpSpec.z);

    let hitMesh;
    if (gpSpec.isChest) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.52), darkWoodMat);
      box.position.y = 0.24;
      box.castShadow = true;
      gHolder.add(box);
      const lidGold = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.42), oreMat);
      lidGold.position.y = 0.50;
      gHolder.add(lidGold);
      hitMesh = box;
    } else {
      const rockGold = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), oreMat);
      rockGold.position.y = 0.28;
      rockGold.castShadow = true;
      gHolder.add(rockGold);
      hitMesh = rockGold;
    }

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sharedSparkGlowTex || sharedParticleGlowTex,
        color: 0xffe066,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.scale.set(1.15, 1.15, 1);
    halo.position.y = 0.55;
    gHolder.add(halo);

    scene.add(gHolder);
    const entry = {
      group: gHolder,
      hitMesh,
      amount: gpSpec.amount,
      collected: false,
      respawnTimer: 0
    };
    hitMesh.userData.goldEntry = entry;
    goldPickups.push(entry);
    goldHitMeshes.push(hitMesh);
  });

  // =========================================================================
  // 6d. BOOT HILL KIRKEGÅRD & ØDELAGT STEINKAPELL (Vest, x: -35 til -145)
  // =========================================================================
  const graveyardGroup = new THREE.Group();
  scene.add(graveyardGroup);

  // Smijernsgjerde ved inngangen til Boot Hill (x = -62, åpen port z = -3.7..-0.3 -> 4,4 m bred ved z = -1.5)
  [
    { zMin: -22.0, zMax: -4.0 },
    { zMin: 1.0, zMax: 19.0 }
  ].forEach((seg) => {
    const len = seg.zMax - seg.zMin;
    const midZ = (seg.zMin + seg.zMax) * 0.5;
    const baseY = getTerrainBaseHeight(-62.0, midZ);
    const fGroup = new THREE.Group();
    fGroup.position.set(-62.0, baseY, midZ);

    const railLow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), wroughtIronMat);
    railLow.position.y = 0.35;
    fGroup.add(railLow);
    const railHigh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), wroughtIronMat);
    railHigh.position.y = 1.45;
    fGroup.add(railHigh);

    for (let pz = -len * 0.5; pz <= len * 0.5 + 0.01; pz += 0.65) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.68, 6), wroughtIronMat);
      bar.position.set(0, 0.84, pz);
      fGroup.add(bar);
    }
    graveyardGroup.add(fGroup);
    structureWallColliders.push({
      minX: -62.25,
      maxX: -61.75,
      minZ: seg.zMin,
      maxZ: seg.zMax,
      maxY: 2.0
    });
  });

  // Steinstolper og smijernsbue over kirkegårdsporten (x = -62, z = -4.0..+1.0, fri bredde 4,4 m)
  [-4.1, 1.1].forEach((gz) => {
    const py = getTerrainBaseHeight(-62.0, gz);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.8, 0.75), darkGraveStoneMat || stonePlinthMat);
    pillar.position.set(-62.0, py + 1.4, gz);
    pillar.castShadow = true;
    graveyardGroup.add(pillar);
  });
  const gateArch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 6, 16, Math.PI), wroughtIronMat);
  gateArch.rotation.y = Math.PI / 2;
  gateArch.position.set(-62.0, getTerrainBaseHeight(-62.0, -1.5) + 2.65, -1.5);
  graveyardGroup.add(gateArch);

  // Skjeve gravsteiner, steinkors og kontaktskygger på Boot Hill
  const headstoneGeo = new THREE.BoxGeometry(0.68, 1.08, 0.16);
  const headstoneTopGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12);
  headstoneTopGeo.rotateX(Math.PI / 2);
  const deadTreeMat = new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.95 });

  const graveRng = createSeededRng(1889);
  for (let gi = 0; gi < 22; gi++) {
    const gx = -68 - (gi % 6) * 7.2 + (graveRng() - 0.5) * 2.2;
    const gzSide = gi % 2 === 0 ? -1 : 1;
    const gz = -1.5 + gzSide * (4.8 + Math.floor(gi / 6) * 4.8 + graveRng() * 1.8);
    const gy = getTerrainBaseHeight(gx, gz);

    const grave = new THREE.Group();
    grave.position.set(gx, gy, gz);
    grave.rotation.set((graveRng() - 0.5) * 0.18, (graveRng() - 0.5) * 0.35, (graveRng() - 0.5) * 0.22);

    if (gi % 3 === 0) {
      // Keltisk/western steinkors
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.38, 0.18), darkGraveStoneMat || stonePlinthMat);
      vBar.position.y = 0.66;
      vBar.castShadow = true;
      grave.add(vBar);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.18), darkGraveStoneMat || stonePlinthMat);
      hBar.position.y = 0.96;
      hBar.castShadow = true;
      grave.add(hBar);
    } else {
      const slab = new THREE.Mesh(headstoneGeo, darkGraveStoneMat || stonePlinthMat);
      slab.position.y = 0.50;
      slab.castShadow = true;
      grave.add(slab);
      const cap = new THREE.Mesh(headstoneTopGeo, darkGraveStoneMat || stonePlinthMat);
      cap.position.y = 1.04;
      cap.rotation.z = Math.PI / 2;
      grave.add(cap);
    }

    if (createContactShadow) {
      grave.add(createContactShadow(0.58, 0.42, 0.03));
    }
    graveyardGroup.add(grave);
  }

  // Visne/døde trær på Boot Hill (erstattes av ekte knudrete trær fra trees.glb når lastet)
  const bootHillDeadTreeCoords = [
    [-70, -14], [-74, 12], [-86, -16], [-89, 14], [-102, -13], [-104, 11], [-128, -12], [-129, 10]
  ];
  const proceduralDeadTreeGroups = [];
  bootHillDeadTreeCoords.forEach(([dx, dz], idx) => {
    const dtGroup = new THREE.Group();
    const dy = getTerrainBaseHeight(dx, dz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.32, 3.4, 7), deadTreeMat);
    trunk.position.y = 1.65;
    trunk.rotation.z = ((idx % 2) * 2 - 1) * 0.09;
    trunk.castShadow = true;
    dtGroup.add(trunk);
    [-1, 1].forEach((s) => {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.10, 1.65, 6), deadTreeMat);
      limb.position.set(s * 0.48, 2.55 + s * 0.18, 0.08);
      limb.rotation.z = -s * 0.78;
      dtGroup.add(limb);
    });
    if (createContactShadow) dtGroup.add(createContactShadow(0.95, 0.95, 0.04));
    dtGroup.position.set(dx, dy, dz);
    dtGroup.rotation.y = idx * 1.3;
    graveyardGroup.add(dtGroup);
    proceduralDeadTreeGroups.push(dtGroup);
  });

  // Lav spøkelseståke som hviler over Boot Hill Kirkegård (0 ekstra draw-dybdekonflikt)
  if (sharedSmokePuffTex) {
    const mistMat = new THREE.MeshBasicMaterial({
      map: sharedSmokePuffTex,
      color: 0x9bb0c9,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    [
      [-76, -6], [-84, 6], [-96, -4], [-108, 4], [-116, -5]
    ].forEach(([mx, mz], idx) => {
      const mist = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mistMat);
      mist.rotation.x = -Math.PI / 2;
      mist.position.set(mx, getTerrainBaseHeight(mx, mz) + 0.32 + (idx % 2) * 0.14, mz);
      graveyardGroup.add(mist);
    });
  }

  // Halvt sammenrast steinkapell ved (x = -120, z = -1.5), vendt mot +X øst med 2,80 m fri døråpning!
  const chapelX = -120.0;
  const chapelZ = -1.5;
  const chapelBaseY = getTerrainBaseHeight(chapelX, chapelZ); // 0.55
  const chapelGroup = new THREE.Group();
  chapelGroup.position.set(chapelX, chapelBaseY, chapelZ);
  graveyardGroup.add(chapelGroup);

  const chapelStoneMat = darkGraveStoneMat || stonePlinthMat;
  // Kapellgulv slutter ved x_local = -2.0 (x = -122) slik at steintrappen ned til Katakombene er åpen!
  const chapelFloorFront = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 8.6), chapelStoneMat);
  chapelFloorFront.position.set(1.4, 0.11, 0);
  chapelFloorFront.receiveShadow = true;
  chapelGroup.add(chapelFloorFront);
  const chapelFloorSideN = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 2.8), chapelStoneMat);
  chapelFloorSideN.position.set(-3.4, 0.11, -2.9);
  chapelGroup.add(chapelFloorSideN);
  const chapelFloorSideS = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 2.8), chapelStoneMat);
  chapelFloorSideS.position.set(-3.4, 0.11, 2.9);
  chapelGroup.add(chapelFloorSideS);

  // Nordvegg (-Z), Sørvegg (+Z), Vestvegg (-X med 2,70 m åpen trappeportal!) og Østvegg (+X med 2,80 m åpen dør)
  const chNorthWall = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.9, 0.52), chapelStoneMat);
  chNorthWall.position.set(0, 2.05, -4.04);
  chNorthWall.castShadow = true;
  chapelGroup.add(chNorthWall);

  const chSouthWall = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.2, 0.52), chapelStoneMat);
  chSouthWall.position.set(0, 1.70, 4.04);
  chSouthWall.castShadow = true;
  chapelGroup.add(chSouthWall);

  const chBackNorth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 5.2, 2.95), chapelStoneMat);
  chBackNorth.position.set(-4.52, 2.70, -2.83);
  chBackNorth.castShadow = true;
  chapelGroup.add(chBackNorth);

  const chBackSouth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 5.2, 2.95), chapelStoneMat);
  chBackSouth.position.set(-4.52, 2.70, 2.83);
  chBackSouth.castShadow = true;
  chapelGroup.add(chBackSouth);

  const chBackHeader = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.65, 3.1), chapelStoneMat);
  chBackHeader.position.set(-4.52, 4.35, 0);
  chapelGroup.add(chBackHeader);

  const chFrontNorth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 4.2, 2.90), chapelStoneMat);
  chFrontNorth.position.set(4.52, 2.20, -2.85);
  chFrontNorth.castShadow = true;
  chapelGroup.add(chFrontNorth);

  const chFrontSouth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 4.2, 2.90), chapelStoneMat);
  chFrontSouth.position.set(4.52, 2.20, 2.85);
  chFrontSouth.castShadow = true;
  chapelGroup.add(chFrontSouth);

  const chFrontHeader = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.45, 3.2), chapelStoneMat);
  chFrontHeader.position.set(4.52, 3.72, 0);
  chapelGroup.add(chFrontHeader);

  // Halvt sammenraste taksperrer over kapellet
  for (let rx = -3.4; rx <= 3.5; rx += 2.2) {
    [-1, 1].forEach((side) => {
      if (rx > 0.5 && side > 0) return; // sammenrast hull mot nattehimmelen!
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 4.8), darkWoodMat);
      rafter.position.set(rx, 4.45, side * 2.1);
      rafter.rotation.x = side * 0.42;
      chapelGroup.add(rafter);
    });
  }

  const chapelSignMesh = createWesternSign(dInit.signChapelTitle, dInit.signChapelSub, 3.7, 0.94);
  chapelSignMesh.position.set(4.86, 4.65, 0);
  chapelSignMesh.rotation.y = Math.PI / 2;
  chapelGroup.add(chapelSignMesh);

  // Glødende Blodalter ved nordveggen inne i kapellet (klikk/skyt for Blodmåne & Lord Malakor!)
  const chapelAltarHitMeshes = [];
  const altarPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.08, 1.50), chapelStoneMat);
  altarPedestal.position.set(-1.6, 0.65, -2.65);
  altarPedestal.castShadow = true;
  chapelGroup.add(altarPedestal);
  chapelAltarHitMeshes.push(altarPedestal);

  const bloodOrbMat = new THREE.MeshStandardMaterial({
    color: 0xff1e38,
    emissive: 0xff122c,
    emissiveIntensity: 2.2,
    roughness: 0.18,
    metalness: 0.35
  });
  const bloodChaliceOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), bloodOrbMat);
  bloodChaliceOrb.position.set(-1.6, 1.52, -2.65);
  chapelGroup.add(bloodChaliceOrb);
  chapelAltarHitMeshes.push(bloodChaliceOrb);

  const altarHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sharedSparkGlowTex || sharedParticleGlowTex,
      color: 0xff1e3c,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  altarHalo.scale.set(1.8, 1.8, 1);
  altarHalo.position.set(-1.6, 1.52, -2.65);
  chapelGroup.add(altarHalo);

  graveyardGroup.updateMatrixWorld(true);
  pushMeasuredWorldBoxCollider(chNorthWall, 4.5, 0.02, -0.4);
  pushMeasuredWorldBoxCollider(chSouthWall, 4.2, 0.02, -0.4);
  pushMeasuredWorldBoxCollider(chBackNorth, 5.4, 0.02, -0.4);
  pushMeasuredWorldBoxCollider(chBackSouth, 5.4, 0.02, -0.4);
  pushMeasuredWorldBoxCollider(chFrontNorth, 4.4, 0.02, -0.4);
  pushMeasuredWorldBoxCollider(chFrontSouth, 4.4, 0.02, -0.4);
  pushMeasuredWorldBoxCollider(altarPedestal, 1.4, 0.02, -0.4);

  // =========================================================================
  // 6d-2. DEN SUNKNE KATAKOMBE UNDER BOOT HILL KAPELL (x = -122..-172, y = -6.5)
  // =========================================================================
  const catacombGroup = new THREE.Group();
  scene.add(catacombGroup);

  // 14 brede steintrappetrinn ned vestover fra (-122, 0.55) til (-134, -6.5)
  const stairSteps = 14;
  for (let si = 0; si < stairSteps; si++) {
    const t0 = si / stairSteps;
    const t1 = (si + 1) / stairSteps;
    const sx = THREE.MathUtils.lerp(-122.0, -134.0, (t0 + t1) * 0.5);
    const sy = THREE.MathUtils.lerp(0.55, -6.5, (t0 + t1) * 0.5);
    const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(12.2 / stairSteps + 0.08, 0.52, 2.74), chapelStoneMat);
    stepMesh.position.set(sx, sy - 0.25, chapelZ);
    stepMesh.receiveShadow = true;
    catacombGroup.add(stepMesh);
  }

  // Trappesjakt-sidevegger (hindrer å falle ut til siden, gjelder fra y = -7.5 opp til +3.5)
  const stairWallN = new THREE.Mesh(new THREE.BoxGeometry(12.6, 10.5, 0.55), chapelStoneMat);
  stairWallN.position.set(-128.0, -2.2, chapelZ - 1.65);
  catacombGroup.add(stairWallN);
  const stairWallS = new THREE.Mesh(new THREE.BoxGeometry(12.6, 10.5, 0.55), chapelStoneMat);
  stairWallS.position.set(-128.0, -2.2, chapelZ + 1.65);
  catacombGroup.add(stairWallS);
  const stairCeiling = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.45, 3.3), chapelStoneMat);
  stairCeiling.position.set(-130.5, -0.45, chapelZ);
  catacombGroup.add(stairCeiling);

  // Hovedhall i Den sunkne katakombe (x = -134..-172, z = -13.5..+10.5, gulv y = -6.5, tak y = -1.2)
  const catFloor = new THREE.Mesh(new THREE.BoxGeometry(38.8, 0.4, 24.4), chapelStoneMat);
  catFloor.position.set(-153.0, -6.7, chapelZ);
  catFloor.receiveShadow = true;
  catacombGroup.add(catFloor);

  const catCeiling = new THREE.Mesh(new THREE.BoxGeometry(38.8, 0.5, 24.4), chapelStoneMat);
  catCeiling.position.set(-153.0, -1.0, chapelZ);
  catacombGroup.add(catCeiling);

  const catWallN = new THREE.Mesh(new THREE.BoxGeometry(38.8, 5.6, 0.8), chapelStoneMat);
  catWallN.position.set(-153.0, -3.8, chapelZ - 12.1);
  catacombGroup.add(catWallN);
  const catWallS = new THREE.Mesh(new THREE.BoxGeometry(38.8, 5.6, 0.8), chapelStoneMat);
  catWallS.position.set(-153.0, -3.8, chapelZ + 12.1);
  catacombGroup.add(catWallS);
  const catWallW = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.6, 24.4), chapelStoneMat);
  catWallW.position.set(-172.0, -3.8, chapelZ);
  catacombGroup.add(catWallW);
  const catWallEN = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.6, 10.6), chapelStoneMat);
  catWallEN.position.set(-134.0, -3.8, chapelZ - 6.85);
  catacombGroup.add(catWallEN);
  const catWallES = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.6, 10.6), chapelStoneMat);
  catWallES.position.set(-134.0, -3.8, chapelZ + 6.85);
  catacombGroup.add(catWallES);

  // 4 Utskårne katakombe-steinsøyler + fakler
  const catacombTorchSpots = [
    [-143.5, chapelZ - 4.8], [-143.5, chapelZ + 4.8],
    [-158.0, chapelZ - 4.8], [-158.0, chapelZ + 4.8]
  ];
  catacombTorchSpots.forEach(([px, pz]) => {
    const colMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.4, 1.15), chapelStoneMat);
    colMesh.position.set(px, -3.8, pz);
    colMesh.castShadow = true;
    colMesh.receiveShadow = true;
    catacombGroup.add(colMesh);
    pushMeasuredWorldBoxCollider(colMesh, -0.5, 0.02, -7.5);

    const torchHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sharedSparkGlowTex || sharedParticleGlowTex,
        color: 0xffaa44,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    torchHalo.scale.set(1.4, 1.4, 1);
    torchHalo.position.set(px + (px > -150 ? 0.75 : -0.75), -4.1, pz);
    catacombGroup.add(torchHalo);
  });

  // 2 Virtuelle lysankere under bakken (styrt av spillets 2-lys nærhets-pool så overflaten aldri betaler shader-kostnad for underjordiske lys!)
  {
    const cA = new THREE.Object3D();
    cA.position.set(-144.0, -3.3, chapelZ);
    catacombGroup.add(cA);
    worldVirtualLights.push({ intensity: 2.8, colorHex: 0xffa444, distance: 28, decay: 1.5, anchor: cA });
    const cB = new THREE.Object3D();
    cB.position.set(-165.0, -3.2, chapelZ);
    catacombGroup.add(cB);
    worldVirtualLights.push({ intensity: 3.2, colorHex: 0x74c6ff, distance: 26, decay: 1.5, anchor: cB });
  }

  // Hellfire Repeater-piedestal innerst i katakombene (-166.5, -6.5, chapelZ)
  const hellfirePedestalGroup = new THREE.Group();
  hellfirePedestalGroup.position.set(-166.5, -6.5, chapelZ);
  const hfStoneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 1.05, 8), chapelStoneMat);
  hfStoneBase.position.y = 0.52;
  hellfirePedestalGroup.add(hfStoneBase);
  const hfOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 1),
    new THREE.MeshStandardMaterial({
      color: 0x62d2ff,
      emissive: 0x2a8cff,
      emissiveIntensity: 2.0,
      metalness: 0.5,
      roughness: 0.15
    })
  );
  hfOrb.position.y = 1.42;
  hellfirePedestalGroup.add(hfOrb);
  const hfHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sharedSparkGlowTex || sharedParticleGlowTex,
      color: 0x70d4ff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  hfHalo.scale.set(2.2, 2.2, 1);
  hfHalo.position.y = 1.48;
  hellfirePedestalGroup.add(hfHalo);
  catacombGroup.add(hellfirePedestalGroup);

  const hellfirePickup = {
    group: hellfirePedestalGroup,
    orb: hfOrb,
    halo: hfHalo,
    hitMesh: hfOrb,
    basePedestal: hfStoneBase,
    worldPos: new THREE.Vector3(-166.5, -5.1, chapelZ),
    collected: false
  };
  hfOrb.userData.hellfirePickup = hellfirePickup;
  hfStoneBase.userData.hellfirePickup = hellfirePickup;

  catacombGroup.updateMatrixWorld(true);
  pushMeasuredWorldBoxCollider(stairWallN, 3.2, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(stairWallS, 3.2, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(catWallN, -0.5, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(catWallS, -0.5, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(catWallW, -0.5, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(catWallEN, -0.5, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(catWallES, -0.5, 0.02, -7.5);
  pushMeasuredWorldBoxCollider(hfStoneBase, -0.5, 0.02, -7.5);

  // =========================================================================
  // 6d-3. SØRLIG JERNBANE, SPRENGT KLØFTBRO & PANSRET DAMPTOG (z = +75)
  // =========================================================================
  const railwayGroup = new THREE.Group();
  const railZ = 75.0;
  const railGroundY = 0.25;
  scene.add(railwayGroup);

  // Parallele jernbaneskinner & sviller fra x = -135 til brokanten ved x = +50
  [-0.92, 0.92].forEach((rzOff) => {
    const track = new THREE.Mesh(new THREE.BoxGeometry(185.0, 0.11, 0.09), wroughtIronMat);
    track.position.set(-42.5, railGroundY + 0.09, railZ + rzOff);
    railwayGroup.add(track);
  });
  for (let tx = -134.0; tx <= 49.0; tx += 1.15) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 2.65), darkWoodMat);
    tie.position.set(tx, railGroundY + 0.02, railZ);
    railwayGroup.add(tie);
  }
  // Sprengt jernbanebro ved østre kløft (x = +50..+88) med ødelagte bropilarer og skjeve bjelker
  [51.5, 86.5].forEach((bx) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.2, 4.2), stonePlinthMat);
    pier.position.set(bx, railGroundY - 2.3, railZ);
    railwayGroup.add(pier);
  });
  [-0.92, 0.92].forEach((rzOff) => {
    const bentRailW = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.11, 0.10), wroughtIronMat);
    bentRailW.position.set(53.4, railGroundY - 0.65, railZ + rzOff);
    bentRailW.rotation.z = -0.24;
    railwayGroup.add(bentRailW);
    const bentRailE = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.11, 0.10), wroughtIronMat);
    bentRailE.position.set(83.2, railGroundY - 0.72, railZ + rzOff);
    bentRailE.rotation.z = 0.26;
    railwayGroup.add(bentRailE);
  });
  // Usynlig sperreboks langs kanten av den sprengte broen
  structureWallColliders.push({ minX: 49.2, maxX: 88.5, minZ: railZ - 2.4, maxZ: railZ + 2.4, minY: -8, maxY: 6 });

  // Pansret Damptog-gruppe sentrert ved (0, railGroundY + 0.10, +75)
  const trainAnchor = new THREE.Group();
  trainAnchor.position.set(0, railGroundY + 0.10, railZ);
  railwayGroup.add(trainAnchor);

  const trainFallbackGroup = new THREE.Group();
  {
    const fbBoiler = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 9.5, 14), wroughtIronMat);
    fbBoiler.rotation.z = Math.PI / 2;
    fbBoiler.position.set(-16.0, 2.0, 0);
    trainFallbackGroup.add(fbBoiler);
    const fbCab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.8, 2.6), darkWoodMat);
    fbCab.position.set(-10.0, 2.1, 0);
    trainFallbackGroup.add(fbCab);
    const fbBox = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.5, 2.5), wroughtIronMat);
    fbBox.position.set(4.1, 2.1, 0);
    trainFallbackGroup.add(fbBox);
    const fbFlat = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.9, 2.5), darkWoodMat);
    fbFlat.position.set(15.85, 0.95, 0);
    trainFallbackGroup.add(fbFlat);
  }
  trainAnchor.add(trainFallbackGroup);

  function mountTrainAsset(trainGLTF) {
    if (!trainGLTF || !trainGLTF.scene) return false;
    trainAnchor.remove(trainFallbackGroup);
    const normalizedTrain = instantiateBuildingGLB(trainGLTF.scene, M, {
      targetHeight: 4.15,
      centerXZ: false
    });
    trainAnchor.add(normalizedTrain);
    return true;
  }

  // Skrå trerampe opp til Gatling-flakvognen fra byen (nordside av x = +13..+16)
  const trainRamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.20, 3.8), weatheredPlankMatA);
  trainRamp.position.set(13.6, railGroundY + 0.62, railZ - 2.95);
  trainRamp.rotation.x = 0.30;
  trainRamp.receiveShadow = true;
  railwayGroup.add(trainRamp);

  // Kollisjonsbokser rundt toget (lokomotiv, kulletender, pansret vogn og flakvogn — åpning ved rampen)
  structureWallColliders.push({ minX: -22.2, maxX: -8.2, minZ: railZ - 1.38, maxZ: railZ + 1.38, minY: 0, maxY: 5.0 });
  structureWallColliders.push({ minX: -8.1, maxX: -2.6, minZ: railZ - 1.32, maxZ: railZ + 1.32, minY: 0, maxY: 4.0 });
  structureWallColliders.push({ minX: -2.0, maxX: 10.4, minZ: railZ - 1.35, maxZ: railZ + 1.35, minY: 0, maxY: 4.5 });
  structureWallColliders.push({ minX: 11.1, maxX: 20.8, minZ: railZ + 0.95, maxZ: railZ + 1.45, minY: 0, maxY: 4.0 });

  // Interaktivt Gatling-mål på bakvognen (x = +16.4, z = +75)
  const trainGatlingHitMeshes = [];
  const trainGatlingBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.35, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
  );
  trainGatlingBeacon.position.set(16.4, railGroundY + 1.95, railZ);
  railwayGroup.add(trainGatlingBeacon);
  trainGatlingHitMeshes.push(trainGatlingBeacon);

  const gatlingHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sharedSparkGlowTex || sharedParticleGlowTex,
      color: 0xffd24c,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  gatlingHalo.scale.set(2.2, 2.2, 1);
  gatlingHalo.position.set(16.4, railGroundY + 2.65, railZ);
  railwayGroup.add(gatlingHalo);

  // =========================================================================
  // 6d-4. VOLUMETRISKE LYSSTRÅLER (GOD RAYS) GJENNOM SKOG, KAPELL & BY
  // =========================================================================
  const godRayMeshes = [];
  if (sharedGodRayTex) {
    const rayGeo = new THREE.PlaneGeometry(4.2, 16.5);
    const raySpecs = [
      { x: -12.0, z: -48.0, rotY: 0.35, tiltZ: 0.28, sx: 1.0, sy: 1.0 },
      { x: 11.0, z: -66.0, rotY: 0.85, tiltZ: 0.25, sx: 1.2, sy: 1.05 },
      { x: -8.5, z: -98.0, rotY: 0.15, tiltZ: 0.30, sx: 1.15, sy: 1.1 },
      { x: 118.0, z: -1.5, rotY: 0.2, tiltZ: 0.28, sx: 1.1, sy: 1.0 },
      { x: -119.5, z: -1.5, rotY: 0.55, tiltZ: 0.24, sx: 0.95, sy: 0.95 },
      { x: 12.0, z: 75.0, rotY: 0.40, tiltZ: 0.28, sx: 1.15, sy: 1.0 }
    ];
    raySpecs.forEach((rs) => {
      const mat = new THREE.MeshBasicMaterial({
        map: sharedGodRayTex,
        color: 0xffe4b2,
        transparent: true,
        opacity: 0.055,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const rGroup = new THREE.Group();
      const gy = getTerrainBaseHeight(rs.x, rs.z);
      rGroup.position.set(rs.x, gy + 7.2, rs.z);
      rGroup.rotation.set(0.14, rs.rotY, rs.tiltZ);
      rGroup.scale.set(rs.sx, rs.sy, rs.sx);
      const p1 = new THREE.Mesh(rayGeo, mat);
      const p2 = new THREE.Mesh(rayGeo, mat);
      p2.rotation.y = Math.PI * 0.5;
      rGroup.add(p1, p2);
      scene.add(rGroup);
      godRayMeshes.push({ group: rGroup, mat, baseOpacity: 0.055 });
    });
  }

  function updateGodRays(nightBlend, bloodMoonBlend = 0) {
    for (let i = 0; i < godRayMeshes.length; i++) {
      const gr = godRayMeshes[i];
      if (bloodMoonBlend > 0.05) {
        gr.mat.color.setHex(0xff5258);
        gr.mat.opacity = 0.08 + bloodMoonBlend * 0.11;
      } else if (nightBlend > 0.5) {
        gr.mat.color.setHex(0x88b0e8);
        gr.mat.opacity = gr.baseOpacity * 0.45;
      } else {
        gr.mat.color.setHex(0xffe6b8);
        gr.mat.opacity = gr.baseOpacity * (1.0 - nightBlend * 0.45);
      }
    }
  }

  // =========================================================================
  // 6e. FEM REGIONALE VEISKILT (CanvasTexture på EN/NO) LANGS GRUSVEIENE
  // =========================================================================
  const roadSignEntries = [];
  function spawnRoadSignpost(x, z, rotY, titleKey, subKey) {
    const postGroup = new THREE.Group();
    const gy = getTerrainBaseHeight(x, z);
    postGroup.position.set(x, gy, z);
    postGroup.rotation.y = rotY;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 2.65, 8), darkWoodMat);
    pole.position.y = 1.32;
    pole.castShadow = true;
    postGroup.add(pole);

    const signA = createWesternSign(dInit[titleKey] || '', dInit[subKey] || '', 2.55, 0.66);
    signA.position.set(0, 2.32, 0.11);
    postGroup.add(signA);

    const signB = createWesternSign(dInit[titleKey] || '', dInit[subKey] || '', 2.55, 0.66);
    signB.position.set(0, 2.32, -0.11);
    signB.rotation.y = Math.PI;
    postGroup.add(signB);

    if (createContactShadow) postGroup.add(createContactShadow(0.42, 0.42, 0.03));
    scene.add(postGroup);
    roadSignEntries.push({ signA, signB, titleKey, subKey });
  }

  spawnRoadSignpost(3.2, -21.5, 0.0, 'roadWoodsTitle', 'roadWoodsSub');
  spawnRoadSignpost(21.5, -4.6, -Math.PI / 2, 'roadCanyonTitle', 'roadCanyonSub');
  spawnRoadSignpost(-21.5, -4.6, Math.PI / 2, 'roadGraveyardTitle', 'roadGraveyardSub');
  spawnRoadSignpost(-3.4, 21.5, Math.PI, 'roadRailwayTitle', 'roadRailwaySub');
  spawnRoadSignpost(3.4, 15.2, 0.0, 'roadTownTitle', 'roadTownSub');
  spawnRoadSignpost(-16.5, -21.5, 0.55, 'roadSilverpineTitle', 'roadSilverpineSub');
  spawnRoadSignpost(16.5, -21.5, -0.55, 'roadFortTitle', 'roadFortSub');
  spawnRoadSignpost(16.5, 21.5, -2.55, 'roadBrimstoneTitle', 'roadBrimstoneSub');
  spawnRoadSignpost(-16.5, 21.5, 2.55, 'roadStoneCircleTitle', 'roadStoneCircleSub');
  spawnRoadSignpost(-5.2, 82.0, Math.PI, 'roadOasisTitle', 'roadOasisSub');
  spawnRoadSignpost(4.6, -138.0, 0.0, 'roadMillTitle', 'roadMillSub');
  spawnRoadSignpost(116.0, 22.0, -Math.PI * 0.62, 'roadCalderaTitle', 'roadCalderaSub');
  spawnRoadSignpost(-116.0, -22.0, Math.PI * 0.62, 'roadObservatoryTitle', 'roadObservatorySub');

  const {
    spSignMesh, fortSignMesh, brimSignMesh, scSignMesh,
    oasisSignMesh, millSignMesh, calderaSignMesh, observatorySignMesh,
    millWheelPivot, astrolabeOuterRing, astrolabeInnerRing,
    moonstoneTotems, moonstoneHitMeshes,
    fortStrongboxes, fortStrongboxHitMeshes,
    brimstoneTotems, brimstoneTotemHitMeshes,
    ancientRunes, ancientRuneHitMeshes,
    wendigoAltarHitMeshes, wendigoObeliskOrb, wendigoAltarWorldPos,
    oasisIdols, oasisIdolHitMeshes,
    millCrates, millCrateHitMeshes,
    meteorCores, meteorCoreHitMeshes,
    starShards, starShardHitMeshes,
    goldenHorseshoes, goldenHorseshoeHitMeshes,
    outerLandmarkGroups
  } = buildOuterFrontierLandmarks({
    M, scene, dInit, getTerrainBaseHeight, getTerrainHeight,
    stonePlinthMat, darkGraveStoneMat, crimsonRockMat, logTimberMat,
    darkWoodMat, lightWoodMat, weatheredPlankMatA, weatheredPlankMatB,
    mesaCapMat, wroughtIronMat, polishedBrassMat,
    sharedSparkGlowTex, sharedParticleGlowTex,
    createWesternSign, createContactShadow, createDetailedBarrel, createWagonWheel,
    createFramedWindow, addWeatheredFacadePlanks, createWoodenFence, createCarvedBatwingDoor,
    createCampfire, pushMeasuredWorldBoxCollider, worldVirtualLights
  });

  function refreshRegionSigns() {
    if (!L) return;
    const d = L();
    mineSignMesh.userData.updateSign(d.signMineTitle, d.signMineSub);
    chapelSignMesh.userData.updateSign(d.signChapelTitle, d.signChapelSub);
    if (spSignMesh && d.signSilverpineTitle) spSignMesh.userData.updateSign(d.signSilverpineTitle, d.signSilverpineSub);
    if (fortSignMesh && d.signFortTitle) fortSignMesh.userData.updateSign(d.signFortTitle, d.signFortSub);
    if (brimSignMesh && d.signBrimstoneTitle) brimSignMesh.userData.updateSign(d.signBrimstoneTitle, d.signBrimstoneSub);
    if (scSignMesh && d.signStoneCircleTitle) scSignMesh.userData.updateSign(d.signStoneCircleTitle, d.signStoneCircleSub);
    if (oasisSignMesh && d.signOasisTitle) oasisSignMesh.userData.updateSign(d.signOasisTitle, d.signOasisSub);
    if (millSignMesh && d.signMillTitle) millSignMesh.userData.updateSign(d.signMillTitle, d.signMillSub);
    if (calderaSignMesh && d.signCalderaTitle) calderaSignMesh.userData.updateSign(d.signCalderaTitle, d.signCalderaSub);
    if (observatorySignMesh && d.signObservatoryTitle) observatorySignMesh.userData.updateSign(d.signObservatoryTitle, d.signObservatorySub);
    for (let i = 0; i < roadSignEntries.length; i++) {
      const rs = roadSignEntries[i];
      if (d[rs.titleKey]) {
        rs.signA.userData.updateSign(d[rs.titleKey], d[rs.subKey] || '');
        rs.signB.userData.updateSign(d[rs.titleKey], d[rs.subKey] || '');
      }
    }
  }

  const { mountWorldBotanicalAndWildlifeAssets, updateAmbientWildlife } = createWorldBotanyAndWildlife({
    M, scene, forestGroup, graveyardGroup, proceduralTreeGroups, proceduralDeadTreeGroups,
    treeCoords, bootHillDeadTreeCoords,
    clearFallbackGrass() {
      if (fallbackGrassInst) {
        scene.remove(fallbackGrassInst);
        fallbackGrassInst.geometry.dispose();
        fallbackGrassInst.material.dispose();
        fallbackGrassInst = null;
      }
    },
    getTerrainBaseHeight, applyWindSwayShader, createContactShadow,
    millWheelPivot, astrolabeOuterRing, astrolabeInnerRing
  });

  // --- 6g. Dynamisk 2-PointLight Nærhets-Pool & Underjordisk Sone-Culling (0 allokeringer, 0 shader-rekompileringer!) ---
  const pooledWorldLightA = new THREE.PointLight(0xff842e, 2.2, 18, 2);
  const pooledWorldLightB = new THREE.PointLight(0xffa448, 1.2, 18, 2);
  scene.add(pooledWorldLightA);
  scene.add(pooledWorldLightB);
  const lightWorldPosTmp = new THREE.Vector3();
  const bestLightPosA = new THREE.Vector3();
  const bestLightPosB = new THREE.Vector3();

  function registerWorldVirtualLight(vLight, colorHex = 0xff9a44, intensity = 3.2, distance = 20, decay = 2) {
    if (!vLight) return;
    if (vLight.isVector3) {
      const anchor = new THREE.Object3D();
      anchor.position.copy(vLight);
      anchor.updateMatrixWorld(true);
      scene.add(anchor);
      worldVirtualLights.push({ anchor, colorHex, intensity, distance, decay });
      return;
    }
    if (vLight.isObject3D) {
      worldVirtualLights.push({ anchor: vLight, colorHex, intensity, distance, decay });
      return;
    }
    worldVirtualLights.push(vLight);
  }

  function updateWorldPerformanceAndLights(playerPos) {
    const px = playerPos.x;
    const py = playerPos.y;
    const pz = playerPos.z;

    // Skjul dype underjordiske/fjerne soner og fjerne landemerker helt når spilleren er langt unna (sparer hundrevis av draw calls)
    mineGroup.visible = px > 66;
    catacombGroup.visible = px < -72;
    if (outerLandmarkGroups) {
      for (let i = 0; i < outerLandmarkGroups.length; i++) {
        const lg = outerLandmarkGroups[i];
        const dSq = (lg.x - px) ** 2 + (lg.z - pz) ** 2;
        const showLg = dSq < 265 * 265;
        if (lg.group.visible !== showLg) lg.group.visible = showLg;
      }
    }

    // Finn de 2 nærmeste virtuelle lyskildene til spilleren og flytt pooledWorldLightA & B dit
    let bestIdxA = -1;
    let bestIdxB = -1;
    let bestDistA = Infinity;
    let bestDistB = Infinity;

    for (let i = 0; i < worldVirtualLights.length; i++) {
      const vl = worldVirtualLights[i];
      const obj = vl.anchor || vl.group;
      if (!obj || vl.intensity <= 0.01) continue;
      obj.getWorldPosition(lightWorldPosTmp);
      const dx = lightWorldPosTmp.x - px;
      const dy = (lightWorldPosTmp.y - py) * 1.6;
      const dz = lightWorldPosTmp.z - pz;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq > 55 * 55) continue;

      if (dSq < bestDistA) {
        bestDistB = bestDistA;
        bestIdxB = bestIdxA;
        bestLightPosB.copy(bestLightPosA);
        bestDistA = dSq;
        bestIdxA = i;
        bestLightPosA.copy(lightWorldPosTmp);
      } else if (dSq < bestDistB) {
        bestDistB = dSq;
        bestIdxB = i;
        bestLightPosB.copy(lightWorldPosTmp);
      }
    }

    if (bestIdxA >= 0) {
      const a = worldVirtualLights[bestIdxA];
      pooledWorldLightA.position.copy(bestLightPosA);
      pooledWorldLightA.color.setHex(a.colorHex || 0xff9a44);
      pooledWorldLightA.distance = a.distance || 18;
      pooledWorldLightA.decay = a.decay || 2;
      pooledWorldLightA.intensity = a.intensity;
    } else {
      pooledWorldLightA.intensity = 0;
    }

    if (bestIdxB >= 0) {
      const b = worldVirtualLights[bestIdxB];
      pooledWorldLightB.position.copy(bestLightPosB);
      pooledWorldLightB.color.setHex(b.colorHex || 0xff9a44);
      pooledWorldLightB.distance = b.distance || 18;
      pooledWorldLightB.decay = b.decay || 2;
      pooledWorldLightB.intensity = b.intensity;
    } else {
      pooledWorldLightB.intensity = 0;
    }
  }

  // --- 6h. Statisk geometri-batching (slår sammen hundrevis av statiske klippe-, gjerde-, grav-, bro- og skinne-meshes til få draw calls!) ---
  batchStaticMeshesInGroup(staticDesertPropsGroup, { sectorSize: 110 });
  batchStaticMeshesInGroup(bridgeGroup);
  batchStaticMeshesInGroup(canyonGroup, { protectedObjects: new Set([mineGroup]) });
  batchStaticMeshesInGroup(mineGroup, {
    protectedObjects: new Set([mineMapGroup, ...mineBarricades.map((b) => b.group)])
  });
  batchStaticMeshesInGroup(graveyardGroup, {
    protectedObjects: new Set([...proceduralDeadTreeGroups, ...chapelAltarHitMeshes])
  });
  batchStaticMeshesInGroup(catacombGroup, {
    protectedObjects: new Set([hellfirePedestalGroup])
  });
  batchStaticMeshesInGroup(railwayGroup, {
    protectedObjects: new Set([trainAnchor, ...trainGatlingHitMeshes])
  });

  return {
    sky, skySunVec, dayEnvRT, nightEnvRT,
    hdrState, mountHDRIEnvironments,
    hemiLight, sunLight, sunMesh,
    desertGroundMat, mesaMat, mesaCapMat, applyWindSwayShader,
    rockColliders,
    structureWallColliders,
    goldPickups,
    goldHitMeshes,
    moonstoneTotems,
    moonstoneHitMeshes,
    fortStrongboxes,
    fortStrongboxHitMeshes,
    brimstoneTotems,
    brimstoneTotemHitMeshes,
    ancientRunes,
    ancientRuneHitMeshes,
    oasisIdols,
    oasisIdolHitMeshes,
    millCrates,
    millCrateHitMeshes,
    meteorCores,
    meteorCoreHitMeshes,
    starShards,
    starShardHitMeshes,
    goldenHorseshoes,
    goldenHorseshoeHitMeshes,
    wendigoAltarHitMeshes,
    wendigoObeliskOrb,
    wendigoAltarWorldPos,
    mineBarricades,
    barricadeHitMeshes,
    mineMapPickup,
    hellfirePickup,
    trainAnchor,
    mountTrainAsset,
    mountWorldBotanicalAndWildlifeAssets,
    updateAmbientWildlife,
    registerWorldVirtualLight,
    updateWorldPerformanceAndLights,
    trainGatlingHitMeshes,
    trainGatlingBeacon,
    gatlingHalo,
    chapelAltarHitMeshes,
    bloodChaliceOrb,
    mineGroup,
    chapelGroup,
    catacombGroup,
    windUniforms,
    updateGodRays,
    refreshRegionSigns,
    createWesternSign, createDetailedBarrel, createWagonWheel,
    createFramedWindow, addWeatheredFacadePlanks, createWoodenFence,
    createCarvedBatwingDoor,
    campfireFlameMeshes, campfireLight, campfireEmberMat
  };
}

import * as THREE from 'three';
import { registerGroundSurface } from './world.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createSeededRng } from './textures.js';

// ============================================================================
// PHOTOREALISTIC GRAPHICS 6.0 & 4.0 KM x 4.0 KM CONTINENT ENGINE (300H EDITION)
// - Fysisk kalibrert HDR-pipeline (MSAA 4x HalfFloat -> Optisk Bloom kun på ekte
//   lyskilder -> ACESFilmic 1x -> Luminance Unsharp Micro-Detail & Naturlig Filmisk Optikk)
// - Sømløst 4 240 m x 4 240 m ytterkontinent med eksakt 15.86m verdens-UV normalMap
// - 40 forrevne, fler-ryggede fjellmassiver langs horisonten (med Poly Haven PBR-klipper
//   og høyde-/helningstyrt alpesnø og talus-ur — null kjeglesømmer!)
// - Fysisk PBR-vann med dobbeltlags normalMap-krusninger, Schlick-Fresnel, Beer-Lambert
//   dybdeabsorpsjon, 2 kontinentale elver og 7 naturlige innsjøer/laguner
// - 54 Forvitrede Grenselands-Veisteiner ("Waystone Monuments") for 300-timers progresjon
// ============================================================================

export const TOTAL_WAYSTONE_SHRINES = 54;

export function initMagicalGraphicsAndContinent(ctx) {
  const {
    scene,
    camera,
    renderer,
    playerRig,
    playerState,
    storyState,
    controlSettings,
    M,
    W,
    getLang,
    getTerrainBaseHeight,
    getTerrainHeight,
    segmentPointDistance,
    collectedWaystoneIds,
    awardScaledGold,
    recordQuestKill,
    checkStoryProgression,
    saveCareerProgress,
    updateStatusUI,
    showFrontierToast,
    spawnSparkBurst,
    audio
  } = ctx;

  const magicRoot = new THREE.Group();
  magicRoot.name = 'PhotorealContinentRoot';
  scene.add(magicRoot);

  // ==========================================================================
  // 1. FOTOREALISTISK HDR POST-PROCESSING (OPTISK BLOOM + MIKROSKARPHET)
  // ==========================================================================
  let composer = null;
  let bloomPass = null;
  let photorealGradePass = null;
  let composerReady = false;

  const PhotorealLensShader = {
    uniforms: {
      tDiffuse: { value: null },
      uTexelSize: { value: new THREE.Vector2(1 / 1920, 1 / 1080) },
      uNight: { value: 0.0 },
      uBloodMoon: { value: 0.0 },
      uTime: { value: 0.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uTexelSize;
      uniform float uNight;
      uniform float uBloodMoon;
      uniform float uTime;
      varying vec2 vUv;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        vec4 texel = texture2D(tDiffuse, vUv);
        vec3 col = texel.rgb;

        // 1) Subtil adaptiv luminans-skarping (Unsharp Mask) som henter frem trestruktur,
        //    sandbølger, lærporer, fjellrygger og løvverk uten halo-artefakter!
        vec3 cN = texture2D(tDiffuse, vUv + vec2(0.0, uTexelSize.y * 0.85)).rgb;
        vec3 cS = texture2D(tDiffuse, vUv - vec2(0.0, uTexelSize.y * 0.85)).rgb;
        vec3 cE = texture2D(tDiffuse, vUv + vec2(uTexelSize.x * 0.85, 0.0)).rgb;
        vec3 cW = texture2D(tDiffuse, vUv - vec2(uTexelSize.x * 0.85, 0.0)).rgb;
        vec3 localAvg = (cN + cS + cE + cW) * 0.25;
        vec3 detail = col - localAvg;
        float edgeGuard = 1.0 - smoothstep(0.18, 0.55, length(detail));
        col += detail * (0.21 * edgeGuard);

        // 2) Naturlig, jordnær fargebalanse (ingen overmettet tegneserie-farge!)
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        vec3 naturalVib = mix(vec3(luma), col, mix(1.035, 1.06, uNight));

        vec3 dayHi = vec3(1.015, 1.002, 0.982);
        vec3 dayLo = vec3(0.985, 0.990, 1.015);
        vec3 nightHi = vec3(0.965, 1.005, 1.045);
        vec3 nightLo = vec3(0.925, 0.955, 1.055);

        vec3 hiTint = mix(dayHi, nightHi, uNight);
        vec3 loTint = mix(dayLo, nightLo, uNight);
        if (uBloodMoon > 0.01) {
          hiTint = mix(hiTint, vec3(1.09, 0.91, 0.92), uBloodMoon * 0.55);
        }
        vec3 graded = naturalVib * mix(loTint, hiTint, smoothstep(0.06, 0.82, luma));

        // 3) Naturlig kameralinse-vignett + 0.5% organisk filmkorn mot 8-bits himmelbånding
        vec2 centered = vUv - 0.5;
        float vig = 1.0 - dot(centered, centered) * mix(0.16, 0.24, uNight);
        graded *= clamp(vig, 0.82, 1.0);

        float grain = (hash12(vUv * 1024.0 + fract(uTime) * 37.0) - 0.5) * 0.0055;
        graded += grain;

        gl_FragColor = vec4(max(graded, vec3(0.0)), texel.a);
      }
    `
  };

  function setupPostProcessing() {
    try {
      const size = renderer.getSize(new THREE.Vector2());
      const pr = renderer.getPixelRatio();
      const rtW = Math.max(2, Math.floor(size.x * pr));
      const rtH = Math.max(2, Math.floor(size.y * pr));
      const rt = new THREE.WebGLRenderTarget(rtW, rtH, {
        type: THREE.HalfFloatType,
        samples: 0
      });
      composer = new EffectComposer(renderer, rt);
      composer.setPixelRatio(pr);
      composer.setSize(size.x, size.y);

      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      // OutputPass (ACES Filmic Tone Mapping) kjøres FØR optisk bloom slik at rå HDRI-solpiksler (>200 luminance)
      // komprimeres fotografisk til [0..1] og aldri vasker ut bildet i hvit tåke, mens høylys (>0.88) får ekte linseglød!
      const outputPass = new OutputPass();
      composer.addPass(outputPass);

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(2, Math.floor(size.x * 0.5)), Math.max(2, Math.floor(size.y * 0.5))),
        0.09,
        0.30,
        0.88
      );
      composer.addPass(bloomPass);

      photorealGradePass = new ShaderPass(PhotorealLensShader);
      photorealGradePass.uniforms.uTexelSize.value.set(1 / rtW, 1 / rtH);
      composer.addPass(photorealGradePass);

      composerReady = true;
    } catch (err) {
      console.warn('[WesternVR] Fallback til direkte WebGLRenderer:', err);
      composerReady = false;
    }
  }
  setupPostProcessing();

  function onResize() {
    if (!composerReady || !composer) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pr = renderer.getPixelRatio();
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    if (bloomPass) {
      bloomPass.resolution.set(Math.max(2, Math.floor(w * 0.5)), Math.max(2, Math.floor(h * 0.5)));
    }
    if (photorealGradePass) {
      photorealGradePass.uniforms.uTexelSize.value.set(
        1 / Math.max(2, Math.floor(w * pr)),
        1 / Math.max(2, Math.floor(h * pr))
      );
    }
  }
  window.addEventListener('resize', onResize);

  // ==========================================================================
  // 2. SØMLØST 4 240 M x 4 240 M YTTERKONTINENT + 40 ERODERTE SIERRA-FJELLKJEDER
  // ==========================================================================
  function hashMountain2D(x, z) {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function valueNoiseMountain2D(x, z) {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const ux = fx * fx * (3.0 - 2.0 * fx);
    const uz = fz * fz * (3.0 - 2.0 * fz);
    const a = hashMountain2D(ix, iz);
    const b = hashMountain2D(ix + 1, iz);
    const c = hashMountain2D(ix, iz + 1);
    const d = hashMountain2D(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  function ridgedMountainFbm(x, z) {
    let sum = 0.0;
    let amp = 0.56;
    let freq = 1.0;
    for (let o = 0; o < 4; o++) {
      const n = valueNoiseMountain2D(x * freq, z * freq);
      const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
      sum += ridge * ridge * amp;
      freq *= 2.08;
      amp *= 0.48;
    }
    return sum;
  }

  function createErodedMountainMassifGeo(baseR, totalH, seed, snowLineFrac = 0.72, isCoolGranite = false) {
    const rng = createSeededRng(seed);
    const spanW = baseR * 3.1;
    const spanD = baseR * 2.2;
    const geo = new THREE.PlaneGeometry(spanW, spanD, 26, 18);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const colors = new Float32Array(pos.count * 3);

    const offX = (rng() - 0.5) * 60.0 + seed * 0.13;
    const offZ = (rng() - 0.5) * 60.0 + seed * 0.29;
    const spineCurve = (rng() - 0.5) * 0.32;
    const subPeakFreq = 2.0 + rng() * 1.2;
    const subPeakPhase = rng() * Math.PI * 2;
    const isMesaStyle = !isCoolGranite && (seed % 3 !== 0);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const u = x / (spanW * 0.5);
      const v = z / (spanD * 0.5);

      // Myk elliptisk fot-konvolutt som synker 9m under bakken ved ytterkanten
      const radSq = u * u * 0.88 + v * v * 1.04;
      const env = Math.max(0.0, 1.0 - radSq);
      const footFalloff = Math.pow(env, 1.25);

      const spineCenterV = Math.sin(u * 2.1 + subPeakPhase) * 0.20 + spineCurve * u * u;
      const distFromSpine = Math.abs(v - spineCenterV);
      const ridgeCrest = Math.exp(-distFromSpine * distFromSpine * 2.4);
      const multiPeakMod = 0.74 + 0.26 * Math.cos(u * subPeakFreq + subPeakPhase);

      const ridged = ridgedMountainFbm(u * 1.65 + offX, v * 1.65 + offZ);
      const fineNoise = valueNoiseMountain2D(u * 4.2 - offZ, v * 4.2 + offX) * 0.10;

      let hNorm = footFalloff * (0.38 * ridged + 0.62 * ridgeCrest * multiPeakMod * (0.55 + 0.45 * ridged) + fineNoise);

      // Ekte Monument Valley / Arizona platå-avkutting (caprock mesa) i tørre soner, naturlige fjellrygger i nord!
      if (isMesaStyle) {
        const capLevel = 0.60 + (seed % 5) * 0.035;
        if (hNorm > capLevel) {
          hNorm = capLevel + (hNorm - capLevel) * 0.16;
        }
        // Myke horisontale sediment-terrasser i klippeveggen
        const terrace = Math.floor(hNorm * 6.0) / 6.0;
        hNorm = THREE.MathUtils.lerp(hNorm, terrace + 0.08, 0.22 * footFalloff);
      }

      const y = -9.0 + hNorm * totalH;
      pos.setY(i, y);

      if (uv) {
        uv.setXY(i, (x + offX * 10.0) * 0.018, (z + y * 0.55) * 0.018);
      }

      const hFrac = THREE.MathUtils.clamp(y / Math.max(1, totalH), 0, 1);
      const screeBlend = THREE.MathUtils.smoothstep(0.28, 0.0, hFrac);
      const snowNoise = (ridged - 0.48) * 0.18;
      const snowBlend = snowLineFrac < 1.0
        ? THREE.MathUtils.smoothstep(snowLineFrac - 0.06, snowLineFrac + 0.16, hFrac + snowNoise)
        : 0.0;

      // Dype, realistiske skifer- og rødbrune sandsteinstoner som smelter rett inn i HDRI-fjellkjeden!
      const baseRCol = isCoolGranite ? 0.36 : 0.48;
      const baseGCol = isCoolGranite ? 0.39 : 0.38;
      const baseBCol = isCoolGranite ? 0.44 : 0.33;

      let rC = THREE.MathUtils.lerp(baseRCol, baseRCol * 0.72, screeBlend);
      let gC = THREE.MathUtils.lerp(baseGCol, baseGCol * 0.72, screeBlend);
      let bC = THREE.MathUtils.lerp(baseBCol, baseBCol * 0.72, screeBlend);

      const strataBand = Math.sin(hFrac * 22.0 + ridged * 2.0) * 0.04;
      rC += strataBand;
      gC += strataBand * 0.8;
      bC += strataBand * 0.6;

      rC = THREE.MathUtils.lerp(rC, 0.78, snowBlend);
      gC = THREE.MathUtils.lerp(gC, 0.82, snowBlend);
      bC = THREE.MathUtils.lerp(bC, 0.88, snowBlend);

      colors[i * 3] = rC;
      colors[i * 3 + 1] = gC;
      colors[i * 3 + 2] = bC;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function buildContinentOuterTerrain() {
    if (!W.desertGroundMat) return;
    // Dekk hele +-2 120 m (4.24 km x 4.24 km!) med utskåret hull (|x| < 454, |z| < 454)
    // og eksakt samme verdens-UV-skala ((vx + 460)/920) som sentralterrenget for 100% sømløst normalMap!
    const outerGeo = new THREE.PlaneGeometry(4240, 4240, 180, 180);
    outerGeo.rotateX(-Math.PI / 2);
    const pos = outerGeo.attributes.position;
    const uv = outerGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, getTerrainBaseHeight(vx, vz));
      if (uv) {
        uv.setXY(i, (vx + 460.0) / 920.0, 1.0 - (vz + 460.0) / 920.0);
      }
    }
    const idxAttr = outerGeo.index;
    if (idxAttr) {
      const filtered = [];
      const arr = idxAttr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const a = arr[i], b = arr[i + 1], c = arr[i + 2];
        const maxAx = Math.max(Math.abs(pos.getX(a)), Math.abs(pos.getX(b)), Math.abs(pos.getX(c)));
        const maxAz = Math.max(Math.abs(pos.getZ(a)), Math.abs(pos.getZ(b)), Math.abs(pos.getZ(c)));
        if (maxAx < 454.0 && maxAz < 454.0) continue;
        filtered.push(a, b, c);
      }
      outerGeo.setIndex(filtered);
    }
    outerGeo.computeVertexNormals();
    // Registrer ytterkontinentets eksakte flate (spørres bare utenfor ±460 m)
    registerGroundSurface(outerGeo, 4240, 4240, 180, 180, 0, 0, 456);

    const outerTerrainMesh = new THREE.Mesh(outerGeo, W.desertGroundMat);
    outerTerrainMesh.receiveShadow = true;
    magicRoot.add(outerTerrainMesh);

    // 40 Fotorealistiske Eroderte Sierra-Fjellmassiver rundt hele 4.2km-horisonten (+-2040m .. +-2240m)
    const cloneSingleRepeat = (tex) => {
      if (!tex) return null;
      const c = tex.clone();
      c.wrapS = THREE.RepeatWrapping;
      c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(1, 1);
      c.needsUpdate = true;
      return c;
    };
    const mountainPBRMat = new THREE.MeshStandardMaterial({
      color: 0xa69484,
      map: cloneSingleRepeat(M.sharedSandstoneTex || M.sharedMesaTex),
      normalMap: cloneSingleRepeat(M.sharedSandstoneNormalTex || M.sharedMesaNormalTex),
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: cloneSingleRepeat(M.sharedSandstoneRoughTex || M.sharedMesaRoughTex),
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.24,
      fog: false,
      vertexColors: true
    });
    if (M.applyAntiTilingSurfaceShader) {
      M.applyAntiTilingSurfaceShader(mountainPBRMat, 0.18, 0.55);
    }

    const rng = createSeededRng(994411);
    const peakCount = 40;
    for (let p = 0; p < peakCount; p++) {
      const ang = (p / peakCount) * Math.PI * 2 + (rng() - 0.5) * 0.10;
      const dist = 2055 + rng() * 165;
      const mx = Math.cos(ang) * dist;
      const mz = Math.sin(ang) * dist;
      const baseR = 155 + rng() * 90;
      const totalH = 74 + rng() * 68;
      // Snødekte alpetinder lengst i nord (Frostpeak & Glacier Watch), solbrente mesa-platåer ellers
      const isNorthAlpine = mz < -850;
      const snowLine = isNorthAlpine ? (0.54 + rng() * 0.14) : 1.5;
      const mGeo = createErodedMountainMassifGeo(baseR, totalH, 7100 + p * 97, snowLine, isNorthAlpine);
      const mMesh = new THREE.Mesh(mGeo, mountainPBRMat);
      mMesh.position.set(mx, getTerrainBaseHeight(mx, mz), mz);
      mMesh.rotation.y = -ang + Math.PI * 0.5 + (rng() - 0.5) * 0.45;
      magicRoot.add(mMesh);
    }
  }

  // ==========================================================================
  // 3. SUBTILT NORDLIG POLARLYS OM NATTEN & SOLGLORIE I HORISONTEN
  // ==========================================================================
  const auroraUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uBloodMoon: { value: 0 }
  };

  const auroraGeo = new THREE.CylinderGeometry(860, 1020, 310, 64, 16, true);
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: auroraUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    fog: false,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vLocalDir;
      void main() {
        vUv = uv;
        vLocalDir = normalize(position);
        vec3 pos = position;
        float sway = sin(uv.x * 18.84955 + uTime * 0.22) * 24.0 + cos(uv.x * 37.6991 + uTime * 0.36) * 12.0;
        pos.x += sway * uv.y;
        pos.z += cos(uv.x * 12.56637 - uTime * 0.19) * 20.0 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uBloodMoon;
      varying vec2 vUv;
      varying vec3 vLocalDir;

      float hash12(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
          mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        if (uOpacity <= 0.004) discard;
        // Realistisk nordlys som hviler naturlig mot nordhorisonten (-Z)
        float northBias = smoothstep(-0.15, 0.72, -vLocalDir.z);
        float curtainA = noise2(vec2(vUv.x * 24.0 + uTime * 0.06, vUv.y * 2.2 - uTime * 0.04));
        float curtainB = noise2(vec2(vUv.x * 48.0 - uTime * 0.10, vUv.y * 3.5 + uTime * 0.06));
        float streaks = pow(clamp(curtainA * 0.62 + curtainB * 0.52, 0.0, 1.0), 2.5);

        float vertFade = smoothstep(0.04, 0.30, vUv.y) * smoothstep(0.96, 0.38, vUv.y);
        float intensity = streaks * vertFade * northBias * uOpacity;

        vec3 borealGreen = vec3(0.18, 0.86, 0.56);
        vec3 borealTeal = vec3(0.16, 0.62, 0.82);
        vec3 highAltRose = vec3(0.52, 0.28, 0.68);
        vec3 auroraCol = mix(borealGreen, borealTeal, clamp(curtainB, 0.0, 1.0));
        auroraCol = mix(auroraCol, highAltRose, smoothstep(0.45, 0.88, vUv.y));

        if (uBloodMoon > 0.01) {
          auroraCol = mix(auroraCol, vec3(0.88, 0.16, 0.24), uBloodMoon * 0.8);
        }

        gl_FragColor = vec4(auroraCol * intensity * 0.92, intensity);
      }
    `
  });
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
  auroraMesh.position.set(0, 225, 0);
  auroraMesh.frustumCulled = false;
  magicRoot.add(auroraMesh);

  // Naturlig Atmosfærisk Sol-glorie langs Golden Hour-horisonten
  const sunCoronaGroup = new THREE.Group();
  const sunInnerMat = new THREE.SpriteMaterial({
    map: M.sharedSparkGlowTex || M.sharedParticleGlowTex,
    color: 0xfff3d6,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    toneMapped: false
  });
  const sunOuterMat = new THREE.SpriteMaterial({
    map: M.sharedParticleGlowTex,
    color: 0xffb468,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    toneMapped: false
  });
  const sunInnerSprite = new THREE.Sprite(sunInnerMat);
  sunInnerSprite.scale.set(46, 46, 1);
  const sunOuterSprite = new THREE.Sprite(sunOuterMat);
  sunOuterSprite.scale.set(145, 98, 1);
  sunCoronaGroup.add(sunOuterSprite, sunInnerSprite);
  magicRoot.add(sunCoronaGroup);

  // Sjeldne, realistiske meteorer / stjerneskudd på klar nattehimmel
  const shootingStars = [];
  const cometGeo = new THREE.CylinderGeometry(0.03, 0.35, 18, 6);
  cometGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 2; i++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: 0xfff4d8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(cometGeo, cMat);
    mesh.visible = false;
    magicRoot.add(mesh);
    shootingStars.push({
      mesh,
      mat: cMat,
      active: false,
      timer: 8 + i * 11,
      life: 0,
      maxLife: 0.9,
      vx: 0,
      vy: 0,
      vz: 0
    });
  }

  // ==========================================================================
  // 4. FOTOREALISTISK PBR-ELV & INNSJØER (SCHLICK FRESNEL + NORMALMAP-KRUSNINGER)
  // ==========================================================================
  const waterUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.6, 0.25, 0.5).normalize() },
    uRippleNormalMap: { value: M.sharedWaterRippleNormalTex || null },
    uHasRippleTex: { value: M.sharedWaterRippleNormalTex ? 1.0 : 0.0 }
  };

  const magicalWaterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        wp.y += sin(wp.x * 0.52 + uTime * 1.8) * 0.018 + cos(wp.z * 0.62 - uTime * 1.4) * 0.015;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uNight;
      uniform vec3 uSunDir;
      uniform sampler2D uRippleNormalMap;
      uniform float uHasRippleTex;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec2 p = vWorldPos.xz;
        vec3 n = vec3(0.0, 1.0, 0.0);
        if (uHasRippleTex > 0.5) {
          vec3 n1 = texture2D(uRippleNormalMap, p * 0.22 + vec2(-uTime * 0.055, uTime * 0.018)).xyz * 2.0 - 1.0;
          vec3 n2 = texture2D(uRippleNormalMap, p * 0.41 + vec2(-uTime * 0.032, -uTime * 0.024)).xyz * 2.0 - 1.0;
          vec2 rip = (n1.xy + n2.xy * 0.75) * 0.26;
          n = normalize(vec3(rip.x, 1.0, rip.y));
        } else {
          float w1 = sin(p.x * 1.1 - uTime * 2.2 + sin(p.y * 0.7) * 1.3);
          float w2 = cos(p.y * 1.4 + uTime * 1.7 - cos(p.x * 0.6) * 1.1);
          n = normalize(vec3(w1 * 0.12, 1.0, w2 * 0.12));
        }

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float NdotV = clamp(dot(n, viewDir), 0.0, 1.0);
        // Ekte fysisk Schlick-Fresnel for vann (F0 = 0.02)
        float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 4.6);

        float bankDist = abs(vUv.y - 0.5) * 2.0;
        float depthFactor = clamp(1.0 - bankDist * bankDist, 0.0, 1.0);

        // Naturlig Beer-Lambert fjellelv: krystallklar oliven-grus langs grunnen -> dyp skifer-smaragd i strømmen
        vec3 shallowDay = vec3(0.14, 0.23, 0.20);
        vec3 deepDay = vec3(0.03, 0.11, 0.14);
        vec3 skyRefDay = vec3(0.32, 0.42, 0.47);

        vec3 shallowNight = vec3(0.035, 0.085, 0.12);
        vec3 deepNight = vec3(0.012, 0.038, 0.075);
        vec3 skyRefNight = vec3(0.12, 0.22, 0.34);

        vec3 waterBody = mix(
          mix(shallowDay, deepDay, depthFactor),
          mix(shallowNight, deepNight, depthFactor),
          uNight
        );
        vec3 skyRef = mix(skyRefDay, skyRefNight, uNight);
        vec3 col = mix(waterBody, skyRef, clamp(fresnel * 0.48, 0.03, 0.36));

        // Skarpt, realistisk sol- og måneglitter i vannkrusningene
        vec3 halfVec = normalize(uSunDir + viewDir);
        float specTight = pow(max(dot(n, halfVec), 0.0), 220.0);
        float specBroad = pow(max(dot(n, halfVec), 0.0), 42.0);
        vec3 specCol = mix(vec3(1.15, 0.92, 0.66), vec3(0.45, 0.68, 0.95), uNight);
        col += specCol * (specTight * 0.95 + specBroad * 0.08);

        // Diskret hvitt strømskum mot steinbredden
        float foamWave = sin(p.x * 2.4 - uTime * 3.1 + p.y * 1.7) * 0.05;
        float foam = smoothstep(0.84, 0.98, bankDist + foamWave);
        col = mix(col, mix(vec3(0.76, 0.80, 0.82), vec3(0.28, 0.34, 0.42), uNight), foam * 0.28);

        float alpha = smoothstep(1.0, 0.84, bankDist) * mix(0.82, 0.96, depthFactor);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  function buildSparklingFrontierRiversAndLakes() {
    // 1) Nordlig elv gjennom Whispering Woods ut til begge sider av 4.0km-kontinentet (x = -2020..+2020)
    const segX = 360;
    const riverGeo = new THREE.PlaneGeometry(4040, 9.6, segX, 5);
    riverGeo.rotateX(-Math.PI / 2);
    const rPos = riverGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const rx = rPos.getX(i);
      const localZ = rPos.getZ(i);
      const centerZ = -78.0 + Math.sin(rx * 0.065) * 3.6 + Math.sin(rx * 0.008) * 14.0 * Math.min(1, Math.max(0, (Math.abs(rx) - 90) / 140));
      const bankY = getTerrainBaseHeight(rx, centerZ + 6.3);
      rPos.setZ(i, centerZ + localZ);
      rPos.setY(i, bankY - 0.24);
    }
    riverGeo.computeVertexNormals();
    magicRoot.add(new THREE.Mesh(riverGeo, magicalWaterMat));

    // 2) Sørlig Prærie- og Kløfteelv (z ~ +520, x = -2020..+2020)
    const southRiverGeo = new THREE.PlaneGeometry(4040, 11.6, segX, 5);
    southRiverGeo.rotateX(-Math.PI / 2);
    const srPos = southRiverGeo.attributes.position;
    for (let i = 0; i < srPos.count; i++) {
      const rx = srPos.getX(i);
      const localZ = srPos.getZ(i);
      const centerZ = 520.0 + Math.sin(rx * 0.0075) * 22.0 + Math.sin(rx * 0.045) * 4.2;
      const bankY = getTerrainBaseHeight(rx, centerZ + 7.5);
      srPos.setZ(i, centerZ + localZ);
      srPos.setY(i, bankY - 0.26);
    }
    southRiverGeo.computeVertexNormals();
    magicRoot.add(new THREE.Mesh(southRiverGeo, magicalWaterMat));

    // 3) 7 Fotorealistiske innsjøer, laguner og fjellvann over hele 4.0km-verdenen
    const lagoons = [
      { x: -18.0, z: 420.0, r: 9.2, yOff: 0.08 },      // Dead Man's Oasis (spredt sør i ørkenen)
      { x: -280.0, z: 277.8, r: 4.5, yOff: 0.07 },     // Sanctuary Springs
      { x: -880.0, z: 856.0, r: 19.5, yOff: 0.10 },    // Emerald Mirage Lagoon
      { x: -275.0, z: -312.0, r: 11.0, yOff: 0.08 },   // Silver Creek Tarn
      { x: -1585.0, z: -348.0, r: 22.0, yOff: 0.09 },  // Redwood Twin-Falls Gorge Pool
      { x: 365.0, z: -1625.0, r: 26.0, yOff: 0.10 },   // Glacierfjord Ice-Mirror Lake
      { x: -335.0, z: 1565.0, r: 21.0, yOff: 0.09 }   // Goldenreach Savanna Delta Lagoon
    ];
    lagoons.forEach((lg) => {
      const geo = new THREE.CircleGeometry(lg.r, 36);
      geo.rotateX(-Math.PI / 2);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const dx = uv.getX(i) - 0.5;
        const dy = uv.getY(i) - 0.5;
        const rad01 = Math.min(1, Math.hypot(dx, dy) * 2.0);
        uv.setXY(i, uv.getX(i), 0.5 + rad01 * 0.5);
      }
      const mesh = new THREE.Mesh(geo, magicalWaterMat);
      mesh.position.set(lg.x, getTerrainBaseHeight(lg.x, lg.z) + lg.yOff, lg.z);
      magicRoot.add(mesh);
    });
  }

  // ==========================================================================
  // 5. NATURLIGE STØVKORN / SKOGSILDFLUER, MORGENDIS & GULL-/KVARTSÅRER
  // ==========================================================================
  const FIREFLY_COUNT = 260;
  const fireflyUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uPlayerPos: { value: new THREE.Vector3() },
    uGlowMap: { value: M.sharedSparkGlowTex || M.sharedParticleGlowTex }
  };

  function buildGPUFirefliesAndMinerals() {
    const rng = createSeededRng(424242);
    const offsets = new Float32Array(FIREFLY_COUNT * 3);
    const phases = new Float32Array(FIREFLY_COUNT * 3);
    for (let i = 0; i < FIREFLY_COUNT; i++) {
      const i3 = i * 3;
      offsets[i3] = (rng() - 0.5) * 96.0;
      offsets[i3 + 1] = 0.30 + rng() * 5.2;
      offsets[i3 + 2] = (rng() - 0.5) * 96.0;
      phases[i3] = rng() * Math.PI * 2;
      phases[i3 + 1] = 0.45 + rng() * 1.25;
      phases[i3 + 2] = rng();
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(offsets, 3));
    ffGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 3));

    const ffMat = new THREE.ShaderMaterial({
      uniforms: fireflyUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aPhase;
        uniform float uTime;
        uniform float uNight;
        uniform vec3 uPlayerPos;
        varying float vPulse;
        varying float vTint;
        void main() {
          vec3 rel = position;
          rel.x += sin(uTime * 0.38 * aPhase.y + aPhase.x) * 2.4 + uTime * 0.28;
          rel.z += cos(uTime * 0.32 * aPhase.y + aPhase.x * 1.3) * 2.4;
          vec3 wrapped;
          wrapped.x = uPlayerPos.x + mod(rel.x - uPlayerPos.x + 48.0, 96.0) - 48.0;
          wrapped.z = uPlayerPos.z + mod(rel.z - uPlayerPos.z + 48.0, 96.0) - 48.0;
          wrapped.y = uPlayerPos.y + position.y + sin(uTime * 1.3 * aPhase.y + aPhase.x) * 0.42;

          vPulse = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * (1.8 + aPhase.y) + aPhase.x * 3.0), 2.4);
          vTint = aPhase.z;

          vec4 mvPos = modelViewMatrix * vec4(wrapped, 1.0);
          float baseSize = mix(11.0, 20.0, uNight) * (0.65 + 0.55 * vPulse);
          gl_PointSize = clamp(baseSize / max(1.0, -mvPos.z), 1.0, 11.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uGlowMap;
        uniform float uNight;
        varying float vPulse;
        varying float vTint;
        void main() {
          vec4 tex = texture2D(uGlowMap, gl_PointCoord);
          // Solbelyst svevende præriestøv/pollen om dagen, ekte gulgrønne skogsildfluer om natten!
          vec3 dayPollen = mix(vec3(0.95, 0.84, 0.64), vec3(1.0, 0.93, 0.78), vTint);
          vec3 nightFirefly = vTint < 0.65
            ? vec3(0.76, 0.96, 0.38)
            : vec3(1.0, 0.80, 0.34);
          vec3 col = mix(dayPollen, nightFirefly, uNight);
          float alpha = tex.a * vPulse * mix(0.26, 0.78, uNight);
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const ffPoints = new THREE.Points(ffGeo, ffMat);
    ffPoints.frustumCulled = false;
    magicRoot.add(ffPoints);

    // Naturlige Kvarts- og Gullmalm-utspring langs klipper og elveleier (320 klynger i 1 draw call!)
    const outcropCount = 320;
    const crysGeo = new THREE.DodecahedronGeometry(0.28, 0);
    crysGeo.scale(0.85, 1.45, 0.85);
    crysGeo.translate(0, 0.32, 0);
    const crysMat = new THREE.MeshStandardMaterial({
      color: 0xe8dfd0,
      map: M.sharedSandstoneTex || null,
      roughnessMap: M.sharedSandstoneRoughTex || null,
      emissive: 0x382c18,
      emissiveIntensity: 0.25,
      roughness: 0.34,
      metalness: 0.38
    });
    const instCrystals = new THREE.InstancedMesh(crysGeo, crysMat, outcropCount * 3);
    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();
    const mineralPalette = [0xf2ece1, 0xe3be68, 0xcadbe6, 0xd8b07a];
    let cIdx = 0;
    for (let i = 0; i < outcropCount; i++) {
      const rad = 42 + Math.pow(rng(), 0.85) * 1780;
      const ang = rng() * Math.PI * 2;
      const cx = Math.cos(ang) * rad;
      const cz = Math.sin(ang) * rad;
      const cy = getTerrainBaseHeight(cx, cz);
      colorTmp.setHex(mineralPalette[i % mineralPalette.length]);
      for (let k = 0; k < 3; k++) {
        const sc = (0.55 + rng() * 0.78) * (k === 0 ? 1.2 : 0.82);
        dummy.position.set(cx + (rng() - 0.5) * 0.52, cy - 0.05, cz + (rng() - 0.5) * 0.52);
        dummy.rotation.set((rng() - 0.5) * 0.42, rng() * Math.PI * 2, (rng() - 0.5) * 0.42);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        instCrystals.setMatrixAt(cIdx, dummy.matrix);
        instCrystals.setColorAt(cIdx, colorTmp);
        cIdx++;
      }
    }
    instCrystals.count = cIdx;
    if (instCrystals.instanceColor) instCrystals.instanceColor.needsUpdate = true;
    magicRoot.add(instCrystals);
    magicRoot.userData.crysMat = crysMat;
  }

  // Lav morgendis / elvedamp som glir naturlig over dalbunnen
  const mistRings = [];
  if (M.sharedSmokePuffTex) {
    const mistGeo = new THREE.PlaneGeometry(46, 46);
    mistGeo.rotateX(-Math.PI / 2);
    for (let m = 0; m < 6; m++) {
      const mMat = new THREE.MeshBasicMaterial({
        map: M.sharedSmokePuffTex,
        color: 0xf7e6cf,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const mesh = new THREE.Mesh(mistGeo, mMat);
      magicRoot.add(mesh);
      mistRings.push({
        mesh,
        mat: mMat,
        angle: (m / 6) * Math.PI * 2,
        dist: 26 + (m % 3) * 18,
        speed: 0.045 + m * 0.012
      });
    }
  }

  // ==========================================================================
  // 6. 54 ELDGAMLE GRENSELANDS-VEISTEINER ("WAYSTONE MONUMENTS") OVER 4.0x4.0 KM!
  // ==========================================================================
  const waystoneShrines = [];
  const waystoneHitMeshes = [];

  function buildMysticalWaystoneShrines() {
    const rng = createSeededRng(3636200);
    const coords = [
      // #1..#12: Indre/midtre ring (~185..420m) — 100% lagringskompatibel!
      { x: 0, z: -225 }, { x: 225, z: 4 }, { x: 0, z: 225 }, { x: -225, z: -4 },
      { x: -245, z: -255 }, { x: 255, z: -235 }, { x: -250, z: 255 }, { x: 255, z: 245 },
      { x: -385, z: -95 }, { x: 385, z: -95 }, { x: -385, z: 105 }, { x: 385, z: 105 },
      // #13..#28: Mellom-kontinent (~520..780m)
      { x: 0, z: -560 }, { x: 560, z: 0 }, { x: 0, z: 560 }, { x: -560, z: 0 },
      { x: -540, z: -540 }, { x: 540, z: -540 }, { x: -540, z: 540 }, { x: 540, z: 540 },
      { x: -720, z: -240 }, { x: 720, z: -240 }, { x: -720, z: 240 }, { x: 720, z: 240 },
      { x: -240, z: -720 }, { x: 240, z: -720 }, { x: -240, z: 720 }, { x: 240, z: 720 },
      // #29..#36: Citadell-ringen (~840..1040m)
      { x: -835, z: -845 }, { x: 855, z: -815 }, { x: -845, z: 835 }, { x: 845, z: 855 },
      { x: 0, z: -1040 }, { x: 1040, z: 0 }, { x: 0, z: 1040 }, { x: -1040, z: 0 },
      // #37..#54: NYE Ytterkontinent-Veisteiner (~1180..1780m i 4.0km x 4.0km-verdenen!)
      { x: -1240, z: -290 }, { x: -1540, z: -410 }, { x: -1420, z: 220 },
      { x: 1260, z: -230 }, { x: 1580, z: -360 }, { x: 1440, z: 240 },
      { x: -280, z: 1260 }, { x: -390, z: 1580 }, { x: 260, z: 1460 },
      { x: 290, z: -1280 }, { x: 410, z: -1610 }, { x: -280, z: -1480 },
      { x: -1360, z: -1340 }, { x: 1360, z: -1340 }, { x: -1360, z: 1360 }, { x: 1360, z: 1360 },
      { x: -1760, z: 0 }, { x: 1760, z: 0 }
    ];

    const baseGeo = new THREE.CylinderGeometry(1.42, 1.75, 0.44, 10);
    const pillarGeo = new THREE.CylinderGeometry(0.34, 0.56, 3.8, 7);
    const orbGeo = new THREE.OctahedronGeometry(0.38, 1);
    const beamGeo = new THREE.CylinderGeometry(0.14, 0.44, 24, 8, 1, true);
    const hitGeo = new THREE.CylinderGeometry(1.35, 1.35, 4.5, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const stoneMat = M.stonePlinthMat || M.darkGraveStoneMat;
    const unlitOrbMat = new THREE.MeshStandardMaterial({
      color: 0x9ad8eb,
      emissive: 0x2e82b8,
      emissiveIntensity: 1.15,
      roughness: 0.22,
      metalness: 0.35
    });
    const attunedOrbMat = new THREE.MeshStandardMaterial({
      color: 0xffe082,
      emissive: 0xd99424,
      emissiveIntensity: 1.35,
      roughness: 0.20,
      metalness: 0.65
    });
    const unlitBeamMat = new THREE.MeshBasicMaterial({
      color: 0x74c4e8,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const attunedBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffcf68,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    coords.slice(0, TOTAL_WAYSTONE_SHRINES).forEach((pt, idx) => {
      const id = `ws_${idx + 1}`;
      const already = Array.isArray(collectedWaystoneIds) && collectedWaystoneIds.includes(id);
      const gy = getTerrainHeight(pt.x, pt.z);
      const grp = new THREE.Group();
      grp.position.set(pt.x, gy, pt.z);

      if (M.createContactShadow) {
        grp.add(M.createContactShadow(1.85, 1.85, 0.03));
      }

      const base = new THREE.Mesh(baseGeo, stoneMat);
      base.position.y = 0.22;
      base.receiveShadow = true;
      grp.add(base);

      const pillar = new THREE.Mesh(pillarGeo, stoneMat);
      pillar.position.y = 2.1;
      pillar.receiveShadow = true;
      grp.add(pillar);

      for (let r = 0; r < 3; r++) {
        const ra = (r / 3) * Math.PI * 2 + rng() * 0.3;
        const mini = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.28, 0.24), stoneMat);
        mini.position.set(Math.cos(ra) * 1.28, 0.64, Math.sin(ra) * 1.28);
        mini.rotation.y = -ra;
        mini.rotation.z = 0.11;
        grp.add(mini);
      }

      const orb = new THREE.Mesh(orbGeo, already ? attunedOrbMat : unlitOrbMat);
      orb.position.y = 4.45;
      grp.add(orb);

      const beam = new THREE.Mesh(beamGeo, already ? attunedBeamMat : unlitBeamMat);
      beam.position.y = 15.5;
      grp.add(beam);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 2.25;
      grp.add(hitMesh);

      magicRoot.add(grp);
      const entry = {
        id,
        index: idx + 1,
        group: grp,
        orb,
        beam,
        hitMesh,
        attuned: already,
        worldPos: new THREE.Vector3(pt.x, gy + 2.2, pt.z),
        attunedOrbMat,
        attunedBeamMat
      };
      hitMesh.userData.waystoneEntry = entry;
      waystoneShrines.push(entry);
      waystoneHitMeshes.push(hitMesh);
    });
  }

  function attuneWaystoneShrine(entry) {
    if (!entry || entry.attuned) return false;
    entry.attuned = true;
    entry.orb.material = entry.attunedOrbMat;
    entry.beam.material = entry.attunedBeamMat;

    if (Array.isArray(collectedWaystoneIds) && !collectedWaystoneIds.includes(entry.id)) {
      collectedWaystoneIds.push(entry.id);
    }
    const count = Array.isArray(collectedWaystoneIds) ? collectedWaystoneIds.length : 1;
    storyState.waystonesAttuned = count;

    const goldGain = awardScaledGold(80);
    playerState.maxHealth = Math.min(750, (playerState.maxHealth || 100) + 5);
    playerState.health = playerState.maxHealth;

    if (spawnSparkBurst) spawnSparkBurst(entry.worldPos, 24, 0xffdf80, 1.65);
    if (audio && audio.playQuestFanfare) audio.playQuestFanfare();

    const isNo = getLang() === 'no';
    showFrontierToast(
      isNo
        ? `🗿 Eldgammel Veistein aktivert (${count}/${TOTAL_WAYSTONE_SHRINES})! +${goldGain} Gull, +5 Maks HP & +${count}% Veistein-kraft!`
        : `🗿 Ancient Waystone Attuned (${count}/${TOTAL_WAYSTONE_SHRINES})! +${goldGain} Gold, +5 Max HP & +${count}% Waystone Power!`,
      5.2
    );

    recordQuestKill(['sun_rune', 'waystone', 'treasure_any']);
    checkStoryProgression();
    saveCareerProgress();
    updateStatusUI();
    return true;
  }

  function checkBulletWaystoneHit(prevPos, currPos) {
    for (let i = 0; i < waystoneShrines.length; i++) {
      const ws = waystoneShrines[i];
      if (ws.attuned) continue;
      if (segmentPointDistance(prevPos, currPos, ws.worldPos) < 1.3) {
        attuneWaystoneShrine(ws);
        return true;
      }
    }
    return false;
  }

  function tryRayWaystoneInteraction(raycaster) {
    if (waystoneHitMeshes.length === 0) return false;
    const hits = raycaster.intersectObjects(waystoneHitMeshes, false);
    if (hits.length > 0 && hits[0].distance <= 9.0) {
      const ws = hits[0].object.userData.waystoneEntry;
      if (ws && !ws.attuned) {
        attuneWaystoneShrine(ws);
        return true;
      }
    }
    return false;
  }

  // ==========================================================================
  // 7. HOVEDLØKKE-OPPDATERING & RENDERING (0 PER-FRAME ALLOKERINGER)
  // ==========================================================================
  const tmpSunDir = new THREE.Vector3();

  function updateMagicalAtmosphere(dt, worldTime, nightAmount, bloodMoonBlend = 0, activeLightDir = null) {
    const px = playerRig.position.x;
    const py = playerRig.position.y;
    const pz = playerRig.position.z;
    const night = THREE.MathUtils.clamp(nightAmount, 0, 1);

    // Nordlys er subtilt i sør og trer tydeligere frem jo lenger nord mot høyfjellet man rir!
    const northFactor = THREE.MathUtils.clamp((-pz + 450) / 1450, 0.25, 1.0);
    auroraMesh.position.set(px, py + 205, pz);
    auroraUniforms.uTime.value = worldTime;
    auroraUniforms.uOpacity.value = Math.max(0, (night - 0.18) / 0.82) * 0.46 * northFactor;
    auroraUniforms.uBloodMoon.value = bloodMoonBlend;
    auroraMesh.visible = night > 0.18;

    if (activeLightDir) {
      tmpSunDir.copy(activeLightDir).normalize();
    } else {
      tmpSunDir.set(0.65, 0.24, 0.52).normalize();
    }
    waterUniforms.uSunDir.value.copy(tmpSunDir);
    waterUniforms.uTime.value = worldTime;
    waterUniforms.uNight.value = night;

    // Når ekte fotografisk HDRI-himmel (desert_sunset.hdr) er aktiv, inneholder himmelen allerede fysisk sol!
    const hasRealHDRI = Boolean(W.hdrState && W.hdrState.hasRealHDRI);
    const dayGlow = hasRealHDRI ? 0 : Math.max(0, 1.0 - night * 1.45);
    sunCoronaGroup.visible = dayGlow > 0.02;
    if (sunCoronaGroup.visible) {
      sunCoronaGroup.position.set(
        px + tmpSunDir.x * 460,
        py + Math.max(48, tmpSunDir.y * 460),
        pz + tmpSunDir.z * 460
      );
      sunInnerMat.opacity = dayGlow * 0.38;
      sunOuterMat.opacity = dayGlow * 0.16;
    }

    fireflyUniforms.uTime.value = worldTime;
    fireflyUniforms.uNight.value = night;
    fireflyUniforms.uPlayerPos.value.set(px, py, pz);

    if (magicRoot.userData.crysMat) {
      magicRoot.userData.crysMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.58, night);
    }

    for (let i = 0; i < mistRings.length; i++) {
      const m = mistRings[i];
      const a = m.angle + worldTime * m.speed;
      const mx = px + Math.cos(a) * m.dist;
      const mz = pz + Math.sin(a) * m.dist;
      const my = getTerrainBaseHeight(mx, mz) + 0.48 + Math.sin(worldTime * 0.65 + i) * 0.16;
      m.mesh.position.set(mx, my, mz);
      m.mesh.rotation.z = worldTime * 0.03 * (i % 2 === 0 ? 1 : -1);
      m.mat.color.setHex(night > 0.5 ? 0x8ab4d8 : 0xf7e4ca);
      m.mat.opacity = THREE.MathUtils.lerp(0.042, 0.095, night);
    }

    for (let i = 0; i < shootingStars.length; i++) {
      const st = shootingStars[i];
      if (!st.active) {
        if (night > 0.52) {
          st.timer -= dt;
          if (st.timer <= 0) {
            st.active = true;
            st.life = 0;
            st.maxLife = 0.85 + (i % 2) * 0.25;
            st.timer = 14 + i * 9.5;
            const ang = (worldTime * 1.7 + i * 2.4) % (Math.PI * 2);
            st.mesh.position.set(px + Math.cos(ang) * 310, py + 175 + i * 24, pz + Math.sin(ang) * 310);
            st.vx = -Math.sin(ang) * 195;
            st.vy = -52;
            st.vz = Math.cos(ang) * 195;
            st.mesh.rotation.set(0, Math.atan2(-st.vz, st.vx), -0.26);
            st.mesh.visible = true;
          }
        }
      } else {
        st.life += dt;
        const u = st.life / st.maxLife;
        if (u >= 1) {
          st.active = false;
          st.mesh.visible = false;
        } else {
          st.mesh.position.x += st.vx * dt;
          st.mesh.position.y += st.vy * dt;
          st.mesh.position.z += st.vz * dt;
          st.mat.opacity = Math.sin(u * Math.PI) * 0.85;
        }
      }
    }

    const wsVisSq = renderer.xr.isPresenting ? (160 * 160) : (280 * 280);
    for (let i = 0; i < waystoneShrines.length; i++) {
      const ws = waystoneShrines[i];
      const dx = px - ws.worldPos.x;
      const dz = pz - ws.worldPos.z;
      const dSq = dx * dx + dz * dz;
      const shouldShow = dSq < wsVisSq;
      if (ws.group.visible !== shouldShow) ws.group.visible = shouldShow;
      if (!shouldShow) continue;
      if (dSq < 150 * 150) {
        ws.orb.rotation.y += dt * 1.1;
        ws.orb.position.y = 4.45 + Math.sin(worldTime * 2.1 + i) * 0.11;
      }
      if (!ws.attuned && dSq < 12.2) {
        attuneWaystoneShrine(ws);
      }
    }

    if (composerReady && bloomPass && photorealGradePass) {
      bloomPass.strength = THREE.MathUtils.lerp(0.08, 0.22, night);
      photorealGradePass.uniforms.uNight.value = night;
      photorealGradePass.uniforms.uBloodMoon.value = bloodMoonBlend;
      photorealGradePass.uniforms.uTime.value = worldTime;
    }
  }

  function renderMagicalFrame() {
    if (
      renderer.xr.isPresenting ||
      !composerReady ||
      !composer ||
      (controlSettings && controlSettings.perfMode === 'fast')
    ) {
      renderer.render(scene, camera);
      return;
    }
    composer.render();
  }

  function drawWaystonesOnMinimap(minimapCtx, toRadar) {
    for (let i = 0; i < waystoneShrines.length; i++) {
      const ws = waystoneShrines[i];
      if (ws.attuned) continue;
      const pt = toRadar(ws.worldPos.x, ws.worldPos.z);
      if (pt.clamped) continue;
      minimapCtx.fillStyle = '#7ad6f5';
      minimapCtx.beginPath();
      minimapCtx.arc(pt.sx, pt.sy, 2.7, 0, Math.PI * 2);
      minimapCtx.fill();
    }
  }

  buildContinentOuterTerrain();
  buildSparklingFrontierRiversAndLakes();
  buildGPUFirefliesAndMinerals();
  buildMysticalWaystoneShrines();

  return {
    TOTAL_WAYSTONE_SHRINES,
    waystoneShrines,
    auroraMesh,
    composerReady: () => composerReady,
    onResize,
    checkBulletWaystoneHit,
    tryRayWaystoneInteraction,
    updateMagicalAtmosphere,
    renderMagicalFrame,
    drawWaystonesOnMinimap
  };
}

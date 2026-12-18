// 3D WebXR HRTF + DSP + Ekte Western-lydmotor (CC0/CC BY 4.0 lokale opptak + 0 ms synth-fallback)

const AUDIO_BASE_PATH = './assets/audio/';
const MAX_CONCURRENT_FETCHES = 4;
const WAVE_3_CONCURRENT_FETCHES = 2;
const MAX_ACTIVE_3D_VOICES = 14;
const TRANSIENT_SCAN_SECONDS = 0.35;
const TRANSIENT_THRESHOLD = 0.008;

const WAVE_1_CATALOG = {
  revolver: ['revolver_1.wav', 'revolver_2.wav', 'revolver_3.wav'],
  shotgun: ['shotgun_1.wav', 'shotgun_2.wav', 'shotgun_3.wav'],
  rifle: ['rifle_1.wav', 'rifle_2.wav', 'rifle_3.wav'],
  lever_cock: ['lever_cock_1.ogg', 'lever_cock_2.ogg'],
  hellfire: ['hellfire_1.wav', 'hellfire_2.wav'],
  bandit: ['bandit_1.wav', 'bandit_2.wav'],
  casing: ['casing_metal_1.ogg', 'casing_metal_2.ogg', 'casing_stone_1.ogg'],
  ricochet: ['ricochet_1.ogg', 'ricochet_2.ogg', 'ricochet_3.ogg'],
  bottle: ['bottle_break_1.ogg', 'bottle_break_2.ogg'],
  flesh: ['flesh_hit_1.ogg', 'flesh_hit_2.ogg', 'flesh_hit_3.ogg'],
  explosion: ['dynamite_explosion.ogg'],
  fuse: ['dynamite_fuse.ogg'],
  crossbow_whoosh: ['crossbow_whoosh_1.ogg'],
  crossbow_snap: ['crossbow_snap_1.ogg'],
  holster: ['weapon_holster.ogg']
};

const WAVE_2_CATALOG = {
  player_hurt: ['player_hurt_1.ogg', 'player_hurt_2.ogg'],
  player_death: ['player_death_1.ogg'],
  bear_roar: ['bear_roar_1.ogg'],
  monster_roar: ['monster_roar_1.ogg', 'monster_roar_2.ogg'],
  horse_neigh: ['horse_neigh_1.ogg', 'horse_neigh_2.ogg'],
  horse_gallop: ['horse_gallop_loop.ogg'],
  door_open: ['door_open.ogg'],
  door_close: ['door_close.ogg'],
  wood_blast: ['wood_blast.ogg'],
  step_dirt: ['step_dirt_1.ogg', 'step_dirt_2.ogg', 'step_dirt_3.ogg'],
  step_wood: ['step_wood_1.ogg', 'step_wood_2.ogg'],
  step_snow: ['step_snow_1.ogg'],
  step_land: ['step_land_dirt.ogg'],
  coin_drop: ['coin_drop.ogg'],
  coins_jingle: ['coins_jingle.ogg'],
  ui_select: ['ui_select.ogg'],
  ui_deny: ['ui_deny.ogg'],
  heal: ['heal_chime.ogg'],
  quest_fanfare: ['quest_guitar_pos_1.ogg', 'quest_guitar_pos_2.ogg'],
  upgrade: ['upgrade_stinger.ogg'],
  boss_victory: ['boss_victory.ogg']
};

const WAVE_3_CATALOG = {
  amb_day: ['amb_day_wind.ogg'],
  amb_night: ['amb_night_forest.ogg'],
  amb_river: ['amb_river_loop.ogg']
};

const GUITAR_NOTE_FILES = {
  E2: 'guitar_e2.ogg',
  G2: 'guitar_g2.ogg',
  A2: 'guitar_a2.ogg',
  C3: 'guitar_c3.ogg',
  D3: 'guitar_d3.ogg',
  E3: 'guitar_e3.ogg',
  G3: 'guitar_g3.ogg',
  B3: 'guitar_b3.ogg'
};

const LOOP_GROUPS = new Set(['amb_day', 'amb_night', 'amb_river', 'horse_gallop']);

const GUITAR_EXPLORE_PHRASES = [
  [
    { note: 'E2', delay: 0.0, gain: 0.85 },
    { note: 'B3', delay: 0.56, gain: 0.68 },
    { note: 'G3', delay: 1.12, gain: 0.74 },
    { note: 'E3', delay: 1.76, gain: 0.80 }
  ],
  [
    { note: 'A2', delay: 0.0, gain: 0.84 },
    { note: 'E3', delay: 0.50, gain: 0.72 },
    { note: 'C3', delay: 0.98, gain: 0.76 },
    { note: 'D3', delay: 1.54, gain: 0.72 },
    { note: 'E3', delay: 2.18, gain: 0.64 }
  ],
  [
    { note: 'G2', delay: 0.0, gain: 0.82 },
    { note: 'D3', delay: 0.54, gain: 0.74 },
    { note: 'B3', delay: 1.14, gain: 0.66 },
    { note: 'G3', delay: 1.84, gain: 0.60 }
  ],
  [
    { note: 'E2', delay: 0.0, gain: 0.88 },
    { note: 'G2', delay: 0.64, gain: 0.72 },
    { note: 'A2', delay: 1.26, gain: 0.75 },
    { note: 'G2', delay: 1.94, gain: 0.65 },
    { note: 'E2', delay: 2.68, gain: 0.78 }
  ]
];

const GUITAR_TENSION_PHRASES = [
  [
    { note: 'E2', delay: 0.0, gain: 0.95 },
    { note: 'G2', delay: 0.36, gain: 0.82 },
    { note: 'A2', delay: 0.72, gain: 0.86 },
    { note: 'B3', delay: 1.18, gain: 0.70 }
  ],
  [
    { note: 'E2', delay: 0.0, gain: 0.96 },
    { note: 'E2', delay: 0.34, gain: 0.72 },
    { note: 'G2', delay: 0.68, gain: 0.86 },
    { note: 'G3', delay: 1.10, gain: 0.74 }
  ],
  [
    { note: 'A2', delay: 0.0, gain: 0.92 },
    { note: 'G2', delay: 0.38, gain: 0.82 },
    { note: 'E2', delay: 0.76, gain: 0.95 },
    { note: 'B3', delay: 1.26, gain: 0.68 }
  ]
];

function isFiniteWorldPos(pos) {
  return Boolean(
    pos &&
    typeof pos.x === 'number' && Number.isFinite(pos.x) &&
    typeof pos.y === 'number' && Number.isFinite(pos.y) &&
    typeof pos.z === 'number' && Number.isFinite(pos.z)
  );
}

export function initWesternAudio(audioCtx, controllers, getNightAmount) {
  const safeGetNight = typeof getNightAmount === 'function' ? getNightAmount : () => 0;
  const safeControllers = Array.isArray(controllers) ? controllers : [];

  // --- Mastering & Bus-arkitektur ---
  const masterCompressor = audioCtx.createDynamicsCompressor();
  masterCompressor.threshold.value = -14;
  masterCompressor.knee.value = 14;
  masterCompressor.ratio.value = 5;
  masterCompressor.attack.value = 0.002;
  masterCompressor.release.value = 0.18;
  masterCompressor.connect(audioCtx.destination);

  const sfxDryBus = audioCtx.createGain();
  sfxDryBus.gain.value = 1.0;
  sfxDryBus.connect(masterCompressor);

  const reverbSendBus = audioCtx.createGain();
  reverbSendBus.gain.value = 1.0;

  // Eksportert sfxBus (bakoverkompatibel inngang med svak klangsend + tørr master)
  const sfxBus = audioCtx.createGain();
  sfxBus.gain.value = 1.0;
  sfxBus.connect(sfxDryBus);
  const legacyBusReverbSend = audioCtx.createGain();
  legacyBusReverbSend.gain.value = 0.22;
  sfxBus.connect(legacyBusReverbSend);
  legacyBusReverbSend.connect(reverbSendBus);

  // --- DSP Pilar 4: Sidechain Audio Ducking ---
  const ambienceDuckGain = audioCtx.createGain();
  ambienceDuckGain.gain.value = 1.0;
  ambienceDuckGain.connect(audioCtx.destination);

  const guitarDuckGain = audioCtx.createGain();
  guitarDuckGain.gain.value = 1.0;
  guitarDuckGain.connect(audioCtx.destination);

  const guitarReverbSend = audioCtx.createGain();
  guitarReverbSend.gain.value = 0.42;
  guitarDuckGain.connect(guitarReverbSend);
  guitarReverbSend.connect(reverbSendBus);

  function triggerSidechainDuck(depth = 0.56, releaseSec = 0.26) {
    const now = audioCtx.currentTime;
    const clampedDepth = Math.max(0.25, Math.min(0.95, depth));
    const tc = Math.max(0.03, releaseSec * 0.45);

    ambienceDuckGain.gain.cancelScheduledValues(now);
    ambienceDuckGain.gain.setValueAtTime(ambienceDuckGain.gain.value, now);
    ambienceDuckGain.gain.linearRampToValueAtTime(clampedDepth, now + 0.012);
    ambienceDuckGain.gain.setTargetAtTime(1.0, now + 0.03, tc);

    guitarDuckGain.gain.cancelScheduledValues(now);
    guitarDuckGain.gain.setValueAtTime(guitarDuckGain.gain.value, now);
    guitarDuckGain.gain.linearRampToValueAtTime(clampedDepth, now + 0.012);
    guitarDuckGain.gain.setTargetAtTime(1.0, now + 0.03, tc);
  }

  // --- DSP Pilar 3: Prosedyrelle Sone-Impulse Responses (genereres én gang ved init) ---
  function createZoneImpulseResponse(mode) {
    const sr = audioCtx.sampleRate || 48000;
    let duration = 0.42;
    if (mode === 'canyon') duration = 1.30;
    else if (mode === 'cave') duration = 2.20;

    const length = Math.max(128, Math.floor(sr * duration));
    const ir = audioCtx.createBuffer(2, length, sr);
    const chL = ir.getChannelData(0);
    const chR = ir.getChannelData(1);

    let lpL = 0;
    let lpR = 0;
    const lpAlpha = mode === 'wood' ? 0.45 : mode === 'canyon' ? 0.35 : 0.20;
    const decayRate = mode === 'wood' ? 11.2 : mode === 'canyon' ? 3.8 : 2.25;

    for (let i = 0; i < length; i++) {
      const t = i / sr;
      const env = Math.exp(-t * decayRate);
      const nL = (Math.random() * 2 - 1) * env;
      const nR = (Math.random() * 2 - 1) * env;
      lpL = lpL + lpAlpha * (nL - lpL);
      lpR = lpR + lpAlpha * (nR - lpR);
      chL[i] = lpL * (mode === 'canyon' ? 0.25 : 0.42);
      chR[i] = lpR * (mode === 'canyon' ? 0.25 : 0.42);
    }

    function addReflectionBurst(timeSec, widthSec, gainL, gainR, damping) {
      const center = Math.floor(timeSec * sr);
      const halfW = Math.max(8, Math.floor((widthSec * 0.5) * sr));
      let bLpL = 0;
      let bLpR = 0;
      for (let k = -halfW; k <= halfW; k++) {
        const idx = center + k;
        if (idx < 0 || idx >= length) continue;
        const win = 0.5 * (1 + Math.cos((Math.PI * k) / halfW));
        const rL = (Math.random() * 2 - 1) * win;
        const rR = (Math.random() * 2 - 1) * win;
        bLpL = bLpL + damping * (rL - bLpL);
        bLpR = bLpR + damping * (rR - bLpR);
        chL[idx] += bLpL * gainL;
        chR[idx] += bLpR * gainR;
      }
    }

    if (mode === 'wood') {
      addReflectionBurst(0.014, 0.008, 0.55, 0.40, 0.52);
      addReflectionBurst(0.029, 0.012, 0.36, 0.50, 0.45);
      addReflectionBurst(0.048, 0.016, 0.22, 0.24, 0.38);
    } else if (mode === 'canyon') {
      addReflectionBurst(0.135, 0.026, 0.52, 0.34, 0.38);
      addReflectionBurst(0.265, 0.036, 0.26, 0.40, 0.30);
      addReflectionBurst(0.440, 0.045, 0.14, 0.12, 0.22);
    } else if (mode === 'cave') {
      addReflectionBurst(0.022, 0.014, 0.46, 0.38, 0.30);
      addReflectionBurst(0.051, 0.024, 0.34, 0.42, 0.24);
      addReflectionBurst(0.092, 0.032, 0.25, 0.28, 0.18);
    }

    let peak = 0;
    for (let i = 0; i < length; i++) {
      const aL = Math.abs(chL[i]);
      const aR = Math.abs(chR[i]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
    }
    if (peak > 0.0001) {
      const targetPeak = mode === 'wood' ? 0.48 : mode === 'canyon' ? 0.42 : 0.40;
      const scale = targetPeak / peak;
      for (let i = 0; i < length; i++) {
        chL[i] *= scale;
        chR[i] *= scale;
      }
    }
    return ir;
  }

  const woodRoomConvolver = audioCtx.createConvolver();
  woodRoomConvolver.buffer = createZoneImpulseResponse('wood');
  const woodWetGain = audioCtx.createGain();
  woodWetGain.gain.value = 0.02;
  reverbSendBus.connect(woodRoomConvolver);
  woodRoomConvolver.connect(woodWetGain);
  woodWetGain.connect(masterCompressor);

  const canyonConvolver = audioCtx.createConvolver();
  canyonConvolver.buffer = createZoneImpulseResponse('canyon');
  const canyonWetGain = audioCtx.createGain();
  canyonWetGain.gain.value = 0.22;
  reverbSendBus.connect(canyonConvolver);
  canyonConvolver.connect(canyonWetGain);
  canyonWetGain.connect(masterCompressor);

  const caveConvolver = audioCtx.createConvolver();
  caveConvolver.buffer = createZoneImpulseResponse('cave');
  const caveWetGain = audioCtx.createGain();
  caveWetGain.gain.value = 0.0;
  reverbSendBus.connect(caveConvolver);
  caveConvolver.connect(caveWetGain);
  caveWetGain.connect(masterCompressor);

  let currentReverbZone = 'canyon';
  let lastTargetWood = 0.02;
  let lastTargetCanyon = 0.22;
  let lastTargetCave = 0.0;

  function updateZoneReverbMix(playerX = 0, playerY = 0, playerZ = 0, isIndoors = false) {
    const x = Number.isFinite(playerX) ? playerX : 0;
    const y = Number.isFinite(playerY) ? playerY : 0;
    const z = Number.isFinite(playerZ) ? playerZ : 0;

    const inDeepMine = x > 136 && x < 186 && Math.abs(z + 1.5) < 12 && y < 1.2;
    const inCatacombs = y < -1.5;

    let targetWood = 0.02;
    let targetCanyon = 0.20;
    let targetCave = 0.0;
    let zone = 'canyon';

    if (inCatacombs || inDeepMine) {
      zone = 'cave';
      targetWood = 0.01;
      targetCanyon = 0.04;
      targetCave = 0.36;
    } else if (isIndoors) {
      zone = 'wood';
      targetWood = 0.28;
      targetCanyon = 0.04;
      targetCave = 0.0;
    } else {
      const inCrimsonCanyon = x > 65 && x < 145 && Math.abs(z) < 42;
      const inBrimstone = Math.hypot(x - 410, z - 390) < 65;
      zone = inCrimsonCanyon || inBrimstone ? 'canyon_deep' : 'canyon';
      targetWood = 0.02;
      targetCanyon = inCrimsonCanyon || inBrimstone ? 0.29 : 0.20;
      targetCave = 0.0;
    }

    currentReverbZone = zone;
    if (
      Math.abs(targetWood - lastTargetWood) < 0.01 &&
      Math.abs(targetCanyon - lastTargetCanyon) < 0.01 &&
      Math.abs(targetCave - lastTargetCave) < 0.01
    ) {
      return;
    }
    lastTargetWood = targetWood;
    lastTargetCanyon = targetCanyon;
    lastTargetCave = targetCave;

    const now = audioCtx.currentTime;
    woodWetGain.gain.setTargetAtTime(targetWood, now, 0.22);
    canyonWetGain.gain.setTargetAtTime(targetCanyon, now, 0.22);
    caveWetGain.gain.setTargetAtTime(targetCave, now, 0.25);
  }

  // --- WebXR 3D Listener (0-allokering fra camera.matrixWorld.elements) ---
  function setSpatialListenerFromMatrix(elements) {
    if (!elements || elements.length < 15) return;
    const lx = elements[12];
    const ly = elements[13];
    const lz = elements[14];
    if (!Number.isFinite(lx) || !Number.isFinite(ly) || !Number.isFinite(lz)) return;

    let fx = -elements[8];
    let fy = -elements[9];
    let fz = -elements[10];
    const fLen = Math.hypot(fx, fy, fz);
    if (fLen > 0.0001) {
      fx /= fLen;
      fy /= fLen;
      fz /= fLen;
    } else {
      fx = 0;
      fy = 0;
      fz = -1;
    }

    let ux = elements[4];
    let uy = elements[5];
    let uz = elements[6];
    const uLen = Math.hypot(ux, uy, uz);
    if (uLen > 0.0001) {
      ux /= uLen;
      uy /= uLen;
      uz /= uLen;
    } else {
      ux = 0;
      uy = 1;
      uz = 0;
    }

    const listener = audioCtx.listener;
    if (!listener) return;

    if (listener.positionX && listener.forwardX && listener.upX) {
      listener.positionX.value = lx;
      listener.positionY.value = ly;
      listener.positionZ.value = lz;
      listener.forwardX.value = fx;
      listener.forwardY.value = fy;
      listener.forwardZ.value = fz;
      listener.upX.value = ux;
      listener.upY.value = uy;
      listener.upZ.value = uz;
    } else {
      if (typeof listener.setPosition === 'function') {
        listener.setPosition(lx, ly, lz);
      }
      if (typeof listener.setOrientation === 'function') {
        listener.setOrientation(fx, fy, fz, ux, uy, uz);
      }
    }
  }

  // --- Sample-bank + DSP Pilar 1 (0.0 ms Start-Latens) + Hoofbeat-ekstraksjon ---
  const sampleBank = {};
  const guitarNoteEntries = {};
  const lastVariantIndex = new Map();
  let wave1LoadedCount = 0;
  let wave1TotalCount = 0;
  let wave2LoadedCount = 0;
  let wave2TotalCount = 0;
  let wave3LoadedCount = 0;
  let wave3TotalCount = 0;
  let wave1Finished = false;
  let wave2Finished = false;
  let wave3Finished = false;

  function findBufferTransientOffset(buffer, threshold = TRANSIENT_THRESHOLD) {
    if (!buffer || buffer.length === 0 || buffer.numberOfChannels === 0) return 0;
    const ch = buffer.getChannelData(0);
    const scanLimit = Math.min(ch.length, Math.floor(buffer.sampleRate * TRANSIENT_SCAN_SECONDS));
    for (let i = 0; i < scanLimit; i++) {
      if (Math.abs(ch[i]) >= threshold) {
        return Math.max(0, (i - 8) / buffer.sampleRate);
      }
    }
    return 0;
  }

  function extractHoofbeatSlices(buffer) {
    if (!buffer || buffer.length < 1024) return;
    const sr = buffer.sampleRate || 44100;
    const ch0 = buffer.getChannelData(0);
    const sliceLen = Math.min(buffer.length, Math.floor(sr * 0.14));
    const minGap = Math.floor(sr * 0.18);
    const hop = Math.max(1, Math.floor(sr * 0.005));

    // Finn lokale RMS/peak-kandidater
    const candidates = [];
    for (let i = 0; i < buffer.length - sliceLen; i += hop) {
      let peak = 0;
      const winEnd = Math.min(buffer.length, i + Math.floor(sr * 0.025));
      for (let j = i; j < winEnd; j++) {
        const a = Math.abs(ch0[j]);
        if (a > peak) peak = a;
      }
      if (peak > 0.05) {
        candidates.push({ index: i, peak });
      }
    }
    candidates.sort((a, b) => b.peak - a.peak);

    const chosen = [];
    for (let c = 0; c < candidates.length && chosen.length < 4; c++) {
      const candIdx = candidates[c].index;
      let tooClose = false;
      for (let k = 0; k < chosen.length; k++) {
        if (Math.abs(chosen[k] - candIdx) < minGap) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) chosen.push(candIdx);
    }

    while (chosen.length < 4) {
      const fallbackIdx = Math.floor(((chosen.length + 0.5) / 4) * Math.max(1, buffer.length - sliceLen));
      chosen.push(fallbackIdx);
    }

    const fadeInSamples = Math.max(4, Math.floor(sr * 0.004));
    const fadeOutSamples = Math.max(16, Math.floor(sr * 0.025));
    const prePad = Math.floor(sr * 0.005);

    const slices = [];
    for (let s = 0; s < chosen.length; s++) {
      const start = Math.max(0, Math.min(buffer.length - sliceLen, chosen[s] - prePad));
      const sliceBuf = audioCtx.createBuffer(1, sliceLen, sr);
      const out = sliceBuf.getChannelData(0);

      let maxAbs = 0;
      for (let i = 0; i < sliceLen; i++) {
        let sample = ch0[start + i];
        if (i < fadeInSamples) {
          sample *= i / fadeInSamples;
        } else if (i >= sliceLen - fadeOutSamples) {
          const rem = (sliceLen - 1 - i) / fadeOutSamples;
          sample *= 0.5 * (1 - Math.cos(Math.PI * Math.max(0, rem)));
        }
        out[i] = sample;
        const a = Math.abs(sample);
        if (a > maxAbs) maxAbs = a;
      }

      if (maxAbs > 0.001) {
        const norm = 0.85 / maxAbs;
        for (let i = 0; i < sliceLen; i++) out[i] *= norm;
      }
      slices.push({ buffer: sliceBuf, trimOffset: 0 });
    }
    sampleBank.hoof_single = slices;
  }

  function decodeAudioCompat(arrayBuffer) {
    return new Promise((resolve, reject) => {
      try {
        const maybePromise = audioCtx.decodeAudioData(arrayBuffer, resolve, reject);
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {});
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  async function loadSingleAudioEntry(groupName, filename, noteKey = null) {
    if (typeof fetch !== 'function') return false;
    const url = AUDIO_BASE_PATH + filename;
    try {
      const res = await fetch(url);
      if (!res || !res.ok) return false;
      const arrayBuffer = await res.arrayBuffer();
      const buffer = await decodeAudioCompat(arrayBuffer);
      if (!buffer) return false;

      const trimOffset = LOOP_GROUPS.has(groupName) ? 0 : findBufferTransientOffset(buffer);
      const entry = { buffer, trimOffset };

      if (noteKey) {
        guitarNoteEntries[noteKey] = entry;
      } else {
        if (!sampleBank[groupName]) sampleBank[groupName] = [];
        sampleBank[groupName].push(entry);
        if (groupName === 'horse_gallop') {
          extractHoofbeatSlices(buffer);
        }
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  async function runBoundedQueue(tasks, concurrency) {
    let cursor = 0;
    async function worker() {
      while (cursor < tasks.length) {
        const idx = cursor++;
        await tasks[idx]();
      }
    }
    const workers = [];
    const count = Math.min(concurrency, tasks.length);
    for (let i = 0; i < count; i++) workers.push(worker());
    await Promise.all(workers);
  }

  function startAssetPipeline() {
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      wave1Finished = true;
      wave2Finished = true;
      wave3Finished = true;
      return;
    }

    function buildCatalogTasks(catalog, onLoaded) {
      const tasks = [];
      let total = 0;
      for (const [group, files] of Object.entries(catalog)) {
        sampleBank[group] = [];
        for (const file of files) {
          total++;
          tasks.push(async () => {
            const ok = await loadSingleAudioEntry(group, file, null);
            if (ok) onLoaded();
          });
        }
      }
      return { tasks, total };
    }

    const w1 = buildCatalogTasks(WAVE_1_CATALOG, () => { wave1LoadedCount++; });
    wave1TotalCount = w1.total;
    const wave1Tasks = w1.tasks;

    const w2 = buildCatalogTasks(WAVE_2_CATALOG, () => { wave2LoadedCount++; });
    wave2TotalCount = w2.total;
    const wave2Tasks = w2.tasks;
    for (const [noteKey, file] of Object.entries(GUITAR_NOTE_FILES)) {
      wave2TotalCount++;
      wave2Tasks.push(async () => {
        const ok = await loadSingleAudioEntry('guitar_notes', file, noteKey);
        if (ok) wave2LoadedCount++;
      });
    }

    const w3 = buildCatalogTasks(WAVE_3_CATALOG, () => { wave3LoadedCount++; });
    wave3TotalCount = w3.total;
    const wave3Tasks = w3.tasks;

    runBoundedQueue(wave1Tasks, MAX_CONCURRENT_FETCHES)
      .then(() => {
        wave1Finished = true;
        return runBoundedQueue(wave2Tasks, MAX_CONCURRENT_FETCHES);
      })
      .then(() => {
        wave2Finished = true;
        return runBoundedQueue(wave3Tasks, WAVE_3_CONCURRENT_FETCHES);
      })
      .then(() => {
        wave3Finished = true;
      })
      .catch(() => {
        wave1Finished = true;
        wave2Finished = true;
        wave3Finished = true;
      });
  }

  startAssetPipeline();

  // --- DSP Pilar 2: Ikke-repeterende variantvalg + pitch/gain-variasjon ---
  function pickVariant(groupName) {
    const list = sampleBank[groupName];
    if (!list || list.length === 0) return null;
    if (list.length === 1) return list[0];

    const lastIdx = lastVariantIndex.has(groupName) ? lastVariantIndex.get(groupName) : -1;
    let idx = Math.floor(Math.random() * list.length);
    if (idx === lastIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    }
    lastVariantIndex.set(groupName, idx);
    return list[idx];
  }

  // --- Aktiv 3D-stemmestyring (Maks 14 samtidige 3D-stemmer, 0 nodelekkasje) ---
  const activeSpatialVoices = new Set();

  function createSpatialVoiceHandle(worldPos, options = {}) {
    const refDistance = options.refDistance || 4.5;
    const maxDistance = options.maxDistance || 160;
    const rolloffFactor = options.rolloffFactor || 1.15;
    const reverbSend = options.reverbSend !== undefined ? options.reverbSend : 0.25;

    if (activeSpatialVoices.size >= MAX_ACTIVE_3D_VOICES) {
      const oldest = activeSpatialVoices.values().next().value;
      if (oldest) oldest.cleanup(true);
    }

    const panner = audioCtx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = refDistance;
    panner.maxDistance = maxDistance;
    panner.rolloffFactor = rolloffFactor;

    if (panner.positionX) {
      panner.positionX.value = worldPos.x;
      panner.positionY.value = worldPos.y;
      panner.positionZ.value = worldPos.z;
    } else if (typeof panner.setPosition === 'function') {
      panner.setPosition(worldPos.x, worldPos.y, worldPos.z);
    }

    const dryGain = audioCtx.createGain();
    dryGain.gain.value = 1.0;
    panner.connect(dryGain);
    dryGain.connect(sfxDryBus);

    let wetSendGain = null;
    if (reverbSend > 0) {
      wetSendGain = audioCtx.createGain();
      wetSendGain.gain.value = reverbSend;
      panner.connect(wetSendGain);
      wetSendGain.connect(reverbSendBus);
    }

    const sources = [];
    let cleaned = false;

    const handle = {
      input: panner,
      registerSource(src) {
        sources.push(src);
      },
      cleanup(stopSources = false) {
        if (cleaned) return;
        cleaned = true;
        activeSpatialVoices.delete(handle);
        if (stopSources) {
          for (let i = 0; i < sources.length; i++) {
            try {
              sources[i].stop();
            } catch (_e) {
              // Allerede stoppet
            }
          }
        }
        for (let i = 0; i < sources.length; i++) {
          try {
            sources[i].disconnect();
          } catch (_e) {
            // Ignorer
          }
        }
        try {
          panner.disconnect();
        } catch (_e) {}
        try {
          dryGain.disconnect();
        } catch (_e) {}
        if (wetSendGain) {
          try {
            wetSendGain.disconnect();
          } catch (_e) {}
        }
      }
    };

    activeSpatialVoices.add(handle);
    return handle;
  }

  function playSampleGroup(groupName, options = {}) {
    const entry = pickVariant(groupName);
    if (!entry || !entry.buffer) return false;

    const now = audioCtx.currentTime;
    const when = now + (options.delay || 0);
    const baseGain = options.gain !== undefined ? options.gain : 0.85;
    const gainJitter = options.gainJitter !== undefined ? options.gainJitter : 0.06;
    const minRate = options.minRate !== undefined ? options.minRate : 0.94;
    const maxRate = options.maxRate !== undefined ? options.maxRate : 1.06;
    const reverbSend = options.reverbSend !== undefined ? options.reverbSend : 0.24;

    const src = audioCtx.createBufferSource();
    src.buffer = entry.buffer;
    const rate = minRate + Math.random() * (maxRate - minRate);
    src.playbackRate.setValueAtTime(rate, when);

    const vGain = audioCtx.createGain();
    const gScale = (1 - gainJitter) + Math.random() * (gainJitter * 2);
    vGain.gain.setValueAtTime(Math.max(0.001, baseGain * gScale), when);

    src.connect(vGain);

    let spatialHandle = null;
    let wetNode = null;
    if (isFiniteWorldPos(options.worldPos)) {
      spatialHandle = createSpatialVoiceHandle(options.worldPos, {
        refDistance: options.refDistance || 4.5,
        maxDistance: options.maxDistance || 160,
        rolloffFactor: options.rolloffFactor || 1.15,
        reverbSend
      });
      spatialHandle.registerSource(src);
      vGain.connect(spatialHandle.input);
    } else {
      vGain.connect(sfxDryBus);
      if (reverbSend > 0) {
        wetNode = audioCtx.createGain();
        wetNode.gain.value = reverbSend;
        vGain.connect(wetNode);
        wetNode.connect(reverbSendBus);
      }
    }

    src.onended = () => {
      try {
        src.disconnect();
      } catch (_e) {}
      try {
        vGain.disconnect();
      } catch (_e) {}
      if (wetNode) {
        try {
          wetNode.disconnect();
        } catch (_e) {}
      }
      if (spatialHandle) {
        spatialHandle.cleanup(false);
      }
    };

    src.start(when, entry.trimOffset || 0);
    return true;
  }

  function ensureAudioRunning() {
    if (audioCtx.state === 'suspended') {
      const p = audioCtx.resume();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  // --- Syntetisk 0 ms fallback-buffer (brukes kun før ekte WAV/OGG er ferdig lastet) ---
  let gunNoiseBuffer = null;

  function getGunNoiseBuffer() {
    if (gunNoiseBuffer) return gunNoiseBuffer;
    const length = Math.floor(audioCtx.sampleRate * 0.5);
    gunNoiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = gunNoiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2);
    }
    return gunNoiseBuffer;
  }

  function getSpatialTarget(worldPos, options) {
    if (!isFiniteWorldPos(worldPos)) {
      return { dest: sfxBus, handle: null };
    }
    const handle = createSpatialVoiceHandle(worldPos, options);
    return { dest: handle.input, handle };
  }

  function scheduleHandleCleanup(handle, delayMs, ...srcs) {
    if (!handle) return;
    for (let i = 0; i < srcs.length; i++) {
      if (srcs[i]) handle.registerSource(srcs[i]);
    }
    setTimeout(() => handle.cleanup(false), Math.max(80, delayMs));
  }

  // --- Våpen & Kampskyting ---
  function playGunshot() {
    ensureAudioRunning();
    triggerSidechainDuck(0.56, 0.24);
    const now = audioCtx.currentTime;

    if (playSampleGroup('revolver', { gain: 0.92, minRate: 0.94, maxRate: 1.06, reverbSend: 0.30 })) {
      // Subtil mekanisk hane-klikk for taktil VR-respons
      const click = audioCtx.createOscillator();
      click.type = 'triangle';
      click.frequency.setValueAtTime(1950, now);
      click.frequency.exponentialRampToValueAtTime(420, now + 0.028);
      const cg = audioCtx.createGain();
      cg.gain.setValueAtTime(0.08, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      click.connect(cg);
      cg.connect(sfxDryBus);
      click.onended = () => {
        try { click.disconnect(); cg.disconnect(); } catch (_e) {}
      };
      click.start(now);
      click.stop(now + 0.035);
      return;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = getGunNoiseBuffer();
    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(5200, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(700, now + 0.28);
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.85, now + 0.004);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(sfxBus);
    noise.start(now);
    noise.stop(now + 0.5);

    const boom = audioCtx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(140, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    const boomGain = audioCtx.createGain();
    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.exponentialRampToValueAtTime(0.8, now + 0.008);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    boom.connect(boomGain);
    boomGain.connect(sfxBus);
    boom.start(now);
    boom.stop(now + 0.55);

    const crack = audioCtx.createOscillator();
    crack.type = 'square';
    crack.frequency.setValueAtTime(1800, now);
    crack.frequency.exponentialRampToValueAtTime(320, now + 0.05);
    const crackGain = audioCtx.createGain();
    crackGain.gain.setValueAtTime(0.22, now);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    crack.connect(crackGain);
    crackGain.connect(sfxBus);
    crack.start(now);
    crack.stop(now + 0.08);
  }

  function playShotgunSound() {
    ensureAudioRunning();
    triggerSidechainDuck(0.48, 0.30);
    const now = audioCtx.currentTime;

    if (playSampleGroup('shotgun', { gain: 1.0, minRate: 0.94, maxRate: 1.04, reverbSend: 0.36 })) {
      return;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = getGunNoiseBuffer();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.44);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(1.0, now + 0.004);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(sfxBus);
    noise.start(now);
    noise.stop(now + 0.49);

    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(175, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.34);
    const sGain = audioCtx.createGain();
    sGain.gain.setValueAtTime(0.95, now);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    sub.connect(sGain);
    sGain.connect(sfxBus);
    sub.start(now);
    sub.stop(now + 0.45);
  }

  function playRifleSound() {
    ensureAudioRunning();
    triggerSidechainDuck(0.52, 0.27);
    const now = audioCtx.currentTime;

    if (playSampleGroup('rifle', { gain: 0.96, minRate: 0.95, maxRate: 1.05, reverbSend: 0.34 })) {
      // Ekte Winchester lever-action ladegrep ved t + 0.22 s
      if (!playSampleGroup('lever_cock', { delay: 0.22, gain: 0.52, minRate: 0.96, maxRate: 1.05, reverbSend: 0.14 })) {
        [0.20, 0.29].forEach((offset, idx) => {
          const lever = audioCtx.createOscillator();
          lever.type = 'triangle';
          lever.frequency.setValueAtTime(idx === 0 ? 1150 : 1520, now + offset);
          lever.frequency.exponentialRampToValueAtTime(420, now + offset + 0.045);
          const lGain = audioCtx.createGain();
          lGain.gain.setValueAtTime(0.09, now + offset);
          lGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.05);
          lever.connect(lGain);
          lGain.connect(sfxDryBus);
          lever.start(now + offset);
          lever.stop(now + offset + 0.06);
        });
      }
      return;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = getGunNoiseBuffer();
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2400, now);
    hp.Q.value = 0.7;
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.82, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(sfxBus);
    noise.start(now);
    noise.stop(now + 0.26);

    const crack = audioCtx.createOscillator();
    crack.type = 'sawtooth';
    crack.frequency.setValueAtTime(2650, now);
    crack.frequency.exponentialRampToValueAtTime(280, now + 0.075);
    const cGain = audioCtx.createGain();
    cGain.gain.setValueAtTime(0.32, now);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    crack.connect(cGain);
    cGain.connect(sfxBus);
    crack.start(now);
    crack.stop(now + 0.095);

    [0.19, 0.28].forEach((offset, idx) => {
      const lever = audioCtx.createOscillator();
      lever.type = 'triangle';
      lever.frequency.setValueAtTime(idx === 0 ? 1150 : 1520, now + offset);
      lever.frequency.exponentialRampToValueAtTime(420, now + offset + 0.045);
      const lGain = audioCtx.createGain();
      lGain.gain.setValueAtTime(0.11, now + offset);
      lGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.05);
      lever.connect(lGain);
      lGain.connect(sfxBus);
      lever.start(now + offset);
      lever.stop(now + offset + 0.06);
    });
  }

  function playCrossbowSound() {
    ensureAudioRunning();
    const playedSnap = playSampleGroup('crossbow_snap', { gain: 0.72, minRate: 0.95, maxRate: 1.06, reverbSend: 0.16 });
    const playedWhoosh = playSampleGroup('crossbow_whoosh', { delay: 0.015, gain: 0.65, minRate: 0.94, maxRate: 1.07, reverbSend: 0.18 });
    if (playedSnap || playedWhoosh) return;

    const now = audioCtx.currentTime;
    const twang = audioCtx.createOscillator();
    twang.type = 'triangle';
    twang.frequency.setValueAtTime(210, now);
    twang.frequency.exponentialRampToValueAtTime(88, now + 0.16);
    const tGain = audioCtx.createGain();
    tGain.gain.setValueAtTime(0.38, now);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    twang.connect(tGain);
    tGain.connect(sfxBus);
    twang.start(now);
    twang.stop(now + 0.2);

    [1760, 2637].forEach((freq, i) => {
      const silver = audioCtx.createOscillator();
      silver.type = 'sine';
      silver.frequency.setValueAtTime(freq, now + i * 0.02);
      silver.frequency.exponentialRampToValueAtTime(freq * 0.85, now + 0.24);
      const sGain = audioCtx.createGain();
      sGain.gain.setValueAtTime(0.13, now + i * 0.02);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      silver.connect(sGain);
      sGain.connect(sfxBus);
      silver.start(now + i * 0.02);
      silver.stop(now + 0.27);
    });
  }

  function playHellfireSound() {
    ensureAudioRunning();
    triggerSidechainDuck(0.60, 0.20);
    if (playSampleGroup('hellfire', { gain: 0.82, minRate: 0.93, maxRate: 1.08, reverbSend: 0.28 })) {
      return;
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.085);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(g);
    g.connect(sfxBus);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playBanditShotSound(worldPos) {
    ensureAudioRunning();
    triggerSidechainDuck(0.72, 0.18);
    if (playSampleGroup('bandit', {
      worldPos,
      gain: 0.78,
      minRate: 0.92,
      maxRate: 1.08,
      refDistance: 9.0,
      maxDistance: 160,
      rolloffFactor: 0.95,
      reverbSend: 0.32
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 9.0, rolloffFactor: 0.95 });

    const noise = audioCtx.createBufferSource();
    noise.buffer = getGunNoiseBuffer();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.Q.value = 0.8;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
    noise.stop(now + 0.2);

    const thump = audioCtx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(90, now);
    thump.frequency.exponentialRampToValueAtTime(40, now + 0.16);
    const thumpGain = audioCtx.createGain();
    thumpGain.gain.setValueAtTime(0.18, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    thump.connect(thumpGain);
    thumpGain.connect(dest);
    thump.start(now);
    thump.stop(now + 0.2);

    scheduleHandleCleanup(handle, 240, noise, thump);
  }

  // --- Eksplosjoner, Dynamitt & Treff (3D HRTF) ---
  function playDynamiteThrowSound(worldPos) {
    ensureAudioRunning();
    if (playSampleGroup('fuse', {
      worldPos,
      gain: 0.55,
      minRate: 0.95,
      maxRate: 1.06,
      refDistance: 4.5,
      reverbSend: 0.18
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 4.5 });
    const hiss = audioCtx.createBufferSource();
    hiss.buffer = getGunNoiseBuffer();
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4800, now);
    bp.Q.value = 1.8;
    const hGain = audioCtx.createGain();
    hGain.gain.setValueAtTime(0.18, now);
    hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    hiss.connect(bp);
    bp.connect(hGain);
    hGain.connect(dest);
    hiss.start(now);
    hiss.stop(now + 0.48);
    scheduleHandleCleanup(handle, 520, hiss);
  }

  function playExplosionSound(worldPos) {
    ensureAudioRunning();
    triggerSidechainDuck(0.45, 0.36);
    const now = audioCtx.currentTime;

    if (playSampleGroup('explosion', {
      worldPos,
      gain: 1.0,
      minRate: 0.92,
      maxRate: 1.05,
      refDistance: 10.5,
      maxDistance: 160,
      rolloffFactor: 0.90,
      reverbSend: 0.42
    })) {
      return;
    }

    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 10.5, rolloffFactor: 0.90 });

    const blast = audioCtx.createBufferSource();
    blast.buffer = getGunNoiseBuffer();
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.48);
    const bGain = audioCtx.createGain();
    bGain.gain.setValueAtTime(0.0001, now);
    bGain.gain.exponentialRampToValueAtTime(1.0, now + 0.008);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.49);
    blast.connect(lp);
    lp.connect(bGain);
    bGain.connect(dest);
    blast.start(now);
    blast.stop(now + 0.5);

    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(20, now + 0.78);
    const sGain = audioCtx.createGain();
    sGain.gain.setValueAtTime(1.0, now);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    sub.connect(sGain);
    sGain.connect(dest);
    sub.start(now);
    sub.stop(now + 0.88);
    scheduleHandleCleanup(handle, 920, blast, sub);
  }

  function playBarricadeBlastSound(worldPos) {
    playExplosionSound(worldPos);
    ensureAudioRunning();

    if (playSampleGroup('wood_blast', {
      worldPos,
      delay: 0.04,
      gain: 0.85,
      minRate: 0.92,
      maxRate: 1.06,
      refDistance: 9.0,
      reverbSend: 0.34
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 9.0 });
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(160, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
    g.gain.setValueAtTime(0.22, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    osc.connect(g);
    g.connect(dest);
    osc.start(now + 0.04);
    osc.stop(now + 0.32);
    scheduleHandleCleanup(handle, 380, osc);
  }

  function playBottleHit(worldPos) {
    if (audioCtx.state === 'suspended') return;
    if (playSampleGroup('bottle', {
      worldPos,
      gain: 0.65,
      minRate: 0.92,
      maxRate: 1.12,
      refDistance: 4.5,
      reverbSend: 0.26
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 4.5 });
    const ping = audioCtx.createOscillator();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(1400 + Math.random() * 500, now);
    ping.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    const pingGain = audioCtx.createGain();
    pingGain.gain.setValueAtTime(0.0001, now);
    pingGain.gain.exponentialRampToValueAtTime(0.16, now + 0.005);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    ping.connect(pingGain);
    pingGain.connect(dest);
    ping.start(now);
    ping.stop(now + 0.2);
    scheduleHandleCleanup(handle, 240, ping);
  }

  function playRockRicochetSound(worldPos) {
    if (audioCtx.state === 'suspended') return;
    if (playSampleGroup('ricochet', {
      worldPos,
      gain: 0.56,
      minRate: 0.90,
      maxRate: 1.14,
      refDistance: 5.5,
      reverbSend: 0.34
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 5.5 });
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    const f0 = 1750 + Math.random() * 650;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.16);
    scheduleHandleCleanup(handle, 200, osc);
  }

  function playFleshHitSound(worldPos) {
    ensureAudioRunning();
    if (playSampleGroup('flesh', {
      worldPos,
      gain: 0.62,
      minRate: 0.92,
      maxRate: 1.08,
      refDistance: 5.0,
      reverbSend: 0.14
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 5.0 });
    const noise = audioCtx.createBufferSource();
    noise.buffer = getGunNoiseBuffer();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(250, now + 0.09);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
    noise.stop(now + 0.11);
    scheduleHandleCleanup(handle, 160, noise);
  }

  function playCasingClinkSound(worldPos) {
    ensureAudioRunning();
    if (playSampleGroup('casing', {
      worldPos,
      gain: 0.28,
      minRate: 0.93,
      maxRate: 1.12,
      refDistance: 2.5,
      reverbSend: 0.18
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 2.5 });
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3400 + Math.random() * 650, now);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.04);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.05);
    scheduleHandleCleanup(handle, 100, osc);
  }

  // --- Spiller, Rovdyr, Monstre & Hest ---
  function playPlayerHitSound() {
    ensureAudioRunning();
    triggerSidechainDuck(0.64, 0.20);
    if (playSampleGroup('player_hurt', { gain: 0.78, minRate: 0.94, maxRate: 1.06, reverbSend: 0.12 })) {
      return;
    }

    const now = audioCtx.currentTime;
    const thud = audioCtx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    const thudGain = audioCtx.createGain();
    thudGain.gain.setValueAtTime(0.55, now);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    thud.connect(thudGain);
    thudGain.connect(sfxBus);
    thud.start(now);
    thud.stop(now + 0.27);

    const noise = audioCtx.createBufferSource();
    noise.buffer = getGunNoiseBuffer();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.12);
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(sfxBus);
    noise.start(now);
    noise.stop(now + 0.16);
  }

  function playPlayerDeathSound() {
    ensureAudioRunning();
    triggerSidechainDuck(0.40, 0.45);
    if (playSampleGroup('player_death', { gain: 0.88, minRate: 0.96, maxRate: 1.03, reverbSend: 0.35 })) {
      return;
    }

    const now = audioCtx.currentTime;
    const low = audioCtx.createOscillator();
    low.type = 'sawtooth';
    low.frequency.setValueAtTime(95, now);
    low.frequency.exponentialRampToValueAtTime(24, now + 1.0);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 1.0);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    low.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    low.start(now);
    low.stop(now + 1.15);

    const rumble = audioCtx.createBufferSource();
    rumble.buffer = getGunNoiseBuffer();
    const rumbleFilter = audioCtx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(220, now);
    const rumbleGain = audioCtx.createGain();
    rumbleGain.gain.setValueAtTime(0.28, now);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    rumble.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(sfxBus);
    rumble.start(now);
    rumble.stop(now + 0.95);
  }

  function playBearRoarSound(worldPos) {
    ensureAudioRunning();
    triggerSidechainDuck(0.55, 0.32);
    if (playSampleGroup('bear_roar', {
      worldPos,
      gain: 0.92,
      minRate: 0.91,
      maxRate: 1.06,
      refDistance: 9.0,
      maxDistance: 160,
      rolloffFactor: 0.95,
      reverbSend: 0.35
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 9.0, rolloffFactor: 0.95 });
    const growl = audioCtx.createOscillator();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(92, now);
    growl.frequency.exponentialRampToValueAtTime(46, now + 0.48);
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    growl.connect(lp);
    lp.connect(g);
    g.connect(dest);
    growl.start(now);
    growl.stop(now + 0.55);
    scheduleHandleCleanup(handle, 600, growl);
  }

  function playMonsterRoarSound(worldPos) {
    ensureAudioRunning();
    triggerSidechainDuck(0.52, 0.34);
    if (playSampleGroup('monster_roar', {
      worldPos,
      gain: 0.94,
      minRate: 0.89,
      maxRate: 1.05,
      refDistance: 9.5,
      maxDistance: 160,
      rolloffFactor: 0.92,
      reverbSend: 0.38
    })) {
      return;
    }
    playBearRoarSound(worldPos);
  }

  function playHorseWhistleSound(worldPos) {
    ensureAudioRunning();
    if (playSampleGroup('horse_neigh', {
      worldPos,
      gain: 0.72,
      minRate: 0.93,
      maxRate: 1.07,
      refDistance: 6.5,
      reverbSend: 0.28
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 6.5 });
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.28);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.31);
    scheduleHandleCleanup(handle, 350, osc);
  }

  function playHoofbeatSound(gallop = true, worldPos) {
    ensureAudioRunning();
    if (playSampleGroup('hoof_single', {
      worldPos,
      gain: gallop ? 0.44 : 0.30,
      minRate: gallop ? 0.94 : 0.85,
      maxRate: gallop ? 1.08 : 0.96,
      refDistance: 4.5,
      reverbSend: 0.16
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 4.5 });
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(gallop ? 125 : 95, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.06);
    g.gain.setValueAtTime(gallop ? 0.22 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.075);
    scheduleHandleCleanup(handle, 110, osc);
  }

  // --- Dører, Fottrinn & Hopp/Landing (3D HRTF) ---
  function playDoorToggleSound(opening, worldPos) {
    ensureAudioRunning();
    const group = opening ? 'door_open' : 'door_close';
    if (playSampleGroup(group, {
      worldPos,
      gain: 0.62,
      minRate: 0.94,
      maxRate: 1.06,
      refDistance: 4.5,
      reverbSend: 0.22
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 4.5 });

    const creak = audioCtx.createOscillator();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(opening ? 95 : 135, now);
    creak.frequency.exponentialRampToValueAtTime(opening ? 148 : 74, now + 0.22);
    const creakFilter = audioCtx.createBiquadFilter();
    creakFilter.type = 'lowpass';
    creakFilter.frequency.setValueAtTime(380, now);
    const creakGain = audioCtx.createGain();
    creakGain.gain.setValueAtTime(0.0001, now);
    creakGain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
    creakGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    creak.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(dest);
    creak.start(now);
    creak.stop(now + 0.27);

    const clunk = audioCtx.createOscillator();
    clunk.type = 'triangle';
    clunk.frequency.setValueAtTime(opening ? 220 : 150, now + 0.16);
    clunk.frequency.exponentialRampToValueAtTime(60, now + 0.26);
    const clunkGain = audioCtx.createGain();
    clunkGain.gain.setValueAtTime(0.0001, now + 0.16);
    clunkGain.gain.exponentialRampToValueAtTime(0.2, now + 0.17);
    clunkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    clunk.connect(clunkGain);
    clunkGain.connect(dest);
    clunk.start(now + 0.16);
    clunk.stop(now + 0.3);
    scheduleHandleCleanup(handle, 340, creak, clunk);
  }

  function playFootstepSound(surface = 'dirt', worldPos) {
    ensureAudioRunning();
    const s = String(surface || 'dirt').toLowerCase();
    let group = 'step_dirt';
    let minRate = 0.92;
    let maxRate = 1.09;
    if (s === 'wood' || s === 'plank' || s === 'bridge' || s === 'indoors') {
      group = 'step_wood';
    } else if (s === 'snow' || s === 'ice') {
      group = 'step_snow';
    } else if (s === 'stone' || s === 'rock') {
      group = 'step_dirt';
      minRate = 1.06;
      maxRate = 1.18;
    }

    if (playSampleGroup(group, {
      worldPos,
      gain: 0.26,
      minRate,
      maxRate,
      refDistance: 3.5,
      reverbSend: 0.16
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 3.5 });
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(s === 'wood' ? 140 : 98, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.055);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.07);
    scheduleHandleCleanup(handle, 100, osc);
  }

  function playJumpLandSound(surface = 'dirt', worldPos) {
    ensureAudioRunning();
    const s = String(surface || 'dirt').toLowerCase();
    const group = s === 'wood' || s === 'plank' || s === 'bridge'
      ? (sampleBank.step_wood && sampleBank.step_wood.length > 0 ? 'step_wood' : 'step_land')
      : s === 'snow' && sampleBank.step_snow && sampleBank.step_snow.length > 0
        ? 'step_snow'
        : 'step_land';

    if (playSampleGroup(group, {
      worldPos,
      gain: 0.48,
      minRate: group === 'step_land' ? 0.92 : 0.78,
      maxRate: group === 'step_land' ? 1.04 : 0.88,
      refDistance: 4.0,
      reverbSend: 0.20
    })) {
      return;
    }

    const now = audioCtx.currentTime;
    const { dest, handle } = getSpatialTarget(worldPos, { refDistance: 4.0 });
    const thud = audioCtx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(110, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.12);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    thud.connect(g);
    g.connect(dest);
    thud.start(now);
    thud.stop(now + 0.15);
    scheduleHandleCleanup(handle, 180, thud);
  }

  // --- UI, Gull, Oppdrag & Belønninger ---
  function playWeaponSwitchSound() {
    ensureAudioRunning();
    if (playSampleGroup('holster', { gain: 0.46, minRate: 0.94, maxRate: 1.08, reverbSend: 0.10 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [720, 1080].forEach((freq, idx) => {
      const start = now + idx * 0.045;
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.12, start);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);
      osc.connect(g);
      g.connect(sfxBus);
      osc.start(start);
      osc.stop(start + 0.07);
    });
  }

  function playGoldPickupSound() {
    ensureAudioRunning();
    if (playSampleGroup('coin_drop', { gain: 0.56, minRate: 0.95, maxRate: 1.07, reverbSend: 0.16 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [1318.5, 1975.5].forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const coin = audioCtx.createOscillator();
      coin.type = 'sine';
      coin.frequency.setValueAtTime(freq, start);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.2, start);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      coin.connect(g);
      g.connect(sfxBus);
      coin.start(start);
      coin.stop(start + 0.3);
    });
  }

  function playCollectSound() {
    ensureAudioRunning();
    if (playSampleGroup('coins_jingle', { gain: 0.54, minRate: 0.96, maxRate: 1.05, reverbSend: 0.18 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [660, 990].forEach((frequency, index) => {
      const start = now + index * 0.11;
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, start);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  function playRelicPickupSound() {
    ensureAudioRunning();
    if (playSampleGroup('coins_jingle', { gain: 0.64, minRate: 1.02, maxRate: 1.08, reverbSend: 0.28 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      const st = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.18, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.28);
      osc.connect(g);
      g.connect(sfxBus);
      osc.start(st);
      osc.stop(st + 0.30);
    });
  }

  function playUpgradeSound() {
    ensureAudioRunning();
    if (playSampleGroup('upgrade', { gain: 0.68, minRate: 0.98, maxRate: 1.02, reverbSend: 0.24 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, idx) => {
      const start = now + idx * 0.085;
      const duration = idx === 3 ? 0.34 : 0.18;
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, start);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  }

  function playShopDenySound() {
    ensureAudioRunning();
    if (playSampleGroup('ui_deny', { gain: 0.52, minRate: 0.97, maxRate: 1.03, reverbSend: 0.08 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [230, 170].forEach((frequency, idx) => {
      const start = now + idx * 0.09;
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, start);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(start);
      osc.stop(start + 0.14);
    });
  }

  function playHealSound() {
    ensureAudioRunning();
    if (playSampleGroup('heal', { gain: 0.58, minRate: 0.97, maxRate: 1.04, reverbSend: 0.25 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [392.0, 493.88, 587.33].forEach((frequency, idx) => {
      const start = now + idx * 0.055;
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, start);
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.02, start + 0.36);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(start);
      osc.stop(start + 0.42);
    });
  }

  function playQuestSelectSound() {
    ensureAudioRunning();
    if (playSampleGroup('ui_select', { gain: 0.52, minRate: 0.97, maxRate: 1.04, reverbSend: 0.10 })) {
      return;
    }
    const now = audioCtx.currentTime;
    [440, 587.33].forEach((freq, idx) => {
      const start = now + idx * 0.08;
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  function playQuestFanfare() {
    ensureAudioRunning();
    triggerSidechainDuck(0.65, 0.40);
    if (playSampleGroup('quest_fanfare', { gain: 0.72, minRate: 0.98, maxRate: 1.02, reverbSend: 0.32 })) {
      return;
    }
    const now = audioCtx.currentTime;
    const melody = [
      { freq: 392.0, time: 0.0, dur: 0.14 },
      { freq: 523.25, time: 0.13, dur: 0.14 },
      { freq: 659.25, time: 0.26, dur: 0.14 },
      { freq: 783.99, time: 0.39, dur: 0.24 },
      { freq: 659.25, time: 0.62, dur: 0.13 },
      { freq: 1046.5, time: 0.75, dur: 0.52 }
    ];
    melody.forEach((note) => {
      const start = now + note.time;
      const brass = audioCtx.createOscillator();
      brass.type = 'sawtooth';
      brass.frequency.setValueAtTime(note.freq, start);
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(note.freq * 3.4, start);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
      brass.connect(filter);
      filter.connect(gain);
      gain.connect(sfxBus);
      brass.start(start);
      brass.stop(start + note.dur + 0.03);

      const warm = audioCtx.createOscillator();
      warm.type = 'triangle';
      warm.frequency.setValueAtTime(note.freq * 0.5, start);
      const warmGain = audioCtx.createGain();
      warmGain.gain.setValueAtTime(0.0001, start);
      warmGain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      warmGain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
      warm.connect(warmGain);
      warmGain.connect(sfxBus);
      warm.start(start);
      warm.stop(start + note.dur + 0.03);
    });
  }

  function playBossVictoryFanfare() {
    ensureAudioRunning();
    triggerSidechainDuck(0.45, 0.50);
    if (playSampleGroup('boss_victory', { gain: 0.80, minRate: 0.99, maxRate: 1.01, reverbSend: 0.34 })) {
      return;
    }
    const now = audioCtx.currentTime;
    const chords = [
      { freq: 392.0, time: 0.0, dur: 0.18 },
      { freq: 523.25, time: 0.16, dur: 0.18 },
      { freq: 659.25, time: 0.32, dur: 0.18 },
      { freq: 783.99, time: 0.48, dur: 0.28 },
      { freq: 659.25, time: 0.76, dur: 0.16 },
      { freq: 783.99, time: 0.92, dur: 0.22 },
      { freq: 1046.5, time: 1.14, dur: 0.85 }
    ];
    chords.forEach((note) => {
      const start = now + note.time;
      [1.0, 0.5].forEach((mult, idx) => {
        const osc = audioCtx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(note.freq * mult, start);
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(note.freq * 3.6, start);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.24 : 0.18, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(sfxBus);
        osc.start(start);
        osc.stop(start + note.dur + 0.04);
      });
    });
  }

  // --- Atmosfære (Ekte Dagvind + Natt + 3D Elv + Adaptiv Western Stålstrengs-gitar) ---
  const AMBIENCE_MASTER_VOLUME = 0.095;
  const AMBIENCE_DAY_LEVEL = 0.62;
  const AMBIENCE_NIGHT_LEVEL = 0.52;
  const AMBIENCE_FADE_TIME = 0.6;
  const AMBIENCE_UPDATE_INTERVAL = 0.12;

  let ambienceStarted = false;
  let ambienceAppliedMix = -1;
  let ambienceUpdateCooldown = 0;
  let ambienceMaster = null;
  let procDayGain = null;
  let procNightGain = null;
  let realDayGain = null;
  let realNightGain = null;
  let realDayAttached = false;
  let realNightAttached = false;
  let realRiverAttached = false;
  let riverGain = null;
  let riverPanner = null;
  let lastRiverGainTarget = -1;

  // Adaptiv Western Guitar Director-tilstand
  let guitarPhraseCooldown = 0.85;
  let lastGuitarPhraseIndex = -1;
  let guitarMode = 'explore';
  let guitarNotesPlayedCount = 0;

  function createWesternWindBuffer() {
    const sampleRate = audioCtx.sampleRate;
    const duration = 4;
    const length = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let brown = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.02 * white) / 1.02;
      data[i] = brown * 3.2;
    }

    const fadeLength = Math.floor(sampleRate * 0.3);
    for (let i = 0; i < fadeLength; i++) {
      const t = i / fadeLength;
      const endIndex = length - fadeLength + i;
      data[endIndex] = data[endIndex] * (1 - t) + data[i] * t;
    }
    return buffer;
  }

  function createCricketBuffer() {
    const sampleRate = audioCtx.sampleRate;
    const duration = 6;
    const length = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    const chirpStarts = [0.2, 0.9, 1.6, 2.3, 3.1, 3.8, 4.6, 5.3];
    const pulseLength = Math.floor(sampleRate * 0.022);
    const pulseGap = Math.floor(sampleRate * 0.018);
    const pulsesPerChirp = 4;

    chirpStarts.forEach((offset, chirpIndex) => {
      const frequency = chirpIndex % 2 === 0 ? 4100 : 4550;
      const start = Math.floor(offset * sampleRate);
      for (let p = 0; p < pulsesPerChirp; p++) {
        const pulseStart = start + p * (pulseLength + pulseGap);
        for (let i = 0; i < pulseLength; i++) {
          const sampleIndex = pulseStart + i;
          if (sampleIndex >= length) break;
          const t = i / pulseLength;
          const envelope = Math.sin(Math.PI * t);
          data[sampleIndex] += Math.sin((2 * Math.PI * frequency * i) / sampleRate) * envelope * 0.2;
        }
      }
    });

    const fadeLength = Math.floor(sampleRate * 0.1);
    for (let i = 0; i < fadeLength; i++) {
      const t = i / fadeLength;
      const endIndex = length - fadeLength + i;
      data[endIndex] = data[endIndex] * (1 - t) + data[i] * t;
    }
    return buffer;
  }

  function attachRealAmbienceLoopsIfReady(mix) {
    if (!ambienceStarted || !ambienceMaster) return;
    const now = audioCtx.currentTime;

    if (!realDayAttached && sampleBank.amb_day && sampleBank.amb_day.length > 0) {
      realDayAttached = true;
      const src = audioCtx.createBufferSource();
      src.buffer = sampleBank.amb_day[0].buffer;
      src.loop = true;
      realDayGain = audioCtx.createGain();
      realDayGain.gain.setValueAtTime(0, now);
      realDayGain.gain.setTargetAtTime((1 - mix) * AMBIENCE_DAY_LEVEL, now, 1.2);
      src.connect(realDayGain);
      realDayGain.connect(ambienceMaster);
      src.start(now);

      if (procDayGain) {
        procDayGain.gain.setTargetAtTime(0, now, 1.2);
      }
    }

    if (!realNightAttached && sampleBank.amb_night && sampleBank.amb_night.length > 0) {
      realNightAttached = true;
      const src = audioCtx.createBufferSource();
      src.buffer = sampleBank.amb_night[0].buffer;
      src.loop = true;
      realNightGain = audioCtx.createGain();
      realNightGain.gain.setValueAtTime(0, now);
      realNightGain.gain.setTargetAtTime(mix * AMBIENCE_NIGHT_LEVEL, now, 1.2);
      src.connect(realNightGain);
      realNightGain.connect(ambienceMaster);
      src.start(now);

      if (procNightGain) {
        procNightGain.gain.setTargetAtTime(0, now, 1.2);
      }
    }

    if (!realRiverAttached && sampleBank.amb_river && sampleBank.amb_river.length > 0) {
      realRiverAttached = true;
      const src = audioCtx.createBufferSource();
      src.buffer = sampleBank.amb_river[0].buffer;
      src.loop = true;

      riverPanner = audioCtx.createPanner();
      riverPanner.panningModel = 'HRTF';
      riverPanner.distanceModel = 'inverse';
      riverPanner.refDistance = 8.0;
      riverPanner.maxDistance = 90.0;
      riverPanner.rolloffFactor = 1.25;
      if (riverPanner.positionX) {
        riverPanner.positionX.value = 0;
        riverPanner.positionY.value = 0.2;
        riverPanner.positionZ.value = -78;
      } else if (typeof riverPanner.setPosition === 'function') {
        riverPanner.setPosition(0, 0.2, -78);
      }

      riverGain = audioCtx.createGain();
      riverGain.gain.value = 0;
      src.connect(riverGain);
      riverGain.connect(riverPanner);
      riverPanner.connect(ambienceDuckGain);
      src.start(now);
    }
  }

  function updateRiverSpatialLoop(playerX, playerZ) {
    if (!realRiverAttached || !riverGain || !riverPanner) return;
    if (!Number.isFinite(playerX) || !Number.isFinite(playerZ)) return;

    const clampedX = Math.max(-2060, Math.min(2060, playerX));
    const northZ = -78.0 + Math.sin(clampedX * 0.065) * 3.6 +
      Math.sin(clampedX * 0.008) * 14.0 * Math.min(1, Math.max(0, (Math.abs(clampedX) - 90) / 140));
    const southZ = 520.0 + Math.sin(clampedX * 0.0075) * 22.0 + Math.sin(clampedX * 0.045) * 4.2;

    const distNorth = Math.abs(playerZ - northZ);
    const distSouth = Math.abs(playerZ - southZ);
    const targetZ = distNorth <= distSouth ? northZ : southZ;
    const minDist = Math.min(distNorth, distSouth);

    if (riverPanner.positionX) {
      riverPanner.positionX.value = clampedX;
      riverPanner.positionY.value = 0.2;
      riverPanner.positionZ.value = targetZ;
    } else if (typeof riverPanner.setPosition === 'function') {
      riverPanner.setPosition(clampedX, 0.2, targetZ);
    }

    const targetGain = minDist > 75 ? 0 : Math.max(0, Math.min(0.11, (1 - minDist / 75) * 0.11));
    if (Math.abs(targetGain - lastRiverGainTarget) > 0.004) {
      lastRiverGainTarget = targetGain;
      riverGain.gain.setTargetAtTime(targetGain, audioCtx.currentTime, 0.28);
    }
  }

  function scheduleWesternGuitarPhrase(inCombat, nightMix) {
    const hasAnyGuitarNote = Object.keys(guitarNoteEntries).length > 0;
    if (!hasAnyGuitarNote) {
      guitarPhraseCooldown = 0.85;
      return;
    }

    const tense = Boolean(inCombat) || nightMix > 0.55;
    guitarMode = tense ? 'tension' : 'explore';
    const pool = tense ? GUITAR_TENSION_PHRASES : GUITAR_EXPLORE_PHRASES;

    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === lastGuitarPhraseIndex) {
      idx = (idx + 1) % pool.length;
    }
    lastGuitarPhraseIndex = idx;

    const phrase = pool[idx];
    const now = audioCtx.currentTime;
    const baseGain = tense ? 0.105 : 0.088;
    let phraseEndDelay = 0;

    for (let i = 0; i < phrase.length; i++) {
      const step = phrase[i];
      const entry = guitarNoteEntries[step.note];
      if (!entry || !entry.buffer) continue;

      const humanJitter = (Math.random() - 0.5) * 0.024;
      const startAt = now + Math.max(0, step.delay + humanJitter);
      if (step.delay > phraseEndDelay) phraseEndDelay = step.delay;

      const src = audioCtx.createBufferSource();
      src.buffer = entry.buffer;
      src.playbackRate.setValueAtTime(0.996 + Math.random() * 0.008, startAt);

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(baseGain * step.gain * (0.94 + Math.random() * 0.12), startAt);

      src.connect(g);
      g.connect(guitarDuckGain);
      src.onended = () => {
        try { src.disconnect(); g.disconnect(); } catch (_e) {}
      };
      src.start(startAt, entry.trimOffset || 0);
      guitarNotesPlayedCount++;
    }

    guitarPhraseCooldown = phraseEndDelay + (tense ? 3.8 + Math.random() * 3.2 : 7.5 + Math.random() * 7.0);
  }

  function startBackgroundAmbience() {
    ensureAudioRunning();
    if (ambienceStarted) return;
    ambienceStarted = true;

    ambienceMaster = audioCtx.createGain();
    ambienceMaster.gain.value = AMBIENCE_MASTER_VOLUME;
    ambienceMaster.connect(ambienceDuckGain);

    // Prosedyrell fallback-vind (fades mykt ut når amb_day_wind.ogg er dekodet)
    const windSource = audioCtx.createBufferSource();
    windSource.buffer = createWesternWindBuffer();
    windSource.loop = true;

    const windHighpass = audioCtx.createBiquadFilter();
    windHighpass.type = 'highpass';
    windHighpass.frequency.value = 70;

    const windFilter = audioCtx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 480;
    windFilter.Q.value = 0.4;

    procDayGain = audioCtx.createGain();
    procDayGain.gain.value = 0;

    windSource.connect(windHighpass);
    windHighpass.connect(windFilter);
    windFilter.connect(procDayGain);
    procDayGain.connect(ambienceMaster);

    const windLfo = audioCtx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.07;
    const windLfoGain = audioCtx.createGain();
    windLfoGain.gain.value = 140;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    // Prosedyrelle sirisser (fades mykt ut når amb_night_forest.ogg er dekodet)
    const cricketSource = audioCtx.createBufferSource();
    cricketSource.buffer = createCricketBuffer();
    cricketSource.loop = true;

    const cricketFilter = audioCtx.createBiquadFilter();
    cricketFilter.type = 'bandpass';
    cricketFilter.frequency.value = 4300;
    cricketFilter.Q.value = 4;

    procNightGain = audioCtx.createGain();
    procNightGain.gain.value = 0;

    cricketSource.connect(cricketFilter);
    cricketFilter.connect(procNightGain);
    procNightGain.connect(ambienceMaster);

    const initialNight = Math.max(0, Math.min(1, safeGetNight()));
    const now = audioCtx.currentTime;
    const dayLevel = (1 - initialNight) * AMBIENCE_DAY_LEVEL;
    const nightLevel = initialNight * AMBIENCE_NIGHT_LEVEL;

    procDayGain.gain.setValueAtTime(0, now);
    procNightGain.gain.setValueAtTime(0, now);
    procDayGain.gain.linearRampToValueAtTime(dayLevel, now + 1.5);
    procNightGain.gain.linearRampToValueAtTime(nightLevel, now + 1.5);
    ambienceAppliedMix = initialNight;

    windSource.start();
    cricketSource.start();
    windLfo.start();

    attachRealAmbienceLoopsIfReady(initialNight);
  }

  function updateBackgroundAmbience(dt, context) {
    // Oppdater lytterens 3D-matrise hver frame (0 GC-allokering)
    if (context && context.cameraMatrixElements) {
      setSpatialListenerFromMatrix(context.cameraMatrixElements);
    }
    if (context && Number.isFinite(context.playerX) && Number.isFinite(context.playerZ)) {
      const py = Number.isFinite(context.playerY) ? context.playerY : 0;
      updateZoneReverbMix(context.playerX, py, context.playerZ, Boolean(context.isIndoors));
    }

    if (!ambienceStarted) return;

    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0.016;
    const mix = Math.max(0, Math.min(1, safeGetNight()));

    // Adaptiv Western Steel-Guitar Director
    guitarPhraseCooldown -= safeDt;
    if (guitarPhraseCooldown <= 0) {
      scheduleWesternGuitarPhrase(Boolean(context && context.inCombat), mix);
    }

    ambienceUpdateCooldown -= safeDt;
    if (ambienceUpdateCooldown > 0) return;
    ambienceUpdateCooldown = AMBIENCE_UPDATE_INTERVAL;

    attachRealAmbienceLoopsIfReady(mix);

    if (context && Number.isFinite(context.playerX) && Number.isFinite(context.playerZ)) {
      updateRiverSpatialLoop(context.playerX, context.playerZ);
    }

    if (Math.abs(mix - ambienceAppliedMix) >= 0.015) {
      ambienceAppliedMix = mix;
      const now = audioCtx.currentTime;
      const dayLevel = (1 - mix) * AMBIENCE_DAY_LEVEL;
      const nightLevel = mix * AMBIENCE_NIGHT_LEVEL;

      if (realDayAttached && realDayGain) {
        realDayGain.gain.setTargetAtTime(dayLevel, now, AMBIENCE_FADE_TIME);
      } else if (procDayGain) {
        procDayGain.gain.setTargetAtTime(dayLevel, now, AMBIENCE_FADE_TIME);
      }

      if (realNightAttached && realNightGain) {
        realNightGain.gain.setTargetAtTime(nightLevel, now, AMBIENCE_FADE_TIME);
      } else if (procNightGain) {
        procNightGain.gain.setTargetAtTime(nightLevel, now, AMBIENCE_FADE_TIME);
      }
    }
  }

  // Start ved første klikk, skjermberøring eller VR-avtrekk (kun i nettleser)
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pointerdown', startBackgroundAmbience, { passive: true });
    window.addEventListener('touchstart', startBackgroundAmbience, { passive: true });
  }
  safeControllers.forEach((controller) => {
    if (controller && typeof controller.addEventListener === 'function') {
      controller.addEventListener('selectstart', startBackgroundAmbience);
      controller.addEventListener('squeezestart', startBackgroundAmbience);
    }
  });

  function getAudioEngineStats() {
    return {
      wave1Loaded: wave1LoadedCount,
      wave1Total: wave1TotalCount,
      wave1Finished,
      wave2Loaded: wave2LoadedCount,
      wave2Total: wave2TotalCount,
      wave2Finished,
      wave3Loaded: wave3LoadedCount,
      wave3Total: wave3TotalCount,
      wave3Finished,
      guitarNotesLoaded: Object.keys(guitarNoteEntries).length,
      hoofSlicesLoaded: sampleBank.hoof_single ? sampleBank.hoof_single.length : 0,
      active3DVoices: activeSpatialVoices.size,
      max3DVoices: MAX_ACTIVE_3D_VOICES,
      reverbZone: currentReverbZone,
      reverbWeights: {
        wood: lastTargetWood,
        canyon: lastTargetCanyon,
        cave: lastTargetCave
      },
      ambienceStarted,
      realAmbience: {
        day: realDayAttached,
        night: realNightAttached,
        river: realRiverAttached
      },
      guitarMode,
      guitarNotesPlayed: guitarNotesPlayedCount
    };
  }

  return {
    sfxBus,
    ensureAudioRunning,
    playGunshot,
    playShotgunSound,
    playRifleSound,
    playCrossbowSound,
    playDynamiteThrowSound,
    playExplosionSound,
    playHellfireSound,
    playWeaponSwitchSound,
    playGoldPickupSound,
    playRockRicochetSound,
    playBearRoarSound,
    playMonsterRoarSound,
    playBossVictoryFanfare,
    playHoofbeatSound,
    playHorseWhistleSound,
    playCasingClinkSound,
    playBarricadeBlastSound,
    playRelicPickupSound,
    playBottleHit,
    playFleshHitSound,
    playPlayerHitSound,
    playPlayerDeathSound,
    playCollectSound,
    playUpgradeSound,
    playShopDenySound,
    playHealSound,
    playQuestSelectSound,
    playQuestFanfare,
    playDoorToggleSound,
    playBanditShotSound,
    playFootstepSound,
    playJumpLandSound,
    setSpatialListenerFromMatrix,
    updateZoneReverbMix,
    updateBackgroundAmbience,
    getAudioEngineStats
  };
}

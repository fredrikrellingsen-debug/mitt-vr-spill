import * as THREE from 'three';

/**
 * DYNAMIC WORLD DIRECTOR (runde 3)
 * --------------------------------
 * Holder verdenen levende uten å øke VR-kostnaden:
 *  - Dagtid: 4–7 aktive banditter i en ring 25–70 m rundt spilleren, og
 *    resirkulering av dem som blir hengende mer enn 85 m bak.
 *  - Reise: hver 75–120 m utløses én av fire mikro-hendelser 35–60 m foran
 *    fartsretningen (bakhold, forsyningsleir, duellant, villdyrflokk) med
 *    røyksøyle som markør.
 * Gjenbruker eksisterende entiteter, så draw calls er praktisk talt uendret.
 */
export function createWorldDirector(ctx) {
  const {
    playerRig, camera, getTerrainHeight, getLang,
    banditList, wolfList, bearList, horseEntity,
    showToast, callHorse, smokeTexture, scene, safeHouseCenter,
  } = ctx;

  const TAU = Math.PI * 2;
  const DAY_MIN_THREATS = 4;
  const DAY_MAX_THREATS = 7;
  const DAY_RING_MIN = 25;
  const DAY_RING_MAX = 70;
  const RECYCLE_DIST = 85;
  const EVENT_MIN_TRAVEL = 75;

  const stats = { dayThreats: 0, events: 0, lastEventType: -1, relocated: 0, recycled: 0 };

  const tmpDir = new THREE.Vector3();
  const lastPos = new THREE.Vector3();
  const eventPos = new THREE.Vector3();
  let travelSinceEvent = 0;
  let eventCooldown = 0;
  let eventIndex = 0;
  let managerTimer = 0;
  let activeEvent = null;

  let smokeMarker = null;
  if (smokeTexture && scene) {
    const mat = new THREE.SpriteMaterial({
      map: smokeTexture, color: 0xd8cbb6, transparent: true,
      opacity: 0.0, depthWrite: false, fog: true,
    });
    smokeMarker = new THREE.Sprite(mat);
    smokeMarker.scale.set(9, 26, 1);
    smokeMarker.visible = false;
    scene.add(smokeMarker);
  }

  function isBossBandit(b) {
    return !!(b.isGeneralCortez || b.isBrimstoneMarshal || b.isElFuego || b.isBlackfeather ||
      b.isCaptain || b.isForemanSlade || b.permanentlyDefeated);
  }

  function ringPoint(out, px, pz, minR, maxR, angle) {
    const r = minR + Math.random() * (maxR - minR);
    let x = Math.max(-1920, Math.min(1920, px + Math.cos(angle) * r));
    let z = Math.max(-1920, Math.min(1920, pz + Math.sin(angle) * r));
    if (safeHouseCenter && Math.hypot(x - safeHouseCenter.x, z - safeHouseCenter.z) < 12) { x += 18; z += 18; }
    out.set(x, getTerrainHeight(x, z), z);
    return out;
  }

  function placeBandit(bandit, x, y, z) {
    bandit.spawn.set(x, y, z);
    bandit.customGroundY = undefined;
    bandit.baseYaw = Math.random() * TAU;
    bandit.alive = true;
    bandit.active = true;
    bandit.hp = bandit.maxHp;
    bandit.deathTimer = 0;
    bandit.respawnTimer = 0;
    bandit.cooldown = 1.4 + Math.random();
    bandit.attackAnimTimer = 0;
    bandit.group.position.set(x, y, z);
    bandit.group.rotation.set(0, bandit.baseYaw, 0);
    bandit.group.visible = true;
  }

  // En banditt er ledig hvis den er død, eller lever men står helt stille på
  // en fast spawn (active=false) – typisk etter resetBanditsForDay().
  function findFree(main) {
    for (let i = 0; i < main.length; i++) {
      const b = main[i];
      if (!b || isBossBandit(b)) continue;
      if (b.alive && b.active) continue;
      return b;
    }
    return null;
  }

  function manageDayThreats(px, pz) {
    let near = 0;
    let farIdx = -1;
    for (let i = 0; i < banditList.length; i++) {
      const b = banditList[i];
      if (!b || isBossBandit(b) || !b.alive || !b.active) continue;
      const d = Math.hypot(b.group.position.x - px, b.group.position.z - pz);
      if (d < RECYCLE_DIST) near++;
      else farIdx = i;
    }
    stats.dayThreats = near;

    if (near < DAY_MIN_THREATS && farIdx >= 0) {
      const b = banditList[farIdx];
      const p = ringPoint(eventPos, px, pz, DAY_RING_MIN, DAY_RING_MAX, Math.random() * TAU);
      placeBandit(b, p.x, p.y, p.z);
      stats.recycled++;
      return;
    }
    if (near >= DAY_MIN_THREATS) return;
    const want = Math.min(DAY_MAX_THREATS, DAY_MIN_THREATS + (Math.random() < 0.5 ? 0 : 1));
    while (near < want) {
      const b = findFree(banditList);
      if (!b) break;
      const p = ringPoint(eventPos, px, pz, DAY_RING_MIN, DAY_RING_MAX, Math.random() * TAU);
      placeBandit(b, p.x, p.y, p.z);
      stats.relocated++;
      near++;
    }
  }

  function spawnEvent(type, px, pz, dirX, dirZ) {
    const ang = Math.atan2(dirZ, dirX);
    const p = ringPoint(eventPos, px, pz, 35, 60, ang + (Math.random() - 0.5) * 0.7);
    const isNo = getLang() === 'no';
    let label = '';

    if (type === 0) {
      let n = 0;
      for (let i = 0; i < banditList.length && n < 3; i++) {
        const b = banditList[i];
        if (!b || isBossBandit(b) || b.alive) continue;
        placeBandit(b, p.x + (Math.random() - 0.5) * 7, p.y, p.z + (Math.random() - 0.5) * 7);
        n++;
      }
      label = isNo ? 'BANDITT-BAKHOLD PÅ VEIEN!' : 'BANDIT AMBUSH ON THE ROAD!';
    } else if (type === 1) {
      let n = 0;
      for (let i = 0; i < banditList.length && n < 2; i++) {
        const b = banditList[i];
        if (!b || isBossBandit(b) || b.alive) continue;
        placeBandit(b, p.x + (Math.random() - 0.5) * 6, p.y, p.z + (Math.random() - 0.5) * 6);
        n++;
      }
      activeEvent = { type: 1, x: p.x, z: p.z, rewardReady: true, timer: 60 };
      label = isNo ? 'FORSNINGSLEIR – VOKTET AV LOVLØSE' : 'SUPPLY CAMP – GUARDED BY OUTLAWS';
    } else if (type === 2) {
      let done = false;
      for (let i = 0; i < banditList.length; i++) {
        const b = banditList[i];
        if (!b || isBossBandit(b) || b.alive) continue;
        placeBandit(b, p.x, p.y, p.z);
        b.maxHp = Math.round((b.baseHp || 3) * 1.8);
        b.hp = b.maxHp;
        done = true;
        break;
      }
      if (done) label = isNo ? 'DUELANT UTFORDRER DEG!' : 'A DUELIST CHALLENGES YOU!';
    } else {
      const src = (wolfList && wolfList.length) ? wolfList : bearList;
      if (src) {
        let n = 0;
        for (let i = 0; i < src.length && n < 3; i++) {
          const a = src[i];
          if (!a || a.permanentlyDefeated || a.alive) continue;
          a.alive = true;
          a.hp = a.maxHp;
          a.deathTimer = 0;
          a.respawnTimer = 0;
          a.group.position.set(p.x + (Math.random() - 0.5) * 9, p.y, p.z + (Math.random() - 0.5) * 9);
          a.group.rotation.set(0, Math.random() * TAU, 0);
          a.group.visible = true;
          n++;
        }
      }
      label = isNo ? 'VILLDYRFLokk I NÆRHETEN' : 'WILDLIFE PACK NEARBY';
    }

    if (label && showToast) showToast(label, 4.5);
    stats.events++;
    stats.lastEventType = type;

    if (smokeMarker) {
      smokeMarker.position.set(p.x, p.y + 11, p.z);
      smokeMarker.visible = true;
      smokeMarker.material.opacity = 0.85;
    }
    if (callHorse && horseEntity && horseEntity.group) {
      const hd = Math.hypot(horseEntity.group.position.x - px, horseEntity.group.position.z - pz);
      if (hd > 90) callHorse();
    }
    return p;
  }

  function update(px, py, pz, isNight, isHidden, dt) {
    if (lastPos.lengthSq() === 0) lastPos.set(px, py, pz);
    if (!isHidden) {
      // Klemma til 4 m per frame: ekte riding/løping teller fullt, mens en
      // stagecoach-teleport på 1 500 m ikke skal trigge en hendelse.
      const moved = Math.hypot(px - lastPos.x, pz - lastPos.z);
      travelSinceEvent += Math.min(moved, 4);
    }
    lastPos.set(px, py, pz);

    if (eventCooldown > 0) eventCooldown -= dt;

    if (!isNight && !isHidden && eventCooldown <= 0 && travelSinceEvent >= EVENT_MIN_TRAVEL) {
      camera.getWorldDirection(tmpDir);
      spawnEvent(eventIndex % 4, px, pz, tmpDir.x, tmpDir.z);
      eventIndex++;
      travelSinceEvent = 0;
      eventCooldown = 10;
    }

    if (activeEvent) {
      activeEvent.timer -= dt;
      if (activeEvent.rewardReady && Math.hypot(px - activeEvent.x, pz - activeEvent.z) < 4.5) {
        activeEvent.rewardReady = false;
        if (ctx.grantSupplyCache) ctx.grantSupplyCache();
      }
      if (activeEvent.timer <= 0) activeEvent = null;
    }
    if (smokeMarker && smokeMarker.visible) {
      smokeMarker.material.opacity = Math.max(0, smokeMarker.material.opacity - dt * 0.1);
      if (smokeMarker.material.opacity <= 0.01) smokeMarker.visible = false;
    }

    managerTimer -= dt;
    if (managerTimer <= 0) {
      managerTimer = 0.6;
      if (!isNight && !isHidden) manageDayThreats(px, pz);
      else stats.dayThreats = 0;
    }
  }

  return {
    update,
    stats,
    getDebug: () => ({ travel: travelSinceEvent, cooldown: eventCooldown, index: eventIndex, dayThreats: stats.dayThreats }),
  };
}

/**
 * KOMPAKT MOBIL- & iPAD-HUD
 * -------------------------
 * Bygger en tynn statusrad, to små knapper og en skuff. Alt annet (PC-hint,
 * kart, oppdragsbokser, butikk/coop-paneler) flyttes inn i skuffen.
 * Rører ikke 3D, VR-riggen eller wristBoard, og koster ingenting i VR
 * (CSS skjuler alt når body.in-vr er satt; oppdateringen står helt stille).
 */
export function initMobileHud() {
  const $ = (id) => document.getElementById(id);
  const mHud = $('m-hud');
  if (!mHud) return null;

  // Små skjermer uten touch (f.eks. et 1024 px vindu) skal også få den
  // kompakte HUD-en – kravet gjelder pointer: coarse ELLER max-width: 1024px.
  const coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
  if (coarse || window.innerWidth <= 1024) document.body.classList.add('touch-ui');

  const hpFill = $('m-hp-fill');
  const ammoEl = $('m-ammo');
  const goldEl = $('m-gold');
  const timeEl = $('m-time');
  const pill = $('m-quest-pill');
  const drawer = $('m-drawer');
  const toastEl = $('m-toast');
  const questText = $('m-quest-text');
  const menuBtn = $('m-menu-btn');

  let lastHp = -1, lastAmmo = -1, lastGold = -1, lastTime = '', lastQuest = '';
  let toastTimer = 0;

  function click(id) {
    const el = $(id);
    if (el) el.click();
  }

  function closeDrawer() {
    drawer.classList.remove('open');
  }

  function closeGamePanels() {
    ['codex-modal', 'store-modal', 'coop-modal', 'npc-quest-modal'].forEach((id) => {
      const el = $(id);
      if (el) el.classList.remove('open');
    });
    const sens = $('sens-panel');
    if (sens) sens.classList.remove('open');
  }

  function openDrawer() {
    closeGamePanels();
    drawer.classList.add('open');
    const card = $('m-drawer-card');
    if (card) card.scrollTop = 0;
    syncDrawerQuest();
  }

  function syncDrawerQuest() {
    const q = $('quest-hud-bar');
    if (questText && q) questText.textContent = (q.textContent || '').trim() || '—';
  }

  // --- Handlingsknapper i skuffen ---
  const actions = {
    nextquest: () => click('quest-hud-bar'),
    codex: () => click('codex-btn'),
    store: () => click('store-open-btn'),
    coop: () => click('coop-mode-btn'),
    lang: () => click('lang-btn'),
    sens: () => click('sens-btn'),
    daynight: () => click('daynight-top-btn'),
    weapon: () => click('btn-touch-weapon'),
    eat: () => click('btn-touch-eat'),
    view: () => click('view-mode-btn'),
    horse: () => click('btn-touch-horse'),
    skill: () => click('btn-touch-skill'),
    campfire: () => click('btn-touch-campfire'),
    jump() {
      const S = window.__westernScene;
      if (S && S.triggerPlayerJump) S.triggerPlayerJump();
    },
    crouch() {
      const S = window.__westernScene;
      if (S && S.togglePlayerCrouch) S.togglePlayerCrouch();
    },
    stand() {
      const S = window.__westernScene;
      if (S && S.setEyeManualOffset) S.setEyeManualOffset(0);
    },
    sit() {
      const S = window.__westernScene;
      if (S && S.setEyeManualOffset) S.setEyeManualOffset(0.45);
    },
    sound() {
      const ctx = window.__wvrAudioCtx;
      if (!ctx) return;
      if (ctx.state === 'running') { ctx.suspend(); toast('🔇 Lyd av'); }
      else { ctx.resume(); toast('🔊 Lyd på'); }
    },
  };

  drawer.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const fn = actions[t.dataset.act];
    if (fn) { fn(); }
    if (t.dataset.keepOpen !== '1') setTimeout(closeDrawer, 60);
  });
  const closeBtn = $('m-drawer-close');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (drawer.classList.contains('open')) closeDrawer();
    else openDrawer();
  });

  // Oppdragspille: kort linje, åpner skuffen ved trykk
  pill.addEventListener('click', (e) => {
    e.stopPropagation();
    openDrawer();
  });

  // --- Toast: én linje, auto-skjul etter 2,5 s, aldri over siktet ---
  function toast(text, ms = 2500) {
    if (!toastEl || !text) return;
    toastEl.textContent = text.length > 68 ? text.slice(0, 66) + '…' : text;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      toastTimer = 0;
    }, ms);
  }

  // Speiler spillets toast-/hendelseslinje inn i den kompakte linjen
  const eventBar = $('world-event-bar');
  if (eventBar) {
    const obs = new MutationObserver(() => {
      const txt = (eventBar.textContent || '').trim();
      if (!txt) return;
      if (eventBar.style.display !== 'none') toast(txt);
    });
    obs.observe(eventBar, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  }

  // --- Lukk paneler når spilleren går eller skyter ---
  const autoCloseTargets = ['touch-joy-ring', 'btn-touch-fire', 'canvas'];
  autoCloseTargets.forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('pointerdown', () => {
      if (drawer.classList.contains('open')) closeDrawer();
      closeGamePanels();
    }, { passive: true });
  });

  // --- Oppdatering 4x/sek, kun når noe faktisk er endret ---
  function update() {
    if (document.body.classList.contains('in-vr')) return;
    if (!document.body.classList.contains('touch-ui')) return;
    const S = window.__westernScene;
    if (!S || !S.playerState) return;
    const ps = S.playerState;
    const maxHp = Math.max(1, ps.maxHealth || 100);
    const hp = Math.max(0, Math.min(maxHp, ps.health));
    if (hp !== lastHp) {
      lastHp = hp;
      const pct = Math.round((hp / maxHp) * 100);
      hpFill.style.width = pct + '%';
      hpFill.style.background = pct > 55
        ? 'linear-gradient(90deg,#2f9c46 0%,#7cf08a 100%)'
        : (pct > 25 ? 'linear-gradient(90deg,#c08a1c 0%,#ffd166 100%)' : 'linear-gradient(90deg,#b8232a 0%,#ff6a4a 100%)');
    }
    const ammo = ps.dynamite | 0;
    if (ammo !== lastAmmo) { lastAmmo = ammo; ammoEl.textContent = '💥 ' + ammo; }
    const gold = ps.gold | 0;
    if (gold !== lastGold) { lastGold = gold; goldEl.textContent = '💰 ' + gold; }
    const isNight = S.isNightNow ? S.isNightNow() : (ps.timeOfDay === 'Night');
    const tIcon = isNight ? '🌙' : '☀️';
    if (tIcon !== lastTime) { lastTime = tIcon; timeEl.textContent = tIcon; }

    const qBar = $('quest-hud-bar');
    const qRaw = qBar ? (qBar.textContent || '').trim() : '';
    const short = qRaw ? qRaw.replace(/^[^:]*:\s*/, '').replace(/\s*\(.*?\)\s*/g, ' ').trim() : '';
    const label = short ? ('🎯 ' + (short.length > 30 ? short.slice(0, 29) + '…' : short)) : '🎯 Oppdrag';
    if (label !== lastQuest) { lastQuest = label; pill.textContent = label; }
    if (drawer.classList.contains('open')) syncDrawerQuest();
  }

  setInterval(update, 250);
  update();

  return { update, openDrawer, closeDrawer, toast };
}

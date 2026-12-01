// Sentralt språksystem (EN standard / NO valg) for 20-nivås kampanje + Evig Prestisje, 8 biomer, eskalering av dusører og butikkoppgraderinger

export const I18N = {
  en: {
    langBtn: 'Language: [EN] / NO',
    wristLangBtn: 'LANG: EN',
    saloonLangSign: 'LANGUAGE: [EN] / NO',
    saloonLangSub: 'Click or shoot to switch',
    pcHintHtml:
      'PC: WASD = move • Space = Jump • Ctrl/Z = Duck • E/Click = Use World Weapons • X = Campfire • V = 1st/3rd • B = Shop • G = Skill • M = Co-op • K = Codex • J = Quest • 1–6/Q = weapon • C/R = horse<br />' +
      'Phone & Pad: Left stick = move • ⬆️ Jump / ⬇️ Duck • USE = Grab weapon • Meta Quest VR: Right stick ↑ Jump / ↓ Duck • Grip = Grab weapons • Left wrist = Quests!',
    sensBtn: (pct) => `⚙ Sens: ${pct}%`,
    sensTitle: 'CONTROLS, GRAPHICS & SAVE',
    sensLookLabel: 'Look Sensitivity',
    sensInvertLabel: 'Invert Y-Axis',
    sensVrTurnLabel: 'VR Turn Mode',
    sensVrSnap: 'Snap 30°',
    sensVrSmooth: 'Smooth',
    sensPerfLabel: 'Graphics / FPS',
    sensPerfAuto: 'Auto (Smooth)',
    sensPerfFast: 'Max FPS',
    sensPerfUltra: 'Ultra',
    sensResetBtn: 'Reset Controls 100%',
    careerSaveLabel: 'Career Auto-Save',
    careerResetBtn: 'New Game (Reset)',
    careerResetConfirmBtn: 'Confirm Reset?',
    careerSavedTag: 'Auto-Saved ✓',
    touchFire: 'FIRE',
    touchWeapon: 'WEAPON',
    touchHorse: 'HORSE',
    touchEat: 'EAT +35',
    touchUse: 'DOOR / USE',
    touchTime: 'DAY / NIGHT',
    hudHealth: 'Health',
    hudGold: 'Gold',
    hudFood: 'Food',
    hudEatHint: '(E)',
    hudPelts: 'Pelts',
    hudWood: 'Wood',
    hudOutfit: 'Outfit',
    hudWeapon: 'Weapon',
    hudDynamite: 'Dynamite',
    hudTime: 'Time',
    hudTargets: 'Bottles',
    hudTitle: 'Title',
    hudKills: 'Kills',
    hudPlaytime: 'Time Played',
    hudMastery: 'Mastery',
    hiddenStatus: 'Status: SAFE SANCTUARY / CAMPFIRE 🔥 (Monsters Repelled)',
    horseRidingHud: 'Mount: GALLOPING',
    horseCallBtn: 'CALL HORSE',
    horseMountBtn: 'DISMOUNT HORSE',
    horseCalledMsg: 'Mustang galloped to your side! Press R (or Left Grip) to mount.',
    day: 'Day',
    night: 'Night',
    outfits: [
      'Frontier Shirt',
      'Leather Vest',
      'Ranger Duster',
      'Direwolf Armor',
      'Vampire Hunter Armor',
      'Marshal Ironclad Armor',
      'Golden Legend Armor'
    ],
    weapons: {
      revolver: 'Peacemaker',
      revolverGold: 'Gold Peacemaker',
      shotgun: 'Coach Shotgun',
      rifle: 'Winchester Rifle',
      crossbow: 'Silver Crossbow',
      dynamite: 'Dynamite',
      hellfire: 'Hellfire Repeater'
    },
    legendTitle: 'Legend of the Frontier',
    prestigeTitle: (rank) => `Frontier Immortal (Prestige ${rank})`,
    wristHeader: 'COWBOY STATUS',
    wristLegendPrefix: 'HERO • ',
    eatBtn: 'EAT (+35 HP)',
    weaponCycleBtn: (wName) => `WEAPON: ${wName}`,
    questPrefix: 'Quest',
    questNone: 'Quest: Tap banner / [J] or pick at Saloon Board',
    questAllDone: 'Quest: New Frontier Contracts Ready!',
    questHudIdleBtn: (seq, title) => `📜 Next Quest [J]: #${seq} ${title} (Click here or pick at Saloon Board)`,
    questHudActiveBtn: (seq, title, prog, goal, rewardShort) =>
      `🎯 ACTIVE #${seq}: ${title} (${prog}/${goal})  •  ${rewardShort}`,
    questHudDoneBanner: (seq, title, rewardShort) =>
      `✓ COMPLETED #${seq}: ${title}! (${rewardShort}) — Click here or [J] for next quest!`,

    // 20-Level Grand Campaign + Infinite Frontier Prestige Chapters (48h+ Marathon Progression)
    storyPrefix: 'Campaign',
    formatPrestigeProgress: (s) => {
      const ch = s.currentLevel;
      const pRank = s.prestigeRank || 1;
      const beasts = Math.min(s.prestigeGoalBeasts || 8, s.prestigeBeasts || 0);
      const foes = Math.min(s.prestigeGoalFoes || 10, s.prestigeFoes || 0);
      const bosses = Math.min(s.prestigeGoalBosses || 1, s.prestigeBosses || 0);
      return `Prestige ${pRank} • Chapter ${ch}: Frontier Operation (Wild Hunt ${beasts}/${s.prestigeGoalBeasts || 8} • Outlaws/Fiends ${foes}/${s.prestigeGoalFoes || 10} • World Boss ${bosses}/${s.prestigeGoalBosses || 1})`;
    },
    storyComplete: 'Campaign Complete: Legend of the Frontier! Continue Endless Prestige Chapters & Bounties.',
    acts: [
      {
        num: 1,
        title: 'Level 1/75 – Stranger in Dustwood',
        formatProgress: (s) => {
          const parts = [];
          parts.push(s.talkedSheriff ? 'Sheriff ✓' : 'Talk to Sheriff Vance');
          parts.push(`Deer ${Math.min(2, s.act1Deer)}/2`);
          parts.push(s.boughtGear ? 'Upgrade ✓' : 'Buy outfit or weapon');
          return `Level 1/75: Stranger in Dustwood (${parts.join(' • ')})`;
        }
      },
      {
        num: 2,
        title: 'Level 2/75 – Predators of Whispering Woods',
        formatProgress: (s) =>
          `Level 2/75: Whispering Woods (Wolves ${Math.min(3, s.level2Wolves)}/3 • Grizzly ${s.grizzlyDefeated ? '✓' : '0/1'})`
      },
      {
        num: 3,
        title: 'Level 3/75 – Outlaws of Crimson Canyon',
        formatProgress: (s) =>
          `Level 3/75: Crimson Canyon (Bandits ${Math.min(4, s.act2Bandits)}/4 • Captain ${s.captainDefeated ? '✓' : '0/1'})`
      },
      {
        num: 4,
        title: 'Level 4/75 – The Abandoned Gold Mine',
        formatProgress: (s) =>
          `Level 4/75: Deep Gold Mine (Barricades ${Math.min(2, s.barricadesCleared)}/2 • Foreman Slade ${s.sladeDefeated ? '✓' : '0/1'} • Mine Map ${s.mineMapCollected ? '✓' : '0/1'})`
      },
      {
        num: 5,
        title: 'Level 5/75 – The Armored Steam Train',
        formatProgress: (s) =>
          `Level 5/75: Southern Railway (Train Snipers ${Math.min(4, s.trainSnipersKilled)}/4 • Capture Gatling Wagon ${s.trainGatlingCaptured ? '✓' : '0/1'})`
      },
      {
        num: 6,
        title: 'Level 6/75 – Shadows of Boot Hill',
        formatProgress: (s) =>
          `Level 6/75: Boot Hill Graveyard (Vampires ${Math.min(4, s.bootHillVampires)}/4 • Silver Relics ${Math.min(2, s.bootHillRelics)}/2)`
      },
      {
        num: 7,
        title: 'Level 7/75 – The Sunken Catacombs',
        formatProgress: (s) =>
          `Level 7/75: Sunken Catacombs (Guardians ${Math.min(3, s.catacombGuardiansKilled)}/3 • Hellfire Repeater ${s.hellfireCollected ? '✓' : '0/1'})`
      },
      {
        num: 8,
        title: 'Level 8/75 – Blood Moon Reckoning',
        formatProgress: (s) =>
          s.bossActive
            ? `Level 8/75 [BLOOD MOON]: Slay LORD MALAKOR (${Math.max(0, Math.ceil(s.bossHp))}/${s.bossMaxHp} HP)!`
            : 'Level 8/75 [BLOOD MOON]: Ride west & face Lord Malakor at Boot Hill Chapel Altar!'
      },
      {
        num: 9,
        title: 'Level 9/75 – Trails of Thunder Plains',
        formatProgress: (s) =>
          `Level 9/75: Thunder Plains ↙ & Peaks ↖ (Plains Bison ${Math.min(3, s.bisonHunted || 0)}/3 • Mountain Cougars ${Math.min(2, s.cougarsHunted || 0)}/2)`
      },
      {
        num: 10,
        title: 'Level 10/75 – Legend of Silverpine Peak',
        formatProgress: (s) =>
          `Level 10/75: Silverpine Peak ↖ (White Stag ${Math.min(1, s.whiteStagsHunted || 0)}/1 • Alpha Wolves ${Math.min(3, s.alphaWolvesKilled || 0)}/3 • Moonstones ${Math.min(3, s.moonstonesCollected || 0)}/3)`
      },
      {
        num: 11,
        title: 'Level 11/75 – Siege of Fort Rattlesnake',
        formatProgress: (s) =>
          `Level 11/75: Outlaw Fort ↗ (Fort Desperados ${Math.min(5, s.fortBanditsKilled || 0)}/5 • Strongboxes ${Math.min(3, s.strongboxesRecovered || 0)}/3)`
      },
      {
        num: 12,
        title: 'Level 12/75 – Fall of General Cortez',
        formatProgress: (s) =>
          `Level 12/75: Fort Rattlesnake ↗ (Defeat Warlord GENERAL CORTEZ ${s.cortezDefeated ? '✓' : '0/1'})`
      },
      {
        num: 13,
        title: 'Level 13/75 – Cursed Ghost Town of Brimstone',
        formatProgress: (s) =>
          `Level 13/75: Brimstone ↘ (Raiders & Revenants ${Math.min(5, s.brimstoneFoesKilled || 0)}/5 • Cursed Totems ${Math.min(3, s.brimstoneTotemsShattered || 0)}/3)`
      },
      {
        num: 14,
        title: 'Level 14/75 – The Brimstone Marshal',
        formatProgress: (s) =>
          `Level 14/75: Brimstone Ghost Town ↘ (Defeat THE BRIMSTONE MARSHAL ${s.brimstoneMarshalDefeated ? '✓' : '0/1'})`
      },
      {
        num: 15,
        title: 'Level 15/75 – Whispers of the Stone Circle',
        formatProgress: (s) =>
          `Level 15/75: Ancient Stone Circle ↙ (Sun Runes ${Math.min(3, s.ancientRunesAttuned || 0)}/3 • Wendigo Stalkers ${Math.min(4, s.wendigosKilled || 0)}/4)`
      },
      {
        num: 16,
        title: 'Level 16/75 – Wrath of the Ancient Wendigo',
        formatProgress: (s) =>
          s.wendigoBossActive
            ? `Level 16/75 [STONE CIRCLE ↙]: Slay ANCIENT WENDIGO (${Math.max(0, Math.ceil(s.wendigoBossHp || 0))}/${s.wendigoBossMaxHp || 42} HP)!`
            : 'Level 16/75: Shoot or touch the Stone Circle Obelisk ↙ & slay THE ANCIENT WENDIGO!'
      },
      {
        num: 17,
        title: 'Level 17/75 – Master of Dustwood',
        formatProgress: (s) =>
          `Level 17/75: Frontier Mastery (Bounties Completed ${Math.min(5, s.totalBountiesDone || 0)}/5 • Master Gear/Smithing ${s.masterUpgradeBought ? '✓' : '0/1'})`
      },
      {
        num: 18,
        title: 'Level 18/75 – War Across Four Corners',
        formatProgress: (s) =>
          `Level 18/75: Four Corners Sweep (Elite Foes & Bosses ${Math.min(12, s.eliteKills || 0)}/12)`
      },
      {
        num: 19,
        title: 'Level 19/75 – Night of the Eclipse',
        formatProgress: (s) =>
          `Level 19/75: Eclipse Hunt (Vampires, Revenants & Wendigos ${Math.min(10, s.eclipseKills || 0)}/10)`
      },
      {
        num: 20,
        title: 'Level 20/75 – Eternal Blood Moon',
        formatProgress: (s) =>
          s.bossActive
            ? `Level 20/75 [BLOOD MOON]: Slay ASCENDED MALAKOR (${Math.max(0, Math.ceil(s.bossHp))}/${s.bossMaxHp} HP)!`
            : 'Level 20/75 [BLOOD MOON]: Summon & destroy Ascended Lord Malakor at Boot Hill Altar!'
      },
      {
        num: 21,
        title: 'Level 21/75 – Dustwood Homestead Founder',
        formatProgress: (s) =>
          `Level 21/75: Homestead Ranch (Buy 2 Ranch/Talent Upgrades in Town ${Math.min(2, s.ranchTotalRanks || 0)}/2)`
      },
      {
        num: 22,
        title: 'Level 22/75 – Loyal Frontier Warhound',
        formatProgress: (s) =>
          `Level 22/75: Faithful Hound (Recruit Warhound "Rex" at Homestead Ranch ${(s.warhoundRank || 0) >= 1 ? '✓' : '0/1'} • Hunt 4 Beasts ${Math.min(4, s.s22Beasts || 0)}/4)`
      },
      {
        num: 23,
        title: 'Level 23/75 – Golden Horseshoe Trail I',
        formatProgress: (s) =>
          `Level 23/75: Relic Explorer (Find 4 Golden Horseshoes across the map ${Math.min(4, s.horseshoesFound || 0)}/4)`
      },
      {
        num: 24,
        title: "Level 24/75 – Mirage of Dead Man's Oasis",
        formatProgress: (s) =>
          `Level 24/75: Dead Man's Oasis ↓ (Scarab Idols ${Math.min(3, s.oasisIdolsCollected || 0)}/3 • Oasis Stalkers ${Math.min(3, s.oasisFoesKilled || 0)}/3)`
      },
      {
        num: 25,
        title: 'Level 25/75 – Wrath of the Sandwraith King',
        formatProgress: (s) =>
          `Level 25/75: Dead Man's Oasis ↓ (Defeat SANDWRAITH KING ${s.sandwraithDefeated ? '✓' : '0/1'})`
      },
      {
        num: 26,
        title: 'Level 26/75 – Ranch Cattle Baron',
        formatProgress: (s) =>
          `Level 26/75: Frontier Economy (Reach 5 Ranch/Talent Upgrades ${Math.min(5, s.ranchTotalRanks || 0)}/5 • Complete 10 Quests ${Math.min(10, s.totalBountiesDone || 0)}/10)`
      },
      {
        num: 27,
        title: 'Level 27/75 – Frostfang Timber Expedition',
        formatProgress: (s) =>
          `Level 27/75: Frostfang Mill ↑ (Redwood Crates ${Math.min(3, s.millCratesCollected || 0)}/3 • Alpha Wolves ${Math.min(5, s.alphaWolvesKilled || 0)}/5)`
      },
      {
        num: 28,
        title: 'Level 28/75 – Old Goliath of the North',
        formatProgress: (s) =>
          `Level 28/75: Frostfang Mill ↑ (Defeat Elder Kodiak OLD GOLIATH ${s.goliathDefeated ? '✓' : '0/1'})`
      },
      {
        num: 29,
        title: 'Level 29/75 – Golden Horseshoe Trail II',
        formatProgress: (s) =>
          `Level 29/75: Relic Seeker (Find 8 Golden Horseshoes ${Math.min(8, s.horseshoesFound || 0)}/8)`
      },
      {
        num: 30,
        title: 'Level 30/75 – Fires of Diablo Caldera',
        formatProgress: (s) =>
          `Level 30/75: Diablo Caldera ↘ (Meteoric Cores ${Math.min(3, s.meteorCoresCollected || 0)}/3 • Hellhounds ${Math.min(3, s.hellhoundsKilled || 0)}/3)`
      },
      {
        num: 31,
        title: 'Level 31/75 – Fall of El Fuego',
        formatProgress: (s) =>
          `Level 31/75: Diablo Caldera ↘ (Defeat Obsidian Juggernaut EL FUEGO ${s.elFuegoDefeated ? '✓' : '0/1'})`
      },
      {
        num: 32,
        title: 'Level 32/75 – Master Gunsmith & Deadeye',
        formatProgress: (s) =>
          `Level 32/75: Master Gunslinger (Reach 12 Ranch/Talent Ranks ${Math.min(12, s.ranchTotalRanks || 0)}/12 • Complete 20 Quests ${Math.min(20, s.totalBountiesDone || 0)}/20)`
      },
      {
        num: 33,
        title: "Level 33/75 – Secrets of Raven's Roost",
        formatProgress: (s) =>
          `Level 33/75: Raven's Roost ↖ (Starlight Shards ${Math.min(3, s.starShardsCollected || 0)}/3 • Phantom Outlaws ${Math.min(3, s.observatoryFoesKilled || 0)}/3)`
      },
      {
        num: 34,
        title: 'Level 34/75 – Duel with Blackfeather',
        formatProgress: (s) =>
          `Level 34/75: Raven's Roost ↖ (Defeat Phantom Gunslinger BLACKFEATHER ${s.blackfeatherDefeated ? '✓' : '0/1'})`
      },
      {
        num: 35,
        title: 'Level 35/75 – Golden Horseshoe Trail III',
        formatProgress: (s) =>
          `Level 35/75: Master Tracker (Find 14 Golden Horseshoes ${Math.min(14, s.horseshoesFound || 0)}/14)`
      },
      {
        num: 36,
        title: 'Level 36/75 – Conquer All Eight Overlords',
        formatProgress: (s) => {
          const bCount = [
            s.bossDefeated, s.cortezDefeated, s.brimstoneMarshalDefeated, s.wendigoBossDefeated,
            s.sandwraithDefeated, s.goliathDefeated, s.elFuegoDefeated, s.blackfeatherDefeated
          ].filter(Boolean).length;
          return `Level 36/75: Eight Overlords (Unique World Bosses Defeated ${bCount}/8)`;
        }
      },
      {
        num: 37,
        title: 'Level 37/75 – Frontier Bounty Veteran',
        formatProgress: (s) =>
          `Level 37/75: Sheriff's Right Hand (Complete 35 Saloon Quests ${Math.min(35, s.totalBountiesDone || 0)}/35)`
      },
      {
        num: 38,
        title: 'Level 38/75 – Warhound Pack Alpha',
        formatProgress: (s) =>
          `Level 38/75: Rex Mastery (Upgrade Warhound to Rank 5 ${Math.min(5, s.warhoundRank || 0)}/5 • Elite Kills ${Math.min(35, s.eliteKills || 0)}/35)`
      },
      {
        num: 39,
        title: 'Level 39/75 – Golden Horseshoe Trail IV',
        formatProgress: (s) =>
          `Level 39/75: Grand Explorer (Find 20 Golden Horseshoes ${Math.min(20, s.horseshoesFound || 0)}/20)`
      },
      {
        num: 40,
        title: 'Level 40/75 – Baron of Dustwood Valley',
        formatProgress: (s) =>
          `Level 40/75: Homestead Tycoon (Reach 25 Total Ranch/Talent Upgrades ${Math.min(25, s.ranchTotalRanks || 0)}/25)`
      },
      {
        num: 41,
        title: 'Level 41/75 – Great Plains & Mountain Hunter',
        formatProgress: (s) =>
          `Level 41/75: Master Trapper (Bison ${Math.min(12, s.bisonHunted || 0)}/12 • Cougars ${Math.min(10, s.cougarsHunted || 0)}/10 • White Stags ${Math.min(4, s.whiteStagsHunted || 0)}/4)`
      },
      {
        num: 42,
        title: 'Level 42/75 – Outlaw Empire Breaker',
        formatProgress: (s) =>
          `Level 42/75: Lawbringer (Complete 55 Saloon Quests ${Math.min(55, s.totalBountiesDone || 0)}/55 • Total Kills ${Math.min(250, s.totalKills || 0)}/250)`
      },
      {
        num: 43,
        title: 'Level 43/75 – All 24 Golden Horseshoes',
        formatProgress: (s) =>
          `Level 43/75: Complete Relic Set (Find all 24 Golden Horseshoes ${Math.min(24, s.horseshoesFound || 0)}/24)`
      },
      {
        num: 44,
        title: 'Level 44/75 – Purge of the Shadow Wastes',
        formatProgress: (s) =>
          `Level 44/75: Shadow Purge (Eclipse & Night Fiends Slain ${Math.min(50, s.eclipseKills || 0)}/75)`
      },
      {
        num: 45,
        title: 'Level 45/75 – Grand Ranch Empire',
        formatProgress: (s) =>
          `Level 45/75: Empire Builder (Reach 40 Total Ranch/Talent Upgrades ${Math.min(40, s.ranchTotalRanks || 0)}/40)`
      },
      {
        num: 46,
        title: 'Level 46/75 – Hundred-Contract Marshal',
        formatProgress: (s) =>
          `Level 46/75: Marshal's Ledger (Complete 80 Saloon Quests ${Math.min(80, s.totalBountiesDone || 0)}/80)`
      },
      {
        num: 47,
        title: 'Level 47/75 – Slayer of Legends',
        formatProgress: (s) =>
          `Level 47/75: Elite Vanguard (Elite Enemies & Bosses Slain ${Math.min(80, s.eliteKills || 0)}/80)`
      },
      {
        num: 48,
        title: 'Level 48/75 – Mythic Arsenal & Ironhide',
        formatProgress: (s) =>
          `Level 48/75: Peak Power (Total Kills ${Math.min(450, s.totalKills || 0)}/450 • Ranch/Talent Ranks ${Math.min(55, s.ranchTotalRanks || 0)}/55)`
      },
      {
        num: 49,
        title: 'Level 49/75 – Centennial Bounty Legend',
        formatProgress: (s) =>
          `Level 49/75: Centennial Lawman (Complete 100 Saloon Quests ${Math.min(100, s.totalBountiesDone || 0)}/100)`
      },
      {
        num: 50,
        title: 'Level 50/75 – The Immortal Cowboy',
        formatProgress: (s) =>
          `Level 50/75 [CHAPTER I FINALE]: Slay Lord Malakor & Ancient Wendigo (${s.immortalFinaleMalakor ? 'Malakor ✓' : 'Malakor 0/1'} • ${s.immortalFinaleWendigo ? 'Wendigo ✓' : 'Wendigo 0/1'})!`
      },
      {
        num: 51,
        title: 'Level 51/75 – Trails of the Great Continent',
        formatProgress: (s) =>
          `Level 51/75: Outer Frontier (Attune 6 Waystone Cairns ${Math.min(6, s.waystonesAttuned || 0)}/6)`
      },
      {
        num: 52,
        title: 'Level 52/75 – Redwood Hollow Expedition',
        formatProgress: (s) =>
          `Level 52/75: Redwood Mist Valley ⇐ (Outer Wildlife Hunted ${Math.min(10, s.outerBeastsHunted || 0)}/10)`
      },
      {
        num: 53,
        title: 'Level 53/75 – Monarch of the Sequoias',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('thornback');
          return `Level 53/75: Twin-Falls Gorge ⇐ (Defeat World Boss THORNBACK ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 54,
        title: 'Level 54/75 – Golden Horseshoe Trail V',
        formatProgress: (s) =>
          `Level 54/75: Continent Seeker (Find 28 Golden Horseshoes ${Math.min(28, s.horseshoesFound || 0)}/28)`
      },
      {
        num: 55,
        title: 'Level 55/75 – Saltflat Telegraph War',
        formatProgress: (s) =>
          `Level 55/75: Saltflat Badlands ⇒ (Complete 115 Quests ${Math.min(115, s.totalBountiesDone || 0)}/115 • Elite Kills ${Math.min(95, s.eliteKills || 0)}/95)`
      },
      {
        num: 56,
        title: 'Level 56/75 – Fall of Colonel Vargas',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('vargas');
          return `Level 56/75: Alkali Salt Pan ⇒ (Defeat World Boss COLONEL VARGAS ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 57,
        title: 'Level 57/75 – Waystones of Four Horizons',
        formatProgress: (s) =>
          `Level 57/75: Pioneer Cairns (Attune 18 Waystone Cairns ${Math.min(18, s.waystonesAttuned || 0)}/18)`
      },
      {
        num: 58,
        title: 'Level 58/75 – Savanna Herds of Goldenreach',
        formatProgress: (s) =>
          `Level 58/75: Golden Savanna ⇓ (Outer Wildlife Hunted ${Math.min(25, s.outerBeastsHunted || 0)}/25)`
      },
      {
        num: 59,
        title: 'Level 59/75 – Overlord of Stampede Mesa',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('skar');
          return `Level 59/75: Goldenreach Mesa ⇓ (Defeat World Boss WARCHIEF SKAR ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 60,
        title: 'Level 60/75 – Ranch Cattle & Timber Magnate',
        formatProgress: (s) =>
          `Level 60/75: Homestead Dynasty (Reach 70 Ranch/Talent Ranks ${Math.min(70, s.ranchTotalRanks || 0)}/70)`
      },
      {
        num: 61,
        title: 'Level 61/75 – Boreal Fjord of Glacier Watch',
        formatProgress: (s) =>
          `Level 61/75: Glacier Watch ⇑ (Attune 30 Waystone Cairns ${Math.min(30, s.waystonesAttuned || 0)}/30)`
      },
      {
        num: 62,
        title: 'Level 62/75 – Terror of the Frozen Fjord',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('valkyr');
          return `Level 62/75: Glacierfjord Basin ⇑ (Defeat World Boss FENRIR MATRIARCH ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 63,
        title: 'Level 63/75 – Golden Horseshoe Trail VI',
        formatProgress: (s) =>
          `Level 63/75: Master Relic Hunter (Find 32 Golden Horseshoes ${Math.min(32, s.horseshoesFound || 0)}/32)`
      },
      {
        num: 64,
        title: 'Level 64/75 – Titans of Frostpeak & Sunfire',
        formatProgress: (s) => {
          const k = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('kaelith');
          const sol = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('solaris');
          return `Level 64/75: Far Citadels (${k ? 'Kaelith ✓' : 'Kaelith 0/1'} • ${sol ? 'Solaris ✓' : 'Solaris 0/1'})`;
        }
      },
      {
        num: 65,
        title: 'Level 65/75 – Lords of Mirage & Ashenforge',
        formatProgress: (s) => {
          const m = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('mirage_sovereign');
          const ig = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('ignis_rex');
          return `Level 65/75: Outer Bastions (${m ? 'Mirage ✓' : 'Mirage 0/1'} • ${ig ? 'Ignis Rex ✓' : 'Ignis Rex 0/1'})`;
        }
      },
      {
        num: 66,
        title: 'Level 66/75 – High Marshal of 150 Contracts',
        formatProgress: (s) =>
          `Level 66/75: Grand Ledger (Complete 150 Quests ${Math.min(150, s.totalBountiesDone || 0)}/150)`
      },
      {
        num: 67,
        title: 'Level 67/75 – All 36 Golden Horseshoes',
        formatProgress: (s) =>
          `Level 67/75: Complete Continent Relics (Find all 36 Golden Horseshoes ${Math.min(36, s.horseshoesFound || 0)}/36)`
      },
      {
        num: 68,
        title: 'Level 68/75 – Master of 42 Waystone Cairns',
        formatProgress: (s) =>
          `Level 68/75: Trailwarden (Attune 42 Waystone Cairns ${Math.min(42, s.waystonesAttuned || 0)}/42)`
      },
      {
        num: 69,
        title: 'Level 69/75 – Continental Big-Game Master',
        formatProgress: (s) =>
          `Level 69/75: Apex Safari (Outer Wildlife Hunted ${Math.min(60, s.outerBeastsHunted || 0)}/60 • Total Kills ${Math.min(900, s.totalKills || 0)}/900)`
      },
      {
        num: 70,
        title: 'Level 70/75 – Conqueror of All 16 World Bosses',
        formatProgress: (s) => {
          const core = [
            s.bossDefeated, s.cortezDefeated, s.brimstoneMarshalDefeated, s.wendigoBossDefeated,
            s.sandwraithDefeated, s.goliathDefeated, s.elFuegoDefeated, s.blackfeatherDefeated
          ].filter(Boolean).length;
          const outer = Array.isArray(s.continentBossesSlain) ? Math.min(8, s.continentBossesSlain.length) : 0;
          return `Level 70/75: Sixteen Overlords (Unique World Bosses Slain ${core + outer}/16)`;
        }
      },
      {
        num: 71,
        title: 'Level 71/75 – Supreme Homestead Governor',
        formatProgress: (s) =>
          `Level 71/75: Frontier Empire (Reach 90 Ranch/Talent Ranks ${Math.min(90, s.ranchTotalRanks || 0)}/90)`
      },
      {
        num: 72,
        title: 'Level 72/75 – All 54 Ancient Waystones',
        formatProgress: (s) =>
          `Level 72/75: Sacred Cartographer (Attune all 54 Waystone Cairns ${Math.min(54, s.waystonesAttuned || 0)}/54)`
      },
      {
        num: 73,
        title: 'Level 73/75 – Two-Hundred Bounty Legend',
        formatProgress: (s) =>
          `Level 73/75: Bicentennial Lawman (Complete 220 Quests ${Math.min(220, s.totalBountiesDone || 0)}/220)`
      },
      {
        num: 74,
        title: 'Level 74/75 – Scourge of a Thousand Outlaws',
        formatProgress: (s) =>
          `Level 74/75: Unrivaled Gunslinger (Total Kills ${Math.min(1500, s.totalKills || 0)}/1500 • Elites ${Math.min(180, s.eliteKills || 0)}/180)`
      },
      {
        num: 75,
        title: 'Level 75/75 – Sovereign of the 300-Hour Frontier',
        formatProgress: (s) =>
          `Level 75/75 [300H GRAND FINALE]: Complete 260 Quests (${Math.min(260, s.totalBountiesDone || 0)}/260) & Slay 200 Elites (${Math.min(200, s.eliteKills || 0)}/200)!`
      }
    ],
    sheriffBannerTitle: 'SHERIFF VANCE',
    sheriffQuotes: [
      '"Welcome to Dustwood! Hunt 2 deer north in Whispering Woods & buy an upgrade."',
      '"Cross the north timber bridge! A wolf pack & Grizzly terrorize Whispering Woods."',
      '"Captain Iron-Jaw\'s outlaws seized Crimson Canyon east. Clear their camp!"',
      '"Blast the Gold Mine barricades deep east, defeat Foreman Slade & grab the Mine Map!"',
      '"An armored Steam Train stopped south at z=75! Defeat the Snipers & seize the Gatling Wagon!"',
      '"Vampires stalk Boot Hill west! Slay 4 night fiends & recover 2 glowing Silver Relics."',
      '"Descend the stone stairs inside Boot Hill Chapel & claim the Hellfire Repeater!"',
      '"The Blood Moon rises! Ride west and strike down Lord Malakor at the Chapel!"',
      '"Malakor fled into shadow! Ride SW ↙ to Thunder Plains & NW ↖ to hunt Bison & Cougars."',
      '"Climb NW ↖ to Silverpine Peak! Hunt the White Stag, Alpha Wolves & touch 3 Moonstones."',
      '"General Cortez built Fort Rattlesnake NE ↗! Storm the gates & recover 3 Strongboxes!"',
      '"Finish the siege NE ↗! Take down Warlord General Cortez inside Fort Rattlesnake!"',
      '"Ride SE ↘ to cursed Brimstone Ghost Town! Shatter 3 Brimstone Totems & clear the raiders!"',
      '"The undead Brimstone Marshal rules SE ↘ Ghost Town. Put him in the ground!"',
      '"Ride SW ↙ to the Ancient Stone Circle! Attune 3 Sun Runes & hunt 4 Wendigo Stalkers."',
      '"Touch or shoot the green Obelisk in the Stone Circle ↙ to summon & slay the Ancient Wendigo!"',
      '"Complete 5 Saloon Bounties & forge Mythic Armor or Gunsmith Weapon Mastery in town!"',
      '"Sweep all four corners of the Frontier and defeat 12 Elite Outlaws, Revenants or Bosses!"',
      '"Darkness gathers! Slay 10 Vampires, Revenants or Wendigos to break the Eclipse!"',
      '"Ascended Lord Malakor awaits at Boot Hill Altar ←! End the Blood Moon once and for all!"',
      '"Visit your new Homestead Ranch in Dustwood SE! Invest in Cattle, Talents & recruit Warhound Rex!"',
      '"Explore all 12 regions, collect 24 Golden Horseshoes, defeat all 8 Bosses & reach 100% in the Codex [K]!"'
    ],

    // Town & 12-Region Signs
    signSaloonTitle: 'SALOON',
    signSaloonSub: 'TAVERN & BOUNTIES',
    signTailorTitle: 'TAILOR',
    signTailorSub: 'ARMOR & MAX HP',
    signGunsmithTitle: 'GUNSMITH',
    signGunsmithSub: 'WEAPONS & MASTERY',
    signSafeHouseTitle: 'SAFE HOUSE',
    signSafeHouseSub: 'SHERIFF SHELTER',
    signHomesteadTitle: 'HOMESTEAD RANCH',
    signHomesteadSub: 'EMPIRE • TALENTS • HOUND',
    signMineTitle: 'ABANDONED MINE',
    signMineSub: 'CRIMSON GOLD VEIN',
    signChapelTitle: 'BOOT HILL CHAPEL',
    signChapelSub: 'SUNKEN CATACOMBS & ALTAR',
    signSilverpineTitle: 'SILVERPINE PEAK',
    signSilverpineSub: 'MOONSTONE GROVE',
    signFortTitle: 'FORT RATTLESNAKE',
    signFortSub: 'CORTÉZ STRONGHOLD',
    signBrimstoneTitle: 'BRIMSTONE',
    signBrimstoneSub: 'CURSED GHOST TOWN',
    signStoneCircleTitle: 'ANCIENT STONE CIRCLE',
    signStoneCircleSub: 'THUNDER PLAINS OBELISK',
    signOasisTitle: "DEAD MAN'S OASIS",
    signOasisSub: 'SUNKEN MIRAGE TEMPLE',
    signMillTitle: 'FROSTFANG MILL',
    signMillSub: 'OLD GOLIATH DEN',
    signCalderaTitle: 'DIABLO CALDERA',
    signCalderaSub: 'OBSIDIAN FORGE',
    signObservatoryTitle: "RAVEN'S ROOST",
    signObservatorySub: 'ASTRAL OBSERVATORY',

    roadWoodsTitle: '↑ WHISPERING WOODS',
    roadWoodsSub: 'River Bridge • Deer • Grizzlies',
    roadCanyonTitle: '→ CRIMSON CANYON',
    roadCanyonSub: 'Outlaw Camp & Deep Mine',
    roadGraveyardTitle: '← BOOT HILL',
    roadGraveyardSub: 'Graveyard & Sunken Catacombs',
    roadRailwayTitle: '↓ SOUTHERN RAILWAY',
    roadRailwaySub: 'Armored Steam Train & Bridge',
    roadTownTitle: 'DUSTWOOD TOWN',
    roadTownSub: 'Saloon • Ranch • Horse',
    roadSilverpineTitle: '↖ SILVERPINE PEAK',
    roadSilverpineSub: 'White Stag • Cougars • Moonstones',
    roadFortTitle: '↗ FORT RATTLESNAKE',
    roadFortSub: 'Outlaw Fort & General Cortez',
    roadBrimstoneTitle: '↘ BRIMSTONE TOWN',
    roadBrimstoneSub: 'Ghost Town & Brimstone Marshal',
    roadStoneCircleTitle: '↙ THUNDER PLAINS',
    roadStoneCircleSub: 'Bison • Stone Circle • Wendigo',
    roadOasisTitle: "↓ DEAD MAN'S OASIS",
    roadOasisSub: 'Mirage Temple & Sandwraith King',
    roadMillTitle: '↑ FROSTFANG MILL',
    roadMillSub: 'Sawmill & Old Goliath Kodiak',
    roadCalderaTitle: '↘ DIABLO CALDERA',
    roadCalderaSub: 'Obsidian Forge & El Fuego',
    roadObservatoryTitle: "↖ RAVEN'S ROOST",
    roadObservatorySub: 'Astral Ruin & Blackfeather',

    // Homestead Ranch, Passive Empire, Cowboy Talents & Warhound Companion
    homesteadBoardTitle: 'HOMESTEAD RANCH & TALENTS',
    homesteadInfo: (gold, pelts, incomePerMin, houndRank) =>
      `Gold: ${gold} • Pelts: ${pelts} • Ranch Income: +${incomePerMin} Gold/min${houndRank > 0 ? ` • Rex Lv.${houndRank}` : ''}`,
    homesteadSlots: {
      cattle: (lv, maxLv, cost) =>
        lv >= maxLv
          ? `Cattle & Gold Shares [MAX Lv.${lv}] -> +${lv * 8} Gold/min + Rations`
          : `Cattle & Gold Shares Lv.${lv + 1}/${maxLv} (${cost} Gold) -> +8 Gold/min + Food`,
      trapper: (lv, maxLv, cost) =>
        lv >= maxLv
          ? `Trapper's Trading Post [MAX Lv.${lv}] -> Passive Pelts & Bonus Loot`
          : `Trapper's Post Lv.${lv + 1}/${maxLv} (${cost} Gold) -> Passive Pelts & +Loot`,
      deadeye: (lv, maxLv, cost) =>
        lv >= maxLv
          ? `Deadeye Gunslinger Talent [MAX Lv.${lv}] -> +${lv * 12}% All Dmg`
          : `Deadeye Talent Lv.${lv + 1}/${maxLv} (${cost} Gold) -> +12% All Weapon Dmg`,
      trailblazer: (lv, maxLv, costGold, costPelts) =>
        lv >= maxLv
          ? `Ironhide & Mustang Speed [MAX Lv.${lv}] -> +${lv * 10} HP & +${lv * 2}% Speed`
          : `Ironhide & Mustang Lv.${lv + 1}/${maxLv} (${costGold}G + ${costPelts}P) -> +10 Max HP & +Speed`,
      warhound: (lv, maxLv, costGold, costPelts) =>
        lv === 0
          ? `Recruit Loyal Warhound "Rex" (${costGold}G + ${costPelts}P) -> Fights Beside You!`
          : (lv >= maxLv
            ? `Loyal Warhound "Rex" [MAX Lv.${lv}] -> ${+(1.5 + lv * 0.9).toFixed(1)} Bite Dmg`
            : `Train Warhound "Rex" Lv.${lv + 1}/${maxLv} (${costGold}G + ${costPelts}P) -> Stronger Attack`)
    },
    homesteadMsgMaxed: 'Maximum rank reached for this Homestead upgrade!',
    homesteadMsgNoRes: 'Need more Gold or Pelts! Complete bounties or hunt wild game.',
    homesteadMsgBought: (name, lv) => `Upgraded ${name} to Rank ${lv}!`,
    ranchIncomeToast: (goldGain, foodGain, peltGain) =>
      `💰 Homestead Ranch Dividend: +${goldGain} Gold${foodGain > 0 ? `, +${foodGain} Food` : ''}${peltGain > 0 ? `, +${peltGain} Pelt` : ''}!`,
    horseshoeToast: (count, pct) =>
      `🧲 Golden Horseshoe Found (${count}/36)! +50 Gold & +${pct}% Permanent Gold/Dmg Bonus!`,

    // Dynamic World Events
    worldEvents: {
      gold_rush: '☀ GOLD RUSH EVENT (90s): 2x Gold from all enemies, pickups & bounties!',
      great_migration: '🦌 GREAT MIGRATION (90s): +1 Extra Pelt & +1 Extra Food on every hunt!',
      frontier_storm: '⚡ THUNDERSTORM SURGE (90s): +35% All Weapon Damage & +50% Gold!',
      blood_eclipse: '🌑 BLOOD ECLIPSE (90s): 2x Gold & +1 Extra Pelt across the Frontier!'
    },

    // 100% Completionist Codex & Stagecoach Fast Travel [K]
    codexBtn: (pct) => `📖 Codex & Travel: ${pct}%`,
    codexTitle: 'FRONTIER CODEX, 300H COMPLETION & STAGECOACH TRAVEL',
    codexCloseBtn: 'Close [K]',
    codexOverallLabel: (pct, hours) => `Total 300h Completion: ${pct}%  •  Playtime: ${hours}`,
    codexPillars: (d) => [
      `1. Grand Campaign: Level ${Math.min(75, d.level)} / 75`,
      `2. Frontier Prestige: Rank ${Math.min(25, d.prestige)} / 25`,
      `3. Saloon Quests Cleared: ${d.bounties} / 450`,
      `4. NPC Zone Story Quests: ${d.zoneQuests || 0} / 90`,
      `5. Golden Horseshoes Found: ${d.horseshoes} / 36 (+${d.horseshoes * 2}% Bonus)`,
      `6. Pioneer Waystone Cairns: ${d.waystones || 0} / 54 (+${d.waystones || 0}% Power)`,
      `7. Unique World Bosses Slain: ${d.bosses} / 16`,
      `8. Homestead Ranch & Rex Ranks: ${d.ranchRanks} / 105`,
      `9. Armor, Relics & Mastery: ${d.gearRanks} / 55`,
      `10. Frontier Combat & Hunts: ${d.kills} / 4500`
    ],
    codexTravelHeader: '🐎 STAGECOACH FAST TRAVEL (Instant Ride Across 4km × 4km Continent):',
    codexRegions: [
      { id: 'town', label: 'Dustwood Town (Hub & Shops)', x: 0, z: 13.5, yaw: 0 },
      { id: 'woods', label: '↑ Whispering Woods Bridge', x: 0, z: -69.5, yaw: 0 },
      { id: 'canyon', label: '→ Crimson Canyon & Mine', x: 112.0, z: -1.5, yaw: -1.57 },
      { id: 'railway', label: '↓ Armored Steam Train', x: 4.0, z: 65.5, yaw: 3.14 },
      { id: 'boothill', label: '← Boot Hill Chapel & Crypt', x: -102.0, z: -1.5, yaw: 1.57 },
      { id: 'silverpine', label: '↖ Silverpine Peak (550m)', x: -378.0, z: -376.0, yaw: 0.78 },
      { id: 'fort', label: '↗ Fort Rattlesnake (550m)', x: 410.0, z: -352.0, yaw: 0 },
      { id: 'brimstone', label: '↘ Brimstone Ghost Town (560m)', x: 394.0, z: 390.0, yaw: -1.57 },
      { id: 'stonecircle', label: '↙ Thunder Plains Circle (560m)', x: -384.0, z: 395.0, yaw: 1.57 },
      { id: 'oasis', label: "↓ Dead Man's Oasis (420m)", x: -18.0, z: 404.0, yaw: 3.14 },
      { id: 'mill', label: '↑ Frostfang Timber Mill (430m)', x: 14.0, z: -415.0, yaw: 0 },
      { id: 'caldera', label: '↘ Diablo Caldera Forge (505m)', x: 463.0, z: 165.0, yaw: -1.57 },
      { id: 'observatory', label: "↖ Raven's Roost Ruin (500m)", x: -455.0, z: -175.0, yaw: 1.57 },
      { id: 'silver_creek', label: '↖ Silver Creek Town (Safe Haven)', x: -275.0, z: -266.0, yaw: 0 },
      { id: 'copper_mesa', label: '↗ Copper Mesa Town (Safe Haven)', x: 290.0, z: -246.0, yaw: 0 },
      { id: 'sanctuary_springs', label: '↙ Sanctuary Springs (Safe Haven)', x: -280.0, z: 266.0, yaw: 3.14 },
      { id: 'ironwood_crossing', label: '↘ Ironwood Crossing (Safe Haven)', x: 285.0, z: 261.0, yaw: 3.14 },
      { id: 'frostpeak_citadel', label: '↖↖ Frostpeak Citadel (Far North 1.2km)', x: -860.0, z: -861.0, yaw: 0 },
      { id: 'sunfire_canyon', label: '↗↗ Sunfire Canyon City (Far NE 1.2km)', x: 890.0, z: -821.0, yaw: 0 },
      { id: 'emerald_mirage', label: '↙↙ Emerald Mirage Lagoon (Far SW 1.2km)', x: -880.0, z: 851.0, yaw: 3.14 },
      { id: 'ashenforge_bastion', label: '↘↘ Ashenforge Bastion (Far SE 1.2km)', x: 875.0, z: 866.0, yaw: 3.14 },
      { id: 'redwood_hollow', label: '⇐ Redwood Hollow (Sequoia West 1.5km)', x: -1460.0, z: -301.0, yaw: 0 },
      { id: 'saltflat_station', label: '⇒ Saltflat Station (Alkali East 1.5km)', x: 1480.0, z: -241.0, yaw: 0 },
      { id: 'goldenreach_ranch', label: '⇓ Goldenreach Town (Savanna South 1.5km)', x: -310.0, z: 1471.0, yaw: 3.14 },
      { id: 'glacier_watch', label: '⇑ Glacier Watch (Boreal Fjord 1.5km)', x: 330.0, z: -1491.0, yaw: 0 }
    ],

    // Tailor Shop (Outfits Tiers 1–4 + Repeatable Max HP Reinforcement & Rations)
    tailorBoardTitle: "TAILOR'S ARMOR & OUTFIT SHOP",
    tailorInfo: (pelts, outfit, maxHp, gold = 0) =>
      `Gold: ${gold}  •  Pelts: ${pelts}  •  Armor: ${outfit}  •  Max HP: ${maxHp || 100}`,
    tailorButtons: [
      'Leather Vest (35 Gold or 2 Pelts) -> 25% Armor +20 HP',
      'Direwolf Armor (180 Gold or 4 Pelts) -> 55% Armor +75 HP',
      'Vampire Hunter Armor (340 Gold or 6 Pelts) -> 70% Armor +110 HP'
    ],
    tailorMythicBtn: (owned) =>
      owned
        ? 'Golden Legend Armor -> 85% Armor +240 HP [EQUIPPED]'
        : 'Golden Legend Armor (1200 Gold or 16 Pelts) -> 85% Armor +240 HP',
    tailorReinforceBtn: (cost, maxHp) =>
      maxHp >= 300
        ? `Reinforced Frontier Padding (Max ${maxHp} HP Reached!)`
        : `Reinforce Armor Padding (${cost} Pelts) -> +15 Max HP (Now ${maxHp})`,
    tailorRationsBtn: 'Smoked Venison Pack (2 Pelts) -> +4 Food & Full Heal',
    equippedTag: '[EQUIPPED]',
    ownedTag: '[OWNED]',
    tailorMsgSame: 'Already at maximum upgrade for this slot!',
    tailorMsgBetter: 'You already wear stronger armor!',
    tailorMsgNoPelts: 'Not enough Gold or Pelts! Complete Quests [J] or buy Gold in [B]!',
    tailorMsgCrafted: 'New frontier gear crafted!',
    tailorMsgHpUp: (hp) => `Armor reinforced! Max Health increased to ${hp} HP!`,
    tailorMsgRations: '+4 Food & Full Health restored!',

    // Gunsmith Shop (Weapons + Repeatable Weapon Mastery Rank +1..+30)
    gunsmithBoardTitle: "GUNSMITH'S ARMORY",
    gunsmithInfo: (gold, pelts, dyn, mastery = 0) =>
      `Gold: ${gold}  •  Pelts: ${pelts}  •  Dynamite: ${dyn}${mastery > 0 ? `  •  Mastery +${mastery * 20}%` : ''}`,
    gunsmithButtons: [
      'Double-Barrel Shotgun (45 Gold) -> 6-Pellet Heavy Blast',
      'Winchester Rifle (80 Gold) -> Long-Range Precision (3x Dmg)',
      'Silver Crossbow (155 Gold or 65G+2P) -> 3x Burn vs Undead',
      '3x Dynamite Pack (15 Gold) -> Thrown 2.2s Explosive Blast',
      'Hellfire Repeater (420 Gold / Lv7: 120G) -> Rapid Silver Gatling'
    ],
    gunsmithMasteryBtn: (nextRank, cost) =>
      `Forge Masterwork Rifling Lv.${nextRank} (${cost} Gold) -> +20% All Weapon Dmg`,
    gunsmithMsgLockedLevel: 'Unlock the Sunken Catacombs (Level 7) or claim it below Boot Hill Chapel!',
    gunsmithMsgOwned: 'Weapon unlocked! Switched to it.',
    gunsmithMsgNoGold: 'Not enough Gold! Hunt bounties, strongboxes or bosses.',
    gunsmithMsgNoPelts: 'Need 2 Pelts + 65 Gold for Silver Crossbow!',
    gunsmithMsgBoughtWeapon: (name) => `Unlocked & equipped: ${name}!`,
    gunsmithMsgBoughtDynamite: (count) => `+3 Dynamite purchased! (Total: ${count})`,
    gunsmithMsgMasteryUp: (rank, pct) => `Weapon Mastery Lv.${rank} forged! (+${pct}% Damage!)`,

    // Sequential Rotating Bounty & Quest Board (36 Hand-Crafted Quests + Infinite Contracts #37..#999+)
    questBoardTitle: "SHERIFF'S BOUNTY BOARD",
    questBoardActiveSub: (seq, title, prog, goal, done, gold) =>
      `Active: #${seq} ${title} (${prog}/${goal})  •  Done: ${done}  •  Gold: ${gold}`,
    questBoardIdleSub: (done, gold) =>
      `Pick any quest below (or press J)  •  Completed: ${done}  •  Gold: ${gold}`,
    badgeOpen: 'OPEN',
    badgeActive: 'ACTIVE',
    badgeCompleted: '✓ COMPLETED!',
    questCompletedSlotLine1: (seq, title) => `✓ #${seq} ${title} — COMPLETED!`,
    questCompletedSlotLine2: (rewardSummary) => `Paid: ${rewardSummary}  •  Loading next quest...`,
    questMsgActiveNow: (seq, title, prog, goal) => `Active quest: #${seq} ${title} (${prog}/${goal})`,
    questMsgAccepted: (seq, title) => `Quest #${seq} accepted: ${title}!`,
    questMsgCompletedToast: (seq, title, rewardSummary) => `✓ COMPLETED #${seq} ${title}! (${rewardSummary})`,

    // 4 World Lore / Wanted Posters
    posters: [
      {
        header: 'WANTED — $500 GOLD',
        title: 'CAPTAIN IRON-JAW',
        lines: [
          'Leader of the Crimson Canyon Outlaws.',
          'Allied with General Cortez NE at',
          'Fort Rattlesnake in the Badlands.',
          'Clear their camps & seize their gold!'
        ]
      },
      {
        header: 'DUSTWOOD CHRONICLE',
        title: 'THE FOUR CORNERS',
        lines: [
          'NW: Silverpine Peak & White Stag.',
          'NE: Fort Rattlesnake & General Cortez.',
          'SE: Cursed Brimstone Ghost Town.',
          'SW: Thunder Plains & Ancient Wendigo.'
        ]
      },
      {
        header: "FOREMAN'S LOG — 1884",
        title: 'THE CRIMSON VEIN',
        lines: [
          'We struck rich gold deep in the canyon,',
          'but broke into a sealed black crypt.',
          'Cold fog poured west toward Boot Hill.',
          'Grab the gold — beware the dark!'
        ]
      },
      {
        header: 'ANCIENT EPITAPH',
        title: 'LORD MALAKOR',
        lines: [
          'Beneath Boot Hill Chapel sleeps the',
          'Vampire Overlord of the Western Wastes.',
          'Shoot the Chapel Altar or Stone Circle',
          'Obelisk to challenge the Elder Bosses!'
        ]
      }
    ],
    bossBarTitle: 'LORD MALAKOR — VAMPIRE LORD',
    wendigoBossBarTitle: 'ANCIENT WENDIGO — ELDER DREAD',
    cortezBarTitle: 'GENERAL CORTEZ — FORT WARLORD',
    marshalBarTitle: 'BRIMSTONE MARSHAL — UNDEAD LAW',
    sandwraithBarTitle: 'SANDWRAITH KING — OASIS OVERLORD',
    goliathBarTitle: 'OLD GOLIATH — ELDER KODIAK',
    elFuegoBarTitle: 'EL FUEGO — OBSIDIAN JUGGERNAUT',
    blackfeatherBarTitle: 'BLACKFEATHER — PHANTOM GUNSLINGER',
    captainLabel: 'BANDIT CAPTAIN'
  },

  no: {
    langBtn: 'Språk: EN / [NO]',
    wristLangBtn: 'SPRÅK: NO',
    saloonLangSign: 'SPRÅK: EN / [NO]',
    saloonLangSub: 'Klikk eller skyt for å bytte',
    pcHintHtml:
      'PC: WASD = gå • Space = Hopp • Ctrl/Z = Dukk • E/Klikk = Bruk våpen i stativ • X = Leirbål • V = 1./3.-person • B = Butikk • G = Evne • M = Co-op • K = Kodeks • J = Oppdrag • 1–6/Q = våpen • C/R = hest<br />' +
      'Telefon & Pad: Venstre spak = gå • ⬆️ Hopp / ⬇️ Dukk • BRUK = Ta våpen • Meta Quest VR: Høyre stikke ↑ Hopp / ↓ Dukk • Grip = Ta våpen • Venstre arm = Oppdrag!',
    sensBtn: (pct) => `⚙ Følsomhet: ${pct}%`,
    sensTitle: 'KONTROLLER, GRAFIKK & LAGRING',
    sensLookLabel: 'Sikte-følsomhet',
    sensInvertLabel: 'Inverter opp/ned',
    sensVrTurnLabel: 'VR-svingemodus',
    sensVrSnap: 'Trinn 30°',
    sensVrSmooth: 'Myk sving',
    sensPerfLabel: 'Grafikk / Ytelse',
    sensPerfAuto: 'Auto (Jevn)',
    sensPerfFast: 'Maks FPS',
    sensPerfUltra: 'Ultra',
    sensResetBtn: 'Nullstill kontroller 100%',
    careerSaveLabel: 'Karriere (Autolagret)',
    careerResetBtn: 'Nytt spill (Nullstill)',
    careerResetConfirmBtn: 'Bekreft sletting?',
    careerSavedTag: 'Autolagret ✓',
    touchFire: 'SKYT',
    touchWeapon: 'VÅPEN',
    touchHorse: 'HEST',
    touchEat: 'SPIS +35',
    touchUse: 'DØR / VELG',
    touchTime: 'DAG / NATT',
    hudHealth: 'Helse',
    hudGold: 'Gull',
    hudFood: 'Mat',
    hudEatHint: '(E)',
    hudPelts: 'Skinn',
    hudWood: 'Ved',
    hudOutfit: 'Antrekk',
    hudWeapon: 'Våpen',
    hudDynamite: 'Dynamitt',
    hudTime: 'Tid',
    hudTargets: 'Blinker',
    hudTitle: 'Tittel',
    hudKills: 'Nedlagt',
    hudPlaytime: 'Spilletid',
    hudMastery: 'Mestring',
    hiddenStatus: 'Status: TRYGT FRISTED / LEIRBÅL 🔥 (Monstre holdes unna)',
    horseRidingHud: 'Hest: GALOPPERER',
    horseCallBtn: 'ROP PÅ HEST',
    horseMountBtn: 'GÅ AV HEST',
    horseCalledMsg: 'Mustangen galopperte til deg! Trykk R (eller venstre grip) for å sitte opp.',
    day: 'Dag',
    night: 'Natt',
    outfits: [
      'Nybygger-skjorte',
      'Speider-lærvest',
      'Prærie-støvfrakk',
      'Vargpels-rustning',
      'Vampyrjeger-rustning',
      'Marskalk-pansring',
      'Legendarisk Gullrustning'
    ],
    weapons: {
      revolver: 'Peacemaker',
      revolverGold: 'Gull-revolver',
      shotgun: 'Avsaget Hagle',
      rifle: 'Winchester Rifle',
      crossbow: 'Sølv-armbrøst',
      dynamite: 'Dynamitt',
      hellfire: 'Hellfire-karabin'
    },
    legendTitle: 'Legenden på Grenselandet',
    prestigeTitle: (rank) => `Udødelig Grenselandshelt (Prestisje ${rank})`,
    wristHeader: 'COWBOY-STATUS',
    wristLegendPrefix: 'HELT • ',
    eatBtn: 'SPIS (+35 HP)',
    weaponCycleBtn: (wName) => `VÅPEN: ${wName}`,
    questPrefix: 'Oppdrag',
    questNone: 'Oppdrag: Trykk linjen / [J] eller velg på Saloon-tavlen',
    questAllDone: 'Oppdrag: Nye oppdrag klare på Saloon-tavlen!',
    questHudIdleBtn: (seq, title) => `📜 Neste oppdrag [J]: #${seq} ${title} (Klikk her eller på Saloon-tavlen)`,
    questHudActiveBtn: (seq, title, prog, goal, rewardShort) =>
      `🎯 AKTIVT #${seq}: ${title} (${prog}/${goal})  •  ${rewardShort}`,
    questHudDoneBanner: (seq, title, rewardShort) =>
      `✓ FULLFØRT #${seq}: ${title}! (${rewardShort}) — Klikk her eller [J] for neste oppdrag!`,

    // 20-stegs hovedkampanje + Evige Prestisje-kapitler (48+ timers progresjon)
    storyPrefix: 'Kampanje',
    formatPrestigeProgress: (s) => {
      const ch = s.currentLevel;
      const pRank = s.prestigeRank || 1;
      const beasts = Math.min(s.prestigeGoalBeasts || 8, s.prestigeBeasts || 0);
      const foes = Math.min(s.prestigeGoalFoes || 10, s.prestigeFoes || 0);
      const bosses = Math.min(s.prestigeGoalBosses || 1, s.prestigeBosses || 0);
      return `Prestisje ${pRank} • Kapittel ${ch}: Grenselandsoperasjon (Storvilt ${beasts}/${s.prestigeGoalBeasts || 8} • Fiender ${foes}/${s.prestigeGoalFoes || 10} • Verdensboss ${bosses}/${s.prestigeGoalBosses || 1})`;
    },
    storyComplete: 'Kampanje fullført: Legenden på Grenselandet! Fortsett evige Prestisje-kapitler og dusører.',
    acts: [
      {
        num: 1,
        title: 'Level 1/75 – Fremmed i Dustwood',
        formatProgress: (s) => {
          const parts = [];
          parts.push(s.talkedSheriff ? 'Sheriff ✓' : 'Snakk med Sheriff Vance');
          parts.push(`Hjort ${Math.min(2, s.act1Deer)}/2`);
          parts.push(s.boughtGear ? 'Oppgradering ✓' : 'Kjøp antrekk/våpen');
          return `Level 1/75: Fremmed i Dustwood (${parts.join(' • ')})`;
        }
      },
      {
        num: 2,
        title: 'Level 2/75 – Rovdyrene i Whispering Woods',
        formatProgress: (s) =>
          `Level 2/75: Whispering Woods (Ulver ${Math.min(3, s.level2Wolves)}/3 • Grizzly ${s.grizzlyDefeated ? '✓' : '0/1'})`
      },
      {
        num: 3,
        title: 'Level 3/75 – Lovløse i Crimson Canyon',
        formatProgress: (s) =>
          `Level 3/75: Crimson Canyon (Banditter ${Math.min(4, s.act2Bandits)}/4 • Kaptein ${s.captainDefeated ? '✓' : '0/1'})`
      },
      {
        num: 4,
        title: 'Level 4/75 – Den Forlatte Gullgruven',
        formatProgress: (s) =>
          `Level 4/75: Dyp Gullgruve (Barrikader ${Math.min(2, s.barricadesCleared)}/2 • Formann Slade ${s.sladeDefeated ? '✓' : '0/1'} • Gruvekart ${s.mineMapCollected ? '✓' : '0/1'})`
      },
      {
        num: 5,
        title: 'Level 5/75 – Det Pansrede Damptoget',
        formatProgress: (s) =>
          `Level 5/75: Søndre Jernbane (Tog-skarpskyttere ${Math.min(4, s.trainSnipersKilled)}/4 • Erobre Gatling-vogn ${s.trainGatlingCaptured ? '✓' : '0/1'})`
      },
      {
        num: 6,
        title: 'Level 6/75 – Skyggene på Boot Hill',
        formatProgress: (s) =>
          `Level 6/75: Boot Hill Kirkegård (Vampyrer ${Math.min(4, s.bootHillVampires)}/4 • Sølvrelikvier ${Math.min(2, s.bootHillRelics)}/2)`
      },
      {
        num: 7,
        title: 'Level 7/75 – Den Sunkne Katakombe',
        formatProgress: (s) =>
          `Level 7/75: Sunkne Katakombe (Voktere ${Math.min(3, s.catacombGuardiansKilled)}/3 • Hellfire-karabin ${s.hellfireCollected ? '✓' : '0/1'})`
      },
      {
        num: 8,
        title: 'Level 8/75 – Blodmånens Oppgjør',
        formatProgress: (s) =>
          s.bossActive
            ? `Level 8/75 [BLODMÅNE]: Beseir LORD MALAKOR (${Math.max(0, Math.ceil(s.bossHp))}/${s.bossMaxHp} HP)!`
            : 'Level 8/75 [BLODMÅNE]: Ri vest til Boot Hill og møt Lord Malakor ved Kapellalteret!'
      },
      {
        num: 9,
        title: 'Level 9/75 – Tordensletten & Fjellpasset',
        formatProgress: (s) =>
          `Level 9/75: Thunder Plains ↙ & Fjell ↖ (Præriebison ${Math.min(3, s.bisonHunted || 0)}/3 • Fjellpuma ${Math.min(2, s.cougarsHunted || 0)}/2)`
      },
      {
        num: 10,
        title: 'Level 10/75 – Legenden på Silverpine Peak',
        formatProgress: (s) =>
          `Level 10/75: Silverpine Peak ↖ (Hvit Kronhjort ${Math.min(1, s.whiteStagsHunted || 0)}/1 • Alfa-ulver ${Math.min(3, s.alphaWolvesKilled || 0)}/3 • Månesteiner ${Math.min(3, s.moonstonesCollected || 0)}/3)`
      },
      {
        num: 11,
        title: 'Level 11/75 – Beleiringen av Fort Rattlesnake',
        formatProgress: (s) =>
          `Level 11/75: Bandittfortet ↗ (Fort-desperadoer ${Math.min(5, s.fortBanditsKilled || 0)}/5 • Pengekasser ${Math.min(3, s.strongboxesRecovered || 0)}/3)`
      },
      {
        num: 12,
        title: 'Level 12/75 – General Cortez sitt Fall',
        formatProgress: (s) =>
          `Level 12/75: Fort Rattlesnake ↗ (Beseir krigsherren GENERAL CORTEZ ${s.cortezDefeated ? '✓' : '0/1'})`
      },
      {
        num: 13,
        title: 'Level 13/75 – Spøkelsesbyen Brimstone',
        formatProgress: (s) =>
          `Level 13/75: Brimstone ↘ (Plyndrere & Gjengangere ${Math.min(5, s.brimstoneFoesKilled || 0)}/5 • Svovel-totemer ${Math.min(3, s.brimstoneTotemsShattered || 0)}/3)`
      },
      {
        num: 14,
        title: 'Level 14/75 – Den Udøde Marskalken',
        formatProgress: (s) =>
          `Level 14/75: Spøkelsesbyen Brimstone ↘ (Beseir BRIMSTONE MARSHAL ${s.brimstoneMarshalDefeated ? '✓' : '0/1'})`
      },
      {
        num: 15,
        title: 'Level 15/75 – Steinringens Hemmelighet',
        formatProgress: (s) =>
          `Level 15/75: Steinringen ↙ (Solruner ${Math.min(3, s.ancientRunesAttuned || 0)}/3 • Wendigo-rovdyr ${Math.min(4, s.wendigosKilled || 0)}/4)`
      },
      {
        num: 16,
        title: 'Level 16/75 – Ur-Wendigoens Vrede',
        formatProgress: (s) =>
          s.wendigoBossActive
            ? `Level 16/75 [STEINRINGEN ↙]: Beseir ANCIENT WENDIGO (${Math.max(0, Math.ceil(s.wendigoBossHp || 0))}/${s.wendigoBossMaxHp || 42} HP)!`
            : 'Level 16/75: Skyt eller berør Obelisken i Steinringen ↙ og beseir ANCIENT WENDIGO!'
      },
      {
        num: 17,
        title: 'Level 17/75 – Mester av Dustwood',
        formatProgress: (s) =>
          `Level 17/75: Grenselandsmester (Dusører fullført ${Math.min(5, s.totalBountiesDone || 0)}/5 • Mesterutstyr/Smiing ${s.masterUpgradeBought ? '✓' : '0/1'})`
      },
      {
        num: 18,
        title: 'Level 18/75 – Krigen om De Fire Hjørner',
        formatProgress: (s) =>
          `Level 18/75: De Fire Hjørner (Elitefiender & Bosser ${Math.min(12, s.eliteKills || 0)}/12)`
      },
      {
        num: 19,
        title: 'Level 19/75 – Formørkelsens Natt',
        formatProgress: (s) =>
          `Level 19/75: Mørkejakt (Vampyrer, Gjengangere & Wendigoer ${Math.min(10, s.eclipseKills || 0)}/10)`
      },
      {
        num: 20,
        title: 'Level 20/75 – Den Evige Blodmåne',
        formatProgress: (s) =>
          s.bossActive
            ? `Level 20/75 [BLODMÅNE]: Beseir OPPHØYET MALAKOR (${Math.max(0, Math.ceil(s.bossHp))}/${s.bossMaxHp} HP)!`
            : 'Level 20/75 [BLODMÅNE]: Vekk og knus Opphøyet Lord Malakor ved Boot Hill-alteret!'
      },
      {
        num: 21,
        title: 'Level 21/75 – Grunnleggeren av Dustwood Ranch',
        formatProgress: (s) =>
          `Level 21/75: Homestead Ranch (Kjøp 2 Ranch-/Talent-oppgraderinger i byen ${Math.min(2, s.ranchTotalRanks || 0)}/2)`
      },
      {
        num: 22,
        title: 'Level 22/75 – Trofast Jakthund «Rex»',
        formatProgress: (s) =>
          `Level 22/75: Følgesvenn (Rekrutter jakthunden «Rex» på Ranchen ${(s.warhoundRank || 0) >= 1 ? '✓' : '0/1'} • Felle 4 vilt ${Math.min(4, s.s22Beasts || 0)}/4)`
      },
      {
        num: 23,
        title: 'Level 23/75 – Sporet av Gull-Hestesko I',
        formatProgress: (s) =>
          `Level 23/75: Skattefinner (Finn 4 skjulte Gull-Hestesko ${Math.min(4, s.horseshoesFound || 0)}/4)`
      },
      {
        num: 24,
        title: "Level 24/75 – Luftspeilingen ved Dead Man's Oasis",
        formatProgress: (s) =>
          `Level 24/75: Dead Man's Oasis ↓ (Skarabé-idoler ${Math.min(3, s.oasisIdolsCollected || 0)}/3 • Oase-voktere ${Math.min(3, s.oasisFoesKilled || 0)}/3)`
      },
      {
        num: 25,
        title: 'Level 25/75 – Sandkongens Vrede',
        formatProgress: (s) =>
          `Level 25/75: Dead Man's Oasis ↓ (Beseir SANDWRAITH KING ${s.sandwraithDefeated ? '✓' : '0/1'})`
      },
      {
        num: 26,
        title: 'Level 26/75 – Kvegbaronen i Dustwood',
        formatProgress: (s) =>
          `Level 26/75: Ranch-imperium (Nå 5 Ranch-/Talent-trinn ${Math.min(5, s.ranchTotalRanks || 0)}/5 • Fullfør 10 oppdrag ${Math.min(10, s.totalBountiesDone || 0)}/10)`
      },
      {
        num: 27,
        title: 'Level 27/75 – Ekspedisjon til Frostfang Sagbruk',
        formatProgress: (s) =>
          `Level 27/75: Frostfang Sagbruk ↑ (Tømmerkasser ${Math.min(3, s.millCratesCollected || 0)}/3 • Alfa-ulver ${Math.min(5, s.alphaWolvesKilled || 0)}/5)`
      },
      {
        num: 28,
        title: 'Level 28/75 – Gamle Goliat i Nord',
        formatProgress: (s) =>
          `Level 28/75: Frostfang Sagbruk ↑ (Beseir ur-bjørnen OLD GOLIATH ${s.goliathDefeated ? '✓' : '0/1'})`
      },
      {
        num: 29,
        title: 'Level 29/75 – Sporet av Gull-Hestesko II',
        formatProgress: (s) =>
          `Level 29/75: Relikviejeger (Finn 8 skjulte Gull-Hestesko ${Math.min(8, s.horseshoesFound || 0)}/8)`
      },
      {
        num: 30,
        title: 'Level 30/75 – Ilden i Diablo Caldera',
        formatProgress: (s) =>
          `Level 30/75: Diablo Caldera ↘ (Meteorkjerner ${Math.min(3, s.meteorCoresCollected || 0)}/3 • Helveteshunder ${Math.min(3, s.hellhoundsKilled || 0)}/3)`
      },
      {
        num: 31,
        title: 'Level 31/75 – El Fuegos Fall',
        formatProgress: (s) =>
          `Level 31/75: Diablo Caldera ↘ (Beseir obsidian-kjempen EL FUEGO ${s.elFuegoDefeated ? '✓' : '0/1'})`
      },
      {
        num: 32,
        title: 'Level 32/75 – Mesterskytter & Ranch-utbygger',
        formatProgress: (s) =>
          `Level 32/75: Skarpskytter (Nå 12 Ranch-/Talent-trinn ${Math.min(12, s.ranchTotalRanks || 0)}/12 • Fullfør 20 oppdrag ${Math.min(20, s.totalBountiesDone || 0)}/20)`
      },
      {
        num: 33,
        title: "Level 33/75 – Gåten på Raven's Roost",
        formatProgress: (s) =>
          `Level 33/75: Raven's Roost ↖ (Stjernesplinter ${Math.min(3, s.starShardsCollected || 0)}/3 • Spøkelseslovløse ${Math.min(3, s.observatoryFoesKilled || 0)}/3)`
      },
      {
        num: 34,
        title: 'Level 34/75 – Duellen mot Blackfeather',
        formatProgress: (s) =>
          `Level 34/75: Raven's Roost ↖ (Beseir spøkelsesskytteren BLACKFEATHER ${s.blackfeatherDefeated ? '✓' : '0/1'})`
      },
      {
        num: 35,
        title: 'Level 35/75 – Sporet av Gull-Hestesko III',
        formatProgress: (s) =>
          `Level 35/75: Mester-sporjeger (Finn 14 skjulte Gull-Hestesko ${Math.min(14, s.horseshoesFound || 0)}/14)`
      },
      {
        num: 36,
        title: 'Level 36/75 – Beseir Alle Åtte Verdensbosser',
        formatProgress: (s) => {
          const bCount = [
            s.bossDefeated, s.cortezDefeated, s.brimstoneMarshalDefeated, s.wendigoBossDefeated,
            s.sandwraithDefeated, s.goliathDefeated, s.elFuegoDefeated, s.blackfeatherDefeated
          ].filter(Boolean).length;
          return `Level 36/75: Åtte Overherrer (Unike verdensbosser beseiret ${bCount}/8)`;
        }
      },
      {
        num: 37,
        title: 'Level 37/75 – Sheriffens Høyre Hånd',
        formatProgress: (s) =>
          `Level 37/75: Dusør-veteran (Fullfør 35 Saloon-oppdrag ${Math.min(35, s.totalBountiesDone || 0)}/35)`
      },
      {
        num: 38,
        title: 'Level 38/75 – Alfa-leder for Rex',
        formatProgress: (s) =>
          `Level 38/75: Hundemester (Tren jakthunden Rex til Nivå 5 ${Math.min(5, s.warhoundRank || 0)}/5 • Elitefiender ${Math.min(35, s.eliteKills || 0)}/35)`
      },
      {
        num: 39,
        title: 'Level 39/75 – Sporet av Gull-Hestesko IV',
        formatProgress: (s) =>
          `Level 39/75: Stor-utforsker (Finn 20 skjulte Gull-Hestesko ${Math.min(20, s.horseshoesFound || 0)}/20)`
      },
      {
        num: 40,
        title: 'Level 40/75 – Baronen av Dustwood-dalen',
        formatProgress: (s) =>
          `Level 40/75: Ranch-magnat (Nå 25 totale Ranch-/Talent-trinn ${Math.min(25, s.ranchTotalRanks || 0)}/25)`
      },
      {
        num: 41,
        title: 'Level 41/75 – Slettens & Fjellets Mesterjeger',
        formatProgress: (s) =>
          `Level 41/75: Mesterjeger (Bison ${Math.min(12, s.bisonHunted || 0)}/12 • Puma ${Math.min(10, s.cougarsHunted || 0)}/10 • Hvit Hjort ${Math.min(4, s.whiteStagsHunted || 0)}/4)`
      },
      {
        num: 42,
        title: 'Level 42/75 – Lovens Jernneve',
        formatProgress: (s) =>
          `Level 42/75: Lovmann (Fullfør 55 Saloon-oppdrag ${Math.min(55, s.totalBountiesDone || 0)}/55 • Totalt nedlagt ${Math.min(250, s.totalKills || 0)}/250)`
      },
      {
        num: 43,
        title: 'Level 43/75 – Alle 24 Gull-Hestesko',
        formatProgress: (s) =>
          `Level 43/75: Komplett Relikviesamling (Finn alle 24 Gull-Hestesko ${Math.min(24, s.horseshoesFound || 0)}/24)`
      },
      {
        num: 44,
        title: 'Level 44/75 – Renselsen av Skyggeødemarken',
        formatProgress: (s) =>
          `Level 44/75: Skyggejakt (Nattmonstre & gjengangere beseiret ${Math.min(50, s.eclipseKills || 0)}/75)`
      },
      {
        num: 45,
        title: 'Level 45/75 – Det Store Ranch-imperiet',
        formatProgress: (s) =>
          `Level 45/75: Imperiebygger (Nå 40 totale Ranch-/Talent-trinn ${Math.min(40, s.ranchTotalRanks || 0)}/40)`
      },
      {
        num: 46,
        title: 'Level 46/75 – Riksmarskalk av Grenselandet',
        formatProgress: (s) =>
          `Level 46/75: Marskalk-protokoll (Fullfør 80 Saloon-oppdrag ${Math.min(80, s.totalBountiesDone || 0)}/80)`
      },
      {
        num: 47,
        title: 'Level 47/75 – Overherrenes Overmann',
        formatProgress: (s) =>
          `Level 47/75: Elite-spydspiss (Elitefiender & bosser beseiret ${Math.min(80, s.eliteKills || 0)}/80)`
      },
      {
        num: 48,
        title: 'Level 48/75 – Mytisk Rustning & Jernhud',
        formatProgress: (s) =>
          `Level 48/75: Toppnivå (Totalt nedlagt ${Math.min(450, s.totalKills || 0)}/450 • Ranch-/Talent-trinn ${Math.min(55, s.ranchTotalRanks || 0)}/55)`
      },
      {
        num: 49,
        title: 'Level 49/75 – Hundre Oppdrags Legende',
        formatProgress: (s) =>
          `Level 49/75: Århundrets Sheriff (Fullfør 100 Saloon-oppdrag ${Math.min(100, s.totalBountiesDone || 0)}/100)`
      },
      {
        num: 50,
        title: 'Level 50/75 – Den Udødelige Cowboyen',
        formatProgress: (s) =>
          `Level 50/75 [DELFINALE]: Beseir Lord Malakor & Ur-Wendigoen (${s.immortalFinaleMalakor ? 'Malakor ✓' : 'Malakor 0/1'} • ${s.immortalFinaleWendigo ? 'Wendigo ✓' : 'Wendigo 0/1'})!`
      },
      {
        num: 51,
        title: 'Level 51/75 – Veiene ut på Storkontinentet',
        formatProgress: (s) =>
          `Level 51/75: Yttergrensen (Aktiver 6 veistein-varder ${Math.min(6, s.waystonesAttuned || 0)}/6)`
      },
      {
        num: 52,
        title: 'Level 52/75 – Ekspedisjon til Redwood Hollow',
        formatProgress: (s) =>
          `Level 52/75: Redwood-tåkedalen ⇐ (Ytter-vilt felt ${Math.min(10, s.outerBeastsHunted || 0)}/10)`
      },
      {
        num: 53,
        title: 'Level 53/75 – Kjempeskogens Kongebjørn',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('thornback');
          return `Level 53/75: Twin-Falls-juvet ⇐ (Beseir verdensbossen THORNBACK ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 54,
        title: 'Level 54/75 – Sporet av Gull-Hestesko V',
        formatProgress: (s) =>
          `Level 54/75: Kontinent-sporjeger (Finn 28 skjulte Gull-Hestesko ${Math.min(28, s.horseshoesFound || 0)}/28)`
      },
      {
        num: 55,
        title: 'Level 55/75 – Kampen om Saltflat Stasjon',
        formatProgress: (s) =>
          `Level 55/75: Saltsletten ⇒ (Fullfør 115 oppdrag ${Math.min(115, s.totalBountiesDone || 0)}/115 • Eliter ${Math.min(95, s.eliteKills || 0)}/95)`
      },
      {
        num: 56,
        title: 'Level 56/75 – Oberst Vargas sitt Fall',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('vargas');
          return `Level 56/75: Saltsletten ⇒ (Beseir verdensbossen OBERST VARGAS ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 57,
        title: 'Level 57/75 – Vardene i De Fire Horisonter',
        formatProgress: (s) =>
          `Level 57/75: Steinvarder (Aktiver 18 veistein-varder ${Math.min(18, s.waystonesAttuned || 0)}/18)`
      },
      {
        num: 58,
        title: 'Level 58/75 – Flokkene ved Goldenreach',
        formatProgress: (s) =>
          `Level 58/75: Sørprærien ⇓ (Ytter-vilt felt ${Math.min(25, s.outerBeastsHunted || 0)}/25)`
      },
      {
        num: 59,
        title: 'Level 59/75 – Overherren på Sørprærien',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('skar');
          return `Level 59/75: Goldenreach-platået ⇓ (Beseir verdensbossen KRIGSHERRE SKAR ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 60,
        title: 'Level 60/75 – Kveg- & Tømmermagnat',
        formatProgress: (s) =>
          `Level 60/75: Ranch-dynasti (Nå 70 totale Ranch-/Talent-trinn ${Math.min(70, s.ranchTotalRanks || 0)}/70)`
      },
      {
        num: 61,
        title: 'Level 61/75 – Isfjorden ved Glacier Watch',
        formatProgress: (s) =>
          `Level 61/75: Glacier Watch ⇑ (Aktiver 30 veistein-varder ${Math.min(30, s.waystonesAttuned || 0)}/30)`
      },
      {
        num: 62,
        title: 'Level 62/75 – Isfjordens Fenrir-Matriark',
        formatProgress: (s) => {
          const slain = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('valkyr');
          return `Level 62/75: Isfjorden ⇑ (Beseir verdensbossen FENRIR-MATRIARKEN ${slain ? '✓' : '0/1'})`;
        }
      },
      {
        num: 63,
        title: 'Level 63/75 – Sporet av Gull-Hestesko VI',
        formatProgress: (s) =>
          `Level 63/75: Relikviemester (Finn 32 skjulte Gull-Hestesko ${Math.min(32, s.horseshoesFound || 0)}/32)`
      },
      {
        num: 64,
        title: 'Level 64/75 – Titanene ved Frostpeak & Sunfire',
        formatProgress: (s) => {
          const k = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('kaelith');
          const sol = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('solaris');
          return `Level 64/75: Nord-citadellene (${k ? 'Kaelith ✓' : 'Kaelith 0/1'} • ${sol ? 'Solaris ✓' : 'Solaris 0/1'})`;
        }
      },
      {
        num: 65,
        title: 'Level 65/75 – Herskerne i Oasen & Ashenforge',
        formatProgress: (s) => {
          const m = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('mirage_sovereign');
          const ig = Array.isArray(s.continentBossesSlain) && s.continentBossesSlain.includes('ignis_rex');
          return `Level 65/75: Ytterbastionene (${m ? 'Oase-Herskeren ✓' : 'Oase-Herskeren 0/1'} • ${ig ? 'Ignis Rex ✓' : 'Ignis Rex 0/1'})`;
        }
      },
      {
        num: 66,
        title: 'Level 66/75 – Stormarskalk av 150 Kontrakter',
        formatProgress: (s) =>
          `Level 66/75: Lovprotokollen (Fullfør 150 oppdrag ${Math.min(150, s.totalBountiesDone || 0)}/150)`
      },
      {
        num: 67,
        title: 'Level 67/75 – Alle 36 Gull-Hestesko',
        formatProgress: (s) =>
          `Level 67/75: Komplett Gullsamling (Finn alle 36 Gull-Hestesko ${Math.min(36, s.horseshoesFound || 0)}/36)`
      },
      {
        num: 68,
        title: 'Level 68/75 – Mester av 42 Steinvarder',
        formatProgress: (s) =>
          `Level 68/75: Stivokter (Aktiver 42 veistein-varder ${Math.min(42, s.waystonesAttuned || 0)}/42)`
      },
      {
        num: 69,
        title: 'Level 69/75 – Kontinentets Storviltkonge',
        formatProgress: (s) =>
          `Level 69/75: Storjakt (Ytter-vilt felt ${Math.min(60, s.outerBeastsHunted || 0)}/60 • Totalt nedlagt ${Math.min(900, s.totalKills || 0)}/900)`
      },
      {
        num: 70,
        title: 'Level 70/75 – Beseir Alle 16 Verdensbosser',
        formatProgress: (s) => {
          const core = [
            s.bossDefeated, s.cortezDefeated, s.brimstoneMarshalDefeated, s.wendigoBossDefeated,
            s.sandwraithDefeated, s.goliathDefeated, s.elFuegoDefeated, s.blackfeatherDefeated
          ].filter(Boolean).length;
          const outer = Array.isArray(s.continentBossesSlain) ? Math.min(8, s.continentBossesSlain.length) : 0;
          return `Level 70/75: Seksten Overherrer (Unike verdensbosser beseiret ${core + outer}/16)`;
        }
      },
      {
        num: 71,
        title: 'Level 71/75 – Guvernør av Homestead Ranch',
        formatProgress: (s) =>
          `Level 71/75: Grenselandsimperium (Nå 90 Ranch-/Talent-trinn ${Math.min(90, s.ranchTotalRanks || 0)}/90)`
      },
      {
        num: 72,
        title: 'Level 72/75 – Alle 54 Veistein-varder',
        formatProgress: (s) =>
          `Level 72/75: Kartlegger av 4 km-riket (Aktiver alle 54 veistein-varder ${Math.min(54, s.waystonesAttuned || 0)}/54)`
      },
      {
        num: 73,
        title: 'Level 73/75 – To Hundre Oppdrags Legende',
        formatProgress: (s) =>
          `Level 73/75: Rikets Lovmann (Fullfør 220 oppdrag ${Math.min(220, s.totalBountiesDone || 0)}/220)`
      },
      {
        num: 74,
        title: 'Level 74/75 – Tusen Fienders Overmann',
        formatProgress: (s) =>
          `Level 74/75: Uovervinnelig Revolvermann (Totalt nedlagt ${Math.min(1500, s.totalKills || 0)}/1500 • Eliter ${Math.min(180, s.eliteKills || 0)}/180)`
      },
      {
        num: 75,
        title: 'Level 75/75 – Hersker over 300-Timers Grenselandet',
        formatProgress: (s) =>
          `Level 75/75 [300T STORFINALE]: Fullfør 260 oppdrag (${Math.min(260, s.totalBountiesDone || 0)}/260) & Beseir 200 eliter (${Math.min(200, s.eliteKills || 0)}/200)!`
      }
    ],
    sheriffBannerTitle: 'SHERIFF VANCE',
    sheriffQuotes: [
      '«Velkommen til Dustwood! Jakt 2 hjorter nord i Whispering Woods og kjøp en oppgradering.»',
      '«Kryss nordbroen! En ulveflokk og en diger Grizzly terroriserer Whispering Woods.»',
      '«Kaptein Jernkjeve holder Crimson Canyon østover. Rydd ut leiren deres!»',
      '«Spreng barrikadene dypt i gullgruven øst, beseir Formann Slade og ta Gruvekartet!»',
      '«Et pansret Damptog har stoppet sør ved z=75! Ta skarpskytterne og erobre Gatling-vognen!»',
      '«Vampyrer sniker på Boot Hill vest! Drep 4 nattmonstre og finn 2 lysende Sølvrelikvier.»',
      '«Gå ned steintrappen inne i Boot Hill Kapell til Katakombene og hent Hellfire-karabinen!»',
      '«Blodmånen stiger! Ri vestover og slå tilbake Lord Malakor ved Kapellet!»',
      '«Malakor flyktet i skyggene! Ri SV ↙ til Thunder Plains og NV ↖ etter Præriebison og Fjellpuma.»',
      '«Ri NV ↖ opp til Silverpine Peak! Felle den Hvite Kronhjorten, Alfa-ulver og 3 Månesteiner.»',
      '«General Cortez har reist Fort Rattlesnake i NØ ↗! Storm porten og ta tilbake 3 Pengekasser!»',
      '«Fullfør angrepet i NØ ↗! Beseir krigsherren General Cortez inne i Fort Rattlesnake!»',
      '«Ri SØ ↘ til spøkelsesbyen Brimstone! Knus 3 Svovel-totemer og rens ut plyndrerne!»',
      '«Den udøde Brimstone Marshal styrer spøkelsesbyen i SØ ↘. Send ham i jorda!»',
      '«Ri SV ↙ til den eldgamle Steinringen! Aktiver 3 Solruner og jakt 4 Wendigo-rovdyr.»',
      '«Skyt eller berør den grønne Obelisken i Steinringen ↙ for å vekke og beseire Ur-Wendigoen!»',
      '«Fullfør 5 dusører på Saloon-tavlen og skaff Mytisk Frakk eller Våpenmestring hos smeden!»',
      '«Rens alle fire verdenshjørner og bekjemp 12 elitebanditter, gjengangere eller bosser!»',
      '«Formørkelsen senker seg! Bekjemp 10 vampyrer, gjengangere eller wendigoer!»',
      '«Opphøyet Lord Malakor venter ved Boot Hill-alteret ←! Knus Blodmånen én gang for alle!»',
      '«Besøk din nye Homestead Ranch sørøst i Dustwood! Bygg kvegimperium, talenter og få jakthunden Rex!»',
      '«Utforsk alle 12 regioner, finn 24 Gull-Hestesko, beseir alle 8 bosser og nå 100% i Kodeksen [K]!»'
    ],

    // By- og 12-regionsskilt
    signSaloonTitle: 'SALOON',
    signSaloonSub: 'KRO & DUSØRER',
    signTailorTitle: 'SKREDDER',
    signTailorSub: 'RUSTNING & MAKS HELSE',
    signGunsmithTitle: 'VÅPENSMED',
    signGunsmithSub: 'VÅPEN & MESTRING',
    signSafeHouseTitle: 'SAFE HOUSE',
    signSafeHouseSub: 'TRYGT GJEMMESTED',
    signHomesteadTitle: 'HOMESTEAD RANCH',
    signHomesteadSub: 'IMPERIUM • TALENTER • HUND',
    signMineTitle: 'FORLATT GULLGRUVE',
    signMineSub: 'CRIMSON GULLÅRE',
    signChapelTitle: 'BOOT HILL KAPELL',
    signChapelSub: 'KATAKOMBER & ALTER',
    signSilverpineTitle: 'SILVERPINE PEAK',
    signSilverpineSub: 'MÅNESTEINSHOLTET',
    signFortTitle: 'FORT RATTLESNAKE',
    signFortSub: 'CORTÉZ SIN FESTNING',
    signBrimstoneTitle: 'BRIMSTONE',
    signBrimstoneSub: 'SPØKELSESBYEN',
    signStoneCircleTitle: 'STEINRINGEN',
    signStoneCircleSub: 'TORDENSLETTEN OBELISK',
    signOasisTitle: "DEAD MAN'S OASIS",
    signOasisSub: 'SUNKET OASETEMPEL',
    signMillTitle: 'FROSTFANG SAGBRUK',
    signMillSub: 'GAMLE GOLIATS HI',
    signCalderaTitle: 'DIABLO CALDERA',
    signCalderaSub: 'OBSIDIAN-ESSEN',
    signObservatoryTitle: "RAVEN'S ROOST",
    signObservatorySub: 'STJERNE-OBSERVATORIUM',

    roadWoodsTitle: '↑ WHISPERING WOODS',
    roadWoodsSub: 'Trebro • Hjort • Grizzlybjørn',
    roadCanyonTitle: '→ CRIMSON CANYON',
    roadCanyonSub: 'Bandittleir & Dyp Gullgruve',
    roadGraveyardTitle: '← BOOT HILL',
    roadGraveyardSub: 'Kirkegård & Sunkne Katakomber',
    roadRailwayTitle: '↓ SØNDRE JERNBANE',
    roadRailwaySub: 'Pansret Damptog & Sprengt Bro',
    roadTownTitle: 'DUSTWOOD SENTRUM',
    roadTownSub: 'Saloon • Ranch • Hest',
    roadSilverpineTitle: '↖ SILVERPINE PEAK',
    roadSilverpineSub: 'Hvit Hjort • Puma • Månesteiner',
    roadFortTitle: '↗ FORT RATTLESNAKE',
    roadFortSub: 'Bandittfort & General Cortez',
    roadBrimstoneTitle: '↘ BRIMSTONE BY',
    roadBrimstoneSub: 'Spøkelsesby & Udød Marskalk',
    roadStoneCircleTitle: '↙ THUNDER PLAINS',
    roadStoneCircleSub: 'Bison • Steinring • Wendigo',
    roadOasisTitle: "↓ DEAD MAN'S OASIS",
    roadOasisSub: 'Oasetempel & Sandwraith King',
    roadMillTitle: '↑ FROSTFANG SAGBRUK',
    roadMillSub: 'Møllehjul & Gamle Goliat',
    roadCalderaTitle: '↘ DIABLO CALDERA',
    roadCalderaSub: 'Obsidian-esse & El Fuego',
    roadObservatoryTitle: "↖ RAVEN'S ROOST",
    roadObservatorySub: 'Observatorium & Blackfeather',

    // Homestead Ranch, Passiv Inntekt, Cowboy-talenter & Trofast Jakthund
    homesteadBoardTitle: 'HOMESTEAD RANCH & TALENTER',
    homesteadInfo: (gold, pelts, incomePerMin, houndRank) =>
      `Gull: ${gold} • Skinn: ${pelts} • Ranch-inntekt: +${incomePerMin} Gull/min${houndRank > 0 ? ` • Rex Nivå ${houndRank}` : ''}`,
    homesteadSlots: {
      cattle: (lv, maxLv, cost) =>
        lv >= maxLv
          ? `Kvegfarm & Gruveandeler [MAKS Nivå ${lv}] -> +${lv * 8} Gull/min + Mat`
          : `Kvegfarm & Gruveandeler Nivå ${lv + 1}/${maxLv} (${cost} Gull) -> +8 Gull/min + Mat`,
      trapper: (lv, maxLv, cost) =>
        lv >= maxLv
          ? `Pelsjeger-stasjon [MAKS Nivå ${lv}] -> Passive Skinn & Bonusbytte`
          : `Pelsjeger-stasjon Nivå ${lv + 1}/${maxLv} (${cost} Gull) -> Passive Skinn & +Bytte`,
      deadeye: (lv, maxLv, cost) =>
        lv >= maxLv
          ? `Deadeye Skarpskytter-talent [MAKS Nivå ${lv}] -> +${lv * 12}% skade`
          : `Deadeye-talent Nivå ${lv + 1}/${maxLv} (${cost} Gull) -> +12% all våpenskade`,
      trailblazer: (lv, maxLv, costGold, costPelts) =>
        lv >= maxLv
          ? `Jernhud & Mustang-tempo [MAKS Nivå ${lv}] -> +${lv * 10} HP & +${lv * 2}% fart`
          : `Jernhud & Mustang Nivå ${lv + 1}/${maxLv} (${costGold}G + ${costPelts}S) -> +10 Maks HP & +Fart`,
      warhound: (lv, maxLv, costGold, costPelts) =>
        lv === 0
          ? `Rekrutter Jakthunden «Rex» (${costGold}G + ${costPelts}S) -> Kjemper ved din side!`
          : (lv >= maxLv
            ? `Jakthunden «Rex» [MAKS Nivå ${lv}] -> ${+(1.5 + lv * 0.9).toFixed(1)} bittskade`
            : `Tren Jakthunden «Rex» Nivå ${lv + 1}/${maxLv} (${costGold}G + ${costPelts}S) -> Sterkere angrep`)
    },
    homesteadMsgMaxed: 'Maksimalt nivå nådd for denne Ranch-oppgraderingen!',
    homesteadMsgNoRes: 'Trenger mer Gull eller Skinn! Fullfør oppdrag eller jakt vilt.',
    homesteadMsgBought: (name, lv) => `Oppgraderte ${name} til Nivå ${lv}!`,
    ranchIncomeToast: (goldGain, foodGain, peltGain) =>
      `💰 Ranch-utbytte utbetalt: +${goldGain} Gull${foodGain > 0 ? `, +${foodGain} Mat` : ''}${peltGain > 0 ? `, +${peltGain} Skinn` : ''}!`,
    horseshoeToast: (count, pct) =>
      `🧲 Gull-Hestesko funnet (${count}/36)! +50 Gull og +${pct}% permanent Gull-/Skadebonus!`,

    // Dynamiske Verdenshendelser
    worldEvents: {
      gold_rush: '☀ GULLFEBER (90s): 2x Gull fra alle fiender, gullårer og dusører!',
      great_migration: '🦌 STORVILT-TREKK (90s): +1 ekstra Skinn og +1 ekstra Mat ved jakt!',
      frontier_storm: '⚡ TORDENSTORM (90s): +35% all våpenskade og +50% Gull!',
      blood_eclipse: '🌑 BLODFORMØRKELSE (90s): 2x Gull og +1 ekstra Skinn i hele verden!'
    },

    // 100% Fullføringskodeks & Diligense-hurtigreise [K]
    codexBtn: (pct) => `📖 Kodeks & Reise: ${pct}%`,
    codexTitle: 'GRENSELANDSKODEKS, 300T FULLFØRING & DILIGENSE-REISE',
    codexCloseBtn: 'Lukk [K]',
    codexOverallLabel: (pct, hours) => `Total 300t Fullføring: ${pct}%  •  Spilletid: ${hours}`,
    codexPillars: (d) => [
      `1. Hovedkampanje: Level ${Math.min(75, d.level)} / 75`,
      `2. Prestisje-rang: Prestisje ${Math.min(25, d.prestige)} / 25`,
      `3. Saloon-oppdrag fullført: ${d.bounties} / 450`,
      `4. NPC Sone-oppdrag fullført: ${d.zoneQuests || 0} / 90`,
      `5. Skjulte Gull-Hestesko: ${d.horseshoes} / 36 (+${d.horseshoes * 2}% bonus)`,
      `6. Uthugde Veistein-varder: ${d.waystones || 0} / 54 (+${d.waystones || 0}% kraft)`,
      `7. Unike verdensbosser beseiret: ${d.bosses} / 16`,
      `8. Homestead Ranch & Rex-trinn: ${d.ranchRanks} / 105`,
      `9. Rustning, Relikvier & Mestring: ${d.gearRanks} / 55`,
      `10. Nedlagte fiender & vilt: ${d.kills} / 4500`
    ],
    codexTravelHeader: '🐎 DILIGENSE-HURTIGREISE (Klikk for direkte reise over hele 4 km × 4 km-kontinentet):',
    codexRegions: [
      { id: 'town', label: 'Dustwood Sentrum (By & Butikker)', x: 0, z: 13.5, yaw: 0 },
      { id: 'woods', label: '↑ Whispering Woods Trebro', x: 0, z: -69.5, yaw: 0 },
      { id: 'canyon', label: '→ Crimson Canyon & Gullgruve', x: 112.0, z: -1.5, yaw: -1.57 },
      { id: 'railway', label: '↓ Pansret Damptog i Sør', x: 4.0, z: 65.5, yaw: 3.14 },
      { id: 'boothill', label: '← Boot Hill Kapell & Krypt', x: -102.0, z: -1.5, yaw: 1.57 },
      { id: 'silverpine', label: '↖ Silverpine Peak (550m)', x: -378.0, z: -376.0, yaw: 0.78 },
      { id: 'fort', label: '↗ Fort Rattlesnake (550m)', x: 410.0, z: -352.0, yaw: 0 },
      { id: 'brimstone', label: '↘ Brimstone Spøkelsesby (560m)', x: 394.0, z: 390.0, yaw: -1.57 },
      { id: 'stonecircle', label: '↙ Thunder Plains Steinring (560m)', x: -384.0, z: 395.0, yaw: 1.57 },
      { id: 'oasis', label: "↓ Dead Man's Oasis (420m)", x: -18.0, z: 404.0, yaw: 3.14 },
      { id: 'mill', label: '↑ Frostfang Sagbruk (430m)', x: 14.0, z: -415.0, yaw: 0 },
      { id: 'caldera', label: '↘ Diablo Caldera Esse (505m)', x: 463.0, z: 165.0, yaw: -1.57 },
      { id: 'observatory', label: "↖ Raven's Roost Observatorium (500m)", x: -455.0, z: -175.0, yaw: 1.57 },
      { id: 'silver_creek', label: '↖ Silver Creek By (Fristed & Butikk)', x: -275.0, z: -266.0, yaw: 0 },
      { id: 'copper_mesa', label: '↗ Copper Mesa By (Fristed & Våpen)', x: 290.0, z: -246.0, yaw: 0 },
      { id: 'sanctuary_springs', label: '↙ Sanctuary Springs (Fristed & Oase)', x: -280.0, z: 266.0, yaw: 3.14 },
      { id: 'ironwood_crossing', label: '↘ Ironwood Crossing (Fristed & Depot)', x: 285.0, z: 261.0, yaw: 3.14 },
      { id: 'frostpeak_citadel', label: '↖↖ Frostpeak Citadel (Snøfjellsby 1,2 km)', x: -860.0, z: -861.0, yaw: 0 },
      { id: 'sunfire_canyon', label: '↗↗ Sunfire Kløfteby (Solkløft 1,2 km)', x: 890.0, z: -821.0, yaw: 0 },
      { id: 'emerald_mirage', label: '↙↙ Smaragd-Lagunen (Oaseby 1,2 km)', x: -880.0, z: 851.0, yaw: 3.14 },
      { id: 'ashenforge_bastion', label: '↘↘ Ashenforge Bastion (Vulkanby 1,2 km)', x: 875.0, z: 866.0, yaw: 3.14 },
      { id: 'redwood_hollow', label: '⇐ Redwood Hollow (Kjempeskog 1,5 km)', x: -1460.0, z: -301.0, yaw: 0 },
      { id: 'saltflat_station', label: '⇒ Saltflat Stasjon (Saltsletten 1,5 km)', x: 1480.0, z: -241.0, yaw: 0 },
      { id: 'goldenreach_ranch', label: '⇓ Goldenreach By (Sørprærien 1,5 km)', x: -310.0, z: 1471.0, yaw: 3.14 },
      { id: 'glacier_watch', label: '⇑ Glacier Watch (Isfjorden 1,5 km)', x: 330.0, z: -1491.0, yaw: 0 }
    ],

    // Skredderbutikk
    tailorBoardTitle: 'SKREDDERENS ARMOR & KLÆR',
    tailorInfo: (pelts, outfit, maxHp, gold = 0) =>
      `Gull: ${gold}  •  Skinn: ${pelts}  •  Antrekk: ${outfit}  •  Maks helse: ${maxHp || 100}`,
    tailorButtons: [
      'Speider-lærvest (35 Gull eller 2 Skinn) -> 25% beskyttelse +20 HP',
      'Vargpels-rustning (180 Gull eller 4 Skinn) -> 55% beskyttelse +75 HP',
      'Vampyrjeger-rustning (340 Gull eller 6 Skinn) -> 70% beskyttelse +110 HP'
    ],
    tailorMythicBtn: (owned) =>
      owned
        ? 'Legendarisk Gullrustning -> 85% beskyttelse +240 HP [AKTIV]'
        : 'Legendarisk Gullrustning (1200 Gull eller 16 Skinn) -> 85% rustning +240 HP',
    tailorReinforceBtn: (cost, maxHp) =>
      maxHp >= 300
        ? `Forsterket Pelsfôr (Maks ${maxHp} HP nådd!)`
        : `Forsterk Rustningsfôr (${cost} Skinn) -> +15 Maks HP (Nå ${maxHp})`,
    tailorRationsBtn: 'Røkt Viltproviant (2 Skinn) -> +4 Mat & Full Helse',
    equippedTag: '[AKTIV]',
    ownedTag: '[KJØPT]',
    tailorMsgSame: 'Allerede maksimalt oppgradert på dette valget!',
    tailorMsgBetter: 'Du har allerede sterkere rustning!',
    tailorMsgNoPelts: 'Ikke nok Gull eller Skinn! Fullfør oppdrag [J] eller kjøp Gull i [B]!',
    tailorMsgCrafted: 'Nytt mektig antrekk sydd!',
    tailorMsgHpUp: (hp) => `Rustning forsterket! Maks helse økt til ${hp} HP!`,
    tailorMsgRations: '+4 Mat og full helse gjenopprettet!',

    // Våpensmed
    gunsmithBoardTitle: 'VÅPENSMEDENS VERKSTED',
    gunsmithInfo: (gold, pelts, dyn, mastery = 0) =>
      `Gull: ${gold}  •  Skinn: ${pelts}  •  Dynamitt: ${dyn}${mastery > 0 ? `  •  Mestring +${mastery * 20}%` : ''}`,
    gunsmithButtons: [
      'Avsaget Hagle (45 Gull) -> 6 hagl med enorm nærskade',
      'Winchester Rifle (80 Gull) -> Langtrekkende presisjon (3x skade)',
      'Sølv-armbrøst (155 Gull eller 65G+2S) -> 3x brannskade mot udøde',
      '3x Dynamitt-pakke (15 Gull) -> Kastes i bue, eksploderer etter 2,2s',
      'Hellfire-karabin (420 Gull / Lv7: 120G) -> Lynrask sølv-gatling'
    ],
    gunsmithMasteryBtn: (nextRank, cost) =>
      `Smi Mestermunning Nivå ${nextRank} (${cost} Gull) -> +20% våpenskade`,
    gunsmithMsgLockedLevel: 'Lås opp Katakombene (Level 7) eller hent den under Boot Hill Kapell!',
    gunsmithMsgOwned: 'Våpenet er kjøpt! Byttet til våpenet.',
    gunsmithMsgNoGold: 'Ikke nok Gull! Fullfør dusører, pengekasser eller bosser.',
    gunsmithMsgNoPelts: 'Trenger 2 Skinn + 65 Gull for Sølv-armbrøst!',
    gunsmithMsgBoughtWeapon: (name) => `Kjøpt og utstyrt: ${name}!`,
    gunsmithMsgBoughtDynamite: (count) => `+3 Dynamitt kjøpt! (Totalt: ${count})`,
    gunsmithMsgMasteryUp: (rank, pct) => `Våpenmestring Nivå ${rank} smidd! (+${pct}% skade!)`,

    // Sekvensiell Roterende Oppdragstavle (36 håndlagde oppdrag + uendelige kontrakter #37..#999+)
    questBoardTitle: 'SHERIFFENS OPPDRAGSTAVLE',
    questBoardActiveSub: (seq, title, prog, goal, done, gold) =>
      `Aktivt: #${seq} ${title} (${prog}/${goal})  •  Fullført: ${done}  •  Gull: ${gold}`,
    questBoardIdleSub: (done, gold) =>
      `Velg et oppdrag under (eller trykk J)  •  Fullført: ${done}  •  Gull: ${gold}`,
    badgeOpen: 'LEDIG',
    badgeActive: 'AKTIVT',
    badgeCompleted: '✓ FULLFØRT!',
    questCompletedSlotLine1: (seq, title) => `✓ #${seq} ${title} — FULLFØRT!`,
    questCompletedSlotLine2: (rewardSummary) => `Utbetalt: ${rewardSummary}  •  Henter neste oppdrag...`,
    questMsgActiveNow: (seq, title, prog, goal) => `Aktivt oppdrag: #${seq} ${title} (${prog}/${goal})`,
    questMsgAccepted: (seq, title) => `Oppdrag #${seq} valgt: ${title}!`,
    questMsgCompletedToast: (seq, title, rewardSummary) => `✓ FULLFØRT #${seq} ${title}! (${rewardSummary})`,

    // 4 Lore / Etterlyst-plakater
    posters: [
      {
        header: 'ETTERLYST — 500 GULL',
        title: 'KAPTEIN JERNKJEVE',
        lines: [
          'Leder bandittene i Crimson Canyon,',
          'alliert med General Cortez i NØ',
          'ved Fort Rattlesnake i ødemarken.',
          'Storm fortet og ta tilbake gullet!'
        ]
      },
      {
        header: 'DUSTWOOD KRØNIKE',
        title: 'DE FIRE HJØRNER',
        lines: [
          'NV: Silverpine Peak & Hvit Kronhjort.',
          'NØ: Fort Rattlesnake & General Cortez.',
          'SØ: Spøkelsesbyen Brimstone.',
          'SV: Thunder Plains & Ur-Wendigoen.'
        ]
      },
      {
        header: 'GRUVELOGG — 1884',
        title: 'DEN RØDE ÅREN',
        lines: [
          'Vi fant rent gull dypt inne i kløften,',
          'men slo hull inn til en eldgammel krypt.',
          'Iskald tåke drev vestover mot Boot Hill.',
          'Ta med gullet – vokt deg for mørket!'
        ]
      },
      {
        header: 'STEINTAVLE VED KAPELLET',
        title: 'LORD MALAKOR',
        lines: [
          'Under Boot Hill Kapell hviler',
          'Vampyrfyrsten over Vestens ødemark.',
          'Skyt Kapellalteret eller Obelisken i SV',
          'for å utfordre de mektige Ur-Bossene!'
        ]
      }
    ],
    bossBarTitle: 'LORD MALAKOR — VAMPYRFYRSTE',
    wendigoBossBarTitle: 'ANCIENT WENDIGO — UR-SKREKKEN',
    cortezBarTitle: 'GENERAL CORTEZ — KRIGSHERRE',
    marshalBarTitle: 'BRIMSTONE MARSHAL — UDØD LOVMANN',
    sandwraithBarTitle: 'SANDWRAITH KING — SANDENS OVERHERRE',
    goliathBarTitle: 'OLD GOLIATH — UR-BJØRNEN',
    elFuegoBarTitle: 'EL FUEGO — OBSIDIAN-KJEMPEN',
    blackfeatherBarTitle: 'BLACKFEATHER — SPØKELSESSKYTTEREN',
    captainLabel: 'BANDITTKAPTEIN'
  }
};

export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawSheriffStar2D(ctx, cx, cy, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 6;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffd54a';
  ctx.fill();
  lineWidthSafe(ctx);
}

function lineWidthSafe(ctx) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#9e6b14';
  ctx.stroke();
}

// ============================================================================
// SEKVENSIELL OPPDRAGSKATALOG (36 unike håndlagde oppdrag + uendelig kø #37+)
// Når et oppdrag fullføres, merkes det med ✓ FULLFØRT, forsvinner fra tavlen
// og erstattes av neste oppdrag i rekken (#4, #5, #6 ... #999+)!
// ============================================================================
export const CURATED_QUEST_CATALOG = [
  {
    seq: 1, targetType: 'deer_any', goal: 2, gold: 25, food: 2, pelts: 2, dynamite: 0,
    grantsSheriffStar: true,
    enTitle: 'Whispering Woods Hunt', enTask: 'Hunt 2 deer north in Whispering Woods',
    noTitle: 'Skogsjegeren', noTask: 'Felle 2 hjorter nord i Whispering Woods'
  },
  {
    seq: 2, targetType: 'bandit_any', goal: 3, gold: 30, food: 0, pelts: 0, dynamite: 0,
    grantsGoldRevolver: true,
    enTitle: 'Canyon Outlaw Warrant', enTask: 'Defeat 3 outlaws in Crimson Canyon →',
    noTitle: 'Canyon-opprydning', noTask: 'Bekjemp 3 banditter i Crimson Canyon →'
  },
  {
    seq: 3, targetType: 'night_any', goal: 4, gold: 45, food: 0, pelts: 1, dynamite: 0,
    fullHeal: true,
    enTitle: 'Boot Hill Night Watch', enTask: 'Slay 4 night fiends (Night or Boot Hill ←)',
    noTitle: 'Nattvakt ved Boot Hill', noTask: 'Bekjemp 4 nattmonstre (om natten eller på Boot Hill ←)'
  },
  {
    seq: 4, targetType: 'bottle', goal: 5, gold: 25, food: 2, pelts: 0, dynamite: 0,
    enTitle: 'Saloon Sharpshooter', enTask: 'Shoot down 5 practice bottles outside town',
    noTitle: 'Blinkskyting ved Saloonen', noTask: 'Skyt ned 5 øvingsflasker i Dustwood'
  },
  {
    seq: 5, targetType: 'wolf', goal: 3, gold: 38, food: 1, pelts: 2, dynamite: 0,
    enTitle: 'Northern Wolf Pack', enTask: 'Slay 3 wolves in Whispering Woods ↑',
    noTitle: 'Ulvejakt i Nord', noTask: 'Bekjemp 3 ulver i Whispering Woods ↑'
  },
  {
    seq: 6, targetType: 'gold_pickup', goal: 3, gold: 42, food: 0, pelts: 0, dynamite: 2,
    enTitle: "Prospector's Gold Rush", enTask: 'Collect or shoot 3 Gold Veins in Crimson Canyon →',
    noTitle: 'Gullgraverens Lykke', noTask: 'Plukk eller skyt 3 gullklumper i Crimson Canyon →'
  },
  {
    seq: 7, targetType: 'grizzly', goal: 1, gold: 55, food: 3, pelts: 3, dynamite: 0,
    enTitle: 'Grizzly Trophy Hunt', enTask: 'Hunt 1 Grizzly Bear beyond the north bridge ↑',
    noTitle: 'Grizzly-trofeet', noTask: 'Felle 1 Grizzlybjørn nord for trebroen ↑'
  },
  {
    seq: 8, targetType: 'bandit_any', goal: 5, gold: 58, food: 0, pelts: 0, dynamite: 2,
    enTitle: "Iron-Jaw's Raiders", enTask: 'Defeat 5 outlaws across Canyon or Railway',
    noTitle: 'Jernkjeves Røverbande', noTask: 'Bekjemp 5 banditter i Canyon eller ved Jernbanen'
  },
  {
    seq: 9, targetType: 'mine_action', goal: 2, gold: 62, food: 0, pelts: 0, dynamite: 3,
    enTitle: 'Deep Mine Breacher', enTask: 'Clear 2 Mine Barricades or defeat Mine outlaws →',
    noTitle: 'Gruvesprengeren', noTask: 'Spreng 2 gruvebarrikader eller ta gruvevoktere →'
  },
  {
    seq: 10, targetType: 'train_sniper', goal: 4, gold: 68, food: 1, pelts: 0, dynamite: 2,
    enTitle: 'Armored Train Ambush', enTask: 'Defeat 4 Train Snipers at Southern Railway ↓',
    noTitle: 'Jernbane-bakholdet', noTask: 'Bekjemp 4 tog-skarpskyttere ved Søndre Jernbane ↓'
  },
  {
    seq: 11, targetType: 'silver_relic', goal: 2, gold: 70, food: 0, pelts: 2, dynamite: 0,
    fullHeal: true,
    enTitle: 'Relics of Boot Hill', enTask: 'Recover 2 glowing Silver Relics on Boot Hill ←',
    noTitle: 'Sølvrelikviene på Boot Hill', noTask: 'Finn 2 lysende Sølvrelikvier på Boot Hill ←'
  },
  {
    seq: 12, targetType: 'catacomb_guardian', goal: 3, gold: 78, food: 2, pelts: 1, dynamite: 0,
    enTitle: 'Catacomb Purge', enTask: 'Slay 3 Catacomb Guardians beneath Boot Hill Chapel ←',
    noTitle: 'Katakombenes Voktere', noTask: 'Bekjemp 3 katakombevoktere under Boot Hill Kapell ←'
  },
  {
    seq: 13, targetType: 'bison', goal: 3, gold: 80, food: 4, pelts: 3, dynamite: 0,
    enTitle: 'Thunder Plains Buffalo', enTask: 'Hunt 3 Plains Bison on Thunder Plains ↙',
    noTitle: 'Bisonjakt på Tordensletten', noTask: 'Felle 3 præriebison på Thunder Plains ↙'
  },
  {
    seq: 14, targetType: 'cougar', goal: 2, gold: 76, food: 2, pelts: 3, dynamite: 0,
    enTitle: 'Silverpine Cougars', enTask: 'Hunt 2 Mountain Cougars near Silverpine Peak ↖',
    noTitle: 'Fjellpuma i Nordvest', noTask: 'Felle 2 fjellpumaer ved Silverpine Peak ↖'
  },
  {
    seq: 15, targetType: 'moonstone', goal: 3, gold: 85, food: 0, pelts: 2, dynamite: 0,
    enTitle: 'Moonstone Seeker', enTask: 'Collect 3 glowing Moonstones at Silverpine Peak ↖',
    noTitle: 'Månestein-søkeren', noTask: 'Samle 3 glødende Månesteiner på Silverpine Peak ↖'
  },
  {
    seq: 16, targetType: 'white_stag', goal: 1, gold: 95, food: 3, pelts: 4, dynamite: 0,
    enTitle: 'The Legendary White Stag', enTask: 'Hunt 1 White Stag high on Silverpine Peak ↖',
    noTitle: 'Den Hvite Kronhjorten', noTask: 'Felle 1 Hvit Kronhjort på Silverpine Peak ↖'
  },
  {
    seq: 17, targetType: 'alpha_wolf', goal: 3, gold: 90, food: 1, pelts: 3, dynamite: 0,
    enTitle: 'Alpha Direwolf Pack', enTask: 'Slay 3 Alpha Direwolves in NW Silverpine ↖',
    noTitle: 'Alfa-ulvenes Flokk', noTask: 'Bekjemp 3 alfa-skrekkulver ved Silverpine Peak ↖'
  },
  {
    seq: 18, targetType: 'fort_bandit', goal: 5, gold: 95, food: 0, pelts: 0, dynamite: 3,
    enTitle: 'Storm Fort Rattlesnake', enTask: 'Defeat 5 Fort Desperados at NE Stronghold ↗',
    noTitle: 'Storm Fort Rattlesnake', noTask: 'Bekjemp 5 desperadoer ved Fort Rattlesnake ↗'
  },
  {
    seq: 19, targetType: 'strongbox', goal: 3, gold: 105, food: 0, pelts: 0, dynamite: 1,
    enTitle: 'Stolen Payroll Chests', enTask: 'Recover 3 Treasury Strongboxes inside Fort Rattlesnake ↗',
    noTitle: 'Stjålne Pengekasser', noTask: 'Hent 3 stjålne pengekasser i Fort Rattlesnake ↗'
  },
  {
    seq: 20, targetType: 'cortez', goal: 1, gold: 140, food: 2, pelts: 0, dynamite: 3,
    fullHeal: true,
    enTitle: 'Bounty: General Cortez', enTask: 'Defeat Warlord General Cortez at Fort Rattlesnake ↗',
    noTitle: 'Dusør: General Cortez', noTask: 'Beseir krigsherren General Cortez i Fort Rattlesnake ↗'
  },
  {
    seq: 21, targetType: 'brimstone_foe', goal: 5, gold: 110, food: 2, pelts: 1, dynamite: 0,
    enTitle: 'Ghost Town Sweep', enTask: 'Defeat 5 Raiders or Revenants in Brimstone SE ↘',
    noTitle: 'Rens Spøkelsesbyen', noTask: 'Bekjemp 5 plyndrere eller gjengangere i Brimstone ↘'
  },
  {
    seq: 22, targetType: 'brimstone_totem', goal: 3, gold: 105, food: 0, pelts: 0, dynamite: 2,
    enTitle: 'Totem Breaker', enTask: 'Shatter 3 Cursed Brimstone Totems in SE Ghost Town ↘',
    noTitle: 'Knus Svovel-totemene', noTask: 'Skyt i stykker 3 Svovel-totemer i Brimstone ↘'
  },
  {
    seq: 23, targetType: 'marshal', goal: 1, gold: 150, food: 0, pelts: 3, dynamite: 2,
    fullHeal: true,
    enTitle: 'Bounty: Brimstone Marshal', enTask: 'Defeat The Undead Brimstone Marshal in SE ↘',
    noTitle: 'Dusør: Den Udøde Marskalken', noTask: 'Beseir den udøde Brimstone Marshal i SØ ↘'
  },
  {
    seq: 24, targetType: 'sun_rune', goal: 3, gold: 105, food: 2, pelts: 1, dynamite: 0,
    fullHeal: true,
    enTitle: 'Ancient Sun Runes', enTask: 'Attune 3 Sun Runes at the SW Stone Circle ↙',
    noTitle: 'Solrunenes Kraft', noTask: 'Aktiver 3 Solruner i den eldgamle Steinringen ↙'
  },
  {
    seq: 25, targetType: 'wendigo', goal: 4, gold: 125, food: 2, pelts: 4, dynamite: 0,
    enTitle: 'Wendigo Stalker Hunt', enTask: 'Slay 4 Wendigo Stalkers in SW Stone Circle ↙',
    noTitle: 'Wendigo-jegeren', noTask: 'Bekjemp 4 Wendigo-rovdyr ved Steinringen ↙'
  },
  {
    seq: 26, targetType: 'wendigo_boss', goal: 1, gold: 170, food: 3, pelts: 4, dynamite: 0,
    fullHeal: true,
    enTitle: 'Bounty: Ancient Wendigo', enTask: 'Summon & slay The Ancient Wendigo at SW Obelisk ↙',
    noTitle: 'Dusør: Ur-Wendigoen', noTask: 'Vekk og beseir Ur-Wendigoen ved Obelisken i SV ↙'
  },
  {
    seq: 27, targetType: 'malakor', goal: 1, gold: 180, food: 3, pelts: 3, dynamite: 2,
    fullHeal: true,
    enTitle: 'Bounty: Lord Malakor', enTask: 'Summon & slay Lord Malakor at Boot Hill Altar ←',
    noTitle: 'Dusør: Lord Malakor', noTask: 'Vekk og beseir Lord Malakor ved Boot Hill-alteret ←'
  },
  {
    seq: 28, targetType: 'bottle', goal: 8, gold: 65, food: 2, pelts: 0, dynamite: 2,
    enTitle: 'Trick-Shot Champion', enTask: 'Shoot down 8 practice bottles in Dustwood',
    noTitle: 'Mester-skytteren', noTask: 'Skyt ned 8 øvingsflasker utenfor Saloonen'
  },
  {
    seq: 29, targetType: 'wild_beast', goal: 6, gold: 115, food: 4, pelts: 4, dynamite: 0,
    enTitle: 'Grand Frontier Safari', enTask: 'Hunt 6 wild animals across any region',
    noTitle: 'Storvilt-ekspedisjonen', noTask: 'Felle 6 ville dyr på tvers av alle regioner'
  },
  {
    seq: 30, targetType: 'vampire_or_catacomb', goal: 6, gold: 125, food: 2, pelts: 2, dynamite: 0,
    fullHeal: true,
    enTitle: 'Crimson Eclipse Purge', enTask: 'Slay 6 Vampires or Catacomb Guardians',
    noTitle: 'Blodmånens Vampyrjakt', noTask: 'Bekjemp 6 vampyrer eller katakombevoktere'
  },
  {
    seq: 31, targetType: 'apex_predator', goal: 4, gold: 130, food: 3, pelts: 4, dynamite: 0,
    enTitle: 'Apex Predator Challenge', enTask: 'Hunt 4 Grizzlies, Cougars or Alpha Direwolves',
    noTitle: 'Rovdyrenes Konge', noTask: 'Felle 4 grizzlybjørner, fjellpumaer eller alfa-ulver'
  },
  {
    seq: 32, targetType: 'treasure_any', goal: 4, gold: 135, food: 0, pelts: 1, dynamite: 3,
    enTitle: 'Badlands Treasure Hunter', enTask: 'Collect 4 Gold Veins, Strongboxes, Runes or Moonstones',
    noTitle: 'Skattejeger i Ødemarken', noTask: 'Samle 4 gullklumper, pengekasser, solruner eller månesteiner'
  },
  {
    seq: 33, targetType: 'bandit_any', goal: 8, gold: 140, food: 2, pelts: 0, dynamite: 3,
    enTitle: 'Territory Lawkeeper', enTask: 'Defeat 8 outlaws across Canyon, Train, Fort or Brimstone',
    noTitle: 'Grenselandets Lovmann', noTask: 'Bekjemp 8 lovløse i Canyon, Toget, Fortet eller Brimstone'
  },
  {
    seq: 34, targetType: 'elite_foe', goal: 8, gold: 160, food: 3, pelts: 3, dynamite: 2,
    enTitle: 'War of the Four Corners', enTask: 'Defeat 8 Elite enemies (Fort, Brimstone, Wendigo, Train)',
    noTitle: 'Slaget om De Fire Hjørner', noTask: 'Bekjemp 8 elitefiender (Fort, Brimstone, Wendigo, Tog)'
  },
  {
    seq: 35, targetType: 'any_boss', goal: 2, gold: 220, food: 3, pelts: 4, dynamite: 3,
    fullHeal: true,
    enTitle: 'Slayer of Overlords', enTask: 'Defeat any 2 Bosses (Cortez, Marshal, Wendigo, Malakor)',
    noTitle: 'Overherrenes Bane', noTask: 'Beseir 2 valgfrie bosser (Cortez, Marshal, Wendigo, Malakor)'
  },
  {
    seq: 36, targetType: 'combat_any', goal: 12, gold: 195, food: 4, pelts: 3, dynamite: 3,
    fullHeal: true,
    enTitle: "Legend's Grand Sweep", enTask: 'Defeat 12 Outlaws or Night Monsters anywhere',
    noTitle: 'Legendens Storoffensiv', noTask: 'Bekjemp 12 lovløse eller monstre hvor som helst'
  },
  // --- Oppdrag #37..#100 (200-Timers Komplett Saga: Oasis, Frostfang, Caldera, Raven's Roost, Gull-Hestesko & 8 Bosser!) ---
  { seq: 37, targetType: 'oasis_idol', goal: 3, gold: 145, food: 2, pelts: 0, dynamite: 2, enTitle: "Scarab Idols of the Oasis", enTask: "Collect 3 Golden Scarab Idols at Dead Man's Oasis ↓", noTitle: 'Oasens Skarabé-idoler', noTask: "Samle 3 Skarabé-idoler ved Dead Man's Oasis ↓" },
  { seq: 38, targetType: 'oasis_foe', goal: 3, gold: 150, food: 2, pelts: 2, dynamite: 0, enTitle: 'Mirage Temple Purge', enTask: "Slay 3 Oasis Stalkers at Dead Man's Oasis ↓", noTitle: 'Rens Oasetempelet', noTask: "Bekjemp 3 oase-voktere ved Dead Man's Oasis ↓" },
  { seq: 39, targetType: 'sandwraith', goal: 1, gold: 195, food: 3, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Bounty: Sandwraith King', enTask: "Defeat The Sandwraith King at Dead Man's Oasis ↓", noTitle: 'Dusør: Sandwraith King', noTask: "Beseir Sandwraith King ved Dead Man's Oasis ↓" },
  { seq: 40, targetType: 'mill_crate', goal: 3, gold: 150, food: 3, pelts: 2, dynamite: 0, enTitle: 'Frostfang Lumber Salvage', enTask: 'Recover 3 Redwood Crates at Frostfang Mill ↑', noTitle: 'Tømmerlast ved Frostfang', noTask: 'Hent 3 tømmerkasser ved Frostfang Sagbruk ↑' },
  { seq: 41, targetType: 'goliath', goal: 1, gold: 205, food: 5, pelts: 5, dynamite: 0, fullHeal: true, enTitle: 'Bounty: Old Goliath', enTask: 'Hunt Elder Kodiak Old Goliath at Frostfang Mill ↑', noTitle: 'Dusør: Gamle Goliat', noTask: 'Felle ur-bjørnen Old Goliath ved Frostfang Sagbruk ↑' },
  { seq: 42, targetType: 'meteor_core', goal: 3, gold: 165, food: 0, pelts: 0, dynamite: 3, enTitle: 'Meteoric Iron Harvest', enTask: 'Collect 3 Meteoric Iron Cores in Diablo Caldera ↘', noTitle: 'Meteorkjernene i Caldera', noTask: 'Samle 3 meteorkjerner i Diablo Caldera ↘' },
  { seq: 43, targetType: 'hellhound', goal: 3, gold: 165, food: 2, pelts: 3, dynamite: 1, enTitle: 'Caldera Hellhound Pack', enTask: 'Slay 3 volcanic Hellhounds at Diablo Caldera ↘', noTitle: 'Helveteshundene i Caldera', noTask: 'Bekjemp 3 vulkanske helveteshunder i Diablo Caldera ↘' },
  { seq: 44, targetType: 'el_fuego', goal: 1, gold: 215, food: 2, pelts: 2, dynamite: 3, fullHeal: true, enTitle: 'Bounty: El Fuego', enTask: 'Defeat Obsidian Juggernaut El Fuego at Diablo Caldera ↘', noTitle: 'Dusør: El Fuego', noTask: 'Beseir obsidian-kjempen El Fuego i Diablo Caldera ↘' },
  { seq: 45, targetType: 'star_shard', goal: 3, gold: 170, food: 2, pelts: 2, dynamite: 0, enTitle: 'Astral Starlight Shards', enTask: "Collect 3 Starlight Shards at Raven's Roost ↖", noTitle: 'Stjernesplintene i Vest', noTask: "Samle 3 stjernesplinter ved Raven's Roost ↖" },
  { seq: 46, targetType: 'observatory_foe', goal: 3, gold: 175, food: 1, pelts: 0, dynamite: 2, enTitle: 'Phantom Outlaw Posse', enTask: "Defeat 3 Phantom Outlaws at Raven's Roost ↖", noTitle: 'Spøkelsesbanden på Klippen', noTask: "Bekjemp 3 spøkelseslovløse på Raven's Roost ↖" },
  { seq: 47, targetType: 'blackfeather', goal: 1, gold: 220, food: 2, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Bounty: Blackfeather', enTask: "Defeat Phantom Gunslinger Blackfeather at Raven's Roost ↖", noTitle: 'Dusør: Blackfeather', noTask: "Beseir spøkelsesskytteren Blackfeather på Raven's Roost ↖" },
  { seq: 48, targetType: 'ranch_upgrade', goal: 1, gold: 140, food: 3, pelts: 2, dynamite: 1, enTitle: 'Homestead Investment', enTask: 'Buy 1 upgrade at your Dustwood Homestead Ranch', noTitle: 'Utbygging på Ranchen', noTask: 'Kjøp 1 oppgradering på Homestead Ranch i Dustwood' },
  { seq: 49, targetType: 'bottle', goal: 10, gold: 95, food: 3, pelts: 0, dynamite: 2, enTitle: 'Dustwood Deadeye Trial', enTask: 'Shoot down 10 practice bottles in Dustwood', noTitle: 'Deadeye-prøven i Dustwood', noTask: 'Skyt ned 10 øvingsflasker i Dustwood' },
  { seq: 50, targetType: 'any_boss', goal: 3, gold: 280, food: 4, pelts: 4, dynamite: 4, fullHeal: true, enTitle: 'Grand Overlord Hunt', enTask: 'Defeat any 3 World Bosses across the 12 regions', noTitle: 'Storjakt på Overherrer', noTask: 'Beseir 3 valgfrie verdensbosser i de 12 regionene' },
  { seq: 51, targetType: 'deer_any', goal: 5, gold: 130, food: 5, pelts: 4, dynamite: 0, enTitle: 'Venison for the Town', enTask: 'Hunt 5 deer or stags in Whispering Woods or Peaks', noTitle: 'Viltkjøtt til Dustwood', noTask: 'Felle 5 hjorter i skogen eller fjellet' },
  { seq: 52, targetType: 'train_sniper', goal: 4, gold: 145, food: 1, pelts: 0, dynamite: 3, enTitle: 'Southern Line Clearance', enTask: 'Defeat 4 Train Snipers at Southern Railway ↓', noTitle: 'Sikring av Sørbanen', noTask: 'Bekjemp 4 tog-skarpskyttere ved Søndre Jernbane ↓' },
  { seq: 53, targetType: 'bison', goal: 4, gold: 155, food: 5, pelts: 4, dynamite: 0, enTitle: 'Great Bison Stampede', enTask: 'Hunt 4 Plains Bison on Thunder Plains ↙', noTitle: 'Den Store Bisonflokken', noTask: 'Felle 4 præriebison på Thunder Plains ↙' },
  { seq: 54, targetType: 'cougar', goal: 3, gold: 150, food: 2, pelts: 4, dynamite: 0, enTitle: 'Ridge Stalker Cougars', enTask: 'Hunt 3 Mountain Cougars in NW Silverpine ↖', noTitle: ' Fjellryggens Pumaer', noTask: 'Felle 3 fjellpumaer ved Silverpine Peak ↖' },
  { seq: 55, targetType: 'fort_bandit', goal: 6, gold: 165, food: 0, pelts: 0, dynamite: 3, enTitle: 'Rattlesnake Garrison', enTask: 'Defeat 6 Desperados at Fort Rattlesnake ↗ or Roost ↖', noTitle: 'Garnisonen på Fortet', noTask: 'Bekjemp 6 desperadoer ved Fortet ↗ eller Roost ↖' },
  { seq: 56, targetType: 'brimstone_foe', goal: 6, gold: 170, food: 2, pelts: 2, dynamite: 2, enTitle: 'Ashes of Brimstone', enTask: 'Defeat 6 Raiders or Revenants in SE/Caldera', noTitle: 'Asken i Brimstone', noTask: 'Bekjemp 6 plyndrere eller gjengangere i SØ/Caldera' },
  { seq: 57, targetType: 'treasure_any', goal: 5, gold: 180, food: 2, pelts: 2, dynamite: 3, enTitle: 'Five Relics of Fortune', enTask: 'Collect 5 Treasures (Gold, Idols, Cores, Shards, Chests)', noTitle: 'Fem Skatter i Ødemarken', noTask: 'Samle 5 skatter (gull, idoler, kjerner, splinter, kasser)' },
  { seq: 58, targetType: 'wendigo', goal: 5, gold: 185, food: 2, pelts: 4, dynamite: 0, enTitle: 'Howls of the Monoliths', enTask: 'Slay 5 Wendigo Stalkers in SW Stone Circle ↙', noTitle: 'Hylene ved Steinringen', noTask: 'Bekjemp 5 Wendigo-rovdyr ved Steinringen ↙' },
  { seq: 59, targetType: 'white_stag', goal: 2, gold: 195, food: 4, pelts: 5, dynamite: 0, enTitle: 'Twin Spirits of Silverpine', enTask: 'Hunt 2 Legendary White Stags on Silverpine Peak ↖', noTitle: 'Tvillingkronene i Nordvest', noTask: 'Felle 2 Hvite Kronhjorter på Silverpine Peak ↖' },
  { seq: 60, targetType: 'cortez', goal: 1, gold: 210, food: 2, pelts: 2, dynamite: 3, fullHeal: true, enTitle: "Cortez's Return", enTask: 'Defeat Warlord General Cortez at Fort Rattlesnake ↗', noTitle: 'Cortez sin Gjengjeldelse', noTask: 'Beseir General Cortez i Fort Rattlesnake ↗' },
  { seq: 61, targetType: 'marshal', goal: 1, gold: 215, food: 2, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Judgment in Brimstone', enTask: 'Defeat The Brimstone Marshal in SE Ghost Town ↘', noTitle: 'Dommen i Brimstone', noTask: 'Beseir den udøde Brimstone Marshal i SØ ↘' },
  { seq: 62, targetType: 'caldera_foe', goal: 5, gold: 185, food: 2, pelts: 3, dynamite: 2, enTitle: 'Forged in Magma', enTask: 'Defeat 5 Hellhounds or Raiders in Diablo Caldera ↘', noTitle: 'Smidd i Magma', noTask: 'Bekjemp 5 helveteshunder eller plyndrere i Caldera ↘' },
  { seq: 63, targetType: 'alpha_wolf', goal: 4, gold: 175, food: 2, pelts: 4, dynamite: 0, enTitle: 'Northern Direwolf Hunt', enTask: 'Slay 4 Alpha Direwolves in Silverpine or Frostfang', noTitle: 'Nordens Skrekkulver', noTask: 'Bekjemp 4 alfa-ulver i Silverpine eller Frostfang' },
  { seq: 64, targetType: 'catacomb_guardian', goal: 4, gold: 175, food: 3, pelts: 2, dynamite: 1, enTitle: 'Depths Below Boot Hill', enTask: 'Slay 4 Catacomb Guardians beneath the Chapel ←', noTitle: 'Dypet under Kapellet', noTask: 'Bekjemp 4 katakombevoktere under Boot Hill Kapell ←' },
  { seq: 65, targetType: 'sandwraith', goal: 1, gold: 225, food: 3, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Crown of the Dunes', enTask: "Defeat The Sandwraith King at Dead Man's Oasis ↓", noTitle: 'Sandens Kongekrone', noTask: "Beseir Sandwraith King ved Dead Man's Oasis ↓" },
  { seq: 66, targetType: 'goliath', goal: 1, gold: 230, food: 5, pelts: 5, dynamite: 0, fullHeal: true, enTitle: 'Roar of Frostfang', enTask: 'Defeat Elder Kodiak Old Goliath at Frostfang Mill ↑', noTitle: 'Brølet ved Frostfang', noTask: 'Beseir Old Goliath ved Frostfang Sagbruk ↑' },
  { seq: 67, targetType: 'moonstone', goal: 3, gold: 165, food: 1, pelts: 3, dynamite: 0, enTitle: 'Grove of Moonstones', enTask: 'Collect 3 glowing Moonstones on Silverpine Peak ↖', noTitle: 'Månesteinens Glød', noTask: 'Samle 3 Månesteiner på Silverpine Peak ↖' },
  { seq: 68, targetType: 'strongbox', goal: 3, gold: 175, food: 0, pelts: 0, dynamite: 3, enTitle: 'Gold of the Badlands', enTask: 'Recover 3 Strongboxes inside Fort Rattlesnake ↗', noTitle: 'Ødemarkens Pengekasser', noTask: 'Hent 3 pengekasser i Fort Rattlesnake ↗' },
  { seq: 69, targetType: 'brimstone_totem', goal: 3, gold: 170, food: 1, pelts: 1, dynamite: 3, enTitle: 'Break the Sulphur Seal', enTask: 'Shatter 3 Brimstone Totems in SE Ghost Town ↘', noTitle: 'Bryt Svovelforbannelsen', noTask: 'Skyt i stykker 3 Svovel-totemer i Brimstone ↘' },
  { seq: 70, targetType: 'sun_rune', goal: 3, gold: 170, food: 2, pelts: 2, dynamite: 0, fullHeal: true, enTitle: 'Light of the Ancients', enTask: 'Attune 3 Sun Runes at SW Stone Circle ↙', noTitle: 'De Eldstes Solkraft', noTask: 'Aktiver 3 Solruner i Steinringen ↙' },
  { seq: 71, targetType: 'el_fuego', goal: 1, gold: 245, food: 2, pelts: 3, dynamite: 3, fullHeal: true, enTitle: 'Lord of the Volcano', enTask: 'Defeat El Fuego at Diablo Caldera ↘', noTitle: 'Vulkanens Herre', noTask: 'Beseir El Fuego ved Diablo Caldera ↘' },
  { seq: 72, targetType: 'blackfeather', goal: 1, gold: 245, food: 2, pelts: 3, dynamite: 3, fullHeal: true, enTitle: 'Ghost of the Astrolabe', enTask: "Defeat Blackfeather at Raven's Roost ↖", noTitle: 'Astrolabiets Vokter', noTask: "Beseir Blackfeather ved Raven's Roost ↖" },
  { seq: 73, targetType: 'apex_predator', goal: 6, gold: 200, food: 4, pelts: 5, dynamite: 0, enTitle: 'Master Beast-Slayer', enTask: 'Hunt 6 Apex Predators (Grizzly, Cougar, Alpha, Hellhound)', noTitle: 'Rovdyrjeger i Særklasse', noTask: 'Felle 6 rovdyr (Grizzly, Puma, Alfa-ulv, Helveteshund)' },
  { seq: 74, targetType: 'oasis_idol', goal: 3, gold: 180, food: 3, pelts: 1, dynamite: 2, enTitle: 'Pharaoh Gold Recovery', enTask: "Collect 3 Scarab Idols at Dead Man's Oasis ↓", noTitle: 'Tempelgullet i Sør', noTask: "Samle 3 Skarabé-idoler ved Dead Man's Oasis ↓" },
  { seq: 75, targetType: 'mill_crate', goal: 3, gold: 180, food: 4, pelts: 2, dynamite: 1, enTitle: 'Timber Caravan Supplies', enTask: 'Recover 3 Redwood Crates at Frostfang Mill ↑', noTitle: 'Forsyninger fra Sagbruket', noTask: 'Hent 3 tømmerkasser ved Frostfang Sagbruk ↑' },
  { seq: 76, targetType: 'meteor_core', goal: 3, gold: 190, food: 0, pelts: 2, dynamite: 3, enTitle: 'Star-Metal for the Forge', enTask: 'Collect 3 Meteoric Cores at Diablo Caldera ↘', noTitle: 'Stjernejern til Smeden', noTask: 'Samle 3 meteorkjerner ved Diablo Caldera ↘' },
  { seq: 77, targetType: 'star_shard', goal: 3, gold: 190, food: 2, pelts: 2, dynamite: 1, enTitle: 'Celestial Shards', enTask: "Collect 3 Starlight Shards at Raven's Roost ↖", noTitle: 'Himmelsplintene', noTask: "Samle 3 stjernesplinter ved Raven's Roost ↖" },
  { seq: 78, targetType: 'wendigo_boss', goal: 1, gold: 255, food: 4, pelts: 5, dynamite: 2, fullHeal: true, enTitle: 'Wrath in the Monoliths', enTask: 'Summon & slay The Ancient Wendigo at SW Obelisk ↙', noTitle: 'Monolittenes Skrekk', noTask: 'Vekk og beseir Ur-Wendigoen i Steinringen ↙' },
  { seq: 79, targetType: 'malakor', goal: 1, gold: 265, food: 4, pelts: 4, dynamite: 3, fullHeal: true, enTitle: 'Vampire Overlord Hunt', enTask: 'Summon & slay Lord Malakor at Boot Hill Altar ←', noTitle: 'Jakt på Vampyrfyrsten', noTask: 'Vekk og beseir Lord Malakor ved Boot Hill-alteret ←' },
  { seq: 80, targetType: 'elite_foe', goal: 10, gold: 225, food: 3, pelts: 3, dynamite: 3, enTitle: 'Ten Elites of the Wastes', enTask: 'Defeat 10 Elite Outlaws, Fiends or Bosses', noTitle: 'Ti Eliter i Ødemarken', noTask: 'Bekjemp 10 elitefiender eller bosser' },
  { seq: 81, targetType: 'bottle', goal: 12, gold: 120, food: 3, pelts: 0, dynamite: 2, enTitle: 'Legendary Showdown Shots', enTask: 'Shoot down 12 practice bottles in Dustwood', noTitle: 'Mesterskyting i Byen', noTask: 'Skyt ned 12 øvingsflasker utenfor Saloonen' },
  { seq: 82, targetType: 'wild_beast', goal: 10, gold: 205, food: 6, pelts: 5, dynamite: 0, enTitle: 'Bounty of Twelve Lands', enTask: 'Hunt 10 wild animals across any region', noTitle: 'Storjakt i Tolv Regioner', noTask: 'Felle 10 ville dyr på tvers av kartet' },
  { seq: 83, targetType: 'bandit_any', goal: 10, gold: 215, food: 2, pelts: 0, dynamite: 4, enTitle: 'Grand Marshal Posse', enTask: 'Defeat 10 outlaws across the Frontier', noTitle: 'Riksmarskalkens Ordre', noTask: 'Bekjemp 10 lovløse på tvers av Grenselandet' },
  { seq: 84, targetType: 'night_any', goal: 10, gold: 225, food: 2, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Banish the Night Legion', enTask: 'Slay 10 Night Fiends, Stalkers or Revenants', noTitle: 'Fordriv Nattlegionen', noTask: 'Bekjemp 10 nattmonstre, wendigoer eller gjengangere' },
  { seq: 85, targetType: 'mine_action', goal: 3, gold: 185, food: 1, pelts: 0, dynamite: 4, enTitle: 'Crimson Mine Siege', enTask: 'Clear 3 Mine Barricades, Gold Veins or Mine Outlaws →', noTitle: 'Stormen i Gullgruven', noTask: 'Ta 3 gruvebarrikader, gullfunn eller gruvebanditter →' },
  { seq: 86, targetType: 'silver_relic', goal: 2, gold: 185, food: 2, pelts: 3, dynamite: 0, fullHeal: true, enTitle: 'Sacred Silver of Boot Hill', enTask: 'Recover 2 glowing Silver Relics on Boot Hill ←', noTitle: 'Hellig Sølv på Boot Hill', noTask: 'Finn 2 lysende Sølvrelikvier på Boot Hill ←' },
  { seq: 87, targetType: 'gold_pickup', goal: 4, gold: 190, food: 2, pelts: 0, dynamite: 3, enTitle: "Motherlode Prospector", enTask: 'Collect 4 Gold Nuggets or Chests in Crimson Canyon →', noTitle: 'Hovedåren i Kløften', noTask: 'Plukk eller skyt 4 gullklumper i Crimson Canyon →' },
  { seq: 88, targetType: 'grizzly', goal: 3, gold: 205, food: 5, pelts: 5, dynamite: 0, enTitle: 'Three Grizzlies of the North', enTask: 'Hunt 3 Grizzlies or Kodiaks in the Northern Woods', noTitle: 'Tre Nordlige Grizzlybjørner', noTask: 'Felle 3 grizzlybjørner i nordskogen' },
  { seq: 89, targetType: 'hellhound', goal: 4, gold: 215, food: 2, pelts: 4, dynamite: 2, enTitle: 'Hounds of the Forge', enTask: 'Slay 4 Hellhounds at Diablo Caldera ↘', noTitle: 'Essens Helveteshunder', noTask: 'Bekjemp 4 helveteshunder ved Diablo Caldera ↘' },
  { seq: 90, targetType: 'any_boss', goal: 4, gold: 340, food: 5, pelts: 5, dynamite: 4, fullHeal: true, enTitle: 'Four Overlords Gauntlet', enTask: 'Defeat any 4 World Bosses across the map', noTitle: 'Fire Bossers Ildprøve', noTask: 'Beseir 4 valgfrie verdensbosser på kartet' },
  { seq: 91, targetType: 'treasure_any', goal: 6, gold: 235, food: 3, pelts: 3, dynamite: 3, enTitle: 'Grand Relic Collector', enTask: 'Recover 6 Frontier Relics, Crates, Cores or Chests', noTitle: 'Mester-skattejegeren', noTask: 'Samle 6 relikvier, kasser, kjerner eller gullfunn' },
  { seq: 92, targetType: 'vampire_or_catacomb', goal: 8, gold: 225, food: 3, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Crypt & Graveyard Cleanse', enTask: 'Slay 8 Vampires or Catacomb Guardians ←', noTitle: 'Rens Kirkegård & Krypt', noTask: 'Bekjemp 8 vampyrer eller katakombevoktere ←' },
  { seq: 93, targetType: 'bison', goal: 5, gold: 220, food: 6, pelts: 5, dynamite: 0, enTitle: 'Thunder Herd Monarch', enTask: 'Hunt 5 Plains Bison on SW Thunder Plains ↙', noTitle: 'Tordenslettens Konge', noTask: 'Felle 5 præriebison på Thunder Plains ↙' },
  { seq: 94, targetType: 'observatory_foe', goal: 4, gold: 225, food: 2, pelts: 2, dynamite: 3, enTitle: 'Watchers of the Stars', enTask: "Defeat 4 Outlaws or Blackfeather at Raven's Roost ↖", noTitle: 'Stjernenes Voktere', noTask: "Bekjemp 4 fiender ved Raven's Roost ↖" },
  { seq: 95, targetType: 'oasis_foe', goal: 4, gold: 225, food: 3, pelts: 3, dynamite: 2, enTitle: 'Guardians of the Mirage', enTask: "Defeat 4 Oasis Stalkers or Sandwraith King ↓", noTitle: 'Luftspeilingens Voktere', noTask: "Bekjemp 4 oase-fiender ved Dead Man's Oasis ↓" },
  { seq: 96, targetType: 'ranch_upgrade', goal: 2, gold: 240, food: 4, pelts: 3, dynamite: 2, enTitle: 'Dynasty of Dustwood', enTask: 'Purchase 2 Homestead Ranch or Talent upgrades', noTitle: 'Dustwood-dynastiet', noTask: 'Kjøp 2 oppgraderinger på Homestead Ranch' },
  { seq: 97, targetType: 'elite_foe', goal: 14, gold: 280, food: 4, pelts: 4, dynamite: 4, enTitle: 'Supreme Frontier Marshal', enTask: 'Defeat 14 Elite Outlaws, Fiends or Bosses', noTitle: 'Øverste Grenselandsmarskalk', noTask: 'Bekjemp 14 elitefiender eller bosser' },
  { seq: 98, targetType: 'combat_any', goal: 18, gold: 290, food: 5, pelts: 4, dynamite: 4, fullHeal: true, enTitle: 'Unstoppable Gunslinger', enTask: 'Defeat 18 Outlaws or Night Monsters anywhere', noTitle: 'Ustoppelig Revolvermann', noTask: 'Bekjemp 18 lovløse eller monstre hvor som helst' },
  { seq: 99, targetType: 'any_boss', goal: 5, gold: 420, food: 6, pelts: 6, dynamite: 5, fullHeal: true, enTitle: 'Bane of the Five Kings', enTask: 'Defeat any 5 World Bosses across the Frontier', noTitle: 'Fem Kongers Bane', noTask: 'Beseir 5 valgfrie verdensbosser i verdenen' },
  { seq: 100, targetType: 'any_boss', goal: 8, gold: 650, food: 8, pelts: 8, dynamite: 6, fullHeal: true, enTitle: 'CENTENNIAL LEGEND (#100)', enTask: 'Grand Quest #100: Defeat 8 World Bosses across the Frontier!', noTitle: 'JUBILEUMSLEGENDE (#100)', noTask: 'Jubileumsoppdrag #100: Beseir 8 verdensbosser!' },
  // --- Oppdrag #101..#150 (300-Timers Kontinent-Saga: Redwood, Saltflat, Goldenreach, Glacierfjord, 8 Nye Dyrearter & 16 Bosser!) ---
  { seq: 101, targetType: 'moose', goal: 3, gold: 215, food: 5, pelts: 4, dynamite: 0, enTitle: 'Redwood Bull Moose Hunt', enTask: 'Hunt 3 Bull Moose in Northern Woods or Redwood Hollow ⇐', noTitle: 'Kronelgjakt i Redwood', noTask: 'Felle 3 kronelg i nordskogen eller Redwood Hollow ⇐' },
  { seq: 102, targetType: 'bighorn', goal: 4, gold: 210, food: 3, pelts: 4, dynamite: 0, enTitle: 'Alpine Bighorn Trophy', enTask: 'Hunt 4 Bighorn Mountain Rams in Silver Creek or Redwood ⇐', noTitle: 'Alpin Fjellbukk-trofé', noTask: 'Felle 4 fjellbukker ved Silver Creek eller Redwood ⇐' },
  { seq: 103, targetType: 'boar', goal: 4, gold: 215, food: 5, pelts: 3, dynamite: 0, enTitle: 'Razorback Boar Drive', enTask: 'Hunt 4 Razorback Wild Boars in the Canyon or Timberlands', noTitle: 'Villsvinjakt i Krattet', noTask: 'Felle 4 villsvin i kløften eller tømmerskogen' },
  { seq: 104, targetType: 'coyote', goal: 4, gold: 205, food: 2, pelts: 4, dynamite: 0, enTitle: 'Coyotes of the Dunes', enTask: 'Hunt 4 Desert Coyotes near Sanctuary Springs or Saltflat ⇒', noTitle: 'Prærieulv i Sanddynene', noTask: 'Felle 4 prærieulver ved Sanctuary Springs eller Saltflat ⇒' },
  { seq: 105, targetType: 'waystone', goal: 3, gold: 230, food: 2, pelts: 2, dynamite: 2, fullHeal: true, enTitle: 'Pioneer Waystone Cairns', enTask: 'Attune 3 Waystone Cairns along the continent trails', noTitle: 'Grenselandets Steinvarder', noTask: 'Aktiver 3 veistein-varder langs kontinentstiene' },
  { seq: 106, targetType: 'dire_kodiak', goal: 4, gold: 255, food: 4, pelts: 5, dynamite: 2, enTitle: 'Redwood Dire Grizzlies', enTask: 'Defeat 4 Redwood Dire Grizzlies near Redwood Hollow ⇐', noTitle: 'Redwood-kampbjørnene', noTask: 'Bekjemp 4 Redwood-kampbjørner ved Redwood Hollow ⇐' },
  { seq: 107, targetType: 'thornback', goal: 1, gold: 380, food: 6, pelts: 7, dynamite: 3, fullHeal: true, enTitle: 'Bounty: Thornback Monarch', enTask: 'Defeat World Boss Thornback west of Redwood Hollow ⇐', noTitle: 'Dusør: Kongebjørnen Thornback', noTask: 'Beseir verdensbossen Thornback vest for Redwood Hollow ⇐' },
  { seq: 108, targetType: 'rattlesnake', goal: 4, gold: 220, food: 2, pelts: 4, dynamite: 0, enTitle: 'Saltflat Diamondbacks', enTask: 'Hunt 4 Diamondback Rattlesnakes in Saltflat Badlands ⇒', noTitle: 'Klapperslanger på Saltsletten', noTask: 'Felle 4 klapperslanger på saltsletten i øst ⇒' },
  { seq: 109, targetType: 'highwayman', goal: 5, gold: 255, food: 1, pelts: 0, dynamite: 4, enTitle: 'Telegraph Line Highwaymen', enTask: 'Defeat 5 Saltflat Highwaymen near Saltflat Station ⇒', noTitle: 'Landeveisrøvere ved Telegrafen', noTask: 'Bekjemp 5 landeveisrøvere ved Saltflat Stasjon ⇒' },
  { seq: 110, targetType: 'scorpion', goal: 4, gold: 245, food: 2, pelts: 3, dynamite: 2, enTitle: 'Badlands Venom Scorpions', enTask: 'Slay 4 Giant Desert Scorpions in Copper Mesa or Sunfire ↗', noTitle: 'Ødemarkens Kjempeskorpioner', noTask: 'Bekjemp 4 kjempeskorpioner ved Copper Mesa eller Sunfire ↗' },
  { seq: 111, targetType: 'vargas', goal: 1, gold: 390, food: 3, pelts: 3, dynamite: 5, fullHeal: true, enTitle: 'Bounty: Colonel Vargas', enTask: 'Defeat World Boss Colonel Vargas on the Alkali Salt Pan ⇒', noTitle: 'Dusør: Oberst Vargas', noTask: 'Beseir verdensbossen Oberst Vargas på saltsletten ⇒' },
  { seq: 112, targetType: 'pronghorn', goal: 4, gold: 225, food: 4, pelts: 4, dynamite: 0, enTitle: 'Swift Savanna Pronghorns', enTask: 'Hunt 4 Pronghorn Antelope on Goldenreach Savanna ⇓', noTitle: 'Lynraske Gaffelbukker', noTask: 'Felle 4 gaffelbukker på Goldenreach-savannen ⇓' },
  { seq: 113, targetType: 'mustang', goal: 3, gold: 240, food: 4, pelts: 4, dynamite: 0, enTitle: 'Wild Prairie Mustangs', enTask: 'Track & hunt 3 Wild Mustangs south of the Prairie River ⇓', noTitle: 'Villmustanger på Sørprærien', noTask: 'Felle 3 villmustanger sør for Prærieelven ⇓' },
  { seq: 114, targetType: 'blood_hound', goal: 5, gold: 250, food: 2, pelts: 4, dynamite: 2, enTitle: 'Savanna Pack Hounds', enTask: 'Slay 5 Savanna Pack Hounds near Goldenreach Town ⇓', noTitle: 'Flokkhundene ved Goldenreach', noTask: 'Bekjemp 5 savanne-blodhunder ved Goldenreach By ⇓' },
  { seq: 115, targetType: 'skar', goal: 1, gold: 395, food: 4, pelts: 5, dynamite: 4, fullHeal: true, enTitle: 'Bounty: Warchief Skar', enTask: 'Defeat World Boss Warchief Skar south of Goldenreach ⇓', noTitle: 'Dusør: Krigsherre Skar', noTask: 'Beseir verdensbossen Krigsherre Skar sør for Goldenreach ⇓' },
  { seq: 116, targetType: 'arctic_fox', goal: 4, gold: 235, food: 2, pelts: 5, dynamite: 0, enTitle: 'Snow Foxes of the Fjord', enTask: 'Hunt 4 Arctic Snow Foxes near Glacier Watch ⇑', noTitle: 'Fjellrev ved Isfjorden', noTask: 'Felle 4 hvite fjellrever ved Glacier Watch ⇑' },
  { seq: 117, targetType: 'tundra_raider', goal: 5, gold: 265, food: 2, pelts: 2, dynamite: 4, enTitle: 'Glacierfjord Raiders', enTask: 'Defeat 5 Fjord Tundra Raiders around Glacier Watch ⇑', noTitle: 'Isfjordens Røverbande', noTask: 'Bekjemp 5 isfjord-røvere rundt Glacier Watch ⇑' },
  { seq: 118, targetType: 'valkyr', goal: 1, gold: 420, food: 5, pelts: 7, dynamite: 4, fullHeal: true, enTitle: 'Bounty: Fenrir Matriarch', enTask: 'Defeat World Boss Fenrir Matriarch in Glacierfjord ⇑', noTitle: 'Dusør: Fenrir-Matriarken', noTask: 'Beseir verdensbossen Fenrir-Matriarken i Isfjorden ⇑' },
  { seq: 119, targetType: 'horseshoe', goal: 2, gold: 260, food: 3, pelts: 2, dynamite: 2, enTitle: 'Outer Town Horseshoes', enTask: 'Find 2 Golden Horseshoes in the outer Safe Haven towns', noTitle: 'Ytterbyenes Gull-Hestesko', noTask: 'Finn 2 Gull-Hestesko i ytterbyene på kontinentet' },
  { seq: 120, targetType: 'any_boss', goal: 4, gold: 450, food: 6, pelts: 6, dynamite: 5, fullHeal: true, enTitle: 'Four Continent Titans', enTask: 'Defeat any 4 World Bosses across the 4km continent', noTitle: 'Fire Kontinent-Titaner', noTask: 'Beseir 4 valgfrie verdensbosser på 4 km-kontinentet' },
  { seq: 121, targetType: 'moose', goal: 4, gold: 250, food: 6, pelts: 5, dynamite: 0, enTitle: 'Northern Moose Monarchs', enTask: 'Hunt 4 Bull Moose across Glacierfjord or Redwood', noTitle: 'Nordens Store Kronelger', noTask: 'Felle 4 kronelger ved Isfjorden eller Redwood' },
  { seq: 122, targetType: 'highwayman', goal: 6, gold: 280, food: 2, pelts: 0, dynamite: 4, enTitle: 'Clear the Eastern Stage', enTask: 'Defeat 6 Saltflat Highwaymen along the eastern road ⇒', noTitle: 'Sikre Østre Diligensevei', noTask: 'Bekjemp 6 landeveisrøvere langs østveien ⇒' },
  { seq: 123, targetType: 'dire_kodiak', goal: 5, gold: 290, food: 5, pelts: 6, dynamite: 2, enTitle: 'Guardians of the Mist', enTask: 'Defeat 5 Redwood Dire Grizzlies in the western valley ⇐', noTitle: 'Tåkedalens Kjempebjørner', noTask: 'Bekjemp 5 Redwood-kampbjørner i vestdalen ⇐' },
  { seq: 124, targetType: 'mustang', goal: 4, gold: 265, food: 5, pelts: 5, dynamite: 0, enTitle: 'Great Savanna Roundup', enTask: 'Hunt 4 Wild Mustangs on the southern savanna ⇓', noTitle: 'Præriens Ville Hingster', noTask: 'Felle 4 villmustanger på sørprærien ⇓' },
  { seq: 125, targetType: 'tundra_raider', goal: 6, gold: 290, food: 3, pelts: 3, dynamite: 4, enTitle: 'Hold the Northern Watch', enTask: 'Defeat 6 Fjord Tundra Raiders at Glacier Watch ⇑', noTitle: 'Forsvar Nordre Vakttårn', noTask: 'Bekjemp 6 isfjord-røvere ved Glacier Watch ⇑' },
  { seq: 126, targetType: 'waystone', goal: 4, gold: 275, food: 3, pelts: 3, dynamite: 2, fullHeal: true, enTitle: 'Four Cairns of Power', enTask: 'Attune 4 Pioneer Waystone Cairns across the frontier', noTitle: 'Fire Kraftvarder', noTask: 'Aktiver 4 veistein-varder på tvers av kontinentet' },
  { seq: 127, targetType: 'rattlesnake', goal: 5, gold: 255, food: 2, pelts: 5, dynamite: 1, enTitle: 'Alkali Venom Harvest', enTask: 'Hunt 5 Diamondback Rattlesnakes on the Salt Pan ⇒', noTitle: 'Slangeskinn fra Saltsletten', noTask: 'Felle 5 klapperslanger på saltsletten ⇒' },
  { seq: 128, targetType: 'pronghorn', goal: 5, gold: 260, food: 5, pelts: 5, dynamite: 0, enTitle: 'Wind-Runners of the South', enTask: 'Hunt 5 Pronghorn Antelope across Savanna or Saltflats', noTitle: 'Vindløperne i Sør', noTask: 'Felle 5 gaffelbukker på savannen eller saltsletten' },
  { seq: 129, targetType: 'arctic_fox', goal: 5, gold: 265, food: 2, pelts: 6, dynamite: 0, enTitle: 'Royal White Pelts', enTask: 'Hunt 5 Arctic Snow Foxes in Frostpeak or Glacierfjord ⇑', noTitle: 'Kongelig Hvit Fjellpels', noTask: 'Felle 5 fjellrever ved Frostpeak eller Isfjorden ⇑' },
  { seq: 130, targetType: 'thornback', goal: 1, gold: 415, food: 6, pelts: 8, dynamite: 4, fullHeal: true, enTitle: 'Heroic Hunt: Thornback', enTask: 'Defeat Redwood Monarch Thornback in Twin-Falls Gorge ⇐', noTitle: 'Heroisk Jakt: Thornback', noTask: 'Beseir kongebjørnen Thornback i Twin-Falls-juvet ⇐' },
  { seq: 131, targetType: 'vargas', goal: 1, gold: 420, food: 4, pelts: 4, dynamite: 5, fullHeal: true, enTitle: 'Heroic Warrant: Vargas', enTask: 'Defeat Ironclad Baron Colonel Vargas in the East ⇒', noTitle: 'Heroisk Dusør: Vargas', noTask: 'Beseir Oberst Vargas på saltsletten i øst ⇒' },
  { seq: 132, targetType: 'skar', goal: 1, gold: 425, food: 5, pelts: 5, dynamite: 5, fullHeal: true, enTitle: 'Heroic Siege: Warchief Skar', enTask: 'Defeat Savanna Overlord Warchief Skar in the South ⇓', noTitle: 'Heroisk Beleiring: Skar', noTask: 'Beseir Krigsherre Skar på sørprærien ⇓' },
  { seq: 133, targetType: 'valkyr', goal: 1, gold: 445, food: 6, pelts: 8, dynamite: 5, fullHeal: true, enTitle: 'Heroic Hunt: Fenrir Matriarch', enTask: 'Defeat the Fenrir Matriarch beyond Glacier Watch ⇑', noTitle: 'Heroisk Jakt: Fenrir-Matriarken', noTask: 'Beseir Fenrir-Matriarken nord for Glacier Watch ⇑' },
  { seq: 134, targetType: 'bighorn', goal: 5, gold: 265, food: 4, pelts: 5, dynamite: 0, enTitle: 'High Ridge Ram Safari', enTask: 'Hunt 5 Bighorn Mountain Rams across the northern crags', noTitle: 'Høyfjellets Bukker', noTask: 'Felle 5 fjellbukker langs de nordlige klippene' },
  { seq: 135, targetType: 'boar', goal: 5, gold: 270, food: 6, pelts: 4, dynamite: 0, enTitle: 'Tusk & Timber Hunt', enTask: 'Hunt 5 Razorback Wild Boars across the outer woods', noTitle: 'Støttenner i Tømmerskogen', noTask: 'Felle 5 villsvin i de ytre skogene' },
  { seq: 136, targetType: 'blood_hound', goal: 6, gold: 285, food: 3, pelts: 5, dynamite: 3, enTitle: 'Break the Hound Pack', enTask: 'Slay 6 Savanna Pack Hounds south of Goldenreach ⇓', noTitle: 'Knus Blodhund-flokken', noTask: 'Bekjemp 6 savanne-blodhunder ved Goldenreach ⇓' },
  { seq: 137, targetType: 'scorpion', goal: 5, gold: 285, food: 2, pelts: 4, dynamite: 3, enTitle: 'Emperor Scorpion Purge', enTask: 'Slay 5 Giant Desert Scorpions in the eastern canyons', noTitle: 'Keiserskorpionenes Fall', noTask: 'Bekjemp 5 kjempeskorpioner i østkløftene' },
  { seq: 138, targetType: 'ranch_upgrade', goal: 2, gold: 295, food: 5, pelts: 4, dynamite: 3, enTitle: 'Continental Ranch Baron', enTask: 'Purchase 2 upgrades at Dustwood Homestead Ranch', noTitle: 'Kontinentets Kvegbaron', noTask: 'Kjøp 2 oppgraderinger på Homestead Ranch i Dustwood' },
  { seq: 139, targetType: 'treasure_any', goal: 7, gold: 310, food: 4, pelts: 4, dynamite: 4, enTitle: 'Seven Wonders of the West', enTask: 'Collect 7 Treasures, Relics, Idols, Cores or Chests', noTitle: 'Vestens Syv Skatter', noTask: 'Samle 7 skatter, relikvier, idoler, kjerner eller kasser' },
  { seq: 140, targetType: 'any_boss', goal: 5, gold: 520, food: 7, pelts: 7, dynamite: 6, fullHeal: true, enTitle: 'Five Titans Crusade', enTask: 'Defeat any 5 World Bosses across the 4km continent', noTitle: 'Fem Titaners Korstog', noTask: 'Beseir 5 valgfrie verdensbosser på kontinentet' },
  { seq: 141, targetType: 'wild_beast', goal: 14, gold: 310, food: 8, pelts: 7, dynamite: 0, enTitle: 'Continental Safari Master', enTask: 'Hunt 14 wild animals across any biome', noTitle: 'Kontinentets Mesterjeger', noTask: 'Felle 14 ville dyr på tvers av alle landskap' },
  { seq: 142, targetType: 'bandit_any', goal: 14, gold: 325, food: 3, pelts: 0, dynamite: 5, enTitle: 'Law Across 4 Kilometers', enTask: 'Defeat 14 Outlaws, Highwaymen or Raiders anywhere', noTitle: 'Lov og Rett over 4 Kilometer', noTask: 'Bekjemp 14 lovløse eller røvere hvor som helst' },
  { seq: 143, targetType: 'night_any', goal: 12, gold: 330, food: 3, pelts: 5, dynamite: 4, fullHeal: true, enTitle: 'Twilight Vigil of the Realm', enTask: 'Slay 12 Night Fiends, Skinwalkers or Revenants', noTitle: 'Rikets Skumringsvakt', noTask: 'Bekjemp 12 nattmonstre, skinnvandrere eller gjengangere' },
  { seq: 144, targetType: 'apex_predator', goal: 8, gold: 340, food: 6, pelts: 7, dynamite: 2, enTitle: 'Eight Apex Beasts', enTask: 'Slay 8 Kodiaks, Grizzlies, Cougars, Alphas or Hounds', noTitle: 'Åtte Topprovdyr', noTask: 'Bekjemp 8 kampbjørner, grizzly, pumaer eller alfa-rovdyr' },
  { seq: 145, targetType: 'waystone', goal: 5, gold: 345, food: 4, pelts: 4, dynamite: 3, fullHeal: true, enTitle: 'Sacred Trail Network', enTask: 'Attune 5 Waystone Cairns across the outer frontier', noTitle: 'Vardenettverket i Ytterlandet', noTask: 'Aktiver 5 veistein-varder i ytterregionene' },
  { seq: 146, targetType: 'elite_foe', goal: 18, gold: 380, food: 5, pelts: 5, dynamite: 5, enTitle: 'Eighteen Elites of the West', enTask: 'Defeat 18 Elite Outlaws, Beasts or Bosses', noTitle: 'Atten Eliter i Vesten', noTask: 'Bekjemp 18 elitefiender, beist eller bosser' },
  { seq: 147, targetType: 'combat_any', goal: 24, gold: 395, food: 6, pelts: 6, dynamite: 5, fullHeal: true, enTitle: 'Grand Continental Sweep', enTask: 'Defeat 24 hostile enemies anywhere on the continent', noTitle: 'Kontinental Storoffensiv', noTask: 'Bekjemp 24 fiender hvor som helst på kontinentet' },
  { seq: 148, targetType: 'any_boss', goal: 6, gold: 580, food: 8, pelts: 8, dynamite: 6, fullHeal: true, enTitle: 'Six Overlords Showdown', enTask: 'Defeat any 6 World Bosses solo or with your Posse', noTitle: 'Seks Overherrers Oppgjør', noTask: 'Beseir 6 valgfrie verdensbosser alene eller i Co-op' },
  { seq: 149, targetType: 'any_boss', goal: 8, gold: 680, food: 9, pelts: 9, dynamite: 7, fullHeal: true, enTitle: 'Conqueror of the Outer Ring', enTask: 'Defeat 8 World Bosses across the frontier', noTitle: 'Ytterringens Erobrer', noTask: 'Beseir 8 verdensbosser på tvers av grenselandet' },
  { seq: 150, targetType: 'any_boss', goal: 12, gold: 950, food: 12, pelts: 12, dynamite: 10, fullHeal: true, enTitle: 'SOVEREIGN OF 300 HOURS (#150)', enTask: 'Grand Quest #150: Vanquish 12 World Bosses across the 4km Realm!', noTitle: '300-TIMERS HERSKER (#150)', noTask: 'Mesteroppdrag #150: Beseir 12 verdensbosser i 4 km-riket!' }
];

const PROCEDURAL_QUEST_TEMPLATES = [
  {
    targetType: 'wild_beast', baseGoal: 5, stepGoal: 1, maxGoal: 14, baseGold: 115, food: 3, pelts: 3, dynamite: 0,
    enTitle: 'Frontier Big-Game Contract', enTask: (g) => `Hunt ${g} wild beasts across Woods, Peaks or Plains`,
    noTitle: 'Storvilt-kontrakt', noTask: (g) => `Felle ${g} vilt i skogen, fjellet eller på sletten`
  },
  {
    targetType: 'bandit_any', baseGoal: 6, stepGoal: 1, maxGoal: 15, baseGold: 125, food: 1, pelts: 0, dynamite: 2,
    enTitle: 'Outlaw Posse Warrant', enTask: (g) => `Defeat ${g} outlaws in Canyon, Train, Fort or Roost`,
    noTitle: 'Dusør på Lovløse', noTask: (g) => `Bekjemp ${g} lovløse i Canyon, Toget, Fortet eller Roost`
  },
  {
    targetType: 'night_any', baseGoal: 6, stepGoal: 1, maxGoal: 14, baseGold: 135, food: 1, pelts: 2, dynamite: 0, fullHeal: true,
    enTitle: 'Shadow Hunter Contract', enTask: (g) => `Slay ${g} Vampires, Revenants, Stalkers or Wendigos`,
    noTitle: 'Mørkejeger-oppdrag', noTask: (g) => `Bekjemp ${g} vampyrer, gjengangere eller wendigoer`
  },
  {
    targetType: 'bison', baseGoal: 3, stepGoal: 1, maxGoal: 7, baseGold: 125, food: 4, pelts: 3, dynamite: 0,
    enTitle: 'Thunder Plains Herd', enTask: (g) => `Hunt ${g} Plains Bison in SW Thunder Plains ↙`,
    noTitle: 'Tordenslettens Bison', noTask: (g) => `Felle ${g} præriebison på Thunder Plains ↙`
  },
  {
    targetType: 'fort_bandit', baseGoal: 5, stepGoal: 1, maxGoal: 10, baseGold: 135, food: 0, pelts: 0, dynamite: 3,
    enTitle: 'Fort Rattlesnake Raid', enTask: (g) => `Defeat ${g} Desperados at NE Fort ↗ or Roost ↖`,
    noTitle: 'Angrep på Fort Rattlesnake', noTask: (g) => `Bekjemp ${g} desperadoer ved Fortet ↗ eller Roost ↖`
  },
  {
    targetType: 'brimstone_foe', baseGoal: 5, stepGoal: 1, maxGoal: 10, baseGold: 140, food: 2, pelts: 1, dynamite: 1,
    enTitle: 'Brimstone Exorcism', enTask: (g) => `Defeat ${g} Raiders or Revenants in Brimstone SE ↘`,
    noTitle: 'Eksorsisme i Brimstone', noTask: (g) => `Bekjemp ${g} plyndrere eller gjengangere i Brimstone ↘`
  },
  {
    targetType: 'apex_predator', baseGoal: 4, stepGoal: 1, maxGoal: 8, baseGold: 140, food: 3, pelts: 4, dynamite: 0,
    enTitle: 'Silverpine Apex Hunt', enTask: (g) => `Hunt ${g} Cougars, Grizzlies, Alpha Wolves or Hellhounds`,
    noTitle: 'Rovdyrjakt i Ødemarken', noTask: (g) => `Felle ${g} pumaer, grizzly, alfa-ulver eller helveteshunder`
  },
  {
    targetType: 'treasure_any', baseGoal: 4, stepGoal: 1, maxGoal: 7, baseGold: 145, food: 0, pelts: 1, dynamite: 2,
    enTitle: 'Relic & Gold Expedition', enTask: (g) => `Recover ${g} Treasures (Chests, Idols, Cores, Shards, Runes)`,
    noTitle: 'Skatte- & Relikviejakt', noTask: (g) => `Finn ${g} skatter (kasser, idoler, kjerner, splinter, runer)`
  },
  {
    targetType: 'wendigo', baseGoal: 4, stepGoal: 1, maxGoal: 8, baseGold: 150, food: 2, pelts: 3, dynamite: 0,
    enTitle: 'Stone Circle Stalkers', enTask: (g) => `Slay ${g} Wendigos near SW Stone Circle ↙`,
    noTitle: 'Steinringens Rovdyr', noTask: (g) => `Bekjemp ${g} Wendigo-rovdyr ved Steinringen ↙`
  },
  {
    targetType: 'cortez', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 185, food: 2, pelts: 0, dynamite: 3, fullHeal: true,
    enTitle: 'Warlord Warrant: Cortez', enTask: () => 'Defeat Warlord General Cortez at NE Fort ↗',
    noTitle: 'Etterlyst: General Cortez', noTask: () => 'Beseir krigsherren General Cortez i NØ-fortet ↗'
  },
  {
    targetType: 'marshal', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 195, food: 2, pelts: 2, dynamite: 2, fullHeal: true,
    enTitle: 'Dead Warrant: Marshal', enTask: () => 'Defeat The Brimstone Marshal in SE Ghost Town ↘',
    noTitle: 'Etterlyst: Brimstone Marshal', noTask: () => 'Beseir den udøde Brimstone Marshal i SØ ↘'
  },
  {
    targetType: 'wendigo_boss', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 210, food: 3, pelts: 4, dynamite: 0, fullHeal: true,
    enTitle: 'Elder Hunt: Ancient Wendigo', enTask: () => 'Summon & slay The Ancient Wendigo at SW Obelisk ↙',
    noTitle: 'Ur-jakt: Ancient Wendigo', noTask: () => 'Vekk og beseir Ur-Wendigoen ved Obelisken i SV ↙'
  },
  {
    targetType: 'malakor', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 220, food: 3, pelts: 3, dynamite: 2, fullHeal: true,
    enTitle: 'Blood Warrant: Malakor', enTask: () => 'Summon & slay Lord Malakor at Boot Hill Altar ←',
    noTitle: 'Bloddusør: Lord Malakor', noTask: () => 'Vekk og beseir Lord Malakor ved Boot Hill-alteret ←'
  },
  {
    targetType: 'sandwraith', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 215, food: 3, pelts: 3, dynamite: 2, fullHeal: true,
    enTitle: "Mirage Warrant: Sandwraith", enTask: () => "Defeat The Sandwraith King at Dead Man's Oasis ↓",
    noTitle: 'Etterlyst: Sandwraith King', noTask: () => "Beseir Sandwraith King ved Dead Man's Oasis ↓"
  },
  {
    targetType: 'goliath', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 220, food: 5, pelts: 5, dynamite: 0, fullHeal: true,
    enTitle: 'Trophy Warrant: Old Goliath', enTask: () => 'Hunt Elder Kodiak Old Goliath at Frostfang Mill ↑',
    noTitle: 'Trofédusør: Gamle Goliat', noTask: () => 'Felle ur-bjørnen Old Goliath ved Frostfang Sagbruk ↑'
  },
  {
    targetType: 'el_fuego', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 230, food: 2, pelts: 2, dynamite: 3, fullHeal: true,
    enTitle: 'Forge Warrant: El Fuego', enTask: () => 'Defeat Obsidian Juggernaut El Fuego at Diablo Caldera ↘',
    noTitle: 'Etterlyst: El Fuego', noTask: () => 'Beseir obsidian-kjempen El Fuego i Diablo Caldera ↘'
  },
  {
    targetType: 'blackfeather', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 230, food: 2, pelts: 3, dynamite: 2, fullHeal: true,
    enTitle: 'Astral Warrant: Blackfeather', enTask: () => "Defeat Phantom Gunslinger Blackfeather at Raven's Roost ↖",
    noTitle: 'Etterlyst: Blackfeather', noTask: () => "Beseir Blackfeather ved Raven's Roost ↖"
  },
  {
    targetType: 'caldera_foe', baseGoal: 4, stepGoal: 1, maxGoal: 8, baseGold: 165, food: 2, pelts: 3, dynamite: 2,
    enTitle: 'Caldera Hellhound Sweep', enTask: (g) => `Defeat ${g} Hellhounds or Raiders at Diablo Caldera ↘`,
    noTitle: 'Caldera-opprydning', noTask: (g) => `Bekjemp ${g} helveteshunder eller plyndrere i Caldera ↘`
  },
  {
    targetType: 'brimstone_totem', baseGoal: 3, stepGoal: 0, maxGoal: 3, baseGold: 145, food: 0, pelts: 0, dynamite: 3,
    enTitle: 'Brimstone Totem Purge', enTask: (g) => `Shatter ${g} Cursed Brimstone Totems in SE ↘`,
    noTitle: 'Knus Svovel-totemer', noTask: (g) => `Skyt i stykker ${g} Svovel-totemer i SØ ↘`
  },
  {
    targetType: 'bottle', baseGoal: 7, stepGoal: 1, maxGoal: 12, baseGold: 95, food: 2, pelts: 0, dynamite: 1,
    enTitle: 'Gunslinger Exhibition', enTask: (g) => `Shoot down ${g} practice bottles in Dustwood`,
    noTitle: 'Revolver-oppvisning', noTask: (g) => `Skyt ned ${g} øvingsflasker i Dustwood`
  },
  {
    targetType: 'any_boss', baseGoal: 2, stepGoal: 0, maxGoal: 3, baseGold: 295, food: 4, pelts: 4, dynamite: 3, fullHeal: true,
    enTitle: 'Overlord Bounty Hunt', enTask: (g) => `Defeat any ${g} World Bosses across the Frontier`,
    noTitle: 'Overherre-dusør', noTask: (g) => `Beseir ${g} valgfrie verdensbosser på kartet`
  },
  {
    targetType: 'elite_foe', baseGoal: 8, stepGoal: 1, maxGoal: 16, baseGold: 185, food: 3, pelts: 3, dynamite: 2,
    enTitle: 'Twelve Regions Patrol', enTask: (g) => `Defeat ${g} Elite enemies or Bosses across the map`,
    noTitle: 'Tolv-regioners Patrulje', noTask: (g) => `Bekjemp ${g} elitefiender eller bosser på kartet`
  },
  {
    targetType: 'highwayman', baseGoal: 5, stepGoal: 1, maxGoal: 12, baseGold: 195, food: 2, pelts: 0, dynamite: 3,
    enTitle: 'Saltflat Stagecoach Escort', enTask: (g) => `Defeat ${g} Saltflat Highwaymen in the East ⇒`,
    noTitle: 'Eskorte på Saltsletten', noTask: (g) => `Bekjemp ${g} landeveisrøvere ved Saltflat Stasjon ⇒`
  },
  {
    targetType: 'dire_kodiak', baseGoal: 4, stepGoal: 1, maxGoal: 9, baseGold: 210, food: 4, pelts: 5, dynamite: 1,
    enTitle: 'Redwood Kodiak Contract', enTask: (g) => `Defeat ${g} Redwood Dire Grizzlies in the West ⇐`,
    noTitle: 'Kontrakt: Redwood-kampbjørn', noTask: (g) => `Bekjemp ${g} Redwood-kampbjørner i vest ⇐`
  },
  {
    targetType: 'tundra_raider', baseGoal: 5, stepGoal: 1, maxGoal: 12, baseGold: 205, food: 2, pelts: 2, dynamite: 3,
    enTitle: 'Glacier Watch Defense', enTask: (g) => `Defeat ${g} Fjord Tundra Raiders in the North ⇑`,
    noTitle: 'Forsvar av Glacier Watch', noTask: (g) => `Bekjemp ${g} isfjord-røvere i nord ⇑`
  },
  {
    targetType: 'blood_hound', baseGoal: 5, stepGoal: 1, maxGoal: 12, baseGold: 195, food: 2, pelts: 4, dynamite: 2,
    enTitle: 'Goldenreach Ranch Patrol', enTask: (g) => `Slay ${g} Savanna Pack Hounds in the South ⇓`,
    noTitle: 'Patrulje ved Goldenreach', noTask: (g) => `Bekjemp ${g} savanne-blodhunder i sør ⇓`
  },
  {
    targetType: 'moose', baseGoal: 3, stepGoal: 1, maxGoal: 7, baseGold: 185, food: 5, pelts: 4, dynamite: 0,
    enTitle: 'Northern Moose Provision', enTask: (g) => `Hunt ${g} Bull Moose in Redwood or Northern Woods`,
    noTitle: 'Kronelg til Vinterleiren', noTask: (g) => `Felle ${g} kronelger i Redwood eller nordskogen`
  },
  {
    targetType: 'mustang', baseGoal: 3, stepGoal: 1, maxGoal: 7, baseGold: 190, food: 4, pelts: 4, dynamite: 0,
    enTitle: 'Savanna Mustang Expedition', enTask: (g) => `Track & hunt ${g} Wild Mustangs in Goldenreach ⇓`,
    noTitle: 'Villmustang-ekspedisjon', noTask: (g) => `Felle ${g} villmustanger på sørprærien ⇓`
  },
  {
    targetType: 'thornback', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 285, food: 5, pelts: 6, dynamite: 3, fullHeal: true,
    enTitle: 'Monarch Warrant: Thornback', enTask: () => 'Defeat World Boss Thornback west of Redwood Hollow ⇐',
    noTitle: 'Etterlyst: Kongebjørnen Thornback', noTask: () => 'Beseir verdensbossen Thornback vest for Redwood Hollow ⇐'
  },
  {
    targetType: 'vargas', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 290, food: 3, pelts: 3, dynamite: 4, fullHeal: true,
    enTitle: 'Ironclad Warrant: Vargas', enTask: () => 'Defeat World Boss Colonel Vargas on the Salt Pan ⇒',
    noTitle: 'Etterlyst: Oberst Vargas', noTask: () => 'Beseir verdensbossen Oberst Vargas på saltsletten ⇒'
  },
  {
    targetType: 'skar', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 295, food: 4, pelts: 4, dynamite: 4, fullHeal: true,
    enTitle: 'Savanna Warrant: Warchief Skar', enTask: () => 'Defeat World Boss Warchief Skar south of Goldenreach ⇓',
    noTitle: 'Etterlyst: Krigsherre Skar', noTask: () => 'Beseir verdensbossen Krigsherre Skar sør for Goldenreach ⇓'
  },
  {
    targetType: 'valkyr', baseGoal: 1, stepGoal: 0, maxGoal: 1, baseGold: 310, food: 5, pelts: 6, dynamite: 4, fullHeal: true,
    enTitle: 'Fjord Warrant: Fenrir Matriarch', enTask: () => 'Defeat World Boss Fenrir Matriarch in Glacierfjord ⇑',
    noTitle: 'Etterlyst: Fenrir-Matriarken', noTask: () => 'Beseir verdensbossen Fenrir-Matriarken i Isfjorden ⇑'
  }
];

export function getQuestBySeq(seqNum, prestigeRank = 0) {
  const seq = Math.max(1, Math.floor(seqNum || 1));
  const pMult = 1 + Math.max(0, prestigeRank || 0) * 0.35;

  if (seq <= CURATED_QUEST_CATALOG.length) {
    const base = CURATED_QUEST_CATALOG[seq - 1];
    return {
      seq,
      id: `q_${seq}`,
      targetType: base.targetType,
      goal: base.goal,
      gold: Math.round(base.gold * pMult),
      food: base.food || 0,
      pelts: base.pelts || 0,
      dynamite: base.dynamite || 0,
      fullHeal: !!base.fullHeal,
      grantsSheriffStar: !!base.grantsSheriffStar,
      grantsGoldRevolver: !!base.grantsGoldRevolver,
      enTitle: base.enTitle,
      noTitle: base.noTitle,
      enTask: base.enTask,
      noTask: base.noTask
    };
  }

  const offset = seq - CURATED_QUEST_CATALOG.length - 1;
  const tplIdx = (offset * 7 + Math.floor(offset / PROCEDURAL_QUEST_TEMPLATES.length)) % PROCEDURAL_QUEST_TEMPLATES.length;
  const tpl = PROCEDURAL_QUEST_TEMPLATES[tplIdx];
  const cycle = Math.floor(offset / PROCEDURAL_QUEST_TEMPLATES.length);
  const goal = Math.min(tpl.maxGoal, tpl.baseGoal + cycle * tpl.stepGoal);
  const scaledGold = Math.round((tpl.baseGold + offset * 4) * pMult);

  return {
    seq,
    id: `q_${seq}`,
    targetType: tpl.targetType,
    goal,
    gold: scaledGold,
    food: tpl.food || 0,
    pelts: tpl.pelts || 0,
    dynamite: tpl.dynamite || 0,
    fullHeal: !!tpl.fullHeal,
    grantsSheriffStar: false,
    grantsGoldRevolver: false,
    enTitle: tpl.enTitle,
    noTitle: tpl.noTitle,
    enTask: tpl.enTask(goal),
    noTask: tpl.noTask(goal)
  };
}

export function formatQuestTexts(quest, lang = 'en', opts = {}) {
  const isNo = lang === 'no';
  const title = isNo ? quest.noTitle : quest.enTitle;
  const task = isNo ? quest.noTask : quest.enTask;

  const parts = [];
  parts.push(`+${quest.gold} ${isNo ? 'Gull' : 'Gold'}`);
  if (quest.food > 0) parts.push(`+${quest.food} ${isNo ? 'Mat' : 'Food'}`);
  if (quest.pelts > 0) parts.push(`+${quest.pelts} ${isNo ? 'Skinn' : 'Pelts'}`);
  if (quest.dynamite > 0) parts.push(`+${quest.dynamite} ${isNo ? 'Dynamitt' : 'Dynamite'}`);
  if (quest.grantsSheriffStar && !opts.hasSheriffStar) {
    parts.push(isNo ? 'Sheriff-stjerne' : 'Sheriff Star');
  }
  if (quest.grantsGoldRevolver && !opts.hasGoldenRevolver) {
    parts.push(isNo ? 'Gull-revolver (2x skade)' : 'Gold Revolver (2x Dmg)');
  } else if (quest.grantsGoldRevolver && opts.hasGoldenRevolver) {
    parts.push(isNo ? '+1 Dynamitt' : '+1 Dynamite');
  }
  if (quest.fullHeal) {
    parts.push(isNo ? 'Full Helse' : 'Full Health');
  }

  const rewardSummary = parts.join(', ');
  const rewardLine = isNo ? `Belønning: ${rewardSummary}` : `Reward: ${rewardSummary}`;
  const cardTitleLine = `#${quest.seq} «${title}» – ${task}`;

  return {
    title,
    task,
    rewardSummary,
    rewardLine,
    cardTitleLine
  };
}

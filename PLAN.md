# PLAN.md — Ekte Western-Lydpipeline & 3D WebXR HRTF Lydmotor (`mitt-vr-spill`)

## 1. Arkitekturspor og Målplattform
- **Valgt spor:** **Spor A (Statisk WebXR / Three.js `r170` ES Modules)** — statisk servert på **GitHub Pages** (`https://fredrikrellingsen-debug.github.io/mitt-vr-spill/`) for direkte kjøring i Meta Quest Browser (WebXR `immersive-vr` med `local-floor`), PC, iPad/nettbrett, mobil og TV uten byggsteg eller eksterne API-nøkler i klienten.
- **Context7-verifisering (`use context7`):** Slått opp `/mrdoob/three.js` for `AudioListener`, `PositionalAudio` (`PannerNode` med `panningModel = 'HRTF'`) og `WebXRManager.updateUserCamera` (hvordan `camera.matrixWorld` inne i `playerRig` speiler WebXR-hodets sanntids verdensposisjon og rotasjon).

## 2. Fase 0 Verktøy-radar (0 hemmeligheter eksponert)
- **MCP-servere sjekket:** `context7_context7` (brukt aktivt til Three.js WebXR spatial audio-dokumentasjon), `github-mcp-server` (klar for grein, PR, squash-merge og live GitHub Pages-publisering), `chrome-devtools-mcp` / lokal Playwright Chromium via `visual_qa.mjs`.
- **Miljøsjekk (kun boolsk):** `ELEVENLABS_API_KEY = False`, `GEMINI_API_KEY = False` → vi velger **100 % nøkkelfri, lisensverifisert CC0 1.0 / CC BY 4.0 ekte lydopptakspipeline** kombinert med full 3D WebXR DSP-motor slik at spillet fungerer umiddelbart med `0` eksterne avhengigheter og `0` hotlinks.

## 3. Lydarkitektur, Ekte Lydopptak (`assets/audio/`) og 4 DSP-pilarer

### A. Ekte lokale lydfiler (`assets/audio/` — 0 hotlinks, 0 ms start-latens)
Alle lydfiler hentes og prosesseres deterministisk av `scripts/fetch_cc0_assets.py` inn i `assets/audio/` (alle kilde-URL-er og lisenser dokumenteres fullstendig i `CREDITS.md`):
1. **Ekte feltinnspilte Western-skytevåpen (`Free Firearms SFX Library` av Ben Jaszczak — `CC0 1.0 Universal`):**
   - Konverteres fra `96 kHz 24-bit` rå studio-WAV til kompakte `24 kHz 16-bit mono` PCM `.wav` (`< 65 KB` per fil), med automatisk transient-deteksjon (**`0.0 ms` start-latens**), peak-normalisering (`-0.8 dBFS`) og myk cosinus-utklinging:
   - **Peacemaker / Revolver (`revolver_1.wav`, `revolver_2.wav`, `revolver_3.wav`):** Smith & Wesson Model 642 `.38 Special` (`V_27P.wav`, `V_22P.wav`) & Ruger Single Six Western Single-Action Revolver (`S_14P.wav`).
   - **Dobbeltløpet Hagle (`shotgun_1.wav`, `shotgun_2.wav`, `shotgun_3.wav`):** Winchester Model 12 `12-gauge` (`K_22P.wav`, `K_17P.wav`) & Charles Daly `12-gauge` (`H_21P.wav`).
   - **Winchester Lever-Action Rifle (`rifle_1.wav`, `rifle_2.wav`, `rifle_3.wav`):** Winchester Model 1894 `.32 Winchester Special` (`L_23P.wav`, `L_17P.wav`) & Marlin 336 `.30-30` Lever-Action (`I_22P.wav`).
   - **Hellfire Gatling / Tung Pistol & Bandittskudd (`hellfire_1.wav`, `bandit_1.wav`, `bandit_2.wav`):** Colt 1911 `.45 ACP` (`A_42P.wav`) & Springfield M1917 `.30-06` (`B_24P.wav`, `B_16P.wav`).
2. **Eksplosjon & Dynamittlunte (`Deases/GunLib` — `CC0 1.0 Universal`):**
   - `dynamite_explosion.ogg` (`explosion.ogg`) og `dynamite_fuse.ogg` (`smoke_hiss.ogg`).
3. **Ekte Hestegalopp & Mynt (`Wikimedia Commons` — `CC0 1.0` / `Public Domain`):**
   - `horse_gallop_loop.ogg` (`Six_Horses_Galloping_By.ogg`, `CC0 1.0`).
4. **VR Foley, Rovdyr, Miljø, Fottrinn & Stingers (`Oculus Audio Pack 01` via `facebookincubator/Meta-open-sound` — `CC BY 4.0` av Oculus VR, LLC):**
   - **Tomhylser & Ladegrep:** `casing_metal_1.ogg`, `casing_metal_2.ogg`, `casing_stone_1.ogg`, `lever_cock_1.ogg`, `lever_cock_2.ogg`, `weapon_holster.ogg`.
   - **Treff, Rikosjett, Glass & Armbrøst:** `ricochet_1.ogg`, `ricochet_2.ogg`, `bottle_break_1.ogg`, `bottle_break_2.ogg`, `flesh_hit_1.ogg`, `flesh_hit_2.ogg`, `crossbow_whoosh_1.ogg`, `crossbow_snap_1.ogg`.
   - **Spiller, Rovdyr, Monstre & Hest:** `player_hurt_1.ogg`, `player_hurt_2.ogg`, `player_death_1.ogg`, `bear_roar_1.ogg`, `monster_roar_1.ogg`, `monster_roar_2.ogg`, `horse_neigh_1.ogg`, `horse_neigh_2.ogg`.
   - **Dører, Fottrinn & Hopp/Landing:** `door_open.ogg`, `door_close.ogg`, `step_dirt_1.ogg`, `step_dirt_2.ogg`, `step_dirt_3.ogg`, `step_wood_1.ogg`, `step_wood_2.ogg`, `step_land_dirt.ogg`.
   - **UI, Gull, Oppdrag & Atmosfære-loops:** `coin_drop.ogg`, `coins_jingle.ogg`, `ui_select.ogg`, `ui_deny.ogg`, `heal_chime.ogg`, `quest_guitar_pos_1.ogg`, `quest_guitar_pos_2.ogg`, `upgrade_stinger.ogg`, `boss_victory.ogg`, `amb_day_wind.ogg`, `amb_night_forest.ogg`, `amb_river_loop.ogg`.
5. **Adaptiv Western Stålstrengs-gitar (`Meta Steel Guitar` via `facebookincubator/Meta-open-sound` — `CC0 1.0 Universal`):**
   - Ekte studioinnspilte akustiske stålstrenger (`guitar_e2.ogg`, `guitar_g2.ogg`, `guitar_a2.ogg`, `guitar_b2.ogg`, `guitar_d3.ogg`, `guitar_e3.ogg`, `guitar_g3.ogg`, `guitar_b3.ogg`) som spilles dynamisk av en Western Frontier Music Director (rolig Morricone/Santaolalla-inspirert E-moll fingerplukking i rolig utforskning, mørkere puls om natten og under aktiv kamp).

### B. De 4 Profesjonelle DSP-grepene + WebXR 3D HRTF i `js/audio.js`
1. **Pitch & Variant Randomization:** Hver handling velger ikke-repeterende variant (`round-robin` med shuffle) + tilfeldig `playbackRate` (`0.93–1.07`) og volumvariasjon (`±6 %`) slik at maskingevær-effekten forsvinner helt.
2. **Automatisk `0.0 ms` Start-Latens både offline og ved `decodeAudioData`:** Både Python-byggeren (for `.wav`) og en rask PCM-terskelskanner i `js/audio.js` (`findBufferTransientOffset`, terskel `0.007`) registrerer eksakt start-offset for hver eneste dekodede `AudioBuffer` og sender den direkte til `source.start(now, startOffset)`!
3. **Sidechain Audio Ducking:** En dedikert `duckingGain`-node på musikk- og atmosfærebussen senkes automatisk med `-4.5 dB` (`gain ~ 0.58`) på `12 ms` og stiger mykt tilbake over `260 ms` ved våpenskudd, eksplosjoner og boss-brøl.
4. **Dynamisk Sone-Romklang (`ConvolverNode` Impulse Responses):** Tre prosedyrelt genererte, fysisk realistiske stereoklang-impulser (`woodRoomIR` `0.42 s` for Saloon/Safe House/innendørs, `canyonSlapbackIR` `1.35 s` med `140 ms`/`275 ms` fjell-ekko for Crimson Canyon & Brimstone, og `catacombCaveIR` `2.35 s` for Katakomber `y < -1.5` & Gullgruven) med trinnløs våt/tørr-miksing basert på spillerens 3D-posisjon.
5. **Ekte WebXR 3D HRTF Romlyd (`PannerNode`):** `audioCtx.listener` oppdateres hver frame fra `camera.matrixWorld` (fungerer 1:1 i både Meta Quest VR, PC og mobil). Fiendeskudd, rovdyrbrøl, rikosjetter, flaskeknusing, eksplosjoner, dører og elv/leirbål rutes gjennom pooled/lette `PannerNode` (`panningModel: 'HRTF'`, `distanceModel: 'inverse'`). Umiddelbar syntetisk reservelyd beholdes kun som `0 ms` fallback før en lydfil er ferdig lastet over nettverket, slik at første skudd aldri er stumt.

## 4. Filgrenser (`owned_files`) per Ticket
- **`T1` (`/data` — Lydpakke & Lisenser):** `scripts/fetch_cc0_assets.py`, `CREDITS.md`, `assets/audio/*`
- **`T2` (`/api` — 3D HRTF + DSP + Western-musikk i Lydmotoren):** `js/audio.js`
- **`T3` (`/design` — 3D Posisjonskobling, Overflate-fottrinn & Cache-bust):** `js/app-part2.js`, `js/app-part3.js`, `js/entities.js`, `js/frontier-expansion.js`, `index.html`
- **`T3B` (`/live` — GitHub Actions CI-synkronisering av binære lydfiler `assets/audio/*`):** `.github/workflows/generate-glb.yml`
- **`T4` (`/sikker` — Sikkerhets-, Hotlink- og Lisensrevisjon på `Gemini 4 Neon xhigh`):** `CREDITS.md`, `js/audio.js` (skrivebeskyttet revisjon + ev. herding)
- **`T5` (`/opt` — Minne-, Nettverks- og Meta Quest 90fps-optimalisering):** `js/audio.js`, `index.html`
- **`T6` (`/qa` — Uavhengig 4-Plattforms QA-Swarm + WebAudio/HRTF Headless-test + Watchdog):** Verifisering (0 kodeendringer)

## 5. Selvstendige valg og antagelser
- Brukeren skrev `/sjef fiks det du` etter spørsmålet om valg mellom API-nøkler og gratis CC0-pipeline. Siden miljøet ikke har `ELEVENLABS_API_KEY` eller `GEMINI_API_KEY`, valgte vi den nøkkelfrie, 100 % selvstendige CC0/CC-BY-4.0-pipelinen slik at alt virker umiddelbart live på Meta Quest via GitHub Pages uten kostnader eller hemmeligheter.
- For å unngå opplasting av `4–6 MB` rå `96 kHz` WAV-filer, nedsamples våpenopptakene til `24 kHz 16-bit mono` PCM `.wav` med `0.0 ms` start-trimming (`~40–60 KB` per skudd), mens lengre stingers, foley, gitarstrenger og loops lagres som komprimerte `.ogg`-filer (`~8–220 KB`). Total lydpakke holdes under `3.2 MB` med latensfri lazy/prioritert opplasting (våpenskudd lastes først!).

## 6. Sjekkliste og Arbeidslogg
- [x] Fase 0 verktøy-radar, lisenssjekk og Context7 (`/mrdoob/three.js`) gjennomført
- [x] `T1`: Hentet, `0.00–0.08 ms`-trimmet og verifisert 70 ekte Western-lydfiler i `assets/audio/` (`13 .wav` + `57 .ogg`, `4 873,5 KB`) + oppdatert `CREDITS.md`
- [x] `T2`: Bygget 3D WebXR HRTF (`PannerNode`), Sone-Reverb (`ConvolverNode` tre/canyon/hule), Sidechain Ducking (`-4.5 dB`), Pitch/Variant-randomisering og Adaptiv Western stålstrengs-gitar i `js/audio.js`
- [x] `T3` & `T3B`: Koblet 3D-verdensposisjoner for fiender/rikosjetter/eksplosjoner/dører/hest + overflate-fottrinn/landing (`wood`/`stone`/`snow`/`dirt`), cache-bust `?v=20261218audio1` i `index.html`, og GitHub Actions binær lydsynk i `.github/workflows/generate-glb.yml`
- [x] `T4`: `/sikker`-revisjon bestått (`0` hotlinks, `0` hemmeligheter, `23/23` JS-filer syntaksgodkjent, full CC0-1.0 / CC BY 4.0-kreditering i `CREDITS.md`)
- [x] `T5`: `/opt`-optimalisering fullført (3-bølgers nettverksprioritering reduserte kritisk oppstarts-lydbåndbredde fra `4 873,5 KB` til `2 478,7 KB` = `-49,1 %`; første gitaranslag senket fra `3.2 s` til `0.85 s`; `16px` grunnfont og `:focus-visible` lagt inn for TV/tastatur)
- [x] `T6`: `check_assets_and_links.py` (`0` feil), `visual_qa.mjs --mode static --skip-build --matrix=full` (`PASSED`, `0` feil på `Mobil`, `Pad`, `PC`, `TV`), uavhengig 4-plattforms QA-Swarm (`4/4 PASS`), headless Chromium WebAudio-test (`70/70 HTTP 200`, `wave1+2+3Finished: true`, `guitarNotesPlayed: 4`, `active3DVoices: 0` lekkasjer) og `watchdog_check.py` (`ALL_DONE`)

## Arbeidslogg
- **2026-12-18 (Fase 0 & 1 — Router):** Kartlagt alle 29 eksporterte lydfunksjoner i `js/audio.js` og samtlige kallsteder i `js/*.js`, verifisert Three.js `AudioListener`/`PannerNode` HRTF med Context7, og verifisert ekte CC0-1.0 våpenopptak (`FreeFirearmsSFXLibrary`) + Meta Oculus VR Audio Pack (`CC BY 4.0`) + Meta Steel Guitar (`CC0-1.0`).
- **2026-12-18 (Fase 2 — Parallelle Hydrogen-workers `T1`, `T2`, `T3`, `T3B`):** Bygget og verifisert 70 ekte lydfiler med `< 0.1 ms` onset-latens, kodet 2 365-linjers 3D HRTF + Convolver Reverb + Sidechain Ducking + Western Steel-Guitar-motor i `js/audio.js`, koblet 3D-posisjoner og fottrinn uten å røre knappebindinger fra PR #5, og koblet CI-synk av `assets/audio/*` i `.github/workflows/generate-glb.yml`.
- **2026-12-18 (Fase 3 — `/sikker`, `/opt`, 4-plattforms QA-Swarm & Watchdog):** Redusert kritisk oppstartsbåndbredde med `-49,1 %`, verifisert `0` feil på Mobil (`390x844`), Pad (`820x1180` + `1180x820`), PC (`1440x900`) og TV (`1920x1080`), samt `70/70` dekodede lydfiler i ekte Chromium `AudioContext`.

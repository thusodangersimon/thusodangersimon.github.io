/* =====================================================================
   Caravan: Across Asia — Silk Road Survival Expedition
   Pure JS game engine: 4 historical eras as difficulty levels,
   10 iconic Asian stops, animated parallax biome canvas, SVG map,
   events, crossings, trade, and playable archery hunting mini-game.
   ===================================================================== */

(() => {
  'use strict';

  // ---------------- ERA DEFINITIONS (DIFFICULTY LEVELS) ----------------
  const ERAS = {
    silk_road: {
      id: 'silk_road',
      name: 'Silk Road',
      year: '713 CE',
      diffLabel: 'Easy',
      diffClass: 'diff-easy',
      tagline: 'Classic camel caravan across thriving oases, imperial post-stations, and bustling bazaars.',
      silver: 900,
      currency: 'taels',
      currShort: 't',
      hazardMult: 0.65,
      weatherMult: 0.72,
      priceMult: 0.9,
      scoreMult: 1.0,
      speedBonus: 1.0,
      distanceScale: 0.84, // ~3,200 mi
      banditChance: 0.08,
      silkValueMult: 1.15,
      startSeason: 0,
      vehicle: 'camel',
      cargoName: 'Trade Silk',
      animalsName: 'Pack Camels',
      arrowsName: 'Arrows',
      partsName: 'Wagon Parts',
      medName: 'Herbal Tonics',
      flavor: 'Garrison patrols watch the passes along the classic caravan road.'
    },
    crusade: {
      id: 'crusade',
      name: 'Crusade',
      year: '1189 CE',
      diffLabel: 'Normal',
      diffClass: 'diff-normal',
      tagline: 'War-torn roads, pilgrim escorts, toll castles, and shifting siege lines across the Levant.',
      silver: 680,
      currency: 'bezants',
      currShort: 'b',
      hazardMult: 1.0,
      weatherMult: 0.95,
      priceMult: 1.05,
      scoreMult: 1.45,
      speedBonus: 1.05,
      distanceScale: 1.0, // ~3,800 mi
      banditChance: 0.15,
      silkValueMult: 1.35,
      startSeason: 0,
      vehicle: 'wagon',
      cargoName: 'Spices & Relics',
      animalsName: 'Draft Horses',
      arrowsName: 'Crossbow Bolts',
      partsName: 'Axles & Wheels',
      medName: 'Apothecary Salves',
      flavor: 'Navigate between rival armies and fortress tolls toward Constantinople.'
    },
    pre_modern: {
      id: 'pre_modern',
      name: 'Pre-Modern',
      year: '1760 CE',
      diffLabel: 'Hard',
      diffClass: 'diff-hard',
      tagline: 'Gunpowder empires, early trade companies, border tariffs, and treacherous highland passes.',
      silver: 520,
      currency: 'rupees',
      currShort: 'r',
      hazardMult: 1.3,
      weatherMult: 1.18,
      priceMult: 1.18,
      scoreMult: 2.0,
      speedBonus: 1.12,
      distanceScale: 1.18, // ~4,500 mi
      banditChance: 0.2,
      silkValueMult: 1.55,
      startSeason: 1,
      vehicle: 'coach',
      cargoName: 'Tea & Porcelain',
      animalsName: 'Coach Horses',
      arrowsName: 'Musket Shot',
      partsName: 'Iron Spare Parts',
      medName: 'Laudanum & Herbs',
      flavor: 'Imperial customs officers and mountain bandits tax every mile west.'
    },
    modern: {
      id: 'modern',
      name: 'Modern',
      year: '1978 CE',
      diffLabel: 'Very Hard',
      diffClass: 'diff-veryhard',
      tagline: 'Overland truck convoys, strict border checkpoints, fuel shortages, and mechanical breakdowns.',
      silver: 420,
      currency: 'dollars',
      currShort: '$',
      hazardMult: 1.55,
      weatherMult: 1.32,
      priceMult: 1.32,
      scoreMult: 2.6,
      speedBonus: 1.24,
      distanceScale: 1.42, // ~5,400 mi
      banditChance: 0.24,
      silkValueMult: 1.7,
      startSeason: 2,
      vehicle: 'truck',
      cargoName: 'Microchips',
      animalsName: 'Truck Engines',
      arrowsName: 'Rifle Rounds',
      partsName: 'Spare Tires & Tools',
      medName: 'Med Kits',
      flavor: 'High-speed highways meet strict customs gates and harsh steppe winters.'
    },
    post_modern: {
      id: 'post_modern',
      name: 'Post-Modern',
      year: '2089 CE',
      diffLabel: 'Extreme',
      diffClass: 'diff-extreme',
      tagline: 'Fractured mega-corridors, heatwaves, drone hazards, clean-water scarcity, and EMP storms.',
      silver: 310,
      currency: 'credits',
      currShort: 'c',
      hazardMult: 1.85,
      weatherMult: 1.55,
      priceMult: 1.48,
      scoreMult: 3.5,
      speedBonus: 1.18,
      distanceScale: 1.68, // ~6,400 mi
      banditChance: 0.32,
      silkValueMult: 2.0,
      startSeason: 1,
      vehicle: 'rover',
      cargoName: 'Seed Vaults',
      animalsName: 'Solar Cells',
      arrowsName: 'Pulse Charges',
      partsName: 'Servo Modules',
      medName: 'Bio-Patch Kits',
      flavor: 'Only the most resourceful crews cross the scorching Eurasian corridors.'
    }
  };

  // ---------------- 5 STAGES PER ERA ----------------
  const ERA_STAGES = {
    silk_road: [
      { num: 1, name: 'Imperial Gate',     startMile: 0,    desc: 'Leave Chang’an past watchtowers and bustling silk wagons.' },
      { num: 2, name: 'Hexi Corridor',     startMile: 760,  desc: 'Jade Gate patrols fade as the Great Desert opens ahead.' },
      { num: 3, name: 'Taklamakan Sands',  startMile: 1520, desc: 'Endless shifting dunes test every drop of water you carry.' },
      { num: 4, name: 'Pamir Heights',     startMile: 2280, desc: 'Thin alpine winds sweep past oasis jewels toward Persia.' },
      { num: 5, name: 'Western Terminus',  startMile: 3040, desc: 'One final push across Anatolia to the walls of Constantinople!' }
    ],
    crusade: [
      { num: 1, name: "Pilgrim's Outpost", startMile: 0,    desc: 'Muster your covered wagons and set out along the royal road.' },
      { num: 2, name: 'Outremer Frontier', startMile: 760,  desc: 'Stone toll castles and garrison scouts line the dusty hills.' },
      { num: 3, name: 'Siege Valley',      startMile: 1520, desc: 'Broken bridges and rival banners force cautious travel.' },
      { num: 4, name: 'Mountain Keep',     startMile: 2280, desc: 'Highland forts guard the narrow pass toward Transoxiana.' },
      { num: 5, name: 'Golden Horn',       startMile: 3040, desc: 'Constantinople’s domes glimmer on the far western horizon!' }
    ],
    pre_modern: [
      { num: 1, name: 'Trading Factory',    startMile: 0,    desc: 'Tea chests and porcelain crates are lashed to the coaches.' },
      { num: 2, name: 'Steppe Customs',     startMile: 760,  desc: 'Tariff officers and musketeers patrol every crossroads.' },
      { num: 3, name: 'Highland Garrisons', startMile: 1520, desc: 'Powder-era forts guard the mountain trade corridor.' },
      { num: 4, name: 'Imperial Post Road', startMile: 2280, desc: 'Relay stations hum as the western plateau unfolds.' },
      { num: 5, name: 'Western Port',       startMile: 3040, desc: 'Final sprint past Anatolian ridges to the Bosphorus!' }
    ],
    modern: [
      { num: 1, name: 'Freight Depot',      startMile: 0,    desc: 'Convoy engines roar to life outside the eastern logistics yard.' },
      { num: 2, name: 'Desert Highway',     startMile: 760,  desc: 'Cracked asphalt stretches endlessly across shimmering flats.' },
      { num: 3, name: 'Border Checkpoints', startMile: 1520, desc: 'Strict customs gates and fuel queues slow the convoy.' },
      { num: 4, name: 'Alpine Pass',        startMile: 2280, desc: 'Snow-packed switchbacks test your engines and tires.' },
      { num: 5, name: 'Terminal Hub',       startMile: 3040, desc: 'The western expressway leads straight to Istanbul!' }
    ],
    post_modern: [
      { num: 1, name: 'Outskirts Sector', startMile: 0,    desc: 'Solar rovers roll past silent towers into the amber haze.' },
      { num: 2, name: 'Dust Basin',       startMile: 760,  desc: 'Scorching glassed flats demand careful water rationing.' },
      { num: 3, name: 'Drone Corridor',   startMile: 1520, desc: 'Autonomous sweeps patrol the ruined Eurasian highway.' },
      { num: 4, name: 'Frost Zone',       startMile: 2280, desc: 'Ice storms batter your hull above the fractured passes.' },
      { num: 5, name: 'Safe Citadel',     startMile: 3040, desc: 'Break through the final sector to reach the Bosphorus sanctuary!' }
    ]
  };

  function getScale() {
    return (state && state.era ? state.era.distanceScale : 1) || 1;
  }

  function getStopMile(stop) {
    return Math.round(stop.mile * getScale());
  }

  function getTotalMiles() {
    return Math.round(TOTAL_MILES * getScale());
  }

  const MAX_INVENTORY_ITEMS = 50;
  const MAX_ANIMALS = 6;
  const MAX_RIDERS = 5;
  const MAX_TONICS = 5;

  function getActiveGuide() {
    if (!state) return null;
    return livingParty().find(m => m.isGuide) || null;
  }

  function getTotalItemCount() {
    if (!state) return 0;
    const s = state.supplies;
    return (
      Math.ceil(s.food / 25) +
      Math.ceil(s.water / 25) +
      s.parts +
      s.medicine +
      Math.ceil(s.arrows / 10) +
      s.silk +
      (s.pelts || 0) +
      (s.traps || 0)
    );
  }

  function getCargoWeight() {
    if (!state) return 0;
    const s = state.supplies;
    return Math.round(
      s.food * 1.0 +
      s.water * 0.8 +
      s.parts * 14 +
      s.medicine * 3 +
      s.arrows * 0.25 +
      s.silk * 22 +
      (s.pelts || 0) * 4 +
      (s.traps || 0) * 3
    );
  }

  function getCargoCapacity() {
    if (!state) return 465;
    return Math.round(180 + state.supplies.animals * 95 + (state.repackBonus || 0));
  }

  function isOverweight() {
    return getCargoWeight() > getCargoCapacity();
  }

  function getStageNodeTarget(nodeNum) {
    const stages = ERA_STAGES[(state && state.era ? state.era.id : 'silk_road')] || ERA_STAGES.silk_road;
    const cur = getCurrentStage();
    const sStart = Math.round(cur.startMile * getScale());
    const nextIdx = stages.findIndex(s => s.num === cur.num) + 1;
    const sEnd = nextIdx < stages.length ? Math.round(stages[nextIdx].startMile * getScale()) : getTotalMiles();
    const count = (state && state.stageNodeCount) || 4;
    return Math.round(sStart + ((sEnd - sStart) * nodeNum) / (count + 1));
  }

  function renderStageNodes() {
    const el = $('#stage-nodes');
    if (!el || !state) return;
    const count = state.stageNodeCount || 4;
    const done = state.stageNodesDone || 0;
    const pathLabel = state.stagePath === 'high' ? 'High Pass' : state.stagePath === 'oasis' ? 'Oasis Trail' : state.stagePath === 'trade' ? 'Trade Road' : 'Main Path';
    const items = [];
    for (let i = 1; i <= count; i++) {
      const cls = i <= done ? 'done' : i === done + 1 ? 'current' : '';
      const txt = i <= done ? `✓ Event ${i}` : i === done + 1 ? `▸ Event ${i}` : `Event ${i}`;
      items.push(`<span class="stage-node ${cls}">${txt}</span>`);
    }
    items.unshift(`<span class="stage-node done">${pathLabel}</span>`);
    el.innerHTML = items.join('');
  }

  function getCurrentStage() {
    const stages = ERA_STAGES[state.era.id] || ERA_STAGES.silk_road;
    let cur = stages[0];
    for (const s of stages) {
      if (state.miles >= Math.round(s.startMile * getScale())) cur = s;
    }
    return cur;
  }

  // ---------------- ROUTE ACROSS ASIA (3,800 MILES) ----------------
  const ROUTE = [
    { name: "Chang'an",       mile: 0,    biome: 'loess',    region: 'Loess Highlands',     x: 698, y: 54, shop: true,  desc: 'The eastern terminus, alive with silk merchants and bell towers.' },
    { name: 'Lanzhou',        mile: 340,  biome: 'river',    region: 'Yellow River Valley', x: 632, y: 42, shop: true,  crossing: 'river', desc: 'The roaring Yellow River blocks your path west.' },
    { name: 'Dunhuang',       mile: 820,  biome: 'desert',   region: 'Hexi Corridor',       x: 560, y: 34, shop: true,  desc: 'Gateway oasis before the vast Taklamakan sands. Stock up on water!' },
    { name: 'Kashgar',        mile: 1420, biome: 'oasis',    region: 'Taklamakan Edge',     x: 472, y: 50, shop: true,  desc: 'A glittering oasis crossroads where camel trains swap news and spice.' },
    { name: 'Pamir Pass',     mile: 1780, biome: 'mountain', region: 'Roof of the World',   x: 416, y: 30, shop: false, crossing: 'mountain', desc: 'Ice-whipped passes climb above 14,000 feet between Asia’s empires.' },
    { name: 'Samarkand',      mile: 2220, biome: 'city',     region: 'Transoxiana',         x: 348, y: 46, shop: true,  desc: 'Azure domes rise above lush orchards. An ideal place to repair and trade.' },
    { name: 'Merv',           mile: 2610, biome: 'desert',   region: 'Karakum Desert',      x: 278, y: 60, shop: true,  desc: 'An ancient desert oasis standing between you and Persia.' },
    { name: 'Rayy',           mile: 3020, biome: 'steppe',   region: 'Persian Plateau',     x: 204, y: 46, shop: true,  desc: 'Mountain winds sweep the caravan route into the Persian heartland.' },
    { name: 'Tabriz',         mile: 3400, biome: 'steppe',   region: 'Anatolian Gate',      x: 132, y: 36, shop: true,  desc: 'Your final grand bazaar before the long push to the Golden Horn.' },
    { name: 'Constantinople', mile: 3800, biome: 'sea',      region: 'The Bosphorus',       x: 56,  y: 44, shop: false, desc: 'The walls of Constantinople gleam across the water. You made it!' }
  ];
  const TOTAL_MILES = ROUTE[ROUTE.length - 1].mile;

  // ---------------- SHOP CATALOG ----------------
  const SHOP_ITEMS = [
    { key: 'animals',   label: 'Pack Animals', unit: 'head', step: 1,  basePrice: 55, desc: 'Camels & yaks pull cargo and boost speed (6 max recommended).' },
    { key: 'food',      label: 'Provisions',   unit: 'kg',   step: 25, basePrice: 12, desc: 'Dried mutton, flatbread, tea bricks, and millet.' },
    { key: 'water',     label: 'Water Skins',  unit: 'L',    step: 20, basePrice: 8,  desc: 'Vital across the Taklamakan & Karakum deserts.' },
    { key: 'parts',     label: 'Wagon Parts',  unit: 'set',  step: 1,  basePrice: 28, desc: 'Spare axles, wheels, and leather harnesses.' },
    { key: 'medicine',  label: 'Herbal Tonics',unit: 'vial', step: 1,  basePrice: 32, desc: 'Cures fever, dysentery, frostbite, and mountain sickness.' },
    { key: 'arrows',    label: 'Arrows',       unit: 'arr',  step: 10, basePrice: 10, desc: 'Used in the archery mini-game to forage meat.' },
    { key: 'silk',      label: 'Trade Silk',   unit: 'bolt', step: 1,  basePrice: 65, desc: 'Buy cheap east, sell higher west for silver & bonus score!', sellable: true },
    { key: 'traps',     label: 'Rope / Traps', unit: 'trap', step: 1,  basePrice: 30, desc: 'Drop during Bandit Capture to freeze the bandit so you can catch them!', sellable: true },
    { key: 'pelts',     label: 'Animal Pelts', unit: 'pelt', step: 1,  basePrice: 38, desc: 'Earned from hunting (1 pelt per animal killed). Sell at the Store!', sellable: true, sellOnly: true }
  ];

  const RANDOM_NAMES = [
    'Lin Mei', 'Tariq', 'Sora', 'Jochi', 'Nadia', 'Batu', 'Rostam', 'Wei Jian',
    'Amina', 'Kaito', 'Zara', 'Temur', 'Farid', 'Yuki', 'Shiraz', 'Hanako',
    'Darius', 'Mina', 'Subutai', 'Leila', 'Chen Yu', 'Kamran', 'Ananya', 'Bilal'
  ];

  const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const AILMENTS = ['Desert Fever', 'Dysentery', 'Mountain Sickness', 'Frostbite', 'Scorpion Sting', 'Sprained Ankle', 'Gunshot Wound', 'Wolf Bite'];

  // ---------------- STATE ----------------
  let state = null;
  let travelTimer = null;
  let rafTravel = null;
  let rafTitle = null;
  let rafHunt = null;
  let audioCtx = null;
  let soundEnabled = true;

  // Title/travel animation globals
  let animOffset = 0;
  let particles = [];

  // ---------------- DOM REFS ----------------
  const $ = (sel) => document.querySelector(sel);
  const screenSplash = $('#screen-splash');
  const screenTitle = $('#screen-title');
  const screenTravel = $('#screen-travel');
  const eraGrid = $('#era-grid');
  const eraSummaryBar = $('#era-summary-bar');
  const eraBadge = $('#era-badge');
  const restartBtn = $('#restart-btn');
  const soundToggle = $('#sound-toggle');
  const soundIcon = $('#sound-icon');

  const dialogShop = $('#dialog-shop');
  const dialogEvent = $('#dialog-event');
  const dialogHunt = $('#dialog-hunt');
  const dialogMine = $('#dialog-mine');
  const dialogWolf = $('#dialog-wolf');
  const dialogTetris = $('#dialog-tetris');
  const dialogBandit = $('#dialog-bandit');
  const dialogBoss = $('#dialog-boss');
  const dialogMinigames = $('#dialog-minigames');
  const dialogSupplies = $('#dialog-supplies');
  const dialogPerson = $('#dialog-person');
  const dialogDebug = $('#dialog-debug');
  const dialogEnd = $('#dialog-end');

  // ---------------- AUDIO (Web Audio API Foley) ----------------
  function playTone(freq, dur = 0.12, type = 'triangle', vol = 0.06) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) { /* ignore audio errors */ }
  }

  function sfxClick() { playTone(520, 0.05, 'sine', 0.04); }
  function sfxGood() { playTone(440, 0.1, 'triangle', 0.05); setTimeout(() => playTone(660, 0.16, 'triangle', 0.05), 80); }
  function sfxBad() { playTone(210, 0.18, 'sawtooth', 0.04); setTimeout(() => playTone(165, 0.22, 'sawtooth', 0.04), 110); }
  function sfxStep() { playTone(130 + Math.random() * 25, 0.04, 'triangle', 0.02); }
  function sfxArrow() { playTone(720, 0.09, 'sawtooth', 0.04); setTimeout(() => playTone(260, 0.08, 'sine', 0.03), 50); }
  function sfxHit() { playTone(880, 0.07, 'triangle', 0.06); setTimeout(() => playTone(1040, 0.1, 'triangle', 0.05), 55); }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled) sfxClick();
  });

  // ---------------- HELPERS ----------------
  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function livingParty() {
    return state ? state.party.filter(m => m.alive && !m.left) : [];
  }

  function currentSegment() {
    for (let i = ROUTE.length - 1; i >= 0; i--) {
      if (state.miles >= getStopMile(ROUTE[i])) return { index: i, stop: ROUTE[i], next: ROUTE[i + 1] || null };
    }
    return { index: 0, stop: ROUTE[0], next: ROUTE[1] };
  }

  function getDateString() {
    const seasonIdx = (state.era.startSeason + Math.floor((state.day - 1) / 35)) % 4;
    return `${SEASONS[seasonIdx]}, Day ${state.day}`;
  }

  function getTemperatureF(biome, weather) {
    const seasonIdx = state ? (state.era.startSeason + Math.floor((state.day - 1) / 35)) % 4 : 0;
    const seasonBase = [66, 88, 60, 34][seasonIdx] || 66;
    const biomeAdj = biome === 'desert' ? 14 : biome === 'mountain' ? -24 : biome === 'oasis' ? 6 : biome === 'sea' ? 4 : 0;
    const wxAdj = weather === 'Scorching Heat' ? 16 : weather === 'Sandstorm' ? 8 : weather === 'Blizzard' ? -20 : weather === 'Bitter Cold' ? -14 : weather === 'Heavy Rain' ? -7 : 0;
    return Math.round(seasonBase + biomeAdj + wxAdj);
  }

  function getMoraleLabel() {
    if (state.morale >= 75) return 'High';
    if (state.morale >= 50) return 'Steady';
    if (state.morale >= 28) return 'Weary';
    return 'Grim';
  }

  function shopPrice(item, stopIndex = 0) {
    const distFactor = 1 + (stopIndex / (ROUTE.length - 1)) * 0.25;
    if (item.key === 'silk') {
      // Silk gets MUCH more valuable as you travel west!
      const westBonus = 1 + (stopIndex / (ROUTE.length - 1)) * (state.era.silkValueMult);
      return Math.round(item.basePrice * westBonus);
    }
    return Math.round(item.basePrice * state.era.priceMult * distFactor);
  }

  // ---------------- TITLE & ERA SELECTION ----------------
  let selectedEraId = 'silk_road';

  function renderEraCards() {
    eraGrid.innerHTML = '';
    Object.values(ERAS).forEach((era) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'era-card';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(era.id === selectedEraId));
      btn.dataset.era = era.id;
      btn.innerHTML = `
        <div class="era-card-top">
          <span class="era-year">${era.year}</span>
          <span class="diff-pill ${era.diffClass}">${era.diffLabel}</span>
        </div>
        <h4 class="era-name">${era.name}</h4>
        <p class="era-tagline">${era.tagline}</p>
        <div class="era-stats">
          <span>Funds: <strong>${era.silver}${era.currShort}</strong></span>
          <span>Trail: <strong>${Math.round(TOTAL_MILES * (era.distanceScale || 1)).toLocaleString()} mi</strong></span>
          <span>Score: <strong>${era.scoreMult}×</strong></span>
          <span>Hazards: <strong>${Math.round(era.hazardMult * 100)}%</strong></span>
        </div>
      `;
      btn.addEventListener('click', () => {
        selectedEraId = era.id;
        document.body.dataset.era = era.id;
        sfxClick();
        renderEraCards();
      });
      eraGrid.appendChild(btn);
    });
    const cur = ERAS[selectedEraId];
    eraSummaryBar.innerHTML = `<strong>${cur.name} (${cur.diffLabel})</strong> — ${cur.flavor}`;
  }

  $('#randomize-names-btn').addEventListener('click', () => {
    sfxClick();
    const pool = [...RANDOM_NAMES].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 5; i++) {
      $(`#name-${i}`).value = pool[i];
    }
  });

  $('#to-shop-btn').addEventListener('click', () => {
    sfxClick();
    initNewGame();
    openShopModal(0, true);
  });

  const DEFAULT_ROLES = ['Banker', 'Hunter', 'Nurse', 'Farmer', 'Doctor'];

  function renderPortraitSvg(member) {
    const role = (member.role || 'Farmer').toLowerCase();
    const isBuzz = member.name.toLowerCase().includes('buzz');
    const skinTones = ['#f2d2b6', '#e0b18a', '#c68d63', '#8d5d3b', '#f5dcc5'];
    const skin = skinTones[(member.portraitIdx || 0) % skinTones.length];
    const dead = !member.alive;
    const hurt = member.alive && (member.hp <= 45 || Boolean(member.ailment));

    // Eyes & mouth expression
    const eyes = dead
      ? `<path d="M16 23l4 4m0-4l-4 4M28 23l4 4m0-4l-4 4" stroke="#2b2118" stroke-width="1.8" stroke-linecap="round"/>`
      : `<circle cx="18" cy="25" r="2" fill="#2b2118"/><circle cx="30" cy="25" r="2" fill="#2b2118"/>`;
    const mouth = dead
      ? `<line x1="20" y1="33" x2="28" y2="33" stroke="#2b2118" stroke-width="1.8" stroke-linecap="round"/>`
      : hurt
        ? `<path d="M19 34 Q24 30 29 34" fill="none" stroke="#2b2118" stroke-width="1.8" stroke-linecap="round"/>`
        : `<path d="M19 31 Q24 35 29 31" fill="none" stroke="#2b2118" stroke-width="1.8" stroke-linecap="round"/>`;

    // Profession outfit + hat/headgear
    let outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#5a7d5e"/>`;
    let hat = '';
    if (isBuzz) {
      outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#f5f5f5"/><rect x="16" y="40" width="16" height="6" rx="2" fill="#3a9d4e"/>`;
      hat = `<circle cx="24" cy="24" r="18" fill="none" stroke="#7a3eb1" stroke-width="3"/><path d="M10 18 Q24 6 38 18" fill="#7a3eb1"/>`;
    } else if (role === 'farmer') {
      outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#4f6d8a"/>`;
      hat = `<ellipse cx="24" cy="14" rx="18" ry="4.5" fill="#d9a441"/><path d="M13 14 Q24 3 35 14 Z" fill="#c79130"/>`;
    } else if (role === 'banker') {
      outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#2b2d42"/><path d="M21 38 L24 47 L27 38 Z" fill="#c08524"/>`;
      hat = `<rect x="13" y="4" width="22" height="10" rx="2" fill="#222436"/><rect x="8" y="12" width="32" height="3.5" rx="1.5" fill="#181926"/>`;
    } else if (role === 'hunter') {
      outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#7c5233"/>`;
      hat = `<path d="M10 17 Q24 4 38 17 L35 20 Q24 14 13 20 Z" fill="#4a3728"/><rect x="10" y="15" width="28" height="4" rx="2" fill="#9c6b43"/>`;
    } else if (role === 'nurse') {
      outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#f7f9fc"/><path d="M24 40 v6 M21 43 h6" stroke="#c92a2a" stroke-width="2"/>`;
      hat = `<path d="M14 14 L18 5 L30 5 L34 14 Z" fill="#ffffff" stroke="#cbd5e1"/><path d="M24 7 v5 M21.5 9.5 h5" stroke="#c92a2a" stroke-width="2"/>`;
    } else if (role === 'doctor') {
      outfit = `<path d="M8 48 Q24 36 40 48 Z" fill="#ffffff"/><path d="M18 39 Q24 45 30 39" fill="none" stroke="#334155" stroke-width="2"/>`;
      hat = `<path d="M11 19 Q24 7 37 19" fill="#3a2f26"/><circle cx="24" cy="11" r="4.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>`;
    }

    return `<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
      <rect width="48" height="48" fill="${dead ? '#d6c8c8' : '#f2e6cf'}"/>
      ${outfit}
      <circle cx="24" cy="25" r="11.5" fill="${skin}" stroke="#3b2e21" stroke-width="1.2"/>
      ${eyes}
      ${mouth}
      ${hat}
    </svg>`;
  }

  function initNewGame() {
    const era = ERAS[selectedEraId];
    document.body.dataset.era = era.id;

    const names = [];
    for (let i = 0; i < 5; i++) {
      const val = ($(`#name-${i}`).value || '').trim();
      names.push(val || RANDOM_NAMES[i]);
    }

    state = {
      era,
      day: 1,
      miles: 0,
      lastStopVisited: 0,
      announcedStopIndex: 0,
      currentStageNum: 1,
      restsLeft: 2,
      atRestSpot: true,
      traveling: false,
      ended: false,
      pace: 'steady',
      rations: 'filling',
      weather: 'Clear',
      morale: 82,
      silver: era.silver,
      animalHealth: 100,
      supplies: {
        animals: 3,
        food: 150,
        water: 260,
        parts: 2,
        medicine: 2,
        arrows: 20,
        silk: 1,
        traps: 1,
        pelts: 0
      },
      party: names.map((name, idx) => ({
        name,
        role: name.toLowerCase().includes('buzz') ? 'Space Ranger' : DEFAULT_ROLES[idx % DEFAULT_ROLES.length],
        portraitIdx: idx,
        isLeader: idx === 0,
        isGuide: idx === 0,
        hp: 100,
        stamina: 100,
        sleep: 100,
        water: 100,
        food: 100,
        alive: true,
        ailment: null,
        daysSick: 0,
        causeOfDeath: null,
        left: false,
        warnedCritical: false
      })),
      log: [],
      stats: {
        eventsFaced: 0,
        crossingsPassed: 0,
        silkSold: 0,
        foodHunted: 0
      }
    };

    eraBadge.textContent = `${era.name} · ${era.diffLabel}`;
    eraBadge.hidden = false;
    restartBtn.hidden = false;
    if ($('#btn-debug')) $('#btn-debug').hidden = false;
    state.stageNodeCount = rand(3, 5);
    state.stageNodesDone = 0;
    state.stagePath = 'balanced';
    state.nextNodeMile = getStageNodeTarget(1);
    addLog(`Caravan assembled in Chang’an (${era.year}). Destination: Constantinople.`, 'milestone');
    if (state.party.some(p => p.name.toLowerCase().includes('buzz'))) {
      addLog('Buzz Lightyear radios in: "To infinity… and Constantinople!"', 'good');
    }
  }

  function startTravelScreen() {
    screenTitle.hidden = true;
    screenTitle.classList.remove('screen-active');
    screenTravel.hidden = false;
    screenTravel.classList.add('screen-active');
    renderHUD();
    renderMap();
    startTravelLoop();
  }

  restartBtn.addEventListener('click', () => {
    stopTravel();
    sfxClick();
    screenTravel.hidden = true;
    screenTravel.classList.remove('screen-active');
    screenTitle.hidden = false;
    screenTitle.classList.add('screen-active');
    eraBadge.hidden = true;
    restartBtn.hidden = true;
    renderEraCards();
  });

  // ---------------- LOGGING ----------------
  function addLog(text, type = '') {
    if (!state) return;
    state.log.unshift({ day: state.day, text, type });
    if (state.log.length > 60) state.log.pop();
    const list = $('#travel-log');
    if (!list) return;
    list.innerHTML = '';
    state.log.slice(0, 24).forEach((entry) => {
      const li = document.createElement('li');
      li.className = `log-entry ${entry.type}`;
      li.innerHTML = `<span class="log-day">Day ${entry.day}</span><span>${escapeHtml(entry.text)}</span>`;
      list.appendChild(li);
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------------- HUD & SIDEBAR RENDER ----------------
  function renderHUD() {
    if (!state) return;
    const seg = currentSegment();
    $('#hud-date').textContent = getDateString();
    $('#hud-miles').textContent = `${Math.round(state.miles).toLocaleString()} / ${getTotalMiles().toLocaleString()} mi`;
    $('#hud-next').textContent = seg.next
      ? `${seg.next.name} · ${seg.next.crossing ? 'Crossing' : 'City'} (${Math.max(0, Math.round(getStopMile(seg.next) - state.miles))} mi)`
      : 'Arrived!';

    // Upcoming City Stop banner when within 120 miles of a city/oasis stop
    const cityBanner = $('#city-banner');
    if (cityBanner) {
      const nextCity = ROUTE.find((s, idx) => idx > state.lastStopVisited && !s.crossing && getStopMile(s) > state.miles);
      if (nextCity) {
        const dist = Math.round(getStopMile(nextCity) - state.miles);
        if (dist <= 120) {
          cityBanner.textContent = `🏙 City Stop Ahead: ${nextCity.name} in ${dist} mi — ${nextCity.shop ? 'Bazaar & 2 Rests' : 'Destination!'}`;
          cityBanner.hidden = false;
        } else {
          cityBanner.hidden = true;
        }
      } else {
        cityBanner.hidden = true;
      }
    }
    const tempF = getTemperatureF(seg.stop.biome, state.weather);
    $('#hud-weather').textContent = `${state.weather} · ${tempF}°F`;
    $('#hud-silver').textContent = `${state.silver} ${state.era.currShort}`;
    $('#hud-morale').textContent = getMoraleLabel();
    $('#biome-label').textContent = seg.stop.region;
    const stage = getCurrentStage();
    const stageEl = $('#stage-label');
    if (stageEl) stageEl.textContent = `Stage ${stage.num} / 5 · ${stage.name}`;
    renderStageNodes();

    const pill = $('#travel-status-pill');
    pill.textContent = state.traveling ? 'Traveling' : 'Paused';
    pill.classList.toggle('is-traveling', state.traveling);

    $('#btn-travel-toggle').textContent = state.traveling ? '⏸ Pause Trail' : '▶ Continue Trail';
    const restBtn = $('#btn-rest');
    if (restBtn) {
      if (!state.atRestSpot) {
        restBtn.disabled = true;
        restBtn.textContent = '⛺ Rest (Stop Only)';
      } else if (state.restsLeft <= 0) {
        restBtn.disabled = true;
        restBtn.textContent = '⛺ Rest (0 left)';
      } else {
        restBtn.disabled = false;
        restBtn.textContent = `⛺ Rest (${state.restsLeft} left)`;
      }
    }
    $('#btn-medicine').disabled = state.supplies.medicine <= 0 || !livingParty().some(p => p.ailment || p.hp < 85);
    $('#btn-hunt').disabled = state.supplies.arrows <= 0;

    // Supplies (adapted to era terminology)
    const s = state.supplies;
    const e = state.era;
    const supplyData = [
      { label: `🐪 ${e.animalsName}`, val: `${s.animals} / ${MAX_ANIMALS} (${Math.round(clamp(state.animalHealth ?? 100, 0, 100))}% life)`, low: s.animals <= 1 || (state.animalHealth ?? 100) <= 30 },
      { label: '🍞 Provisions',        val: `${Math.round(s.food)} kg`, low: s.food <= 25 },
      { label: '💧 Water',             val: `${Math.round(s.water)} L`, low: s.water <= 20 },
      { label: `🛞 ${e.partsName}`,    val: `${s.parts}`, low: s.parts === 0 },
      { label: `🧪 ${e.medName}`,      val: `${s.medicine} / ${MAX_TONICS}`, low: false },
      { label: `🏹 ${e.arrowsName}`,   val: `${s.arrows}`, low: s.arrows <= 3 },
      { label: `🧵 ${e.cargoName}`,    val: `${s.silk}`, low: false },
      { label: '🪤 Rope / Traps',      val: `${s.traps || 0}`, low: false },
      { label: '🧥 Animal Pelts',      val: `${s.pelts || 0}`, low: false }
    ];
    $('#supply-list').innerHTML = supplyData.map(item =>
      `<li class="supply-row"><span>${item.label}</span><strong class="${item.low ? 'low-warn' : ''}">${item.val}</strong></li>`
    ).join('');
    const fundsEl = $('#supplies-funds');
    if (fundsEl) fundsEl.textContent = `${state.silver} ${state.era.currShort}`;
    const loadEl = $('#supplies-load');
    const supTetrisBtn = $('#supplies-tetris-btn');
    if (loadEl) {
      const w = getCargoWeight();
      const cap = getCargoCapacity();
      const cnt = getTotalItemCount();
      const fullTag = cnt >= MAX_INVENTORY_ITEMS ? ' · FULL!' : '';
      const overflowing = w > cap || cnt >= MAX_INVENTORY_ITEMS;
      if (supTetrisBtn) supTetrisBtn.hidden = !overflowing;
      if (w > cap) {
        loadEl.innerHTML = `<span class="low-warn">Items: ${cnt} / ${MAX_INVENTORY_ITEMS}${fullTag} · ⚠ OVERFLOW Load: ${w} / ${cap} kg! Play Tetris to repack & save all items.</span>`;
      } else {
        loadEl.textContent = `Items: ${cnt} / ${MAX_INVENTORY_ITEMS}${fullTag} · Cargo Load: ${w} / ${cap} kg (${cap - w} kg free)`;
      }
    }

    const guide = getActiveGuide();
    const metaEl = $('#party-meta');
    if (metaEl) {
      const ah = Math.round(clamp(state.animalHealth ?? 100, 0, 100));
      metaEl.textContent = `Riders: ${livingParty().length} / ${MAX_RIDERS} · Guide: ${guide ? guide.name : 'NONE!'} · ${state.era.animalsName}: ${state.supplies.animals} / ${MAX_ANIMALS} (${ah}% life)`;
    }

    // Party
    $('#party-list').innerHTML = state.party.map(m => {
      let badge = 'Good', bClass = 'cond-good', barColor = '#2d6a4f';
      if (!m.alive) {
        badge = m.causeOfDeath ? `✝ ${m.causeOfDeath}` : 'Fallen'; bClass = 'cond-poor'; barColor = '#9e2a2b';
      } else if (m.left) {
        badge = 'Left Party'; bClass = 'cond-fair'; barColor = '#665442';
      } else if (m.ailment) {
        badge = m.ailment; bClass = m.hp < 45 ? 'cond-poor' : 'cond-fair'; barColor = m.hp < 45 ? '#9e2a2b' : '#b06b13';
      } else if (m.hp < 45) {
        badge = 'Critical'; bClass = 'cond-poor'; barColor = '#9e2a2b';
      } else if (m.hp < 75) {
        badge = 'Tired'; bClass = 'cond-fair'; barColor = '#b06b13';
      }
      const hpVal = m.alive ? Math.round(clamp(m.hp, 0, 100)) : 0;
      const stmVal = m.alive ? Math.round(clamp(m.stamina ?? 100, 0, 100)) : 0;
      const slpVal = m.alive ? Math.round(clamp(m.sleep ?? 100, 0, 100)) : 0;
      const h2oVal = m.alive ? Math.round(clamp(m.water ?? 100, 0, 100)) : 0;
      const foodVal = m.alive ? Math.round(clamp(m.food ?? 100, 0, 100)) : 0;
      const isCritical = m.alive && !m.left && (m.hp <= 30 || (m.water ?? 100) <= 15 || (m.food ?? 100) <= 15);
      return `
        <li class="party-row ${(!m.alive || m.left) ? 'is-dead' : ''} ${isCritical ? 'is-critical' : ''}" role="button" tabindex="0" data-person-name="${escapeHtml(m.name)}" title="Click to inspect ${escapeHtml(m.name)}">
          <div class="party-row-head">
            <div class="portrait-box">${renderPortraitSvg(m)}</div>
            <div class="party-identity">
              <div class="party-row-top">
                <strong>${escapeHtml(m.name)}${m.isLeader ? ' ★' : ''}</strong>
              </div>
              <span class="role-label">${escapeHtml(m.role || 'Traveler')}${m.isGuide && m.alive && !m.left ? ' · 🧭 Guide' : ''}</span>
              <span class="cond-badge ${bClass}" style="align-self:flex-start;">${escapeHtml(badge)}</span>
            </div>
          </div>
          <div class="stat-grid">
            <div class="mini-stat">
              <div class="mini-stat-head"><span>Health</span><span>${hpVal}</span></div>
              <div class="mini-bar"><span style="width:${hpVal}%; background:${barColor}"></span></div>
            </div>
            <div class="mini-stat">
              <div class="mini-stat-head"><span>Stamina</span><span>${stmVal}</span></div>
              <div class="mini-bar"><span style="width:${stmVal}%; background:#d97706"></span></div>
            </div>
            <div class="mini-stat">
              <div class="mini-stat-head"><span>Sleep</span><span>${slpVal}</span></div>
              <div class="mini-bar"><span style="width:${slpVal}%; background:#6d28d9"></span></div>
            </div>
            <div class="mini-stat">
              <div class="mini-stat-head"><span>Water</span><span>${h2oVal}</span></div>
              <div class="mini-bar"><span style="width:${h2oVal}%; background:#0284c7"></span></div>
            </div>
            <div class="mini-stat">
              <div class="mini-stat-head"><span>Food</span><span>${foodVal}</span></div>
              <div class="mini-bar"><span style="width:${foodVal}%; background:#15803d"></span></div>
            </div>
          </div>
        </li>
      `;
    }).join('');

    // Attach click & keyboard handlers so players can select any person to inspect them
    $('#party-list').querySelectorAll('[data-person-name]').forEach((el) => {
      const openIt = () => openPersonModal(el.dataset.personName);
      el.addEventListener('click', openIt);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIt(); }
      });
    });

    // Update top danger banner when anyone is close to dying
    const banner = $('#danger-banner');
    if (banner) {
      const endangered = livingParty().filter(m => m.hp <= 30 || (m.water ?? 100) <= 15 || (m.food ?? 100) <= 15);
      if (endangered.length > 0) {
        const names = endangered.map(m => `${m.name} (${Math.round(m.hp)} Health)`).join(', ');
        banner.textContent = `⚠ WARNING: Near death — ${names}! Rest, drink water, or use a tonic now.`;
        banner.hidden = false;
      } else {
        banner.hidden = true;
      }
    }
  }

  // ---------------- ROUTE SVG MAP ----------------
  function renderMap() {
    const svg = $('#route-map');
    if (!svg || !state) return;

    const pts = ROUTE.map(s => `${s.x},${s.y}`).join(' ');
    const seg = currentSegment();
    const frac = seg.next ? (state.miles - getStopMile(seg.stop)) / (getStopMile(seg.next) - getStopMile(seg.stop)) : 0;
    const cx = seg.next ? seg.stop.x + (seg.next.x - seg.stop.x) * frac : seg.stop.x;
    const cy = seg.next ? seg.stop.y + (seg.next.y - seg.stop.y) * frac : seg.stop.y;

    let donePts = ROUTE.slice(0, seg.index + 1).map(s => `${s.x},${s.y}`);
    donePts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);

    const nodes = ROUTE.map((s, i) => {
      const visited = state.miles >= getStopMile(s);
      const showLabel = i === 0 || i === 3 || i === 5 || i === 9 || i === seg.index || i === seg.index + 1;
      const labelY = s.y > 46 ? s.y + 15 : s.y - 10;
      return `
        <circle cx="${s.x}" cy="${s.y}" r="${visited ? 5 : 4}" fill="${visited ? 'var(--accent)' : '#cbb796'}" stroke="#fff9ee" stroke-width="1.5"/>
        ${showLabel ? `<text x="${s.x}" y="${labelY}" text-anchor="middle" font-size="9" font-weight="${i === 0 || i === 9 ? '700' : '600'}" fill="#3b2e21">${escapeHtml(s.name)}</text>` : ''}
      `;
    }).join('');

    svg.innerHTML = `
      <rect x="0" y="0" width="760" height="92" fill="transparent"/>
      <text x="16" y="84" font-size="8" font-weight="700" fill="#7c664d" letter-spacing="1">WEST · EUROPE</text>
      <text x="744" y="84" text-anchor="end" font-size="8" font-weight="700" fill="#7c664d" letter-spacing="1">EAST · CHINA</text>
      <polyline points="${pts}" fill="none" stroke="#bda682" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/>
      <polyline points="${donePts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>
      ${nodes}
      <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">
        <circle r="8" fill="var(--gold)" opacity="0.28"/>
        <circle r="4.5" fill="var(--gold)" stroke="#2b2118" stroke-width="1.5"/>
      </g>
    `;
  }

  // ---------------- SHOP MODAL ----------------
  let shopStopIndex = 0;
  let shopIsInitial = false;

  function openShopModal(stopIndex, isInitial = false) {
    stopTravel();
    shopStopIndex = stopIndex;
    shopIsInitial = isInitial;
    const stop = ROUTE[stopIndex];

    $('#shop-subtitle').textContent = `${stop.name} · ${state.era.name} (${state.era.diffLabel})`;
    $('#shop-title').textContent = isInitial ? 'Outfit Your Caravan' : `${stop.name} Bazaar`;
    $('#shop-note').textContent = isInitial
      ? `You begin with ${state.silver} ${state.era.currency}. Stock up on ${state.era.animalsName.toLowerCase()}, food, water, and spare parts before departing west.`
      : `${stop.desc} Local ${state.era.cargoName} sells for ${shopPrice(SHOP_ITEMS.find(i => i.key === 'silk'), stopIndex)} ${state.era.currency} per unit here.`;
    $('#shop-back-btn').hidden = !isInitial;
    $('#shop-depart-btn').textContent = isInitial ? 'Depart on Trail →' : 'Continue Journey →';

    renderShopItems();
    if (!dialogShop.open) dialogShop.showModal();
  }

  function renderShopItems() {
    $('#shop-silver').textContent = state.silver;
    const grid = $('#shop-items');
    grid.innerHTML = '';

    SHOP_ITEMS.forEach(item => {
      const price = shopPrice(item, shopStopIndex);
      const qty = state.supplies[item.key];
      const displayName =
        item.key === 'animals' ? state.era.animalsName :
        item.key === 'parts' ? state.era.partsName :
        item.key === 'medicine' ? state.era.medName :
        item.key === 'arrows' ? state.era.arrowsName :
        item.key === 'silk' ? state.era.cargoName :
        item.label;
      const isAnimalCap = item.key === 'animals' && qty >= MAX_ANIMALS;
      const isTonicCap = item.key === 'medicine' && qty >= MAX_TONICS;
      const isInvFull = item.key !== 'animals' && getTotalItemCount() >= MAX_INVENTORY_ITEMS;
      const cantBuy = state.silver < price || isAnimalCap || isTonicCap || isInvFull;
      const buyLabel = isAnimalCap ? `Max (${MAX_ANIMALS})` : isTonicCap ? `Max (${MAX_TONICS})` : isInvFull ? `Full (${MAX_INVENTORY_ITEMS})` : `Buy ${item.step}`;
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <div class="shop-item-head">
          <span>${displayName}</span>
          <span>${price}${state.era.currShort} / ${item.step} ${item.unit}</span>
        </div>
        <p class="shop-item-desc">${item.desc}</p>
        <div class="shop-item-controls">
          <span class="shop-qty">Owned: ${Math.round(qty || 0)}${item.key === 'animals' ? ` / ${MAX_ANIMALS}` : item.key === 'medicine' ? ` / ${MAX_TONICS}` : ''} ${item.unit}</span>
          <div class="shop-btns">
            ${item.sellable ? `<button type="button" class="btn btn-ghost btn-sm" data-action="sell" data-key="${item.key}" ${(qty || 0) < item.step ? 'disabled' : ''}>Sell ${item.step}</button>` : ''}
            ${item.sellOnly ? '' : `<button type="button" class="btn btn-primary btn-sm" data-action="buy" data-key="${item.key}" ${cantBuy ? 'disabled' : ''}>${buyLabel}</button>`}
          </div>
        </div>
      `;
      grid.appendChild(div);
    });

    grid.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        const item = SHOP_ITEMS.find(i => i.key === key);
        const price = shopPrice(item, shopStopIndex);
        if (btn.dataset.action === 'buy' && state.silver >= price) {
          if (key === 'animals' && state.supplies.animals >= MAX_ANIMALS) return;
          if (key === 'medicine' && state.supplies.medicine >= MAX_TONICS) return;
          if (key !== 'animals' && getTotalItemCount() >= MAX_INVENTORY_ITEMS) return;
          state.silver -= price;
          state.supplies[key] = (state.supplies[key] || 0) + item.step;
          sfxClick();
        } else if (btn.dataset.action === 'sell' && state.supplies[key] >= item.step) {
          state.silver += price;
          state.supplies[key] -= item.step;
          if (key === 'silk') state.stats.silkSold += item.step;
          sfxGood();
        }
        renderShopItems();
        renderHUD();
      });
    });
  }

  $('#shop-back-btn').addEventListener('click', () => {
    sfxClick();
    dialogShop.close();
  });

  $('#shop-depart-btn').addEventListener('click', () => {
    sfxGood();
    dialogShop.close();
    if (shopIsInitial) {
      startTravelScreen();
      addLog(`Departed Chang'an with ${state.supplies.animals} pack animals and ${Math.round(state.supplies.food)} kg provisions.`, 'milestone');
    } else {
      renderHUD();
    }
  });

  // ---------------- EVENT MODAL HELPER ----------------
  function showEventDialog({ kicker = 'Trail Event', title, art = '🐪', body, choices }) {
    stopTravel();
    $('#event-kicker').textContent = kicker;
    $('#event-title').textContent = title;
    $('#event-art').textContent = art;
    $('#event-body').textContent = body;
    const container = $('#event-choices');
    container.innerHTML = '';

    choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === 0 ? 'btn btn-primary' : 'btn btn-secondary';
      btn.textContent = ch.label;
      if (idx === 0) btn.setAttribute('autofocus', '');
      btn.addEventListener('click', () => {
        sfxClick();
        const prevLogTop = state && state.log.length ? state.log[0] : null;
        dialogEvent.close();
        if (ch.action) ch.action();
        renderHUD();
        renderMap();
        const endedNow = checkEndConditions();
        // Automatically show an outcome popup telling the player what happened!
        if (!endedNow && ch.action && state && state.log.length && state.log[0] !== prevLogTop) {
          const anyOtherOpen = dialogShop.open || dialogHunt.open || dialogMine.open || dialogWolf.open || dialogTetris.open || dialogBandit.open || dialogBoss.open || dialogEvent.open || dialogEnd.open;
          if (!anyOtherOpen) {
            const latest = state.log[0];
            showOutcomeDialog(latest.text, latest.type);
          }
        }
      });
      container.appendChild(btn);
    });

    if (!dialogEvent.open) dialogEvent.showModal();
  }

  function showOutcomeDialog(text, type = '') {
    $('#event-kicker').textContent = type === 'bad' ? 'Bad Outcome' : type === 'good' ? 'Good Outcome' : 'What Happened';
    $('#event-title').textContent = type === 'bad' ? 'Trouble on the Trail!' : type === 'good' ? 'Things Went Well!' : 'Event Outcome';
    $('#event-art').textContent = type === 'bad' ? '⚠️' : type === 'good' ? '✅' : '📜';
    $('#event-body').textContent = text;
    const container = $('#event-choices');
    container.innerHTML = '';
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn btn-primary';
    okBtn.textContent = 'Continue →';
    okBtn.setAttribute('autofocus', '');
    okBtn.addEventListener('click', () => {
      sfxClick();
      dialogEvent.close();
      renderHUD();
      renderMap();
    });
    container.appendChild(okBtn);
    if (!dialogEvent.open) dialogEvent.showModal();
  }

  // ---------------- TRAVEL SIMULATION ----------------
  function startTravel() {
    if (!state || state.ended || state.traveling) return;
    if (dialogEvent.open || dialogShop.open || dialogHunt.open || dialogMine.open || dialogWolf.open || dialogTetris.open || dialogBandit.open || dialogBoss.open || dialogMinigames.open || dialogSupplies.open || dialogPerson.open || dialogEnd.open) return;
    state.traveling = true;
    renderHUD();
    travelTimer = setInterval(advanceDay, 920);
  }

  function stopTravel() {
    if (!state) return;
    state.traveling = false;
    if (travelTimer) {
      clearInterval(travelTimer);
      travelTimer = null;
    }
    if (!screenTravel.hidden) renderHUD();
  }

  function openPersonModal(name) {
    if (!state) return;
    const m = state.party.find(p => p.name === name);
    if (!m) return;
    stopTravel();
    sfxClick();

    $('#person-portrait').innerHTML = renderPortraitSvg(m);
    $('#person-role').textContent = m.role || 'Traveler';
    $('#person-title').textContent = `${m.name}${m.isLeader ? ' ★' : ''}`;

    const badge = $('#person-status-badge');
    const illEl = $('#person-illness');
    if (!m.alive) {
      badge.textContent = 'Deceased';
      badge.className = 'cond-badge cond-poor';
      illEl.textContent = `Cause of death: ${m.causeOfDeath || 'Unknown hazards on the trail'}.`;
    } else if (m.left) {
      badge.textContent = 'Left Party';
      badge.className = 'cond-badge cond-fair';
      illEl.textContent = `${m.name} left the caravan during the journey${m.leaveReason ? ` (${m.leaveReason})` : ''}.`;
    } else if (m.ailment) {
      badge.textContent = m.ailment;
      badge.className = m.hp <= 45 ? 'cond-badge cond-poor' : 'cond-badge cond-fair';
      illEl.textContent = `Current illness: ${m.ailment} (Day ${m.daysSick + 1}). Use ${state.era.medName} to cure it before Health drops further!`;
    } else {
      badge.textContent = m.hp <= 45 ? 'Weak' : m.hp <= 75 ? 'Tired' : 'Healthy';
      badge.className = m.hp <= 45 ? 'cond-badge cond-poor' : m.hp <= 75 ? 'cond-badge cond-fair' : 'cond-badge cond-good';
      illEl.textContent = m.lastReason
        ? `No disease, currently affected by: ${m.lastReason}.`
        : 'No current illnesses or injuries.';
    }

    const stats = [
      { label: 'Health',  val: m.alive ? Math.round(clamp(m.hp, 0, 100)) : 0, color: m.hp < 45 ? '#9e2a2b' : m.hp < 75 ? '#b06b13' : '#2d6a4f' },
      { label: 'Stamina', val: m.alive ? Math.round(clamp(m.stamina ?? 100, 0, 100)) : 0, color: '#d97706' },
      { label: 'Sleep',   val: m.alive ? Math.round(clamp(m.sleep ?? 100, 0, 100)) : 0, color: '#6d28d9' },
      { label: 'Water',   val: m.alive ? Math.round(clamp(m.water ?? 100, 0, 100)) : 0, color: '#0284c7' },
      { label: 'Food',    val: m.alive ? Math.round(clamp(m.food ?? 100, 0, 100)) : 0, color: '#15803d' }
    ];
    $('#person-stats').innerHTML = stats.map(st => `
      <div class="mini-stat">
        <div class="mini-stat-head"><span>${st.label}</span><span>${st.val} / 100</span></div>
        <div class="mini-bar"><span style="width:${st.val}%; background:${st.color}"></span></div>
      </div>
    `).join('');

    const guideBtn = $('#person-guide-btn');
    if (guideBtn) {
      guideBtn.disabled = !m.alive || m.left || Boolean(m.isGuide);
      guideBtn.textContent = m.isGuide && m.alive && !m.left ? '🧭 Current Guide' : '🧭 Set as Guide';
      guideBtn.onclick = () => {
        if (!m.alive || m.left) return;
        state.party.forEach(p => { p.isGuide = false; });
        m.isGuide = true;
        sfxGood();
        addLog(`🧭 ${m.name} is now guiding the ${state.era.animalsName.toLowerCase()}!`, 'good');
        renderHUD();
        openPersonModal(m.name);
      };
    }

    const healBtn = $('#person-heal-btn');
    healBtn.disabled = !m.alive || state.supplies.medicine <= 0 || (!m.ailment && m.hp >= 100);
    healBtn.textContent = `🧪 Give ${state.era.medName} (${state.supplies.medicine} left)`;
    healBtn.onclick = () => {
      if (!m.alive || state.supplies.medicine <= 0) return;
      state.supplies.medicine -= 1;
      m.hp = clamp(m.hp + 28, 0, 100);
      if (m.ailment) {
        addLog(`Used ${state.era.medName} on ${m.name}. Cured ${m.ailment}!`, 'good');
        m.ailment = null;
        m.daysSick = 0;
      } else {
        addLog(`Gave ${m.name} ${state.era.medName} (+28 Health).`, 'good');
      }
      if (m.hp > 40) m.warnedCritical = false;
      sfxGood();
      renderHUD();
      openPersonModal(m.name);
    };

    if (!dialogPerson.open) dialogPerson.showModal();
  }

  $('#person-close-btn').addEventListener('click', () => {
    sfxClick();
    dialogPerson.close();
  });

  function warnIllness(member, illness, hpLoss) {
    if (!state || state.ended || !member.alive) return;
    sfxBad();
    addLog(`⚠ ILLNESS: ${member.name} came down with ${illness} (-${hpLoss} Health)!`, 'bad');
    const choices = [];
    if (state.supplies.medicine > 0) {
      choices.push({
        label: `Give ${state.era.medName} to ${member.name} now (Cure ${illness})`,
        action: () => {
          state.supplies.medicine -= 1;
          member.hp = clamp(member.hp + 25, 0, 100);
          member.ailment = null;
          member.daysSick = 0;
          member.warnedCritical = false;
          sfxGood();
          addLog(`Cured ${member.name}'s ${illness} right away!`, 'good');
        }
      });
    }
    choices.push({ label: 'Continue without treating for now' });
    showEventDialog({
      kicker: '⚠ Sickness Alert',
      title: `${member.name} Got ${illness}!`,
      art: '🤒',
      body: `${member.name} is suffering from ${illness} (-${hpLoss} Health). Click them in the Caravan Party list anytime to inspect their health, or treat them now.`,
      choices
    });
  }

  // ---------------- MINING MINI-GAME (Playable Canvas) ----------------
  let mineState = null;
  let rafMine = null;

  const ORE_NAMES = {
    silk_road: 'Jade & Silver',
    crusade: 'Copper & Silver Ore',
    pre_modern: 'Iron & Coal',
    modern: 'Tungsten & Scrap',
    post_modern: 'Lithium & Rare Earths'
  };

  $('#btn-mine').addEventListener('click', () => {
    if (!state || state.ended) return;
    stopTravel();
    sfxClick();
    openMineGame();
  });

  function openMineGame() {
    const cols = 6, rows = 3;
    const padX = 48, padY = 46, gap = 14;
    const cellW = (920 - padX * 2 - gap * (cols - 1)) / cols;
    const cellH = (440 - padY * 2 - gap * (rows - 1)) / rows;
    const tiles = [];

    // Build randomized subterranean grid of ore, gems, spare parts, rockfalls, and empty stone
    const pool = [
      'gem', 'gem',
      'part', 'part',
      'ore', 'ore', 'ore', 'ore', 'ore', 'ore',
      'rockfall', 'rockfall',
      'empty', 'empty', 'empty', 'empty', 'empty', 'empty'
    ].sort(() => Math.random() - 0.5);

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const type = pool[idx++];
        tiles.push({
          x: padX + c * (cellW + gap),
          y: padY + r * (cellH + gap),
          w: cellW,
          h: cellH,
          type,
          hp: type === 'gem' ? 2 : 1,
          dug: false,
          hint: type === 'gem' || type === 'ore' ? Math.random() < 0.65 : false,
          shade: rand(0, 2)
        });
      }
    }

    const activeEra = (state && state.era) ? state.era : ERAS[selectedEraId];
    const ore = ORE_NAMES[activeEra.id] || 'Silver Ore';
    mineState = {
      swingsLeft: 12,
      timeLeft: 25,
      haul: 0,
      parts: 0,
      ore,
      currShort: activeEra.currShort,
      tiles,
      particles: [],
      popups: [],
      lastTime: performance.now(),
      active: true
    };

    $('#mine-title').textContent = `Mining: ${ore}`;
    $('#mine-swings').textContent = mineState.swingsLeft;
    $('#mine-time').textContent = `${mineState.timeLeft}s`;
    $('#mine-haul').textContent = `0 ${activeEra.currShort}`;
    $('#mine-parts').textContent = '0';

    if (!dialogMine.open) dialogMine.showModal();
    if (rafMine) cancelAnimationFrame(rafMine);
    rafMine = requestAnimationFrame(mineLoop);
  }

  function endMineGame() {
    if (!mineState || !mineState.active) return;
    mineState.active = false;
    if (rafMine) cancelAnimationFrame(rafMine);
    if (state) {
      state.day += 1;
      consumeDailyResources(0.75);
      livingParty().forEach(m => {
        m.stamina = clamp((m.stamina ?? 100) - 6, 0, 100);
      });
      state.silver += mineState.haul;
      state.supplies.parts += mineState.parts;

      if (mineState.haul > 0 || mineState.parts > 0) {
        sfxGood();
        addLog(`⛏ Finished mining ${mineState.ore}: +${mineState.haul} ${state.era.currency}${mineState.parts ? ` and +${mineState.parts} ${state.era.partsName}` : ''}!`, 'good');
      } else {
        addLog('⛏ Returned from the quarry empty-handed.', 'warn');
      }
      if (dialogMine.open) dialogMine.close();
      renderHUD();
      checkEndConditions();
    } else {
      if (dialogMine.open) dialogMine.close();
    }
  }

  $('#mine-done-btn').addEventListener('click', endMineGame);
  dialogMine.addEventListener('close', () => {
    if (mineState && mineState.active) endMineGame();
  });

  $('#mine-canvas').addEventListener('pointerdown', (e) => {
    if (!mineState || !mineState.active || mineState.swingsLeft <= 0) return;
    const canvas = $('#mine-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    const tile = mineState.tiles.find(t => !t.dug && x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h);
    if (!tile) return;

    mineState.swingsLeft -= 1;
    tile.hp -= 1;

    // Pickaxe rock chips
    for (let i = 0; i < 10; i++) {
      mineState.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 190,
        vy: -Math.random() * 140 - 30,
        size: rand(4, 8),
        color: tile.type === 'gem' ? '#f5c542' : tile.type === 'ore' ? '#a5b4fc' : '#8b7355',
        life: 0.55
      });
    }

    if (tile.hp > 0) {
      playTone(300, 0.08, 'square', 0.05);
      mineState.popups.push({ x: tile.x + tile.w / 2, y: tile.y + tile.h / 2, text: 'CRACK!', color: '#f5d07a', life: 0.5 });
    } else {
      tile.dug = true;
      const cx = tile.x + tile.w / 2;
      const cy = tile.y + tile.h / 2;
      if (tile.type === 'gem') {
        const val = rand(75, 105);
        mineState.haul += val;
        sfxHit();
        mineState.popups.push({ x: cx, y: cy, text: `💎 +${val}${mineState.currShort}`, color: '#fde047', life: 1.0 });
      } else if (tile.type === 'ore') {
        const val = rand(28, 52);
        mineState.haul += val;
        sfxGood();
        mineState.popups.push({ x: cx, y: cy, text: `+${val}${mineState.currShort}`, color: '#86efac', life: 0.9 });
      } else if (tile.type === 'part') {
        mineState.parts += 1;
        sfxGood();
        mineState.popups.push({ x: cx, y: cy, text: `+1 Part!`, color: '#93c5fd', life: 1.0 });
      } else if (tile.type === 'rockfall') {
        mineState.swingsLeft = Math.max(0, mineState.swingsLeft - 1);
        sfxBad();
        mineState.popups.push({ x: cx, y: cy, text: '🪨 Rockfall (-1 swing)', color: '#fca5a5', life: 1.0 });
      } else {
        playTone(150, 0.07, 'triangle', 0.04);
        mineState.popups.push({ x: cx, y: cy, text: 'empty', color: '#cbb796', life: 0.6 });
      }
    }

    $('#mine-swings').textContent = mineState.swingsLeft;
    $('#mine-haul').textContent = `${mineState.haul} ${mineState.currShort}`;
    $('#mine-parts').textContent = mineState.parts;

    if (mineState.swingsLeft <= 0) {
      setTimeout(endMineGame, 520);
    }
  });

  function mineLoop(now) {
    if (!mineState || !mineState.active) return;
    const dt = Math.min(0.05, (now - mineState.lastTime) / 1000);
    mineState.lastTime = now;

    mineState.timeLeft = Math.max(0, mineState.timeLeft - dt);
    $('#mine-time').textContent = `${Math.ceil(mineState.timeLeft)}s`;

    const canvas = $('#mine-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // Cavern backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#241a13');
    bg.addColorStop(1, '#3b2b20');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle lantern glow
    const glow = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 460);
    glow.addColorStop(0, 'rgba(245, 197, 92, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Draw rock tiles
    const shades = ['#6b5845', '#5d4c3b', '#77634e'];
    mineState.tiles.forEach(t => {
      if (t.dug) {
        ctx.fillStyle = 'rgba(20, 14, 10, 0.45)';
        ctx.beginPath();
        ctx.roundRect(t.x, t.y, t.w, t.h, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(203, 183, 150, 0.18)';
        ctx.stroke();
        ctx.font = '28px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const icon = t.type === 'gem' ? '💎' : t.type === 'ore' ? '🪨' : t.type === 'part' ? '⚙️' : t.type === 'rockfall' ? '⚠️' : '·';
        ctx.fillText(icon, t.x + t.w / 2, t.y + t.h / 2);
      } else {
        ctx.fillStyle = shades[t.shade];
        ctx.beginPath();
        ctx.roundRect(t.x, t.y, t.w, t.h, 10);
        ctx.fill();
        ctx.strokeStyle = t.hp < 2 && t.type === 'gem' ? '#facc15' : '#3a2c20';
        ctx.lineWidth = t.hp < 2 && t.type === 'gem' ? 3 : 2;
        ctx.stroke();
        ctx.lineWidth = 1;

        // Glint hint for rich veins
        if (t.hint) {
          const pulse = 0.4 + Math.sin(now * 0.006 + t.x) * 0.35;
          ctx.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(t.x + t.w * 0.68, t.y + t.h * 0.36, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle bevel highlight
        ctx.fillStyle = 'rgba(255, 245, 220, 0.12)';
        ctx.fillRect(t.x + 8, t.y + 6, t.w - 16, 8);
      }
    });

    // Rock chip particles
    mineState.particles = mineState.particles.filter(p => {
      p.life -= dt;
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
      return p.life > 0;
    });

    // Popups
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    mineState.popups = mineState.popups.filter(p => {
      p.life -= dt;
      p.y -= 32 * dt;
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
      return p.life > 0;
    });

    if (mineState.timeLeft <= 0) {
      endMineGame();
      return;
    }
    rafMine = requestAnimationFrame(mineLoop);
  }

  // ---------------- WOLF PACK RUN MINI-GAME ----------------
  let wolfState = null;
  let rafWolf = null;
  const WOLF_RACE_LEN = 2600;
  const WOLF_GROUND_Y = 342;

  $('#btn-wolf').addEventListener('click', () => {
    if (!state || state.ended) return;
    stopTravel();
    sfxClick();
    openWolfGame();
  });

  function openWolfGame() {
    wolfState = {
      active: true,
      dist: 0,
      speed: 255,
      jumpY: 0,
      vy: 0,
      stumble: 0,
      meat: 0,
      rivals: [
        { name: 'Greyfang', dist: 20, speed: 222, yOff: -34, color: '#94a3b8' },
        { name: 'Dusk',     dist: 10, speed: 238, yOff: -14, color: '#cbd5e1' },
        { name: 'Shadow',   dist: 0,  speed: 212, yOff: 18,  color: '#64748b' }
      ],
      obstacles: [],
      pickups: [],
      popups: [],
      spawnTimer: 0.9,
      lastTime: performance.now()
    };

    $('#wolf-place').textContent = '1st';
    $('#wolf-dist').textContent = '0%';
    $('#wolf-meat').textContent = '0 kg';

    if (!dialogWolf.open) dialogWolf.showModal();
    if (rafWolf) cancelAnimationFrame(rafWolf);
    rafWolf = requestAnimationFrame(wolfLoop);
  }

  function wolfJump() {
    if (!wolfState || !wolfState.active) return;
    if (wolfState.jumpY <= 2) {
      wolfState.vy = -520;
      playTone(380, 0.08, 'triangle', 0.05);
    }
  }

  $('#wolf-canvas').addEventListener('pointerdown', wolfJump);
  document.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.code === 'ArrowUp') && dialogWolf.open && wolfState && wolfState.active) {
      e.preventDefault();
      wolfJump();
    }
  });

  function endWolfGame() {
    if (!wolfState || !wolfState.active) return;
    wolfState.active = false;
    if (rafWolf) cancelAnimationFrame(rafWolf);

    const place = 1 + wolfState.rivals.filter(r => r.dist > wolfState.dist).length;
    const placeText = place === 1 ? '1st' : place === 2 ? '2nd' : place === 3 ? '3rd' : '4th';
    const rewardFood = wolfState.meat + (place === 1 ? 45 : place === 2 ? 25 : 10);
    const rewardFunds = place === 1 ? 65 : place === 2 ? 35 : 15;

    if (state) {
      state.day += 1;
      consumeDailyResources(0.6);
      state.supplies.food += rewardFood;
      state.silver += rewardFunds;
      state.morale = clamp(state.morale + (place === 1 ? 9 : 4), 0, 100);
      sfxGood();
      addLog(`🐺 Wolf Pack Run finished ${placeText}! Earned +${rewardFood} kg food and +${rewardFunds} ${state.era.currency}.`, 'good');
      if (dialogWolf.open) dialogWolf.close();
      renderHUD();
      showEventDialog({
        kicker: 'Wolf Pack Run Complete',
        title: `You Placed ${placeText}!`,
        art: '🐺',
        body: `You outran the steppe pack and earned +${rewardFood} kg provisions, +${rewardFunds} ${state.era.currency}, and a morale boost!`,
        choices: [{ label: 'Back to the Caravan' }]
      });
    } else {
      sfxGood();
      if (dialogWolf.open) dialogWolf.close();
    }
  }

  $('#wolf-done-btn').addEventListener('click', endWolfGame);
  dialogWolf.addEventListener('close', () => {
    if (wolfState && wolfState.active) endWolfGame();
  });

  function wolfLoop(now) {
    if (!wolfState || !wolfState.active) return;
    const dt = Math.min(0.05, (now - wolfState.lastTime) / 1000);
    wolfState.lastTime = now;

    // Speed & stumble recovery
    if (wolfState.stumble > 0) wolfState.stumble = Math.max(0, wolfState.stumble - dt);
    const curSpeed = wolfState.stumble > 0 ? wolfState.speed * 0.45 : wolfState.speed;
    wolfState.dist += curSpeed * dt;

    // Jump physics
    wolfState.vy += 1280 * dt;
    wolfState.jumpY -= wolfState.vy * dt;
    if (wolfState.jumpY <= 0) {
      wolfState.jumpY = 0;
      wolfState.vy = 0;
    }

    // Rival wolves advance
    wolfState.rivals.forEach(r => {
      const surge = Math.sin(now * 0.002 + r.yOff) * 28;
      r.dist += (r.speed + surge) * dt;
    });

    // Spawn obstacles & meat pickups
    wolfState.spawnTimer -= dt;
    if (wolfState.spawnTimer <= 0) {
      wolfState.obstacles.push({
        x: 960,
        kind: Math.random() < 0.55 ? '🪨' : '🪵',
        hit: false
      });
      if (Math.random() < 0.6) {
        wolfState.pickups.push({
          x: 960 + rand(80, 170),
          y: WOLF_GROUND_Y - rand(45, 115),
          got: false
        });
      }
      wolfState.spawnTimer = rand(11, 18) / 10;
    }

    const canvas = $('#wolf-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // Moonlit steppe sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#18223d');
    sky.addColorStop(0.65, '#3b4e73');
    sky.addColorStop(1, '#58697d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Moon
    ctx.fillStyle = 'rgba(255, 248, 214, 0.2)';
    ctx.beginPath(); ctx.arc(770, 92, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef6d2';
    ctx.beginPath(); ctx.arc(770, 92, 28, 0, Math.PI * 2); ctx.fill();

    // Ground & speed lines
    ctx.fillStyle = '#2d3b2e';
    ctx.fillRect(0, WOLF_GROUND_Y, W, H - WOLF_GROUND_Y);
    ctx.fillStyle = '#4c5f44';
    ctx.fillRect(0, WOLF_GROUND_Y, W, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let i = 0; i < 14; i++) {
      const lx = ((i * 80 - (wolfState.dist * 0.9) % 80) + W) % (W + 80) - 40;
      ctx.fillRect(lx, WOLF_GROUND_Y + 34, 34, 3);
    }

    // Finish line banner approaching
    const finishScreenX = 200 + (WOLF_RACE_LEN - wolfState.dist) * 0.85;
    if (finishScreenX < W + 40) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(finishScreenX, WOLF_GROUND_Y - 110, 8, 118);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('FINISH', finishScreenX - 18, WOLF_GROUND_Y - 120);
    }

    const playerX = 200;
    const playerY = WOLF_GROUND_Y - 22 - wolfState.jumpY;

    // Obstacles
    ctx.font = '38px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    wolfState.obstacles = wolfState.obstacles.filter(o => {
      o.x -= curSpeed * dt;
      ctx.fillText(o.kind, o.x, WOLF_GROUND_Y - 14);
      if (!o.hit && Math.abs(o.x - playerX) < 30 && wolfState.jumpY < 34) {
        o.hit = true;
        wolfState.stumble = 0.7;
        sfxBad();
        wolfState.popups.push({ x: playerX, y: playerY - 30, text: 'STUMBLE!', color: '#fca5a5', life: 0.7 });
      }
      return o.x > -60;
    });

    // Meat pickups
    wolfState.pickups = wolfState.pickups.filter(p => {
      p.x -= curSpeed * dt;
      if (!p.got) {
        ctx.font = '28px serif';
        ctx.fillText('🥩', p.x, p.y);
        if (Math.hypot(p.x - playerX, p.y - playerY) < 42) {
          p.got = true;
          wolfState.meat += 12;
          wolfState.speed = Math.min(310, wolfState.speed + 8);
          sfxHit();
          wolfState.popups.push({ x: p.x, y: p.y - 18, text: '+12 kg!', color: '#86efac', life: 0.8 });
        }
      }
      return !p.got && p.x > -50;
    });

    // Draw rival wolves
    ctx.font = '42px serif';
    wolfState.rivals.forEach(r => {
      const rx = playerX + (r.dist - wolfState.dist) * 0.55;
      if (rx > -60 && rx < W + 60) {
        ctx.save();
        ctx.translate(rx, WOLF_GROUND_Y - 22 + r.yOff * 0.4 + Math.sin(now * 0.015 + r.yOff) * 3);
        ctx.scale(-1, 1);
        ctx.globalAlpha = 0.85;
        ctx.fillText('🐺', 0, 0);
        ctx.restore();
      }
    });

    // Draw player Alpha Wolf
    ctx.save();
    ctx.translate(playerX, playerY);
    ctx.scale(-1, 1);
    ctx.font = '50px serif';
    ctx.fillText('🐺', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('YOU', playerX, playerY - 34);

    // Popups
    ctx.font = 'bold 16px sans-serif';
    wolfState.popups = wolfState.popups.filter(p => {
      p.life -= dt;
      p.y -= 30 * dt;
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
      return p.life > 0;
    });

    // HUD updates
    const place = 1 + wolfState.rivals.filter(r => r.dist > wolfState.dist).length;
    $('#wolf-place').textContent = place === 1 ? '1st' : place === 2 ? '2nd' : place === 3 ? '3rd' : '4th';
    $('#wolf-dist').textContent = `${Math.min(100, Math.round((wolfState.dist / WOLF_RACE_LEN) * 100))}%`;
    $('#wolf-meat').textContent = `${wolfState.meat} kg`;

    if (wolfState.dist >= WOLF_RACE_LEN) {
      endWolfGame();
      return;
    }
    rafWolf = requestAnimationFrame(wolfLoop);
  }

  $('#btn-travel-toggle').addEventListener('click', () => {
    sfxClick();
    if (state.traveling) stopTravel();
    else startTravel();
  });

  if ($('#btn-store')) {
    $('#btn-store').addEventListener('click', () => {
      if (!state || state.ended) return;
      stopTravel();
      sfxClick();
      openShopModal(state.lastStopVisited || 0, false);
    });
  }

  if ($('#btn-minigames')) {
    $('#btn-minigames').addEventListener('click', () => {
      if (!state) return;
      stopTravel();
      sfxClick();
      const cyborgBtn = $('#btn-cyborg');
      if (cyborgBtn) cyborgBtn.hidden = state.era.id !== 'post_modern';
      if (!dialogMinigames.open) dialogMinigames.showModal();
    });
  }

  $('#minigames-close-btn').addEventListener('click', () => {
    sfxClick();
    dialogMinigames.close();
  });

  $('#btn-supplies').addEventListener('click', () => {
    if (!state) return;
    stopTravel();
    sfxClick();
    renderHUD();
    if (!dialogSupplies.open) dialogSupplies.showModal();
  });

  $('#supplies-close-btn').addEventListener('click', () => {
    sfxClick();
    dialogSupplies.close();
  });

  $('#supplies-tetris-btn').addEventListener('click', () => {
    sfxClick();
    dialogSupplies.close();
    openTetrisGame(true);
  });

  $('#select-pace').addEventListener('change', (e) => {
    state.pace = e.target.value;
    sfxClick();
  });

  $('#select-rations').addEventListener('change', (e) => {
    state.rations = e.target.value;
    sfxClick();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !screenTravel.hidden && !dialogEvent.open && !dialogShop.open && !dialogHunt.open && !dialogMine.open && !dialogWolf.open && !dialogTetris.open && !dialogBandit.open && !dialogBoss.open && !dialogMinigames.open && !dialogSupplies.open && !dialogPerson.open && !dialogEnd.open) {
      if (document.activeElement && ['INPUT', 'SELECT', 'BUTTON'].includes(document.activeElement.tagName)) return;
      e.preventDefault();
      if (state.traveling) stopTravel();
      else startTravel();
    }
  });

  $('#btn-rest').addEventListener('click', () => {
    if (!state || state.ended) return;
    if (!state.atRestSpot || state.restsLeft <= 0) {
      addLog('You can only rest at a city or oasis stop (limited rests per stop).', 'warn');
      return;
    }
    stopTravel();
    sfxGood();
    state.restsLeft -= 1;
    state.day += 1;
    consumeDailyResources(0.6);
    livingParty().forEach(m => {
      m.hp = clamp(m.hp + rand(8, 13), 0, 100);
      m.stamina = clamp((m.stamina ?? 100) + 28, 0, 100);
      m.sleep = clamp((m.sleep ?? 100) + 34, 0, 100);
      if (state.supplies.water > 0) m.water = clamp((m.water ?? 100) + 20, 0, 100);
      if (state.supplies.food > 0) m.food = clamp((m.food ?? 100) + 18, 0, 100);
      if (m.ailment && Math.random() < 0.25) {
        addLog(`${m.name} recovered from ${m.ailment} while resting.`, 'good');
        m.ailment = null;
        m.daysSick = 0;
      }
    });
    state.morale = clamp(state.morale + 6, 0, 100);
    if (state.supplies.animals > 0) {
      state.animalHealth = clamp((state.animalHealth ?? 100) + 22, 0, 100);
    }
    addLog(`Rested at ${ROUTE[state.lastStopVisited].name} (${state.restsLeft} rest${state.restsLeft === 1 ? '' : 's'} left here).`, 'good');
    renderHUD();
    checkEndConditions();
  });

  $('#btn-medicine').addEventListener('click', () => {
    if (!state || state.supplies.medicine <= 0) return;
    const targets = livingParty().filter(m => m.ailment || m.hp < 85);
    if (!targets.length) return;
    targets.sort((a, b) => (b.ailment ? 50 : 0) - (a.ailment ? 50 : 0) + (a.hp - b.hp));
    const t = targets[0];
    state.supplies.medicine -= 1;
    t.hp = clamp(t.hp + 28, 0, 100);
    if (t.ailment) {
      addLog(`Used an herbal tonic on ${t.name}. Cured ${t.ailment}!`, 'good');
      t.ailment = null;
      t.daysSick = 0;
    } else {
      addLog(`Gave ${t.name} a restorative herbal tonic (+28 health).`, 'good');
    }
    sfxGood();
    renderHUD();
  });

  $('#btn-trade').addEventListener('click', () => {
    if (!state || state.ended) return;
    stopTravel();
    const offer = generateTradeOffer();
    showEventDialog({
      kicker: 'Passing Caravan',
      title: 'Barter on the Road',
      art: '⚖️',
      body: offer.text,
      choices: [
        {
          label: `Accept: ${offer.acceptLabel}`,
          action: () => {
            if (!offer.canAfford()) {
              addLog('You lacked enough supplies to complete the barter.', 'warn');
              return;
            }
            offer.execute();
            sfxGood();
            addLog(`Traded with a passing merchant: ${offer.acceptLabel}.`, 'good');
          }
        },
        { label: 'Decline and move on' }
      ]
    });
  });

  function generateTradeOffer() {
    const roll = rand(1, 3);
    if (roll === 1) {
      return {
        text: 'A Sogdian peddler offers 35 L of fresh water skins for 15 kg of your provisions.',
        acceptLabel: 'Give 15 kg provisions → Get 35 L water',
        canAfford: () => state.supplies.food >= 15,
        execute: () => { state.supplies.food -= 15; state.supplies.water += 35; }
      };
    }
    if (roll === 2) {
      return {
        text: 'A steppe horseman offers 1 set of sturdy wagon parts for 1 herbal tonic.',
        acceptLabel: 'Give 1 tonic → Get 1 wagon part',
        canAfford: () => state.supplies.medicine >= 1,
        execute: () => { state.supplies.medicine -= 1; state.supplies.parts += 1; }
      };
    }
    return {
      text: `A trader offers 95 ${state.era.currency} for 1 unit of your ${state.era.cargoName}.`,
      acceptLabel: `Give 1 ${state.era.cargoName} → Get 95 ${state.era.currency}`,
      canAfford: () => state.supplies.silk >= 1,
      execute: () => { state.supplies.silk -= 1; state.silver += 95; state.stats.silkSold += 1; }
    };
  }

  function killMember(m, cause) {
    if (!m || !m.alive || m.left) return;
    m.alive = false;
    m.hp = 0;
    m.causeOfDeath = cause;
    if (m.isGuide) {
      m.isGuide = false;
      addLog(`⚠ Your Guide (${m.name}) is gone! Click a living traveler to assign a new Guide.`, 'warn');
    }
    state.morale = clamp(state.morale - 20, 0, 100);
    sfxBad();
    addLog(`✝ ${m.name} died of ${cause}!`, 'bad');
  }

  function leaveMember(m, reason) {
    if (!m || !m.alive || m.left || m.isLeader) return;
    m.left = true;
    m.leaveReason = reason;
    if (m.isGuide) {
      m.isGuide = false;
      addLog(`⚠ Your Guide (${m.name}) left! Click a living traveler to assign a new Guide.`, 'warn');
    }
    state.morale = clamp(state.morale - 8, 0, 100);
    sfxBad();
    addLog(`🚪 ${m.name} left the caravan (${reason})!`, 'warn');
  }

  function advanceDay() {
    if (!state || state.ended) return;
    state.day += 1;
    sfxStep();

    const seg = currentSegment();
    updateWeather(seg.stop.biome);

    // Distance formula
    const paceMult = state.pace === 'steady' ? 1.0 : state.pace === 'strenuous' ? 1.28 : 1.55;
    const animalMult = state.supplies.animals <= 0 ? 0.45 : clamp(0.75 + state.supplies.animals * 0.11, 0.75, 1.35);
    const weatherMult = state.weather === 'Sandstorm' || state.weather === 'Blizzard' ? 0.42 : state.weather === 'Heavy Rain' ? 0.7 : 1.0;
    const baseMiles = rand(26, 36);
    const overMult = isOverweight() ? 0.72 : 1.0;
    if (overMult < 1 && !state.warnedOverflow) {
      state.warnedOverflow = true;
      addLog(`⚠ INVENTORY OVERFLOW (${getCargoWeight()}/${getCargoCapacity()} kg): Play 1 round of Tetris to save all your items!`, 'warn');
      showEventDialog({
        kicker: '⚠ Inventory Overflow!',
        title: 'Your Cargo is Overflowing!',
        art: '🧱',
        body: `Your caravan is carrying ${getCargoWeight()} kg / ${getCargoCapacity()} kg capacity. Play one round of Silk Road Tetris to repack your wagons and save ALL your items (+45 kg extra space)!`,
        choices: [
          {
            label: '🧱 Play Tetris to Save All Items',
            action: () => openTetrisGame(true)
          },
          {
            label: 'Drop excess cargo (-15 kg food, -12 L water)',
            action: () => {
              state.supplies.food = Math.max(0, state.supplies.food - 15);
              state.supplies.water = Math.max(0, state.supplies.water - 12);
              addLog('Dropped excess cargo (-15 kg food, -12 L water) to lighten the load.', 'warn');
            }
          }
        ]
      });
      renderHUD();
      renderMap();
      return;
    } else if (overMult === 1) {
      state.warnedOverflow = false;
    }
    const guideMult = getActiveGuide() ? 1.0 : 0.55;
    if (guideMult < 1 && !state.warnedNoGuide) {
      state.warnedNoGuide = true;
      addLog(`⚠ No Guide assigned! The ${state.era.animalsName.toLowerCase()} are wandering slowly—click a traveler to set a Guide.`, 'warn');
    } else if (guideMult === 1) {
      state.warnedNoGuide = false;
    }
    const gained = Math.max(6, baseMiles * paceMult * animalMult * weatherMult * state.era.speedBonus * overMult * guideMult);

    state.miles = Math.min(getTotalMiles(), state.miles + gained);
    if (state.atRestSpot && state.miles > getStopMile(ROUTE[state.lastStopVisited]) + 10) {
      state.atRestSpot = false;
      state.restsLeft = 0;
    }

    // Consume food & water
    consumeDailyResources(1.0);

    // Heat spoilage realism: scorching heat can spoil small amounts of food
    if (state.weather === 'Scorching Heat' && state.supplies.food > 20 && Math.random() < 0.08) {
      const lost = rand(3, 7);
      state.supplies.food = Math.max(0, state.supplies.food - lost);
      addLog(`Scorching heat spoiled ${lost} kg of perishable food.`, 'warn');
    }

    // Health & stat adjustments: EVERY drop must have a clear, visible reason!
    const alive = livingParty();
    const isSevereWeather = state.weather === 'Sandstorm' || state.weather === 'Blizzard' || state.weather === 'Scorching Heat';

    alive.forEach(m => {
      // Stamina: only drops when pushing past Steady pace, battling severe weather, or overweight overflow
      if (state.pace === 'strenuous') m.stamina = clamp((m.stamina ?? 100) - 3, 0, 100);
      else if (state.pace === 'grueling') m.stamina = clamp((m.stamina ?? 100) - 6, 0, 100);
      else if (isSevereWeather) m.stamina = clamp((m.stamina ?? 100) - 2, 0, 100);
      else m.stamina = clamp((m.stamina ?? 100) + 1, 0, 100);

      if (isOverweight()) {
        m.stamina = clamp((m.stamina ?? 100) - 3, 0, 100);
      }

      // Sleep: caravan camps at night on Steady pace; only drops on forced marches or storms
      if (state.pace === 'strenuous') m.sleep = clamp((m.sleep ?? 100) - 3, 0, 100);
      else if (state.pace === 'grueling') m.sleep = clamp((m.sleep ?? 100) - 6, 0, 100);
      else if (isSevereWeather) m.sleep = clamp((m.sleep ?? 100) - 2, 0, 100);
      else m.sleep = clamp((m.sleep ?? 100) + 1, 0, 100);

      // Water: only drops when out of water skins or in extreme desert heat/sandstorm
      if (state.supplies.water <= 0) {
        m.water = clamp((m.water ?? 100) - 12, 0, 100);
      } else if (state.weather === 'Scorching Heat' || state.weather === 'Sandstorm') {
        m.water = clamp((m.water ?? 100) - 3, 0, 100);
      } else if (state.rations === 'filling') {
        m.water = clamp((m.water ?? 100) + 4, 0, 100);
      }

      // Food: only drops when out of provisions or on Bare Bones rations
      if (state.supplies.food <= 0) {
        m.food = clamp((m.food ?? 100) - 10, 0, 100);
      } else if (state.rations === 'bare') {
        m.food = clamp((m.food ?? 100) - 3, 0, 100);
      } else if (state.rations === 'filling') {
        m.food = clamp((m.food ?? 100) + 4, 0, 100);
      }

      // Health: ZERO automatic drain on calm, well-supplied days
      let delta = 0;
      const reasons = [];
      let likelyCause = 'Exhaustion';

      if (state.supplies.food <= 0 || m.food <= 15) { delta -= 5; reasons.push('starvation'); likelyCause = 'Starvation'; }
      if (state.supplies.water <= 0 || m.water <= 15) { delta -= 7; reasons.push('dehydration'); likelyCause = 'Dehydration'; }
      if (state.rations === 'bare') { delta -= 2; reasons.push('bare bones rations'); }
      if (state.pace === 'grueling') { delta -= 2; reasons.push('grueling pace'); }
      if (isSevereWeather) {
        delta -= Math.max(1, Math.round(2 * state.era.weatherMult));
        reasons.push(state.weather.toLowerCase());
        likelyCause = (state.weather === 'Blizzard') ? 'Hypothermia' : 'Heatstroke';
      }
      if (m.stamina <= 10) { delta -= 2; reasons.push('exhaustion'); likelyCause = 'Extreme Exhaustion'; }
      if (m.sleep <= 10) { delta -= 2; reasons.push('sleep deprivation'); likelyCause = 'Sleep Deprivation'; }

      if (m.ailment) {
        m.daysSick += 1;
        delta -= Math.round(4 * state.era.hazardMult);
        reasons.push(m.ailment.toLowerCase());
        likelyCause = m.ailment;
        if (m.daysSick >= 8 && Math.random() < 0.22) {
          addLog(`${m.name} recovered from ${m.ailment}.`, 'good');
          m.ailment = null;
          m.daysSick = 0;
        }
      }

      if (delta === 0 && state.rations === 'filling' && state.pace === 'steady' && m.hp < 100 && !m.ailment) {
        delta = 1; // gentle natural recovery on calm, well-fed days
      }

      // Log reason if Health newly started dropping due to a condition
      if (delta < 0 && reasons.length > 0) {
        const reasonText = reasons.join(', ');
        if (m.lastReason !== reasonText) {
          m.lastReason = reasonText;
          addLog(`${m.name} lost ${Math.abs(delta)} Health (${reasonText}).`, 'warn');
        }
      } else if (delta >= 0) {
        m.lastReason = null;
      }

      m.hp = clamp(m.hp + delta, 0, 100);
      if (m.hp > 40) m.warnedCritical = false;
      if (m.hp <= 0) {
        killMember(m, likelyCause);
      } else if (m.hp <= 30 && !m.warnedCritical) {
        m.warnedCritical = true;
        sfxBad();
        addLog(`⚠ WARNING: ${m.name} is near death (${Math.round(m.hp)} Health — ${likelyCause})!`, 'bad');
        const choices = [];
        if (state.supplies.medicine > 0) {
          choices.push({
            label: `Use ${state.era.medName} on ${m.name} now (+28 Health)`,
            action: () => {
              state.supplies.medicine -= 1;
              m.hp = clamp(m.hp + 28, 0, 100);
              if (m.ailment) { m.ailment = null; m.daysSick = 0; }
              m.warnedCritical = false;
              sfxGood();
              addLog(`Tended ${m.name} with ${state.era.medName}!`, 'good');
            }
          });
        }
        if (state.atRestSpot && state.restsLeft > 0) {
          choices.push({
            label: `Rest 1 day now (${state.restsLeft} left at this stop)`,
            action: () => {
              $('#btn-rest').click();
            }
          });
        }
        choices.push({ label: 'Dismiss warning and keep going' });
        setTimeout(() => {
          if (!state || state.ended || !m.alive || dialogEvent.open) return;
          showEventDialog({
            kicker: '⚠ Near-Death Warning',
            title: `${m.name} is About to Die!`,
            art: '🚨',
            body: `${m.name} is down to ${Math.round(m.hp)} Health due to ${likelyCause}. Rest, give water/food, or use a tonic immediately!`,
            choices
          });
        }, 60);
      }
    });

    // Announce upcoming city stop in the journal when within 120 miles
    const upcomingIdx = ROUTE.findIndex((s, idx) => idx > state.lastStopVisited && !s.crossing && getStopMile(s) > state.miles);
    if (upcomingIdx !== -1 && upcomingIdx > (state.announcedStopIndex ?? 0)) {
      const up = ROUTE[upcomingIdx];
      const dist = Math.round(getStopMile(up) - state.miles);
      if (dist <= 120) {
        state.announcedStopIndex = upcomingIdx;
        addLog(`🏙 City stop coming up: ${up.name} in ${dist} miles (${up.shop ? 'Bazaar & 2 Rests available' : 'Final Destination!'}).`, 'milestone');
      }
    }

    // Animal / Mount Health (gentle cause-based wear; hits 0 -> lose 1 animal!)
    if (state.supplies.animals > 0) {
      let aDelta = 0;
      if (isOverweight()) aDelta -= 4;
      if (state.pace === 'grueling') aDelta -= 4;
      else if (state.pace === 'strenuous') aDelta -= 2;
      if (isSevereWeather) aDelta -= 3;
      if (state.supplies.water <= 0) aDelta -= 8;
      if (aDelta === 0 && (state.animalHealth ?? 100) < 100) aDelta = 1;

      state.animalHealth = clamp((state.animalHealth ?? 100) + aDelta, 0, 100);
      if (state.animalHealth <= 30 && state.animalHealth > 0 && !state.warnedAnimalHealth) {
        state.warnedAnimalHealth = true;
        addLog(`⚠ WARNING: Your ${state.era.animalsName.toLowerCase()} are exhausted (${Math.round(state.animalHealth)}% life)! Rest at a stop soon.`, 'warn');
      } else if (state.animalHealth > 40) {
        state.warnedAnimalHealth = false;
      }
      if (state.animalHealth <= 0) {
        state.supplies.animals = Math.max(0, state.supplies.animals - 1);
        state.animalHealth = state.supplies.animals > 0 ? 65 : 0;
        sfxBad();
        addLog(`✝ One of your ${state.era.animalsName.toLowerCase()} collapsed on the trail! (${state.supplies.animals} left)`, 'bad');
      }
    }

    // Morale drift from hard conditions & desertion check when morale collapses
    if (state.pace === 'grueling' || state.rations === 'bare' || state.supplies.food <= 0 || state.supplies.water <= 0) {
      state.morale = clamp(state.morale - 3, 0, 100);
    } else if (state.pace === 'steady' && state.rations === 'filling' && !isSevereWeather) {
      state.morale = clamp(state.morale + 1, 0, 100);
    }
    if (state.morale <= 35 && state.morale > 22 && !state.warnedMorale) {
      state.warnedMorale = true;
      addLog('⚠ Morale is dropping! Rest at a stop, improve rations, or hold a feast before people leave.', 'warn');
    } else if (state.morale > 40) {
      state.warnedMorale = false;
    }
    if (state.day > 5 && state.morale <= 22 && Math.random() < 0.28) {
      const candidates = livingParty().filter(m => !m.isLeader);
      if (candidates.length > 0) {
        const leaver = pick(candidates);
        leaveMember(leaver, 'low morale');
        showEventDialog({
          kicker: '⚠ Desertion!',
          title: `${leaver.name} Left the Caravan`,
          art: '🚪',
          body: `Morale dropped too low. ${leaver.name} packed their bag overnight and walked back toward the last town.`,
          choices: [{ label: 'Continue with the remaining crew' }]
        });
        renderHUD();
        renderMap();
        return;
      }
    }

    // Check Stage Transition (5 stages per era — with branching path fork choice!)
    const newStage = getCurrentStage();
    if (newStage.num > (state.currentStageNum || 1) && state.miles < getTotalMiles()) {
      state.currentStageNum = newStage.num;
      state.stageNodeCount = rand(3, 5);
      state.stageNodesDone = 0;
      state.nextNodeMile = getStageNodeTarget(1);
      state.morale = clamp(state.morale + 5, 0, 100);
      addLog(`Entered Stage ${newStage.num} of 5: ${newStage.name} (${state.stageNodeCount} path events ahead)!`, 'milestone');
      sfxGood();
      const bossChoice = newStage.num === 5
        ? [{
            label: `⚡ Fight Stage Boss: ${(ERA_BOSSES[state.era.id] || ERA_BOSSES.zeus).name}!`,
            action: () => openBossBattle(state.era.id)
          }]
        : [];
      showEventDialog({
        kicker: `${state.era.name} · Stage ${newStage.num} of 5`,
        title: `Choose Your Path: ${newStage.name}`,
        art: state.era.id === 'post_modern' ? '🛰️' : state.era.id === 'modern' ? '🚛' : state.era.id === 'pre_modern' ? '📜' : state.era.id === 'crusade' ? '🏰' : '🐪',
        body: `${newStage.desc} Pick your route through the next ${state.stageNodeCount} events:`,
        choices: [
          ...bossChoice,
          {
            label: '⛰ High Pass — More Mining & Ore (Colder, scarcer water)',
            action: () => {
              state.stagePath = 'high';
              addLog(`Took the High Pass through ${newStage.name}: watch for mining outcrops!`, 'good');
            }
          },
          {
            label: '🌴 Oasis Trail — More Hunting, Water & Stores (Safer)',
            action: () => {
              state.stagePath = 'oasis';
              state.supplies.water += 15;
              addLog(`Took the Oasis Trail through ${newStage.name} (+15 L water found at start).`, 'good');
            }
          },
          {
            label: '⚖ Trade Highway — More Merchants & Funds (Higher bandit risk)',
            action: () => {
              state.stagePath = 'trade';
              addLog(`Took the Trade Highway through ${newStage.name}: rich traders & bandits ahead!`, 'warn');
            }
          }
        ]
      });
      renderHUD();
      renderMap();
      return;
    }

    // Trigger 3-5 structured stage events with choices gating Store & Minigames!
    if (state.stageNodesDone < (state.stageNodeCount || 4) && state.miles >= (state.nextNodeMile || 99999)) {
      state.stageNodesDone += 1;
      state.nextNodeMile = getStageNodeTarget(state.stageNodesDone + 1);
      triggerStagePathEvent(seg.stop.biome);
      renderHUD();
      renderMap();
      return;
    }

    // Check landmark arrival
    const newSeg = currentSegment();
    if (newSeg.index > state.lastStopVisited) {
      state.lastStopVisited = newSeg.index;
      state.miles = getStopMile(newSeg.stop);
      handleLandmarkArrival(newSeg.index);
      renderHUD();
      renderMap();
      return;
    }

    // Check death/victory
    if (checkEndConditions()) return;

    // Grace period for the first 5 days (plenty of non-lethal variety, zero instant kills)
    const eventChance = state.day <= 5 ? 0.24 : Math.min(0.55, 0.36 * state.era.hazardMult);
    if (Math.random() < eventChance) {
      triggerRandomEvent(seg.stop.biome);
    }

    renderHUD();
    renderMap();
  }

  function consumeDailyResources(mult) {
    const count = livingParty().length;
    const rationFactor = state.rations === 'filling' ? 1.0 : state.rations === 'meager' ? 0.65 : 0.4;
    const biome = currentSegment().stop.biome;
    const waterBiomeMult = (biome === 'desert' || state.weather === 'Scorching Heat') ? 1.45 : 1.0;

    const animalWater = state.supplies.animals * (biome === 'desert' ? 0.55 : 0.25) * mult;
    state.supplies.food = Math.max(0, state.supplies.food - count * 1.45 * rationFactor * mult);
    state.supplies.water = Math.max(0, state.supplies.water - (count * 1.65 * waterBiomeMult * mult + animalWater));

    if (state.supplies.food === 0 && Math.random() < 0.5) {
      addLog('Provisions are exhausted! Forage or trade soon.', 'bad');
    }
    if (state.supplies.water === 0 && Math.random() < 0.6) {
      addLog('Water skins are dry! Desperation grows.', 'bad');
    }
  }

  function updateWeather(biome) {
    const roll = Math.random();
    if (biome === 'desert') {
      if (roll < 0.14 * state.era.weatherMult) state.weather = 'Sandstorm';
      else if (roll < 0.45) state.weather = 'Scorching Heat';
      else state.weather = 'Clear';
    } else if (biome === 'mountain') {
      if (roll < 0.18 * state.era.weatherMult) state.weather = 'Blizzard';
      else if (roll < 0.48) state.weather = 'Bitter Cold';
      else state.weather = 'Crisp Sun';
    } else {
      if (roll < 0.14 * state.era.weatherMult) state.weather = 'Heavy Rain';
      else if (roll < 0.35) state.weather = 'Overcast';
      else state.weather = 'Clear';
    }
  }

  function triggerStagePathEvent(biome) {
    const pathType = state.stagePath || 'oasis';
    const roll = Math.random();
    const n = state.stageNodesDone;
    const total = state.stageNodeCount || 4;
    const kicker = `Stage ${state.currentStageNum || 1} · Event ${n} of ${total}`;

    // Build path-weighted choices so Mining, Hunting, Store, Bandit Capture & Wolf Run unlock through events!
    if (pathType === 'high' && roll < 0.48) {
      showEventDialog({
        kicker,
        title: 'Rocky Ridge & Ore Vein',
        art: '⛏️',
        body: 'High above the pass, mineral veins glisten in a canyon wall while wild game grazes below.',
        choices: [
          { label: '⛏ Mine the canyon vein (Mining Mini-Game)', action: () => openMineGame() },
          { label: '🏹 Hunt the mountain ridge (Hunting Mini-Game)', action: () => openHuntGame() },
          { label: 'Press onward (+35 miles)', action: () => { state.miles = Math.min(getTotalMiles(), state.miles + 35); addLog('Skipped the ridge and pushed +35 miles ahead.', 'good'); } }
        ]
      });
      return;
    }
    if (pathType === 'trade' && roll < 0.45) {
      showEventDialog({
        kicker,
        title: 'Busy Crossroads Outpost',
        art: '🏪',
        body: 'A bustling roadside trading post awaits—though armed bandits have been spotted nearby!',
        choices: [
          { label: '🏪 Enter the Outpost Store (Buy / Sell Pelts & Traps)', action: () => openShopModal(state.lastStopVisited || 0, false) },
          { label: '👮 Chase nearby bandits (Bandit Capture Mini-Game)', action: () => openBanditGame() },
          { label: '🧱 Repack cargo in Tetris (+45 kg space)', action: () => openTetrisGame(true) }
        ]
      });
      return;
    }
    if (roll < 0.34) {
      showEventDialog({
        kicker,
        title: 'Game-Rich Valley',
        art: '🦌',
        body: 'Fresh tracks cross the clearing ahead, with a rocky outcrop and a distant trading tent nearby.',
        choices: [
          { label: '🏹 Hunt for meat & pelts (Oregon Trail Hunting)', action: () => openHuntGame() },
          { label: '🏪 Visit the wandering trader (Store)', action: () => openShopModal(state.lastStopVisited || 0, false) },
          { label: 'Gather wild herbs & water (+20 L water)', action: () => { state.supplies.water += 20; addLog('Gathered +20 L fresh water from a valley stream.', 'good'); } }
        ]
      });
      return;
    }
    if (roll < 0.62) {
      showEventDialog({
        kicker,
        title: 'Wandering Camp & Quarry',
        art: '🧭',
        body: 'Your scout spots a quiet mining shaft, a howling wolf pack ridge, and a shortcut across the flats.',
        choices: [
          { label: '⛏ Dig the quarry (Mining Mini-Game)', action: () => openMineGame() },
          { label: '🐺 Race past the wolf pack (Wolf Pack Run)', action: () => openWolfGame() },
          { label: 'Rest lightly by the trail (+10 Stamina, +10 Sleep)', action: () => { livingParty().forEach(m => { m.stamina = clamp((m.stamina ?? 100) + 10, 0, 100); m.sleep = clamp((m.sleep ?? 100) + 10, 0, 100); }); addLog('Took a short breather (+10 Stamina & Sleep).', 'good'); } }
        ]
      });
      return;
    }
    // Otherwise trigger a rich dynamic hazard/opportunity event
    triggerRandomEvent(biome);
  }

  // ---------------- LANDMARKS & CROSSINGS ----------------
  function handleLandmarkArrival(index) {
    stopTravel();
    const stop = ROUTE[index];
    addLog(`Arrived at ${stop.name} (${stop.region})!`, 'milestone');
    sfxGood();

    if (!stop.crossing && index < ROUTE.length - 1) {
      state.atRestSpot = true;
      state.restsLeft = 2;
      addLog(`Safe rest spot reached at ${stop.name}: 2 rests available here.`, 'good');
    } else {
      state.atRestSpot = false;
      state.restsLeft = 0;
    }

    if (index === ROUTE.length - 1) {
      if (!state.defeatedEndBoss) {
        state.defeatedEndBoss = true;
        const boss = ERA_BOSSES[state.era.id] || ERA_BOSSES.zeus;
        showEventDialog({
          kicker: `${state.era.name} Final Showdown`,
          title: `End Boss: ${boss.name}!`,
          art: boss.emoji,
          body: `Standing before the gates of Constantinople is ${boss.name}! Defeat the boss to claim victory across Asia!`,
          choices: [
            {
              label: `${boss.emoji} Fight ${boss.name} Now!`,
              action: () => {
                openBossBattle(state.era.id);
              }
            }
          ]
        });
        return;
      }
      finishGame(true);
      return;
    }

    if (stop.crossing === 'river') {
      showEventDialog({
        kicker: 'Major Crossing',
        title: `The Yellow River at ${stop.name}`,
        art: '🌊',
        body: 'Broad, silt-churned waters roar ahead. How will your caravan cross?',
        choices: [
          {
            label: `Hire a ferry barge (60 ${state.era.currency} · Safe)`,
            action: () => {
              if (state.silver >= 60) {
                state.silver -= 60;
                state.stats.crossingsPassed++;
                addLog('Ferried safely across the Yellow River.', 'good');
              } else {
                addLog('Not enough silver for the ferry! You had to ford and lost supplies.', 'bad');
                state.supplies.food = Math.max(0, state.supplies.food - 25);
              }
            }
          },
          {
            label: 'Ford the shallows (Risky · Free)',
            action: () => {
              state.stats.crossingsPassed++;
              if (Math.random() < 0.55 / state.era.hazardMult) {
                addLog('Your caravan forded the Yellow River without a loss!', 'good');
              } else {
                const loss = rand(15, 35);
                state.supplies.food = Math.max(0, state.supplies.food - loss);
                state.supplies.water = Math.max(0, state.supplies.water - 10);
                sfxBad();
                addLog(`The current struck hard! Lost ${loss} kg of provisions crossing the river.`, 'bad');
              }
            }
          },
          {
            label: 'Caulk carts & float across (Uses 1 Wagon Part)',
            action: () => {
              state.stats.crossingsPassed++;
              if (state.supplies.parts >= 1) {
                state.supplies.parts -= 1;
                addLog('Sealed the carts with timber and floated safely across.', 'good');
              } else {
                addLog('Without spare parts, the crossing soaked your goods (-20 kg food).', 'warn');
                state.supplies.food = Math.max(0, state.supplies.food - 20);
              }
            }
          }
        ]
      });
      return;
    }

    if (stop.crossing === 'mountain') {
      showEventDialog({
        kicker: 'High Pass Crossing',
        title: 'Crossing the Pamirs (14,000 ft)',
        art: '🏔️',
        body: 'Thin air and biting winds crown the Roof of the World. Choose your crossing strategy.',
        choices: [
          {
            label: `Hire local guides (80 ${state.era.currency} · Safest)`,
            action: () => {
              if (state.silver >= 80) {
                state.silver -= 80;
                state.stats.crossingsPassed++;
                addLog('Yak guides led you cleanly through the Pamir snows!', 'good');
              } else {
                addLog('Too little silver for guides—you pushed through exhausted.', 'warn');
                livingParty().forEach(m => m.hp = clamp(m.hp - 12, 1, 100));
              }
            }
          },
          {
            label: 'Wait 2 days for clear skies (Uses food & water)',
            action: () => {
              state.day += 2;
              consumeDailyResources(1.5);
              state.stats.crossingsPassed++;
              addLog('Waited for a calm window and crossed the Pamirs safely.', 'good');
            }
          },
          {
            label: 'Push straight through the pass (High risk)',
            action: () => {
              state.stats.crossingsPassed++;
              if (Math.random() < 0.45 / state.era.hazardMult) {
                addLog('Through sheer grit, your caravan conquered the Pamirs unscathed!', 'good');
              } else {
                const victim = pick(livingParty());
                victim.ailment = 'Frostbite';
                victim.hp = clamp(victim.hp - 20, 1, 100);
                sfxBad();
                addLog(`Blizzard winds battered the pass! ${victim.name} suffered Frostbite.`, 'bad');
              }
            }
          }
        ]
      });
      return;
    }

    // Standard city / oasis stop
    showEventDialog({
      kicker: 'Landmark Reached',
      title: stop.name,
      art: stop.biome === 'oasis' ? '🌴' : '🕌',
      body: `${stop.desc} Would you like to visit the local bazaar or press on?`,
      choices: [
        {
          label: `Enter ${stop.name} Bazaar (Buy / Sell Silk)`,
          action: () => openShopModal(index, false)
        },
        {
          label: 'Refill water skins at the well (+40 L) & rest',
          action: () => {
            state.supplies.water += 40;
            state.morale = clamp(state.morale + 6, 0, 100);
    if (state.supplies.animals > 0) {
      state.animalHealth = clamp((state.animalHealth ?? 100) + 22, 0, 100);
    }
            livingParty().forEach(m => m.hp = clamp(m.hp + 8, 0, 100));
            addLog(`Refilled water skins (+40 L) and rested in ${stop.name}.`, 'good');
          }
        }
      ]
    });
  }

  // ---------------- RANDOM & ERA-SPECIFIC EVENTS ----------------
  function triggerRandomEvent(biome) {
    state.stats.eventsFaced++;
    const roll = Math.random();

    // Era-specific event flavor (28% of random events)
    if (roll < 0.28) {
      if (state.era.id === 'silk_road') {
        state.silver += 45;
        state.supplies.food += 15;
        addLog(`Imperial garrison patrol shared rations (+15 kg food, +45 ${state.era.currency}).`, 'good');
        sfxGood();
        return;
      }
      if (state.era.id === 'crusade') {
        showEventDialog({
          kicker: 'Crusade Era',
          title: 'Fortress Toll Gate',
          art: '🏰',
          body: 'Templar and local levies demand a toll to pass beneath their stone walls.',
          choices: [
            {
              label: `Pay the toll (55 ${state.era.currency})`,
              action: () => {
                state.silver = Math.max(0, state.silver - 55);
                addLog(`Paid 55 ${state.era.currency} at a Crusade fortress gate.`, 'warn');
              }
            },
            {
              label: 'Slip past via a pilgrim track (-1 day, -12 L water)',
              action: () => {
                state.day += 1;
                state.supplies.water = Math.max(0, state.supplies.water - 12);
                addLog('Detoured along a dusty pilgrim trail (-12 L water).', 'warn');
              }
            }
          ]
        });
        return;
      }
      if (state.era.id === 'pre_modern') {
        showEventDialog({
          kicker: 'Pre-Modern Era',
          title: 'Imperial Customs Levy',
          art: '📜',
          body: 'A powdered customs officer inspects your manifest and demands duties on eastern cargo.',
          choices: [
            {
              label: `Pay duties (65 ${state.era.currency} or 1 ${state.era.cargoName})`,
              action: () => {
                if (state.supplies.silk >= 1) {
                  state.supplies.silk -= 1;
                  addLog(`Paid customs with 1 unit of ${state.era.cargoName}.`, 'warn');
                } else {
                  state.silver = Math.max(0, state.silver - 65);
                  addLog(`Paid 65 ${state.era.currency} in imperial customs fees.`, 'warn');
                }
              }
            },
            {
              label: 'Negotiate fast passage (Risk delay)',
              action: () => {
                if (Math.random() < 0.5) {
                  state.miles = Math.min(getTotalMiles(), state.miles + 25);
                  sfxGood();
                  addLog('Smooth diplomacy cleared the checkpoint early (+25 mi)!', 'good');
                } else {
                  state.day += 2;
                  sfxBad();
                  addLog('Bureaucrats impounded your papers for 2 days.', 'bad');
                }
              }
            }
          ]
        });
        return;
      }
      if (state.era.id === 'modern') {
        showEventDialog({
          kicker: 'Modern Era',
          title: 'Border Checkpoint & Fuel Shortage',
          art: '🚧',
          body: 'Armed border guards halt your truck convoy while nearby stations ration fuel.',
          choices: [
            {
              label: `Bribe express clearance (75 ${state.era.currency})`,
              action: () => {
                state.silver = Math.max(0, state.silver - 75);
                addLog(`Paid 75 ${state.era.currency} for express highway clearance.`, 'warn');
              }
            },
            {
              label: 'Wait in the freight queue (-2 days, -16 L water)',
              action: () => {
                state.day += 2;
                state.supplies.water = Math.max(0, state.supplies.water - 16);
                addLog('Waited 2 days in a sweltering border queue.', 'warn');
              }
            }
          ]
        });
        return;
      }
      if (state.era.id === 'post_modern') {
        showEventDialog({
          kicker: 'Post-Modern Corridor',
          title: 'Rogue Drone Swarm & EMP Storm',
          art: '🛰️',
          body: 'Automated perimeter drones sweep the ruined highway ahead as static crackles.',
          choices: [
            {
              label: `Fire ${state.era.arrowsName} to clear a lane (-6 charges)`,
              action: () => {
                if (state.supplies.arrows >= 6) {
                  state.supplies.arrows -= 6;
                  sfxGood();
                  addLog('Disabled the scouting drones and surged ahead!', 'good');
                } else {
                  const v = pick(livingParty());
                  v.hp = clamp(v.hp - 22, 1, 100);
                  sfxBad();
                  addLog(`Out of charges! Drone shock wounded ${v.name} (-22 health).`, 'bad');
                }
              }
            },
            {
              label: 'Shield systems & reroute (-1 Servo Module or -2 days)',
              action: () => {
                if (state.supplies.parts >= 1) {
                  state.supplies.parts -= 1;
                  addLog('Sacrificed 1 servo module to reboot after the EMP pulse.', 'warn');
                } else {
                  state.day += 2;
                  state.supplies.water = Math.max(0, state.supplies.water - 20);
                  sfxBad();
                  addLog('Fried navigation forced a 2-day blind detour (-20 L water).', 'bad');
                }
              }
            }
          ]
        });
        return;
      }
    }

    // Lethal Oregon-Trail disasters (only after day 5 grace period!)
    if (state.day > 5 && roll < 0.42) {
      const alive = livingParty();
      if (alive.length) {
        const v = pick(alive);
        const disasterRoll = Math.random();
        if (disasterRoll < 0.24) {
          killMember(v, 'Venomous Viper Bite');
          return;
        }
        if (disasterRoll < 0.45 && biome === 'mountain') {
          killMember(v, 'Avalanche');
          return;
        }
        if (disasterRoll < 0.65 && (biome === 'desert' || biome === 'river')) {
          killMember(v, biome === 'river' ? 'Flash Flood' : 'Quicksand');
          return;
        }
        if (disasterRoll < 0.82) {
          killMember(v, 'Severe Dysentery');
          return;
        }
        v.ailment = 'Cholera';
        v.daysSick = 0;
        v.hp = clamp(v.hp - 22, 0, 100);
        if (v.hp <= 0) {
          killMember(v, 'Poisoned Water');
        } else {
          warnIllness(v, 'Cholera (bad water)', 22);
        }
        return;
      }
    }

    // Illness (triggers immediate warning popup!)
    if (roll < 0.68) {
      const healthy = livingParty().filter(m => !m.ailment);
      if (healthy.length) {
        const v = pick(healthy);
        const ailment = biome === 'mountain' ? 'Mountain Sickness' : pick(AILMENTS);
        v.ailment = ailment;
        v.daysSick = 0;
        v.hp = clamp(v.hp - 12, 0, 100);
        if (v.hp <= 0) {
          killMember(v, ailment);
        } else {
          warnIllness(v, ailment, 12);
        }
        return;
      }
    }

    // Wagon breakdown
    if (roll < 0.65) {
      if (state.supplies.parts > 0) {
        state.supplies.parts -= 1;
        addLog('An axle cracked on rocky ground. Repaired using 1 spare wagon part.', 'warn');
      } else {
        state.day += 2;
        state.morale = clamp(state.morale - 6, 0, 100);
        sfxBad();
        addLog('A wheel shattered with no spare parts! Lost 2 days jury-rigging repairs.', 'bad');
      }
      return;
    }

    // Bandits
    if (roll < 0.65 + state.era.banditChance * 0.6) {
      showEventDialog({
        kicker: 'Ambush',
        title: 'Bandits on the Trail!',
        art: '🗡️',
        body: 'Shadowy riders emerge from behind the dunes, demanding silver or supplies.',
        choices: [
          {
            label: '👮 Chase them in Bandit Capture mini-game (Win +90 & keep goods!)',
            action: () => openBanditGame()
          },
          {
            label: `Pay them off (45 ${state.era.currency})`,
            action: () => {
              state.silver = Math.max(0, state.silver - 45);
              addLog(`Bribed bandits with 45 ${state.era.currency} to keep the caravan safe.`, 'warn');
            }
          },
          {
            label: 'Defend the caravan (Risk injury, save silver)',
            action: () => {
              if (Math.random() < 0.55) {
                state.silver += 20;
                sfxGood();
                addLog(`Drove off the bandits and recovered 20 ${state.era.currency}!`, 'good');
              } else {
                const loss = rand(12, 28);
                state.supplies.food = Math.max(0, state.supplies.food - loss);
                sfxBad();
                addLog(`Bandits snatched ${loss} kg of provisions before fleeing!`, 'bad');
              }
            }
          }
        ]
      });
      return;
    }

    // Party Argument Event: player must decide who leaves the party!
    const nonLeaders = livingParty().filter(m => !m.isLeader);
    if (state.day > 4 && nonLeaders.length >= 2 && Math.random() < 0.18) {
      const shuffled = [...nonLeaders].sort(() => Math.random() - 0.5);
      const a = shuffled[0];
      const b = shuffled[1];
      const topics = [
        'how to ration the remaining water',
        'whether to turn back before the next pass',
        'who is slowing down the caravan',
        'missing supplies from the cargo pack'
      ];
      const topic = pick(topics);
      showEventDialog({
        kicker: '⚔ Heated Argument',
        title: `${a.name} vs. ${b.name}`,
        art: '😠',
        body: `${a.name} (${a.role}) and ${b.name} (${b.role}) broke into a bitter argument over ${topic}. Neither will travel another mile with the other—you must decide who leaves.`,
        choices: [
          {
            label: `Send ${a.name} away from the caravan`,
            action: () => leaveMember(a, `argument with ${b.name}`)
          },
          {
            label: `Send ${b.name} away from the caravan`,
            action: () => leaveMember(b, `argument with ${a.name}`)
          },
          {
            label: `Mediate & share extra rations (-30 ${state.era.currency} · Keep both!)`,
            action: () => {
              if (state.silver >= 30) {
                state.silver -= 30;
                state.morale = clamp(state.morale + 10, 0, 100);
                sfxGood();
                addLog(`Mediated the argument between ${a.name} and ${b.name}. Both stayed (+10 Morale)!`, 'good');
              } else {
                const chosen = Math.random() < 0.5 ? a : b;
                leaveMember(chosen, 'unresolved argument');
              }
            }
          }
        ]
      });
      return;
    }

    // Frequent live Wolf Pack Attack & Bandit Approach encounters during travel!
    if (state.day >= 2) {
      const threatRoll = Math.random();
      if (threatRoll < 0.22) {
        sfxBad();
        addLog('🐺 A wolf pack is attacking the caravan!', 'bad');
        const victim = pick(livingParty());
        showEventDialog({
          kicker: '⚠ Live Attack',
          title: 'Wolves Attacking the Caravan!',
          art: '🐺',
          body: `Snarling wolves lunge from the tall grass toward your camp${victim ? ` and ${victim.name}` : ''}! Outrun them in Wolf Pack Run, scare them off, or brace for an attack.`,
          choices: [
            {
              label: '🐺 Play Wolf Pack Run to outrun the attack (Earn food & funds!)',
              action: () => openWolfGame()
            },
            {
              label: `Fire ${state.era.arrowsName} to drive them off (-4 ${state.era.arrowsName})`,
              action: () => {
                if (state.supplies.arrows >= 4) {
                  state.supplies.arrows -= 4;
                  sfxGood();
                  addLog(`Drove the wolf pack away with 4 ${state.era.arrowsName}.`, 'good');
                } else {
                  if (victim) {
                    victim.hp = clamp(victim.hp - 12, 0, 100);
                    if (victim.hp <= 0) killMember(victim, 'Wolf Attack');
                    else addLog(`Out of ammo! A wolf bit ${victim.name} (-12 Health).`, 'bad');
                  }
                  state.supplies.food = Math.max(0, state.supplies.food - 15);
                }
              }
            },
            {
              label: 'Defend camp bare-handed (Risk wolf bite & lost food)',
              action: () => {
                if (victim) {
                  victim.hp = clamp(victim.hp - 10, 0, 100);
                  if (victim.hp <= 0) killMember(victim, 'Wolf Attack');
                  else addLog(`Wolves bit ${victim.name} (-10 Health) and tore into 12 kg of provisions.`, 'bad');
                }
                state.supplies.food = Math.max(0, state.supplies.food - 12);
              }
            }
          ]
        });
        return;
      }
      if (threatRoll < 0.44) {
        sfxBad();
        addLog('🗡 Bandits spotted approaching the caravan!', 'bad');
        showEventDialog({
          kicker: '⚠ Bandits Approaching',
          title: 'Bandits Surround the Trail!',
          art: '🗡️',
          body: 'Masked bandits close in from both sides, demanding your supplies! Chase their leader in Bandit Capture, pay them off, or try to defend the cargo.',
          choices: [
            {
              label: `👮 Play Bandit Capture to arrest them (+90 ${state.era.currency} & +10 Morale!)`,
              action: () => openBanditGame()
            },
            {
              label: `Pay them off (45 ${state.era.currency})`,
              action: () => {
                state.silver = Math.max(0, state.silver - 45);
                addLog(`Paid bandits 45 ${state.era.currency} so they backed off.`, 'warn');
              }
            },
            {
              label: 'Fight them off (Risk injury & stolen cargo)',
              action: () => {
                if (Math.random() < 0.5) {
                  state.silver += 25;
                  sfxGood();
                  addLog(`Fought off the bandits and recovered +25 ${state.era.currency}!`, 'good');
                } else {
                  const loss = rand(12, 24);
                  state.supplies.food = Math.max(0, state.supplies.food - loss);
                  const v = pick(livingParty());
                  if (v) {
                    v.hp = clamp(v.hp - 10, 0, 100);
                    if (v.hp <= 0) killMember(v, 'Bandit Ambush');
                  }
                  sfxBad();
                  addLog(`Bandits escaped with ${loss} kg of provisions!`, 'bad');
                }
              }
            }
          ]
        });
        return;
      }
    }

    // Expanded random events pool (interactive choices, twists & discoveries)
    const extraRoll = rand(1, 10);
    if (extraRoll === 1) {
      showEventDialog({
        kicker: 'Chance Encounter',
        title: 'Stranded Traveler',
        art: '🧳',
        body: 'A lone traveler waves weakly beside a broken cart, begging for water and food.',
        choices: [
          {
            label: 'Share supplies (-15 L water, -10 kg food → +Morale & gift)',
            action: () => {
              state.supplies.water = Math.max(0, state.supplies.water - 15);
              state.supplies.food = Math.max(0, state.supplies.food - 10);
              const gift = rand(35, 75);
              state.silver += gift;
              state.morale = clamp(state.morale + 10, 0, 100);
              sfxGood();
              addLog(`Rescued a stranded traveler! They gifted you ${gift} ${state.era.currency}.`, 'good');
            }
          },
          { label: 'Keep moving (Save supplies)' }
        ]
      });
      return;
    }
    if (extraRoll === 2) {
      showEventDialog({
        kicker: 'Trail Hazard',
        title: 'Washed-Out Bridge',
        art: '🌉',
        body: 'Recent floods collapsed the crossing ahead. Your caravan must act.',
        choices: [
          {
            label: `Repair using 1 ${state.era.partsName} (Fast & safe)`,
            action: () => {
              if (state.supplies.parts >= 1) {
                state.supplies.parts -= 1;
                sfxGood();
                addLog(`Patched the bridge with 1 ${state.era.partsName} and crossed cleanly.`, 'good');
              } else {
                state.day += 2;
                addLog('No spare parts! Spent 2 days detouring around the washed-out bridge.', 'warn');
              }
            }
          },
          {
            label: 'Take the long detour (-1 day, -14 L water)',
            action: () => {
              state.day += 1;
              state.supplies.water = Math.max(0, state.supplies.water - 14);
              addLog('Detoured around the collapsed bridge (-14 L water).', 'warn');
            }
          }
        ]
      });
      return;
    }
    if (extraRoll === 3) {
      showEventDialog({
        kicker: 'Roadside Shelter',
        title: 'Tea House & Merchant Feast',
        art: '🍵',
        body: 'A welcoming roadside inn offers hot stew, spiced tea, and warm beds for the night.',
        choices: [
          {
            label: `Pay 35 ${state.era.currency} (Restore Health, Stamina & Sleep)`,
            action: () => {
              if (state.silver >= 35) {
                state.silver -= 35;
                livingParty().forEach(m => {
                  m.hp = clamp(m.hp + 12, 0, 100);
                  m.stamina = clamp((m.stamina ?? 100) + 22, 0, 100);
                  m.sleep = clamp((m.sleep ?? 100) + 24, 0, 100);
                });
                sfxGood();
                addLog('Shared a warm feast! Everyone recovered Health, Stamina, and Sleep.', 'good');
              } else {
                addLog(`Not enough ${state.era.currency} for the feast.`, 'warn');
              }
            }
          },
          { label: 'Pass by and keep your funds' }
        ]
      });
      return;
    }
    if (extraRoll === 4) {
      showEventDialog({
        kicker: 'Night Watch',
        title: 'Wolf Pack Circling Camp',
        art: '🐺',
        body: 'Glowing eyes reflect your lantern light outside the wagons after dusk.',
        choices: [
          {
            label: '🐺 Play Wolf Pack Run to outrun them (Earn food & funds!)',
            action: () => openWolfGame()
          },
          {
            label: `Scare them off (-4 ${state.era.arrowsName})`,
            action: () => {
              if (state.supplies.arrows >= 4) {
                state.supplies.arrows -= 4;
                sfxGood();
                addLog(`Drove off the wolves with 4 ${state.era.arrowsName}.`, 'good');
              } else {
                state.supplies.food = Math.max(0, state.supplies.food - 18);
                sfxBad();
                addLog('Out of ammo! Wolves stole 18 kg of provisions.', 'bad');
              }
            }
          },
          {
            label: 'Stay awake guarding all night (-8 Sleep)',
            action: () => {
              livingParty().forEach(m => m.sleep = clamp((m.sleep ?? 100) - 8, 0, 100));
              addLog('Kept watch all night; everyone lost 8 Sleep.', 'warn');
            }
          }
        ]
      });
      return;
    }
    if (extraRoll === 5) {
      const find = rand(45, 95);
      state.silver += find;
      sfxGood();
      addLog(`Lucky salvage! Found forgotten trade coins worth +${find} ${state.era.currency}.`, 'good');
      return;
    }
    if (extraRoll === 6) {
      const spoiled = rand(12, 24);
      state.supplies.food = Math.max(0, state.supplies.food - spoiled);
      sfxBad();
      addLog(`Heat spoiled ${spoiled} kg of stored provisions!`, 'warn');
      return;
    }
    if (extraRoll === 7) {
      showEventDialog({
        kicker: 'Traveling Healer',
        title: 'Wandering Apothecary',
        art: '🧪',
        body: 'A roaming healer offers to treat one sick traveler or sell a tonic cheap.',
        choices: [
          {
            label: `Buy 1 ${state.era.medName} (20 ${state.era.currency})`,
            action: () => {
              if (state.silver >= 20) {
                state.silver -= 20;
                state.supplies.medicine += 1;
                sfxGood();
                addLog(`Bought 1 ${state.era.medName} at a bargain.`, 'good');
              } else {
                addLog(`Not enough ${state.era.currency}.`, 'warn');
              }
            }
          },
          {
            label: 'Ask for free triage for a tired traveler (+10 Health)',
            action: () => {
              const target = livingParty().sort((a, b) => a.hp - b.hp)[0];
              if (target) {
                target.hp = clamp(target.hp + 10, 0, 100);
                sfxGood();
                addLog(`The healer patched up ${target.name} (+10 Health).`, 'good');
              }
            }
          }
        ]
      });
      return;
    }
    if (extraRoll === 8) {
      showEventDialog({
        kicker: 'Risky Shortcut',
        title: 'Local Guide Offers a Shortcut',
        art: '🧭',
        body: 'A scout claims to know a hidden mountain trail that cuts days off the route.',
        choices: [
          {
            label: 'Follow the shortcut (55% chance: +60 mi / 45%: -15 L water)',
            action: () => {
              if (Math.random() < 0.55) {
                state.miles = Math.min(getTotalMiles(), state.miles + 60);
                sfxGood();
                addLog('The shortcut worked! Gained +60 miles.', 'good');
              } else {
                state.supplies.water = Math.max(0, state.supplies.water - 15);
                sfxBad();
                addLog('Lost the trail in rocky gullies (-15 L water).', 'warn');
              }
            }
          },
          { label: 'Stick to the main road' }
        ]
      });
      return;
    }
    if (extraRoll === 9 && biome === 'desert') {
      livingParty().forEach(m => m.water = clamp((m.water ?? 100) - 6, 0, 100));
      state.morale = clamp(state.morale - 4, 0, 100);
      addLog('Chased a desert mirage! Lost morale and everyone dropped 6 Water.', 'warn');
      return;
    }

    // Lucky oasis / discovery
    if (Math.random() < 0.55) {
      const foundWater = rand(22, 42);
      state.supplies.water += foundWater;
      state.morale = clamp(state.morale + 5, 0, 100);
      sfxGood();
      addLog(`Discovered a hidden spring! Refilled +${foundWater} L of water.`, 'good');
    } else {
      const foundFood = rand(15, 28);
      state.supplies.food += foundFood;
      sfxGood();
      addLog(`Found an abandoned supply cache (+${foundFood} kg provisions).`, 'good');
    }
  }

  // ---------------- CHECK END CONDITIONS ----------------
  function checkEndConditions() {
    if (!state || state.ended) return true;
    if (livingParty().length === 0) {
      finishGame(false);
      return true;
    }
    if (state.miles >= getTotalMiles()) {
      finishGame(true);
      return true;
    }
    return false;
  }

  let rafEnd = null;
  function startEndCutscene(victory) {
    if (rafEnd) cancelAnimationFrame(rafEnd);
    const canvas = $('#end-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const sparks = Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      s: rand(2, 4),
      sp: 20 + Math.random() * 40,
      c: victory ? pick(['#fde047', '#fff7ed', '#f59e0b', '#86efac']) : '#94a3b8'
    }));

    function tick(t) {
      if (!dialogEnd.open) return;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (victory) {
        sky.addColorStop(0, '#2c5c7d');
        sky.addColorStop(0.6, '#e3b06b');
        sky.addColorStop(1, '#f7d996');
      } else {
        sky.addColorStop(0, '#181421');
        sky.addColorStop(1, '#4a3531');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun / Moon
      const sx = W * 0.5;
      const sy = victory ? Math.max(66, 130 - (t * 0.015) % 90) : 64;
      ctx.fillStyle = victory ? 'rgba(255, 244, 200, 0.28)' : 'rgba(220, 225, 240, 0.16)';
      ctx.beginPath(); ctx.arc(sx, sy, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = victory ? '#fff5c2' : '#d8dde8';
      ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();

      // Constantinople golden domes skyline (victory) or desert dunes (defeat)
      if (victory) {
        ctx.fillStyle = '#2d3b42';
        ctx.fillRect(0, 148, W, 52);
        // Domes & minarets
        ctx.fillStyle = '#3b2e21';
        [220, 320, 420].forEach((dx, i) => {
          const r = i === 1 ? 38 : 24;
          ctx.beginPath(); ctx.arc(dx, 148, r, Math.PI, 0); ctx.fill();
          ctx.fillRect(dx - r, 144, r * 2, 12);
        });
        [176, 464].forEach(mx => {
          ctx.fillRect(mx, 86, 8, 66);
          ctx.beginPath(); ctx.moveTo(mx - 2, 86); ctx.lineTo(mx + 4, 68); ctx.lineTo(mx + 10, 86); ctx.fill();
        });
      } else {
        ctx.fillStyle = '#2b201c';
        ctx.beginPath(); ctx.moveTo(0, H);
        ctx.quadraticCurveTo(160, 118, 340, 152);
        ctx.quadraticCurveTo(500, 126, W, 158);
        ctx.lineTo(W, H); ctx.fill();
      }

      // Animated particles (confetti / embers)
      sparks.forEach(p => {
        p.y += victory ? -p.sp * 0.016 : p.sp * 0.014;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
        ctx.fillStyle = p.c;
        ctx.globalAlpha = victory ? 0.85 : 0.45;
        ctx.fillRect(p.x + Math.sin(t * 0.002 + p.sp) * 6, p.y, p.s, p.s);
      });
      ctx.globalAlpha = 1;

      // Convoy silhouette crossing into the ending
      const vType = (state && state.era ? state.era.vehicle : 'camel');
      const cx = victory ? ((t * 0.04) % (W + 100)) - 50 : W * 0.5;
      drawConvoyUnit(ctx, vType, cx, 168, 0.95);

      // Cinematic caption bar
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(0, H - 30, W, 30);
      ctx.fillStyle = '#fffaf0';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        victory
          ? 'The bells of Constantinople ring out—your story across Asia is complete.'
          : 'The wind sweeps across the silent road, waiting for the next caravan.',
        W / 2, H - 11
      );

      rafEnd = requestAnimationFrame(tick);
    }
    rafEnd = requestAnimationFrame(tick);
  }

  function finishGame(victory) {
    stopTravel();
    state.ended = true;
    const survivors = livingParty().length;
    const silkBonus = state.supplies.silk * 120;
    const baseScore = victory
      ? survivors * 250 + state.silver + silkBonus + Math.round(state.supplies.food) + state.stats.crossingsPassed * 100
      : Math.round(state.miles * 0.4) + survivors * 50;
    const finalScore = Math.round(baseScore * state.era.scoreMult);

    $('#end-kicker').textContent = victory ? 'Victory Across Asia!' : 'Expedition Lost';
    $('#end-title').textContent = victory ? 'Welcome to Constantinople!' : 'The Silk Road Claimed Your Caravan';
    $('#end-summary').textContent = victory
      ? `In ${state.day} days during the ${state.era.name} (${state.era.year}), ${survivors} of 5 travelers reached the Golden Horn.`
      : `After ${state.day} days and ${Math.round(state.miles)} miles during the ${state.era.name}, your caravan perished short of Constantinople.`;

    const rosterEl = $('#end-roster');
    if (rosterEl) {
      rosterEl.innerHTML = state.party.map(m => {
        if (!m.alive) return `<span class="cond-badge cond-poor">✝ ${escapeHtml(m.name)} (${escapeHtml(m.causeOfDeath || 'Deceased')})</span>`;
        if (m.left) return `<span class="cond-badge cond-fair">🚪 ${escapeHtml(m.name)} (Left Party)</span>`;
        return `<span class="cond-badge cond-good">✅ ${escapeHtml(m.name)} (${escapeHtml(m.role)})</span>`;
      }).join('');
    }

    $('#end-scorecard').innerHTML = `
      <span>Era Difficulty Multiplier</span><strong>${state.era.scoreMult}× (${state.era.diffLabel})</strong>
      <span>Survivors</span><strong>${survivors} / 5</strong>
      <span>Days Elapsed</span><strong>${state.day} days</strong>
      <span>Distance Traveled</span><strong>${Math.round(state.miles).toLocaleString()} / ${getTotalMiles().toLocaleString()} mi</strong>
      <span>Funds Remaining</span><strong>${state.silver} ${state.era.currency}</strong>
      <span>${state.era.cargoName} Carried</span><strong>${state.supplies.silk} (+${silkBonus} pts)</strong>
      <span>Animal Pelts</span><strong>${state.supplies.pelts || 0}</strong>
      <span>Provisions Hunted</span><strong>${state.stats.foodHunted} kg</strong>
      <span>Crossings Passed</span><strong>${state.stats.crossingsPassed}</strong>
      <span>Events Faced</span><strong>${state.stats.eventsFaced}</strong>
      <span class="score-total">Final Score</span><strong class="score-total">${finalScore.toLocaleString()}</strong>
    `;

    if (victory) sfxGood();
    else sfxBad();
    if (!dialogEnd.open) dialogEnd.showModal();
    startEndCutscene(victory);
  }

  $('#end-replay-btn').addEventListener('click', () => {
    dialogEnd.close();
    screenTravel.hidden = true;
    screenTravel.classList.remove('screen-active');
    screenTitle.hidden = false;
    screenTitle.classList.add('screen-active');
    eraBadge.hidden = true;
    restartBtn.hidden = true;
    renderEraCards();
  });

  // ---------------- ARCHERY HUNTING MINI-GAME ----------------
  let huntState = null;

  $('#btn-hunt').addEventListener('click', () => {
    if (!state || state.ended || state.supplies.arrows <= 0) return;
    stopTravel();
    sfxClick();
    openHuntGame();
  });

  const huntKeys = new Set();
  const HUNT_CARRY_LIMIT = 100;

  function fireHuntShot() {
    if (!huntState || !huntState.active || huntState.arrowsLeft <= 0 || huntState.fireCd > 0) return;
    huntState.fireCd = 0.22;
    huntState.arrowsLeft -= 1;
    $('#hunt-arrows').textContent = huntState.arrowsLeft;
    sfxArrow();
    const ang = huntState.aimAngle;
    huntState.bullets.push({
      x: huntState.hx + Math.cos(ang) * 20,
      y: huntState.hy + Math.sin(ang) * 20,
      vx: Math.cos(ang) * 600,
      vy: Math.sin(ang) * 600,
      life: 1.1
    });
  }

  function bindHuntDpad(id, keyCode) {
    const el = $(id);
    if (!el) return;
    const down = (e) => { e.preventDefault(); huntKeys.add(keyCode); };
    const up = () => huntKeys.delete(keyCode);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  }
  bindHuntDpad('#h-up', 'ArrowUp');
  bindHuntDpad('#h-down', 'ArrowDown');
  bindHuntDpad('#h-left', 'ArrowLeft');
  bindHuntDpad('#h-right', 'ArrowRight');
  if ($('#h-fire')) $('#h-fire').addEventListener('pointerdown', (e) => { e.preventDefault(); fireHuntShot(); });

  document.addEventListener('keydown', (e) => {
    if (!dialogHunt.open || !huntState || !huntState.active) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) {
      e.preventDefault();
      huntKeys.add(e.code);
    } else if (e.code === 'Space') {
      e.preventDefault();
      fireHuntShot();
    }
  });
  document.addEventListener('keyup', (e) => huntKeys.delete(e.code));

  function openHuntGame() {
    const startArrows = state ? Math.min(18, state.supplies.arrows) : 18;
    const trees = [
      { x: 180, y: 120, e: '🌲', r: 24 },
      { x: 740, y: 130, e: '🌲', r: 24 },
      { x: 470, y: 95,  e: '🪨', r: 22 },
      { x: 240, y: 340, e: '🌿', r: 18 },
      { x: 690, y: 350, e: '🌲', r: 24 }
    ];
    huntState = {
      arrowsLeft: startArrows,
      timeLeft: 30,
      foodGained: 0,
      kills: 0,
      hx: 460,
      hy: 240,
      aimAngle: 0, // radians, facing right initially
      fireCd: 0,
      trees,
      targets: [],
      bullets: [],
      popups: [],
      lastTime: performance.now(),
      spawnTimer: 0.3,
      active: true
    };
    huntKeys.clear();
    $('#hunt-arrows').textContent = huntState.arrowsLeft;
    $('#hunt-time').textContent = '30s';
    $('#hunt-food').textContent = '0 / 100 kg';
    const hpEl = $('#hunt-pelts'); if (hpEl) hpEl.textContent = '0';

    if (!dialogHunt.open) dialogHunt.showModal();
    if (rafHunt) cancelAnimationFrame(rafHunt);
    rafHunt = requestAnimationFrame(huntLoop);
  }

  function endHuntGame() {
    if (!huntState || !huntState.active) return;
    huntState.active = false;
    huntKeys.clear();
    if (rafHunt) cancelAnimationFrame(rafHunt);
    if (state) {
      const startAmmo = Math.min(18, state.supplies.arrows);
      const used = Math.max(0, startAmmo - huntState.arrowsLeft);
      const hauled = Math.min(HUNT_CARRY_LIMIT, huntState.foodGained);
      const wasted = Math.max(0, huntState.foodGained - hauled);
      state.supplies.arrows = Math.max(0, state.supplies.arrows - used);
      state.supplies.food += hauled;
      state.supplies.pelts = (state.supplies.pelts || 0) + huntState.kills;
      state.stats.foodHunted += hauled;
      if (hauled > 0) {
        addLog(`🏹 Hunt complete: carried back +${hauled} kg meat & +${huntState.kills} pelt${huntState.kills === 1 ? '' : 's'}${wasted > 0 ? ` (${wasted} kg left behind—over 100 kg carry limit)` : ''}!`, 'good');
        sfxGood();
      } else {
        addLog('🏹 Hunting trip returned empty-handed.', 'warn');
      }
      renderHUD();
    }
    if (dialogHunt.open) dialogHunt.close();
  }

  $('#hunt-done-btn').addEventListener('click', endHuntGame);
  dialogHunt.addEventListener('close', () => {
    if (huntState && huntState.active) endHuntGame();
  });

  // Tap on canvas aims toward tap and fires!
  $('#hunt-canvas').addEventListener('pointerdown', (e) => {
    if (!huntState || !huntState.active) return;
    const canvas = $('#hunt-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    huntState.aimAngle = Math.atan2(y - huntState.hy, x - huntState.hx);
    fireHuntShot();
  });

  function huntLoop(now) {
    if (!huntState || !huntState.active) return;
    const dt = Math.min(0.05, (now - huntState.lastTime) / 1000);
    huntState.lastTime = now;
    huntState.fireCd = Math.max(0, huntState.fireCd - dt);
    huntState.timeLeft = Math.max(0, huntState.timeLeft - dt);
    $('#hunt-time').textContent = `${Math.ceil(huntState.timeLeft)}s`;

    // Hunter movement (classic Oregon Trail top-down clearing!)
    let mx = 0, my = 0;
    if (huntKeys.has('ArrowLeft') || huntKeys.has('KeyA')) mx -= 1;
    if (huntKeys.has('ArrowRight') || huntKeys.has('KeyD')) mx += 1;
    if (huntKeys.has('ArrowUp') || huntKeys.has('KeyW')) my -= 1;
    if (huntKeys.has('ArrowDown') || huntKeys.has('KeyS')) my += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      huntState.hx = clamp(huntState.hx + (mx / len) * 215 * dt, 34, 886);
      huntState.hy = clamp(huntState.hy + (my / len) * 215 * dt, 34, 406);
      huntState.aimAngle = Math.atan2(my, mx);
    }

    // Spawn wildlife entering from the edges
    huntState.spawnTimer -= dt;
    if (huntState.spawnTimer <= 0 && huntState.targets.length < 5) {
      const type = pick([
        { emoji: '🦌', r: 26, meat: 34, speed: 120 },
        { emoji: '🦬', r: 30, meat: 52, speed: 95 },
        { emoji: '🐇', r: 19, meat: 16, speed: 155 },
        { emoji: '🐦', r: 18, meat: 12, speed: 170 }
      ]);
      const side = rand(0, 3);
      let sx = 0, sy = 0, vx = 0, vy = 0;
      if (side === 0) { sx = -30; sy = rand(50, 390); vx = type.speed; vy = rand(-30, 30); }
      else if (side === 1) { sx = 950; sy = rand(50, 390); vx = -type.speed; vy = rand(-30, 30); }
      else if (side === 2) { sx = rand(80, 840); sy = -30; vx = rand(-40, 40); vy = type.speed * 0.8; }
      else { sx = rand(80, 840); sy = 470; vx = rand(-40, 40); vy = -type.speed * 0.8; }
      huntState.targets.push({ x: sx, y: sy, vx, vy, ...type });
      huntState.spawnTimer = rand(8, 15) / 10;
    }

    const canvas = $('#hunt-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // Classic Oregon Trail open plains clearing
    ctx.fillStyle = '#8fa362';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(122, 145, 76, 0.5)';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath(); ctx.ellipse((i * 110 + 40) % W, (i * 83 + 50) % H, 65, 32, 0.2, 0, Math.PI * 2); ctx.fill();
    }

    // Trees & boulders
    ctx.font = '38px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    huntState.trees.forEach(tr => ctx.fillText(tr.e, tr.x, tr.y));

    // Bullets
    huntState.bullets = huntState.bullets.filter(b => {
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill();
      let hit = false;
      for (let i = huntState.targets.length - 1; i >= 0; i--) {
        const t = huntState.targets[i];
        if (Math.hypot(b.x - t.x, b.y - t.y) <= t.r + 8) {
          huntState.foodGained += t.meat;
          huntState.kills += 1;
          huntState.popups.push({ x: t.x, y: t.y, text: `+${t.meat} kg · +1 pelt`, life: 0.9 });
          huntState.targets.splice(i, 1);
          const hauled = Math.min(HUNT_CARRY_LIMIT, huntState.foodGained);
          $('#hunt-food').textContent = `${hauled} / ${HUNT_CARRY_LIMIT} kg`;
          const hpEl = $('#hunt-pelts'); if (hpEl) hpEl.textContent = huntState.kills;
          sfxHit();
          hit = true;
          break;
        }
      }
      return !hit && b.life > 0 && b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20;
    });

    // Animals
    ctx.font = '40px serif';
    huntState.targets = huntState.targets.filter(t => {
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.vx > 0) ctx.scale(-1, 1);
      ctx.fillText(t.emoji, 0, 0);
      ctx.restore();
      return t.x > -70 && t.x < W + 70 && t.y > -70 && t.y < H + 70;
    });

    // Hunter + aim sightline
    ctx.strokeStyle = 'rgba(255, 250, 220, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(huntState.hx, huntState.hy);
    ctx.lineTo(huntState.hx + Math.cos(huntState.aimAngle) * 58, huntState.hy + Math.sin(huntState.aimAngle) * 58);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '42px serif';
    ctx.fillText('🤠', huntState.hx, huntState.hy);

    // Popups
    ctx.font = 'bold 16px sans-serif';
    huntState.popups = huntState.popups.filter(p => {
      p.life -= dt; p.y -= 28 * dt;
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = '#fff9c4';
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
      return p.life > 0;
    });

    if (huntState.timeLeft <= 0) {
      endHuntGame();
      return;
    }
    rafHunt = requestAnimationFrame(huntLoop);
  }

  // ---------------- ANIMATED PARALLAX CANVAS (TITLE & TRAVEL) ----------------
  const BIOME_PALETTES = {
    loess:    { skyTop: '#7ea8be', skyBot: '#f0d8a8', far: '#b3956f', mid: '#c49d61', ground: '#b08647' },
    river:    { skyTop: '#7da5b8', skyBot: '#e8d7b8', far: '#7e9096', mid: '#8c9c78', ground: '#a68d60', water: '#4a7b8c' },
    desert:   { skyTop: '#5c7c99', skyBot: '#f4c77b', far: '#cf9351', mid: '#d9a15b', ground: '#c4863d' },
    oasis:    { skyTop: '#64a2b8', skyBot: '#f3dfb2', far: '#c89b66', mid: '#6f9664', ground: '#b8945e' },
    mountain: { skyTop: '#4c6582', skyBot: '#d9e3ea', far: '#8ea2b5', mid: '#677c8f', ground: '#8c969e', snow: true },
    city:     { skyTop: '#5e88a8', skyBot: '#f2d09c', far: '#9e8d79', mid: '#7d8f69', ground: '#a8906a' },
    steppe:   { skyTop: '#789cb3', skyBot: '#e5d4a6', far: '#8f8973', mid: '#9e975e', ground: '#877f4c' },
    sea:      { skyTop: '#4a7da3', skyBot: '#f5cfa0', far: '#7e96a8', mid: '#5a829c', ground: '#9c8664', water: '#2c5c7d' }
  };

  function drawScene(canvas, biome, weather, moving, time) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const eraId = (state && state.era ? state.era.id : selectedEraId) || 'silk_road';
    const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.desert;
    const offset = moving ? time * 0.045 : time * 0.008;

    // Era-distinct sky override for unforgettable visual identity
    const eraSky = {
      silk_road:   { top: pal.skyTop,  bot: pal.skyBot,  sun: '#fff1c1' },
      crusade:     { top: '#5a4348',   bot: '#e3b58f',   sun: '#ffe3b3' },
      pre_modern:  { top: '#4f5d6b',   bot: '#edd095',   sun: '#ffefc2' },
      modern:      { top: '#2f587d',   bot: '#cbdce8',   sun: '#fff8dc' },
      post_modern: { top: '#26143d',   bot: '#c97b38',   sun: '#ffba52' }
    }[eraId] || { top: pal.skyTop, bot: pal.skyBot, sun: '#fff1c1' };

    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    sky.addColorStop(0, eraSky.top);
    sky.addColorStop(1, eraSky.bot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun / hazy disc
    const sunX = W * 0.78;
    const sunY = H * 0.28;
    ctx.fillStyle = eraId === 'post_modern' ? 'rgba(255, 186, 82, 0.28)' : 'rgba(255, 240, 195, 0.28)';
    ctx.beginPath(); ctx.arc(sunX, sunY, eraId === 'post_modern' ? 54 : 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = eraSky.sun;
    ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();

    // Post-modern drifting drones in the sky
    if (eraId === 'post_modern') {
      ctx.fillStyle = '#1b0f2c';
      for (let i = 0; i < 3; i++) {
        const dx = ((i * 260 - time * 0.06) % (W + 80) + W + 80) % (W + 80) - 40;
        const dy = 52 + i * 24 + Math.sin(time * 0.004 + i) * 7;
        ctx.fillRect(dx - 8, dy - 2, 16, 4);
        ctx.fillStyle = '#ff6b4a';
        ctx.fillRect(dx - 1, dy + 2, 3, 2);
        ctx.fillStyle = '#1b0f2c';
      }
    }

    // Far mountains / dunes
    ctx.fillStyle = eraId === 'post_modern' ? '#43285e' : pal.far;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 40; x += 40) {
      const wx = x + offset * 0.35;
      const peak = biome === 'mountain'
        ? Math.abs(Math.sin(wx * 0.009)) * 78 + 18
        : Math.sin(wx * 0.008) * 28 + Math.cos(wx * 0.015) * 14 + 34;
      ctx.lineTo(x, H * 0.62 - peak);
    }
    ctx.lineTo(W, H);
    ctx.fill();

    // Era background silhouettes (pagoda / castle / fort / skyline / ruined towers)
    for (let i = 0; i < 3; i++) {
      const lx = ((i * 290 - (offset * 0.55) % 290) + W + 120) % (W + 120) - 60;
      const ly = H * 0.64;
      if (eraId === 'silk_road') {
        ctx.fillStyle = 'rgba(43, 33, 24, 0.25)';
        ctx.fillRect(lx - 8, ly - 24, 16, 28);
        ctx.fillRect(lx - 14, ly - 16, 28, 4);
        ctx.fillRect(lx - 11, ly - 26, 22, 4);
      } else if (eraId === 'crusade') {
        ctx.fillStyle = 'rgba(56, 30, 32, 0.38)';
        ctx.fillRect(lx - 16, ly - 28, 32, 32);
        ctx.fillRect(lx - 20, ly - 38, 10, 14);
        ctx.fillRect(lx + 10, ly - 38, 10, 14);
        ctx.fillStyle = '#8f2d26';
        ctx.fillRect(lx + 15, ly - 52, 8, 5);
      } else if (eraId === 'pre_modern') {
        ctx.fillStyle = 'rgba(72, 48, 22, 0.32)';
        ctx.beginPath(); ctx.arc(lx, ly - 16, 16, Math.PI, 0); ctx.fill();
        ctx.fillRect(lx - 22, ly - 16, 44, 20);
      } else if (eraId === 'modern') {
        ctx.fillStyle = 'rgba(30, 48, 68, 0.32)';
        ctx.fillRect(lx - 1, ly - 36, 2, 42);
        ctx.fillRect(lx - 9, ly - 30, 18, 2);
      } else if (eraId === 'post_modern') {
        ctx.fillStyle = 'rgba(28, 14, 46, 0.65)';
        ctx.fillRect(lx - 12, ly - 48, 18, 52);
        ctx.fillRect(lx + 8, ly - 30, 14, 34);
        ctx.fillStyle = 'rgba(255, 196, 86, 0.45)';
        ctx.fillRect(lx - 8, ly - 38, 3, 4);
        ctx.fillRect(lx - 2, ly - 26, 3, 4);
      }
    }

    // Snow caps for mountains
    if (pal.snow) {
      ctx.fillStyle = 'rgba(248, 251, 255, 0.72)';
      for (let x = 0; x <= W; x += 90) {
        const py = H * 0.42 + Math.sin(x * 0.03 + offset * 0.01) * 12;
        ctx.beginPath();
        ctx.moveTo(x, py);
        ctx.lineTo(x - 16, py + 24);
        ctx.lineTo(x + 16, py + 24);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Mid rolling hills
    ctx.fillStyle = eraId === 'post_modern' ? '#361f4d' : pal.mid;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 30; x += 30) {
      const wx = x + offset * 0.75;
      const y = H * 0.72 - Math.sin(wx * 0.011) * 16 - Math.cos(wx * 0.022) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.fill();

    // River / Sea band if present
    if (pal.water) {
      ctx.fillStyle = pal.water;
      ctx.fillRect(0, H * 0.74, W, 22);
    }

    // Foreground trail / asphalt highway by era
    ctx.fillStyle = eraId === 'modern' ? '#4a525c' : eraId === 'post_modern' ? '#2c2238' : pal.ground;
    ctx.fillRect(0, H * 0.78, W, H * 0.22);

    // Road lane dashes / trail markers
    ctx.fillStyle = eraId === 'modern'
      ? 'rgba(255, 215, 90, 0.72)'
      : eraId === 'post_modern'
        ? 'rgba(209, 135, 31, 0.5)'
        : 'rgba(43, 33, 24, 0.14)';
    for (let i = 0; i < 16; i++) {
      const dx = ((i * 68 - (offset * 2.2) % 68) + W) % (W + 68) - 34;
      ctx.fillRect(dx, H * 0.86, 28, eraId === 'modern' ? 4 : 3);
    }

    // Era-appropriate convoy silhouettes
    const bob = moving ? Math.sin(time * 0.012) * 2.2 : 0;
    const baseY = H * 0.785;
    const vehicle = (state && state.era ? state.era.vehicle : ERAS[selectedEraId].vehicle) || 'camel';
    drawConvoyUnit(ctx, vehicle, W * 0.34, baseY + bob, 1.0);
    drawConvoyUnit(ctx, vehicle, W * 0.23, baseY - bob * 0.7, 0.92);
    if (vehicle === 'camel' || vehicle === 'wagon') {
      drawConvoyUnit(ctx, vehicle, W * 0.14, baseY + bob * 0.6, 0.86);
    }

    // Weather particles
    if (weather === 'Sandstorm' || weather === 'Blizzard' || weather === 'Heavy Rain') {
      ctx.fillStyle = weather === 'Sandstorm'
        ? 'rgba(215, 165, 92, 0.45)'
        : weather === 'Blizzard'
          ? 'rgba(255, 255, 255, 0.72)'
          : 'rgba(180, 210, 235, 0.55)';
      if (particles.length === 0) {
        for (let i = 0; i < 65; i++) particles.push({ x: Math.random() * W, y: Math.random() * H, s: rand(2, 5) });
      }
      particles.forEach(p => {
        p.x -= (weather === 'Sandstorm' ? 6 : weather === 'Blizzard' ? 3.5 : 1.5);
        p.y += (weather === 'Heavy Rain' ? 6 : weather === 'Blizzard' ? 2.2 : 0.4);
        if (p.x < 0) p.x = W;
        if (p.y > H) p.y = 0;
        if (weather === 'Heavy Rain') ctx.fillRect(p.x, p.y, 1.5, 11);
        else ctx.fillRect(p.x, p.y, p.s, p.s);
      });
      if (weather === 'Sandstorm') {
        ctx.fillStyle = 'rgba(196, 134, 61, 0.24)';
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  function drawConvoyUnit(ctx, type, x, groundY, scale) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2b2118';

    if (type === 'camel') {
      ctx.beginPath(); ctx.ellipse(0, -18, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-5, -26, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -26, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(12, -32, 5, 16);
      ctx.beginPath(); ctx.ellipse(19, -32, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-10, -12, 3, 14); ctx.fillRect(-3, -12, 3, 14);
      ctx.fillRect(5, -12, 3, 14); ctx.fillRect(11, -12, 3, 14);
      ctx.fillStyle = '#9f3e24';
      ctx.fillRect(-10, -34, 21, 7);
    } else if (type === 'wagon' || type === 'coach') {
      // Wooden wagon / coach with canopy
      ctx.fillStyle = type === 'coach' ? '#3d2a1b' : '#4a3525';
      ctx.fillRect(-20, -24, 38, 14);
      ctx.fillStyle = type === 'coach' ? '#b88424' : '#efe3c8';
      ctx.beginPath();
      ctx.arc(-1, -24, 19, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#2b2118';
      ctx.beginPath(); ctx.arc(-11, -6, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, -6, 7, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'truck') {
      // Overland cargo truck
      ctx.fillStyle = '#1d4e89';
      ctx.fillRect(-24, -29, 30, 19);
      ctx.fillStyle = '#2b2118';
      ctx.fillRect(6, -23, 16, 13);
      ctx.fillStyle = '#d9e8f5';
      ctx.fillRect(12, -21, 8, 6);
      ctx.fillStyle = '#1d1712';
      ctx.beginPath(); ctx.arc(-14, -6, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14, -6, 7, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'rover') {
      // Post-modern armored solar rover
      ctx.fillStyle = '#47226a';
      ctx.beginPath();
      ctx.moveTo(-26, -12); ctx.lineTo(-22, -26); ctx.lineTo(14, -28); ctx.lineTo(26, -15); ctx.lineTo(24, -10);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0c46c';
      ctx.fillRect(4, -23, 12, 5);
      ctx.fillStyle = '#2b2118';
      ctx.beginPath(); ctx.arc(-15, -6, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -6, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(15, -6, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function startTitleLoop() {
    const titleCanvas = $('#title-canvas');
    const splashCanvas = $('#splash-canvas');
    function tick(t) {
      if (screenSplash && !screenSplash.hidden && splashCanvas) {
        drawScene(splashCanvas, 'desert', 'Clear', true, t);
      }
      if (!screenTitle.hidden && titleCanvas) {
        drawScene(titleCanvas, 'desert', 'Clear', true, t);
      }
      rafTitle = requestAnimationFrame(tick);
    }
    rafTitle = requestAnimationFrame(tick);
  }

  function startTravelLoop() {
    if (rafTravel) cancelAnimationFrame(rafTravel);
    const canvas = $('#travel-canvas');
    function tick(t) {
      if (state && !screenTravel.hidden) {
        const seg = currentSegment();
        drawScene(canvas, seg.stop.biome, state.weather, state.traveling, t);
      }
      rafTravel = requestAnimationFrame(tick);
    }
    rafTravel = requestAnimationFrame(tick);
  }

  // ---------------- SILK ROAD TETRIS MINI-GAME ----------------
  const T_COLS = 10, T_ROWS = 20, T_SIZE = 26;
  const T_COLORS = [null, '#22a07a', '#c98a1c', '#9e2a2b', '#1d4e89', '#6d28d9', '#d97706', '#0d9488'];
  const T_SHAPES = [
    null,
    [[1,1,1,1]],
    [[2,2],[2,2]],
    [[0,3,0],[3,3,3]],
    [[4,0,0],[4,4,4]],
    [[0,0,5],[5,5,5]],
    [[0,6,6],[6,6,0]],
    [[7,7,0],[0,7,7]]
  ];
  let tetris = null;
  let rafTetris = null;

  function openTetrisGame(rescueMode = false) {
    if (state) stopTravel();
    const board = Array.from({ length: T_ROWS }, () => Array(T_COLS).fill(0));
    tetris = {
      board,
      piece: null,
      px: 3, py: 0,
      score: 0,
      lines: 0,
      level: 1,
      dropTimer: 0,
      lastTime: performance.now(),
      over: false,
      active: true,
      rescueMode: Boolean(rescueMode)
    };
    $('#tetris-title').textContent = rescueMode ? 'Tetris: Repack to Save Cargo!' : 'Silk Road Tetris';
    spawnTetrisPiece();
    updateTetrisHud();
    if (!dialogTetris.open) dialogTetris.showModal();
    if (rafTetris) cancelAnimationFrame(rafTetris);
    rafTetris = requestAnimationFrame(tetrisLoop);
  }

  function spawnTetrisPiece() {
    const id = rand(1, 7);
    const shape = T_SHAPES[id].map(row => [...row]);
    tetris.piece = shape;
    tetris.px = Math.floor((T_COLS - shape[0].length) / 2);
    tetris.py = 0;
    if (tetrisCollides(tetris.px, tetris.py, tetris.piece)) {
      tetris.over = true;
      sfxBad();
    }
  }

  function tetrisCollides(nx, ny, shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const bx = nx + c, by = ny + r;
        if (bx < 0 || bx >= T_COLS || by >= T_ROWS) return true;
        if (by >= 0 && tetris.board[by][bx]) return true;
      }
    }
    return false;
  }

  function rotateMatrix(mat) {
    const rows = mat.length, cols = mat[0].length;
    const out = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out[c][rows - 1 - r] = mat[r][c];
      }
    }
    return out;
  }

  function tetrisMove(dx) {
    if (!tetris || !tetris.active || tetris.over) return;
    if (!tetrisCollides(tetris.px + dx, tetris.py, tetris.piece)) tetris.px += dx;
  }

  function tetrisRotate() {
    if (!tetris || !tetris.active || tetris.over) return;
    const rot = rotateMatrix(tetris.piece);
    if (!tetrisCollides(tetris.px, tetris.py, rot)) tetris.piece = rot;
    else if (!tetrisCollides(tetris.px - 1, tetris.py, rot)) { tetris.px -= 1; tetris.piece = rot; }
    else if (!tetrisCollides(tetris.px + 1, tetris.py, rot)) { tetris.px += 1; tetris.piece = rot; }
  }

  function tetrisSoftDrop() {
    if (!tetris || !tetris.active || tetris.over) return;
    if (!tetrisCollides(tetris.px, tetris.py + 1, tetris.piece)) {
      tetris.py += 1;
    } else {
      lockTetrisPiece();
    }
  }

  function tetrisHardDrop() {
    if (!tetris || !tetris.active || tetris.over) return;
    while (!tetrisCollides(tetris.px, tetris.py + 1, tetris.piece)) tetris.py += 1;
    lockTetrisPiece();
    sfxClick();
  }

  function lockTetrisPiece() {
    const p = tetris.piece;
    for (let r = 0; r < p.length; r++) {
      for (let c = 0; c < p[r].length; c++) {
        if (p[r][c] && tetris.py + r >= 0) {
          tetris.board[tetris.py + r][tetris.px + c] = p[r][c];
        }
      }
    }
    let cleared = 0;
    for (let r = T_ROWS - 1; r >= 0; r--) {
      if (tetris.board[r].every(cell => cell !== 0)) {
        tetris.board.splice(r, 1);
        tetris.board.unshift(Array(T_COLS).fill(0));
        cleared++;
        r++;
      }
    }
    if (cleared > 0) {
      const pts = [0, 100, 300, 500, 800][cleared] || 800;
      tetris.score += pts * tetris.level;
      tetris.lines += cleared;
      tetris.level = 1 + Math.floor(tetris.lines / 5);
      sfxGood();
    }
    updateTetrisHud();
    spawnTetrisPiece();
  }

  function updateTetrisHud() {
    $('#tetris-score').textContent = tetris.score;
    $('#tetris-lines').textContent = tetris.lines;
    $('#tetris-level').textContent = tetris.level;
  }

  function endTetrisGame() {
    if (!tetris || !tetris.active) return;
    tetris.active = false;
    if (rafTetris) cancelAnimationFrame(rafTetris);
    if (state) {
      if (tetris.rescueMode) {
        if (tetris.lines >= 1) {
          state.repackBonus = (state.repackBonus || 0) + 45;
          state.warnedOverflow = false;
          state.morale = clamp(state.morale + 6, 0, 100);
    if (state.supplies.animals > 0) {
      state.animalHealth = clamp((state.animalHealth ?? 100) + 22, 0, 100);
    }
          sfxGood();
          addLog(`🧱 Repacked your caravan in Tetris (${tetris.lines} line${tetris.lines === 1 ? '' : 's'} cleared) — SAVED ALL ITEMS (+45 kg capacity)!`, 'good');
        } else {
          state.supplies.food = Math.max(0, state.supplies.food - 15);
          state.supplies.water = Math.max(0, state.supplies.water - 10);
          sfxBad();
          addLog('🧱 No lines cleared in Tetris! Lost 15 kg food & 10 L water from the overflow.', 'bad');
        }
      } else if (tetris.lines > 0) {
        const bonusSilver = tetris.lines * 10;
        state.silver += bonusSilver;
        state.morale = clamp(state.morale + Math.min(12, tetris.lines * 2), 0, 100);
        addLog(`🧱 Silk Road Tetris: cleared ${tetris.lines} line${tetris.lines === 1 ? '' : 's'} (+${bonusSilver} ${state.era.currency} & morale boost)!`, 'good');
      }
      renderHUD();
    }
    if (dialogTetris.open) dialogTetris.close();
  }

  function tetrisLoop(now) {
    if (!tetris || !tetris.active) return;
    const dt = Math.min(0.05, (now - tetris.lastTime) / 1000);
    tetris.lastTime = now;

    if (!tetris.over) {
      tetris.dropTimer += dt;
      const dropInterval = Math.max(0.14, 0.72 - (tetris.level - 1) * 0.08);
      if (tetris.dropTimer >= dropInterval) {
        tetris.dropTimer = 0;
        tetrisSoftDrop();
      }
    }

    const canvas = $('#tetris-canvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1c1612';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(203, 183, 150, 0.08)';
    for (let x = 0; x <= T_COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * T_SIZE, 0); ctx.lineTo(x * T_SIZE, T_ROWS * T_SIZE); ctx.stroke();
    }
    for (let y = 0; y <= T_ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * T_SIZE); ctx.lineTo(T_COLS * T_SIZE, y * T_SIZE); ctx.stroke();
    }

    // Locked blocks
    for (let r = 0; r < T_ROWS; r++) {
      for (let c = 0; c < T_COLS; c++) {
        const val = tetris.board[r][c];
        if (!val) continue;
        ctx.fillStyle = T_COLORS[val];
        ctx.fillRect(c * T_SIZE + 1, r * T_SIZE + 1, T_SIZE - 2, T_SIZE - 2);
      }
    }

    // Active piece
    if (tetris.piece) {
      for (let r = 0; r < tetris.piece.length; r++) {
        for (let c = 0; c < tetris.piece[r].length; c++) {
          const val = tetris.piece[r][c];
          if (!val) continue;
          ctx.fillStyle = T_COLORS[val];
          ctx.fillRect((tetris.px + c) * T_SIZE + 1, (tetris.py + r) * T_SIZE + 1, T_SIZE - 2, T_SIZE - 2);
        }
      }
    }

    if (tetris.over) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 190, canvas.width, 100);
      ctx.fillStyle = '#fffaf0';
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, 232);
      ctx.font = '14px sans-serif';
      ctx.fillText(`Score: ${tetris.score}`, canvas.width / 2, 260);
    }

    rafTetris = requestAnimationFrame(tetrisLoop);
  }

  $('#t-left').addEventListener('click', () => tetrisMove(-1));
  $('#t-right').addEventListener('click', () => tetrisMove(1));
  $('#t-rotate').addEventListener('click', () => tetrisRotate());
  $('#t-down').addEventListener('click', () => tetrisSoftDrop());
  $('#t-drop').addEventListener('click', () => tetrisHardDrop());
  $('#tetris-restart-btn').addEventListener('click', () => openTetrisGame(tetris ? tetris.rescueMode : false));
  $('#tetris-done-btn').addEventListener('click', endTetrisGame);
  dialogTetris.addEventListener('close', () => {
    if (tetris && tetris.active) endTetrisGame();
  });

  document.addEventListener('keydown', (e) => {
    if (!dialogTetris.open || !tetris || !tetris.active || tetris.over) return;
    if (e.code === 'ArrowLeft') { e.preventDefault(); tetrisMove(-1); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); tetrisMove(1); }
    else if (e.code === 'ArrowUp') { e.preventDefault(); tetrisRotate(); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); tetrisSoftDrop(); }
    else if (e.code === 'Space') { e.preventDefault(); tetrisHardDrop(); }
  });

  // In-game Tetris button
  $('#btn-tetris').addEventListener('click', () => {
    sfxClick();
    openTetrisGame();
  });

  // Lobby Arcade Minigame Buttons (play anytime before starting!)
  $('#lobby-hunt-btn').addEventListener('click', () => { sfxClick(); openHuntGame(); });
  $('#lobby-mine-btn').addEventListener('click', () => { sfxClick(); openMineGame(); });
  $('#lobby-wolf-btn').addEventListener('click', () => { sfxClick(); openWolfGame(); });
  $('#lobby-tetris-btn').addEventListener('click', () => { sfxClick(); openTetrisGame(false); });
  $('#lobby-bandit-btn').addEventListener('click', () => { sfxClick(); openBanditGame(); });
  $('#btn-bandit').addEventListener('click', () => { sfxClick(); openBanditGame(); });

  // ---------------- BANDIT CAPTURE HOUSE MINI-GAME (Procedural, Armed LOS, Traps) ----------------
  let banditState = null;
  let rafBandit = null;
  const banditKeys = new Set();
  let HOUSE_WALLS = [];

  function generateRandomHouse() {
    const walls = [
      { x: 20,  y: 20,  w: 880, h: 16 },
      { x: 20,  y: 404, w: 880, h: 16 },
      { x: 20,  y: 20,  w: 16,  h: 400 },
      { x: 884, y: 20,  w: 16,  h: 400 }
    ];
    // 2 random vertical dividers with wide doorways
    const vx1 = rand(250, 340);
    const vx2 = rand(560, 660);
    const d1y = rand(90, 250);
    const d2y = rand(90, 250);
    walls.push({ x: vx1, y: 36, w: 14, h: d1y - 36 });
    walls.push({ x: vx1, y: d1y + 96, w: 14, h: 404 - (d1y + 96) });
    walls.push({ x: vx2, y: 36, w: 14, h: d2y - 36 });
    walls.push({ x: vx2, y: d2y + 96, w: 14, h: 404 - (d2y + 96) });
    // 1 random horizontal divider in center room with doorway
    const hy = rand(165, 255);
    const dx = rand(vx1 + 45, vx2 - 125);
    walls.push({ x: vx1 + 14, y: hy, w: dx - (vx1 + 14), h: 14 });
    walls.push({ x: dx + 86, y: hy, w: vx2 - (dx + 86), h: 14 });
    return walls;
  }

  function hitsHouseWall(x, y, r) {
    return HOUSE_WALLS.some(w =>
      x + r > w.x && x - r < w.x + w.w &&
      y + r > w.y && y - r < w.y + w.h
    );
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    const steps = 22;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      if (hitsHouseWall(sx, sy, 2)) return false;
    }
    return true;
  }

  function dropBanditTrap() {
    if (!banditState || !banditState.active || banditState.caught) return;
    if (banditState.trapsLeft <= 0) return;
    banditState.trapsLeft -= 1;
    if (state) state.supplies.traps = Math.max(0, (state.supplies.traps || 0) - 1);
    banditState.traps.push({ x: banditState.officer.x, y: banditState.officer.y, r: 22, used: false });
    $('#bandit-traps').textContent = banditState.trapsLeft;
    playTone(280, 0.08, 'square', 0.05);
  }

  function openBanditGame() {
    if (state) stopTravel();
    HOUSE_WALLS = generateRandomHouse();
    const randTime = rand(17, 30);
    const startTraps = state ? (state.supplies.traps || 0) : 2;
    banditState = {
      active: true,
      caught: false,
      timeLeft: randTime,
      trapsLeft: startTraps,
      traps: [],
      shots: [],
      shootCd: 0.9,
      freezeTimer: 0,
      hitsTaken: 0,
      officer: { x: 100, y: rand(100, 340), r: 18, speed: 240 },
      bandit:  { x: 780, y: rand(100, 340), r: 18, speed: 190, targetX: 740, targetY: 140, retarget: 0 },
      tapTarget: null,
      lastTime: performance.now()
    };
    $('#bandit-time').textContent = `${randTime}s`;
    $('#bandit-traps').textContent = startTraps;
    $('#bandit-status').textContent = 'Chasing!';
    if (!dialogBandit.open) dialogBandit.showModal();
    if (rafBandit) cancelAnimationFrame(rafBandit);
    rafBandit = requestAnimationFrame(banditLoop);
  }

  function endBanditGame(caught) {
    if (!banditState || !banditState.active) return;
    banditState.active = false;
    if (rafBandit) cancelAnimationFrame(rafBandit);
    banditKeys.clear();

    if (state) {
      if (caught) {
        state.silver += 90;
        state.morale = clamp(state.morale + 10, 0, 100);
        sfxGood();
        addLog(`👮 Captured the armed bandit by hand! Reward: +90 ${state.era.currency} and +10 Morale!${banditState.hitsTaken ? ` (Took ${banditState.hitsTaken} shot${banditState.hitsTaken === 1 ? '' : 's'})` : ''}`, 'good');
      } else {
        sfxBad();
        addLog('🦹 The armed bandit escaped the house.', 'warn');
      }
      renderHUD();
    }
    if (dialogBandit.open) dialogBandit.close();
  }

  $('#bandit-done-btn').addEventListener('click', () => endBanditGame(Boolean(banditState && banditState.caught)));
  if ($('#b-trap')) $('#b-trap').addEventListener('click', dropBanditTrap);
  dialogBandit.addEventListener('close', () => {
    if (banditState && banditState.active) endBanditGame(Boolean(banditState.caught));
  });

  $('#bandit-canvas').addEventListener('pointerdown', (e) => {
    if (!banditState || !banditState.active || banditState.caught) return;
    const canvas = $('#bandit-canvas');
    const rect = canvas.getBoundingClientRect();
    banditState.tapTarget = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
  });

  document.addEventListener('keydown', (e) => {
    if (!dialogBandit.open || !banditState || !banditState.active) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) {
      e.preventDefault();
      banditKeys.add(e.code);
      banditState.tapTarget = null;
    } else if (e.code === 'KeyT' || e.code === 'Space') {
      e.preventDefault();
      dropBanditTrap();
    }
  });
  document.addEventListener('keyup', (e) => banditKeys.delete(e.code));

  const bindDpad = (id, keyCode) => {
    const el = $(id);
    if (!el) return;
    const down = (e) => { e.preventDefault(); banditKeys.add(keyCode); if (banditState) banditState.tapTarget = null; };
    const up = () => banditKeys.delete(keyCode);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  };
  bindDpad('#b-up', 'ArrowUp');
  bindDpad('#b-down', 'ArrowDown');
  bindDpad('#b-left', 'ArrowLeft');
  bindDpad('#b-right', 'ArrowRight');

  function moveWithWalls(ent, dx, dy) {
    if (!hitsHouseWall(ent.x + dx, ent.y, ent.r)) ent.x += dx;
    if (!hitsHouseWall(ent.x, ent.y + dy, ent.r)) ent.y += dy;
  }

  function banditLoop(now) {
    if (!banditState || !banditState.active) return;
    const dt = Math.min(0.05, (now - banditState.lastTime) / 1000);
    banditState.lastTime = now;

    const o = banditState.officer;
    const b = banditState.bandit;

    if (!banditState.caught) {
      banditState.timeLeft = Math.max(0, banditState.timeLeft - dt);
      banditState.shootCd = Math.max(0, banditState.shootCd - dt);
      banditState.freezeTimer = Math.max(0, banditState.freezeTimer - dt);
      $('#bandit-time').textContent = `${Math.ceil(banditState.timeLeft)}s`;

      // Officer movement
      let mx = 0, my = 0;
      if (banditKeys.has('ArrowLeft') || banditKeys.has('KeyA')) mx -= 1;
      if (banditKeys.has('ArrowRight') || banditKeys.has('KeyD')) mx += 1;
      if (banditKeys.has('ArrowUp') || banditKeys.has('KeyW')) my -= 1;
      if (banditKeys.has('ArrowDown') || banditKeys.has('KeyS')) my += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        moveWithWalls(o, (mx / len) * o.speed * dt, (my / len) * o.speed * dt);
      } else if (banditState.tapTarget) {
        const dx = banditState.tapTarget.x - o.x;
        const dy = banditState.tapTarget.y - o.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) moveWithWalls(o, (dx / dist) * o.speed * dt, (dy / dist) * o.speed * dt);
        else banditState.tapTarget = null;
      }

      // Bandit movement (frozen when caught in a rope/trap!)
      if (banditState.freezeTimer <= 0) {
        b.retarget -= dt;
        if (b.retarget <= 0 || Math.hypot(b.targetX - b.x, b.targetY - b.y) < 28) {
          const spots = [
            { x: 120, y: 100 }, { x: 120, y: 340 },
            { x: 460, y: 100 }, { x: 460, y: 330 },
            { x: 780, y: 100 }, { x: 780, y: 340 }
          ];
          spots.sort((a, c) => Math.hypot(c.x - o.x, c.y - o.y) - Math.hypot(a.x - o.x, a.y - o.y));
          const pickSpot = Math.random() < 0.7 ? spots[0] : pick(spots);
          b.targetX = pickSpot.x + rand(-25, 25);
          b.targetY = pickSpot.y + rand(-20, 20);
          b.retarget = 1.4;
        }
        const bdx = b.targetX - b.x, bdy = b.targetY - b.y;
        const bdist = Math.hypot(bdx, bdy) || 1;
        moveWithWalls(b, (bdx / bdist) * b.speed * dt, (bdy / bdist) * b.speed * dt);
      }

      // Trap collision freezes bandit for 4 seconds!
      banditState.traps.forEach(tr => {
        if (!tr.used && Math.hypot(tr.x - b.x, tr.y - b.y) < tr.r + b.r) {
          tr.used = true;
          banditState.freezeTimer = 4.0;
          $('#bandit-status').textContent = 'TRAPPED! Go tag them!';
          sfxGood();
        }
      });

      // Bandit shoots weapon when officer enters LINE OF SIGHT!
      const los = hasLineOfSight(b.x, b.y, o.x, o.y);
      if (los && banditState.freezeTimer <= 0 && banditState.shootCd <= 0) {
        banditState.shootCd = 1.25;
        const ang = Math.atan2(o.y - b.y, o.x - b.x);
        banditState.shots.push({ x: b.x, y: b.y, vx: Math.cos(ang) * 430, vy: Math.sin(ang) * 430 });
        playTone(190, 0.09, 'sawtooth', 0.06);
      }

      // Shots collide with walls or hurt officer (linked to real party Health & Stamina!)
      banditState.shots = banditState.shots.filter(sh => {
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        if (hitsHouseWall(sh.x, sh.y, 4)) return false;
        if (Math.hypot(sh.x - o.x, sh.y - o.y) < o.r + 5) {
          banditState.hitsTaken += 1;
          sfxBad();
          $('#bandit-status').textContent = 'HIT! Use cover!';
          if (state) {
            const victim = getActiveGuide() || pick(livingParty());
            if (victim) {
              victim.hp = clamp(victim.hp - 12, 1, 100);
              victim.stamina = clamp((victim.stamina ?? 100) - 10, 0, 100);
              if (!victim.ailment && Math.random() < 0.45) {
                victim.ailment = 'Gunshot Wound';
                victim.daysSick = 0;
              }
              addLog(`💥 Bandit shot grazed ${victim.name} (-12 Health, -10 Stamina)!`, 'bad');
            }
          }
          return false;
        }
        return sh.x > 0 && sh.x < 920 && sh.y > 0 && sh.y < 440;
      });

      // Capture STRICTLY by touching the bandit!
      if (Math.hypot(o.x - b.x, o.y - b.y) <= o.r + b.r + 2) {
        banditState.caught = true;
        $('#bandit-status').textContent = 'CAPTURED! 🎉';
        sfxGood();
        setTimeout(() => endBanditGame(true), 800);
      } else if (banditState.timeLeft <= 0) {
        $('#bandit-status').textContent = 'ESCAPED!';
        endBanditGame(false);
        return;
      }
    }

    // Draw house floorplan
    const canvas = $('#bandit-canvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e8dcc6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle floor tiles
    ctx.strokeStyle = 'rgba(130, 108, 82, 0.16)';
    for (let x = 36; x < 884; x += 48) { ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x, 404); ctx.stroke(); }

    // Walls
    ctx.fillStyle = '#3b2e21';
    HOUSE_WALLS.forEach(w => ctx.fillRect(w.x, w.y, w.w, w.h));

    // Line-of-sight warning beam
    if (!banditState.caught && banditState.freezeTimer <= 0 && hasLineOfSight(b.x, b.y, o.x, o.y)) {
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(o.x, o.y); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Traps
    ctx.font = '26px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    banditState.traps.forEach(tr => {
      if (!tr.used) ctx.fillText('🪤', tr.x, tr.y);
    });

    // Shots
    banditState.shots.forEach(sh => {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 5, 0, Math.PI * 2); ctx.fill();
    });

    // Characters
    ctx.font = '36px serif';
    ctx.fillText('🦹', b.x, b.y);
    ctx.fillText('👮', o.x, o.y);
    if (banditState.freezeTimer > 0) {
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#b45309';
      ctx.fillText(`TRAPPED (${banditState.freezeTimer.toFixed(1)}s)`, b.x, b.y - 28);
    }

    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#1d4e89';
    ctx.fillText('YOU', o.x, o.y - 26);

    if (banditState.caught) {
      ctx.fillStyle = 'rgba(20, 40, 28, 0.68)';
      ctx.fillRect(0, 170, canvas.width, 96);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('BANDIT CAPTURED!', canvas.width / 2, 220);
    }

    rafBandit = requestAnimationFrame(banditLoop);
  }

  ['#btn-hunt', '#btn-mine', '#btn-wolf', '#btn-tetris', '#btn-bandit', '#btn-boss', '#btn-cyborg', '#btn-camel-boss', '#btn-soundwave', '#btn-shockwave'].forEach(sel => {
    const el = $(sel);
    if (el) el.addEventListener('click', () => {
      if (dialogMinigames.open) dialogMinigames.close();
    }, { capture: true });
  });

  // ---------------- BOSS BATTLES (Including Greek God Zeus!) ----------------
  const ERA_BOSSES = {
    silk_road:   { name: 'Mutant Camel',              emoji: '🐪', proj: '☢️', hp: 100, rate: 0.72, color1: '#1b3320', color2: '#3f6e33' },
    crusade:     { name: 'Decepticon Soundwave',      emoji: '📻', proj: '🔊', hp: 115, rate: 0.65, color1: '#121d38', color2: '#2c4678' },
    pre_modern:  { name: 'Decepticon Shockwave',      emoji: '🤖', proj: '🟣', hp: 125, rate: 0.58, color1: '#231338', color2: '#552b7d' },
    modern:      { name: 'The Cold War Dreadnought',  emoji: '🛡️', proj: '🚀', hp: 130, rate: 0.56, color1: '#16293d', color2: '#2c4c70' },
    post_modern: { name: 'Zeus, Greek God of Thunder', emoji: '⚡', proj: '⚡', hp: 140, rate: 0.48, color1: '#191438', color2: '#3f2e7d' },
    cyborg:      { name: 'The Clockwork Cyborg',      emoji: '🤖', proj: '💥', hp: 125, rate: 0.58, color1: '#232833', color2: '#6b4a26' },
    zeus:        { name: 'Zeus, Greek God of Thunder', emoji: '⚡', proj: '⚡', hp: 120, rate: 0.52, color1: '#191438', color2: '#3f2e7d' }
  };

  let bossState = null;
  let rafBoss = null;
  const bossKeys = new Set();

  function openBossBattle(bossKey = 'zeus') {
    if (state) stopTravel();
    const def = ERA_BOSSES[bossKey] || ERA_BOSSES.zeus;
    bossState = {
      active: true,
      over: false,
      won: false,
      def,
      bossX: 460,
      bossDir: 1,
      bossHp: def.hp,
      bossMaxHp: def.hp,
      playerX: 460,
      playerHp: 100,
      bolts: [],
      shots: [],
      popups: [],
      attackTimer: 0.6,
      strikeCooldown: 0,
      lastTime: performance.now()
    };
    $('#boss-kicker').textContent = bossKey === 'zeus' ? 'Olympus Boss Battle' : `${(state && state.era ? state.era.name : 'Era')} Final Boss`;
    $('#boss-title').textContent = def.name;
    $('#boss-hp').textContent = def.hp;
    $('#boss-player-hp').textContent = 100;
    if (!dialogBoss.open) dialogBoss.showModal();
    if (rafBoss) cancelAnimationFrame(rafBoss);
    rafBoss = requestAnimationFrame(bossLoop);
  }

  function bossPlayerStrike() {
    if (!bossState || !bossState.active || bossState.over || bossState.strikeCooldown > 0) return;
    bossState.strikeCooldown = 0.24;
    bossState.shots.push({ x: bossState.playerX, y: 360 });
    playTone(620, 0.08, 'triangle', 0.05);
  }

  function endBossBattle(won) {
    if (!bossState || !bossState.active) return;
    bossState.active = false;
    if (rafBoss) cancelAnimationFrame(rafBoss);
    bossKeys.clear();
    if (state) {
      if (won) {
        state.silver += 180;
        state.supplies.parts += 2;
        state.morale = clamp(state.morale + 15, 0, 100);
        sfxGood();
        addLog(`⚡ Defeated ${bossState.def.name}! Earned +180 ${state.era.currency}, +2 ${state.era.partsName}, and +15 Morale!`, 'milestone');
      } else {
        const v = pick(livingParty());
        if (v) {
          v.hp = clamp(v.hp - 12, 1, 100);
          addLog(`Retreated from ${bossState.def.name}. ${v.name} took -12 Health.`, 'warn');
        }
      }
      renderHUD();
    }
    if (dialogBoss.open) dialogBoss.close();
    if (state && state.miles >= getTotalMiles() && !state.ended) {
      finishGame(true);
    }
  }

  $('#lobby-zeus-btn').addEventListener('click', () => { sfxClick(); openBossBattle('zeus'); });
  $('#lobby-cyborg-btn').addEventListener('click', () => { sfxClick(); openBossBattle('cyborg'); });
  $('#lobby-camel-btn').addEventListener('click', () => { sfxClick(); openBossBattle('silk_road'); });
  $('#lobby-soundwave-btn').addEventListener('click', () => { sfxClick(); openBossBattle('crusade'); });
  $('#lobby-shockwave-btn').addEventListener('click', () => { sfxClick(); openBossBattle('pre_modern'); });
  $('#btn-boss').addEventListener('click', () => { sfxClick(); openBossBattle('zeus'); });
  $('#btn-cyborg').addEventListener('click', () => { sfxClick(); openBossBattle('cyborg'); });
  $('#btn-camel-boss').addEventListener('click', () => { sfxClick(); openBossBattle('silk_road'); });
  $('#btn-soundwave').addEventListener('click', () => { sfxClick(); openBossBattle('crusade'); });
  $('#btn-shockwave').addEventListener('click', () => { sfxClick(); openBossBattle('pre_modern'); });
  $('#boss-strike').addEventListener('click', bossPlayerStrike);
  $('#boss-done-btn').addEventListener('click', () => endBossBattle(Boolean(bossState && bossState.won)));
  dialogBoss.addEventListener('close', () => {
    if (bossState && bossState.active) endBossBattle(Boolean(bossState.won));
  });

  const bindBossBtn = (id, keyCode) => {
    const el = $(id);
    if (!el) return;
    const down = (e) => { e.preventDefault(); bossKeys.add(keyCode); };
    const up = () => bossKeys.delete(keyCode);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  };
  bindBossBtn('#boss-left', 'ArrowLeft');
  bindBossBtn('#boss-right', 'ArrowRight');

  $('#boss-canvas').addEventListener('pointerdown', (e) => {
    if (!bossState || !bossState.active || bossState.over) return;
    const canvas = $('#boss-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (y < 180) {
      bossPlayerStrike();
    } else {
      bossState.playerX = clamp(x, 50, 870);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!dialogBoss.open || !bossState || !bossState.active) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); bossKeys.add('ArrowLeft'); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); bossKeys.add('ArrowRight'); }
    else if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); bossPlayerStrike(); }
  });
  document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') bossKeys.delete('ArrowLeft');
    if (e.code === 'ArrowRight' || e.code === 'KeyD') bossKeys.delete('ArrowRight');
  });

  function bossLoop(now) {
    if (!bossState || !bossState.active) return;
    const dt = Math.min(0.05, (now - bossState.lastTime) / 1000);
    bossState.lastTime = now;

    const canvas = $('#boss-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const d = bossState.def;

    if (!bossState.over) {
      bossState.strikeCooldown = Math.max(0, bossState.strikeCooldown - dt);
      if (bossKeys.has('ArrowLeft')) bossState.playerX = Math.max(46, bossState.playerX - 340 * dt);
      if (bossKeys.has('ArrowRight')) bossState.playerX = Math.min(W - 46, bossState.playerX + 340 * dt);

      // Boss sweeps back & forth across the sky
      bossState.bossX += bossState.bossDir * 155 * dt;
      if (bossState.bossX < 100) bossState.bossDir = 1;
      if (bossState.bossX > W - 100) bossState.bossDir = -1;

      // Boss drops lightning bolts / projectiles
      bossState.attackTimer -= dt;
      if (bossState.attackTimer <= 0) {
        bossState.bolts.push({ x: bossState.bossX, y: 120, vy: 280 + Math.random() * 90 });
        if (Math.random() < 0.35) {
          bossState.bolts.push({ x: bossState.playerX + rand(-45, 45), y: 40, vy: 245 });
        }
        bossState.attackTimer = d.rate;
      }
    }

    // Storm sky backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, d.color1);
    bg.addColorStop(1, d.color2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Arena ground
    ctx.fillStyle = 'rgba(20, 16, 24, 0.55)';
    ctx.fillRect(0, 396, W, 44);

    // Boss HP bar across top
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(160, 18, 600, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(160, 18, 600 * clamp(bossState.bossHp / bossState.bossMaxHp, 0, 1), 16);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(160, 18, 600, 16);

    // Boss sprite
    ctx.font = '68px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.emoji, bossState.bossX, 108 + Math.sin(now * 0.005) * 6);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(d.name.toUpperCase(), bossState.bossX, 56);

    // Falling bolts
    ctx.font = '34px serif';
    bossState.bolts = bossState.bolts.filter(b => {
      b.y += b.vy * dt;
      ctx.fillText(d.proj, b.x, b.y);
      if (!bossState.over && Math.abs(b.x - bossState.playerX) < 34 && Math.abs(b.y - 372) < 30) {
        bossState.playerHp = Math.max(0, bossState.playerHp - 18);
        $('#boss-player-hp').textContent = bossState.playerHp;
        sfxBad();
        bossState.popups.push({ x: bossState.playerX, y: 332, text: '-18!', color: '#fca5a5', life: 0.7 });
        if (bossState.playerHp <= 0) {
          bossState.over = true;
          bossState.won = false;
          setTimeout(() => endBossBattle(false), 900);
        }
        return false;
      }
      return b.y < H + 30;
    });

    // Player shots upward
    bossState.shots = bossState.shots.filter(s => {
      s.y -= 520 * dt;
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(s.x - 4, s.y - 12, 8, 22);
      if (!bossState.over && Math.abs(s.x - bossState.bossX) < 52 && Math.abs(s.y - 108) < 42) {
        bossState.bossHp = Math.max(0, bossState.bossHp - 14);
        $('#boss-hp').textContent = bossState.bossHp;
        sfxHit();
        bossState.popups.push({ x: bossState.bossX, y: 120, text: '-14', color: '#fde047', life: 0.6 });
        if (bossState.bossHp <= 0) {
          bossState.over = true;
          bossState.won = true;
          sfxGood();
          setTimeout(() => endBossBattle(true), 1000);
        }
        return false;
      }
      return s.y > -20;
    });

    // Player hero (caravan champion / officer)
    ctx.font = '46px serif';
    ctx.fillText('🛡️', bossState.playerX, 372);

    // Popups
    ctx.font = 'bold 18px sans-serif';
    bossState.popups = bossState.popups.filter(p => {
      p.life -= dt;
      p.y -= 34 * dt;
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
      return p.life > 0;
    });

    if (bossState.over) {
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(0, 175, W, 94);
      ctx.fillStyle = bossState.won ? '#fef08a' : '#fca5a5';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText(bossState.won ? `${d.name} DEFEATED!` : 'DEFEATED — RETREAT!', W / 2, 224);
    }

    rafBoss = requestAnimationFrame(bossLoop);
  }

  // Splash Screen Navigation
  $('#splash-start-btn').addEventListener('click', () => {
    sfxGood();
    screenSplash.hidden = true;
    screenSplash.classList.remove('screen-active');
    screenTitle.hidden = false;
    screenTitle.classList.add('screen-active');
  });

  $('#splash-arcade-btn').addEventListener('click', () => {
    sfxClick();
    screenSplash.hidden = true;
    screenSplash.classList.remove('screen-active');
    screenTitle.hidden = false;
    screenTitle.classList.add('screen-active');
    const sec = $('#lobby-hunt-btn');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ---------------- DEBUG MODE ----------------
  if ($('#btn-debug')) {
    $('#btn-debug').addEventListener('click', () => {
      if (state) stopTravel();
      sfxClick();
      if (!dialogDebug.open) dialogDebug.showModal();
    });
  }
  if ($('#debug-close-btn')) $('#debug-close-btn').addEventListener('click', () => dialogDebug.close());

  if ($('#dbg-heal-all')) $('#dbg-heal-all').addEventListener('click', () => {
    if (!state) return;
    state.party.forEach(m => {
      m.alive = true; m.left = false; m.ailment = null; m.daysSick = 0; m.causeOfDeath = null; m.warnedCritical = false;
      m.hp = 100; m.stamina = 100; m.sleep = 100; m.water = 100; m.food = 100;
    });
    state.animalHealth = 100;
    state.morale = 100;
    sfxGood();
    addLog('🛠 Debug: Restored all Health, Stamina, Sleep, Water, Food, Animal Life & cured illnesses.', 'good');
    renderHUD();
  });

  if ($('#dbg-supplies')) $('#dbg-supplies').addEventListener('click', () => {
    if (!state) return;
    state.supplies.food += 100;
    state.supplies.water += 100;
    state.supplies.traps = (state.supplies.traps || 0) + 3;
    sfxGood();
    addLog('🛠 Debug: Added +100 Food, +100 Water, +3 Rope/Traps.', 'good');
    renderHUD();
  });

  if ($('#dbg-money')) $('#dbg-money').addEventListener('click', () => {
    if (!state) return;
    state.silver += 500;
    state.supplies.medicine = Math.min(MAX_TONICS, state.supplies.medicine + 5);
    sfxGood();
    addLog('🛠 Debug: Added +500 Funds & filled Tonics.', 'good');
    renderHUD();
  });

  if ($('#dbg-hurt')) $('#dbg-hurt').addEventListener('click', () => {
    if (!state) return;
    const m = livingParty()[0];
    if (m) { m.hp = 24; m.ailment = 'Dysentery'; m.warnedCritical = false; }
    sfxBad();
    renderHUD();
    dialogDebug.close();
  });

  document.querySelectorAll('.dbg-stage').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state) return;
      const n = Number(btn.dataset.stage);
      const stages = ERA_STAGES[state.era.id] || ERA_STAGES.silk_road;
      const target = stages[n - 1];
      if (!target) return;
      state.miles = Math.round(target.startMile * getScale()) + 10;
      state.currentStageNum = n;
      state.stageNodeCount = rand(3, 5);
      state.stageNodesDone = 0;
      state.nextNodeMile = getStageNodeTarget(1);
      addLog(`🛠 Debug: Jumped to Stage ${n} (${target.name}).`, 'milestone');
      dialogDebug.close();
      renderHUD(); renderMap();
    });
  });

  if ($('#dbg-next-stop')) $('#dbg-next-stop').addEventListener('click', () => {
    if (!state) return;
    const seg = currentSegment();
    if (!seg.next) return;
    state.miles = getStopMile(seg.next);
    state.lastStopVisited = seg.index + 1;
    dialogDebug.close();
    handleLandmarkArrival(state.lastStopVisited);
    renderHUD(); renderMap();
  });

  const dbgLaunch = (id, fn) => {
    const el = $(id);
    if (el) el.addEventListener('click', () => { dialogDebug.close(); fn(); });
  };
  dbgLaunch('#dbg-store', () => openShopModal(state ? state.lastStopVisited : 0, false));
  dbgLaunch('#dbg-hunt', () => openHuntGame());
  dbgLaunch('#dbg-mine', () => openMineGame());
  dbgLaunch('#dbg-wolf', () => openWolfGame());
  dbgLaunch('#dbg-bandit', () => openBanditGame());
  dbgLaunch('#dbg-tetris', () => openTetrisGame(false));
  dbgLaunch('#dbg-boss', () => openBossBattle(state ? state.era.id : 'silk_road'));
  dbgLaunch('#dbg-zeus', () => openBossBattle('zeus'));
  dbgLaunch('#dbg-cyborg', () => openBossBattle('cyborg'));
  dbgLaunch('#dbg-win', () => { if (state) finishGame(true); });

  // ---------------- BOOT ----------------
  renderEraCards();
  startTitleLoop();
})();

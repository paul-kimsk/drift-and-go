import * as THREE from 'three';
import { SeoulMap } from './seoulMap.js';
import { OceanMap, OCEAN_HALF_SIZE } from './oceanMap.js';
import { EgyptMap, EGYPT_HALF_SIZE } from './egyptMap.js';
import { ConstructionMap, CONSTRUCTION_HALF_SIZE } from './constructionMap.js';
import { JunkyardMap, JUNKYARD_HALF_SIZE } from './junkyardMap.js';
import { HouseMap, HOUSE_HALF_SIZE } from './houseMap.js';
import { HouseVillageMap, HOUSE_VILLAGE_HALF_SIZE } from './houseVillageMap.js';
import { VillageMap, VILLAGE_HALF_SIZE } from './villageMap.js';
import { MountainMap, MOUNTAIN_HALF_SIZE } from './mountainMap.js';
import { SnowMountainMap, SNOW_MOUNTAIN_HALF_SIZE } from './snowMountainMap.js';
import { MonsterArenaMap, MONSTER_ARENA_HALF } from './monsterArenaMap.js';
import { RVInteriorMap } from './rvInteriorMap.js';
import { JetInteriorMap } from './jetInteriorMap.js';
import { DriftParkMap, PARK_HALF_SIZE } from './driftParkMap.js';
import { HighwayMap, HALF_HIGHWAY } from './highwayMap.js';
import { WideHighwayMap } from './wideHighwayMap.js';
import { RaceTrackMap } from './raceTrackMap.js';
import { MilitaryMap, MILITARY_HALF } from './militaryMap.js';
import { MountainWarMap, MOUNTAIN_WAR_HALF } from './mountainWarMap.js';
import { MonsterParkMap, MONSTER_PARK_HALF } from './monsterParkMap.js';
import { BusMinigameMap } from './busMinigameMap.js';
import { MoonMap, MOON_HALF_SIZE } from './moonMap.js';
import { DragStripMap } from './dragStripMap.js';
import { F1CircuitMap } from './f1CircuitMap.js';
import { SkiResortMap } from './skiResortMap.js';
import { RainforestMap } from './rainforestMap.js';
import { PedestrianSystem } from './pedestrians.js';
import { SportsCarModel, CAR_SPECS, JET_SPECS, createEmptyParkedHauler } from './carModel.js';
import { CarPhysics } from './carPhysics.js';
import { PlayerCharacter } from './playerCharacter.js';
import { BombDisposalRobot } from './bombRobot.js';
import { ThiefChaseSystem } from './thiefSystem.js';
import { ParticleSystem } from './particles.js';
import { NukeSystem } from './nukeSystem.js';
import { CarAudioEngine } from './audio.js';

// ==================== SCENE & RENDERER (Anti-Lag & Anti-Crash Optimized!) ====================
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let currentPixelRatio = Math.min(window.devicePixelRatio || 1, 1.35);
renderer.setPixelRatio(currentPixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.25, 12000);

const speedCanvas = document.getElementById('speedlines-canvas');
const speedCtx = speedCanvas.getContext('2d');
function resizeCanvases() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  speedCanvas.width = window.innerWidth;
  speedCanvas.height = window.innerHeight;
}
resizeCanvases();
window.addEventListener('resize', resizeCanvases);

// ==================== 7 CONNECTED WORLDS + RV INTERIOR + 15 VEHICLES + NPC PEDESTRIANS ====================
const seoulMap = new SeoulMap(scene);
const oceanMap = new OceanMap(scene);
const egyptMap = new EgyptMap(scene);
const constructionMap = new ConstructionMap(scene);
const junkyardMap = new JunkyardMap(scene);
const houseMap = new HouseMap(scene);
const houseVillageMap = new HouseVillageMap(scene);
const villageMap = new VillageMap(scene);
const mountainMap = new MountainMap(scene);
const snowMountainMap = new SnowMountainMap(scene);
const skiResortMap = new SkiResortMap(scene);
const monsterArenaMap = new MonsterArenaMap(scene);
const rvInteriorMap = new RVInteriorMap(scene);
const jetInteriorMap = new JetInteriorMap(scene);
const driftParkMap = new DriftParkMap(scene);
const highwayMap = new HighwayMap(scene);
const wideHighwayMap = new WideHighwayMap(scene);
const raceTrackMap = new RaceTrackMap(scene);
const militaryMap = new MilitaryMap(scene);
const mountainWarMap = new MountainWarMap(scene);
const monsterParkMap = new MonsterParkMap(scene);
const busMinigameMap = new BusMinigameMap(scene);
const moonMap = new MoonMap(scene);
const dragStripMap = new DragStripMap(scene);
const f1CircuitMap = new F1CircuitMap(scene);
const rainforestMap = new RainforestMap(scene);

const allOutdoorMaps = [seoulMap, rainforestMap, oceanMap, egyptMap, constructionMap, junkyardMap, houseMap, houseVillageMap, villageMap, mountainMap, snowMountainMap, skiResortMap, monsterArenaMap, monsterParkMap, busMinigameMap, moonMap, driftParkMap, highwayMap, wideHighwayMap, raceTrackMap, f1CircuitMap, dragStripMap, militaryMap, mountainWarMap];
allOutdoorMaps.forEach((m) => m.setVisible(false));
rvInteriorMap.setVisible(false);
jetInteriorMap.setVisible(false);
seoulMap.setVisible(true);

const worldOrder = ['seoul', 'rainforest', 'ocean', 'egypt', 'construction', 'junkyard', 'house', 'housevillage', 'village', 'mountain', 'snowmountain', 'skiresort', 'monsterarena', 'monsterpark', 'busminigame', 'moon', 'driftpark', 'highway', 'widehighway', 'racetrack', 'f1circuit', 'dragstrip', 'military', 'mountainwar'];
let activeWorld = 'seoul';
let currentMap = seoulMap;
seoulMap.setTimeOfDay('sunset');

// #1: Cybertruck Monster Truck -> Supercars & Heavy Machinery -> Final 2: Superbike & Off-Road Dirtbike!
const carOrder = [
  'cybermonster',
  'megamonster',
  'customcube',
  'militarycube',
  'railcube',
  'onewheelcube',
  'rectmonster',
  'rectcar',
  'monsterbike',
  'rainbowmonster',
  'rainbowtruck',
  'treasurevan',
  'flatsolar',
  'synthwave',
  'railsynth',
  'railsynthpure',
  'synthcreative',
  'tractor',
  'lawnmower',
  'thrustssc',
  'passengercar',
  'yamaha',
  'limousine',
  'policecar',
  'policebike',
  'policeplane',
  'huracansto',
  'aventadorgold',
  'thiefcar',
  'cybertruck',
  'monsterbus',
  'trackedbus',
  'citybus',
  'taxi',
  'dragracer',
  'f1car',
  'customjet',
  'hovercar',
  'bugatti',
  'rollsroyce',
  'bentley',
  'tesla',
  'bmwi8',
  'porsche911',
  'tank',
  'apc',
  'buggy',
  'drone',
  'excavator',
  'towercrane',
  'dumptruck',
  'hauler',
  'pickup',
  'jeep',
  'gokart',
  'airportcart',
  'indoorquad',
  'amphibious',
  'rv',
  'motorcycle',
  'dirtbike',
];
let activeCarIdx = 0;
let prevCarIdBeforeYacht = 'cybermonster';

const jetOrder = ['f22', 'f35', 'sr71', 'b2', 'b52', 'privatejet', 'policejet'];
let activeJetIdx = 0;

const carModel = new SportsCarModel(scene, CAR_SPECS.cybermonster.defaultColor, 'cybermonster');
const physics = new CarPhysics(currentMap, carModel);
const sansChar = new PlayerCharacter(scene);
const bombRobot = new BombDisposalRobot(scene);
const thiefSystem = new ThiefChaseSystem(scene);
thiefSystem.setVisible(false);
const particles = new ParticleSystem(scene);
const nukeSystem = new NukeSystem(scene, particles);

// ==================== 🌧️ DYNAMIC 3D RAIN WEATHER SYSTEM (RAINS EVERY 5 MINUTES!) ====================
const RAIN_COUNT = 750;
const rainPositions = new Float32Array(RAIN_COUNT * 6);
const rainDrops = [];
for (let i = 0; i < RAIN_COUNT; i++) {
  rainDrops.push({
    x: (Math.random() - 0.5) * 90,
    y: Math.random() * 42,
    z: (Math.random() - 0.5) * 90,
    spd: 28 + Math.random() * 14,
  });
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
const rainMesh = new THREE.LineSegments(
  rainGeo,
  new THREE.LineBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.58 })
);
rainMesh.frustumCulled = false;
rainMesh.visible = false;
scene.add(rainMesh);

let isRaining = false;
let rainCycleTimer = 300; // Rains automatically every 5 minutes (300 seconds)!
let rainDurationLeft = 0;

function updateRainWeather(dt, centerPos) {
  if (isRaining) {
    rainDurationLeft -= dt;
    if (rainDurationLeft <= 0) {
      isRaining = false;
      rainCycleTimer = 300; // Next shower in 5 minutes!
      rainMesh.visible = false;
      showToast('☀️ 비가 그치고 하늘이 맑게 개었습니다! (5분 뒤 다음 소나기)');
      return;
    }
  } else {
    rainCycleTimer -= dt;
    if (rainCycleTimer <= 0) {
      isRaining = true;
      rainDurationLeft = 45; // Refreshing 45-second rain shower!
      showToast('🌧️ 5분 주기 소나기가 내리기 시작했습니다! [K] 키로 차량 와이퍼를 켜 보세요!');
    }
  }

  const showRain = isRaining && !inRVInterior;
  rainMesh.visible = showRain;
  if (!showRain || !centerPos) return;

  const posAttr = rainGeo.attributes.position;
  for (let i = 0; i < RAIN_COUNT; i++) {
    const d = rainDrops[i];
    d.y -= d.spd * dt;
    if (d.y < 0) {
      d.y = 38 + Math.random() * 8;
      d.x = (Math.random() - 0.5) * 90;
      d.z = (Math.random() - 0.5) * 90;
    }
    const wx = centerPos.x + d.x;
    const wy = centerPos.y + d.y;
    const wz = centerPos.z + d.z;
    const idx = i * 6;
    rainPositions[idx] = wx;
    rainPositions[idx + 1] = wy;
    rainPositions[idx + 2] = wz;
    rainPositions[idx + 3] = wx - 0.18;
    rainPositions[idx + 4] = wy - 1.35;
    rainPositions[idx + 5] = wz - 0.12;
  }
  posAttr.needsUpdate = true;
}
const pedestrians = new PedestrianSystem(scene, {
  seoul: seoulMap,
  driftpark: driftParkMap,
  egypt: egyptMap,
  construction: constructionMap,
  village: villageMap,
});
physics.setNukeSystem(nukeSystem);
const audio = new CarAudioEngine();

let inRVInterior = false;
let rvSavedWorld = 'seoul';
let rvSavedCarPos = new THREE.Vector3();
let rvSavedCarYaw = 0;
let rvRestCooldown = 0;
let inJetInterior = false;
let jetSavedWorld = 'seoul';
let jetSavedCarPos = new THREE.Vector3();
let jetSavedCarYaw = 0;
let jetSavedWasJetMode = true;
let airlinerReboardCooldown = 0;
let busPassengerCount = 0;
let busStopBoardTimer = 0;
let busStopLastBoardPos = new THREE.Vector3(99999, 0, 99999);
const busBoardingNpcs = [];
let parkedHauler = null; // { mesh, pos, yaw, world, color }
let autoSaveAccum = 0;

// ==================== GAME STATE ====================
let gameStarted = false;
let isWalking = false;

const timeModes = ['sunset', 'night', 'day'];
const timeLabels = { sunset: '🌅', night: '🌃', day: '☀️' };
let timeIdx = 0;

// ☀️🌙 CONTINUOUS AUTOMATIC 24-HOUR DAY/NIGHT CYCLE + VISIBLE ORBITING 3D SUN & MOON!
let dayTimeAngle = 0.28; // 0 = Sunrise East, PI/2 = High Noon middle of sky, PI = Sunset West, 1.5*PI = Midnight Moon!
const DAY_CYCLE_DURATION = 90; // Smooth full 24h cycle every 90 seconds
const celestialGroup = new THREE.Group();
const sunOrb = new THREE.Mesh(
  new THREE.SphereGeometry(36, 20, 20),
  new THREE.MeshBasicMaterial({ color: '#fde047', fog: false })
);
const sunHalo = new THREE.Mesh(
  new THREE.SphereGeometry(56, 16, 16),
  new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.28, fog: false })
);
sunOrb.add(sunHalo);
const moonOrb = new THREE.Mesh(
  new THREE.SphereGeometry(26, 18, 18),
  new THREE.MeshBasicMaterial({ color: '#e2e8f0', fog: false })
);
const moonHalo = new THREE.Mesh(
  new THREE.SphereGeometry(40, 14, 14),
  new THREE.MeshBasicMaterial({ color: '#93c5fd', transparent: true, opacity: 0.22, fog: false })
);
moonOrb.add(moonHalo);
celestialGroup.add(sunOrb, moonOrb);
scene.add(celestialGroup);

function syncDayAngleToMode(mode) {
  if (mode === 'day') dayTimeAngle = Math.PI * 0.5;
  else if (mode === 'sunset') dayTimeAngle = Math.PI - 0.18;
  else dayTimeAngle = Math.PI * 1.5;
}

function updateAutoDayNightCycle(dt, centerPos) {
  const hideSky = inRVInterior || inJetInterior;
  celestialGroup.visible = !hideSky;
  if (hideSky || !currentMap) return;

  dayTimeAngle = (dayTimeAngle + (dt * Math.PI * 2) / DAY_CYCLE_DURATION) % (Math.PI * 2);
  const cx = centerPos ? centerPos.x : 0;
  const cz = centerPos ? centerPos.z : 0;
  const orbitR = 860;
  const sunCos = Math.cos(dayTimeAngle);
  const sunSin = Math.sin(dayTimeAngle);

  sunOrb.position.set(cx + sunCos * orbitR, sunSin * orbitR, cz - 260);
  sunOrb.visible = sunSin > -0.18;
  moonOrb.position.set(cx - sunCos * orbitR, -sunSin * orbitR, cz - 260);
  moonOrb.visible = sunSin < 0.18;

  // Color sun warmer near horizon (sunrise/sunset) & bright golden-white straight overhead at High Noon!
  const sunMat = sunOrb.material;
  if (sunSin > 0.34) sunMat.color.set('#fef08a');
  else sunMat.color.set('#fb923c');

  // Smoothly track the live Sun / Moon direction on the active map's directional light!
  if (currentMap.sunLight && currentMap.sunLight.position) {
    const lightDist = 220;
    const lx = sunSin >= -0.05 ? sunCos : -sunCos;
    const ly = Math.max(0.22, Math.abs(sunSin));
    currentMap.sunLight.position.set(cx + lx * lightDist, ly * lightDist, cz - 75);
  }

  // Automatically switch atmospheric sky & lighting phase (Day -> Sunset -> Night -> Sunrise -> Day!)
  const desiredMode = sunSin > 0.34 ? 'day' : sunSin > -0.12 ? 'sunset' : 'night';
  const desiredIdx = timeModes.indexOf(desiredMode);
  if (desiredIdx >= 0 && desiredIdx !== timeIdx) {
    timeIdx = desiredIdx;
    allOutdoorMaps.forEach((m) => m.setTimeOfDay(desiredMode));
    currentMap.setTimeOfDay(desiredMode);
    if (btnTime) btnTime.textContent = timeLabels[desiredMode];
    if (gameStarted && desiredMode === 'night' && (activeWorld === 'village' || activeWorld === 'housevillage')) {
      showToast('🌃 밤이 되었습니다!! 검은색 도둑 차 5대와 도둑 비행기·보트가 마을에 출몰했습니다! 🚓🏍️');
    }
  }
}

const camModes = ['chase', 'hood', 'cinematic'];
let camIdx = 0;

const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
let camShake = 0;
let camSnapNextFrame = false;

let totalScore = 0;
let bestDrift = 0;
let liveDriftScore = 0;
let liveDriftCoins = 0;
let driftCoinsCredited = 0;
let coins = 100; // Starter coins + earn more by drifting!
let shopOpen = false;
let driftCombo = 1.0;
let driftHoldTime = 0;
let driftBankGrace = 0;

let topSpeedKmh = 0;
let nearMissCount = 0;
let totalDistanceMeters = 0;
let toastTimer = 0;

// ==================== INPUT HANDLING ====================
const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  handbrake: false,
  brakeQ: false,
  boost: false,
  flyUp: false,
  flyDown: false,
  key1: false,
  key2: false,
  key3: false,
  key5: false,
  key6: false,
  key7: false,
  key8: false,
  key9: false,
  key0: false,
  keyG: false,
  shootQ: false,
};
const robotInput = {
  arrowUp: false,
  arrowDown: false,
  arrowLeft: false,
  arrowRight: false,
  keyB: false,
  keyV: false,
  keyC: false,
  keyX: false,
  keyG: false,
  key1: false,
};
let robotControlMode = false;
let robotComboTriggered = false;
const isBombRobotTruck = (type) => type === 'pickup' || type === 'customcube';
const getBombTruckLabel = (type) => (type === 'customcube' ? '8륜 샷건 몬스터 트럭' : '픽업트럭');
let rvComboTriggered = false;
let invComboTriggered = false;
let nozzleComboTriggered = false;
let sleepComboTriggered = false;
let snackFridgeCooldown = 0;
// 🍔 Drive-Thru & 🎒 Inventory & 🧼 Automated Conveyor Car Wash State!
let driveThruOpen = false;
let inventoryOpen = false;
let pendingDriveThruOrder = null;
let nearDriveThruZone = null;
let carWashSeq = null; // { wash, phase: 'convey'|'wash'|'dry', timer: 0 }
// ✈️ Sans Real Airliner Piloting & ♿ Indoor Airport Mobility Cart State!
let airlinerMode = false;
let autoTrainMode = false;
let autoTrainCabView = false;
let autoTrainLastStationToast = '';
// ◀️▶️ [8] Left / [9] Right Turn Signal State!
let turnSignalState = null; // null | 'left' | 'right'
let turnSignalTimer = 0;
let turnSignalBlinkOn = false;
const elBlinkLeft = document.getElementById('hud-blink-left');
const elBlinkRight = document.getElementById('hud-blink-right');
const elBrakeLamp = document.getElementById('hud-brake-lamp');
const elRevLamp = document.getElementById('hud-rev-lamp');
let airportCartMode = false;
const DRIVE_THRU_CATALOG = {
  burger: { id: 'burger', icon: '🍔', name: '불고기 빅버거 세트', desc: '연료 100% + 니트로 100%' },
  fries: { id: 'fries', icon: '🍟', name: '황금 감자튀김 & 콜라', desc: '슈퍼 부스트 에너지 버프' },
  chicken: { id: 'chicken', icon: '🍗', name: '바삭 크리스피 치킨 박스', desc: '차량 100% 완벽 수리' },
  icecream: { id: 'icecream', icon: '🍦', name: '레인보우 소프트 아이스크림', desc: '보너스 +100 🪙 코인' },
  pizza: { id: 'pizza', icon: '🍕', name: '특대 치즈 피자 박스', desc: '연료·니트로·수리 올인원' },
};
let playerInventory = {}; // { burger: 1, ... }
// 🔥💙🖤 Monster Bus Special Powers: [6] Rear Blue Fire, [7] Rear Orange Fire, [9] Save Smoke Inside Bus, [8] Release ONLY Saved Smoke!
let busUnderbodyFire = false;
let busBlueFire = false;
let jetBlueFire = false;
let busSmokeCollecting = false;
let busSmokeReleasing = false;
let busSmokeTank = 0;
let policeSirenOn = false;
let engineSmokeCollecting = false;
let engineSmokeSpreading = false;
let engineSmokeTank = 0; // 0..100% stored safely inside the bus
let busSmokeReleasePower = 1.0;

window.addEventListener('keydown', (e) => {
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
    e.preventDefault();
  }
  // 🔊🔇 Single Command Key (⌘ MetaLeft / MetaRight) toggles Sound ON/OFF instantly!
  if (
    (code === 'MetaLeft' || code === 'MetaRight') &&
    !e.repeat &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.shiftKey &&
    document.activeElement?.tagName !== 'INPUT'
  ) {
    toggleMute();
    showToast(audio.muted ? '🔇 사운드 OFF (⌘ Command)' : '🔊 사운드 ON (⌘ Command)');
    return;
  }
  // 🏠 Instant Main Menu Shortcut ([D], [Z], or [ESC]) — works ALWAYS right at top of keydown!
  if (
    gameStarted &&
    !e.repeat &&
    (code === 'KeyD' || code === 'KeyZ' || code === 'Escape') &&
    document.activeElement?.tagName !== 'INPUT'
  ) {
    if (code === 'Escape' && (shopOpen || printerOpen || vaultOpen || driveThruOpen || inventoryOpen)) {
      toggleShopModal(false);
      togglePrinterModal(false);
      toggleVaultModal(false);
      toggleDriveThruModal(false);
      toggleInventoryModal(false);
      return;
    }
    if (robotControlMode) setRobotControlMode(false);
    openMainMenu(false);
    return;
  }
  if (code === 'ArrowUp') robotInput.arrowUp = true;
  if (code === 'ArrowDown') robotInput.arrowDown = true;
  if (code === 'ArrowLeft') robotInput.arrowLeft = true;
  if (code === 'ArrowRight') robotInput.arrowRight = true;
  if (code === 'KeyB') robotInput.keyB = true;
  if (code === 'KeyV') robotInput.keyV = true;
  if (code === 'KeyC') robotInput.keyC = true;
  if (code === 'KeyX') robotInput.keyX = true;
  if (code === 'KeyG') robotInput.keyG = true;
  if (code === 'Digit1' || code === 'Numpad1') robotInput.key1 = true;

  // 🤖 When Bomb Disposal Robot Screen is active: Arrow keys drive robot, B/V/C/X/G articulate joints, [1] loads into truck (NO nukes!), S/ESC exits!
  if (gameStarted && robotControlMode) {
    if ((code === 'KeyS' || code === 'Escape') && !e.repeat) {
      setRobotControlMode(false);
    } else if ((code === 'Digit1' || code === 'Numpad1') && !e.repeat) {
      const tLabel = getBombTruckLabel(carModel.carType);
      const loadLim = carModel.carType === 'customcube' ? 8.6 : 7.8;
      if (!bombRobot.bombGrabbed && !bombRobot.missionComplete) {
        showToast(`💣 먼저 폭탄에 다가가 [G]로 잡은 뒤 ${tLabel}에 실어 [1]로 미션을 완료하세요!`);
      } else if (bombRobot.bombGrabbed && Math.hypot(bombRobot.pos.x - physics.pos.x, bombRobot.pos.z - physics.pos.z) >= loadLim) {
        showToast(`🛻 폭탄을 잡은 채로 ${tLabel}(초록 링) 가까이 이동해서 [1]을 누르세요!`);
      }
    }
    return;
  }

  // 🤖 Press [W] in Custom 8-Wheel Cube Shotgun Monster Truck to open the rear hatch & deploy/recall the Bomb Disposal Robot!
  if (
    gameStarted &&
    code === 'KeyW' &&
    !isWalking &&
    carModel.carType === 'customcube' &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen &&
    !driveThruOpen &&
    !inventoryOpen
  ) {
    if (!e.repeat) {
      if (!bombRobot.deployed || bombRobot.missionComplete) {
        bombRobot.deployFromTruck(physics.pos, physics.yaw, currentMap, 'customcube');
        carModel.setRobotDeployed(true);
        audio.playBoostPad();
        showToast('🤖 [W] 큐브 샷건 몬스터 트럭 안에서 폭탄 제거 로봇 출동!! [S] 로봇 조종 · [W] 다시 격납!');
      } else {
        if (robotControlMode) setRobotControlMode(false);
        bombRobot.recall();
        carModel.setRobotDeployed(false);
        audio.playConeHit();
        showToast('🤖 [W] 폭탄 제거 로봇이 큐브 샷건 안으로 복귀했습니다! (뒷문 닫힘)');
      }
    }
    return;
  }

  // 🦔 Hold [E] in Custom 8-Wheel Cube Shotgun Monster Truck to lay Spikes in a continuous LINE (stops immediately on release!)
  if (
    gameStarted &&
    code === 'KeyE' &&
    !isWalking &&
    !physics.jetMode &&
    carModel.carType === 'customcube' &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen &&
    !driveThruOpen &&
    !inventoryOpen
  ) {
    cubeSpikeLineEnabled = true;
    if (!e.repeat) {
      deployCubeSpikeSegment(false);
      showToast('🦔📏 [E] 누르는 동안 스파이크 일렬 설치! 손을 떼면 즉시 정지!');
    }
    return;
  }

  // 🤖 Press [S] when Bomb Disposal Robot is deployed to switch into Robot Control Screen!
  if (
    gameStarted &&
    code === 'KeyS' &&
    !e.repeat &&
    bombRobot.deployed &&
    !isWalking &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen
  ) {
    setRobotControlMode(true);
    return;
  }

  if (code === 'KeyW' || code === 'ArrowUp') input.up = true;
  if (code === 'KeyS' || code === 'ArrowDown') input.down = true;
  if (code === 'KeyA' || code === 'ArrowLeft') input.left = true;
  if (code === 'ArrowRight') input.right = true;
  if (code === 'Space') input.handbrake = true;
  if (code === 'ShiftLeft' || code === 'ShiftRight') input.boost = true;
  if (code === 'KeyQ') {
    if (!isWalking && !physics.jetMode && (carModel.carType === 'customcube' || carModel.carType === 'militarycube')) {
      input.shootQ = true;
      input.brakeQ = false;
    } else {
      input.brakeQ = true;
    }
  }
  if (code === 'KeyE' || code === 'ControlLeft') input.flyDown = true;
  if (code === 'Digit1' || code === 'Numpad1') input.key1 = true;
  if (code === 'KeyG' || code === 'KeyX') input.keyG = true;
  if (code === 'Digit2' || code === 'Numpad2') {
    if (
      !input.key2 &&
      !input.key3 &&
      gameStarted &&
      !isWalking &&
      (carModel.carType === 'motorcycle' || carModel.carType === 'dirtbike' || carModel.carType === 'monsterbike')
    ) {
      showToast('🏍️ [2] 오토바이 윌리 발동!! (WHEELIE!)');
    }
    input.key2 = true;
  }
  if (code === 'Digit3' || code === 'Numpad3') input.key3 = true;
  if (code === 'Digit5' || code === 'Numpad5') {
    input.key5 = true;
    if (gameStarted && !isWalking && carModel.carType === 'railsynth') return;
  }
  if (code === 'Digit6' || code === 'Numpad6') {
    input.key6 = true;
    if (gameStarted && !isWalking && carModel.carType === 'railsynth') return;
    const isMonsterBusNow = carModel.carType === 'monsterbus' || carModel.carType === 'trackedbus';
    if (gameStarted && !isWalking && isMonsterBusNow && !input.key7 && !e.repeat) {
      busBlueFire = !busBlueFire;
      if (busBlueFire) {
        busUnderbodyFire = false;
        audio.playMissileLaunch();
      } else {
        audio.playConeHit();
      }
      showToast(
        busBlueFire
          ? '💙🔥 [6] 몬스터 버스 후방 파란색 불꽃 분사 ON!! 뒤쪽에서 강렬한 푸른 화염이 뿜어집니다!'
          : '🧯 [6] 몬스터 버스 후방 파란색 불꽃 분사 OFF'
      );
    } else if (gameStarted && !isWalking && !input.key7 && !e.repeat) {
      // 🚨 [6] Police Siren Sound — Enabled on Off-Road Rail Cube Car + Police Fleet (Revuelto Police, Police Bike, Police Plane/Jet)!
      const isSirenCapable =
        carModel.carType === 'railcube' ||
        carModel.carType === 'policecar' ||
        carModel.carType === 'policebike' ||
        carModel.carType === 'policeplane' ||
        (physics.jetMode && carModel.jetType === 'policejet');
      if (isSirenCapable) {
        policeSirenOn = !policeSirenOn;
        audio.setPoliceSiren(policeSirenOn);
        showToast(
          policeSirenOn
            ? '🚨🚓 [6] POLICE SIREN ON!! Wee-Woo siren + traffic yields!'
            : '🔇 [6] Police Siren OFF — traffic drives normally!'
        );
      } else {
        if (policeSirenOn) {
          policeSirenOn = false;
          audio.setPoliceSiren(false);
        }
        showToast('🚨 Police siren sound works on the Off-Road Rail Cube Car & Police Fleet vehicles!');
      }
    }
  }
  if (code === 'Digit7' || code === 'Numpad7') {
    input.key7 = true;
    if (gameStarted && !isWalking && carModel.carType === 'railsynth') return;
    const isJetEngineNow = physics.jetMode || (carModel.carType === 'customjet' && physics.flying);
    if (gameStarted && !isWalking && !physics.jetMode && (carModel.carType === 'solarcar' || carModel.carType === 'flatsolar') && !input.key6 && !e.repeat) {
      // ☀️ [7] Unfold / Fold Side Solar Panel Wings on 6-Wheeled Solar Car!
      solarWingsOpen = !solarWingsOpen;
      if (solarWingsOpen) audio.playBoostPad();
      else audio.playConeHit();
      showToast(
        solarWingsOpen
          ? '☀️⚡ [7] 6륜 태양광 솔라카 — 좌우 대형 태양광 날개 패널 전개!! 자가충전 MAX!'
          : '☀️ [7] 좌우 태양광 날개 패널을 접었습니다!'
      );
    } else if (gameStarted && !isWalking && !physics.jetMode && (carModel.carType === 'rectmonster' || carModel.carType === 'rectcar') && !input.key6 && !e.repeat) {
      // ◀️ [7] Left Orange Edge Blinker on Blue & White Rectangle Monster Truck!
      turnSignalState = turnSignalState === 'left' ? null : 'left';
      turnSignalTimer = 0;
      turnSignalBlinkOn = !!turnSignalState;
      audio.playTurnSignalClick(true);
      showToast(turnSignalState === 'left' ? '◀️ [7] 렉탱글 몬스터 왼쪽 주황 깜빡이 ON!' : '◀️ [7] 왼쪽 깜빡이 OFF');
    } else if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'onewheelcube' && !input.key6 && !e.repeat) {
      const jetOn = typeof carModel.toggleCubeJetMode === 'function' ? carModel.toggleCubeJetMode() : false;
      if (jetOn) {
        audio.playMissileLaunch();
        showToast('🟨✈️ [7] 골드 큐브 좌우 제트엔진 전개!! [SPACE] 누르면 상승 · 떼면 멈춤 · [E] 하강 · [7] 수납!');
      } else {
        physics.flying = false;
        audio.playConeHit();
        showToast('🟨 [7] 좌우 제트엔진 수납 완료! 1륜 주행 모드로 전환합니다!');
      }
    } else if (gameStarted && !isWalking && isJetEngineNow && !input.key6 && !e.repeat) {
      jetBlueFire = !jetBlueFire;
      if (jetBlueFire) audio.playMissileLaunch();
      else audio.playConeHit();
      showToast(
        jetBlueFire
          ? '💙🔥 [7] BLUE PLASMA JET FIRE ON!! Electric blue fire blasting from the jet engines!'
          : '🧯 [7] Blue Jet Engine Fire OFF'
      );
    } else if (gameStarted && !isWalking && !input.key6 && !e.repeat) {
      // 🥾🏔️ [7] HIKING MODE: Caps max speed at EXACT 50 km/h with extra off-road climbing grip!
      physics.hikingMode = !physics.hikingMode;
      physics.offroadMode = physics.hikingMode;
      if (physics.hikingMode) {
        audio.playBoostPad();
      } else {
        audio.playConeHit();
      }
      showToast(
        physics.hikingMode
          ? '🥾🏔️ [7] HIKING MODE ON!! Max 50 km/h mountain-climbing crawler mode!'
          : '🏎️ [7] Hiking Mode OFF — Back to full speed!'
      );
    }
  }
  if (code === 'Digit8' || code === 'Numpad8') {
    input.key8 = true;
    if (gameStarted && !isWalking && carModel.carType === 'railsynth') return;
    if (gameStarted && !isWalking && carModel.carType === 'railsynthpure') {
      if (!e.repeat) {
        audio.playConeHit();
        showToast('🔫 [8] 전방 중앙 기관총 발사!! 꾹 누르면 앞으로 총알을 연사합니다!');
      }
      return;
    }
    if (gameStarted && !isWalking && carModel.carType === 'synthcreative') {
      if (!e.repeat) {
        carModel.triggerSynthFlipper();
        audio.playBoostPad();
        audio.playCrash(0.8, true);
        const fwdF = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
        const flipPos = physics.pos.clone().addScaledVector(fwdF, 3.6);
        let flipped = 0;
        if (currentMap && Array.isArray(currentMap.trafficCars)) {
          for (const tc of currentMap.trafficCars) {
            if (!tc || !tc.pos || tc.crushed || tc._synthLaunch) continue;
            if (Math.hypot(tc.pos.x - flipPos.x, tc.pos.z - flipPos.z) < 10.5) {
              flipped++;
              tc._synthLaunch = {
                vx: fwdF.x * 16 + (Math.random() - 0.5) * 6,
                vy: 38 + Math.random() * 8,
                vz: fwdF.z * 16 + (Math.random() - 0.5) * 6,
                pitchVel: 14,
                rollVel: 10,
                yawVel: 8,
                floorY: tc.pos.y,
                lastX: tc.pos.x,
                lastZ: tc.pos.z,
                crashed: false,
              };
              tc.knockTimer = 8.0;
              tc.knockVel.set(0, 0, 0);
              tc.knockSpin = 0;
              particles.emitCrashBurst(tc.pos, new THREE.Vector3(0, 1, 0), 1.0, true);
            }
          }
        }
        if (thiefSystem && thiefSystem.active) {
          const sEv = thiefSystem.sliceBySynthwave(flipPos, true);
          if (sEv) {
            flipped++;
            spawnSlicedHalves(sEv.pos, sEv.color, sEv.isPlane);
            addCoins(sEv.reward);
          }
        }
        if (typeof particles.emitSparks === 'function') particles.emitSparks(flipPos.clone().add(new THREE.Vector3(0, 0.6, 0)), 28);
        camShake = Math.min(0.85, camShake + 0.32);
        if (flipped > 0) {
          totalScore += flipped * 500;
          addCoins(flipped * 40);
          audio.playCoinEarn();
        }
        showToast(flipped > 0 ? `🚀💥 [8] 플리퍼 초대형 공중 발사 (${flipped}대)!!` : '🚀 [8] 신스웨이브 공압 플리퍼 작동!! 앞차를 하늘로 40m 띄워버립니다!');
      }
      return;
    }
    const isMonsterBusNow = carModel.carType === 'monsterbus' || carModel.carType === 'trackedbus';
    // 🖤💥 On Monster Bus: [8] releases ONLY the smoke stored inside the bus!
    if (gameStarted && !isWalking && isMonsterBusNow && !e.repeat) {
      const pct = Math.round(busSmokeTank);
      if (pct <= 0) {
        busSmokeReleasing = false;
        audio.playConeHit();
        showToast('🖤 버스 안에 저장된 매연이 없습니다! 먼저 [9] 키를 눌러 버스 안에 매연을 저장해 두세요.');
      } else {
        busSmokeCollecting = false;
        busSmokeReleasing = true;
        busSmokeReleasePower = 0.85 + (busSmokeTank / 100) * 1.15;
        audio.playMissileLaunch();
        showToast(`🖤💨 [8] 버스 안에 저장해 둔 매연 ${pct}% 방출 시작!!`);
      }
    }
    // 🟨⬆️ On 2m Gold Hidden 1-Wheel Cube: pressing [8] pushes the wheel DOWN, launches the cube UP into a jump, then pulls the wheel back UP!
    else if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'onewheelcube' && !e.repeat) {
      if ((!physics.airborne || physics.vy < 1.5) && cubeJumpLaunchTimer <= 0) {
        if (typeof carModel.triggerCubeWheelJump === 'function') carModel.triggerCubeWheelJump();
        cubeJumpLaunchTimer = 0.14;
      }
    }
    // 🪂 On Jet Cyber i8: pressing [8] (without [9]) deploys/retracts the 3D Parachute!
    else if (gameStarted && !isWalking && carModel.carType === 'customjet' && !input.key9 && !e.repeat) {
      const opened = physics.toggleParachute();
      audio.playBoostPad();
      showToast(
        opened
          ? '🪂 [8] 제트 사이버 i8 낙하산 전개!! 안전하게 천천히 하강합니다!'
          : '⚡ [8] 낙하산을 접었습니다!'
      );
    }
    // ▶️ [8] Right Orange Edge Blinker on Blue & White Rectangle Monster Truck!
    else if (gameStarted && !isWalking && !physics.jetMode && (carModel.carType === 'rectmonster' || carModel.carType === 'rectcar') && !input.key9 && !input.key0 && !e.repeat) {
      turnSignalState = turnSignalState === 'right' ? null : 'right';
      turnSignalTimer = 0;
      turnSignalBlinkOn = !!turnSignalState;
      audio.playTurnSignalClick(true);
      showToast(turnSignalState === 'right' ? '▶️ [8] 렉탱글 몬스터 오른쪽 주황 깜빡이 ON!' : '▶️ [8] 오른쪽 깜빡이 OFF');
    }
    // ◀️ [8] Left Turn Signal Blinker (Rolls-Royce Phantom ONLY!)
    else if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'rollsroyce' && !input.key9 && !input.key0 && !e.repeat) {
      turnSignalState = turnSignalState === 'left' ? null : 'left';
      turnSignalTimer = 0;
      turnSignalBlinkOn = !!turnSignalState;
      audio.playTurnSignalClick(true);
      showToast(turnSignalState === 'left' ? '◀️ [8] 롤스로이스 좌회전 깜빡이 ON!' : '◀️ [8] 깜빡이 OFF');
    }
  }
  if (code === 'Digit9' || code === 'Numpad9') {
    input.key9 = true;
    if (gameStarted && !isWalking && carModel.carType === 'railsynth') return;
    if (gameStarted && !isWalking && carModel.carType === 'railsynthpure') {
      if (!e.repeat) {
        audio.playMissileLaunch();
        showToast('🔥🔫 [9] 후방 양쪽 화염방사기 발사!! 꾹 누르면 뒤쪽 적·차·나무를 불태워 버립니다!!');
      }
      return;
    }
    if (gameStarted && !isWalking && carModel.carType === 'synthcreative') {
      if (!e.repeat) {
        carModel.triggerSynthHammer();
        audio.playCrash(1.0, true);
        audio.playMissileLaunch();
        const fwdH = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
        const smashPos = physics.pos.clone().addScaledVector(fwdH, 3.8);
        particles.emitCrashBurst(smashPos.clone().add(new THREE.Vector3(0, 0.8, 0)), new THREE.Vector3(0, 1, 0), 1.0, true);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(smashPos.clone().add(new THREE.Vector3(0, 0.8, 0)), 55);
        let smashed = 0;
        if (currentMap && Array.isArray(currentMap.trafficCars)) {
          for (const tc of currentMap.trafficCars) {
            if (!tc || !tc.pos || tc.crushed || tc._synthLaunch) continue;
            if (Math.hypot(tc.pos.x - smashPos.x, tc.pos.z - smashPos.z) < 12.0) {
              smashed++;
              const push = tc.pos.clone().sub(smashPos).normalize();
              tc._synthLaunch = {
                vx: push.x * 26,
                vy: 26 + Math.random() * 8,
                vz: push.z * 26,
                pitchVel: 11,
                rollVel: 12,
                yawVel: 9,
                floorY: tc.pos.y,
                lastX: tc.pos.x,
                lastZ: tc.pos.z,
                crashed: false,
              };
              tc.knockTimer = 7.5;
              tc.knockVel.set(0, 0, 0);
              tc.knockSpin = 0;
            }
          }
        }
        if (activeWorld === 'rainforest' && rainforestMap) {
          const rfHits = rainforestMap.checkDestroyables(smashPos, 60, true, 2.8);
          smashed += rfHits.length;
          rfHits.forEach((ev) => particles.emitCrashBurst(ev.pos, new THREE.Vector3(0, 1, 0), 0.9, true));
        }
        if (thiefSystem && thiefSystem.active) {
          const sEv = thiefSystem.sliceBySynthwave(smashPos, true);
          if (sEv) {
            smashed++;
            spawnSlicedHalves(sEv.pos, sEv.color, sEv.isPlane);
            addCoins(sEv.reward);
          }
        }
        camShake = Math.min(0.95, camShake + 0.48);
        if (smashed > 0) {
          totalScore += smashed * 450;
          addCoins(smashed * 35);
          audio.playCoinEarn();
        }
        showToast(smashed > 0 ? `⚡💥 [9] 플라즈마 충격파 펄스 (${smashed}개 격파)!!` : '⚡🔮 [9] 360° 플라즈마 충격파 펄스 발사!! 주변 차량과 장애물을 날려버립니다!');
      }
      return;
    }
    const isMonsterBusNow = carModel.carType === 'monsterbus' || carModel.carType === 'trackedbus';
    // 🚐💎 On Treasure Van: [9] swings rear double doors wide open & blasts 3D Gold Bars, Diamonds & Cash Bills!
    if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'treasurevan' && !input.key8 && !input.key0 && !e.repeat) {
      carModel.triggerVanLootDoors();
      spawnTreasureVanLoot();
      audio.playBoostPad();
      showToast('🪙💎💵 [9] 보물 밴 대방출!! 금괴·다이아몬드·현금이 쏟아집니다!!');
    }
    // 🪽 On Blue & White Rectangle Monster Truck: [9] deploys / retracts the Active Rear Aero Tail Wing!
    else if (gameStarted && !isWalking && !physics.jetMode && (carModel.carType === 'rectmonster' || carModel.carType === 'rectcar' || carModel.carType === 'rainbowmonster' || carModel.carType === 'rainbowtruck') && !input.key8 && !input.key0 && !e.repeat) {
      rectMonsterTailOpen = !rectMonsterTailOpen;
      if (rectMonsterTailOpen) audio.playBoostPad();
      else audio.playConeHit();
      showToast(
        rectMonsterTailOpen
          ? '🪽⚡ [9] 액티브 리어 테일 윙 전개!! 브레이크 시 에어브레이크 작동! ([9] 다시 눌러 수납)'
          : '🪽 [9] 액티브 리어 테일 윙을 차체 안으로 수납했습니다!'
      );
    }
    // 🪂 On 4x4 Drag Racer: [9] pops the Braking Parachute OUT of the rear blue bag / packs it back IN!
    else if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'dragracer' && !input.key8 && !input.key0 && !e.repeat) {
      dragChuteOpen = !dragChuteOpen;
      if (dragChuteOpen) audio.playBoostPad();
      else audio.playConeHit();
      showToast(
        dragChuteOpen
          ? '🪂💨 [9] 뒤쪽 파란 가방에서 드래그 낙하산 전개!! 강력하게 감속합니다! ([9] 다시 눌러 수납)'
          : '🎒 [9] 낙하산을 뒤쪽 파란 가방 안으로 다시 집어넣었습니다!'
      );
    }
    // 🖤📥 On Monster Bus: [9] quietly stores exhaust smoke INSIDE the bus (no external swirl dots!)
    else if (gameStarted && !isWalking && isMonsterBusNow && !e.repeat) {
      busSmokeCollecting = !busSmokeCollecting;
      if (busSmokeCollecting) {
        busSmokeReleasing = false;
        audio.playConeHit();
        showToast(`🖤🔒 [9] 매연 저장 모드 ON — 버스 안에 매연을 차곡차곡 저장합니다! (현재 ${Math.round(busSmokeTank)}%)`);
      } else {
        audio.playConeHit();
        showToast(`🖤💾 [9] 매연 저장 완료! 버스 안에 ${Math.round(busSmokeTank)}% 그대로 보관 중 ([8] 키로 방출)`);
      }
    }
    // ▶️ [9] Right Turn Signal Blinker (Rolls-Royce Phantom ONLY!)
    else if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'rollsroyce' && !input.key8 && !input.key0 && !e.repeat) {
      turnSignalState = turnSignalState === 'right' ? null : 'right';
      turnSignalTimer = 0;
      turnSignalBlinkOn = !!turnSignalState;
      audio.playTurnSignalClick(true);
      showToast(turnSignalState === 'right' ? '▶️ [9] 롤스로이스 우회전 깜빡이 ON!' : '▶️ [9] 깜빡이 OFF');
    }
    // 🖤💨 [9] Put Exhaust Inside Engine (1st press) -> Spread Stored Exhaust Everywhere (2nd press) — works on RailCube & combustion cars!
    else if (gameStarted && !isWalking && !physics.jetMode && !input.key8 && !input.key0 && !e.repeat) {
      if (!engineSmokeCollecting) {
        engineSmokeCollecting = true;
        engineSmokeSpreading = false;
        audio.playConeHit();
        showToast(`🖤🔒 [9] Putting exhaust inside the engine! (${Math.round(engineSmokeTank)}% stored — press [9] again to spread!)`);
      } else {
        engineSmokeCollecting = false;
        engineSmokeSpreading = true;
        engineSmokeTank = Math.max(engineSmokeTank, 45);
        audio.playBoostPad();
        showToast('💨🖤💥 [9] Spreading all stored engine exhaust everywhere!!');
      }
    }
  }
  if (code === 'Digit0' || code === 'Numpad0') input.key0 = true;

  if (!gameStarted) return;

  // 🤖 [8]+[9]+[0] simultaneously in Pickup Truck OR Custom 8-Wheel Shotgun Monster Truck deploys the 3D Bomb Disposal Robot + Ticking Bomb!
  if (
    isBombRobotTruck(carModel.carType) &&
    input.key8 &&
    input.key9 &&
    input.key0 &&
    !robotComboTriggered &&
    !shopOpen
  ) {
    robotComboTriggered = true;
    bombRobot.deployFromTruck(physics.pos, physics.yaw, currentMap, carModel.carType);
    carModel.setRobotDeployed(true);
    audio.playBoostPad();
    showToast(`🤖 ${getBombTruckLabel(carModel.carType)}에서 폭탄 제거 로봇 출동!! [S] 로봇 화면 · 방향키 이동 · [B/V/C/X/G] 관절 조종!`);
    return;
  }

  // ✈️ Board/Pilot Real Jumbo Airliner ([SPACE] or [E] at ANY Gate 1~5 or parked airliner, walking OR riding!)
  if (
    (code === 'Space' || code === 'KeyE') &&
    gameStarted &&
    !e.repeat &&
    activeWorld === 'village' &&
    !airlinerMode &&
    !driveThruOpen &&
    !inventoryOpen &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen
  ) {
    const activePos = airportCartMode
      ? villageMap.airportCart.pos
      : isWalking
        ? sansChar.pos
        : physics.pos;
    if (villageMap.isNearBoardableAirliner(activePos)) {
      boardVillageAirlinerAt(activePos);
      return;
    }
    if (code === 'Space') {
      if (airportCartMode) {
        airportCartMode = false;
        sansChar.pos.copy(villageMap.airportCart.pos).add(new THREE.Vector3(2.2, 0, 0));
        sansChar.root.visible = true;
        audio.playConeHit();
        showToast('♿ 공항 환자용 전동 카트에서 내렸습니다!');
        return;
      }
      if (isWalking && villageMap.isNearAirportCart(sansChar.pos)) {
        airportCartMode = true;
        sansChar.root.visible = false;
        audio.playBoostPad();
        showToast('♿🏥 공항 환자·교통약자용 전동 카트 탑승!! [WASD] 공항 내부 자유 이동 · [SPACE] 하차!');
        return;
      }
    }
  }

  // 🚜 Excavator (포크레인) Dig & Dump Gravel/Dirt from ANY floor OR Construction Site mounds with [SPACE]!
  if (
    code === 'Space' &&
    gameStarted &&
    !e.repeat &&
    !isWalking &&
    !physics.jetMode &&
    carModel.carType === 'excavator' &&
    !driveThruOpen &&
    !inventoryOpen &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen
  ) {
    triggerExcavatorDigOrDump();
    return;
  }

  // 📺 Drive-Thru / Walk-In Restaurant Order Computer ([SPACE] opens menu when near kiosk or indoor counter!)
  if (
    code === 'Space' &&
    gameStarted &&
    !e.repeat &&
    !driveThruOpen &&
    !inventoryOpen &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen &&
    nearDriveThruZone &&
    (nearDriveThruZone.station === 'order' || nearDriveThruZone.station === 'indoor')
  ) {
    toggleDriveThruModal(true);
    return;
  }

  // Number keys [1]-[5] quickly select a menu item when the Drive-Thru Order Computer is open!
  if (driveThruOpen && !e.repeat) {
    const dtMap = { Digit1: 'burger', Digit2: 'fries', Digit3: 'chicken', Digit4: 'icecream', Digit5: 'pizza' };
    if (dtMap[code]) {
      placeDriveThruOrder(dtMap[code]);
      return;
    }
  }

  // 🎒 [9]+[0] simultaneously opens/closes the Sans & Driver Inventory (works in Sans mode AND Driving mode!)
  if (input.key9 && input.key0 && !input.key8 && !invComboTriggered && !shopOpen && !printerOpen && !vaultOpen) {
    invComboTriggered = true;
    toggleInventoryModal();
    return;
  }

  // [6]+[7] simultaneously sleeps in the House Bedroom Bed OR Private Jet Bedroom Bed!
  if (input.key6 && input.key7 && !sleepComboTriggered && !shopOpen && (activeWorld === 'house' || inJetInterior)) {
    sleepComboTriggered = true;
    if (inJetInterior) {
      doPrivateJetSleep();
    } else {
      doHouseSleep();
    }
    return;
  }

  // [2]+[3] simultaneously grabs the 3D Fuel Nozzle for manual refueling!
  if (input.key2 && input.key3 && !nozzleComboTriggered && !shopOpen) {
    nozzleComboTriggered = true;
    grabFuelNozzleManual();
    return;
  }

  // [8]+[9] enters/exits RV Interior (when NOT operating Excavator/Tower Crane/Bomb Robot Truck OR Monster Bus Smoke!)
  if (
    input.key8 &&
    input.key9 &&
    !rvComboTriggered &&
    !shopOpen &&
    !isBombRobotTruck(carModel.carType) &&
    carModel.carType !== 'excavator' &&
    carModel.carType !== 'towercrane' &&
    carModel.carType !== 'monsterbus' &&
    carModel.carType !== 'trackedbus' &&
    carModel.carType !== 'dragracer'
  ) {
    rvComboTriggered = true;
    toggleRVInterior();
    return;
  }

  if (code === 'KeyB') {
    if (gameStarted && isWalking && !shopOpen && !e.repeat) {
      // 🤏💨 [B] ON-FOOT SNATCH: Quick lunge & snatch gems/loot from thieves, museum cases, or nearby items!
      const fwdX = Math.sin(sansChar.yaw || 0);
      const fwdZ = Math.cos(sansChar.yaw || 0);
      sansChar.pos.x += fwdX * 1.45;
      sansChar.pos.z += fwdZ * 1.45;
      const thiefSnEv = thiefSystem && thiefSystem.active ? thiefSystem.playerSnatchOnFoot(sansChar.pos) : null;
      const pedSnEv =
        !thiefSnEv && pedestrians && typeof pedestrians.snatchNearby === 'function'
          ? pedestrians.snatchNearby(sansChar.pos, activeWorld)
          : null;
      if (pedSnEv && thiefSystem && thiefSystem.active) {
        // Snatching from a citizen alerts nearby Police Officers to come arrest you!
        thiefSystem.playerHeistTimer = 16.0;
        thiefSystem.playerHeistOrigin.copy(sansChar.pos);
        thiefSystem.playerHeistNotified = false;
      }
      const snEv = thiefSnEv || pedSnEv;
      if (snEv) {
        addCoins(snEv.reward);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(snEv.pos, 22);
        audio.playCoinEarn();
        showToast(snEv.msg);
      } else {
        // Quick playful snatch grab!
        addCoins(25);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(sansChar.pos, 10);
        audio.playConeHit();
        showToast('🤏💨 [B] 스내치 대시! (시민·경찰·도둑·은행 금고·보석 박물관 가까이에서 누르면 물건을 낚아챕니다! +25 🪙)');
      }
      return;
    }
    toggleShopModal();
    return;
  }
  if (code === 'KeyI') {
    if (!shopOpen && !printerOpen && !vaultOpen && !driveThruOpen && !inventoryOpen) {
      toggleJetInterior();
    }
    return;
  }
  if (code === 'KeyP' && !e.repeat) {
    // Open interactive 3D Printer if walking right next to the 3D printer in My House (101F or House-Village), else toggle Music!
    const nearHousePrinter =
      isWalking &&
      ((activeWorld === 'house' &&
        houseMap.printerPos &&
        Math.hypot(sansChar.pos.x - houseMap.printerPos.x, sansChar.pos.z - houseMap.printerPos.z) < 4.5) ||
        (activeWorld === 'housevillage' &&
          houseVillageMap.printerPos &&
          Math.hypot(sansChar.pos.x - houseVillageMap.printerPos.x, sansChar.pos.z - houseVillageMap.printerPos.z) < 4.5));
    if (nearHousePrinter) {
      togglePrinterModal();
    } else {
      toggleInGameMusic();
    }
    return;
  }
  // 🚛 Monster Truck Hauler Unload / Reload ([E] key!)
  if (
    code === 'KeyE' &&
    gameStarted &&
    !e.repeat &&
    !airlinerMode &&
    !inRVInterior &&
    !inJetInterior &&
    !physics.flying &&
    !physics.jetMode &&
    !shopOpen &&
    !printerOpen &&
    !vaultOpen &&
    !driveThruOpen &&
    !inventoryOpen
  ) {
    if (!isWalking && carModel.carType === 'hauler') {
      unloadMonsterFromHauler();
      return;
    }
    if (
      parkedHauler &&
      parkedHauler.world === activeWorld &&
      Math.hypot((isWalking ? sansChar.pos.x : physics.pos.x) - parkedHauler.pos.x, (isWalking ? sansChar.pos.z : physics.pos.z) - parkedHauler.pos.z) < 18
    ) {
      reloadMonsterOntoHauler();
      return;
    }
  }

  // 🛗⚡ Dual Side-by-Side 100-Story Elevators: Normal Elevator (Blue) + FASTEST Supersonic Elevator (Gold/Magenta)!
  if (
    (code === 'Digit4' || code === 'Numpad4' || code === 'Digit2' || code === 'Numpad2' || code === 'Digit5' || code === 'Numpad5' || code === 'KeyE') &&
    activeWorld === 'house' &&
    !shopOpen &&
    !printerOpen &&
    !(input.key2 && input.key3)
  ) {
    const pNow = isWalking ? sansChar.pos : physics.pos;
    const dNorm = Math.hypot(pNow.x - houseMap.elevatorPos.x, pNow.z - houseMap.elevatorPos.z);
    const dFast = houseMap.fastElevatorPos
      ? Math.hypot(pNow.x - houseMap.fastElevatorPos.x, pNow.z - houseMap.fastElevatorPos.z)
      : 999;
    const specialLabels = [
      '1층 (거실 · 안방 · 내 방)',
      '2층 (그랜드 뷔페 · 디저트 · 회전초밥)',
      '3층 (보물 금고 · 금/현금 언덕)',
      '4층 (골드·에메랄드·현금 컨베이어 공장!)',
    ];
    if (dFast < 3.4 && dFast <= dNorm) {
      let fl;
      if (code === 'KeyE' || code === 'Digit5' || code === 'Numpad5') {
        fl = houseMap.setFastElevatorFloor(houseMap.fastElevatorFloor >= 100 ? 0 : 100);
      } else {
        const isUp = code === 'Digit4' || code === 'Numpad4';
        fl = houseMap.moveFastElevator(isUp ? 10 : -10);
      }
      audio.playBoostPad();
      const floorLabel =
        fl < 4
          ? specialLabels[fl]
          : fl === 100
            ? '👑🌴 101층 최상층 럭셔리 루프탑! (미니풀·골드/에메랄드/다이아 분수!!)'
            : fl === 99
              ? '👑 100층 다이아몬드·골드·현금 펜트하우스!'
              : `${fl + 1}층 (골드·현금·다이아몬드 보물층!)`;
      showToast(`⚡🚀 초고속 엘리베이터 WARP!! → ${floorLabel} ([4]+10층 · [2]-10층 · [E]루프탑 직행!)`);
      return;
    }
    if (dNorm < 3.4) {
      let fl;
      if (code === 'KeyE') {
        fl = houseMap.setElevatorFloor(houseMap.elevatorFloor >= 100 ? 0 : 100);
      } else if (code === 'Digit5' || code === 'Numpad5') {
        fl = houseMap.moveElevator(10);
      } else {
        const isUp = code === 'Digit4' || code === 'Numpad4';
        fl = houseMap.moveElevator(isUp ? 1 : -1);
      }
      audio.playCoinEarn();
      const floorLabel =
        fl < 4
          ? specialLabels[fl]
          : fl === 100
            ? '👑🌴 101층 최상층 럭셔리 루프탑! (미니풀·골드/에메랄드/다이아 분수!!)'
            : fl === 99
              ? '👑 100층 다이아몬드·골드·현금 펜트하우스!'
              : `${fl + 1}층 (골드·현금·다이아몬드 보물층!)`;
      showToast(`🛗 일반 엘리베이터! → ${floorLabel} ([4]+1층 · [2]-1층 · [E]루프탑)`);
      return;
    }
  }
  if (code === 'Escape' && (shopOpen || printerOpen || vaultOpen || driveThruOpen || inventoryOpen)) {
    toggleShopModal(false);
    togglePrinterModal(false);
    toggleVaultModal(false);
    toggleDriveThruModal(false);
    toggleInventoryModal(false);
    return;
  }
  if ((code === 'Escape' || code === 'KeyZ') && gameStarted && !e.repeat) {
    openMainMenu(false);
    return;
  }
  if (shopOpen || printerOpen || vaultOpen || driveThruOpen || inventoryOpen) return;

  if (code === 'KeyV') doFreeRefuel();
  // 🪑 [2] Sit Down — ONLY when standing right next to a chair (~5cm from seat edge, 1.15m center radius); never sits away from a chair!
  if ((code === 'Digit2' || code === 'Numpad2') && isWalking && !input.key3 && !e.repeat) {
    const nearChair =
      !sansChar.isSitting && currentMap && typeof currentMap.findNearestChair === 'function'
        ? currentMap.findNearestChair(sansChar.pos, 1.15)
        : null;
    const res = sansChar.toggleSit(nearChair);
    audio.playConeHit();
    if (res.tooFar) {
      showToast('🪑 의자 바로 앞까지 가까이 다가가야 앉을 수 있습니다!');
    } else if (res.sitting && res.chair) {
      if (res.chair.activity === 'computer') {
        showToast('💻 [2] Sans sat at the Computer Desk and started working & typing! ([2]/WASD to stand up)');
      } else if (res.chair.activity === 'sushi') {
        showToast('🍣 [2] Sans sat at the Infinite Sushi Belt and started eating fresh Sushi! ([2]/WASD to stand up)');
      } else if (res.chair.activity === 'dessert') {
        showToast('🍕🍰 [2] Sans sat at the Dessert Bar and started eating Pizza & Cake! ([2]/WASD to stand up)');
      } else {
        showToast(`🪑 [2] Sans sat on ${res.chair.label}! Press [3] to eat or [2]/WASD to stand up!`);
      }
    } else {
      showToast('🧍 [2] Sans stood back up!');
    }
  }
  if ((code === 'Digit3' || code === 'Numpad3') && isWalking && !input.key2 && !e.repeat) {
    const prefFood = sansChar.seatedChair ? sansChar.seatedChair.preferredFood : null;
    const foodLabel = sansChar.triggerEat(prefFood);
    audio.playCoinEarn();
    showToast(`${foodLabel} [3] YUM!! Sans is eating ${foodLabel}! (Press [3] again to switch foods!)`);
  }
  // 🚆 [L] Board / Exit the 100% Autonomous Self-Driving Bullet Train (zero driving needed!)
  if (code === 'KeyL' && gameStarted && !e.repeat) {
    toggleAutoTrainMode();
    return;
  }
  if ((code === 'Digit1' || code === 'Numpad1') && !(isBombRobotTruck(carModel.carType) && bombRobot.deployed)) {
    fireNuclearMissile(false);
  }
  if ((code === 'Digit0' || code === 'Numpad0') && !input.key9 && !(isBombRobotTruck(carModel.carType) && (input.key8 || input.key9 || bombRobot.deployed))) {
    fireNuclearMissile(true);
  }
  if (code === 'KeyK' && !isWalking) {
    const on = carModel.toggleWipers();
    audio.playConeHit();
    showToast(on ? '🌧️ [K] 차량 와이퍼 작동 ON!' : '☀️ [K] 차량 와이퍼 OFF');
  }
  // 🚌 8-Wheel Monster Bus 4 Drive Modes: [5] Sport, [4] Eco, [3] Mountain Climb, [2] Amphibious!
  if (!isWalking && !physics.jetMode && carModel.carType === 'monsterbus' && !e.repeat) {
    const busModeKeyMap = {
      Digit5: 'sport',
      Numpad5: 'sport',
      Digit4: 'eco',
      Numpad4: 'eco',
      Digit3: 'climb',
      Numpad3: 'climb',
      Digit2: 'amphibious',
      Numpad2: 'amphibious',
    };
    const requestedMode = busModeKeyMap[code];
    if (requestedMode && !(input.key2 && input.key3)) {
      const activeMode = physics.setBusDriveMode(requestedMode);
      updateCarUI();
      audio.playBoostPad();
      const modeToasts = {
        sport: '🔥🏁 [5] 8륜 몬스터 버스 — 스포츠 모드 ON!! 최고속도·가속력 대폭 폭발!',
        eco: '🍃🔋 [4] 8륜 몬스터 버스 — 에코 모드 ON!! 초절약 연비 & 부드러운 주행!',
        climb: '⛰️🦾 [3] 8륜 몬스터 버스 — 등산 모드 ON!! 초강력 8륜 등판 토크 & 리프트 서스펜션!',
        amphibious: '🌊🚤 [2] 8륜 몬스터 버스 — 수륙양용 모드 ON!! 바다·물 위에서도 쾌속 항해!',
        normal: '🚌 8륜 몬스터 버스 — 일반 주행 모드로 복귀했습니다!',
      };
      showToast(modeToasts[activeMode] || modeToasts.normal);
      return;
    }
  }
  if (code === 'KeyO') toggleFighterJetMode();
  // 🟦⬜ [2] UP / [3] DOWN Adjustable Hydraulic Ride Height on Blue & White Rectangle Monster & Street Car!
  if (!isWalking && !physics.jetMode && (carModel.carType === 'rectmonster' || carModel.carType === 'rectcar' || carModel.carType === 'rainbowmonster' || carModel.carType === 'rainbowtruck') && !e.repeat) {
    const isStreetR = carModel.carType === 'rectcar' || carModel.carType === 'rainbowmonster';
    const maxLift = isStreetR ? 0.55 : 1.25;
    const minLift = isStreetR ? -0.18 : -0.55;
    const step = isStreetR ? 0.15 : 0.3;
    if ((code === 'Digit2' || code === 'Numpad2') && !input.key3) {
      rectMonsterLift = Math.min(maxLift, Math.round((rectMonsterLift + step) * 100) / 100);
      audio.playBoostPad();
      showToast(`⬆️ [2] 블루·화이트 렉탱글 차고 UP!! (${rectMonsterLift >= 0 ? '+' : ''}${rectMonsterLift.toFixed(2)}m)`);
      return;
    }
    if ((code === 'Digit3' || code === 'Numpad3') && !input.key2) {
      rectMonsterLift = Math.max(minLift, Math.round((rectMonsterLift - step) * 100) / 100);
      audio.playConeHit();
      showToast(`⬇️ [3] 블루·화이트 렉탱글 차고 DOWN!! (${rectMonsterLift >= 0 ? '+' : ''}${rectMonsterLift.toFixed(2)}m)`);
      return;
    }
  }
  if ((code === 'Digit3' || code === 'Numpad3') && !isWalking && !input.key2 && carModel.carType === 'railcube' && !e.repeat) {
    // ⛷️❄️ [3] Off-Road Rail Cube Car SKIING MODE — Deploys twin 3D skis underneath & glides smoothly across Ice & Snow!
    physics.railCubeSkiMode = !physics.railCubeSkiMode;
    if (physics.railCubeSkiMode) {
      audio.playBoostPad();
      showToast('⛷️❄️ [3] 오프로드 레일 큐브카 스키 모드 ON!! 얼음과 눈 위를 스키처럼 부드럽게 활강합니다!');
    } else {
      audio.playConeHit();
      showToast('🚙 [3] 레일 큐브카 스키 모드 OFF — 일반 캐터필러 트랙 복귀!');
    }
  }
  if ((code === 'Digit4' || code === 'Numpad4') && isWalking && !e.repeat) {
    // ⛷️❄️ [4] ON FOOT: Equip/Unequip 3D Racing Skis so Sans can SKI down snow slopes!
    const skiOn = sansChar.toggleSkiMode();
    audio.playBoostPad();
    showToast(
      skiOn
        ? '⛷️❄️ [4] 샌즈 스키 장착!! WASD로 눈 위를 활강·카빙하고 SPACE로 스키 점프하세요!'
        : '🧍 [4] 스키 해제 — 일반 도보 모드 복귀!'
    );
  }
  if ((code === 'Digit4' || code === 'Numpad4') && !isWalking && carModel.carType !== 'monsterbus' && !e.repeat) {
    if (carModel.carType === 'railsynth') {
      // ⛓️🪚🔊 [4] Start / Stop Flat Rail Synthwave Silver Wrist Chainsaw (VROOM ON / STOP OFF!)
      railChainsawOn = !railChainsawOn;
      carModel.railChainsawActive = railChainsawOn;
      if (railChainsawOn) {
        audio.playMissileLaunch();
        audio.playBoostPad();
        showToast('⛓️🪚🔊 [4] 은색 전기톱 시동 ON!! VROOM!! 나무·차·도둑·비행기 절단 시작!!');
      } else {
        audio.playConeHit();
        showToast('🛑 [4] 은색 전기톱 정지 OFF (다시 [4]를 누르면 시동!)');
      }
    } else if (carModel.carType === 'railsynthpure') {
      // 💨🔥💥 [4] QUAD EXHAUST BLAST ATTACK on Rail Synthwave Pure!
      const exPts = carModel.getExhaustWorldPositions();
      const fwdEx = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
      const backEx = fwdEx.clone().negate();
      audio.playMissileLaunch();
      audio.playCrash(0.95, true);
      if (typeof particles.emitMegaSmokeBlast === 'function') {
        particles.emitMegaSmokeBlast(0.28, exPts, physics.vel, fwdEx, 2.2);
      }
      if (typeof particles.emitUnderbodyFlames === 'function') {
        particles.emitUnderbodyFlames(0.28, exPts, physics.vel, backEx, false);
      }
      exPts.forEach((p) => {
        if (typeof particles.emitSparks === 'function') particles.emitSparks(p, 16);
      });
      // Blast & launch any traffic cars behind the quad exhausts!
      let hitCount = 0;
      if (currentMap && Array.isArray(currentMap.trafficCars)) {
        for (const tc of currentMap.trafficCars) {
          if (!tc || !tc.pos || tc.crushed) continue;
          const rel = tc.pos.clone().sub(physics.pos);
          const behindDist = rel.dot(backEx);
          const sideDist = Math.abs(rel.x * fwdEx.z - rel.z * fwdEx.x);
          if (behindDist > 0.5 && behindDist < 28 && sideDist < 8.5) {
            hitCount++;
            tc._synthLaunch = {
              vx: backEx.x * 28 + (Math.random() - 0.5) * 6,
              vy: 24 + Math.random() * 8,
              vz: backEx.z * 28 + (Math.random() - 0.5) * 6,
              pitchVel: 10,
              rollVel: 8,
              yawVel: 7,
              floorY: tc.pos.y,
              lastX: tc.pos.x,
              lastZ: tc.pos.z,
              crashed: false,
            };
            tc.knockTimer = 7.5;
            tc.knockVel.set(0, 0, 0);
            tc.knockSpin = 0;
            particles.emitCrashBurst(tc.pos, new THREE.Vector3(0, 1, 0), 1.0, true);
          }
        }
      }
      // Blast thief cars & destroyable rainforest trees behind the exhaust!
      const blastCenter = physics.pos.clone().addScaledVector(backEx, 10);
      if (thiefSystem && thiefSystem.active) {
        const bEv = thiefSystem.blindByExhaust(exPts, 28);
        const sEv = thiefSystem.sliceBySynthwave(blastCenter, true);
        if (sEv) {
          hitCount++;
          spawnSlicedHalves(sEv.pos, sEv.color, sEv.isPlane);
          addCoins(sEv.reward);
        } else if (bEv) {
          hitCount++;
        }
      }
      if (activeWorld === 'rainforest' && rainforestMap) {
        const rfEvs = rainforestMap.checkDestroyables(blastCenter, 60, true, 3.2);
        hitCount += rfEvs.length;
        rfEvs.forEach((ev) => particles.emitCrashBurst(ev.pos, new THREE.Vector3(0, 1, 0), 0.9, true));
      }
      camShake = Math.min(0.85, camShake + 0.35);
      if (hitCount > 0) {
        totalScore += hitCount * 350;
        addCoins(hitCount * 30);
        audio.playCoinEarn();
      }
      showToast(
        hitCount > 0
          ? `💨🔥💥 [4] 쿼드 배기가스 공격 명중 (${hitCount}개 격파)!! (+${hitCount * 350} PTS)`
          : '💨🔥 [4] 쿼드 배기가스 화염 공격 발사!! 뒤쪽 차·도둑·나무를 날려버립니다!'
      );
    } else if (carModel.carType === 'railcube') {
      // 🚙 [4] Off-Road Rail Cube Car 30 km/h Precision Top Speed Mode!
      physics.crawl10Mode = !physics.crawl10Mode;
      if (physics.crawl10Mode) {
        physics.unlimitedTopSpeed = false;
        audio.playConeHit();
        showToast('🚙 [4] 오프로드 레일 큐브카 최고속도 30 km/h 모드 ON!!');
      } else {
        audio.playBoostPad();
        showToast('🚙 [4] 30 km/h 모드 OFF — 기본 최고속도 100 km/h 복귀!');
      }
    } else if (thiefSystem && thiefSystem.active) {
      // 🔨💥 [4] Drop the Giant Hydraulic Smoosh Press onto the nearest Thief Car to SMOOSH it flat!
      const smEv = thiefSystem.triggerSkySmoosh(physics.pos);
      if (smEv) {
        audio.playMissileLaunch();
        showToast(smEv.msg);
      } else {
        audio.playConeHit();
        showToast('🔨 [4] 스무시 프레스: 마을/고속도로에서 검은색 도둑 차 가까이 있을 때 누르면 납작하게 찌그러뜨립니다!');
      }
    } else {
      audio.playConeHit();
      showToast('🔨 [4] 마을/고속도로 맵에서 도둑 차를 만나면 [4] 키로 유압 프레스를 떨어뜨려 납작하게 스무시할 수 있어요!');
    }
  }
  if ((code === 'Digit5' || code === 'Numpad5') && !isWalking && carModel.carType !== 'monsterbus' && !e.repeat) {
    // 🚀 [5] Remove / Toggle Top-Speed Limiter on ground vehicles (Jets stay safely capped!)
    if (physics.jetMode || carModel.carType === 'customjet') {
      audio.playConeHit();
      showToast('✈️ Jets stay at a controlled flight speed limit while airborne!');
    } else {
      physics.unlimitedTopSpeed = !physics.unlimitedTopSpeed;
      if (physics.unlimitedTopSpeed) {
        physics.crawl10Mode = false;
        audio.playBoostPad();
        showToast('🚀♾️ [5] TOP SPEED LIMITER REMOVED!! Unlimited speed ON!');
      } else {
        audio.playConeHit();
        showToast('🛑 [5] Top Speed Limiter RESTORED (100 km/h Rail Cube / 50 km/h Hiking Mode)');
      }
    }
  }
  if (code === 'KeyJ') cycleJetModel();
  if (code === 'KeyF') toggleSansWalkMode();
  if (code === 'KeyN') {
    // ⚔️🌊 [N] Equip & Use Tanjiro's Black Nichirin Katana immediately!
    if (!isWalking) {
      toggleSansWalkMode();
      const w = sansChar.equipWeapon(0);
      audio.playKatanaDraw();
      showToast(`⚔️🌊 [N] ${w.name} 발도!! [N] 또는 클릭/[G]로 베기 · [M] 다른 무기 교체!`);
    } else if (!sansChar.isKatanaEquipped()) {
      const w = sansChar.equipWeapon(0);
      audio.playKatanaDraw();
      showToast(`⚔️🌊 [N] ${w.name} 장착!! [N] / 클릭 / [G]로 베기!`);
    } else {
      // Already holding the Katana -> pressing [N] performs a razor-sharp Water Breathing Slash!
      fireSansPistol();
    }
  }
  if (code === 'KeyM' && !e.repeat) {
    if (isWalking) {
      const w = sansChar.cycleGun();
      audio.playConeHit();
      if (w) showToast(`🔫 ${w.name} 장착! 클릭 / [G] 키로 발사!`);
      else showToast('✋ 총을 집어넣었습니다!');
    } else {
      toggleEnginePower();
    }
  }
  if (code === 'KeyY') {
    if (physics.jetMode) cycleJetModel();
    else cycleCarModel();
  }
  if (code === 'KeyQ' && !isWalking && !physics.jetMode && (carModel.carType === 'customcube' || carModel.carType === 'militarycube')) {
    fireVehicleTurretCannon();
  }
  if (code === 'KeyG' || code === 'KeyX' || code === 'Enter') {
    if (isWalking) {
      fireSansPistol();
    } else if (physics.jetMode && (carModel.jetType === 'b2' || carModel.jetType === 'b52')) {
      fireNuclearMissile(false);
    } else if (!physics.jetMode && carModel.carType === 'excavator') {
      triggerExcavatorDigOrDump();
    } else if (!physics.jetMode && (carModel.carType === 'apc' || carModel.carType === 'tank' || carModel.carType === 'customcube' || carModel.carType === 'militarycube')) {
      fireVehicleTurretCannon();
    }
  }
  if (code === 'KeyC') {
    if (autoTrainMode) {
      autoTrainCabView = !autoTrainCabView;
      showToast(autoTrainCabView ? '🚆 [C] 자동기차 기관실 1인칭 시점! (FRONT CAB VIEW)' : '🚆 [C] 자동기차 파노라마 시점! (CHASE VIEW)');
    } else {
      cycleCamera();
    }
  }
  if (code === 'KeyR') doRepair();
  if (code === 'KeyT') {
    const canDoubleOrange =
      !isWalking &&
      !physics.jetMode &&
      (carModel.carType === 'customcube' ||
        carModel.carType === 'militarycube' ||
        carModel.carType === 'tank' ||
        carModel.carType === 'apc');
    if (canDoubleOrange) {
      doubleOrangeBulletMode = !doubleOrangeBulletMode;
      if (doubleOrangeBulletMode) audio.playBoostPad();
      else audio.playConeHit();
      showToast(
        doubleOrangeBulletMode
          ? '🟠🔥 [T] DOUBLE ORANGE BULLETS ON!! 주황색 탄환이 2배(더블)로 동시 발사됩니다!'
          : '🔫 [T] DOUBLE ORANGE BULLETS OFF (단발 주황색 탄환)'
      );
    } else {
      cycleTimeOfDay();
    }
  }
  if (code === 'KeyU') {
    if (!isWalking && carModel.carType === 'customjet') {
      const falling = physics.toggleFreeFall();
      audio.playMissileLaunch();
      showToast(
        falling
          ? '⬇️ [U] 제트 사이버 i8 세로 수직 낙하 모드!! [8] 키를 눌러 낙하산을 펼치세요! 🪂'
          : '⚡ [U] 수직 낙하 모드 해제!'
      );
    } else if (!isWalking && carModel.carType === 'flatsolar') {
      flatSolarLightsOn = !flatSolarLightsOn;
      audio.playTurnSignalClick(true);
      showToast(flatSolarLightsOn ? '💡 [U] 평평한 태양광 6륜차 라이트 ON!!' : '🌑 [U] 평평한 태양광 6륜차 라이트 OFF');
    } else if (!isWalking) {
      extraHighBeams = !extraHighBeams;
      audio.playTurnSignalClick(true);
      showToast(extraHighBeams ? '💡⚡ [U] 초강력 하이빔 라이트 ON!!' : '💡 [U] 하이빔 라이트 OFF');
    } else {
      toggleMute();
    }
  }
  // 🌀 [ / , = Instant 180° Drift Spin! ] / . = Instant 360° Drift Spin! (Left or Right!)
  if ((code === 'BracketLeft' || code === 'Comma') && gameStarted && !isWalking && !physics.jetMode && !e.repeat) {
    const dir = input.left ? 1 : input.right ? -1 : -1;
    if (physics.triggerSpinDrift(180, dir)) {
      audio.playBoostPad();
      showToast(dir > 0 ? '↩️🔥 180° 좌회전 드리프트 스핀!!' : '↪️🔥 180° 우회전 드리프트 스핀!!');
    }
  }
  if ((code === 'BracketRight' || code === 'Period') && gameStarted && !isWalking && !physics.jetMode && !e.repeat) {
    const dir = input.left ? 1 : input.right ? -1 : -1;
    if (physics.triggerSpinDrift(360, dir)) {
      audio.playBoostPad();
      showToast(dir > 0 ? '🌀🔥 360° 좌회전 풀 스핀 드리프트!!' : '🌀🔥 360° 우회전 풀 스핀 드리프트!!');
    }
  }
  if (code === 'KeyH') {
    const nextWorld = worldOrder[(worldOrder.indexOf(activeWorld) + 1) % worldOrder.length];
    switchWorld(nextWorld, true);
  }
});

let mouseTriggerHeld = false;
canvas.addEventListener('mousedown', (e) => {
  if (gameStarted && e.button === 0) {
    mouseTriggerHeld = true;
    if (isWalking) {
      fireSansPistol();
    } else if (!physics.jetMode && carModel.carType === 'excavator') {
      triggerExcavatorDigOrDump();
    } else if (!physics.jetMode && carModel.carType === 'excavator') {
      triggerExcavatorDigOrDump();
    } else if (!physics.jetMode && (carModel.carType === 'apc' || carModel.carType === 'tank' || carModel.carType === 'customcube' || carModel.carType === 'militarycube')) {
      fireVehicleTurretCannon();
    }
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseTriggerHeld = false;
});
window.addEventListener('blur', () => {
  mouseTriggerHeld = false;
  cubeSpikeLineEnabled = false;
  carModel.cubeSpikeDeployTimer = 0;
});

window.addEventListener('keyup', (e) => {
  const code = e.code;
  if (code === 'KeyW' || code === 'ArrowUp') input.up = false;
  if (code === 'KeyS' || code === 'ArrowDown') input.down = false;
  if (code === 'KeyA' || code === 'ArrowLeft') input.left = false;
  if (code === 'KeyD' || code === 'ArrowRight') input.right = false;
  if (code === 'Space') input.handbrake = false;
  if (code === 'ShiftLeft' || code === 'ShiftRight') input.boost = false;
  if (code === 'KeyQ') {
    input.brakeQ = false;
    input.shootQ = false;
  }
  if (code === 'KeyE') {
    cubeSpikeLineEnabled = false;
    carModel.cubeSpikeDeployTimer = 0;
  }
  if (code === 'KeyE' || code === 'ControlLeft') input.flyDown = false;
  if (code === 'Digit1' || code === 'Numpad1') input.key1 = false;
  if (code === 'KeyG' || code === 'KeyX') input.keyG = false;
  if (code === 'Digit2' || code === 'Numpad2') {
    input.key2 = false;
    nozzleComboTriggered = false;
  }
  if (code === 'Digit3' || code === 'Numpad3') {
    input.key3 = false;
    nozzleComboTriggered = false;
  }
  if (code === 'Digit5' || code === 'Numpad5') {
    input.key5 = false;
  }
  if (code === 'Digit6' || code === 'Numpad6') {
    input.key6 = false;
    sleepComboTriggered = false;
  }
  if (code === 'Digit7' || code === 'Numpad7') {
    input.key7 = false;
    sleepComboTriggered = false;
  }
  if (code === 'ArrowUp') robotInput.arrowUp = false;
  if (code === 'ArrowDown') robotInput.arrowDown = false;
  if (code === 'ArrowLeft') robotInput.arrowLeft = false;
  if (code === 'ArrowRight') robotInput.arrowRight = false;
  if (code === 'KeyB') robotInput.keyB = false;
  if (code === 'KeyV') robotInput.keyV = false;
  if (code === 'KeyC') robotInput.keyC = false;
  if (code === 'KeyX') robotInput.keyX = false;
  if (code === 'KeyG') robotInput.keyG = false;
  if (code === 'Digit1' || code === 'Numpad1') robotInput.key1 = false;
  if (code === 'Digit8' || code === 'Numpad8') {
    input.key8 = false;
    rvComboTriggered = false;
    robotComboTriggered = false;
  }
  if (code === 'Digit9' || code === 'Numpad9') {
    input.key9 = false;
    rvComboTriggered = false;
    robotComboTriggered = false;
    invComboTriggered = false;
  }
  if (code === 'Digit0' || code === 'Numpad0') {
    input.key0 = false;
    robotComboTriggered = false;
    invComboTriggered = false;
  }
});

// ==================== UI ELEMENTS ====================
const startScreen = document.getElementById('start-screen');
const hud = document.getElementById('hud');
const startBtn = document.getElementById('start-btn');
const impactFlash = document.getElementById('impact-flash');

const elZoneName = document.getElementById('zone-name');
const elZoneSub = document.getElementById('zone-sub');
const elRouteNo = document.querySelector('.road-sign-route');
const elDistanceKm = document.getElementById('distance-km');
const elTopSpeed = document.getElementById('top-speed');
const elNearMiss = document.getElementById('near-miss');
const elCoinBalance = document.getElementById('coin-balance');
const elShopCoinVal = document.getElementById('shop-coin-val');
const elShopModal = document.getElementById('shop-modal');
const btnShopClose = document.getElementById('shop-close-btn');
const elPrinterModal = document.getElementById('printer-modal');
const btnPrinterClose = document.getElementById('printer-close-btn');
const elVaultModal = document.getElementById('vault-modal');
const btnVaultClose = document.getElementById('vault-close-btn');
const elVaultInput = document.getElementById('vault-input');
const elVaultStatus = document.getElementById('vault-status');
const btnVaultSubmit = document.getElementById('vault-submit-btn');
const elRobotHud = document.getElementById('robot-hud');
const elRobotBombStatus = document.getElementById('robot-bomb-status');

function setRobotControlMode(on) {
  robotControlMode = !!on && bombRobot.deployed;
  if (elRobotHud) elRobotHud.classList.toggle('hidden', !robotControlMode);
  if (robotControlMode) {
    input.up = input.down = input.left = input.right = input.handbrake = input.boost = input.brakeQ = false;
    audio.playBoostPad();
    showToast('🤖 폭탄 제거 로봇 조종 화면 ON! 방향키 이동 · [B/V/C/X/G] 관절 · [S] 종료');
  } else {
    robotInput.arrowUp = robotInput.arrowDown = robotInput.arrowLeft = robotInput.arrowRight = false;
    robotInput.keyB = robotInput.keyV = robotInput.keyC = robotInput.keyX = robotInput.keyG = false;
    showToast(`🛻 ${getBombTruckLabel(carModel.carType)} 시점으로 복귀했습니다! (다시 [S] 누르면 로봇 화면)`);
  }
}
let printerOpen = false;
let printerAutoPrompted = false;
let vaultOpen = false;
let vaultAutoPrompted = false;
const elStorePrompt = document.getElementById('store-prompt');
const elTotalScore = document.getElementById('total-score');
const elBestDrift = document.getElementById('best-drift');

const elDriftBanner = document.getElementById('drift-banner');
const elDriftGrade = document.getElementById('drift-grade');
const elLiveDrift = document.getElementById('live-drift-points');
const elDriftMult = document.getElementById('drift-mult');
const elDriftAngle = document.getElementById('drift-angle');
const elRestPrompt = document.getElementById('reststop-prompt');
const elExcavatorPrompt = document.getElementById('excavator-prompt');
const elRvPrompt = document.getElementById('rv-prompt');
const elSansPrompt = document.getElementById('sans-prompt');
const elFlightPrompt = document.getElementById('flight-prompt');
const elJetPrompt = document.getElementById('jet-prompt');
const elJetNameBanner = document.getElementById('jet-name-banner');
const elDriveThruPrompt = document.getElementById('drivethru-prompt');
const elToast = document.getElementById('event-toast');
const driveThruModal = document.getElementById('drivethru-modal');
const driveThruCloseBtn = document.getElementById('drivethru-close-btn');
const inventoryModal = document.getElementById('inventory-modal');
const inventoryCloseBtn = document.getElementById('inventory-close-btn');
const inventoryGrid = document.getElementById('inventory-grid');
const btnInventory = document.getElementById('btn-inventory');

function toggleDriveThruModal(forceState) {
  const next = typeof forceState === 'boolean' ? forceState : !driveThruOpen;
  driveThruOpen = next;
  if (driveThruModal) driveThruModal.classList.toggle('hidden', !driveThruOpen);
  if (driveThruOpen) {
    input.up = input.down = input.left = input.right = input.boost = input.handbrake = false;
    audio.playConeHit();
  }
}

function placeDriveThruOrder(itemId) {
  const item = DRIVE_THRU_CATALOG[itemId];
  if (!item) return;
  const isIndoorCounter = nearDriveThruZone && nearDriveThruZone.station === 'indoor';
  toggleDriveThruModal(false);
  if (isIndoorCounter) {
    // Ordered right at the walk-in indoor counter -> receive immediately into inventory!
    playerInventory[item.id] = (playerInventory[item.id] || 0) + 1;
    audio.playCashRegister();
    showToast(`🎁 매장 카운터에서 [${item.icon} ${item.name}] 즉시 수령!! [9+0] 동시 입력으로 인벤토리 열기!`);
    autoSaveGame();
  } else {
    pendingDriveThruOrder = item;
    audio.playCoinEarn();
    showToast(`✅ [${item.icon} ${item.name}] 주문 완료! 앞으로 이동해 픽업 창구(황금 구역)에서 받으세요! ➡️`);
  }
}

function renderInventoryModal() {
  if (!inventoryGrid) return;
  const entries = Object.entries(playerInventory).filter(([, qty]) => qty > 0);
  if (entries.length === 0) {
    inventoryGrid.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;padding:24px;color:#94a3b8;font-weight:700;">🎒 인벤토리가 비어 있습니다!<br/>마을의 🍔 맥드라이브(드라이브스루 또는 매장 안)에서 주문해 아이템을 모아 보세요!</div>';
    return;
  }
  inventoryGrid.innerHTML = entries
    .map(([id, qty]) => {
      const it = DRIVE_THRU_CATALOG[id] || { icon: '🎁', name: id, desc: '특별 아이템' };
      return `<button class="shop-item inv-use-btn" data-use="${id}">
        <span class="item-icon">${it.icon}</span>
        <span class="item-name">${it.name} (x${qty})</span>
        <span class="item-desc">${it.desc}</span>
        <span class="item-price">클릭해서 사용</span>
      </button>`;
    })
    .join('');
  inventoryGrid.querySelectorAll('.inv-use-btn').forEach((btn) => {
    btn.addEventListener('click', () => useInventoryItem(btn.dataset.use));
  });
}

function useInventoryItem(itemId) {
  if (!playerInventory[itemId] || playerInventory[itemId] <= 0) return;
  const item = DRIVE_THRU_CATALOG[itemId];
  playerInventory[itemId] -= 1;
  if (playerInventory[itemId] <= 0) delete playerInventory[itemId];
  if (itemId === 'burger') {
    physics.fuel = 100;
    physics.nitro = 100;
  } else if (itemId === 'fries') {
    physics.energyDrinkTimer = 25;
    physics.nitro = 100;
  } else if (itemId === 'chicken') {
    carModel.repairAll();
    updateDamageHUD();
  } else if (itemId === 'icecream') {
    addCoins(100);
  } else if (itemId === 'pizza') {
    physics.fuel = 100;
    physics.nitro = 100;
    carModel.repairAll();
    updateDamageHUD();
  }
  audio.playCoinEarn();
  showToast(`✨ [${item ? `${item.icon} ${item.name}` : itemId}] 사용 완료!! 효과가 즉시 발동되었습니다!`);
  renderInventoryModal();
  autoSaveGame();
}

function toggleInventoryModal(forceState) {
  const next = typeof forceState === 'boolean' ? forceState : !inventoryOpen;
  inventoryOpen = next;
  if (inventoryOpen) {
    renderInventoryModal();
    input.up = input.down = input.left = input.right = input.boost = input.handbrake = false;
    audio.playConeHit();
  }
  if (inventoryModal) inventoryModal.classList.toggle('hidden', !inventoryOpen);
}

if (driveThruCloseBtn) driveThruCloseBtn.addEventListener('click', () => toggleDriveThruModal(false));
if (inventoryCloseBtn) inventoryCloseBtn.addEventListener('click', () => toggleInventoryModal(false));
if (btnInventory) btnInventory.addEventListener('click', () => toggleInventoryModal());
document.querySelectorAll('.dt-menu-btn').forEach((btn) => {
  btn.addEventListener('click', () => placeDriveThruOrder(btn.dataset.item));
});

const elSpeedVal = document.getElementById('speed-val');
const elSpeedUnit = document.getElementById('speed-unit');
const elGearVal = document.getElementById('gear-val');
const elFuelBox = document.getElementById('fuel-above-gear');
const elFuelPct = document.getElementById('fuel-pct');
const elFuelFill = document.getElementById('fuel-fill');
const elFuelTimer = document.getElementById('fuel-timer');
const elRpmVal = document.getElementById('rpm-val');
const elRpmUnit = document.getElementById('rpm-unit');
const elRpmFill = document.getElementById('rpm-fill');
const elNitroPct = document.getElementById('nitro-pct');
const elNitroFill = document.getElementById('nitro-fill');

const elCarNameLabel = document.getElementById('car-name-label');
const elOverallHp = document.getElementById('overall-health');
const elPartsLost = document.getElementById('parts-lost');
const elRepairHint = document.getElementById('repair-hint');

const btnShop = document.getElementById('btn-shop');
const btnRefuel = document.getElementById('btn-refuel');
const btnRv = document.getElementById('btn-rv');
const btnNuke = document.getElementById('btn-nuke');
const btnYacht = document.getElementById('btn-yacht');
const btnJet = document.getElementById('btn-jet');
const btnPrivateJet = document.getElementById('btn-private-jet');
const btnMusic = document.getElementById('btn-music');
function toggleInGameMusic() {
  const track = audio.cycleMusic();
  if (track) {
    if (btnMusic) btnMusic.textContent = '🎶 재생중 [P]';
    if (btnMute) btnMute.textContent = '🔊';
    showToast(`🎵 [P] 노래 재생: ${track.name} (다시 [P] 누르면 다음 곡 / 끄기!)`);
  } else {
    if (btnMusic) btnMusic.textContent = '🎵 노래 [P]';
    showToast('🔇 [P] 노래를 껐습니다! (다시 [P] 누르면 음악 ON)');
  }
}
const btnJetInterior = document.getElementById('btn-jet-interior');
const btnAutoTrain = document.getElementById('btn-autotrain');
const btnSwapJet = document.getElementById('btn-swap-jet');
const btnSans = document.getElementById('btn-sans');
const btnSwapCar = document.getElementById('btn-swap-car');
const btnWorld = document.getElementById('btn-world');
const btnTime = document.getElementById('btn-time');
const btnCam = document.getElementById('btn-cam');
const btnRepair = document.getElementById('btn-repair');
const btnMute = document.getElementById('btn-mute');

const minimapCanvas = document.getElementById('minimap-canvas');
const mmCtx = minimapCanvas.getContext('2d');
const elMinimapLabel = document.getElementById('minimap-label');

// ==================== LIVE 3D REST STOP REFUELING WIRE ====================
const liveFuelWireMat = new THREE.MeshStandardMaterial({
  color: '#22c55e',
  emissive: '#4ade80',
  emissiveIntensity: 2.2,
  roughness: 0.25,
  metalness: 0.4,
});
let liveFuelWireMesh = null;
const liveFuelNozzleLight = new THREE.PointLight('#22c55e', 0, 14);
scene.add(liveFuelNozzleLight);

function updateLiveFuelWire(elapsed) {
  const active = physics.refuelWireActiveTimer > 0 && physics.refuelAnchorPos;
  if (!active) {
    if (liveFuelWireMesh) liveFuelWireMesh.visible = false;
    liveFuelNozzleLight.intensity = 0;
    return;
  }

  const start = physics.refuelAnchorPos;
  const sideRight = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
  const end = physics.pos.clone().addScaledVector(sideRight, 0.95).add(new THREE.Vector3(0, 1.05, 0));
  const mid = start.clone().lerp(end, 0.5);
  mid.y = Math.min(start.y, end.y) - 0.55 + Math.sin(elapsed * 12) * 0.08;

  const curve = new THREE.CatmullRomCurve3([start, mid, end]);
  const geo = new THREE.TubeGeometry(curve, 16, 0.11, 8, false);
  if (!liveFuelWireMesh) {
    liveFuelWireMesh = new THREE.Mesh(geo, liveFuelWireMat);
    scene.add(liveFuelWireMesh);
  } else {
    liveFuelWireMesh.geometry.dispose();
    liveFuelWireMesh.geometry = geo;
    liveFuelWireMesh.visible = true;
  }
  liveFuelWireMat.emissiveIntensity = 1.8 + Math.sin(elapsed * 16) * 0.9;
  liveFuelNozzleLight.position.copy(end);
  liveFuelNozzleLight.intensity = 10 + Math.sin(elapsed * 16) * 4;
}

function formatFuelCooldown(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

function updateFuelHUD() {
  if (!elFuelPct || !elFuelFill) return;
  const pct = Math.max(0, Math.min(100, Math.round(physics.fuel)));
  elFuelPct.textContent = `${pct}%`;
  elFuelFill.style.width = `${pct}%`;

  const color = pct >= 50 ? '#4ade80' : pct >= 20 ? '#facc15' : '#ef4444';
  elFuelPct.style.color = color;
  elFuelFill.style.background =
    pct >= 50
      ? 'linear-gradient(90deg, #22c55e, #4ade80)'
      : pct >= 20
        ? 'linear-gradient(90deg, #eab308, #facc15)'
        : 'linear-gradient(90deg, #dc2626, #ef4444)';

  if (elFuelBox) {
    elFuelBox.classList.toggle('low', pct < 20 && physics.refuelWireActiveTimer <= 0);
    elFuelBox.classList.toggle('refueling', physics.refuelWireActiveTimer > 0);
  }
  if (elFuelTimer) {
    if (physics.refuelWireActiveTimer > 0) {
      elFuelTimer.textContent = '⛽ 노즐 주유중!';
      elFuelTimer.style.color = '#4ade80';
    } else {
      elFuelTimer.textContent = '[2+3] 노즐잡기';
      elFuelTimer.style.color = '#86efac';
    }
  }
}

// ==================== PERSISTENT AUTO-SAVE (LOCALSTORAGE — SURVIVES CLOSING GAME!) ====================
const SAVE_KEY = 'super_drift_3d_autosave_v1';

function autoSaveGame() {
  try {
    const data = {
      coins: Math.floor(coins),
      totalScore: Math.floor(totalScore),
      bestDrift: Math.floor(bestDrift),
      topSpeedKmh: Math.round(topSpeedKmh),
      nearMissCount,
      totalDistanceMeters: Math.round(totalDistanceMeters),
      fuel: Math.round(physics.fuel),
      goldenPistol: !!sansChar.goldenPistol,
      playerInventory,
      activeWorld: inJetInterior ? jetSavedWorld : inRVInterior ? rvSavedWorld : activeWorld,
      carType: carModel.carType,
      jetType: carModel.jetType,
      timeIdx,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function loadAutoSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.coins === 'number') coins = d.coins;
    if (typeof d.totalScore === 'number') totalScore = d.totalScore;
    if (typeof d.bestDrift === 'number') bestDrift = d.bestDrift;
    if (typeof d.topSpeedKmh === 'number') topSpeedKmh = d.topSpeedKmh;
    if (typeof d.nearMissCount === 'number') nearMissCount = d.nearMissCount;
    if (typeof d.totalDistanceMeters === 'number') totalDistanceMeters = d.totalDistanceMeters;
    if (typeof d.fuel === 'number') physics.fuel = THREE.MathUtils.clamp(d.fuel, 10, 100);
    if (d.playerInventory && typeof d.playerInventory === 'object') {
      playerInventory = { ...d.playerInventory };
    }
    if (d.goldenPistol) {
      sansChar.upgradeGoldenPistol();
      const priceEl = document.getElementById('price-goldpistol');
      if (priceEl) priceEl.textContent = '✅ 보유중';
    }
    if (typeof d.timeIdx === 'number' && timeModes[d.timeIdx]) {
      timeIdx = d.timeIdx;
      const mode = timeModes[timeIdx];
      allOutdoorMaps.forEach((m) => m.setTimeOfDay(mode));
      btnTime.textContent = timeLabels[mode];
    }
    if (d.carType && d.carType !== 'railcar' && CAR_SPECS[d.carType]) {
      selectCar(d.carType, false);
      document.querySelectorAll('#car-buttons .time-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.car === d.carType);
      });
    }
    if (d.jetType && JET_SPECS[d.jetType]) {
      selectJet(d.jetType);
      document.querySelectorAll('#jet-buttons .time-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.jet === d.jetType);
      });
    }
    if (d.activeWorld && worldOrder.includes(d.activeWorld)) {
      switchWorld(d.activeWorld, false);
      document.querySelectorAll('#map-buttons .time-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.map === d.activeWorld);
      });
    }
    updateCoinHUD();
    elTotalScore.textContent = totalScore.toLocaleString();
    elBestDrift.textContent = bestDrift.toLocaleString();
    if (elTopSpeed) elTopSpeed.textContent = `${Math.round(topSpeedKmh)}`;
    if (elNearMiss) elNearMiss.textContent = `${nearMissCount}`;
    if (elDistanceKm) elDistanceKm.textContent = `${(totalDistanceMeters / 1000).toFixed(2)} KM`;
  } catch {
    // Ignore corrupt saved state
  }
}

window.addEventListener('beforeunload', autoSaveGame);

// ==================== DRIFT COINS & 24H CONVENIENCE STORE SHOP ([B]) ====================
function updateCoinHUD() {
  const val = Math.floor(coins);
  if (elCoinBalance) elCoinBalance.textContent = val.toLocaleString();
  if (elShopCoinVal) elShopCoinVal.textContent = `🪙 ${val.toLocaleString()}`;
}

function addCoins(amount) {
  if (amount <= 0) return;
  coins += amount;
  updateCoinHUD();
}

function doHouseSleep() {
  const distMaster = Math.hypot(sansChar.pos.x - houseMap.bedPos.x, sansChar.pos.z - houseMap.bedPos.z);
  const distMyBed = Math.hypot(sansChar.pos.x - 19.6, sansChar.pos.z - -12.5);
  if (distMaster > 11 && distMyBed > 11) {
    showToast('🛏️ 안방이나 내 방 침대 근처로 가서 [6]+[7] 키를 동시에 눌러 잠을 자세요!');
    return;
  }
  // Smooth cozy fade to sleep & wake up to sunny morning!
  impactFlash.style.background = 'rgba(2, 6, 23, 0.96)';
  impactFlash.style.opacity = '1';
  audio.playCashRegister();
  addCoins(50);
  sansChar.speedBuffTimer = 20;
  setTimeout(() => {
    timeIdx = timeModes.indexOf('day');
    allOutdoorMaps.forEach((m) => m.setTimeOfDay('day'));
    currentMap.setTimeOfDay('day');
    btnTime.textContent = timeLabels.day;
    impactFlash.style.opacity = '0';
    setTimeout(() => {
      impactFlash.style.background =
        'radial-gradient(circle at center, transparent 40%, rgba(239, 68, 68, 0.7) 100%)';
    }, 300);
    autoSaveGame();
    showToast('😴 [6+7] 침대에서 꿀잠을 자고 상쾌한 아침을 맞이했습니다! +50 🪙');
  }, 650);
}

function grabFuelNozzleManual() {
  // Manual Fuel Nozzle Grab ([2]+[3] simultaneously!): attaches 3D fuel hose & pumps fuel up to 100%!
  if (!physics.refuelAnchorPos || physics.pos.distanceTo(physics.refuelAnchorPos) > 45) {
    const sideRight = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
    physics.refuelAnchorPos = physics.pos
      .clone()
      .addScaledVector(sideRight, 3.8)
      .add(new THREE.Vector3(0, 4.2, 0));
  }
  physics.refuelWireActiveTimer = 2.4;
  audio.playBoostPad();
  updateFuelHUD();
  autoSaveGame();
  showToast('⛽ [2+3] 주유 노즐을 잡았습니다! 수동 주유 중... (100% 충전!)');
}

function doFreeRefuel() {
  grabFuelNozzleManual();
}

function toggleShopModal(forceState) {
  shopOpen = typeof forceState === 'boolean' ? forceState : !shopOpen;
  if (elShopModal) elShopModal.classList.toggle('hidden', !shopOpen);
  if (shopOpen) {
    // Release movement keys while shopping
    input.up = input.down = input.left = input.right = input.handbrake = input.boost = false;
    updateCoinHUD();
  }
}

function purchaseShopItem(itemId) {
  const catalog = {
    energy: { price: 40, label: '🥤 초강력 에너지 드링크' },
    snack: { price: 60, label: '🍙 삼각김밥 & 컵라면' },
    fuelcan: { price: 50, label: '⛽ 고급 주유 팩' },
    repairkit: { price: 80, label: '🔧 프리미엄 수리 키트' },
    goldpistol: { price: 150, label: '🔫 샌즈 황금 속사 피스톨' },
    nukepack: { price: 120, label: '☢️ 메가 핵미사일 럭키박스' },
  };
  const item = catalog[itemId];
  if (!item) return;

  if (itemId === 'goldpistol' && sansChar.goldenPistol) {
    showToast('✅ 이미 황금 속사 피스톨을 보유하고 있습니다!');
    return;
  }
  if (coins < item.price) {
    showToast(`🪙 코인 부족! (${item.price} 코인 필요) — 드리프트해서 코인을 모아보세요!`);
    return;
  }

  coins -= item.price;
  audio.playCashRegister();
  updateCoinHUD();

  if (itemId === 'energy') {
    physics.nitro = 100;
    physics.energyDrinkTimer = 20;
    showToast('🥤 에너지 드링크 구매! 니트로 100% + 20초 부스터 절약!');
  } else if (itemId === 'snack') {
    sansChar.speedBuffTimer = 30;
    carModel.repairAll();
    updateDamageHUD();
    showToast('🍙 삼각김밥 & 컵라면 섭취! 샌즈 30초 초고속 대시 & 슈퍼점프!');
  } else if (itemId === 'fuelcan') {
    physics.fuel = 100;
    physics.nitro = 100;
    updateFuelHUD();
    showToast('⛽ 고급 주유 팩 구매! 연료·니트로 100% 풀충전!');
  } else if (itemId === 'repairkit') {
    physics.repairInPlace();
    updateDamageHUD();
    showToast('🔧 프리미엄 수리 키트 사용! 차량 100% 완전 복구!');
  } else if (itemId === 'goldpistol') {
    sansChar.upgradeGoldenPistol();
    const priceEl = document.getElementById('price-goldpistol');
    if (priceEl) priceEl.textContent = '✅ 보유중';
    showToast('🔫 샌즈 황금 속사 피스톨 업그레이드 완료! ([F] 하차 후 발사!)');
  } else if (itemId === 'nukepack') {
    totalScore += 3000;
    elTotalScore.textContent = totalScore.toLocaleString();
    toggleShopModal(false);
    nukeCooldown = 0;
    fireNuclearMissile(true);
    showToast('☢️ 메가 핵 럭키박스 개봉! 즉시 발사 + 3,000점 보너스!');
  }
  autoSaveGame();
}

// ==================== 🚛 MONSTER TRUCK HAULER UNLOAD / RELOAD ([E]) ====================
function unloadMonsterFromHauler() {
  if (carModel.carType !== 'hauler' || physics.flying || physics.jetMode) return;
  const hPos = physics.pos.clone();
  const hYaw = physics.yaw;
  const hCol = carModel.basePaintColor ? `#${carModel.basePaintColor.getHexString()}` : '#dc2626';

  if (parkedHauler && parkedHauler.mesh) {
    scene.remove(parkedHauler.mesh);
  }
  const emptyMesh = createEmptyParkedHauler(hCol);
  emptyMesh.position.copy(hPos);
  emptyMesh.rotation.y = hYaw;
  scene.add(emptyMesh);
  parkedHauler = {
    mesh: emptyMesh,
    pos: hPos,
    yaw: hYaw,
    world: activeWorld,
    color: hCol,
  };

  // Unload & immediately drive the Monster Truck right off the lowered rear ramp!
  selectCar('cybermonster', false);
  const fwd = new THREE.Vector3(Math.sin(hYaw), 0, Math.cos(hYaw));
  physics.pos.copy(hPos).addScaledVector(fwd, -11.5);
  physics.pos.y = Math.max(hPos.y, 0.25);
  physics.yaw = hYaw + Math.PI;
  physics.vel.copy(fwd).multiplyScalar(-10);
  physics.forwardSpeed = 10;
  physics._syncTransform();
  particles.emitCarWashBubbles(physics.pos);
  audio.playBoostPad();
  showToast('🛻💨 수송 트럭 경사로를 내려 몬스터 트럭을 빼서 탑승했습니다!! 다시 트럭 뒤로 와서 [E] 키로 실을 수 있어요!');
}

function reloadMonsterOntoHauler() {
  if (!parkedHauler) return;
  const hPos = parkedHauler.pos.clone();
  const hYaw = parkedHauler.yaw;
  const hCol = parkedHauler.color;
  if (parkedHauler.mesh) scene.remove(parkedHauler.mesh);
  parkedHauler = null;

  if (isWalking) {
    isWalking = false;
    sansChar.hide();
    if (btnSans) btnSans.textContent = '💀 하차 [F]';
    if (elSansPrompt) elSansPrompt.classList.add('hidden');
  }
  selectCar('hauler', false);
  carModel.setPaintColor(hCol);
  physics.pos.copy(hPos);
  physics.yaw = hYaw;
  physics.vel.set(0, 0, 0);
  physics.forwardSpeed = 0;
  physics._syncTransform();
  audio.playBoostPad();
  showToast('🚛✅ 몬스터 트럭을 수송 트럭 적재함에 다시 싣고 탑승했습니다! ([E] 키로 언제든 다시 하차)');
}

function doPrivateJetSleep() {
  impactFlash.style.background = 'rgba(2, 6, 23, 0.96)';
  impactFlash.style.opacity = '1';
  audio.playCoinEarn();
  showToast('🛏️💤 전용기 침실에서 꿀잠 자는 중... 연료·니트로 100% 풀충전!');
  physics.fuel = 100;
  physics.nitro = 100;
  setTimeout(() => {
    impactFlash.style.opacity = '0';
    setTimeout(() => {
      impactFlash.style.background = 'rgba(255, 80, 40, 0.45)';
    }, 350);
    showToast('☀️ 전용기 침실에서 상쾌하게 일어났습니다! [I] 키로 조종석에 복귀하세요!');
  }, 1500);
}

// ==================== 👑 PRIVATE JET SUMMON ([P]) & WALK-IN LUXURY CABIN ([I]) ====================
function summonPrivateJet() {
  if (activeWorld === 'busminigame') {
    showToast('🚌 Blue Bus Mini-Game! Only the Blue Monster Bus is allowed here! Drive into the Exit Portal to leave!');
    return;
  }
  if (inJetInterior) {
    toggleJetInterior();
    return;
  }
  if (inRVInterior) {
    toggleRVInterior();
  }
  airlinerMode = false;
  autoTrainMode = false;
  if (btnAutoTrain) btnAutoTrain.textContent = '🚆 자동기차 [L]';
  airportCartMode = false;
  if (isWalking) {
    isWalking = false;
    sansChar.root.scale.setScalar(1.0);
    sansChar.hide();
    if (btnSans) btnSans.textContent = '💀 하차 [F]';
    if (elSansPrompt) elSansPrompt.classList.add('hidden');
  }
  selectJet('privatejet');
  document.querySelectorAll('#jet-buttons .time-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.jet === 'privatejet');
  });
  if (!physics.jetMode) {
    physics.toggleJetMode();
  }
  carModel.root.visible = true;
  audio.playBoostPad();
  if (elCarNameLabel) elCarNameLabel.textContent = `👑 ${carModel.jetSpec.nameKr}`;
  showToast('👑 나만의 흑백 VIP 개인 전용기 소환 완료!! [W/S] 가속 · [Q/SPACE] 상승 · [E] 하강 · [I] 전용기 실내(침실·라운지) 입장!');
}

function toggleJetInterior() {
  if (!inJetInterior && activeWorld === 'busminigame') {
    showToast('🚌 Blue Bus Mini-Game! Only the Blue Monster Bus is allowed here!');
    return;
  }
  if (!inJetInterior) {
    if (inRVInterior) toggleRVInterior();
    airlinerMode = false;
  autoTrainMode = false;
  if (btnAutoTrain) btnAutoTrain.textContent = '🚆 자동기차 [L]';
    airportCartMode = false;
    inJetInterior = true;
    jetSavedWorld = activeWorld;
    jetSavedCarPos.copy(physics.pos);
    jetSavedCarYaw = physics.yaw;
    jetSavedWasJetMode = physics.jetMode;

    allOutdoorMaps.forEach((m) => m.setVisible(false));
    pedestrians.setActiveWorld('__none__');
    carModel.root.visible = false;
    jetInteriorMap.setVisible(true);
    currentMap = jetInteriorMap;
    jetInteriorMap.setTimeOfDay('day');

    isWalking = true;
    sansChar.active = true;
    sansChar.grounded = true;
    sansChar.vy = 0;
    sansChar.pos.set(0, 0.15, 2.2);
    sansChar.yaw = Math.PI;
    sansChar.root.position.copy(sansChar.pos);
    sansChar.root.rotation.set(0, sansChar.yaw, 0);
    // Exact 0.5x scale inside the Private Jet cabin per user request!
    sansChar.root.scale.setScalar(0.5);
    sansChar.root.visible = true;

    if (elMinimapLabel) elMinimapLabel.textContent = '👑 내 전용기 VIP 실내';
    if (btnJetInterior) btnJetInterior.textContent = '🚪 조종석 [I]';
    if (elSansPrompt) elSansPrompt.classList.remove('hidden');
    audio.playBoostPad();
    camPos.set(0, 0, 0);
    showToast('👑 [I] 내 전용기 실내 입장 (캐릭터 0.5배)! 침실([6+7] 잠자기)·라운지·미니바·조종석 탐험 · [I] 또는 [F] 나가기!');
  } else {
    inJetInterior = false;
    jetInteriorMap.setVisible(false);
    sansChar.root.scale.setScalar(1.0);
    carModel.root.visible = true;
    isWalking = false;
    sansChar.hide();
    if (elSansPrompt) elSansPrompt.classList.add('hidden');

    const mapByKey = {
      seoul: seoulMap,
      rainforest: rainforestMap,
      ocean: oceanMap,
      egypt: egyptMap,
      construction: constructionMap,
      junkyard: junkyardMap,
      house: houseMap,
      housevillage: houseVillageMap,
      village: villageMap,
      mountain: mountainMap,
      snowmountain: snowMountainMap,
      skiresort: skiResortMap,
      monsterarena: monsterArenaMap,
      monsterpark: monsterParkMap,
      rainforest: rainforestMap,
      busminigame: busMinigameMap,
      moon: moonMap,
      driftpark: driftParkMap,
      highway: highwayMap,
      widehighway: wideHighwayMap,
      racetrack: raceTrackMap,
      f1circuit: f1CircuitMap,
      dragstrip: dragStripMap,
      military: militaryMap,
      mountainwar: mountainWarMap,
    };
    const restoreMap = mapByKey[jetSavedWorld] || villageMap;
    activeWorld = jetSavedWorld;
    restoreMap.setVisible(true);
    currentMap = restoreMap;
    currentMap.setTimeOfDay(timeModes[timeIdx]);
    pedestrians.setActiveWorld(activeWorld);

    selectJet('privatejet');
    if (jetSavedWasJetMode && !physics.jetMode) {
      physics.toggleJetMode();
    }
    physics.pos.copy(jetSavedCarPos);
    physics.yaw = jetSavedCarYaw;
    physics.vel.set(0, 0, 0);
    physics._syncTransform();

    if (btnJetInterior) btnJetInterior.textContent = '🛋️ 전용기실내 [I]';
    audio.playBoostPad();
    showToast('👑 전용기 조종석으로 돌아왔습니다!');
  }
}

// ==================== WALKABLE 3D CAMPING RV INTERIOR MODE ([I]) ====================
function toggleRVInterior() {
  if (!inRVInterior && isBlockedInsideHouse()) {
    showToast('🏠 집 안 실내에서는 차량을 꺼낼 수 없습니다! 마당으로 나와서 타세요!');
    return;
  }
  if (!inRVInterior) {
    if (physics.jetMode) {
      showToast('✈️ [O] 키로 착륙한 뒤 RV 실내에 들어가세요!');
      return;
    }
    if (carModel.carType !== 'rv') {
      selectCar('rv', false);
    }
    inRVInterior = true;
    rvSavedWorld = activeWorld;
    rvSavedCarPos.copy(physics.pos);
    rvSavedCarYaw = physics.yaw;

    allOutdoorMaps.forEach((m) => m.setVisible(false));
    pedestrians.setActiveWorld('__none__');
    carModel.root.visible = false;
    rvInteriorMap.setVisible(true);
    currentMap = rvInteriorMap;
    rvInteriorMap.setTimeOfDay('sunset');

    isWalking = true;
    sansChar.spawnBesideCar(new THREE.Vector3(2.55, 0.15, 1.8), Math.PI);
    sansChar.pos.set(0, 0.15, 1.8);
    sansChar.yaw = Math.PI;
    sansChar.root.position.copy(sansChar.pos);
    sansChar.root.rotation.set(0, sansChar.yaw, 0);

    if (elMinimapLabel) elMinimapLabel.textContent = '🚐 캠핑카 RV 실내';
    if (btnRv) btnRv.textContent = '🚪 밖으로 [8+9]';
    if (elRvPrompt) elRvPrompt.classList.add('hidden');
    elSansPrompt.classList.remove('hidden');
    audio.playBoostPad();
    camPos.set(0, 0, 0);
    showToast('🚐 [8+9] 캠핑카 RV 실내 입장! TV·주방·침실 탐험 가능 · 침대 휴식 시 풀충전 · [8+9] 나가기');
  } else {
    inRVInterior = false;
    rvInteriorMap.setVisible(false);
jetInteriorMap.setVisible(false);
    carModel.root.visible = true;
    isWalking = false;
    sansChar.hide();
    elSansPrompt.classList.add('hidden');

    const mapByKey = {
      seoul: seoulMap,
      rainforest: rainforestMap,
      ocean: oceanMap,
      egypt: egyptMap,
      construction: constructionMap,
      junkyard: junkyardMap,
      house: houseMap,
      housevillage: houseVillageMap,
      driftpark: driftParkMap,
      highway: highwayMap,
      widehighway: wideHighwayMap,
      racetrack: raceTrackMap,
      f1circuit: f1CircuitMap,
      dragstrip: dragStripMap,
      village: villageMap,
      mountain: mountainMap,
      snowmountain: snowMountainMap,
      skiresort: skiResortMap,
      monsterarena: monsterArenaMap,
      monsterpark: monsterParkMap,
      rainforest: rainforestMap,
      busminigame: busMinigameMap,
      moon: moonMap,
      military: militaryMap,
      mountainwar: mountainWarMap,
    };
    const restoreMap = mapByKey[rvSavedWorld] || seoulMap;
    activeWorld = rvSavedWorld;
    restoreMap.setVisible(true);
    currentMap = restoreMap;
    currentMap.setTimeOfDay(timeModes[timeIdx]);
    pedestrians.setActiveWorld(activeWorld);

    physics.pos.copy(rvSavedCarPos);
    physics.yaw = rvSavedCarYaw;
    physics.vel.set(0, 0, 0);
    physics._syncTransform();

    if (btnRv) btnRv.textContent = '🏠 RV실내 [8+9]';
    updateCarUI();
    audio.playBoostPad();
    camPos.set(0, 0, 0);
    showToast('🚪 캠핑카 RV 밖으로 나왔습니다! 다시 주행하세요!');
  }
}

// ==================== SANS 3D PISTOL FIRE (CLICK / G / X / ENTER) ====================
function fireSansPistol() {
  if (!isWalking) return;
  if (!sansChar.gunEquipped) {
    showToast('⚔️ 먼저 [N] 키를 눌러 탄지로 일륜도 카타나를 꺼내 주세요! ([M] 총기 교체)');
    return;
  }
  const isKatana = sansChar.isKatanaEquipped();
  if (sansChar.shoot()) {
    if (isKatana) {
      audio.playKatanaSlash();
    } else {
      audio.playGunshot();
    }
    camShake = Math.min(0.35, camShake + (isKatana ? 0.16 : 0.12));
  }
}

// ==================== LUXURY YACHT SUMMON TOGGLE ([M]) ====================
function isBlockedInsideHouse() {
  if (activeWorld !== 'house') return false;
  if (carModel.carType === 'indoorquad') return false; // 4-Wheel Indoor Quad is allowed INSIDE the house!
  const p = isWalking ? sansChar.pos : physics.pos;
  return houseMap.isInsideHouseBuilding(p.x, p.z);
}

function togglePrinterModal(forceState) {
  printerOpen = typeof forceState === 'boolean' ? forceState : !printerOpen;
  if (elPrinterModal) elPrinterModal.classList.toggle('hidden', !printerOpen);
  if (printerOpen) {
    input.up = input.down = input.left = input.right = input.handbrake = input.boost = false;
  }
}

let keypadMode = 'vault'; // 'vault' (9999) OR 'escalator' (0000) OR 'door3f' (0000)
let escDoorAutoPrompted = false;
let door3FAutoPrompted = false;
let securityAlarmTimer = 0;
let securityBeepAccum = 0;

function toggleVaultModal(forceState, mode = 'vault') {
  vaultOpen = typeof forceState === 'boolean' ? forceState : !vaultOpen;
  if (vaultOpen) keypadMode = mode;
  if (elVaultModal) elVaultModal.classList.toggle('hidden', !vaultOpen);
  const titleEl = elVaultModal?.querySelector('h2');
  const badgeEl = elVaultModal?.querySelector('.shop-badge');
  if (vaultOpen) {
    input.up = input.down = input.left = input.right = input.handbrake = input.boost = false;
    if (titleEl) {
      titleEl.textContent =
        keypadMode === 'escalator'
          ? '🔐 에스컬레이터 보안문'
          : keypadMode === 'door3f'
            ? '🔐 3층 보물실 보안문'
            : '🔐 3층 보물 금고';
    }
    if (badgeEl) {
      badgeEl.textContent =
        keypadMode === 'escalator'
          ? 'SECURITY GATE'
          : keypadMode === 'door3f'
            ? '3F SECURITY DOOR'
            : '3F VAULT';
    }
    if (elVaultInput) {
      elVaultInput.value = '';
      setTimeout(() => elVaultInput.focus(), 40);
    }
    if (elVaultStatus) {
      elVaultStatus.textContent =
        keypadMode === 'escalator'
          ? '에스컬레이터 보안문 비밀번호 4자리를 입력하세요!'
          : keypadMode === 'door3f'
            ? '3층 보물실 보안문 비밀번호 4자리를 입력하세요!'
            : '3층 보물 금고 비밀번호 4자리를 입력하세요!';
    }
  } else {
    securityAlarmTimer = 0;
    houseMap.escDoorAlarm = false;
    houseMap.door3FAlarm = false;
  }
}

function tryUnlockVault() {
  const code = (elVaultInput?.value || '').trim();
  const expected = keypadMode === 'vault' ? '9999' : '0000';
  if (code === expected) {
    securityAlarmTimer = 0;
    houseMap.escDoorAlarm = false;
    houseMap.door3FAlarm = false;
    if (keypadMode === 'escalator') {
      houseMap.escDoorOpen = true;
      toggleVaultModal(false);
      audio.playCashRegister();
      showToast('🔓 비밀번호 0000 일치! 에스컬레이터 보안문이 열렸습니다!!');
    } else if (keypadMode === 'door3f') {
      houseMap.door3FOpen = true;
      toggleVaultModal(false);
      audio.playCashRegister();
      showToast('🔓 비밀번호 0000 일치! 3층 보물실 보안문이 열렸습니다!!');
    } else {
      houseMap.vaultOpen = true;
      toggleVaultModal(false);
      addCoins(500);
      audio.playCashRegister();
      autoSaveGame();
      showToast('🔓 비밀번호 9999 일치! 3층 보물 금고가 열렸습니다!! 대박 보물 +500 🪙!');
    }
  } else {
    // 🚨 WRONG PASSWORD -> Trigger continuous loud "삐-삐-삐!" Security Alarm!
    securityAlarmTimer = 8.0;
    securityBeepAccum = 0.4;
    if (keypadMode === 'escalator') houseMap.escDoorAlarm = true;
    if (keypadMode === 'door3f') houseMap.door3FAlarm = true;
    audio.playSecurityBeep();
    if (elVaultStatus) elVaultStatus.textContent = '🚨 삐-삐-삐! 비밀번호 오류!! 경고음 작동 중! 다시 입력하세요!';
    if (elVaultInput) {
      elVaultInput.value = '';
      elVaultInput.focus();
    }
    showToast('🚨 삐-삐-삐!! 보안 비밀번호가 틀렸습니다! 경고음이 계속 울립니다!');
  }
}

function toggleEnginePower() {
  physics.engineOff = !physics.engineOff;
  if (physics.engineOff) {
    physics.burnoutActive = false;
    physics.boosting = false;
    if (btnYacht) btnYacht.textContent = '🔇 엔진 OFF [M]';
    audio.playTurnSignalClick(false);
    showToast('🔑🔇 엔진 OFF! 시동이 꺼져 배기가스(매연)가 나오지 않습니다! ([M] 시동 켜기)');
  } else {
    if (btnYacht) btnYacht.textContent = '🔑 엔진 ON [M]';
    audio.playBoostPad();
    showToast('🔑🔥 부릉~! 엔진 시동 ON!');
  }
}

function toggleYachtMode() {
  if (activeWorld === 'busminigame') {
    showToast('🚌 Blue Bus Mini-Game! Only the Blue Monster Bus is allowed here! (Press [2] for Water Mode!)');
    return;
  }
  if (carModel && carModel.carType === 'railcar') {
    showToast('🚄 L0 자기부상열차는 전용 커브 레일 위에서만 초고속 주행합니다! (이탈 방지)');
    return;
  }
  if (isBlockedInsideHouse()) {
    showToast('🏠 집 안 실내에서는 차량을 꺼낼 수 없습니다! 앞마당으로 나와서 타세요!');
    return;
  }
  if (isWalking) {
    toggleSansWalkMode();
  }
  if (physics.jetMode) {
    toggleFighterJetMode();
  }
  if (carModel.carType === 'yacht') {
    selectCar(prevCarIdBeforeYacht, false);
    audio.playBoostPad();
    showToast(`🏎️ ${carModel.spec.nameKr} 모드로 복귀!`);
  } else {
    prevCarIdBeforeYacht = carModel.carType;
    carModel.setCarType('yacht', false);
    physics.flying = false;
    physics.nitro = 100;
    updateCarUI();
    updateDamageHUD();
    audio.playBoostPad();
    showToast('🛥️ [M] 럭셔리 슈퍼 요트 소환! 바다 위를 질주하세요!');
  }
}

// ==================== 🛡️🪖 APC 30mm AUTOCANNON & TANK 120mm CANNON ([G] / [X] / [Enter]!) ====================
const vehicleCannonShells = [];
let vehicleCannonCooldown = 0;
const apcShellGeo = new THREE.CylinderGeometry(0.11, 0.11, 2.2, 8);
apcShellGeo.rotateX(Math.PI / 2);
const tankShellGeo = new THREE.CylinderGeometry(0.22, 0.24, 2.8, 10);
tankShellGeo.rotateX(Math.PI / 2);
const apcShellMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
const tankShellMat = new THREE.MeshBasicMaterial({ color: '#f97316' });
let doubleOrangeBulletMode = false;
let dragChuteOpen = false;
let rectMonsterTailOpen = false;
let rectMonsterLift = 0;
let solarWingsOpen = false;
let cubeJumpLaunchTimer = 0; // 🪂 [9] Drag Racer Rear Blue-Bag Braking Parachute toggle!

// 🚜 EXCAVATOR (포크레인) REAL GRAVEL & DIRT DIGGING + DUMPING SYSTEM (ALL MAPS + CONSTRUCTION SITE MOUNDS!)
const globalExcavatorProps = [];
let excavatorDigCooldown = 0;

function triggerExcavatorDigOrDump() {
  if (!carModel.excavatorJoints || excavatorDigCooldown > 0) return;
  excavatorDigCooldown = 0.78;
  const ej = carModel.excavatorJoints;
  const bucketPos = carModel.getExcavatorBucketWorldPos();
  const groundY =
    currentMap && typeof currentMap.getTerrainHeightAt === 'function'
      ? currentMap.getTerrainHeightAt(bucketPos.x, bucketPos.z)
      : 0.22;
  const spot = new THREE.Vector3(bucketPos.x, groundY, bucketPos.z);

  if (!ej.hasLoad) {
    // ⛏️ DIG / SCOOP gravel & dirt into the 3D excavator bucket!
    carModel.startExcavatorDigAnim('dig');
    let matType = 'gravel';
    let colorHex = '#64748b';
    let fromMound = false;

    if (activeWorld === 'construction' && typeof constructionMap.digAt === 'function') {
      const res = constructionMap.digAt(spot);
      matType = res.matType;
      colorHex = res.color;
      fromMound = res.fromMound;
    } else {
      // Dig directly into the floor of ANY map — carves a real 3D excavated pit with dirt/gravel rim!
      if (activeWorld === 'egypt') {
        matType = 'sand';
        colorHex = '#d97706';
      } else if (activeWorld === 'dragstrip' || activeWorld === 'f1circuit') {
        matType = 'gravel';
        colorHex = '#475569';
      } else if (activeWorld === 'moon') {
        matType = 'lunar';
        colorHex = '#94a3b8';
      } else if (activeWorld === 'village' || activeWorld === 'house' || activeWorld === 'mountain') {
        matType = 'dirt';
        colorHex = '#7c4a1e';
      } else {
        matType = Math.random() > 0.45 ? 'gravel' : 'dirt';
        colorHex = matType === 'gravel' ? '#64748b' : '#7c4a1e';
      }
      const pitGroup = new THREE.Group();
      pitGroup.position.set(spot.x, spot.y + 0.04, spot.z);
      const hole = new THREE.Mesh(
        new THREE.CircleGeometry(1.75, 16),
        new THREE.MeshStandardMaterial({ color: '#2b1d12', roughness: 0.98 })
      );
      hole.rotation.x = -Math.PI / 2;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(1.8, 0.38, 8, 16),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.95 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.12;
      pitGroup.add(hole, rim);
      if (currentMap && currentMap.group) {
        currentMap.group.add(pitGroup);
        globalExcavatorProps.push({ parent: currentMap.group, mesh: pitGroup });
        if (globalExcavatorProps.length > 60) {
          const old = globalExcavatorProps.shift();
          old.parent.remove(old.mesh);
        }
      }
    }

    carModel.setExcavatorBucketLoad(true, colorHex, matType);
    particles.emitCrashBurst(spot.clone().add(new THREE.Vector3(0, 0.5, 0)), new THREE.Vector3(0, 1, 0), 0.75, false);
    audio.playCrash(0.55, false);
    addCoins(35);
    const matLabel = matType === 'gravel' ? '자갈' : matType === 'sand' ? '모래' : matType === 'lunar' ? '달 암석' : '흙';
    showToast(
      fromMound
        ? `🚜🪨 공사장 ${matLabel} 더미 퍼올리기 성공!! [9] 회전 후 [SPACE]/클릭으로 쏟으세요! (+35 🪙)`
        : `🚜⛏️ 바닥 ${matLabel} 파내기 성공!! 버킷에 가득 담겼습니다 · [SPACE]/클릭으로 쏟기! (+35 🪙)`
    );
  } else {
    // 🪨 DUMP full bucket of gravel/dirt onto the floor (creates a real 3D pile / climbable mound!)
    const dumpType = ej.loadType || 'gravel';
    const dumpColor = ej.loadColor || '#64748b';
    carModel.startExcavatorDigAnim('dump');
    carModel.setExcavatorBucketLoad(false);

    if (activeWorld === 'construction' && typeof constructionMap.dumpAt === 'function') {
      constructionMap.dumpAt(spot, dumpType, dumpColor);
    } else if (currentMap && currentMap.group) {
      const pile = new THREE.Mesh(
        new THREE.ConeGeometry(2.8, 1.55, 14),
        new THREE.MeshStandardMaterial({ color: dumpColor, roughness: 0.95 })
      );
      pile.position.set(spot.x, spot.y + 0.72, spot.z);
      pile.castShadow = true;
      currentMap.group.add(pile);
      globalExcavatorProps.push({ parent: currentMap.group, mesh: pile });
      if (globalExcavatorProps.length > 60) {
        const old = globalExcavatorProps.shift();
        old.parent.remove(old.mesh);
      }
    }

    particles.emitCrashBurst(spot.clone().add(new THREE.Vector3(0, 0.8, 0)), new THREE.Vector3(0, 1, 0), 0.85, false);
    audio.playCoinEarn();
    addCoins(45);
    const matLabel = dumpType === 'gravel' ? '자갈' : dumpType === 'sand' ? '모래' : dumpType === 'lunar' ? '달 암석' : '흙';
    showToast(`🚜💥 포크레인 ${matLabel} 쏟기 완료!! 바닥에 새로운 ${matLabel} 더미가 쌓였습니다! (+45 🪙)`);
  }
}

// 🧨 Spent 3D Shotgun Shell Casings (빨간 샷건 탄피 + 반짝이는 황동 밑면!) ejected from Cube Shotgun Monsters!
const ejectedShellCasings = [];
const casingHullGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.44, 10);
casingHullGeo.rotateX(Math.PI / 2);
const casingBrassGeo = new THREE.CylinderGeometry(0.155, 0.165, 0.18, 10);
casingBrassGeo.rotateX(Math.PI / 2);
const casingRimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.04, 10);
casingRimGeo.rotateX(Math.PI / 2);
const casingRedMat = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.25, roughness: 0.35 });
const casingOliveMat = new THREE.MeshStandardMaterial({ color: '#4d7c0f', emissive: '#365314', emissiveIntensity: 0.22, roughness: 0.4 });
const casingBrassMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.4, metalness: 0.9, roughness: 0.18 });

function ejectCubeShotgunShellCasing(isMilitary = false) {
  const { pos, rightDir, upDir, fwdDir } = carModel.getCubeShotgunEjectPortWorld();
  // Keep pool tightly bounded at 36 active casings for rock-solid zero-lag 60fps even during nonstop rapid fire!
  if (ejectedShellCasings.length >= 36) {
    const oldest = ejectedShellCasings.shift();
    scene.remove(oldest.mesh);
  }
  const g = new THREE.Group();
  const hull = new THREE.Mesh(casingHullGeo, isMilitary ? casingOliveMat : casingRedMat);
  hull.position.z = 0.08;
  const brass = new THREE.Mesh(casingBrassGeo, casingBrassMat);
  brass.position.z = -0.22;
  const rim = new THREE.Mesh(casingRimGeo, casingBrassMat);
  rim.position.z = -0.32;
  g.add(hull, brass, rim);
  g.position.copy(pos);
  g.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
  scene.add(g);

  // Inherit vehicle velocity + brisk side-right & upward ejection arc!
  const sideSpd = 6.8 + Math.random() * 4.2;
  const upSpd = 4.6 + Math.random() * 3.2;
  const backSpd = 1.6 + Math.random() * 2.4;
  const vel = physics.vel
    .clone()
    .addScaledVector(rightDir, sideSpd)
    .addScaledVector(upDir, upSpd)
    .addScaledVector(fwdDir, -backSpd);
  const rotVel = new THREE.Vector3(
    (Math.random() - 0.5) * 26,
    (Math.random() - 0.5) * 24,
    (Math.random() - 0.5) * 26
  );
  ejectedShellCasings.push({
    mesh: g,
    vel,
    rotVel,
    life: 5.5,
    bounces: 0,
  });
}

function fireVehicleTurretCannon() {
  if (vehicleCannonCooldown > 0) return;
  if (carModel.carType === 'customcube' || carModel.carType === 'militarycube') {
    // 🔫🔥 CONTINUOUS SINGLE-LINE (OR [T] DOUBLE TWIN-LINE!) RAPID-FIRE GIANT ORANGE SHOTGUN STREAM!
    vehicleCannonCooldown = 0.1;
    const { pos: muzzlePos, dir: baseDir } = carModel.getCubeShotgunMuzzleWorld();
    carModel.triggerCubeShotgunRecoil();
    // 🧨 Eject bright red-and-brass 3D shotgun shell casings flying out the side ejection port!
    ejectCubeShotgunShellCasing(carModel.carType === 'militarycube');
    if (doubleOrangeBulletMode) ejectCubeShotgunShellCasing(carModel.carType === 'militarycube');
    const lateralRight = new THREE.Vector3(-baseDir.z, 0, baseDir.x).normalize();
    const laneOffsets = doubleOrangeBulletMode ? [-1.15, 1.15] : [0];
    for (const latOff of laneOffsets) {
      for (let p = 0; p < 3; p++) {
        const slugPos = muzzlePos
          .clone()
          .addScaledVector(lateralRight, latOff)
          .addScaledVector(baseDir, p * 4.2);
        const mesh = new THREE.Mesh(tankShellGeo, tankShellMat);
        mesh.scale.set(2.0, 2.0, 5.4);
        mesh.position.copy(slugPos);
        mesh.lookAt(slugPos.clone().add(baseDir));
        scene.add(mesh);
        vehicleCannonShells.push({
          mesh,
          pos: slugPos,
          vel: baseDir.clone().multiplyScalar(260),
          life: 0.95,
          isTank: true,
          isShotgun: true,
        });
      }
    }
    particles.emitCrashBurst(muzzlePos, baseDir, 1.0, true);
    camShake = Math.min(0.4, camShake + 0.12);
    audio.playCrash(0.8, true);
    if (b2ToastCooldown <= 0) {
      b2ToastCooldown = 2.0;
      showToast(
        doubleOrangeBulletMode
          ? '🟠🔥💥 [T] 더블 오렌지 샷건 탄환 2배 연속 발사!! ([Q] 또는 클릭 꾹 누르기!)'
          : '🔫💥 초대형 큐브 샷건 일직선 연속 발사!! ([T] 누르면 오렌지 탄환 2배!)'
      );
    }
    return;
  }
  const isTank = carModel.carType === 'tank';
  vehicleCannonCooldown = isTank ? 0.52 : 0.14; // Rapid-fire 30mm autocannon on APC, heavy 120mm cannon on Tank!

  const turretYaw = physics.yaw + (carModel.tankTurret ? carModel.tankTurret.rotation.y : 0);
  const dir = new THREE.Vector3(Math.sin(turretYaw), 0.015, Math.cos(turretYaw)).normalize();
  const rightDir = new THREE.Vector3(Math.cos(turretYaw), 0, -Math.sin(turretYaw));
  const baseSpawn = physics.pos
    .clone()
    .add(new THREE.Vector3(0, isTank ? 2.15 : 2.38, 0))
    .addScaledVector(dir, isTank ? 4.4 : 3.2);

  const offsets = doubleOrangeBulletMode ? [-0.9, 0.9] : [0];
  const shellGeo = isTank || doubleOrangeBulletMode ? tankShellGeo : apcShellGeo;
  const shellMat = isTank || doubleOrangeBulletMode ? tankShellMat : apcShellMat;
  for (const off of offsets) {
    const spawnPos = baseSpawn.clone().addScaledVector(rightDir, off);
    const mesh = new THREE.Mesh(shellGeo, shellMat);
    mesh.position.copy(spawnPos);
    mesh.rotation.y = turretYaw;
    scene.add(mesh);

    vehicleCannonShells.push({
      mesh,
      pos: spawnPos,
      vel: dir.clone().multiplyScalar(isTank ? 155 : 185),
      life: 2.2,
      isTank: isTank || doubleOrangeBulletMode,
    });
  }

  // Muzzle flash burst, crisp recoil camera shake & sound!
  particles.emitCrashBurst(baseSpawn, dir, isTank ? 0.65 : 0.32, false);
  camShake = Math.min(0.42, camShake + (isTank ? 0.24 : 0.09));
  if (isTank) audio.playCrash(0.85, false);
  else audio.playConeHit();
}

const shotgunFireZones = [];
const fireOuterGeo = new THREE.ConeGeometry(0.95, 2.4, 8);
const fireInnerGeo = new THREE.ConeGeometry(0.55, 1.5, 7);
const fireBallGeo = new THREE.SphereGeometry(1.15, 12, 10);
const fireShockGeo = new THREE.RingGeometry(0.7, 1.45, 20);
fireShockGeo.rotateX(-Math.PI / 2);

const hullHoleMat = new THREE.MeshBasicMaterial({ color: '#05070c' });
const hullRimMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.75, metalness: 0.5 });
const hullWaterGushMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.84 });
const hullFloodDeckMat = new THREE.MeshBasicMaterial({ color: '#0284c7', transparent: true, opacity: 0.72 });

function addBoatHullHoleAndFlood(tc) {
  if (!tc || !tc.mesh) return;
  if (!tc.hullHoles) tc.hullHoles = [];
  if (!tc.holeStreams) tc.holeStreams = [];
  const isWarship = (tc.radius || 3) > 8;

  // Create rising internal deck floodwater mesh once per boat!
  if (!tc.floodWaterMesh) {
    const fw = new THREE.Mesh(
      new THREE.BoxGeometry(isWarship ? 15.5 : 2.35, isWarship ? 3.2 : 0.6, isWarship ? 48 : 5.4),
      hullFloodDeckMat
    );
    fw.position.set(0, isWarship ? 2.8 : 0.45, 0);
    tc.mesh.add(fw);
    tc.floodWaterMesh = fw;
  }

  // Punch a real 3D jagged dark breach hole right on the side hull with foaming blue seawater gushing IN!
  const holeIdx = tc.hullHoles.length;
  if (holeIdx < 10) {
    const side = holeIdx % 2 === 0 ? 1 : -1;
    const zSpan = isWarship ? 38 : 4.4;
    const zSlot = ((holeIdx % 5) - 2) * (zSpan / 4.2);
    const hullX = side * (isWarship ? 9.65 : 1.34);
    const hullY = isWarship ? 3.2 + (holeIdx % 2) * 1.4 : 0.52 + (holeIdx % 2) * 0.18;
    const holeRad = isWarship ? 1.65 : 0.34;

    const hGrp = new THREE.Group();
    hGrp.position.set(hullX, hullY, zSlot);
    hGrp.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;

    const rim = new THREE.Mesh(new THREE.RingGeometry(holeRad * 0.88, holeRad * 1.25, 10), hullRimMat);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(holeRad * 0.92, 10), hullHoleMat);
    hole.position.z = 0.02;

    // Animated foaming cyan seawater gushing directly into the breach hole!
    const gush = new THREE.Mesh(new THREE.ConeGeometry(holeRad * 0.72, isWarship ? 3.8 : 1.05, 8), hullWaterGushMat);
    gush.rotation.x = Math.PI / 2;
    gush.position.set(0, -holeRad * 0.25, isWarship ? 1.4 : 0.35);

    hGrp.add(rim, hole, gush);
    tc.mesh.add(hGrp);
    tc.hullHoles.push(hGrp);
    tc.holeStreams.push(gush);
  }
}

function damageBoatTarget(tc, hitPos) {
  if (!tc || tc.sinking) return;
  const now = performance.now();
  if (tc._lastBoatHitMs && now - tc._lastBoatHitMs < 85) return;
  tc._lastBoatHitMs = now;
  tc.boatHits = (tc.boatHits || 0) + 1;
  addBoatHullHoleAndFlood(tc);
  particles.emitCrashBurst(hitPos || tc.pos, new THREE.Vector3(0, 1, 0), tc.boatHits >= 10 ? 1.5 : 0.7, tc.boatHits >= 10);
  if (tc.boatHits >= 10) {
    tc.sinking = true;
    tc.sinkTimer = 0;
    audio.playCrash(1.0, true);
    totalScore += 500;
    addCoins(50);
    elTotalScore.textContent = totalScore.toLocaleString();
    showToast('⛵🌊 10 HOLES FLOODED — Water poured in and SANK the boat!! +500 PTS · +50 🪙');
  } else {
    audio.playConeHit();
    showToast(`⛵🕳️ Hull Hole #${tc.boatHits}/10! Water is flooding into the boat!`);
  }
}

// 💥🔥 Ground-Only Car Crash & Fiery Explosion Effect (ZERO floating into the air!)
const carExplosions = [];
const carExpCoreGeo = new THREE.SphereGeometry(2.1, 12, 10);
const carExpRingGeo = new THREE.RingGeometry(0.9, 2.5, 20);
carExpRingGeo.rotateX(-Math.PI / 2);

function spawnCarGroundExplosion(pos) {
  const g = new THREE.Group();
  g.position.copy(pos);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#ff6b00', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const innerMat = new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const core = new THREE.Mesh(carExpCoreGeo, coreMat);
  core.position.y = 1.25;
  const inner = new THREE.Mesh(carExpCoreGeo, innerMat);
  inner.scale.setScalar(0.58);
  inner.position.y = 1.25;
  const ring = new THREE.Mesh(carExpRingGeo, ringMat);
  ring.position.y = 0.25;
  g.add(core, inner, ring);
  scene.add(g);
  carExplosions.push({ group: g, core, inner, ring, coreMat, innerMat, ringMat, age: 0, maxLife: 0.65 });
  while (carExplosions.length > 24) {
    const old = carExplosions.shift();
    scene.remove(old.group);
  }
}

function crashAndExplodeTrafficCar(tc, pushDir, impactPos) {
  if (!tc || tc.type === 'boat') return;
  const dir = pushDir ? pushDir.clone().setY(0) : new THREE.Vector3(1, 0, 0);
  if (dir.lengthSq() < 0.01) dir.set(1, 0, 0);
  dir.normalize();
  // STRICTLY GROUNDED crash-skid (knockVel.y = 0 -> NEVER floats into the air!)
  tc.knockTimer = 3.8;
  tc.knockVel.copy(dir).multiplyScalar(18);
  tc.knockVel.y = 0;
  tc.knockSpin = (Math.random() > 0.5 ? 1 : -1) * 7.5;
  if (!tc.charred && tc.mesh) {
    tc.charred = true;
    tc.mesh.scale.y *= 0.82; // Visibly crumpled/crashed roofline!
    tc.mesh.traverse((ch) => {
      if (ch.isMesh && ch.material && ch.material.color) {
        ch.material = ch.material.clone();
        ch.material.color.set('#141418');
      }
    });
  }
  const expPos = tc.pos ? tc.pos.clone() : impactPos.clone();
  spawnCarGroundExplosion(expPos);
  particles.emitCrashBurst(expPos, new THREE.Vector3(0, 1, 0), 1.45, true);
}

function spawnShotgunDestructionFire(hitPos) {
  // Throttle slightly so 3 stacked slugs don't spawn overlapping bursts on the exact same spot
  if (shotgunFireZones.length > 0) {
    const last = shotgunFireZones[shotgunFireZones.length - 1];
    if (last.pos.distanceTo(hitPos) < 3.4 && last.age < 0.25) return;
  }
  const groundY =
    currentMap && typeof currentMap.getHeightAt === 'function'
      ? currentMap.getHeightAt(hitPos.x, hitPos.z)
      : 0.24;
  const gPos = new THREE.Vector3(hitPos.x, Math.max(groundY + 0.08, 0.28), hitPos.z);

  // ⚡ Compact Glowing Small Plasma Orb Burst (ZERO black crater & ZERO blue fire cones!)
  const grp = new THREE.Group();
  grp.position.copy(gPos);
  const shockMat = new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const shock = new THREE.Mesh(fireShockGeo, shockMat);
  shock.position.y = 0.22;
  const fireballMat = new THREE.MeshBasicMaterial({ color: '#e879f9', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
  const fireball = new THREE.Mesh(fireBallGeo, fireballMat);
  fireball.position.y = 0.95;

  const flames = [];
  const fOuterMat = new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.0, depthWrite: false });
  const fInnerMat = new THREE.MeshBasicMaterial({ color: '#f5d0fe', transparent: true, opacity: 0.0, depthWrite: false });
  grp.add(shock, fireball);
  scene.add(grp);

  shotgunFireZones.push({
    group: grp,
    pos: gPos,
    flames,
    shock,
    shockMat,
    fireball,
    fireballMat,
    fOuterMat,
    fInnerMat,
    age: 0,
    maxLife: 0.55,
  });
  while (shotgunFireZones.length > 22) {
    const old = shotgunFireZones.shift();
    scene.remove(old.group);
  }

  // 💥 Explosive Blast Destruction Radius (11m): grounded car crash & fiery explosion (NEVER floats into air!)
  particles.emitCrashBurst(gPos, new THREE.Vector3(0, 1, 0), 1.35, true);
  if (currentMap && currentMap.trafficCars) {
    for (const tc of currentMap.trafficCars) {
      if (!tc.pos) continue;
      const dist = tc.pos.distanceTo(gPos);
      if (dist < (tc.type === 'boat' ? 18 : 11.5)) {
        if (tc.type === 'boat') {
          damageBoatTarget(tc, gPos);
          continue;
        }
        const away = tc.pos.clone().sub(gPos).setY(0);
        crashAndExplodeTrafficCar(tc, away, gPos);
      }
    }
  }
  if (currentMap && currentMap.destructibles) {
    for (const d of currentMap.destructibles) {
      if (!d.hit && d.mesh && d.mesh.position.distanceTo(gPos) < 11.5) {
        d.hit = true;
        d.respawnTimer = 14;
        d.vel.copy(d.mesh.position).sub(gPos).setY(0).normalize().multiplyScalar(30);
        d.vel.y = 16;
        d.angVel.set(12, 12, 12);
      }
    }
  }
}

// 🦔📏 AUTOMATIC CONTINUOUS SPIKE-LINE SYSTEM (Lays sharp steel spikes in a neat continuous LINE behind Cube Shotgun Monster Truck!)
const droppedSpikeStrips = [];
const puncturedTrafficCars = [];
let cubeSpikeLineEnabled = false; // Starts OFF — lays spikes in a continuous line ONLY when you press [E]!
let lastSpikeDropPos = new THREE.Vector3(99999, 0, 99999);
const spikeLineBarGeo = new THREE.BoxGeometry(1.45, 0.1, 3.15);
const spikeConeGeo = new THREE.ConeGeometry(0.072, 0.38, 5);
const spikeEdgeStripeGeo = new THREE.BoxGeometry(0.12, 0.12, 3.15);
const spikeBarMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.25 });
const spikeMetalMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.95, roughness: 0.1 });
const spikeCapMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, roughness: 0.3 });

function clearDroppedSpikeStrips() {
  while (droppedSpikeStrips.length > 0) {
    const s = droppedSpikeStrips.pop();
    scene.remove(s.mesh);
  }
  puncturedTrafficCars.length = 0;
  cubeSpikeLineEnabled = false;
  lastSpikeDropPos.set(99999, 0, 99999);
}

function deployCubeSpikeSegment(isAuto = true) {
  carModel.triggerCubeUnderSpikes();
  // Keep up to 38 linked spike segments (~120m continuous gleaming steel spike line!) with zero lag!
  while (droppedSpikeStrips.length >= 38) {
    const oldest = droppedSpikeStrips.shift();
    scene.remove(oldest.mesh);
  }
  const fwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
  const dropPos = physics.pos.clone().addScaledVector(fwd, -3.4);
  const sample = currentMap && currentMap.getClosestRoadSample ? currentMap.getClosestRoadSample(dropPos) : null;
  dropPos.y = (sample ? sample.height : physics.pos.y) + 0.05;

  // Longitudinal Spike-Line Segment aligned straight along the truck's driving path so segments connect end-to-end in a clean LINE!
  const g = new THREE.Group();
  g.position.copy(dropPos);
  g.rotation.y = physics.yaw;
  const bar = new THREE.Mesh(spikeLineBarGeo, spikeBarMat);
  g.add(bar);
  [-0.72, 0.72].forEach((ex) => {
    const edge = new THREE.Mesh(spikeEdgeStripeGeo, spikeCapMat);
    edge.position.set(ex, 0.01, 0);
    g.add(edge);
  });
  // Two crisp parallel rows of gleaming sharp steel spikes running along the line!
  for (let row = -3; row <= 3; row++) {
    const sz = row * 0.44;
    [-0.36, 0.36].forEach((sx) => {
      const spike = new THREE.Mesh(spikeConeGeo, spikeMetalMat);
      spike.position.set(sx, 0.23, sz);
      g.add(spike);
    });
  }
  scene.add(g);
  droppedSpikeStrips.push({ mesh: g, pos: dropPos.clone(), yaw: physics.yaw, life: 45 });
  lastSpikeDropPos.copy(dropPos);

  if (!isAuto) {
    audio.playConeHit();
  }
}

function punctureTrafficCarTires(tc, hitPos) {
  if (!tc || tc.type === 'boat') return;
  if (tc.punctureCooldown && tc.punctureCooldown > 0) return;
  tc.tiresPunctured = true;
  tc.punctureCooldown = 7.5;

  const pPos = tc.pos ? tc.pos.clone() : hitPos.clone();
  const sideSign = Math.random() > 0.5 ? 1 : -1;
  // Grounded blowout skid + wild fishtail swerve onto flat tires (knockVel.y = 0 -> NEVER floats!)
  const skidDir = new THREE.Vector3(Math.sin(tc.yaw || 0), 0, Math.cos(tc.yaw || 0))
    .add(new THREE.Vector3(sideSign * 0.55, 0, 0))
    .normalize();
  tc.knockTimer = 4.4;
  if (tc.knockVel) {
    tc.knockVel.copy(skidDir).multiplyScalar(13.5);
    tc.knockVel.y = 0;
  }
  tc.knockSpin = sideSign * 4.4;

  // Visually collapse & tilt the car lopsided onto its punctured flat tires!
  if (tc.mesh && !tc.flatTireVisual) {
    tc.flatTireVisual = true;
    tc.mesh.scale.y *= 0.86;
    tc.mesh.rotation.z = sideSign * 0.18;
    const shred = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.1, 6, 10),
      new THREE.MeshBasicMaterial({ color: '#0f172a' })
    );
    shred.rotation.x = Math.PI / 2;
    shred.position.set(sideSign * 0.9, 0.12, 0.8);
    tc.mesh.add(shred);
  }

  // Dramatic Tire Blowout Smoke + Metallic Rim Sparks burst!
  particles.emitCrashBurst(pPos, new THREE.Vector3(0, 1, 0), 0.72, false);
  particles.emitTireSmoke(0.22, [pPos], new THREE.Vector3(0, 1.5, 0), 2.0);
  puncturedTrafficCars.push({ tc, timer: 3.6, smokeAccum: 0 });
  if (puncturedTrafficCars.length > 16) puncturedTrafficCars.shift();

  audio.playConeHit();
  totalScore += 250;
  addCoins(100);
  showToast('🛞💥 [E] 스파이크 명중!! 차량 타이어 펑크 + 스핀 정지! (+100 🪙)');
}

function updateDroppedSpikeStrips(dt) {
  // Update cooldowns on traffic cars & emit trailing flat-tire rim smoke/sparks while punctured cars skid!
  if (currentMap && currentMap.trafficCars) {
    for (const tc of currentMap.trafficCars) {
      if (tc.punctureCooldown > 0) tc.punctureCooldown = Math.max(0, tc.punctureCooldown - dt);
    }
  }
  for (let i = puncturedTrafficCars.length - 1; i >= 0; i--) {
    const pt = puncturedTrafficCars[i];
    pt.timer -= dt;
    pt.smokeAccum += dt;
    if (pt.timer <= 0 || !pt.tc || !pt.tc.pos) {
      puncturedTrafficCars.splice(i, 1);
      continue;
    }
    if (pt.smokeAccum >= 0.08) {
      pt.smokeAccum = 0;
      particles.emitTireSmoke(0.08, [pt.tc.pos], new THREE.Vector3(0, 0.8, 0), 1.35);
      if (pt.tc.mesh) {
        pt.tc.mesh.rotation.z = Math.sin(pt.timer * 18) * 0.06 + (pt.tc.knockSpin >= 0 ? 0.16 : -0.16);
      }
    }
  }

  // 🦔📏 AUTOMATIC CONTINUOUS SPIKE-LINE LAYING behind 8-Wheel Cube Shotgun Monster Truck!
  if (
    gameStarted &&
    !isWalking &&
    !physics.jetMode &&
    carModel.carType === 'customcube' &&
    cubeSpikeLineEnabled
  ) {
    const fwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
    const tailPos = physics.pos.clone().addScaledVector(fwd, -3.4);
    const distFromLast = Math.hypot(tailPos.x - lastSpikeDropPos.x, tailPos.z - lastSpikeDropPos.z);
    // Lay a connected spike segment every 3.1m driven so spikes form one neat unbroken LINE behind the truck!
    if (Math.abs(physics.speed) > 1.2 && distFromLast >= 3.1) {
      deployCubeSpikeSegment(true);
    }
    if (currentMap && currentMap.trafficCars) {
      for (const tc of currentMap.trafficCars) {
        if (!tc.pos || tc.type === 'boat') continue;
        const d = tc.pos.distanceTo(physics.pos);
        if (d < 16.0) {
          carModel.triggerCubeUnderSpikes();
          if (d < 5.6) {
            punctureTrafficCarTires(tc, tc.pos);
          }
        }
      }
    }
  }

  // Check every Spike-Line Segment against passing AI traffic cars!
  for (let i = droppedSpikeStrips.length - 1; i >= 0; i--) {
    const st = droppedSpikeStrips[i];
    st.life -= dt;
    if (st.life <= 0) {
      scene.remove(st.mesh);
      droppedSpikeStrips.splice(i, 1);
      continue;
    }
    if (currentMap && currentMap.trafficCars) {
      for (const tc of currentMap.trafficCars) {
        if (!tc.pos || tc.type === 'boat') continue;
        const dx = tc.pos.x - st.pos.x;
        const dz = tc.pos.z - st.pos.z;
        if (dx * dx + dz * dz < 11.5) {
          punctureTrafficCarTires(tc, st.pos);
        }
      }
    }
  }
}

// 🌀🚗 AI PORTAL-TRAVELER CARS (Other cars actively drive INTO glowing portals, warp inside & emerge from other portals!)
const aiPortalCars = [];
const _ptTmpPos = new THREE.Vector3();
const _ptTmpFwd = new THREE.Vector3();
function _buildMiniAiPortalCarMesh(hexColor) {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: hexColor, metalness: 0.65, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: '#bae6fd', metalness: 0.85, roughness: 0.1 });
  const hlMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
  const tlMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  const blinkLMat = new THREE.MeshBasicMaterial({ color: '#78350f' });
  const blinkRMat = new THREE.MeshBasicMaterial({ color: '#78350f' });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 4.15), paint);
  body.position.y = 0.62;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 2.05), glass);
  cab.position.set(0, 1.22, -0.12);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.85), paint);
  roof.position.set(0, 1.52, -0.12);
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  [[-0.95, 1.28], [0.95, 1.28], [-0.95, -1.25], [0.95, -1.25]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, dark);
    w.position.set(wx, 0.35, wz);
    g.add(w);
  });
  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.08), hlMat);
    hl.position.set(lx, 0.68, 2.08);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.08), tlMat);
    tl.position.set(lx, 0.68, -2.08);
    g.add(hl, tl);
  });
  // Flush Orange Turn Signals right beside the Red Taillights & Headlights on Other AI Cars!
  const blFL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.09), blinkLMat);
  blFL.position.set(0.88, 0.68, 2.08);
  const blRL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.09), blinkLMat);
  blRL.position.set(0.42, 0.68, -2.08);
  const blFR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.09), blinkRMat);
  blFR.position.set(-0.88, 0.68, 2.08);
  const blRR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.09), blinkRMat);
  blRR.position.set(-0.42, 0.68, -2.08);
  g.add(body, cab, roof, blFL, blRL, blFR, blRR);
  g.userData.blinkLMat = blinkLMat;
  g.userData.blinkRMat = blinkRMat;
  return g;
}

function resetAiPortalCars() {
  for (const c of aiPortalCars) {
    c.state = 'init';
    c.mesh.visible = false;
    c.mesh.scale.setScalar(1);
    c.timer = 0;
  }
}

function _ensureAiPortalCars() {
  if (aiPortalCars.length > 0) return;
  ['#38bdf8', '#f43f5e', '#facc15'].forEach((col, idx) => {
    const mesh = _buildMiniAiPortalCarMesh(col);
    mesh.visible = false;
    scene.add(mesh);
    aiPortalCars.push({
      mesh,
      pos: new THREE.Vector3(),
      yaw: 0,
      speed: 17 + idx * 3,
      state: 'init', // 'init' | 'approach' | 'warpingIn' | 'hidden' | 'warpingOut'
      portalIdx: idx,
      timer: idx * 1.4,
      targetPos: new THREE.Vector3(),
      exitDir: new THREE.Vector3(0, 0, 1),
    });
  });
}

let aiCrashSoundCooldown = 0;

// 🔥💥🚓 CRUSHED CAR DEBRIS, BLAZING FIRES & 10-SECOND POLICE ROAD CLOSURE ($10,000,000 TRESPASSER FINE!)
const crushedCarDebris = [];
const crushedCarEmergencies = [];
const cuttableTrees = [];
const slicedHalves = [];
const rearGunBullets = [];
let rearGunCooldown = 0;
let cuttableTreesWorld = '';
let townMayorBeacon = null;
let townMayorTargetTree = null;
let townMayorCount = 0;

function pickNextTownMayorTree() {
  const candidates = cuttableTrees.filter((t) => !t.cut);
  if (candidates.length === 0) {
    townMayorTargetTree = null;
    if (townMayorBeacon) townMayorBeacon.visible = false;
    return;
  }
  townMayorTargetTree = candidates[Math.floor(Math.random() * candidates.length)];
  if (!townMayorBeacon) {
    const g = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 2.2, 44, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 22;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.2, 10, 22),
      new THREE.MeshBasicMaterial({ color: '#fde047' })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.6;
    g.add(beam, ring);
    scene.add(g);
    townMayorBeacon = g;
  }
  townMayorBeacon.visible = true;
  townMayorBeacon.position.copy(townMayorTargetTree.pos);
}

function clearCuttableTreesAndHalves() {
  for (const tr of cuttableTrees) scene.remove(tr.group);
  cuttableTrees.length = 0;
  for (const h of slicedHalves) scene.remove(h.mesh);
  slicedHalves.length = 0;
  for (const b of rearGunBullets) scene.remove(b.mesh);
  rearGunBullets.length = 0;
  cuttableTreesWorld = '';
  townMayorTargetTree = null;
  if (townMayorBeacon) townMayorBeacon.visible = false;
}

function spawnCuttableTreesForWorld(worldName) {
  clearCuttableTreesAndHalves();
  // 🏠 Protect the player's House! Never spawn cuttable trees indoors or inside his home!
  if (
    worldName === 'house' ||
    worldName === 'jetinterior' ||
    worldName === 'mall' ||
    worldName === 'moon' ||
    worldName === 'ocean'
  ) {
    return;
  }
  cuttableTreesWorld = worldName;
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
  const cutWoodMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.75 });
  const leafMatA = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 });
  const leafMatB = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.78 });

  // Place 18 lush cuttable 3D trees right around spawn & along the driving lanes (safely away from the House building!)
  const origin = physics && physics.pos ? physics.pos.clone() : new THREE.Vector3(0, 0, 0);
  const fwd = new THREE.Vector3(Math.sin(physics ? physics.yaw : 0), 0, Math.cos(physics ? physics.yaw : 0));
  const side = new THREE.Vector3(Math.cos(physics ? physics.yaw : 0), 0, -Math.sin(physics ? physics.yaw : 0));

  for (let i = 0; i < 18; i++) {
    const along = 18 + i * 16 + (i % 3) * 4;
    const lat = (i % 2 === 0 ? 1 : -1) * (6.5 + (i % 4) * 3.8);
    const pos = origin.clone().addScaledVector(fwd, along).addScaledVector(side, lat);
    let y = origin.y;
    if (currentMap && typeof currentMap.getTerrainHeightAt === 'function') {
      const th = currentMap.getTerrainHeightAt(pos.x, pos.z);
      if (Number.isFinite(th)) y = th;
    } else if (currentMap && typeof currentMap.getClosestRoadSample === 'function') {
      const s = currentMap.getClosestRoadSample(pos);
      if (s && Number.isFinite(s.height)) y = s.height;
    }
    pos.y = y;

    const grp = new THREE.Group();
    grp.position.copy(pos);

    // Bottom Stump (stays standing cleanly after the chainsaw slices the tree!)
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.05, 10), trunkMat);
    stump.position.y = 0.525;
    stump.castShadow = true;
    const stumpTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 10), cutWoodMat);
    stumpTop.position.y = 1.06;
    grp.add(stump, stumpTop);

    // Upper Tree Pivot at exact saw-cut height (y = 1.05) so it topples & falls sideways when sliced!
    const topGroup = new THREE.Group();
    topGroup.position.y = 1.05;
    const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 3.2, 10), trunkMat);
    upperTrunk.position.y = 1.6;
    upperTrunk.castShadow = true;
    const cutBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 10), cutWoodMat);
    cutBottom.position.y = 0.02;
    const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(2.35, 3.6, 8), leafMatA);
    foliage1.position.y = 3.8;
    foliage1.castShadow = true;
    const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.9, 8), leafMatB);
    foliage2.position.y = 5.4;
    foliage2.castShadow = true;
    const foliage3 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.1, 8), leafMatA);
    foliage3.position.y = 6.7;
    topGroup.add(upperTrunk, cutBottom, foliage1, foliage2, foliage3);
    grp.add(topGroup);

    scene.add(grp);
    cuttableTrees.push({
      group: grp,
      topGroup,
      pos,
      cut: false,
      cutCount: 0,
      cutCooldown: 0,
      fallAngle: 0,
      fallSpeed: 0,
      fallAxisZ: 0,
      fallAxisX: 1,
      landed: false,
      respawnTimer: 0,
    });
  }
  if (worldName === 'village' || worldName === 'housevillage') {
    pickNextTownMayorTree();
  }
}

function spawnSlicedHalves(worldPos, colorHex = '#ef4444', isPlane = false) {
  const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.3 });
  const glowCutMat = new THREE.MeshBasicMaterial({ color: '#ff5500' });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.2 });

  const sideVec = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
  const fwdVec = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));

  [-1, 1].forEach((sideSign) => {
    const half = new THREE.Group();
    if (isPlane) {
      // Sliced Airplane Half (fuselage section + wing + glowing molten cut face!)
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 4.6, 12), paintMat);
      fuse.rotation.x = Math.PI / 2;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.24, 2.4), paintMat);
      wing.position.set(sideSign * 2.8, 0, 0);
      const cutFace = new THREE.Mesh(new THREE.CircleGeometry(1.14, 12), glowCutMat);
      cutFace.position.z = -sideSign * 2.31;
      if (sideSign > 0) cutFace.rotation.y = Math.PI;
      half.add(fuse, wing, cutFace);
    } else {
      // Sliced Car Half (front/rear body + cabin + glowing hot molten chainsaw cut face + 2 wheels!)
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.82, 2.15), paintMat);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.68, 1.25), glassMat);
      cabin.position.set(0, 0.65, -sideSign * 0.2);
      const cutFace = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 0.8), glowCutMat);
      cutFace.position.z = -sideSign * 1.08;
      if (sideSign > 0) cutFace.rotation.y = Math.PI;
      const wL = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10), darkMat);
      wL.rotation.z = Math.PI / 2;
      wL.position.set(-1.02, -0.35, sideSign * 0.35);
      const wR = wL.clone();
      wR.position.x = 1.02;
      half.add(body, cabin, cutFace, wL, wR);
    }

    half.position.copy(worldPos).addScaledVector(sideVec, sideSign * 0.85);
    half.rotation.y = physics.yaw;
    scene.add(half);

    const vel = new THREE.Vector3()
      .addScaledVector(sideVec, sideSign * (11 + Math.random() * 7))
      .addScaledVector(fwdVec, 12 + Math.random() * 8);
    vel.y = 20 + Math.random() * 10;

    slicedHalves.push({
      mesh: half,
      vel,
      spin: new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 9,
        sideSign * (7 + Math.random() * 5)
      ),
      floorY: Math.max(0.45, worldPos.y - 0.3),
      life: 11.0,
      landed: false,
    });
  });

  while (slicedHalves.length > 24) {
    const oldH = slicedHalves.shift();
    scene.remove(oldH.mesh);
  }
}

function spawnWoodLogChunk(worldPos) {
  const barkMat = new THREE.MeshStandardMaterial({ color: '#6b3e1f', roughness: 0.9 });
  const endMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.75 });
  const log = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.4, 1.35, 9),
    [barkMat, endMat, endMat]
  );
  log.position.copy(worldPos);
  log.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  scene.add(log);
  slicedHalves.push({
    mesh: log,
    vel: new THREE.Vector3((Math.random() - 0.5) * 14, 11 + Math.random() * 8, (Math.random() - 0.5) * 14),
    spin: new THREE.Vector3((Math.random() - 0.5) * 11, (Math.random() - 0.5) * 11, (Math.random() - 0.5) * 11),
    floorY: Math.max(0.35, worldPos.y - 0.5),
    life: 9.0,
    landed: false,
  });
}

function updateCuttableTreesAndSlicedHalves(dt) {
  const isChainsaw = carModel.carType === 'railsynth';
  const isSawBot =
    !isWalking &&
    !physics.jetMode &&
    activeWorld !== 'house' &&
    (carModel.carType === 'synthwave' || carModel.carType === 'railsynthpure' || (isChainsaw && railChainsawOn));
  carModel.railChainsawActive = isChainsaw && railChainsawOn;

  // Ensure trees are spawned when driving Synthwave / Rail Synthwave outdoors!
  if (isSawBot && cuttableTrees.length === 0 && cuttableTreesWorld !== activeWorld) {
    spawnCuttableTreesForWorld(activeWorld);
  }

  const fwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
  const sawInfo = isSawBot && typeof carModel.getSawBladeWorldInfo === 'function' ? carModel.getSawBladeWorldInfo() : null;
  const sawTip = sawInfo && sawInfo.pos ? sawInfo.pos.clone() : physics.pos.clone().addScaledVector(fwd, isChainsaw ? 3.2 : 2.1);

  // 1. Cuttable 3D Trees & Endless Rainforest Destroyables (exact cut height, angle & direction!)
  if (activeWorld === 'rainforest' && rainforestMap && !isWalking && !physics.jetMode) {
    const rfHits = rainforestMap.checkDestroyables(
      isSawBot ? sawTip : physics.pos,
      physics.speed,
      isSawBot,
      isChainsaw ? 1.55 : 1.1,
      sawInfo
    );
    for (const ev of rfHits) {
      audio.playCrash(isSawBot ? 0.85 : 0.65, true);
      audio.playCoinEarn();
      particles.emitCrashBurst(ev.pos, new THREE.Vector3(0, 1, 0), isSawBot ? 1.0 : 0.75, isSawBot);
      if (typeof particles.emitSparks === 'function') particles.emitSparks(ev.pos, isSawBot ? 42 : 18);
      if (isSawBot && typeof particles.emitUnderbodyFlames === 'function') {
        particles.emitUnderbodyFlames(0.14, [ev.pos], new THREE.Vector3(0, 6, 0), new THREE.Vector3(0, 1, 0), false);
      }
      if (typeof particles.emitGrassClippings === 'function') {
        particles.emitGrassClippings(0.24, ev.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), fwd, new THREE.Vector3(0, 4, 0), 26);
      }
      if (ev.multiCut) {
        spawnWoodLogChunk(ev.pos);
        spawnWoodLogChunk(ev.pos.clone().add(new THREE.Vector3(0.4, 0.5, -0.3)));
      }
      camShake = Math.min(0.65, camShake + 0.24);
      if (ev.isMayorTarget) {
        audio.playCashRegister();
        totalScore += 1000;
        addCoins(300);
        autoSaveGame();
        showToast(`🎩💰 시장님 지정 나무 절단 완료 (#${ev.mayorCount})!! +300 🪙 보상 지급 · 다음 황금 기둥 나무로 이동하세요!!`);
      } else {
        totalScore += ev.multiCut ? 150 : 250;
        addCoins(ev.multiCut ? 15 : 25);
        showToast(ev.multiCut ? `🪚🪵 ${ev.label}!! 통나무 조각 절단! (+150 PTS · +15 🪙)` : `💥🌴 ${ev.label} 파괴 완료!! (+250 PTS · +25 🪙)`);
      }
    }
  }
  for (const tr of cuttableTrees) {
    if (tr.cutCooldown > 0) tr.cutCooldown = Math.max(0, tr.cutCooldown - dt);
    if (tr.cut && isSawBot && tr.cutCooldown <= 0 && (tr.cutCount || 1) < 6) {
      const dist = Math.hypot(sawTip.x - tr.pos.x, sawTip.z - tr.pos.z);
      if (dist < (isChainsaw ? 4.4 : 3.3)) {
        tr.cutCount = (tr.cutCount || 1) + 1;
        tr.cutCooldown = 0.45;
        if (tr.group.children[0]) {
          tr.group.children[0].scale.y = Math.max(0.2, tr.group.children[0].scale.y * 0.72);
          tr.group.children[0].position.y = tr.group.children[0].scale.y * 0.52;
        }
        if (tr.cutCount >= 5) tr.topGroup.visible = false;
        else tr.topGroup.scale.multiplyScalar(0.84);
        const chopPos = tr.pos.clone().add(new THREE.Vector3(0, 0.9, 0));
        audio.playCrash(0.65, true);
        audio.playCoinEarn();
        if (typeof particles.emitSparks === 'function') particles.emitSparks(chopPos, 28);
        spawnWoodLogChunk(chopPos);
        spawnWoodLogChunk(chopPos.clone().add(new THREE.Vector3(0.3, 0.4, 0.2)));
        totalScore += 150;
        addCoins(15);
        showToast(`🪚🪵 나무 x${tr.cutCount} 연속 절단!! 통나무로 쪼갰습니다! (+150 PTS · +15 🪙)`);
      }
    }
    if (!tr.cut && isSawBot) {
      const dist = Math.hypot(sawTip.x - tr.pos.x, sawTip.z - tr.pos.z);
      if (dist < (isChainsaw ? 4.4 : 3.3)) {
        tr.cut = true;
        tr.cutCount = 1;
        tr.cutCooldown = 0.5;
        tr.fallAngle = 0;
        tr.fallSpeed = 1.1;
        tr.landed = false;
        tr.respawnTimer = 28;
        // Fall in the EXACT direction & cut height of your saw blade / chainsaw!
        const dx = sawInfo && sawInfo.dir ? sawInfo.dir.x : tr.pos.x - physics.pos.x;
        const dz = sawInfo && sawInfo.dir ? sawInfo.dir.z : tr.pos.z - physics.pos.z;
        const len = Math.max(0.1, Math.hypot(dx, dz));
        tr.fallAxisX = dz / len;
        tr.fallAxisZ = -dx / len;
        const cutLocalY = sawInfo && sawInfo.pos ? THREE.MathUtils.clamp(sawInfo.pos.y - tr.pos.y, 0.35, 3.6) : 1.05;
        const deltaH = cutLocalY - 1.05;
        if (tr.group.children[0]) {
          tr.group.children[0].scale.y = cutLocalY / 1.05;
          tr.group.children[0].position.y = cutLocalY * 0.5;
        }
        if (tr.group.children[1]) {
          tr.group.children[1].position.y = cutLocalY;
          if (sawInfo) tr.group.children[1].rotation.set(sawInfo.tiltX * 0.5, 0, sawInfo.tiltZ * 0.5);
        }
        tr.topGroup.position.y = cutLocalY;
        const cutPos = tr.pos.clone().add(new THREE.Vector3(0, cutLocalY, 0));
        audio.playCrash(0.75, true);
        audio.playCoinEarn();
        particles.emitCrashBurst(cutPos, new THREE.Vector3(0, 1, 0), 0.85, true);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(cutPos, 35);
        if (typeof particles.emitGrassClippings === 'function') {
          particles.emitGrassClippings(0.22, cutPos.clone().add(new THREE.Vector3(0, 2.5, 0)), new THREE.Vector3(dx / len, 0.5, dz / len), new THREE.Vector3(0, 4, 0), 25);
        }
        camShake = Math.min(0.6, camShake + 0.22);
        if (tr === townMayorTargetTree) {
          townMayorCount += 1;
          audio.playCashRegister();
          totalScore += 1000;
          addCoins(300);
          autoSaveGame();
          pickNextTownMayorTree();
          showToast(`🎩💰 마을 시장님 지정 나무 절단 완료 (#${townMayorCount})!! +300 🪙 보상 지급 · 다음 황금 기둥 나무로 이동하세요!!`);
        } else {
          totalScore += 250;
          addCoins(20);
          showToast(
            isChainsaw
              ? '⛓️🪚🌲 은색 전기톱으로 나무 절단!! (+250 PTS · +20 🪙)'
              : '🪚🌲 신스웨이브 톱날로 나무 절단!! (+250 PTS · +20 🪙)'
          );
        }
      }
    } else if (tr.cut) {
      if (!tr.landed) {
        tr.fallSpeed += 5.8 * dt;
        tr.fallAngle = Math.min(Math.PI / 2, tr.fallAngle + tr.fallSpeed * dt);
        tr.topGroup.rotation.set(tr.fallAxisX * tr.fallAngle, 0, tr.fallAxisZ * tr.fallAngle);
        if (tr.fallAngle >= Math.PI / 2 - 0.01) {
          tr.landed = true;
          audio.playConeHit();
          const fallHit = tr.pos.clone().add(new THREE.Vector3(-tr.fallAxisZ * 4.2, 0.5, tr.fallAxisX * 4.2));
          particles.emitCrashBurst(fallHit, new THREE.Vector3(0, 1, 0), 0.55, false);
        }
      } else {
        tr.respawnTimer -= dt;
        if (tr.respawnTimer <= 0) {
          tr.cut = false;
          tr.cutCount = 0;
          tr.cutCooldown = 0;
          tr.landed = false;
          tr.fallAngle = 0;
          tr.topGroup.visible = true;
          tr.topGroup.scale.set(1, 1, 1);
          tr.topGroup.position.y = 1.05;
          tr.topGroup.rotation.set(0, 0, 0);
          if (tr.group.children[0]) {
            tr.group.children[0].scale.y = 1;
            tr.group.children[0].position.y = 0.525;
          }
          if (tr.group.children[1]) {
            tr.group.children[1].position.y = 1.06;
            tr.group.children[1].rotation.set(0, 0, 0);
          }
        }
      }
    }
  }

  // 2. Slice Thief Cars, Thief Airplanes & Parked Airliner (EXCEPT the player's House!)
  if (isSawBot) {
    if (thiefSystem) {
      const slEv = thiefSystem.sliceBySynthwave(sawTip, isChainsaw);
      if (slEv) {
        audio.playCrash(1.0, true);
        audio.playMissileLaunch();
        particles.emitCrashBurst(slEv.pos, new THREE.Vector3(0, 1, 0), 1.0, true);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(slEv.pos, 65);
        spawnSlicedHalves(slEv.pos, slEv.color, slEv.isPlane);
        spawnCrushedCarEmergency(slEv.pos);
        addCoins(slEv.reward);
        totalScore += slEv.reward * 2;
        camShake = Math.min(0.95, camShake + 0.55);
        showToast(slEv.msg);
      }
    }
    // Also slice the parked Village Airliner if touched by Synthwave / Rail Synthwave!
    if (activeWorld === 'village' && villageMap && villageMap.boardableAirliner && !airlinerMode) {
      const pl = villageMap.boardableAirliner;
      if (pl.mesh && pl.mesh.visible && !pl._slicedCooldown) {
        const dPl = Math.hypot(sawTip.x - pl.pos.x, sawTip.z - pl.pos.z);
        if (dPl < (isChainsaw ? 14.5 : 11.5)) {
          pl.mesh.visible = false;
          pl._slicedCooldown = 14.0;
          const pCut = pl.pos.clone().add(new THREE.Vector3(0, 2.2, 0));
          audio.playCrash(1.0, true);
          audio.playMissileLaunch();
          particles.emitCrashBurst(pCut, new THREE.Vector3(0, 1, 0), 1.0, true);
          if (typeof particles.emitSparks === 'function') particles.emitSparks(pCut, 75);
          spawnSlicedHalves(pCut, '#f8fafc', true);
          spawnCrushedCarEmergency(pl.pos.clone());
          addCoins(600);
          totalScore += 1500;
          camShake = 0.95;
          showToast('⛓️🪚✈️🔥 초대형 여객기까지 두 동강 절단 폭발!! (+1,500 PTS · +600 🪙)');
        }
      }
    }
  }
  if (villageMap && villageMap.boardableAirliner && villageMap.boardableAirliner._slicedCooldown > 0) {
    villageMap.boardableAirliner._slicedCooldown -= dt;
    if (villageMap.boardableAirliner._slicedCooldown <= 0) {
      villageMap.boardableAirliner.mesh.visible = true;
    }
  }

  // 3. Animate Flying Flaming Sliced Car & Plane Halves!
  for (let i = slicedHalves.length - 1; i >= 0; i--) {
    const h = slicedHalves[i];
    h.life -= dt;
    if (h.life <= 0) {
      scene.remove(h.mesh);
      slicedHalves.splice(i, 1);
      continue;
    }
    if (!h.landed) {
      h.vel.y -= 28 * dt;
      h.mesh.position.addScaledVector(h.vel, dt);
      h.mesh.rotation.x += h.spin.x * dt;
      h.mesh.rotation.y += h.spin.y * dt;
      h.mesh.rotation.z += h.spin.z * dt;
      if (typeof particles.emitUnderbodyFlames === 'function') {
        particles.emitUnderbodyFlames(dt * 1.5, [h.mesh.position], h.vel.clone().multiplyScalar(0.2), new THREE.Vector3(0, 1, 0), false);
      }
      if (h.mesh.position.y <= h.floorY && h.vel.y < 0) {
        h.mesh.position.y = h.floorY;
        h.landed = true;
        audio.playCrash(0.85, true);
        particles.emitCrashBurst(h.mesh.position, new THREE.Vector3(0, 1, 0), 0.9, true);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(h.mesh.position, 32);
      }
    }
  }

  // 4. 🔫 Update Normal Rear Gun Bullets ([8] on Rail Synthwave Flame Bot!)
  for (let i = rearGunBullets.length - 1; i >= 0; i--) {
    const b = rearGunBullets[i];
    b.life -= dt;
    if (b.life <= 0) {
      scene.remove(b.mesh);
      rearGunBullets.splice(i, 1);
      continue;
    }
    b.pos.addScaledVector(b.vel, dt);
    b.mesh.position.copy(b.pos);

    let hit = false;
    if (currentMap && Array.isArray(currentMap.trafficCars)) {
      for (const tc of currentMap.trafficCars) {
        if (!tc || !tc.pos || tc.crushed || tc._synthLaunch) continue;
        if (Math.hypot(b.pos.x - tc.pos.x, b.pos.z - tc.pos.z) < 3.2) {
          hit = true;
          tc.knockTimer = 3.5;
          tc.knockVel.copy(b.vel).normalize().multiplyScalar(22);
          tc.knockSpin = (Math.random() > 0.5 ? 1 : -1) * 7.5;
          audio.playCrash(0.7, true);
          particles.emitCrashBurst(b.pos, new THREE.Vector3(0, 1, 0), 0.75, true);
          if (typeof particles.emitSparks === 'function') particles.emitSparks(b.pos, 18);
          totalScore += 200;
          addCoins(15);
          break;
        }
      }
    }
    if (!hit && thiefSystem && thiefSystem.active) {
      const sEv = thiefSystem.sliceBySynthwave(b.pos, false);
      if (sEv) {
        hit = true;
        audio.playCrash(0.95, true);
        particles.emitCrashBurst(sEv.pos, new THREE.Vector3(0, 1, 0), 0.95, true);
        spawnSlicedHalves(sEv.pos, sEv.color, sEv.isPlane);
        addCoins(sEv.reward);
        showToast('🔫💥 후방 기관총으로 도둑 차량 격파!! (+500 🪙)');
      }
    }
    if (!hit && activeWorld === 'rainforest' && rainforestMap) {
      const rfHits = rainforestMap.checkDestroyables(b.pos, 40, true, 1.0);
      if (rfHits.length > 0) {
        hit = true;
        rfHits.forEach((ev) => {
          particles.emitCrashBurst(ev.pos, new THREE.Vector3(0, 1, 0), 0.7, true);
          addCoins(20);
        });
      }
    }
    if (hit) {
      scene.remove(b.mesh);
      rearGunBullets.splice(i, 1);
    }
  }
}

// ==================== 🚐🪙💎💵 TREASURE VAN [9] 3D GOLD, DIAMONDS & CASH SHOWER ====================
const vanLootItems = [];
const vanGoldGeo = new THREE.BoxGeometry(0.62, 0.24, 0.32);
const vanGoldMat = new THREE.MeshPhysicalMaterial({
  color: '#facc15',
  emissive: '#ca8a04',
  emissiveIntensity: 0.55,
  metalness: 0.95,
  roughness: 0.14,
  clearcoat: 1.0,
});
const vanDiamondGeo = new THREE.OctahedronGeometry(0.34, 0);
const vanDiamondMat = new THREE.MeshPhysicalMaterial({
  color: '#7dd3fc',
  emissive: '#38bdf8',
  emissiveIntensity: 0.85,
  metalness: 0.25,
  roughness: 0.05,
  clearcoat: 1.0,
});
function createCashBillTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = '#dcfce7';
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 118, 54);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(54, 4, 20, 56);
  ctx.fillStyle = '#14532d';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 64, 34);
  return new THREE.CanvasTexture(c);
}
const vanCashGeo = new THREE.BoxGeometry(0.58, 0.06, 0.3);
const vanCashMat = new THREE.MeshStandardMaterial({
  map: createCashBillTexture(),
  color: '#bbf7d0',
  roughness: 0.55,
  metalness: 0.05,
});

function _getLootFloorY(pos, fallbackY) {
  let y = fallbackY;
  if (typeof currentMap.getTerrainHeightAt === 'function') {
    y = currentMap.getTerrainHeightAt(pos.x, pos.z, pos.y);
  } else if (typeof currentMap.getClosestRoadSample === 'function') {
    const s = currentMap.getClosestRoadSample(pos);
    if (s && typeof s.height === 'number') y = s.height;
  }
  return y;
}

let flatSolarLightsOn = false;
let flatSolarSleeping = false;
let railChainsawOn = false;
let extraHighBeams = false;
let vanAutoLootTimer = 0;

function spawnTreasureVanLoot(count = 30) {
  const fwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
  const right = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
  const origin = physics.pos.clone().addScaledVector(fwd, -2.55);
  origin.y += 1.25;
  const baseFloorY = physics.pos.y;

  for (let i = 0; i < count; i++) {
    const kind = i % 3; // 0 = Gold Bar, 1 = Diamond, 2 = Cash Stack/Bill
    const mesh = new THREE.Mesh(
      kind === 0 ? vanGoldGeo : kind === 1 ? vanDiamondGeo : vanCashGeo,
      kind === 0 ? vanGoldMat : kind === 1 ? vanDiamondMat : vanCashMat
    );
    mesh.position.copy(origin)
      .addScaledVector(right, (Math.random() - 0.5) * 1.5)
      .add(new THREE.Vector3(0, (Math.random() - 0.5) * 0.45, 0));
    mesh.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
    scene.add(mesh);

    const ejectSpeed = (count <= 6 ? 2.4 : 3.2) + Math.random() * (count <= 6 ? 3.8 : 5.8);
    const vel = new THREE.Vector3()
      .addScaledVector(fwd, -ejectSpeed)
      .addScaledVector(right, (Math.random() - 0.5) * (count <= 6 ? 3.2 : 5.2));
    vel.x += physics.vel.x * 0.25;
    vel.z += physics.vel.z * 0.25;
    vel.y = 0.8 + Math.random() * (count <= 6 ? 1.5 : 2.2);

    vanLootItems.push({
      mesh,
      kind,
      vel,
      floorY: baseFloorY,
      settled: false,
      spin: new THREE.Vector3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8),
      life: 90.0,
      maxLife: 90.0,
    });
  }
  while (vanLootItems.length > 360) {
    const old = vanLootItems.shift();
    scene.remove(old.mesh);
  }
}

function updateTreasureVanLoot(dt) {
  // 🚐🪙💎💵 AUTOMATIC CONTINUOUS TREASURE SPILL when driving the Treasure Van!
  if (gameStarted && !isWalking && !physics.jetMode && carModel.carType === 'treasurevan') {
    carModel.vanDoorOpenTimer = Math.max(carModel.vanDoorOpenTimer || 0, 0.5);
    vanAutoLootTimer += dt;
    if (vanAutoLootTimer >= 0.35) {
      vanAutoLootTimer = 0;
      spawnTreasureVanLoot(3); // 1 Gold Bar + 1 Sparkling Diamond + 1 Green $ Cash Bill automatically onto the floor!
    }
  } else {
    vanAutoLootTimer = 0;
  }

  for (let i = vanLootItems.length - 1; i >= 0; i--) {
    const it = vanLootItems[i];
    it.life -= dt;
    if (it.life <= 0) {
      scene.remove(it.mesh);
      vanLootItems.splice(i, 1);
      continue;
    }
    if (!it.settled) {
      const grav = it.kind === 2 ? 14.0 : 24.0;
      it.vel.y -= grav * dt;
      it.mesh.position.addScaledVector(it.vel, dt);
      it.mesh.rotation.x += it.spin.x * dt;
      it.mesh.rotation.y += it.spin.y * dt;
      it.mesh.rotation.z += it.spin.z * dt;

      const restHalfH = it.kind === 1 ? 0.3 : it.kind === 0 ? 0.13 : 0.04;
      const groundY = _getLootFloorY(it.mesh.position, it.floorY) + restHalfH;
      if (it.mesh.position.y <= groundY) {
        it.mesh.position.y = groundY;
        if (Math.abs(it.vel.y) > 1.8) {
          it.vel.y = -it.vel.y * (it.kind === 2 ? 0.12 : 0.28);
          it.vel.x *= 0.55;
          it.vel.z *= 0.55;
        } else {
          it.vel.set(0, 0, 0);
          it.settled = true;
          if (it.kind !== 1) {
            // Gold bars & cash bills rest cleanly FLAT right on the floor!
            it.mesh.rotation.x = 0;
            it.mesh.rotation.z = 0;
          }
        }
      }
    } else if (it.kind === 1) {
      // Settled diamonds gently shimmer/rotate in place on the floor!
      it.mesh.rotation.y += dt * 1.4;
    }
    if (it.life < 2.0) {
      it.mesh.scale.setScalar(Math.max(0.01, it.life / 2.0));
    }
  }
}
const closedRoadFinePopups = [];

function _makeEmergencySignTex(text, bg = '#0f172a', fg = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fg;
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  return new THREE.CanvasTexture(c);
}

let _roadClosedSignMat = null;
let _tenMillionFineMat = null;

function clearCrushedCarEmergencies() {
  for (const d of crushedCarDebris) scene.remove(d.mesh);
  crushedCarDebris.length = 0;
  for (const it of vanLootItems) scene.remove(it.mesh);
  vanLootItems.length = 0;
  for (const em of crushedCarEmergencies) scene.remove(em.group);
  crushedCarEmergencies.length = 0;
  for (const fp of closedRoadFinePopups) scene.remove(fp.mesh);
  closedRoadFinePopups.length = 0;
}

function spawnCrushedCarEmergency(crushPos) {
  if (!crushPos) return;
  const basePos = crushPos.clone();
  const groundY = currentMap && typeof currentMap.getTerrainHeightAt === 'function' ? currentMap.getTerrainHeightAt(basePos.x, basePos.z) : 0.22;
  basePos.y = Math.max(groundY, basePos.y - 0.35);

  // 1. 18 Spinning 3D Car Particles (Detached Tires, Bent Metal Panels, Shattered Glass Shards, Glowing Embers!)
  const metalColors = ['#ef4444', '#3b82f6', '#facc15', '#94a3b8', '#1e293b'];
  for (let i = 0; i < 18; i++) {
    let mesh;
    if (i < 2) {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10),
        new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 })
      );
      mesh.rotation.z = Math.PI / 2;
    } else if (i < 8) {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.42 + Math.random() * 0.45, 0.08, 0.35 + Math.random() * 0.45),
        new THREE.MeshStandardMaterial({ color: metalColors[i % metalColors.length], metalness: 0.65, roughness: 0.32 })
      );
    } else if (i < 14) {
      mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18 + Math.random() * 0.14, 0),
        new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.85 })
      );
    } else {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 6, 6),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#fb923c' : '#fde047' })
      );
    }
    mesh.position.set(basePos.x + (Math.random() - 0.5) * 1.6, basePos.y + 0.6 + Math.random() * 0.6, basePos.z + (Math.random() - 0.5) * 1.6);
    scene.add(mesh);
    const ang = Math.random() * Math.PI * 2;
    const spd = 6 + Math.random() * 14;
    crushedCarDebris.push({
      mesh,
      vel: new THREE.Vector3(Math.cos(ang) * spd, 6 + Math.random() * 10, Math.sin(ang) * spd),
      rotVel: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
      groundY,
      life: 5.5 + Math.random() * 2.0,
    });
  }
  while (crushedCarDebris.length > 72) {
    const oldD = crushedCarDebris.shift();
    scene.remove(oldD.mesh);
  }

  // 2. Blazing Multi-Layer 3D Fire on top of the crushed car + 10-Second Police Road Closure Rig!
  if (!_roadClosedSignMat) {
    _roadClosedSignMat = new THREE.MeshBasicMaterial({
      map: _makeEmergencySignTex('🚧🚔 ROAD CLOSED · $10M FINE!', '#7f1d1d', '#facc15'),
    });
  }
  if (!_tenMillionFineMat) {
    _tenMillionFineMat = new THREE.MeshBasicMaterial({
      map: _makeEmergencySignTex('💸🚨 FINE: $10,000,000!!', '#991b1b', '#fef08a'),
    });
  }

  const emGroup = new THREE.Group();
  emGroup.position.copy(basePos);

  const flameMatOuter = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.88 });
  const flameMatInner = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.94 });
  const flameMatRed = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.82 });
  const flames = [];
  for (let f = 0; f < 7; f++) {
    const rad = 0.55 + (f % 3) * 0.25;
    const fh = 1.6 + (f % 3) * 0.75;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, fh, 7), f % 3 === 0 ? flameMatInner : f % 3 === 1 ? flameMatOuter : flameMatRed);
    cone.position.set((Math.random() - 0.5) * 2.2, fh * 0.45, (Math.random() - 0.5) * 3.0);
    emGroup.add(cone);
    flames.push({ mesh: cone, baseH: fh, phase: Math.random() * 6.28 });
  }
  const fireLight = new THREE.PointLight('#fb923c', 18, 22);
  fireLight.position.set(0, 2.2, 0);
  emGroup.add(fireLight);

  // Police Road-Closure Barricade + 2 Flashing Police Cars (hidden for first 10 seconds, then deploy!)
  const closureGroup = new THREE.Group();
  closureGroup.visible = false;
  const barRed = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 });
  const barWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
  const coneOrange = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45 });
  const copBlack = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.25 });
  const copRedMat = new THREE.MeshBasicMaterial({ color: '#ff1122' });
  const copBlueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });

  [-9.5, 9.5].forEach((zSide) => {
    // Striped Road-Closed Barricade Beam
    const plank = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.55, 0.25), barRed);
    plank.position.set(0, 1.05, zSide);
    const plank2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.57, 0.28), barWhite);
    plank2.position.set(0, 1.05, zSide);
    closureGroup.add(plank, plank2);
    // Orange Traffic Cones
    [-4.2, -2.0, 2.0, 4.2].forEach((cx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 8), coneOrange);
      cone.position.set(cx, 0.42, zSide + (zSide > 0 ? 1.1 : -1.1));
      closureGroup.add(cone);
    });
    // Flashing Police Squad Car parked blocking the lane!
    const cop = new THREE.Group();
    const cBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 4.5), copBlack);
    cBody.position.y = 0.68;
    const cDoor = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.66, 2.0), barWhite);
    cDoor.position.y = 0.7;
    const cCab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 2.1), barWhite);
    cCab.position.set(0, 1.32, -0.15);
    const cBarR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.3), copRedMat);
    cBarR.position.set(-0.34, 1.74, -0.15);
    const cBarB = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.3), copBlueMat);
    cBarB.position.set(0.34, 1.74, -0.15);
    cop.add(cBody, cDoor, cCab, cBarR, cBarB);
    cop.position.set(zSide > 0 ? -4.8 : 4.8, 0, zSide);
    cop.rotation.y = zSide > 0 ? 0.55 : -2.6;
    closureGroup.add(cop);
  });

  const closedSign = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.55, 0.2), _roadClosedSignMat);
  closedSign.position.set(0, 3.6, 9.5);
  const closedSignBack = closedSign.clone();
  closedSignBack.position.set(0, 3.6, -9.5);
  closureGroup.add(closedSign, closedSignBack);
  emGroup.add(closureGroup);

  // 🚛🪝 3D HEAVY TOW TRUCK + HOOKED WRECKED CAR (Arrives 1 minute / 60s AFTER Police close the road, hooks up & pulls the crushed car away!)
  const towGroup = new THREE.Group();
  towGroup.visible = false;
  const towYellow = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.35, roughness: 0.32 });
  const towDark = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 });
  const towAmberMat = new THREE.MeshBasicMaterial({ color: '#fb923c' });
  const wreckMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.78, metalness: 0.35 });
  const towCab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.85, 2.6), towYellow);
  towCab.position.set(0, 1.45, 2.2);
  const towBed = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.55, 4.4), towDark);
  towBed.position.set(0, 0.85, -1.1);
  const towBoom = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 3.8), towYellow);
  towBoom.position.set(0, 2.2, -2.5);
  towBoom.rotation.x = 0.52;
  const towCable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), towDark);
  towCable.position.set(0, 1.5, -4.1);
  const towBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 0.35), towAmberMat);
  towBeacon.position.set(0, 2.52, 2.2);
  // Hooked flattened wrecked car being towed right behind the tow truck!
  const towedWreck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.48, 4.5), wreckMat);
  towedWreck.position.set(0, 0.48, -6.2);
  towedWreck.rotation.x = -0.14;
  towedWreck.visible = false;
  towGroup.add(towCab, towBed, towBoom, towCable, towBeacon, towedWreck);
  towGroup.position.set(0, 0, -24);
  emGroup.add(towGroup);

  scene.add(emGroup);

  crushedCarEmergencies.push({
    group: emGroup,
    closureGroup,
    towGroup,
    towedWreck,
    towAmberMat,
    pos: basePos,
    flames,
    fireLight,
    copRedMat,
    copBlueMat,
    age: 0,
    maxLife: 88.0, // 0..10s fire, 10..70s police road closure (1 full minute!), 70..88s tow truck pulls car away!
    roadClosed: false,
    towDispatched: false,
    towHooked: false,
    smokeAccum: 0,
  });
  while (crushedCarEmergencies.length > 4) {
    const oldEm = crushedCarEmergencies.shift();
    scene.remove(oldEm.group);
  }
}

function updateCrushedCarEmergencies(dt, elapsed) {
  // 1. Animate Flying 3D Car Debris Pieces
  for (let i = crushedCarDebris.length - 1; i >= 0; i--) {
    const d = crushedCarDebris[i];
    d.life -= dt;
    if (d.life <= 0) {
      scene.remove(d.mesh);
      crushedCarDebris.splice(i, 1);
      continue;
    }
    d.vel.y -= 24 * dt;
    d.mesh.position.addScaledVector(d.vel, dt);
    d.mesh.rotation.x += d.rotVel.x * dt;
    d.mesh.rotation.y += d.rotVel.y * dt;
    d.mesh.rotation.z += d.rotVel.z * dt;
    if (d.mesh.position.y < d.groundY + 0.16) {
      d.mesh.position.y = d.groundY + 0.16;
      d.vel.y = Math.abs(d.vel.y) * 0.38;
      d.vel.x *= 0.72;
      d.vel.z *= 0.72;
      d.rotVel.multiplyScalar(0.7);
    }
  }

  // 2. Animate Blazing Fires, 10-Second Police Road Closures & $10,000,000 Trespasser Fines (EXCEPT Player Car!)
  const flashCop = Math.floor(elapsed * 10) % 2 === 0;
  for (let i = crushedCarEmergencies.length - 1; i >= 0; i--) {
    const em = crushedCarEmergencies[i];
    em.age += dt;
    if (em.age >= em.maxLife) {
      scene.remove(em.group);
      crushedCarEmergencies.splice(i, 1);
      continue;
    }

    // Flickering Blazing 3D Flames + Rising Smoke (extinguishes once Tow Truck hooks up the wreck at 74s!)
    const fireBurning = !em.towHooked;
    for (const fl of em.flames) {
      fl.mesh.visible = fireBurning;
      if (!fireBurning) continue;
      const sY = 0.72 + Math.sin(elapsed * 16 + fl.phase) * 0.35 + Math.cos(elapsed * 23 + fl.phase) * 0.18;
      const sXZ = 0.85 + Math.sin(elapsed * 12 + fl.phase) * 0.18;
      fl.mesh.scale.set(sXZ, Math.max(0.35, sY), sXZ);
      fl.mesh.rotation.y = elapsed * 2.5 + fl.phase;
    }
    em.fireLight.intensity = fireBurning ? 15 + Math.sin(elapsed * 22) * 5 : 0;
    em.smokeAccum += dt;
    if (fireBurning && em.smokeAccum >= 0.14 && typeof particles.emitExhaustSmoke === 'function') {
      em.smokeAccum = 0;
      particles.emitExhaustSmoke(em.pos.clone().add(new THREE.Vector3(0, 1.6, 0)), new THREE.Vector3(0, 2.2, 0), 1.2);
    }

    // After 10.0 seconds -> Police arrive & CLOSE THE ROAD!
    if (!em.roadClosed && em.age >= 10.0) {
      em.roadClosed = true;
      em.closureGroup.visible = true;
      audio.playTurnSignalClick(true);
      showToast('🚓🚧 10초 경과! 경찰이 출동해 사고 도로를 통제했습니다!! 무단 진입 차량 벌금 $10,000,000! (내 차 제외)');
    }

    // 🚛🪝 1 MINUTE (60s) AFTER Police close the road (age >= 70.0s) -> Tow Truck arrives, hooks up & pulls the wrecked car away!
    if (em.roadClosed && em.age >= 70.0 && em.towGroup) {
      if (!em.towDispatched) {
        em.towDispatched = true;
        em.towGroup.visible = true;
        audio.playBoostPad();
        showToast('🚛🪝 경찰 도로 통제 1분 경과!! 견인차가 출동해 사고 차량을 끌어 견인합니다!!');
      }
      em.towAmberMat.color.set(flashCop ? '#fb923c' : '#7c2d12');
      const towT = em.age - 70.0;
      if (towT < 4.0) {
        // Tow truck drives up smoothly to the wreck (z: -24 -> +5.2)
        const u = towT / 4.0;
        em.towGroup.position.z = THREE.MathUtils.lerp(-24, 5.2, u);
      } else {
        // Hooks the flattened car onto the back & pulls it away down the road!
        if (!em.towHooked) {
          em.towHooked = true;
          em.towedWreck.visible = true;
        }
        em.towGroup.position.z += 12.5 * dt;
      }
    }

    if (em.roadClosed) {
      em.copRedMat.color.set(flashCop ? '#ff1122' : '#450a0a');
      em.copBlueMat.color.set(flashCop ? '#0c1e4a' : '#00b4ff');

      // Check OTHER AI traffic cars entering the closed road (NEVER the player's car!)
      if (currentMap && currentMap.trafficCars) {
        for (const tc of currentMap.trafficCars) {
          if (!tc || !tc.pos || tc.crushed || tc.type === 'boat') continue;
          if (tc._closedRoadFineTimer && tc._closedRoadFineTimer > 0) continue;
          const dist = Math.hypot(tc.pos.x - em.pos.x, tc.pos.z - em.pos.z);
          if (dist < 13.5) {
            tc._closedRoadFineTimer = 12.0;
            const fineMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.16), _tenMillionFineMat);
            fineMesh.position.set(tc.pos.x, tc.pos.y + 3.6, tc.pos.z);
            scene.add(fineMesh);
            closedRoadFinePopups.push({ mesh: fineMesh, tc, life: 3.8 });
            audio.playCashRegister();
            showToast('🚨💸 다른 차량이 경찰 통제 도로 무단 진입!! $10,000,000 (1,000만 달러) 벌금 부과!!');
          }
        }
      }
    }
  }

  // Decay traffic car fine cooldowns & float $10,000,000 fine popups!
  if (currentMap && currentMap.trafficCars) {
    for (const tc of currentMap.trafficCars) {
      if (tc && tc._closedRoadFineTimer > 0) tc._closedRoadFineTimer -= dt;
    }
  }
  for (let i = closedRoadFinePopups.length - 1; i >= 0; i--) {
    const fp = closedRoadFinePopups[i];
    fp.life -= dt;
    if (fp.life <= 0) {
      scene.remove(fp.mesh);
      closedRoadFinePopups.splice(i, 1);
      continue;
    }
    if (fp.tc && fp.tc.pos) {
      fp.mesh.position.set(fp.tc.pos.x, fp.tc.pos.y + 3.8 + (3.8 - fp.life) * 0.45, fp.tc.pos.z);
    }
    fp.mesh.lookAt(camera.position);
  }
}

function updateAiTrafficCrashes(dt, elapsed) {
  if (aiCrashSoundCooldown > 0) aiCrashSoundCooldown = Math.max(0, aiCrashSoundCooldown - dt);
  if (!currentMap || !currentMap.trafficCars || inRVInterior || inJetInterior) return;
  const cars = currentMap.trafficCars;
  const playerRef = isWalking ? sansChar.pos : physics.pos;

  // Occasionally make a reckless AI car swerve slightly toward a nearby AI car so real traffic crashes happen dynamically!
  for (let i = 0; i < cars.length; i++) {
    const a = cars[i];
    if (!a || !a.mesh || !a.pos || a.type === 'boat' || a.melted) continue;

    // 🚨🎩 SIREN / MAYOR LIMOUSINE PULL-OVER ("excuse me"):
    // ONLY when a Police/Rail Cube vehicle's [6] Police Siren is ON OR when riding the Mayor VIP Stretch Limousine!
    const hasSirenNow =
      policeSirenOn &&
      (carModel.carType === 'railcube' ||
        carModel.carType === 'policecar' ||
        carModel.carType === 'policebike' ||
        carModel.carType === 'policeplane');
    const sirenActiveNow =
      (hasSirenNow || carModel.carType === 'limousine') &&
      !isWalking &&
      !physics.jetMode;
    if (sirenActiveNow && playerRef && a.knockTimer <= 0) {
      const toPlayerX = a.pos.x - playerRef.x;
      const toPlayerZ = a.pos.z - playerRef.z;
      const pDist = Math.hypot(toPlayerX, toPlayerZ);
      if (pDist > 3.5 && pDist < 52) {
        // Gently shift the AI car sideways out of the player's path & yield!
        const pRightX = Math.cos(physics.yaw);
        const pRightZ = -Math.sin(physics.yaw);
        const sideDot = toPlayerX * pRightX + toPlayerZ * pRightZ;
        const sideSign = sideDot >= 0 ? 1 : -1;
        const yieldStep = Math.min(8.5 * dt, (52 - pDist) * 0.25 * dt);
        a.mesh.position.x += pRightX * sideSign * yieldStep;
        a.mesh.position.z += pRightZ * sideSign * yieldStep;
        a.pos.copy(a.mesh.position);
        if (a._origSpeed === undefined && typeof a.speed === 'number') a._origSpeed = a.speed;
        if (typeof a.speed === 'number') a.speed = THREE.MathUtils.lerp(a.speed, 2.5, Math.min(1, dt * 5));
        a._yieldingToSiren = true;
      } else if (a._yieldingToSiren && a._origSpeed !== undefined) {
        a.speed = a._origSpeed;
        a._yieldingToSiren = false;
      }
    } else if (a._yieldingToSiren && a._origSpeed !== undefined) {
      // Siren is OFF -> immediately restore normal speed so cars NEVER yield without siren!
      a.speed = a._origSpeed;
      a._yieldingToSiren = false;
    }

    if (a.knockTimer > 0) {
      // Damp crash rotation rapidly so crashed AI cars don't spin like tops!
      a.knockSpin *= Math.pow(0.06, dt);
      // Emit rising dark crash smoke from wrecked AI cars!
      if (Math.random() < dt * 10 && typeof particles.emitExhaustSmoke === 'function') {
        particles.emitExhaustSmoke(a.pos, new THREE.Vector3(0, 1.4, 0), 1.0);
      }
      continue;
    } else if (Math.abs(a.mesh.rotation.z) > 0.01) {
      a.mesh.rotation.z = THREE.MathUtils.lerp(a.mesh.rotation.z, 0, Math.min(1, dt * 6));
    }

    for (let j = i + 1; j < cars.length; j++) {
      const b = cars[j];
      if (!b || !b.mesh || !b.pos || b.type === 'boat' || b.melted || b.knockTimer > 0) continue;
      const dx = b.pos.x - a.pos.x;
      const dz = b.pos.z - a.pos.z;
      const dSq = dx * dx + dz * dz;

      // Reckless swerve window: when two AI cars pass within 16m near the player, one occasionally cuts over to cause a realistic collision!
      if (dSq > 22 && dSq < 256 && ((Math.floor(elapsed * 0.45) + i * 3 + j) % 11 === 0)) {
        const d = Math.sqrt(dSq);
        const pull = 4.6 * dt;
        a.mesh.position.x += (dx / d) * pull;
        a.mesh.position.z += (dz / d) * pull;
        a.pos.copy(a.mesh.position);
      }

      if (dSq < 21.5) {
        // 💥 REAL AI-VS-AI TRAFFIC CRASH (realistic jolt & bump, zero wild top-spinning!)
        const dist = Math.max(0.4, Math.sqrt(dSq));
        const nx = dx / dist;
        const nz = dz / dist;
        const impactSpd = 7 + Math.random() * 4;

        if (!a.knockVel) a.knockVel = new THREE.Vector3();
        if (!b.knockVel) b.knockVel = new THREE.Vector3();
        a.knockVel.set(-nx * impactSpd, 0, -nz * impactSpd);
        b.knockVel.set(nx * impactSpd, 0, nz * impactSpd);
        a.knockSpin = 0;
        b.knockSpin = 0;
        a.knockTimer = 1.3;
        b.knockTimer = 1.3;
        a.mesh.rotation.z = 0.08;
        b.mesh.rotation.z = -0.08;

        const mid = new THREE.Vector3((a.pos.x + b.pos.x) * 0.5, Math.max(a.pos.y, b.pos.y) + 0.9, (a.pos.z + b.pos.z) * 0.5);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(mid, 18);
        if (typeof particles.emitBurnoutSmoke === 'function') particles.emitBurnoutSmoke(mid, 8);
        if (playerRef && Math.hypot(mid.x - playerRef.x, mid.z - playerRef.z) < 95 && aiCrashSoundCooldown <= 0) {
          aiCrashSoundCooldown = 1.4;
          audio.playConeHit();
        }
        break;
      }
    }
  }
}

function updateAiPortalTraffic(dt, elapsed = 0) {
  updateAiTrafficCrashes(dt, elapsed);
  _ensureAiPortalCars();
  const portals = currentMap && currentMap.portals ? currentMap.portals : null;
  if (!portals || portals.length === 0 || inRVInterior || inJetInterior) {
    for (const c of aiPortalCars) c.mesh.visible = false;
    return;
  }
  const aiBlinkOn = Math.floor(elapsed * 2.7) % 2 === 0;
  // Also attach & blink flush orange turn signals on regular AI traffic cars!
  if (currentMap && currentMap.trafficCars) {
    for (let ti = 0; ti < currentMap.trafficCars.length; ti++) {
      const tc = currentMap.trafficCars[ti];
      if (!tc.mesh || tc.type === 'boat') continue;
      if (!tc._aiBlinkersInit) {
        tc._aiBlinkersInit = true;
        const bMat = new THREE.MeshBasicMaterial({ color: '#78350f' });
        const bSide = ti % 2 === 0 ? 0.62 : -0.62;
        const blRear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), bMat);
        blRear.position.set(bSide, 0.68, -2.02);
        const blFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), bMat);
        blFront.position.set(bSide, 0.68, 2.02);
        tc.mesh.add(blRear, blFront);
        tc._aiBlinkMat = bMat;
        tc._aiBlinkPhase = ti * 1.7;
      }
      if (tc._aiBlinkMat) {
        const wantsSignal = ((elapsed + tc._aiBlinkPhase) % 9.0) < 3.6;
        tc._aiBlinkMat.color.set(wantsSignal && aiBlinkOn ? '#ff9500' : '#451a03');
      }
    }
  }
  for (let i = 0; i < aiPortalCars.length; i++) {
    const c = aiPortalCars[i];
    if (c.mesh.userData.blinkLMat && c.mesh.userData.blinkRMat) {
      const useLeft = i % 2 === 0;
      const active = c.state === 'approach' || c.state === 'warpingOut';
      c.mesh.userData.blinkLMat.color.set(active && useLeft && aiBlinkOn ? '#ff9500' : '#451a03');
      c.mesh.userData.blinkRMat.color.set(active && !useLeft && aiBlinkOn ? '#ff9500' : '#451a03');
    }
    const pIdx = c.portalIdx % portals.length;
    const p = portals[pIdx];
    if (!p || !p.portal || !p.portal.group) {
      c.mesh.visible = false;
      continue;
    }
    p.portal.group.updateWorldMatrix(true, false);
    p.portal.group.getWorldPosition(_ptTmpPos);
    p.portal.group.getWorldDirection(_ptTmpFwd);
    _ptTmpFwd.y = 0;
    if (_ptTmpFwd.lengthSq() < 0.01) _ptTmpFwd.set(0, 0, 1);
    _ptTmpFwd.normalize();

    if (c.state === 'init') {
      // Spawn 34m in front of the glowing portal and drive smoothly straight INTO the portal vortex!
      c.pos.copy(_ptTmpPos).addScaledVector(_ptTmpFwd, 34 + i * 7);
      const s = currentMap.getClosestRoadSample ? currentMap.getClosestRoadSample(c.pos) : null;
      c.pos.y = s ? s.height : _ptTmpPos.y;
      c.targetPos.copy(_ptTmpPos);
      c.yaw = Math.atan2(_ptTmpPos.x - c.pos.x, _ptTmpPos.z - c.pos.z);
      c.mesh.position.copy(c.pos);
      c.mesh.rotation.set(0, c.yaw, 0);
      c.mesh.scale.setScalar(1);
      c.mesh.visible = true;
      c.state = 'approach';
    } else if (c.state === 'approach') {
      const dx = _ptTmpPos.x - c.pos.x;
      const dz = _ptTmpPos.z - c.pos.z;
      const dist = Math.hypot(dx, dz);
      c.yaw = Math.atan2(dx, dz);
      c.pos.x += (dx / Math.max(0.1, dist)) * c.speed * dt;
      c.pos.z += (dz / Math.max(0.1, dist)) * c.speed * dt;
      const s = currentMap.getClosestRoadSample ? currentMap.getClosestRoadSample(c.pos) : null;
      c.pos.y = s ? s.height : _ptTmpPos.y;
      c.mesh.position.copy(c.pos);
      c.mesh.rotation.set(0, c.yaw, 0);
      if (dist < 4.2) {
        // Reached the glowing portal vortex — suck into portal with glowing warp burst!
        c.state = 'warpingIn';
        c.timer = 0.42;
        particles.emitCrashBurst(_ptTmpPos, new THREE.Vector3(0, 1, 0), 0.55, false);
      }
    } else if (c.state === 'warpingIn') {
      c.timer -= dt;
      const t = Math.max(0.02, c.timer / 0.42);
      c.pos.lerp(_ptTmpPos, Math.min(1, dt * 10));
      c.mesh.position.copy(c.pos);
      c.mesh.scale.setScalar(t);
      if (c.timer <= 0) {
        c.mesh.visible = false;
        c.state = 'hidden';
        c.timer = 1.4 + Math.random() * 1.2;
        // Teleport to a DIFFERENT portal on the map (or re-emerge from the same one if only 1!)
        c.portalIdx = (pIdx + 1 + Math.floor(Math.random() * Math.max(1, portals.length - 1))) % portals.length;
      }
    } else if (c.state === 'hidden') {
      c.timer -= dt;
      if (c.timer <= 0) {
        c.pos.copy(_ptTmpPos);
        c.exitDir.copy(_ptTmpFwd);
        c.yaw = Math.atan2(c.exitDir.x, c.exitDir.z);
        c.mesh.position.copy(c.pos);
        c.mesh.rotation.set(0, c.yaw, 0);
        c.mesh.scale.setScalar(0.1);
        c.mesh.visible = true;
        c.state = 'warpingOut';
        c.timer = 1.65;
        particles.emitCrashBurst(_ptTmpPos, new THREE.Vector3(0, 1, 0), 0.48, false);
      }
    } else if (c.state === 'warpingOut') {
      c.timer -= dt;
      const grow = Math.min(1, (1.65 - c.timer) / 0.38);
      c.pos.addScaledVector(c.exitDir, c.speed * dt);
      const s = currentMap.getClosestRoadSample ? currentMap.getClosestRoadSample(c.pos) : null;
      c.pos.y = s ? s.height : _ptTmpPos.y;
      c.mesh.position.copy(c.pos);
      c.mesh.rotation.set(0, c.yaw, 0);
      c.mesh.scale.setScalar(Math.max(0.1, grow));
      if (c.timer <= 0) {
        // Pick the next glowing portal to drive into!
        c.portalIdx = (pIdx + 1) % portals.length;
        c.state = 'approach';
      }
    }
  }
}

function updateVehicleCannonShells(dt) {
  updateDroppedSpikeStrips(dt);
  updateAiPortalTraffic(dt, clock.elapsedTime);
  if (vehicleCannonCooldown > 0) vehicleCannonCooldown = Math.max(0, vehicleCannonCooldown - dt);
  for (let i = vehicleCannonShells.length - 1; i >= 0; i--) {
    const sh = vehicleCannonShells[i];
    sh.life -= dt;
    if (sh.isShotgun) sh.vel.y -= 9.5 * dt;
    sh.pos.addScaledVector(sh.vel, dt);
    sh.mesh.position.copy(sh.pos);

    let hit = false;
    const blastRadius = sh.isTank ? 6.5 : 4.2;
    const groundY =
      currentMap && typeof currentMap.getHeightAt === 'function'
        ? currentMap.getHeightAt(sh.pos.x, sh.pos.z)
        : 0.24;
    if (sh.isShotgun && sh.pos.y <= groundY + 0.55) {
      hit = true;
    }
    // 🔫🙌🚓 8-Wheel Monster Cube Shotgun Hit -> Thief immediately surrenders & runs to Police to get arrested!
    if (sh.isShotgun && carModel.carType === 'customcube' && thiefSystem && thiefSystem.active) {
      const sEv = thiefSystem.hitByShotgun(sh.pos);
      if (sEv) {
        hit = true;
        if (typeof particles.emitSparks === 'function') particles.emitSparks(sEv.pos, 22);
        audio.playBoostPad();
        showToast(sEv.msg);
      }
    }
    if (!hit && currentMap && currentMap.trafficCars) {
      for (const tc of currentMap.trafficCars) {
        if (tc.pos && sh.pos.distanceTo(tc.pos) < (tc.radius || 2.5) + blastRadius * 0.55) {
          hit = true;
          if (tc.type === 'boat') {
            damageBoatTarget(tc, sh.pos);
            break;
          }
          crashAndExplodeTrafficCar(tc, sh.vel, sh.pos);
          audio.playCrash(sh.isTank ? 0.95 : 0.65, true);
          totalScore += sh.isTank ? 300 : 180;
          addCoins(sh.isTank ? 25 : 15);
          elTotalScore.textContent = totalScore.toLocaleString();
          showToast(sh.isTank ? '💥🚗 차량 명중!! 지상 충돌 폭발! +300 PTS · +25 🪙' : '💥🛡️ 차량 명중!! 지상 충돌 폭발! +180 PTS · +15 🪙');
          break;
        }
      }
    }
    if (!hit && currentMap && currentMap.destructibles) {
      for (const d of currentMap.destructibles) {
        if (!d.hit && d.mesh && sh.pos.distanceTo(d.mesh.position) < blastRadius) {
          hit = true;
          d.hit = true;
          d.respawnTimer = 14;
          d.vel.copy(sh.vel).normalize().multiplyScalar(32);
          d.vel.y = 14;
          d.angVel.set(10, 10, 10);
          particles.emitCrashBurst(d.mesh.position, new THREE.Vector3(0, 1, 0), 0.7, false);
          break;
        }
      }
    }

    if (hit || sh.life <= 0) {
      if (sh.isShotgun) {
        spawnShotgunDestructionFire(sh.pos);
      }
      scene.remove(sh.mesh);
      vehicleCannonShells.splice(i, 1);
    }
  }

  // 🔥 Animate lingering Shotgun Destruction Fires & expanding shockwaves!
  for (let i = shotgunFireZones.length - 1; i >= 0; i--) {
    const fz = shotgunFireZones[i];
    fz.age += dt;
    if (fz.age >= fz.maxLife) {
      scene.remove(fz.group);
      shotgunFireZones.splice(i, 1);
      continue;
    }
    const shockT = Math.min(1, fz.age / 0.36);
    const shockScale = 1 + shockT * 2.4;
    fz.shock.scale.set(shockScale, shockScale, 1);
    fz.shockMat.opacity = Math.max(0, (1 - shockT) * 0.92);
    if (fz.fireball && fz.fireballMat) {
      const fbT = Math.min(1, fz.age / 0.38);
      const fbScale = 1 + fbT * 1.5;
      fz.fireball.scale.set(fbScale, fbScale, fbScale);
      fz.fireballMat.opacity = Math.max(0, (1 - fbT) * 0.92);
      fz.fireball.visible = fbT < 1;
    }

    const fade = fz.age > fz.maxLife - 1.4 ? Math.max(0, (fz.maxLife - fz.age) / 1.4) : 1;
    fz.fOuterMat.opacity = 0.85 * fade;
    fz.fInnerMat.opacity = 0.95 * fade;
    fz.flames.forEach((f, idx) => {
      const flick = 0.8 + Math.random() * 0.45;
      f.scale.set(0.85 + Math.random() * 0.3, flick * fade, 0.85 + Math.random() * 0.3);
      f.rotation.y += (idx % 2 === 0 ? 3.5 : -3.5) * dt;
    });
  }

  // 💥🔥 Animate grounded Car Crash Fireball Explosions!
  for (let i = carExplosions.length - 1; i >= 0; i--) {
    const ex = carExplosions[i];
    ex.age += dt;
    if (ex.age >= ex.maxLife) {
      scene.remove(ex.group);
      carExplosions.splice(i, 1);
      continue;
    }
    const t = ex.age / ex.maxLife;
    const grow = 0.8 + t * 2.4;
    ex.core.scale.setScalar(grow);
    ex.inner.scale.setScalar(grow * 0.58);
    ex.ring.scale.set(1 + t * 3.4, 1 + t * 3.4, 1);
    const fade = Math.max(0, 1 - t);
    ex.coreMat.opacity = 0.92 * fade;
    ex.innerMat.opacity = 0.96 * fade * fade;
    ex.ringMat.opacity = 0.85 * fade;
  }

  // 🧨 Animate ejected 3D Shotgun Shell Casings (spinning arc, bouncing off road/mountains & settling!)
  for (let i = ejectedShellCasings.length - 1; i >= 0; i--) {
    const c = ejectedShellCasings[i];
    c.life -= dt;
    if (c.life <= 0) {
      scene.remove(c.mesh);
      ejectedShellCasings.splice(i, 1);
      continue;
    }
    c.vel.y -= 19.5 * dt;
    c.mesh.position.addScaledVector(c.vel, dt);
    c.mesh.rotation.x += c.rotVel.x * dt;
    c.mesh.rotation.y += c.rotVel.y * dt;
    c.mesh.rotation.z += c.rotVel.z * dt;

    let groundY = 0.16;
    if (currentMap && typeof currentMap.getHeightAt === 'function') {
      groundY = currentMap.getHeightAt(c.mesh.position.x, c.mesh.position.z) + 0.16;
    } else if (currentMap && typeof currentMap.getTerrainHeightAt === 'function') {
      groundY = currentMap.getTerrainHeightAt(c.mesh.position.x, c.mesh.position.z) + 0.16;
    }
    if (c.mesh.position.y <= groundY) {
      c.mesh.position.y = groundY;
      if (Math.abs(c.vel.y) > 1.3 && c.bounces < 4) {
        c.vel.y = -c.vel.y * 0.42;
        c.vel.x *= 0.65;
        c.vel.z *= 0.65;
        c.rotVel.multiplyScalar(0.6);
        c.bounces += 1;
      } else {
        c.vel.set(0, 0, 0);
        c.rotVel.set(0, 0, 0);
        c.mesh.rotation.x = 0;
      }
    }
    // Smooth shrink-out in final 0.4s before despawn
    if (c.life < 0.4) {
      const s = Math.max(0.01, c.life / 0.4);
      c.mesh.scale.setScalar(s);
    }
  }
}

// ==================== NUCLEAR MISSILE LAUNCHER ([1] TACTICAL / [0] MEGA + B-2 RAPID CARPET NUKE!) ====================
let nukeCooldown = 0;
let b2SalvoToggle = false;
let b2ToastCooldown = 0;
function fireNuclearMissile(isMega = false) {
  if (nukeCooldown > 0) return;
  const isRapidBomber = !isWalking && physics.jetMode && (carModel.jetType === 'b2' || carModel.jetType === 'b52');
  const isB52 = carModel.jetType === 'b52';
  nukeCooldown = isRapidBomber ? 0.12 : 0.45; // 🦇☢️ B-2 & B-52: ultra-rapid 따다다다다 carpet nuclear bombing!

  const origin = isWalking ? sansChar.pos : physics.pos;
  const yaw = isWalking ? sansChar.yaw : physics.yaw;
  const pitch = isWalking ? 0.02 : physics.pitch;
  let side = isMega ? 1 : -1;
  if (isRapidBomber) {
    b2SalvoToggle = !b2SalvoToggle;
    side = b2SalvoToggle ? 1 : -1;
  }
  const isVerticalBomber =
    !isWalking &&
    physics.jetMode &&
    (isRapidBomber || !!(carModel.jetSpec && carModel.jetSpec.verticalDrop));

  nukeSystem.launch(origin, yaw, pitch, isMega, side, isVerticalBomber);
  audio.playMissileLaunch();
  camShake = Math.min(0.6, camShake + (isRapidBomber ? 0.1 : 0.22));
  if (isRapidBomber) {
    if (b2ToastCooldown <= 0) {
      b2ToastCooldown = 1.6;
      const bomberLabel = isB52 ? '☢️⬇️ B-52 수직 핵폭격기' : '🦇☢️ B-2 스피릿';
      showToast(
        isMega
          ? `${bomberLabel} 메가 핵폭탄 따다다다다 연속 융단폭격!!`
          : `${bomberLabel} 핵폭탄 따다다다다 연속 투하!! ([1]/[0]/[G] 꾹 누르기!)`
      );
    }
  } else {
    showToast(isMega ? '☢️ [0] 메가 핵미사일 발사!! (MEGA NUKE)' : '☢️ [1] 전술 핵미사일 발사!! (TACTICAL NUKE)');
  }
}

// ==================== STEALTH FIGHTER JET TRANSFORM ([O] / [5]) ====================
function selectJet(jetId) {
  activeJetIdx = Math.max(0, jetOrder.indexOf(jetId));
  carModel.setJetType(jetId);
  if (elJetNameBanner) elJetNameBanner.textContent = carModel.jetSpec.nameKr;
  if (physics.jetMode && elCarNameLabel) {
    elCarNameLabel.textContent = `✈️ ${carModel.jetSpec.nameKr}`;
  }
}

function cycleJetModel() {
  activeJetIdx = (activeJetIdx + 1) % jetOrder.length;
  const nextJet = jetOrder[activeJetIdx];
  selectJet(nextJet);
  audio.playBoostPad();
  const topKmh = Math.round(carModel.jetSpec.afterburnerSpeed * 3.6);
  showToast(`✈️ 전투기 기종 변경! ${carModel.jetSpec.nameKr} (최고 ${topKmh} km/h)`);
}

function toggleFighterJetMode() {
  if (activeWorld === 'busminigame') {
    showToast('🚌 Blue Bus Mini-Game! Only the Blue Monster Bus is allowed here! Drive into the Exit Portal to leave!');
    return;
  }
  if (carModel && carModel.carType === 'railcar') {
    showToast('🚄 L0 자기부상열차는 전용 커브 레일 위에서만 초고속 주행합니다! (이탈 방지)');
    return;
  }
  if (isBlockedInsideHouse()) {
    showToast('🏠 집 안 실내에서는 전투기로 변신할 수 없습니다! 마당으로 나와 주세요!');
    return;
  }
  if (isWalking) {
    toggleSansWalkMode();
  }
  const active = physics.toggleJetMode();
  audio.playBoostPad();
  if (btnJet) btnJet.textContent = active ? '🏎️ 차량 [O]' : '✈️ 전투기 [O]';
  if (elJetPrompt) elJetPrompt.classList.toggle('hidden', !active);
  if (elJetNameBanner) elJetNameBanner.textContent = carModel.jetSpec.nameKr;
  if (active) {
    elFlightPrompt.classList.add('hidden');
    elDriftBanner.classList.add('hidden');
    if (elCarNameLabel) elCarNameLabel.textContent = `✈️ ${carModel.jetSpec.nameKr}`;
    showToast(`✈️ ${carModel.jetSpec.nameKr} 변신! [J/Y] 기종 변경 · [1/0] ☢️핵미사일!`);
  } else {
    updateCarUI();
    showToast(`🏎️ ${carModel.spec.nameKr} 모드로 복귀!`);
  }
}

// ==================== AIRPORT JUMBO AIRLINER BOARDING HELPER ====================
function boardVillageAirlinerAt(pos) {
  if (activeWorld !== 'village' || !villageMap.boardableAirliner) return false;
  const gateNum = villageMap.prepareAirlinerForBoarding(pos);
  physics.vel.set(0, 0, 0);
  physics.forwardSpeed = 0;
  physics.lateralSpeed = 0;
  physics.isDrifting = false;
  isWalking = true;
  airportCartMode = false;
  airlinerMode = true;
  sansChar.root.visible = false;
  if (btnSans) btnSans.textContent = '✈️ 하차 [F]';
  if (elSansPrompt) elSansPrompt.classList.add('hidden');
  audio.playBoostPad();
  showToast(`✈️🧑‍✈️ GATE ${gateNum} 대형 여객기 탑승 완료!! [W] 가속 · [A/D] 선회 · [SPACE/Q] 이륙·상승 · [E] 하강 · [F] 하차!`);
  return true;
}

// ==================== 🚆🤖 AUTONOMOUS SELF-DRIVING BULLET TRAIN ([L]) ====================
function exitAutoTrainMode() {
  if (!autoTrainMode) return;
  autoTrainMode = false;
  if (btnAutoTrain) btnAutoTrain.textContent = '🚆 자동기차 [L]';
  const tr = villageMap.autoTrain;
  isWalking = true;
  sansChar.active = true;
  sansChar.grounded = true;
  sansChar.vy = 0;
  if (tr) {
    const exitX = Math.round(tr.leadPos.x / 360) * 360;
    const nearStation = Math.abs(tr.leadPos.x - exitX) < 52;
    const landX = nearStation ? tr.leadPos.x : tr.leadPos.x;
    const landZ = nearStation ? tr.z + 9.5 : tr.z + 22;
    const landY = villageMap.getTerrainHeightAt(landX, landZ);
    sansChar.pos.set(landX, landY, landZ);
  }
  sansChar.root.position.copy(sansChar.pos);
  sansChar.root.visible = true;
  if (btnSans) btnSans.textContent = '🏎️ 탑승 [F]';
  if (elSansPrompt) elSansPrompt.classList.remove('hidden');
  audio.playConeHit();
  showToast('🚄 자동 운전 일본 L0 자기부상열차에서 내렸습니다! L0 열차는 계속 혼자서 달립니다!');
}

function toggleAutoTrainMode() {
  // Maglev train removed from the game per user request
  autoTrainMode = false;
  return;
}

// ==================== SANS WALK MODE TOGGLE ([F]) ====================
let carDoorAnim = {
  active: false,
  mode: null, // 'exit' | 'enter'
  t: 0,
  duration: 0.48,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startYaw: 0,
  endYaw: 0,
};

function toggleSansWalkMode() {
  if (inJetInterior) {
    toggleJetInterior();
    return;
  }
  if (autoTrainMode) {
    exitAutoTrainMode();
    return;
  }
  if (activeWorld === 'village' && isWalking && carModel.carType !== 'railcar' && villageMap.isNearAutoTrainOrStation(sansChar.pos)) {
    toggleAutoTrainMode();
    return;
  }
  if (airlinerMode) {
    airlinerMode = false;
  autoTrainMode = false;
  if (btnAutoTrain) btnAutoTrain.textContent = '🚆 자동기차 [L]';
    airlinerReboardCooldown = 3.2;
    const pl = villageMap.boardableAirliner;
    pl.speed = 0;
    pl.vy = 0;
    pl.pitch = 0;
    pl.roll = 0;
    pl.pos.y = 5.0;
    pl.mesh.position.copy(pl.pos);
    pl.mesh.rotation.set(0, pl.yaw, 0);
    isWalking = true;
    // CRITICAL FIX: Always activate Sans so the character can move immediately after disembarking!
    sansChar.active = true;
    sansChar.grounded = true;
    sansChar.vy = 0;
    sansChar.root.scale.setScalar(1.0);
    sansChar.pos.set(pl.pos.x, 0.22, pl.pos.z - 16);
    sansChar.root.position.copy(sansChar.pos);
    sansChar.root.visible = true;
    if (btnSans) btnSans.textContent = '🏎️ 탑승 [F]';
    if (elSansPrompt) elSansPrompt.classList.remove('hidden');
    audio.playConeHit();
    showToast('✈️ 대형 여객기에서 내렸습니다! 이제 자유롭게 걸어다니세요!');
    return;
  }
  if (activeWorld === 'village' && airlinerReboardCooldown <= 0) {
    const activePos = airportCartMode
      ? villageMap.airportCart.pos
      : isWalking
        ? sansChar.pos
        : physics.pos;
    // Prioritize re-entering the player's own nearby car if walking right next to it!
    const nearOwnCar = isWalking && Math.hypot(sansChar.pos.x - physics.pos.x, sansChar.pos.z - physics.pos.z) < 9.5;
    if (!nearOwnCar && villageMap.isNearBoardableAirliner(activePos)) {
      boardVillageAirlinerAt(activePos);
      return;
    }
  }
  if (airportCartMode) {
    airportCartMode = false;
    sansChar.active = true;
    sansChar.grounded = true;
    sansChar.vy = 0;
    sansChar.pos.copy(villageMap.airportCart.pos).add(new THREE.Vector3(2.2, 0, 0));
    sansChar.root.position.copy(sansChar.pos);
    sansChar.root.visible = true;
    audio.playConeHit();
    showToast('♿ 공항 전동 카트에서 내렸습니다!');
    return;
  }
  if (inRVInterior) {
    toggleRVInterior();
    return;
  }
  if (isWalking && isBlockedInsideHouse()) {
    showToast('🏠 집 안 실내에서는 차량을 탈 수 없습니다! 앞마당·고카트장으로 나가서 [F] 탑승하세요!');
    return;
  }
  if (carDoorAnim.active) return; // Let current get-in / get-out animation finish smoothly!
  if (!isWalking) {
    if (physics.jetMode) {
      showToast('✈️ [O] 키로 차량으로 변신·착륙한 뒤 샌즈를 하차시켜 주세요!');
      return;
    }
    if (physics.flying) {
      showToast('✈️ 착륙한 뒤에 [F] 키로 샌즈를 하차시켜 주세요!');
      return;
    }
    isWalking = true;
    physics.vel.set(0, 0, 0);
    physics.forwardSpeed = 0;
    physics.lateralSpeed = 0;
    physics.isDrifting = false;
    sansChar.spawnBesideCar(physics.pos, physics.yaw);
    if (carModel.carType === 'railcar') {
      // Step out cleanly onto the platform side beside the curving L0 Maglev track!
      const sideX = Math.cos(physics.yaw);
      const sideZ = -Math.sin(physics.yaw);
      sansChar.pos.set(physics.pos.x - sideX * 3.4, 14.55, physics.pos.z - sideZ * 3.4);
      sansChar.root.position.copy(sansChar.pos);
    }

    // 🚪 Smooth Get-Out-of-Car Animation: swing out of driver seat & hop down beside the car door!
    carDoorAnim.active = true;
    carDoorAnim.mode = 'exit';
    carDoorAnim.t = 0;
    carDoorAnim.duration = 0.46;
    carDoorAnim.startPos.set(physics.pos.x, physics.pos.y + 1.05, physics.pos.z);
    carDoorAnim.endPos.copy(sansChar.pos);
    carDoorAnim.startYaw = physics.yaw;
    carDoorAnim.endYaw = physics.yaw - Math.PI * 0.5;
    sansChar.pos.copy(carDoorAnim.startPos);
    sansChar.root.position.copy(carDoorAnim.startPos);
    sansChar.root.scale.setScalar(0.75);
    sansChar.root.visible = true;
    audio.playConeHit();

    btnSans.textContent = '🏎️ 탑승 [F]';
    elSansPrompt.classList.remove('hidden');
    elFlightPrompt.classList.add('hidden');
    elDriftBanner.classList.add('hidden');
    showToast('💀🚪 샌즈가 차 문을 열고 내립니다! WASD 걷기 · B 🤏스내치 · 클릭/G 🔫피스톨 · N ⚔️카타나 · F 탑승');
  } else {
    // 🚪 Smooth Get-In-to-Car Animation: step/hop toward driver door & climb smoothly into the cockpit!
    carDoorAnim.active = true;
    carDoorAnim.mode = 'enter';
    carDoorAnim.t = 0;
    carDoorAnim.duration = 0.46;
    const distToCar = Math.hypot(sansChar.pos.x - physics.pos.x, sansChar.pos.z - physics.pos.z);
    if (distToCar > 6.5) {
      // If far away, start the smooth climb-in animation right beside the driver door
      const rightX = Math.cos(physics.yaw);
      const rightZ = -Math.sin(physics.yaw);
      carDoorAnim.startPos.set(physics.pos.x - rightX * 2.5, physics.pos.y, physics.pos.z - rightZ * 2.5);
    } else {
      carDoorAnim.startPos.copy(sansChar.pos);
    }
    carDoorAnim.endPos.set(physics.pos.x, physics.pos.y + 1.05, physics.pos.z);
    carDoorAnim.startYaw = Math.atan2(carDoorAnim.endPos.x - carDoorAnim.startPos.x, carDoorAnim.endPos.z - carDoorAnim.startPos.z);
    carDoorAnim.endYaw = physics.yaw;
    sansChar.root.visible = true;
    audio.playConeHit();
  }
}

// ==================== 3-CAR SWAPPER ([Y] AT REST STOP OR ANYTIME) ====================
function selectCar(carId, keepCustomColor = false) {
  if (activeWorld === 'busminigame' && carId !== 'monsterbus') {
    showToast('🚌 Blue Bus Mini-Game! Only the Blue Monster Bus is allowed here!');
    carId = 'monsterbus';
  }
  if (carId === 'railcar' && activeWorld !== 'village') {
    switchWorld('village', false);
    document.querySelectorAll('#map-buttons .time-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.map === 'village');
    });
  }
  const prevCarType = carModel ? carModel.carType : null;
  activeCarIdx = Math.max(0, carOrder.indexOf(carId));
  carModel.setCarType(carId, keepCustomColor);
  if (typeof villageMap.setAutoTrainVisible === 'function') {
    villageMap.setAutoTrainVisible(false);
  }
  if (prevCarType === 'railcar' && carId !== 'railcar' && activeWorld === 'village') {
    // Switching off the Maglev train -> place your new car safely on the open Village road below!
    const roadX = Math.round(physics.pos.x / 120) * 120;
    const roadZ = 0;
    const groundY = typeof villageMap.getTerrainHeightAt === 'function' ? villageMap.getTerrainHeightAt(roadX, roadZ) : 0.22;
    physics.pos.set(roadX, groundY + 0.1, roadZ);
    physics.vel.set(0, 0, 0);
    physics.forwardSpeed = 0;
    physics.lateralSpeed = 0;
    physics.vy = 0;
    physics.airborne = false;
    physics._syncTransform();
    camSnapNextFrame = true;
  }
  const canKeepSiren = carId === 'railcube' || carId === 'policecar' || carId === 'policebike' || carId === 'policeplane';
  if (!canKeepSiren && policeSirenOn) {
    policeSirenOn = false;
    audio.setPoliceSiren(false);
  }
  physics.flying = false;
  physics.nitro = 100;
  if (carId === 'railcar') {
    if (physics.jetMode) physics.toggleJetMode();
    autoTrainMode = false;
    if (btnAutoTrain) btnAutoTrain.textContent = '🚆 자동기차 [L]';
    physics.engineOff = false;
    const spawnRailZ = typeof villageMap.getRailZ === 'function' ? villageMap.getRailZ(24) : 148.0;
    const spawnRailYaw = typeof villageMap.getRailYaw === 'function' ? villageMap.getRailYaw(24) : Math.PI / 2;
    if (typeof villageMap._updateEndlessRailChunks === 'function') {
      villageMap._updateEndlessRailChunks(24, 24);
    }
    physics.pos.set(24, 14.66, spawnRailZ);
    physics.yaw = spawnRailYaw;
    physics.vel.set(0, 0, 0);
    physics.forwardSpeed = 0;
    physics.lateralSpeed = 0;
    physics.vy = 0;
    physics.airborne = false;
    physics.flying = false;
    physics.jetMode = false;
    physics._syncTransform();
    camSnapNextFrame = true;
    if (gameStarted) {
      showToast('🚄⚡ 일본 L0 자기부상열차 (1,240km/h)! 초고속 2량 제트 부스터 · 커브 레일 & 무한 대강 철교 질주! (W/↑ 전진 · SHIFT 부스트 · Y 차량교체)');
    }
  }
  updateCarUI();
  updateDamageHUD();
}

function cycleCarModel() {
  if (activeWorld === 'busminigame') {
    showToast('🚌 Blue Bus Mini-Game! Only the Blue Monster Bus is allowed here! Drive into the Exit Portal to leave!');
    return;
  }
  if (isBlockedInsideHouse()) {
    showToast('🏠 집 안 실내에서는 차량을 꺼낼 수 없습니다! 마당·고카트장에서 교체하세요!');
    return;
  }
  activeCarIdx = (activeCarIdx + 1) % carOrder.length;
  const nextId = carOrder[activeCarIdx];
  selectCar(nextId, false);
  audio.playBoostPad();
  const prefix = physics.inRestStop ? '⛽ 휴게소 차량 교체!' : '🚗 차량 교체!';
  if (nextId === 'tesla') {
    showToast(`${prefix} 🚀 테슬라 로드스터 — [Q/SPACE] 이륙·비행 · [E] 하강!`);
  } else {
    showToast(`${prefix} ${carModel.spec.nameKr} (${carModel.spec.nameEn})`);
  }
}

function updateCarUI() {
  if (elCarNameLabel) {
    const modeTags = {
      sport: ' [🔥 스포츠]',
      eco: ' [🍃 에코]',
      climb: ' [⛰️ 등산]',
      amphibious: ' [🌊 수륙양용]',
    };
    const tag = carModel.carType === 'monsterbus' && modeTags[physics.busDriveMode] ? modeTags[physics.busDriveMode] : '';
    elCarNameLabel.textContent = `${carModel.spec.nameKr}${tag}`;
  }
  if (btnYacht) btnYacht.textContent = carModel.carType === 'yacht' ? '🏎️ 육상차 [M]' : '🛥️ 요트 [M]';
  if (elRvPrompt) {
    elRvPrompt.classList.toggle('hidden', !(gameStarted && !inRVInterior && carModel.carType === 'rv'));
  }
  if (elExcavatorPrompt) {
    elExcavatorPrompt.classList.toggle(
      'hidden',
      !(gameStarted && !isWalking && (carModel.carType === 'excavator' || carModel.carType === 'towercrane'))
    );
  }
  if (!isWalking && carModel.spec.canFly && gameStarted) {
    elFlightPrompt.classList.remove('hidden');
  } else {
    elFlightPrompt.classList.add('hidden');
  }
}

// ==================== SEAMLESS 7-WORLD SWITCHING ====================
function switchWorld(target, preserveSpeed = true) {
  if (carModel && carModel.carType === 'railcar' && target !== 'village') {
    activeCarIdx = Math.max(0, carOrder.indexOf('cybermonster'));
    carModel.setCarType('cybermonster', false);
    if (typeof villageMap.setAutoTrainVisible === 'function') villageMap.setAutoTrainVisible(true);
    updateCarUI();
    if (gameStarted) {
      showToast('🚆 철도 레일카는 초대형 마을 철로 전용이라 다른 맵에서는 일반 차량으로 전환됩니다!');
    }
  }
  if (inJetInterior) {
    toggleJetInterior();
  }
  if (inRVInterior) {
    toggleRVInterior();
  }
  airlinerMode = false;
  autoTrainMode = false;
  if (btnAutoTrain) btnAutoTrain.textContent = '🚆 자동기차 [L]';
  airportCartMode = false;
  if (target === activeWorld) return;
  const prevWorld = activeWorld;
  activeWorld = target;
  particles.clearSkidMarks();
  nukeSystem.clearCraters();
  physics.refuelWireActiveTimer = 0;

  allOutdoorMaps.forEach((m) => m.setVisible(false));
  rvInteriorMap.setVisible(false);
jetInteriorMap.setVisible(false);
  if (robotControlMode) setRobotControlMode(false);
  bombRobot.recall();
  carModel.setRobotDeployed(false);
  clearDroppedSpikeStrips();
  clearCrushedCarEmergencies();
  clearCuttableTreesAndHalves();
  resetAiPortalCars();
  if (thiefSystem) {
    const isRoadThiefMap =
      target === 'village' ||
      target === 'housevillage' ||
      target === 'highway' ||
      target === 'widehighway';
    const isOceanBoatThief = target === 'ocean';
    const nextMapRef =
      target === 'highway'
        ? highwayMap
        : target === 'widehighway'
          ? wideHighwayMap
          : target === 'housevillage'
            ? houseVillageMap
            : target === 'village'
              ? villageMap
              : target === 'ocean'
                ? oceanMap
                : currentMap;
    thiefSystem.setVisible(isRoadThiefMap || isOceanBoatThief, isOceanBoatThief);
    if (isRoadThiefMap || isOceanBoatThief) {
      thiefSystem.respawnNear(
        target === 'housevillage' ? new THREE.Vector3(140, 0.22, 0) : new THREE.Vector3(0, 0.22, 0),
        nextMapRef
      );
    }
  }

  if (target === 'seoul') {
    currentMap = seoulMap;
    seoulMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '서울 한강도로 서킷 MAP';
    if (gameStarted) showToast('🌉 서울 한강도로 · 인도 보행자 & 24시 편의점!');
  } else if (target === 'rainforest') {
    currentMap = rainforestMap;
    rainforestMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🌴🐒 무한 열대우림 정글';
    if (gameStarted) showToast('🌴🐒🦍 무한 열대우림 정글!! 사람 0명 · 원숭이·고릴라·재규어 & 모든 나무·장애물 파괴 가능!!');
  } else if (target === 'ocean') {
    currentMap = oceanMap;
    oceanMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🌊 푸른 바다 MAP';
    if (gameStarted) showToast('🌊 푸른 바다! 일반차는 물에 가라앉아 섬에서 부활 · [M] 요트 / 🚤 수륙양용차!');
  } else if (target === 'egypt') {
    currentMap = egyptMap;
    egyptMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏜️ 이집트 피라미드 사막';
    if (gameStarted) showToast('🏜️ 이집트 사하라 사막! 피라미드·스핑크스·오아시스 자유 오프로드!');
  } else if (target === 'construction') {
    currentMap = constructionMap;
    constructionMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🚧 대형 건설 현장 MAP';
    if (gameStarted) showToast('🚧 대형 건설 현장! 타워크레인·포크레인·덤프트럭 중장비 출동!');
  } else if (target === 'junkyard') {
    currentMap = junkyardMap;
    junkyardMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '♻️ 정크야드 폐차장 MAP';
    if (gameStarted) showToast('♻️🏗️ 초대형 정크야드 폐차장! 전자석 크레인·폐차 압축기·폐차 산 점프대 & 고철 상점!');
  } else if (target === 'house') {
    currentMap = houseMap;
    houseMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏠 마이 하우스 MAP';
    if (gameStarted) showToast('🏠 럭셔리 마이 하우스! [F] 샌즈로 내려서 집 안 거실·게이밍룸·침실·수영장 구경!');
  } else if (target === 'housevillage') {
    currentMap = houseVillageMap;
    houseVillageMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏠🌉 우리집 · 강다리 · 마을';
    if (gameStarted) showToast('🏠🌉 우리집에서 높은 강다리를 건너 강변 마을로 떠나세요! (왼쪽: 우리집 · 중앙: 강 & 다리 · 오른쪽: 마을!)');
  } else if (target === 'village') {
    currentMap = villageMap;
    villageMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏘️ 초대형 마을 MAP';
    if (gameStarted) showToast('🏘️ 560m 초대형 마을! 60채 이상의 집·학교·소방서·경찰서·시내버스 정류장 & 광장!');
  } else if (target === 'mountain') {
    currentMap = mountainMap;
    mountainMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '⛰️ 자유 산악 오프로드';
    if (gameStarted) showToast('⛰️ 코스 없는 자유 산악 오프로드! 오프로드 버기로 험준한 산 정상과 능선을 자유롭게 질주하세요!');
  } else if (target === 'snowmountain') {
    currentMap = snowMountainMap;
    snowMountainMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏔️❄️ 무한 눈산 오프로드';
    if (gameStarted) showToast('🏔️❄️ 끝없는 눈산 오프로드 & 등산 맵! 눈 내리는 알파인 설산과 오프로드 게이트를 끝없이 정복하세요!');
  } else if (target === 'skiresort') {
    currentMap = skiResortMap;
    skiResortMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '⛷️❄️ 알파인 스키장';
    if (gameStarted) showToast('⛷️❄️ 알파인 스키장!! [F] 하차 후 [4] 스키 활강 · 레일 큐브카 [3] 스키 모드 & 부상 스키어 병원 이송!');
  } else if (target === 'monsterarena') {
    currentMap = monsterArenaMap;
    monsterArenaMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏟️ 몬스터 트럭 스타디움';
    if (gameStarted) showToast('🏟️ 몬스터 트럭 스타디움! 왼쪽: 레이스 트랙 · 오른쪽: 🔄 백플립 도구 & 🚀 점프대 & 폐차 압살!');
  } else if (target === 'monsterpark') {
    currentMap = monsterParkMap;
    monsterParkMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🏆 몬스터 트럭 페스티벌';
    if (gameStarted) showToast('🏆 몬스터 트럭 페스티벌 파크!! 다른 몬스터 트럭 8대 + 일반 자동차·스쿨버스 18대와 함께 질주 & 점프!');
  } else if (target === 'busminigame') {
    currentMap = busMinigameMap;
    busMinigameMap.setVisible(true);
    busMinigameMap.resetMission();
    if (isWalking) {
      isWalking = false;
      sansChar.hide();
      if (btnSans) btnSans.textContent = '💀 하차 [F]';
      if (elSansPrompt) elSansPrompt.classList.add('hidden');
    }
    if (physics.jetMode) physics.toggleJetMode();
    physics.flying = false;
    selectCar('monsterbus', false);
    if (elMinimapLabel) elMinimapLabel.textContent = '🚌 BLUE BUS MINI-GAME';
    if (gameStarted) showToast('🚌 BLUE BUS MINI-GAME!! Blue Bus ONLY — Follow the CYAN light beam to pick up passengers & transport them!');
  } else if (target === 'moon') {
    currentMap = moonMap;
    moonMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🌙 무중력 달 우주 MAP';
    if (gameStarted) showToast('🌙 ZERO-GRAVITY MOON!! Hold [SPACE / Q] to float up in space · [E] to drift down · Jump off craters!');
  } else if (target === 'driftpark') {
    currentMap = driftParkMap;
    driftParkMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🎡 드리프트 공원 & 주차장';
    if (gameStarted) showToast('🎡 드리프트 공원 & 주차장 · 24시 편의점 & 산책로!');
  } else if (target === 'widehighway') {
    currentMap = wideHighwayMap;
    wideHighwayMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '🌌 초광폭 무인 고속도로';
    if (gameStarted) showToast('🌌 14차선 초광폭 무인 고속도로! 차 한 대 없는 무한 직선에서 최고 속도로 질주하세요!');
  } else if (target === 'racetrack') {
    currentMap = raceTrackMap;
    raceTrackMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '★ TEXAS GP · PIT & GIGA';
    if (gameStarted) showToast('🏁 미국 텍사스 GP 서킷! 메인 직선 우측 [F1 피트레인] & 백스트레이트 [🏭 기가팩토리 공장]!');
  } else if (target === 'f1circuit') {
    currentMap = f1CircuitMap;
    f1CircuitMap.setVisible(true);
    f1CircuitMap.resetRace();
    if (elMinimapLabel) elMinimapLabel.textContent = '🏎️🏁 F1 GRAND PRIX & PIT';
    if (gameStarted) showToast('🏎️🏁 F1 그랑프리 전용 서킷!! 5개 빨간불이 꺼지면 출발! 우측 [F1 피트레인] 진입 시 2초 초고속 피트스톱!');
  } else if (target === 'dragstrip') {
    currentMap = dragStripMap;
    dragStripMap.setVisible(true);
    dragStripMap.resetRace();
    if (elMinimapLabel) elMinimapLabel.textContent = '🏁 OVAL DRAG CIRCUIT';
    if (gameStarted) showToast('🔥🏁 타원형 드래그 레이싱 서킷!! 신호등 초록불에 풀가속! ([9] 파란 가방 낙하산 · [SPACE] 브레이크)');
  } else if (target === 'military') {
    currentMap = militaryMap;
    militaryMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '⚔️ 리얼 전쟁터 MAP';
    if (gameStarted) showToast('⚔️ 리얼 대규모 전쟁터!! 탱크·장갑차 실시간 포격전(밟아서 압살 가능!) · 남쪽 전함 · 상공 전투기·폭격기!');
  } else if (target === 'mountainwar') {
    currentMap = mountainWarMap;
    mountainWarMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = '⛰️⚔️ 산악 전쟁터 MAP';
    if (gameStarted) showToast('⛰️⚔️ MOUNTAIN WARFARE!! Battle enemy tanks, summit bunkers & dogfighting jets across the alpine peaks!');
  } else {
    currentMap = highwayMap;
    highwayMap.setVisible(true);
    if (elMinimapLabel) elMinimapLabel.textContent = 'HIGHWAY RADAR • EXITS';
    if (gameStarted) showToast('🛣️ 6차선 고속도로! 우측 휴게소 자유 주유 와이어 & 뒤편 24시 편의점!');
  }

  pedestrians.setActiveWorld(activeWorld);
  currentMap.setTimeOfDay(timeModes[timeIdx]);
  physics.setMap(currentMap, !isWalking && gameStarted && preserveSpeed);

  if (target === 'house') {
    // House Map: Vehicles ARE allowed outside in the Yard & Go-Kart Track (blocked only inside the house!)
    carModel.root.visible = true;
    physics.pos.set(0, 0.22, 36);
    physics.yaw = Math.PI;
    physics.vel.set(0, 0, 0);
    physics._syncTransform();
    if (isWalking) {
      sansChar.spawnBesideCar(physics.pos, physics.yaw);
    }
    if (gameStarted) showToast('🏠 우리 집 & 앞마당 고카트장! 마당에서는 주행 가능, 집 안은 [F] 도보 전용 · [P] 3D 프린터!');
  } else {
    carModel.root.visible = true;
    if (isWalking) {
      sansChar.spawnBesideCar(physics.pos, physics.yaw);
      if (carModel.carType === 'railcar') {
        sansChar.pos.set(physics.pos.x, 14.55, physics.pos.z + 3.2);
        sansChar.root.position.copy(sansChar.pos);
      }
    }
  }
  if (gameStarted) {
    audio.playBoostPad();
    autoSaveGame();
  }
  camPos.set(0, 0, 0);
}

// Start screen selectors
document.querySelectorAll('#car-buttons .time-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#car-buttons .time-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectCar(btn.dataset.car, false);
  });
});

document.querySelectorAll('#jet-buttons .time-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#jet-buttons .time-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectJet(btn.dataset.jet);
  });
});

document.querySelectorAll('#map-buttons .time-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#map-buttons .time-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    switchWorld(btn.dataset.map, false);
  });
});

document.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    carModel.setPaintColor(btn.dataset.color);
  });
});

document.querySelectorAll('#time-buttons .time-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#time-buttons .time-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const t = btn.dataset.time;
    timeIdx = timeModes.indexOf(t);
    allOutdoorMaps.forEach((m) => m.setTimeOfDay(t));
    currentMap.setTimeOfDay(t);
    btnTime.textContent = timeLabels[t];
  });
});

let mainMenuDeadline = 0;
const MAIN_MENU_INTERVAL_MS = 180000; // Auto-open Main Menu every 3 minutes (180s), EXCEPT on the Maglev train!
const btnMainMenu = document.getElementById('btn-main-menu');

function resetMainMenuTimer() {
  mainMenuDeadline = Date.now() + MAIN_MENU_INTERVAL_MS;
}

function updateMainMenuTimer() {
  if (!gameStarted) return;
  if (!mainMenuDeadline) resetMainMenuTimer();
  const remMs = Math.max(0, mainMenuDeadline - Date.now());
  if (btnMainMenu) {
    const remSec = Math.ceil(remMs / 1000);
    const m = Math.floor(remSec / 60);
    const s = String(remSec % 60).padStart(2, '0');
    btnMainMenu.textContent = `🏠 메뉴 ${m}:${s} [D/Z/ESC]`;
  }
  if (remMs <= 0) {
    openMainMenu(true);
  }
}

setInterval(updateMainMenuTimer, 500);

function openMainMenu(fromTimer = false) {
  gameStarted = false;
  mainMenuDeadline = 0;
  toggleShopModal(false);
  togglePrinterModal(false);
  toggleVaultModal(false);
  toggleDriveThruModal(false);
  toggleInventoryModal(false);
  input.up = input.down = input.left = input.right = input.handbrake = input.boost = input.brakeQ = false;
  if (physics && physics.vel) {
    physics.vel.set(0, 0, 0);
    physics.forwardSpeed = 0;
    physics.lateralSpeed = 0;
  }
  hud.classList.add('hidden');
  const elMob = document.getElementById('mobile-controls');
  if (elMob) elMob.classList.add('hidden');
  startScreen.classList.remove('hidden');
  document.querySelectorAll('#car-buttons .time-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.car === carModel.carType);
  });
  document.querySelectorAll('#map-buttons .time-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.map === activeWorld);
  });
  autoSaveGame();
  if (fromTimer) {
    showToast('⏰ 3분이 지나 메인 메뉴가 열렸습니다! 차량·맵을 바꾸거나 주행 시작을 눌러 계속하세요!');
  }
}

if (btnMainMenu) btnMainMenu.addEventListener('click', () => openMainMenu(false));

startBtn.addEventListener('click', () => {
  audio.init();
  gameStarted = true;
  resetMainMenuTimer();
  startScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  updateCarUI();
  updateFuelHUD();
  updateCoinHUD();
  updateMainMenuTimer();
  showToast(`🏁 ${carModel.spec.nameKr} 출발! [D]/[Z]/[ESC] 메인 메뉴 · 3분마다 자동 메뉴 ON`);
});

if (btnShop) btnShop.addEventListener('click', () => toggleShopModal());
if (btnShopClose) btnShopClose.addEventListener('click', () => toggleShopModal(false));
if (btnPrinterClose) btnPrinterClose.addEventListener('click', () => togglePrinterModal(false));
if (btnVaultClose) btnVaultClose.addEventListener('click', () => toggleVaultModal(false));
if (btnVaultSubmit) btnVaultSubmit.addEventListener('click', tryUnlockVault);
if (elVaultInput) {
  elVaultInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tryUnlockVault();
  });
}
document.querySelectorAll('.print-choice').forEach((btn) => {
  btn.addEventListener('click', () => {
    const kind = btn.dataset.print;
    const sc = parseFloat(document.getElementById('print-scale')?.value || '1.1');
    const ht = parseFloat(document.getElementById('print-height')?.value || '1.0');
    const col = document.getElementById('print-color')?.value || '#38bdf8';
    houseMap.select3DPrintModel(kind, sc, ht, col);
    togglePrinterModal(false);
    addCoins(30);
    audio.playCashRegister();
    autoSaveGame();
    showToast(`🖨️ 컴퓨터에서 설계한 [${btn.querySelector('.item-name').textContent}] 3D 출력 시작! +30 🪙`);
  });
});
if (btnRefuel) btnRefuel.addEventListener('click', doFreeRefuel);
if (elFuelBox) elFuelBox.addEventListener('click', doFreeRefuel);
if (btnRv) btnRv.addEventListener('click', toggleRVInterior);
document.querySelectorAll('.shop-item').forEach((btn) => {
  btn.addEventListener('click', () => purchaseShopItem(btn.dataset.item));
});
if (btnNuke) btnNuke.addEventListener('click', () => fireNuclearMissile(true));
if (btnYacht) btnYacht.addEventListener('click', toggleEnginePower);
if (btnPrivateJet) btnPrivateJet.addEventListener('click', summonPrivateJet);
if (btnMusic) btnMusic.addEventListener('click', toggleInGameMusic);
if (btnJetInterior) btnJetInterior.addEventListener('click', toggleJetInterior);
if (btnAutoTrain) btnAutoTrain.addEventListener('click', toggleAutoTrainMode);
btnJet.addEventListener('click', toggleFighterJetMode);
if (btnSwapJet) btnSwapJet.addEventListener('click', cycleJetModel);
btnSans.addEventListener('click', toggleSansWalkMode);
btnSwapCar.addEventListener('click', () => (physics.jetMode ? cycleJetModel() : cycleCarModel()));
btnWorld.addEventListener('click', () => {
  const nextWorld = worldOrder[(worldOrder.indexOf(activeWorld) + 1) % worldOrder.length];
  switchWorld(nextWorld, true);
});
btnTime.addEventListener('click', cycleTimeOfDay);
btnCam.addEventListener('click', cycleCamera);
btnRepair.addEventListener('click', doRepair);
btnMute.addEventListener('click', toggleMute);

function cycleTimeOfDay() {
  timeIdx = (timeIdx + 1) % timeModes.length;
  const mode = timeModes[timeIdx];
  syncDayAngleToMode(mode);
  allOutdoorMaps.forEach((m) => m.setTimeOfDay(mode));
  currentMap.setTimeOfDay(mode);
  btnTime.textContent = timeLabels[mode];
  autoSaveGame();
}

function cycleCamera() {
  camIdx = (camIdx + 1) % camModes.length;
  camShake = 0;
  camSnapNextFrame = true;
}

function doRepair() {
  if (activeWorld === 'dragstrip') {
    physics.resetOnTrack(true);
    dragChuteOpen = false;
    dragStripMap.resetRace();
    updateDamageHUD();
    audio.playBoostPad();
    showToast('🚦 드래그 서킷 출발선으로 복귀!! 카운트다운 재시작!');
    return;
  }
  if (activeWorld === 'f1circuit') {
    physics.resetOnTrack(true);
    f1CircuitMap.resetRace();
    updateDamageHUD();
    audio.playBoostPad();
    showToast('🏎️🔴 F1 그랑프리 출발선(P1 폴포지션)으로 복귀!! 스타트 라이트 대기!');
    return;
  }
  physics.repairInPlace();
  updateDamageHUD();
  showToast(`🔧 ${carModel.spec.nameKr} 100% 완전 수리 완료! (주유는 [2+3] 수동 노즐!)`);
}

function toggleMute() {
  audio.init();
  audio.setMuted(!audio.muted);
  btnMute.textContent = audio.muted ? '🔇' : '🔊';
}

function showToast(msg) {
  elToast.textContent = msg;
  elToast.classList.remove('hidden');
  toastTimer = 3.0;
}

function healthToColor(hp) {
  if (hp >= 75) return '#22c55e';
  if (hp >= 48) return '#eab308';
  if (hp >= 22) return '#f97316';
  return '#ef4444';
}

function updateDamageHUD() {
  const h = carModel.health;
  const overall = carModel.getOverallHealth();
  elOverallHp.textContent = `${overall}%`;
  elOverallHp.style.color = healthToColor(overall);

  ['front', 'engine', 'left', 'right', 'rear'].forEach((zone) => {
    const val = Math.round(h[zone]);
    const elTxt = document.getElementById(`hp-${zone}`);
    const elSvg = document.getElementById(`dmg-${zone}`);
    if (elTxt) {
      elTxt.textContent = `${val}%`;
      elTxt.style.color = healthToColor(val);
    }
    if (elSvg) {
      elSvg.setAttribute('fill', healthToColor(val));
    }
  });

  if (carModel.detachedNames.size > 0) {
    elPartsLost.textContent = `파손 부품: ${Array.from(carModel.detachedNames).join(', ')}`;
  } else {
    elPartsLost.textContent = '파손 부품: 없음';
  }

  if (overall < 60) elRepairHint.classList.remove('hidden');
  else elRepairHint.classList.add('hidden');
}

// ==================== 4-WORLD MINIMAP & RADAR RENDERER ====================
function computeMapBounds(samples) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const s of samples) {
    if (s.pos.x < minX) minX = s.pos.x;
    if (s.pos.x > maxX) maxX = s.pos.x;
    if (s.pos.z < minZ) minZ = s.pos.z;
    if (s.pos.z > maxZ) maxZ = s.pos.z;
  }
  const pad = 55;
  return { minX: minX - pad, maxX: maxX + pad, minZ: minZ - pad, maxZ: maxZ + pad };
}
const seoulBounds = computeMapBounds(seoulMap.samples);
const texasBounds = computeMapBounds(raceTrackMap.samples);

function projectToMap(bounds, x, z) {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  return [
    ((x - bounds.minX) / (bounds.maxX - bounds.minX)) * w,
    ((z - bounds.minZ) / (bounds.maxZ - bounds.minZ)) * h,
  ];
}

function drawMinimap() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  mmCtx.clearRect(0, 0, w, h);

  mmCtx.fillStyle = 'rgba(11, 17, 32, 0.94)';
  mmCtx.fillRect(0, 0, w, h);

  const activePos = isWalking ? sansChar.pos : physics.pos;
  const activeYaw = isWalking ? sansChar.yaw : physics.yaw;

  // -1.2. VIP PRIVATE JET INTERIOR MINIMAP
  if (inJetInterior) {
    mmCtx.fillStyle = '#1e3a8a';
    mmCtx.fillRect(38, 10, w - 76, h - 20);
    mmCtx.strokeStyle = '#facc15';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(38, 10, w - 76, h - 20);
    // Master bedroom in rear
    mmCtx.fillStyle = '#7f1d1d';
    mmCtx.fillRect(44, 16, w - 88, 38);
    // Cockpit in front
    mmCtx.fillStyle = '#38bdf8';
    mmCtx.fillRect(46, h - 32, w - 92, 16);
    const jx = ((sansChar.pos.x + 2.6) / 5.2) * (w - 88) + 44;
    const jz = ((sansChar.pos.z + 9.0) / 18.0) * (h - 32) + 16;
    mmCtx.fillStyle = '#facc15';
    mmCtx.beginPath();
    mmCtx.arc(jx, jz, 5, 0, Math.PI * 2);
    mmCtx.fill();
    return;
  }

  // -1.1. BLUE BUS MINI-GAME ARENA MINIMAP (shows all 4 stations, lagoon, active Cyan/Gold target & Blue Bus!)
  if (activeWorld === 'busminigame') {
    const halfB = 210;
    const mapX = (x) => ((x + halfB) / (halfB * 2)) * (w - 14) + 7;
    const mapZ = (z) => ((z + halfB) / (halfB * 2)) * (h - 14) + 7;
    mmCtx.fillStyle = '#15803d';
    mmCtx.fillRect(6, 6, w - 12, h - 12);
    mmCtx.strokeStyle = '#38bdf8';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(6, 6, w - 12, h - 12);
    // Blue Lagoon Water Crossing
    mmCtx.fillStyle = '#0284c7';
    mmCtx.fillRect(mapX(26), mapZ(35), mapX(78) - mapX(26), mapZ(145) - mapZ(35));
    // 4 Bus Stations + Glowing Active Target Ring
    const targetIdx = busMinigameMap.phase === 'pickup' ? busMinigameMap.pickupIdx : busMinigameMap.dropoffIdx;
    busMinigameMap.stations.forEach((st, i) => {
      const sx = mapX(st.pos.x);
      const sz = mapZ(st.pos.z);
      const isTarget = i === targetIdx;
      mmCtx.fillStyle = isTarget ? (busMinigameMap.phase === 'pickup' ? '#38bdf8' : '#facc15') : '#94a3b8';
      mmCtx.beginPath();
      mmCtx.arc(sx, sz, isTarget ? 6.5 : 4, 0, Math.PI * 2);
      mmCtx.fill();
    });
    // Exit Portals
    for (const p of busMinigameMap.portals) {
      mmCtx.strokeStyle = p.primaryColor;
      mmCtx.lineWidth = 2;
      mmCtx.beginPath();
      mmCtx.arc(mapX(p.pos.x), mapZ(p.pos.z), 4.5, 0, Math.PI * 2);
      mmCtx.stroke();
    }
    // Blue Bus Player Arrow
    mmCtx.save();
    mmCtx.translate(mapX(activePos.x), mapZ(activePos.z));
    mmCtx.rotate(-activeYaw + Math.PI);
    mmCtx.fillStyle = '#38bdf8';
    mmCtx.strokeStyle = '#ffffff';
    mmCtx.lineWidth = 1.4;
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6.5);
    mmCtx.lineTo(5, 5);
    mmCtx.lineTo(-5, 5);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.stroke();
    mmCtx.restore();
    return;
  }

  // -1.05. ENDLESS ZERO-GRAVITY MOON MINIMAP (Player-centered radar showing Craters, Rocket Pad & Moon Base!)
  if (activeWorld === 'moon') {
    const halfM = MOON_HALF_SIZE;
    const mapX = (x) => ((x - activePos.x + halfM) / (halfM * 2)) * (w - 14) + 7;
    const mapZ = (z) => ((z - activePos.z + halfM) / (halfM * 2)) * (h - 14) + 7;
    mmCtx.fillStyle = '#334155';
    mmCtx.fillRect(6, 6, w - 12, h - 12);
    mmCtx.strokeStyle = '#a855f7';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(6, 6, w - 12, h - 12);
    // Lunar Craters around player
    mmCtx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    mmCtx.lineWidth = 1.5;
    for (const c of moonMap.craters) {
      const cx = mapX(c.x);
      const cz = mapZ(c.z);
      if (cx > 4 && cx < w - 4 && cz > 4 && cz < h - 4) {
        mmCtx.beginPath();
        mmCtx.arc(cx, cz, (c.r / (halfM * 2)) * (w - 14), 0, Math.PI * 2);
        mmCtx.stroke();
      }
    }
    // Space Rocket Pad (Center) & Moon Base (West)
    const rx = mapX(0);
    const rz = mapZ(-35);
    if (rx > 8 && rx < w - 8 && rz > 8 && rz < h - 8) {
      mmCtx.fillStyle = '#ef4444';
      mmCtx.beginPath();
      mmCtx.arc(rx, rz, 4.5, 0, Math.PI * 2);
      mmCtx.fill();
    }
    const bx = mapX(-65);
    const bz = mapZ(115);
    if (bx > 8 && bx < w - 8 && bz > 8 && bz < h - 8) {
      mmCtx.fillStyle = '#38bdf8';
      mmCtx.fillRect(bx - 4, bz - 4, 8, 8);
    }
    // Exit Portals
    for (const p of moonMap.portals) {
      const px = mapX(p.pos.x);
      const pz = mapZ(p.pos.z);
      if (px > 8 && px < w - 8 && pz > 8 && pz < h - 8) {
        mmCtx.strokeStyle = p.primaryColor;
        mmCtx.lineWidth = 2;
        mmCtx.beginPath();
        mmCtx.arc(px, pz, 4.5, 0, Math.PI * 2);
        mmCtx.stroke();
      }
    }
    // Player Arrow (always centered on Endless Moon radar!)
    mmCtx.save();
    mmCtx.translate(w / 2, h / 2);
    mmCtx.rotate(-activeYaw + Math.PI);
    mmCtx.fillStyle = '#facc15';
    mmCtx.strokeStyle = '#0f172a';
    mmCtx.lineWidth = 1.2;
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6.5);
    mmCtx.lineTo(5, 5);
    mmCtx.lineTo(-5, 5);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.stroke();
    mmCtx.restore();
    return;
  }

  // -1. RV INTERIOR MINIMAP
  if (inRVInterior) {
    mmCtx.fillStyle = '#3f2e21';
    mmCtx.fillRect(36, 12, w - 72, h - 24);
    mmCtx.strokeStyle = '#facc15';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(36, 12, w - 72, h - 24);
    // Bed in rear
    mmCtx.fillStyle = '#2563eb';
    mmCtx.fillRect(46, 18, w - 92, 30);
    // Exit door on left front
    mmCtx.fillStyle = '#22c55e';
    mmCtx.fillRect(34, h - 56, 6, 22);
    const rx = ((sansChar.pos.x + 2.45) / 4.9) * (w - 84) + 42;
    const rz = ((sansChar.pos.z + 6.2) / 12.4) * (h - 36) + 18;
    mmCtx.fillStyle = '#38bdf8';
    mmCtx.beginPath();
    mmCtx.arc(rx, rz, 5, 0, Math.PI * 2);
    mmCtx.fill();
    return;
  }

  // -0.5. EGYPT DESERT, CONSTRUCTION SITE, MY HOUSE, GIANT VILLAGE, MOUNTAIN OFF-ROAD & MONSTER STADIUM MINIMAPS
  if (
    activeWorld === 'egypt' ||
    activeWorld === 'construction' ||
    activeWorld === 'junkyard' ||
    activeWorld === 'house' ||
    activeWorld === 'housevillage' ||
    activeWorld === 'village' ||
    activeWorld === 'mountain' ||
    activeWorld === 'snowmountain' ||
    activeWorld === 'monsterarena' ||
    activeWorld === 'monsterpark' ||
    activeWorld === 'military' ||
    activeWorld === 'mountainwar'
  ) {
    const isEgypt = activeWorld === 'egypt';
    const isJunkyard = activeWorld === 'junkyard';
    const isHouse = activeWorld === 'house';
    const isHouseVillage = activeWorld === 'housevillage';
    const isVillage = activeWorld === 'village';
    const isMountain = activeWorld === 'mountain';
    const isSnowMountain = activeWorld === 'snowmountain';
    const isMonsterArena = activeWorld === 'monsterarena';
    const isMonsterPark = activeWorld === 'monsterpark';
    const isMilitary = activeWorld === 'military';
    const isMountainWar = activeWorld === 'mountainwar';
    const half = isEgypt
      ? EGYPT_HALF_SIZE
      : isJunkyard
        ? JUNKYARD_HALF_SIZE
        : isHouse
        ? HOUSE_HALF_SIZE
        : isHouseVillage
          ? HOUSE_VILLAGE_HALF_SIZE
          : isVillage
          ? VILLAGE_HALF_SIZE
          : isMountain
            ? MOUNTAIN_HALF_SIZE
            : isSnowMountain
              ? SNOW_MOUNTAIN_HALF_SIZE
              : isMonsterArena
              ? MONSTER_ARENA_HALF
              : isMonsterPark
                ? MONSTER_PARK_HALF
                : isMilitary
                  ? MILITARY_HALF
                  : isMountainWar
                    ? MOUNTAIN_WAR_HALF
                    : CONSTRUCTION_HALF_SIZE;
    const mapObj = isEgypt
      ? egyptMap
      : isJunkyard
        ? junkyardMap
        : isHouse
        ? houseMap
        : isHouseVillage
          ? houseVillageMap
          : isVillage
          ? villageMap
          : isMountain
            ? mountainMap
            : isSnowMountain
              ? snowMountainMap
              : isMonsterArena
              ? monsterArenaMap
              : isMonsterPark
                ? monsterParkMap
                : isMilitary
                  ? militaryMap
                  : isMountainWar
                    ? mountainWarMap
                    : constructionMap;
    const pPosRef = isWalking ? sansChar.pos : physics.pos;
    const centerX = isVillage || isSnowMountain || isMountain ? pPosRef.x : 0;
    const centerZ = isVillage || isSnowMountain || isMountain ? pPosRef.z : 0;
    const mapX = (x) => ((x - centerX + half) / (half * 2)) * (w - 14) + 7;
    const mapZ = (z) => ((z - centerZ + half) / (half * 2)) * (h - 14) + 7;

    mmCtx.fillStyle = isEgypt
      ? '#92400e'
      : isJunkyard
        ? '#5c4938'
        : isHouse || isHouseVillage || isVillage
        ? '#15803d'
        : isMountain
          ? '#3f6212'
          : isSnowMountain
            ? '#cbd5e1'
            : isMonsterArena || isMonsterPark
            ? '#6b4423'
            : isMilitary
              ? '#3f4735'
              : isMountainWar
                ? '#364134'
                : '#475569';
    mmCtx.fillRect(6, 6, w - 12, h - 12);
    mmCtx.strokeStyle = isEgypt ? '#facc15' : isHouse || isHouseVillage || isVillage ? '#4ade80' : isMountain ? '#a3e635' : isMilitary ? '#38bdf8' : isMountainWar ? '#ef4444' : '#f97316';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(6, 6, w - 12, h - 12);

    if ((isMountain || isSnowMountain) && typeof currentMap.getActiveLakesNear === 'function') {
      const lakes = currentMap.getActiveLakesNear(pPosRef.x, pPosRef.z);
      mmCtx.fillStyle = '#0ea5e9';
      mmCtx.strokeStyle = '#bae6fd';
      mmCtx.lineWidth = 1;
      for (const lk of lakes) {
        const lx = mapX(lk.x);
        const lz = mapZ(lk.z);
        const lr = Math.max(3, (lk.r / (half * 2)) * (w - 14));
        mmCtx.beginPath();
        mmCtx.arc(lx, lz, lr, 0, Math.PI * 2);
        mmCtx.fill();
        mmCtx.stroke();
      }
    }

    if (isHouseVillage) {
      // Draw Blue River down center, Red Suspension Bridge, West House Marker & East Village Roads!
      mmCtx.fillStyle = '#0284c7';
      mmCtx.fillRect(mapX(-54), 7, mapX(54) - mapX(-54), h - 14);
      mmCtx.fillStyle = '#dc2626';
      mmCtx.fillRect(mapX(-58), mapZ(-12), mapX(58) - mapX(-58), mapZ(12) - mapZ(-12));
      mmCtx.fillStyle = '#fef08a';
      mmCtx.fillRect(mapX(-228), mapZ(-18), mapX(-196) - mapX(-228), mapZ(18) - mapZ(-18));
      mmCtx.strokeStyle = '#334155';
      mmCtx.lineWidth = 3;
      mmCtx.beginPath();
      mmCtx.moveTo(mapX(-180), mapZ(0));
      mmCtx.lineTo(mapX(295), mapZ(0));
      mmCtx.moveTo(mapX(120), mapZ(-155));
      mmCtx.lineTo(mapX(120), mapZ(155));
      mmCtx.moveTo(mapX(225), mapZ(-155));
      mmCtx.lineTo(mapX(225), mapZ(155));
      mmCtx.stroke();
    }

    if (isMonsterPark) {
      // Draw outer festival asphalt ring + rival monster trucks (bright yellow dots) on Minimap!
      mmCtx.strokeStyle = '#1e293b';
      mmCtx.lineWidth = 5;
      mmCtx.beginPath();
      mmCtx.arc(w / 2, h / 2, (170 / (half * 2)) * (w - 14), 0, Math.PI * 2);
      mmCtx.stroke();
      mmCtx.fillStyle = '#facc15';
      for (const mt of monsterParkMap.rivalMonsterTrucks) {
        const mx = mapX(mt.group.position.x);
        const mz = mapZ(mt.group.position.z);
        mmCtx.fillRect(mx - 2.5, mz - 2.5, 5, 5);
      }
    }

    if (isMilitary) {
      // Draw South Naval Sea Harbor, North Airbase Runway & West Tank Depot on Military Minimap!
      const seaY = mapZ(142);
      mmCtx.fillStyle = '#0369a1';
      mmCtx.fillRect(7, seaY, w - 14, h - 7 - seaY);
      const rwyY = mapZ(-155);
      mmCtx.fillStyle = '#1e293b';
      mmCtx.fillRect(16, rwyY - 5, w - 32, 10);
      mmCtx.fillStyle = '#84cc16';
      mmCtx.fillRect(mapX(-200), mapZ(-30), 34, 28);
    }

    if (isMountainWar) {
      // Draw snow-dusted alpine peaks, central supply ring & live enemy/allied armor dots!
      for (const pk of mountainWarMap.peaks) {
        const px = mapX(pk.x);
        const pz = mapZ(pk.z);
        mmCtx.fillStyle = 'rgba(226, 232, 240, 0.72)';
        mmCtx.beginPath();
        mmCtx.moveTo(px, pz - 7);
        mmCtx.lineTo(px - 6, pz + 5);
        mmCtx.lineTo(px + 6, pz + 5);
        mmCtx.closePath();
        mmCtx.fill();
      }
      const sx = mapX(mountainWarMap.supplyZone.pos.x);
      const sz = mapZ(mountainWarMap.supplyZone.pos.z);
      mmCtx.strokeStyle = '#38bdf8';
      mmCtx.lineWidth = 2;
      mmCtx.beginPath();
      mmCtx.arc(sx, sz, 5, 0, Math.PI * 2);
      mmCtx.stroke();
      for (let ui = 0; ui < mountainWarMap.patrolUnits.length; ui++) {
        const u = mountainWarMap.patrolUnits[ui];
        if (u.trafficRef && u.trafficRef.crushed) continue;
        mmCtx.fillStyle = ui < 12 ? '#ef4444' : '#38bdf8';
        mmCtx.fillRect(mapX(u.group.position.x) - 2, mapZ(u.group.position.z) - 2, 4, 4);
      }
    }

    if (isVillage) {
      mmCtx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      mmCtx.lineWidth = 2;
      const baseRx = Math.round(centerX / 120) * 120;
      const baseRz = Math.round(centerZ / 120) * 120;
      for (let k = -3; k <= 3; k++) {
        const rx = mapX(baseRx + k * 120);
        const rz = mapZ(baseRz + k * 120);
        if (rx >= 6 && rx <= w - 6) {
          mmCtx.beginPath();
          mmCtx.moveTo(rx, 8);
          mmCtx.lineTo(rx, h - 8);
          mmCtx.stroke();
        }
        if (rz >= 6 && rz <= h - 6) {
          mmCtx.beginPath();
          mmCtx.moveTo(8, rz);
          mmCtx.lineTo(w - 8, rz);
          mmCtx.stroke();
        }
      }
      // Draw NEVER-ENDING Very Long Sparkling Village River on Minimap!
      if (typeof villageMap.getRiverCenterZ === 'function') {
        const refPos = isWalking ? sansChar.pos : physics.pos;
        const rHalf = typeof villageMap.getRiverHalfWidth === 'function' ? villageMap.getRiverHalfWidth() : 86;
        mmCtx.strokeStyle = 'rgba(14, 165, 233, 0.52)';
        mmCtx.lineWidth = Math.max(8, (rHalf * 2 / (VILLAGE_HALF_SIZE * 2)) * h);
        mmCtx.beginPath();
        for (let k = -16; k <= 16; k++) {
          const rx = refPos.x + k * 40;
          const px = mapX(rx);
          const pz = mapZ(villageMap.getRiverCenterZ(rx));
          if (k === -16) mmCtx.moveTo(px, pz);
          else mmCtx.lineTo(px, pz);
        }
        mmCtx.stroke();
      }
      // Draw REAL Curving Endless L0 Maglev Railway Line, Stations & Live 2-Car Maglev Train on Minimap!
      if (villageMap.autoTrain) {
        const tr = villageMap.autoTrain;
        if (tr.curvePoints && tr.curvePoints.length > 1) {
          mmCtx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
          mmCtx.lineWidth = 2.5;
          mmCtx.beginPath();
          tr.curvePoints.forEach((pt, idx) => {
            const px = mapX(pt.x);
            const pz = mapZ(pt.z);
            if (idx === 0) mmCtx.moveTo(px, pz);
            else mmCtx.lineTo(px, pz);
          });
          mmCtx.stroke();
        }
        for (const st of tr.stations) {
          const sx = mapX(st.pos.x);
          const sz = mapZ(st.pos.z);
          if (sx >= 6 && sx <= w - 6 && sz >= 6 && sz <= h - 6) {
            mmCtx.fillStyle = st.col;
            mmCtx.fillRect(sx - 3.5, sz - 3.5, 7, 7);
          }
        }
        mmCtx.fillStyle = '#facc15';
        for (const carMesh of tr.cars) {
          if (!carMesh.visible) continue;
          const cxm = mapX(carMesh.position.x);
          const czm = mapZ(carMesh.position.z);
          if (cxm >= 4 && cxm <= w - 4 && czm >= 4 && czm <= h - 4) {
            mmCtx.beginPath();
            mmCtx.arc(cxm, czm, 3, 0, Math.PI * 2);
            mmCtx.fill();
          }
        }
      }
      const ox = mapX(0);
      const oz = mapZ(0);
      if (ox >= 8 && ox <= w - 8 && oz >= 8 && oz <= h - 8) {
        mmCtx.fillStyle = '#38bdf8';
        mmCtx.beginPath();
        mmCtx.arc(ox, oz, 6, 0, Math.PI * 2);
        mmCtx.fill();
      }
      // Show Colossal Dual-Runway Village Airport (✈️ Purple), Gas Stations (⛽ Red), Car Washes (🧼 Cyan), Drive-Thrus (🍔 Orange) & Stores (🏪 Green)!
      const apZ1 = mapZ(-292);
      const apZ2 = mapZ(-528);
      if (apZ1 >= 8 && apZ1 <= h - 8) {
        mmCtx.fillStyle = '#a855f7';
        mmCtx.fillRect(8, apZ1 - 4, w - 16, 8);
      }
      if (apZ2 >= 8 && apZ2 <= h - 8) {
        mmCtx.fillStyle = '#a855f7';
        mmCtx.fillRect(8, apZ2 - 4, w - 16, 8);
      }
      if (villageMap.gasStations) {
        mmCtx.fillStyle = '#ef4444';
        for (const gs of villageMap.gasStations.values()) {
          const gx = mapX(gs.pos.x);
          const gz = mapZ(gs.pos.z);
          if (gx >= 8 && gx <= w - 8 && gz >= 8 && gz <= h - 8) {
            mmCtx.fillRect(gx - 3.5, gz - 3.5, 7, 7);
          }
        }
      }
      if (villageMap.carWashes) {
        mmCtx.fillStyle = '#22d3ee';
        for (const cw of villageMap.carWashes.values()) {
          const cx = mapX(cw.pos.x);
          const cz = mapZ(cw.pos.z);
          if (cx >= 8 && cx <= w - 8 && cz >= 8 && cz <= h - 8) {
            mmCtx.beginPath();
            mmCtx.arc(cx, cz, 4, 0, Math.PI * 2);
            mmCtx.fill();
          }
        }
      }
      if (villageMap.driveThrus) {
        mmCtx.fillStyle = '#f97316';
        for (const dtObj of villageMap.driveThrus.values()) {
          const dx = mapX(dtObj.pos.x);
          const dz = mapZ(dtObj.pos.z);
          if (dx >= 8 && dx <= w - 8 && dz >= 8 && dz <= h - 8) {
            mmCtx.fillRect(dx - 3.5, dz - 3.5, 7, 7);
          }
        }
      }
      if (villageMap.chunkStoreZones) {
        mmCtx.fillStyle = '#4ade80';
        for (const st of villageMap.chunkStoreZones.values()) {
          const sx = mapX(st.pos.x);
          const sz = mapZ(st.pos.z);
          if (sx >= 8 && sx <= w - 8 && sz >= 8 && sz <= h - 8) {
            mmCtx.fillRect(sx - 2.5, sz - 2.5, 5, 5);
          }
        }
      }
    }

    if (isMonsterArena) {
      // Draw Left Monster Race Track Oval + Right Backflip/Jump Ramps on Minimap!
      mmCtx.strokeStyle = '#facc15';
      mmCtx.lineWidth = 3;
      mmCtx.beginPath();
      mmCtx.ellipse(mapX(-78), mapZ(0), (54 / (half * 2)) * (w - 14), (112 / (half * 2)) * (h - 14), 0, 0, Math.PI * 2);
      mmCtx.stroke();
      for (const r of monsterArenaMap.jumpRamps) {
        mmCtx.fillStyle = r.isBackflip ? '#c084fc' : '#38bdf8';
        mmCtx.fillRect(mapX(r.x) - 3.5, mapZ((r.zStart + r.zEnd) * 0.5) - 4, 7, 8);
      }
    }

    if (isMountain && mountainMap.mountainPeaks) {
      for (const pk of mountainMap.mountainPeaks) {
        const px = mapX(pk.x);
        const pz = mapZ(pk.z);
        mmCtx.fillStyle = pk.conquered ? '#facc15' : '#f8fafc';
        mmCtx.beginPath();
        mmCtx.moveTo(px, pz - 7);
        mmCtx.lineTo(px + 6.5, pz + 5);
        mmCtx.lineTo(px - 6.5, pz + 5);
        mmCtx.closePath();
        mmCtx.fill();
      }
    }

    if (isHouse) {
      // Main Luxury House footprint & Backyard Pool!
      mmCtx.fillStyle = '#f8fafc';
      mmCtx.fillRect(mapX(-22), mapZ(-23), mapX(22) - mapX(-22), mapZ(11) - mapZ(-23));
      mmCtx.fillStyle = '#0ea5e9';
      mmCtx.fillRect(mapX(-22), mapZ(-64), mapX(22) - mapX(-22), mapZ(-36) - mapZ(-64));
    }

    if (isEgypt) {
      // 3 Great Pyramids
      mmCtx.fillStyle = '#facc15';
      for (const py of egyptMap.pyramids) {
        const px = mapX(py.x);
        const pz = mapZ(py.z);
        mmCtx.beginPath();
        mmCtx.moveTo(px, pz - 8);
        mmCtx.lineTo(px + 8, pz + 6);
        mmCtx.lineTo(px - 8, pz + 6);
        mmCtx.closePath();
        mmCtx.fill();
      }
      // Turquoise Oasis
      mmCtx.fillStyle = '#38bdf8';
      mmCtx.beginPath();
      mmCtx.arc(mapX(85), mapZ(45), 7, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Convenience Store dot
    if (mapObj.storeZones) {
      mmCtx.fillStyle = '#22c55e';
      for (const st of mapObj.storeZones) {
        mmCtx.fillRect(mapX(st.pos.x) - 4, mapZ(st.pos.z) - 4, 8, 8);
      }
    }

    for (const p of mapObj.portals) {
      mmCtx.strokeStyle = p.primaryColor;
      mmCtx.lineWidth = 2.4;
      mmCtx.beginPath();
      mmCtx.arc(mapX(p.pos.x), mapZ(p.pos.z), 5.2, 0, Math.PI * 2);
      mmCtx.stroke();
    }

    mmCtx.save();
    mmCtx.translate(mapX(activePos.x), mapZ(activePos.z));
    mmCtx.rotate(-activeYaw + Math.PI);
    mmCtx.fillStyle = isWalking ? '#38bdf8' : '#ef4444';
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6);
    mmCtx.lineTo(4.5, 4.5);
    mmCtx.lineTo(-4.5, 4.5);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.restore();
    return;
  }

  // 0. OPEN OCEAN MAP MINIMAP (🌊 푸른 바다 + 열대섬 + 크루즈 보트 + 해상 포털)
  if (activeWorld === 'ocean') {
    const mapX = (x) => ((x + OCEAN_HALF_SIZE) / (OCEAN_HALF_SIZE * 2)) * (w - 14) + 7;
    const mapZ = (z) => ((z + OCEAN_HALF_SIZE) / (OCEAN_HALF_SIZE * 2)) * (h - 14) + 7;

    mmCtx.fillStyle = '#0369a1';
    mmCtx.fillRect(6, 6, w - 12, h - 12);
    mmCtx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(6, 6, w - 12, h - 12);

    // Tropical Islands
    if (oceanMap.islands) {
      for (const isl of oceanMap.islands) {
        const ir = Math.max(4, (isl.r / (OCEAN_HALF_SIZE * 2)) * (w - 14));
        mmCtx.fillStyle = '#eab308';
        mmCtx.beginPath();
        mmCtx.arc(mapX(isl.x), mapZ(isl.z), ir, 0, Math.PI * 2);
        mmCtx.fill();
        mmCtx.fillStyle = '#22c55e';
        mmCtx.beginPath();
        mmCtx.arc(mapX(isl.x), mapZ(isl.z), ir * 0.68, 0, Math.PI * 2);
        mmCtx.fill();
      }
    }

    // Marina Pier & Lighthouse
    mmCtx.fillStyle = '#f8fafc';
    mmCtx.fillRect(mapX(0) - 4, mapZ(70) - 2, 8, 5);

    // AI Cruising Sea Boats
    mmCtx.fillStyle = '#e2e8f0';
    for (const tc of oceanMap.trafficCars) {
      mmCtx.beginPath();
      mmCtx.arc(mapX(tc.pos.x), mapZ(tc.pos.z), 2.3, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // 3 Glowing Sea Portals
    for (const p of oceanMap.portals) {
      mmCtx.strokeStyle = p.primaryColor;
      mmCtx.lineWidth = 2.4;
      mmCtx.beginPath();
      mmCtx.arc(mapX(p.pos.x), mapZ(p.pos.z), 5.2, 0, Math.PI * 2);
      mmCtx.stroke();
    }

    // Player Yacht / Vehicle / Sans Arrow
    mmCtx.save();
    mmCtx.translate(mapX(activePos.x), mapZ(activePos.z));
    mmCtx.rotate(-activeYaw + Math.PI);
    mmCtx.fillStyle = carModel.carType === 'yacht' ? '#ffffff' : isWalking ? '#38bdf8' : '#facc15';
    mmCtx.strokeStyle = '#0f172a';
    mmCtx.lineWidth = 1.2;
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6.5);
    mmCtx.lineTo(4.8, 4.8);
    mmCtx.lineTo(-4.8, 4.8);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.stroke();
    mmCtx.restore();
    return;
  }

  // 1. DRIFT PARK & PARKING LOT ARENA MAP
  if (activeWorld === 'driftpark') {
    const mapX = (x) => ((x + PARK_HALF_SIZE) / (PARK_HALF_SIZE * 2)) * (w - 16) + 8;
    const mapZ = (z) => ((z + PARK_HALF_SIZE) / (PARK_HALF_SIZE * 2)) * (h - 16) + 8;

    mmCtx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(8, 8, w - 16, h - 16);

    // Donut Drift Circle
    mmCtx.strokeStyle = '#ef4444';
    mmCtx.lineWidth = 2;
    mmCtx.beginPath();
    mmCtx.arc(mapX(-36), mapZ(-10), 17, 0, Math.PI * 2);
    mmCtx.stroke();

    // East Parking Lot Zone
    mmCtx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    mmCtx.fillRect(mapX(36), mapZ(-72), mapX(106) - mapX(36), mapZ(56) - mapZ(-72));

    // Parked Cars dots
    mmCtx.fillStyle = '#94a3b8';
    for (const tc of driftParkMap.trafficCars) {
      mmCtx.fillRect(mapX(tc.pos.x) - 1.5, mapZ(tc.pos.z) - 2, 3, 4);
    }

    // 3 Glowing Exit Portals
    for (const p of driftParkMap.portals) {
      mmCtx.strokeStyle = p.primaryColor;
      mmCtx.lineWidth = 2.4;
      mmCtx.beginPath();
      mmCtx.arc(mapX(p.pos.x), mapZ(p.pos.z), 5.2, 0, Math.PI * 2);
      mmCtx.stroke();
    }

    // Player Car marker (always visible when walking!)
    if (isWalking) {
      mmCtx.fillStyle = '#facc15';
      mmCtx.fillRect(mapX(physics.pos.x) - 3, mapZ(physics.pos.z) - 3, 6, 6);
    }

    // Active Player / Sans Arrow
    mmCtx.save();
    mmCtx.translate(mapX(activePos.x), mapZ(activePos.z));
    mmCtx.rotate(-activeYaw + Math.PI);
    mmCtx.fillStyle = isWalking ? '#38bdf8' : '#ef4444';
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6);
    mmCtx.lineTo(4.5, 4.5);
    mmCtx.lineTo(-4.5, 4.5);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.restore();
    return;
  }

  // 2. SEOUL & TEXAS CIRCUIT MINIMAPS
  if (activeWorld === 'seoul' || activeWorld === 'racetrack') {
    const isSeoul = activeWorld === 'seoul';
    const mapObj = isSeoul ? seoulMap : raceTrackMap;
    const bounds = isSeoul ? seoulBounds : texasBounds;

    if (isSeoul) {
      const [, rTop] = projectToMap(bounds, 0, -110);
      const [, rBot] = projectToMap(bounds, 0, 110);
      mmCtx.fillStyle = 'rgba(14, 165, 233, 0.3)';
      mmCtx.fillRect(0, rTop, w, rBot - rTop);
    }

    mmCtx.beginPath();
    mapObj.samples.forEach((s, i) => {
      const [mx, my] = projectToMap(bounds, s.pos.x, s.pos.z);
      if (i === 0) mmCtx.moveTo(mx, my);
      else mmCtx.lineTo(mx, my);
    });
    mmCtx.closePath();
    mmCtx.strokeStyle = 'rgba(226, 232, 240, 0.88)';
    mmCtx.lineWidth = 4.5;
    mmCtx.stroke();

    if (isSeoul) {
      mmCtx.fillStyle = '#94a3b8';
      for (const tc of seoulMap.trafficCars) {
        const [tx, ty] = projectToMap(bounds, tc.pos.x, tc.pos.z);
        mmCtx.beginPath();
        mmCtx.arc(tx, ty, 2.5, 0, Math.PI * 2);
        mmCtx.fill();
      }
    }

    if (mapObj.portals) {
      for (const p of mapObj.portals) {
        const pSample = mapObj.samples[Math.floor(p.tCenter * mapObj.sampleCount)];
        const [ex, ey] = projectToMap(bounds, pSample.pos.x, pSample.pos.z);
        mmCtx.strokeStyle = p.primaryColor;
        mmCtx.lineWidth = 2.4;
        mmCtx.beginPath();
        mmCtx.arc(ex, ey, 5.5, 0, Math.PI * 2);
        mmCtx.stroke();
        mmCtx.fillStyle = '#ffffff';
        mmCtx.beginPath();
        mmCtx.arc(ex, ey, 2.2, 0, Math.PI * 2);
        mmCtx.fill();
      }
    }

    const [px, py] = projectToMap(bounds, activePos.x, activePos.z);
    mmCtx.save();
    mmCtx.translate(px, py);
    mmCtx.rotate(-activeYaw + Math.PI);
    mmCtx.fillStyle = isWalking ? '#38bdf8' : physics.boosting ? '#38bdf8' : '#0077ff';
    mmCtx.strokeStyle = '#ffffff';
    mmCtx.lineWidth = 1.2;
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6.5);
    mmCtx.lineTo(4.8, 5);
    mmCtx.lineTo(0, 2.5);
    mmCtx.lineTo(-4.8, 5);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.stroke();
    mmCtx.restore();
    return;
  }

  // 2.5. DEDICATED OVAL DRAG RACING CIRCUIT RADAR (draws full Oval Track, Start/Finish, Player & Rival!)
  if (activeWorld === 'dragstrip') {
    mmCtx.fillStyle = '#14532d';
    mmCtx.fillRect(4, 4, w - 8, h - 8);
    const mapOX = (x) => ((x + 265) / 530) * (w - 20) + 10;
    const mapOZ = (z) => h - 10 - ((z + 560) / 1120) * (h - 20);
    mmCtx.strokeStyle = '#334155';
    mmCtx.lineWidth = 14;
    mmCtx.beginPath();
    dragStripMap.samples.forEach((s, i) => {
      const px = mapOX(s.pos.x);
      const pz = mapOZ(s.pos.z);
      if (i === 0) mmCtx.moveTo(px, pz);
      else mmCtx.lineTo(px, pz);
    });
    mmCtx.closePath();
    mmCtx.stroke();
    mmCtx.strokeStyle = '#facc15';
    mmCtx.lineWidth = 1.5;
    mmCtx.stroke();
    // Checkered start/finish marker
    const stS = dragStripMap.samples[0];
    mmCtx.fillStyle = '#ffffff';
    mmCtx.fillRect(mapOX(stS.pos.x) - 8, mapOZ(stS.pos.z) - 2, 16, 4);
    // All 8 AI Rival Drag Racers racing around the wide oval!
    if (dragStripMap.rivals) {
      for (const rv of dragStripMap.rivals) {
        mmCtx.fillStyle = rv.color || '#facc15';
        mmCtx.beginPath();
        mmCtx.arc(mapOX(rv.mesh.position.x), mapOZ(rv.mesh.position.z), 3.6, 0, Math.PI * 2);
        mmCtx.fill();
      }
    }
    // Player dot (Hot Pink)
    mmCtx.fillStyle = '#ec4899';
    mmCtx.beginPath();
    mmCtx.arc(mapOX(activePos.x), mapOZ(activePos.z), 5, 0, Math.PI * 2);
    mmCtx.fill();
    return;
  }

  // 2.6. DEDICATED FORMULA 1 GRAND PRIX CIRCUIT & PIT LANE RADAR!
  if (activeWorld === 'f1circuit') {
    mmCtx.fillStyle = '#14532d';
    mmCtx.fillRect(4, 4, w - 8, h - 8);
    const mapFX = (x) => ((x + 430) / 860) * (w - 20) + 10;
    const mapFZ = (z) => ((z + 340) / 620) * (h - 20) + 10;
    // Main Grand Prix Circuit asphalt silhouette
    mmCtx.strokeStyle = '#334155';
    mmCtx.lineWidth = 10;
    mmCtx.beginPath();
    f1CircuitMap.samples.forEach((s, i) => {
      const px = mapFX(s.pos.x);
      const pz = mapFZ(s.pos.z);
      if (i === 0) mmCtx.moveTo(px, pz);
      else mmCtx.lineTo(px, pz);
    });
    mmCtx.closePath();
    mmCtx.stroke();
    mmCtx.strokeStyle = '#ef4444';
    mmCtx.lineWidth = 1.6;
    mmCtx.stroke();
    // Dedicated Parallel F1 Pit Lane (highlighted in glowing green!)
    mmCtx.strokeStyle = '#22c55e';
    mmCtx.lineWidth = 4;
    mmCtx.beginPath();
    mmCtx.moveTo(mapFX(-175), mapFZ(182));
    mmCtx.lineTo(mapFX(-155), mapFZ(212));
    mmCtx.lineTo(mapFX(155), mapFZ(212));
    mmCtx.lineTo(mapFX(175), mapFZ(182));
    mmCtx.stroke();
    // Checkered Start/Finish line marker
    mmCtx.fillStyle = '#ffffff';
    mmCtx.fillRect(mapFX(0) - 2, mapFZ(180) - 6, 4, 12);
    // 10 Live AI F1 Rival Race Cars
    if (f1CircuitMap.rivals) {
      for (const rv of f1CircuitMap.rivals) {
        mmCtx.fillStyle = rv.color || '#facc15';
        mmCtx.beginPath();
        mmCtx.arc(mapFX(rv.mesh.position.x), mapFZ(rv.mesh.position.z), 3.2, 0, Math.PI * 2);
        mmCtx.fill();
      }
    }
    // Player F1 dot (bright yellow/white)
    mmCtx.fillStyle = '#facc15';
    mmCtx.strokeStyle = '#0f172a';
    mmCtx.lineWidth = 1.5;
    mmCtx.beginPath();
    mmCtx.arc(mapFX(activePos.x), mapFZ(activePos.z), 5, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.stroke();
    return;
  }

  // 3. LIVE HIGHWAY RADAR (Fixed Exits — fits cleanly inside radar with exit arrows, thieves & road closures!)
  const hwMap = activeWorld === 'widehighway' ? wideHighwayMap : highwayMap;
  const halfW = hwMap.halfRoad || HALF_HIGHWAY;
  const roadLeft = 6;
  const bayW = 50;
  const roadW = Math.max(66, w - roadLeft - bayW - 6);
  mmCtx.fillStyle = '#1e293b';
  mmCtx.fillRect(roadLeft, 0, roadW, h);

  // Subtle dashed lane lines
  mmCtx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
  mmCtx.lineWidth = 1;
  mmCtx.setLineDash([4, 5]);
  for (let ln = 1; ln <= 3; ln++) {
    const lx = roadLeft + (roadW * ln) / 4;
    mmCtx.beginPath();
    mmCtx.moveTo(lx, 0);
    mmCtx.lineTo(lx, h);
    mmCtx.stroke();
  }
  mmCtx.setLineDash([]);

  const dividerOffset = activeWorld === 'widehighway' ? 0 : -4.25;
  const dividerX = roadLeft + ((dividerOffset + halfW) / (halfW * 2)) * roadW;
  mmCtx.strokeStyle = '#facc15';
  mmCtx.lineWidth = 2;
  mmCtx.beginPath();
  mmCtx.moveTo(dividerX, 0);
  mmCtx.lineTo(dividerX, h);
  mmCtx.stroke();

  const playerY = h - 28;
  const zScale = (playerY - 8) / 320;
  const bayLeft = roadLeft + roadW + 3;

  for (const ez of hwMap.exitZones) {
    const zMid = (ez.zStart + ez.zEnd) * 0.5;
    const dzStart = ez.zStart - activePos.z;
    const dzEnd = ez.zEnd - activePos.z;
    if (dzEnd < -30 || dzStart > 330) continue;

    const yTop = Math.max(2, playerY - dzEnd * zScale);
    const yBot = Math.min(h - 2, playerY - dzStart * zScale);
    const bayH = Math.max(14, yBot - yTop);

    const bayColor =
      ez.type === 'widehighway'
        ? '#06b6d4'
        : ez.type === 'highway'
          ? '#22c55e'
          : ez.type === 'house'
            ? '#facc15'
            : ez.type === 'racetrack'
              ? '#facc15'
              : ez.type === 'seoul'
                ? '#38bdf8'
                : ez.type === 'driftpark'
                  ? '#ec4899'
                  : ez.type === 'reststop'
                    ? '#22c55e'
                    : '#f97316';
    // Crisp exit ramp connector + glowing exit bay card completely inside canvas bounds!
    mmCtx.fillStyle = bayColor;
    mmCtx.globalAlpha = 0.9;
    mmCtx.fillRect(bayLeft, yTop, bayW, bayH);
    mmCtx.fillRect(roadLeft + roadW - 3, yTop + 2, 6, Math.max(6, bayH - 4));
    mmCtx.globalAlpha = 1.0;

    const yMid = Math.max(10, Math.min(h - 10, (yTop + yBot) * 0.5));
    mmCtx.fillStyle = '#0f172a';
    mmCtx.font = '900 9px sans-serif';
    mmCtx.textAlign = 'center';
    mmCtx.textBaseline = 'middle';
    const lbl =
      ez.type === 'widehighway'
        ? '↗무인광폭'
        : ez.type === 'highway'
          ? '↗일반고속'
          : ez.type === 'house'
            ? '↗우리집'
            : ez.type === 'racetrack'
              ? '↗GP포털'
              : ez.type === 'seoul'
                ? '↗서울포털'
                : ez.type === 'driftpark'
                  ? '↗공원포털'
                  : ez.type === 'reststop'
                    ? '↗휴게소'
                    : '↗점프대';
    mmCtx.fillText(lbl, bayLeft + bayW * 0.5, yMid);
  }

  // Show active Police Road Closures on Highway Radar!
  for (const em of crushedCarEmergencies) {
    if (!em.roadClosed) continue;
    const dz = em.pos.z - activePos.z;
    if (dz < -35 || dz > 330) continue;
    const ry = playerY - dz * zScale;
    mmCtx.fillStyle = 'rgba(239, 68, 68, 0.78)';
    mmCtx.fillRect(roadLeft, ry - 4, roadW, 8);
  }

  // Show Highway Thief Cars on Radar!
  if (thiefSystem && thiefSystem.active) {
    for (let ti = 0; ti < thiefSystem.activeCount; ti++) {
      const th = thiefSystem.thieves[ti];
      if (!th || !th.unitGroup.visible) continue;
      const dz = th.carPos.z - activePos.z;
      if (dz < -35 || dz > 330) continue;
      const rx = roadLeft + ((th.carPos.x + halfW) / (halfW * 2)) * roadW;
      const ry = playerY - dz * zScale;
      mmCtx.fillStyle = '#ef4444';
      mmCtx.beginPath();
      mmCtx.arc(rx, ry, 3.6, 0, Math.PI * 2);
      mmCtx.fill();
    }
  }

  for (const tc of hwMap.trafficCars) {
    const dz = tc.pos.z - activePos.z;
    if (dz < -35 || dz > 305) continue;
    const rx = roadLeft + ((tc.pos.x + halfW) / (halfW * 2)) * roadW;
    const ry = playerY - dz * zScale;
    mmCtx.fillStyle = tc.dir < 0 ? '#ef4444' : tc.type === 'truck' ? '#f97316' : '#cbd5e1';
    const boxH = tc.type === 'truck' ? 10 : 6;
    const boxW = tc.type === 'truck' ? 5.5 : 4.5;
    mmCtx.fillRect(rx - boxW / 2, ry - boxH / 2, boxW, boxH);
  }

  const pxRaw = roadLeft + ((activePos.x + halfW) / (halfW * 2)) * roadW;
  const px = Math.min(w - 10, Math.max(10, pxRaw));
  mmCtx.save();
  mmCtx.translate(px, playerY);
  mmCtx.rotate(-activeYaw);
  mmCtx.fillStyle = isWalking ? '#38bdf8' : physics.boosting ? '#38bdf8' : '#0077ff';
  mmCtx.strokeStyle = '#ffffff';
  mmCtx.lineWidth = 1.2;
  mmCtx.beginPath();
  mmCtx.moveTo(0, -7);
  mmCtx.lineTo(5, 5);
  mmCtx.lineTo(0, 2.5);
  mmCtx.lineTo(-5, 5);
  mmCtx.closePath();
  mmCtx.fill();
  mmCtx.stroke();
  mmCtx.restore();
}

// ==================== RADIAL SPEED LINES OVERLAY ====================
function drawSpeedLines(intensity) {
  speedCtx.clearRect(0, 0, speedCanvas.width, speedCanvas.height);
  if (intensity <= 0.05) return;

  const cx = speedCanvas.width * 0.5;
  const cy = speedCanvas.height * 0.5;
  const maxR = Math.hypot(cx, cy);
  const count = Math.floor(26 + intensity * 44);

  speedCtx.save();
  speedCtx.strokeStyle = physics.boosting || physics.flying
    ? `rgba(56, 189, 248, ${0.28 * intensity})`
    : `rgba(255, 255, 255, ${0.18 * intensity})`;
  speedCtx.lineWidth = physics.boosting ? 2.4 : 1.5;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const inner = maxR * (0.42 + Math.random() * 0.28);
    const outer = maxR * (0.95 + Math.random() * 0.12);
    speedCtx.beginPath();
    speedCtx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    speedCtx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    speedCtx.stroke();
  }
  speedCtx.restore();
}

// ==================== CAMERA UPDATE (DRIVE + FLIGHT + SANS WALK!) ====================
function updateCamera(dt, elapsed) {
  if (!gameStarted) {
    const angle = elapsed * 0.34;
    const r = 8.4;
    camera.position.set(
      physics.pos.x + Math.cos(angle) * r,
      physics.pos.y + 2.8 + Math.sin(elapsed * 0.6) * 0.32,
      physics.pos.z + Math.sin(angle) * r
    );
    camera.lookAt(physics.pos.x, physics.pos.y + 0.9, physics.pos.z);
    camera.fov = 56;
    camera.updateProjectionMatrix();
    return;
  }

  // 🤖 EOD Bomb Disposal Robot Tactical Live Camera ([S] when deployed from Pickup Truck!)
  if (robotControlMode && bombRobot.deployed) {
    const rFwd = new THREE.Vector3(Math.sin(bombRobot.yaw), 0, Math.cos(bombRobot.yaw));
    const rRight = new THREE.Vector3(Math.cos(bombRobot.yaw), 0, -Math.sin(bombRobot.yaw));
    const targetPos = bombRobot.pos.clone().addScaledVector(rFwd, -3.4).addScaledVector(rRight, 0.75);
    targetPos.y = bombRobot.pos.y + 2.35;
    const targetLook = bombRobot.pos.clone().addScaledVector(rFwd, 3.2);
    targetLook.y = bombRobot.pos.y + 1.05;

    camPos.lerp(targetPos, Math.min(1, dt * 12));
    camLook.lerp(targetLook, Math.min(1, dt * 14));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 62, Math.min(1, dt * 8));
    camera.updateProjectionMatrix();
    return;
  }

  // 🚆🤖 100% Autonomous Self-Driving Bullet Train Camera (Scenic Chase View OR Front Cab View via [C]!)
  if (autoTrainMode && activeWorld === 'village' && villageMap.autoTrain) {
    const tr = villageMap.autoTrain;
    const tFwd = new THREE.Vector3(Math.sin(tr.leadYaw), 0, Math.cos(tr.leadYaw));
    let targetPos, targetLook;
    if (autoTrainCabView) {
      targetPos = tr.leadPos.clone().addScaledVector(tFwd, 5.2);
      targetPos.y = tr.leadPos.y + 1.4;
      targetLook = tr.leadPos.clone().addScaledVector(tFwd, 42);
      targetLook.y = tr.leadPos.y + 0.6;
    } else {
      const tRight = new THREE.Vector3(Math.cos(tr.leadYaw), 0, -Math.sin(tr.leadYaw));
      targetPos = tr.leadPos.clone().addScaledVector(tFwd, -24).addScaledVector(tRight, 11);
      targetPos.y = tr.leadPos.y + 11.5;
      targetLook = tr.leadPos.clone().addScaledVector(tFwd, 8);
      targetLook.y = tr.leadPos.y + 0.8;
    }
    camPos.lerp(targetPos, Math.min(1, dt * 8));
    camLook.lerp(targetLook, Math.min(1, dt * 10));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    camera.fov = THREE.MathUtils.lerp(camera.fov, autoTrainCabView ? 74 : 66, Math.min(1, dt * 6));
    camera.updateProjectionMatrix();
    return;
  }

  // ✈️ Real Jumbo Passenger Airliner Follow Camera (when Sans boards & pilots the Airport Airliner!)
  if (airlinerMode && villageMap.boardableAirliner) {
    const pl = villageMap.boardableAirliner;
    const pFwd = new THREE.Vector3(Math.sin(pl.yaw), 0, Math.cos(pl.yaw));
    const targetPos = pl.pos.clone().addScaledVector(pFwd, -46);
    targetPos.y = pl.pos.y + 18;
    const targetLook = pl.pos.clone().addScaledVector(pFwd, 24);
    targetLook.y = pl.pos.y + 3;
    camPos.lerp(targetPos, Math.min(1, dt * 8));
    camLook.lerp(targetLook, Math.min(1, dt * 10));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 68 + Math.min(14, pl.speed * 0.1), Math.min(1, dt * 6));
    camera.updateProjectionMatrix();
    return;
  }

  // ♿ Indoor Airport Mobility Cart Camera (when Sans rides the Medical/Accessibility Cart inside the Airport!)
  if (airportCartMode && villageMap.airportCart) {
    const ct = villageMap.airportCart;
    const cFwd = new THREE.Vector3(Math.sin(ct.yaw), 0, Math.cos(ct.yaw));
    const targetPos = ct.pos.clone().addScaledVector(cFwd, -6.2);
    targetPos.y = ct.pos.y + 3.4;
    const targetLook = ct.pos.clone().addScaledVector(cFwd, 5.5);
    targetLook.y = ct.pos.y + 1.3;
    camPos.lerp(targetPos, Math.min(1, dt * 11));
    camLook.lerp(targetLook, Math.min(1, dt * 12));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 65, Math.min(1, dt * 6));
    camera.updateProjectionMatrix();
    return;
  }

  // 3rd-person camera behind Sans (widened by ~50% for a balanced spacious view, or cozy close inside Jet/RV cabin!)
  if (isWalking) {
    const fwd = new THREE.Vector3(Math.sin(sansChar.yaw), 0, Math.cos(sansChar.yaw));
    const backDist = inJetInterior ? -1.75 : inRVInterior ? -2.35 : activeWorld === 'house' ? -3.65 : -4.35;
    const camH = inJetInterior ? 1.28 : inRVInterior ? 1.98 : 2.38;
    const targetPos = sansChar.pos.clone().addScaledVector(fwd, backDist);
    targetPos.y = sansChar.pos.y + camH;
    if (inJetInterior) {
      targetPos.x = THREE.MathUtils.clamp(targetPos.x, -2.25, 2.25);
      targetPos.z = THREE.MathUtils.clamp(targetPos.z, -8.4, 8.4);
      targetPos.y = Math.min(targetPos.y, 2.85);
    } else if (inRVInterior) {
      targetPos.x = THREE.MathUtils.clamp(targetPos.x, -2.08, 2.08);
      targetPos.z = THREE.MathUtils.clamp(targetPos.z, -5.75, 5.75);
      targetPos.y = Math.min(targetPos.y, 3.05);
    }
    const targetLook = sansChar.pos.clone().addScaledVector(fwd, inJetInterior ? 2.6 : inRVInterior ? 3.2 : 3.8);
    targetLook.y = sansChar.pos.y + (inJetInterior ? 0.72 : 1.32);

    camPos.lerp(targetPos, Math.min(1, dt * 12));
    camLook.lerp(targetLook, Math.min(1, dt * 14));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    camera.fov = THREE.MathUtils.lerp(camera.fov, inJetInterior || inRVInterior ? 74 : 64, Math.min(1, dt * 6));
    camera.updateProjectionMatrix();
    return;
  }

  const mode = camModes[camIdx];
  const fwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
  const right = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));

  const isKtxActive = carModel.carType === 'railcar' && !physics.jetMode;
  const velDir = physics.speed > 5 ? physics.vel.clone().setY(0).normalize() : fwd.clone();
  const chaseDir = isKtxActive ? fwd.clone() : fwd.clone().lerp(velDir, 0.38).normalize();

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  let targetFov = 64;

  if (mode === 'chase') {
    const isMech = !!(carModel.carType === 'gokart' && carModel.mechMode && !physics.jetMode);
    const isMegaTitan = carModel.carType === 'megamonster' && !physics.jetMode;
    const isGoldCube = carModel.carType === 'onewheelcube' && !physics.jetMode;
    const isThrustSsc = carModel.carType === 'thrustssc' && !physics.jetMode;
    const isKtxTrain = isKtxActive;
    const jetDist = carModel.jetSpec ? carModel.jetSpec.camDist : 14.2;
    const dist = physics.jetMode
      ? jetDist
      : isMegaTitan
        ? (physics.boosting ? 42 : 35)
        : isKtxTrain
          ? (physics.boosting ? 26.0 : 24.0)
          : isThrustSsc
            ? (physics.boosting ? 13.5 : 11.4)
          : isGoldCube
            ? (physics.boosting ? 9.0 : 7.8)
            : isMech
              ? 10.6
              : physics.flying
                ? 10.2
                : physics.boosting
                  ? 8.3
                  : physics.airborne
                    ? 9.2
                    : 7.4;
    const height = physics.jetMode ? 4.8 : isMegaTitan ? 17.5 : isKtxTrain ? 4.6 : isGoldCube ? 2.8 : isMech ? 4.55 : physics.flying ? 3.8 : physics.airborne ? 3.4 : 2.85;
    targetPos.copy(physics.pos).addScaledVector(chaseDir, -dist);
    targetPos.y = physics.pos.y + height;
    targetLook.copy(physics.pos).addScaledVector(fwd, physics.jetMode ? 12.0 : isMegaTitan ? 16.0 : isKtxTrain ? 14.0 : isGoldCube ? 4.5 : isMech ? 10.0 : 7.0);
    targetLook.y = physics.pos.y + (physics.jetMode ? 1.5 : isMegaTitan ? 9.2 : isKtxTrain ? 2.1 : isGoldCube ? 1.15 : isMech ? 3.1 : 1.15);
    targetFov = 64 + Math.min(16, physics.speed * 0.12) + (physics.boosting || physics.flying ? 12 : 0);
  } else if (mode === 'hood') {
    const isMegaTitan = carModel.carType === 'megamonster' && !physics.jetMode;
    const isGoldCube = carModel.carType === 'onewheelcube' && !physics.jetMode;
    const isKtxTrain = isKtxActive;
    if (isGoldCube) {
      // 🟨 Character's Driver View INSIDE the higher 2m×2m×2m Gold Cube: rock-steady view over the spinning single wheel!
      targetPos.copy(physics.pos).addScaledVector(fwd, -0.78);
      targetPos.y = physics.pos.y + 1.92;
      targetLook.copy(physics.pos).addScaledVector(fwd, 4.5);
      targetLook.y = physics.pos.y + 0.42;
      targetFov = 84;
    } else if (isKtxTrain) {
      // 🚄 Japan L0 Maglev Engineer Front Cab View cleanly ahead of the smooth low-slung rounded nose!
      targetPos.copy(physics.pos).addScaledVector(fwd, 5.2);
      targetPos.y = physics.pos.y + 1.88;
      targetLook.copy(physics.pos).addScaledVector(fwd, 54);
      targetLook.y = physics.pos.y + 1.45;
      targetFov = 76;
    } else {
      targetPos.copy(physics.pos).addScaledVector(fwd, isMegaTitan ? 3.8 : 0.75);
      targetPos.y = physics.pos.y + (isMegaTitan ? 14.5 : 1.48);
      targetLook.copy(physics.pos).addScaledVector(fwd, isMegaTitan ? 45 : 25);
      targetLook.y = physics.pos.y + (isMegaTitan ? 8.5 : 1.15);
      targetFov = 74;
    }
  } else {
    const isMegaTitan = carModel.carType === 'megamonster' && !physics.jetMode;
    const isKtxTrain = isKtxActive;
    targetPos.copy(physics.pos).addScaledVector(chaseDir, isMegaTitan ? -48 : isKtxTrain ? -28 : -11.5).addScaledVector(right, isKtxTrain ? 0 : physics.lateralSpeed * 0.08);
    targetPos.y = physics.pos.y + (isMegaTitan ? 24 : isKtxTrain ? 4.9 : 5.2);
    targetLook.copy(physics.pos).addScaledVector(fwd, isMegaTitan ? 14 : isKtxTrain ? 14 : 5.5);
    targetLook.y = physics.pos.y + (isMegaTitan ? 7.5 : isKtxTrain ? 2.0 : 1.0);
    targetFov = 60 + (physics.boosting ? 9 : 0);
  }

  const lockSteady = mode === 'hood' || camSnapNextFrame;
  if (camPos.lengthSq() === 0 || lockSteady) {
    camPos.copy(targetPos);
    camLook.copy(targetLook);
    camSnapNextFrame = false;
  } else {
    const posLerp = isKtxActive ? 22 : 11;
    const lookLerp = isKtxActive ? 24 : 14;
    camPos.lerp(targetPos, Math.min(1, dt * posLerp));
    camLook.lerp(targetLook, Math.min(1, dt * lookLerp));
  }

  const noShakeMode = mode === 'hood' || carModel.carType === 'onewheelcube';
  let shakeMag = noShakeMode ? 0 : camShake;
  if (!noShakeMode && physics.boosting) shakeMag += 0.06;
  if (!noShakeMode && physics.onKerb) shakeMag += 0.045;
  camShake = noShakeMode ? 0 : Math.max(0, camShake - dt * 2.4);

  camera.position.copy(camPos);
  if (shakeMag > 0.005) {
    camera.position.x += (Math.random() - 0.5) * shakeMag;
    camera.position.y += (Math.random() - 0.5) * shakeMag;
    camera.position.z += (Math.random() - 0.5) * shakeMag;
  }

  camera.lookAt(camLook);
  camera.fov = lockSteady ? targetFov : THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 7));
  camera.updateProjectionMatrix();
}

// ==================== MAIN LOOP (Anti-Lag Dynamic Resolution + Anti-Bug Safety Guard!) ====================
const clock = new THREE.Clock();
let perfFrameCount = 0;
let perfSmoothedDt = 0.0167;
let lastSpeedLineNonZero = true;

function sanitizePositionAndPhysics() {
  // Prevent NaN / Infinity / Void-Fall bugs on both Player Vehicle & Character!
  const posBad =
    !Number.isFinite(physics.pos.x) ||
    !Number.isFinite(physics.pos.y) ||
    !Number.isFinite(physics.pos.z) ||
    physics.pos.y < -45;
  const velBad =
    !Number.isFinite(physics.vel.x) ||
    !Number.isFinite(physics.vel.y) ||
    !Number.isFinite(physics.vel.z);
  if (posBad || velBad) {
    const safeX = Number.isFinite(physics.pos.x) ? physics.pos.x : 0;
    const safeZ = Number.isFinite(physics.pos.z) ? physics.pos.z : 0;
    const sample = currentMap && currentMap.getClosestRoadSample ? currentMap.getClosestRoadSample(new THREE.Vector3(safeX, 0, safeZ)) : null;
    physics.pos.set(safeX, (sample ? sample.height : 0.22) + 0.5, safeZ);
    physics.vel.set(0, 0, 0);
    physics.speed = 0;
    if (!Number.isFinite(physics.yaw)) physics.yaw = 0;
  }
  const sansBad =
    !Number.isFinite(sansChar.pos.x) ||
    !Number.isFinite(sansChar.pos.y) ||
    !Number.isFinite(sansChar.pos.z) ||
    sansChar.pos.y < -45;
  if (sansBad) {
    const sx = Number.isFinite(sansChar.pos.x) ? sansChar.pos.x : physics.pos.x;
    const sz = Number.isFinite(sansChar.pos.z) ? sansChar.pos.z : physics.pos.z;
    const sample = currentMap && currentMap.getClosestRoadSample ? currentMap.getClosestRoadSample(new THREE.Vector3(sx, 0, sz)) : null;
    sansChar.pos.set(sx, (sample ? sample.height : 0.22) + 0.2, sz);
    sansChar.vy = 0;
    sansChar.grounded = true;
  }
}

function animate() {
  requestAnimationFrame(animate);
  const rawDt = clock.getDelta();
  // Tight 30fps max step prevents tab-switch physics tunneling, floor clips & car launches!
  const dt = Math.min(Math.max(rawDt, 0.001), 0.033);
  const elapsed = clock.elapsedTime;
  perfFrameCount++;

  // Dynamic Anti-Lag Resolution Guard: trims pixelRatio cleanly if FPS dips below ~38 FPS!
  if (rawDt > 0 && rawDt < 0.25) {
    perfSmoothedDt = perfSmoothedDt * 0.94 + rawDt * 0.06;
    if (perfFrameCount % 45 === 0) {
      const maxDpr = Math.min(window.devicePixelRatio || 1, 1.35);
      if (perfSmoothedDt > 0.026 && currentPixelRatio > 0.95) {
        currentPixelRatio = Math.max(0.95, currentPixelRatio - 0.15);
        renderer.setPixelRatio(currentPixelRatio);
      } else if (perfSmoothedDt < 0.0185 && currentPixelRatio < maxDpr) {
        currentPixelRatio = Math.min(maxDpr, currentPixelRatio + 0.1);
        renderer.setPixelRatio(currentPixelRatio);
      }
    }
  }

  let mapUpdatedThisFrame = false;
  try {
  if (gameStarted) {
    updateMainMenuTimer();
  }
  if (gameStarted) {
    if (autoTrainMode && activeWorld === 'village' && villageMap.autoTrain) {
      // 🚆🤖 HANDS-FREE AUTONOMOUS BULLET TRAIN RIDE (Drives 100% automatically with ZERO player input!)
      const tr = villageMap.autoTrain;
      currentMap.update(dt, elapsed, tr.leadPos);
      mapUpdatedThisFrame = true;
      sansChar.pos.copy(tr.leadPos);
      elSpeedVal.textContent = Math.round(tr.speed * 3.6).toLocaleString();
      if (elSpeedUnit) elSpeedUnit.textContent = tr.state === 'STATION STOP' ? 'STATION' : 'AUTO KM/H';
      elGearVal.textContent = 'AUTO';
      if (tr.state === 'STATION STOP' && tr.currentStation && autoTrainLastStationToast !== tr.currentStation) {
        autoTrainLastStationToast = tr.currentStation;
        audio.playCoinEarn();
        showToast(`🚆 자동기차 정차: ${tr.currentStation} (잠시 후 자동 출발!)`);
      } else if (tr.state === 'CRUISING') {
        autoTrainLastStationToast = '';
      }
    } else if (airlinerMode && activeWorld === 'village' && villageMap.boardableAirliner) {
      // ✈️ LIVE JUMBO PASSENGER AIRLINER FLIGHT CONTROLS (Sans piloting the real Airliner!)
      const pl = villageMap.boardableAirliner;
      const throttleIn = input.up ? 1 : 0;
      const brakeIn = input.down ? 1 : 0;
      const steerIn = (input.left ? 1 : 0) - (input.right ? 1 : 0);
      const climbIn = input.handbrake || input.flyUp;
      const descIn = input.flyDown;

      if (throttleIn) pl.speed = Math.min(215, pl.speed + (input.boost ? 76 : 46) * dt);
      else if (brakeIn) pl.speed = Math.max(0, pl.speed - 45 * dt);
      else pl.speed = Math.max(pl.pos.y > 6.5 ? 62 : 0, pl.speed - 8 * dt);

      const turnRate = pl.pos.y > 6.5 ? 0.72 : 0.95;
      if (pl.speed > 2) pl.yaw += steerIn * turnRate * dt;
      const targetRoll = pl.pos.y > 6.5 ? -steerIn * 0.42 : 0;
      pl.roll = THREE.MathUtils.lerp(pl.roll, targetRoll, Math.min(1, dt * 5));

      if (climbIn && pl.speed > 14) {
        pl.vy = THREE.MathUtils.lerp(pl.vy, 30, Math.min(1, dt * 4));
        pl.pitch = THREE.MathUtils.lerp(pl.pitch, -0.22, Math.min(1, dt * 4));
      } else if (descIn && pl.pos.y > 5.05) {
        pl.vy = THREE.MathUtils.lerp(pl.vy, -24, Math.min(1, dt * 4));
        pl.pitch = THREE.MathUtils.lerp(pl.pitch, 0.18, Math.min(1, dt * 4));
      } else {
        pl.vy = THREE.MathUtils.lerp(pl.vy, 0, Math.min(1, dt * 4));
        pl.pitch = THREE.MathUtils.lerp(pl.pitch, 0, Math.min(1, dt * 4));
      }

      pl.pos.x += Math.sin(pl.yaw) * pl.speed * dt;
      pl.pos.z += Math.cos(pl.yaw) * pl.speed * dt;
      pl.pos.y = Math.max(5.0, pl.pos.y + pl.vy * dt);
      pl.mesh.position.copy(pl.pos);
      pl.mesh.rotation.order = 'YXZ';
      pl.mesh.rotation.set(pl.pitch, pl.yaw, pl.roll);

      sansChar.pos.copy(pl.pos);
      elSpeedVal.textContent = Math.round(pl.speed * 4.5).toLocaleString();
      if (elSpeedUnit) elSpeedUnit.textContent = `ALT ${Math.max(0, Math.round(pl.pos.y - 5))}M`;
      elGearVal.textContent = 'AIR';
      currentMap.update(dt, elapsed, pl.pos);
      mapUpdatedThisFrame = true;
    } else if (airportCartMode && activeWorld === 'village' && villageMap.airportCart) {
      // ♿ INDOOR AIRPORT ACCESSIBILITY MOBILITY CART CONTROLS!
      const ct = villageMap.airportCart;
      const prevX = ct.pos.x;
      const prevZ = ct.pos.z;
      const throttleIn = input.up ? 1 : 0;
      const revIn = input.down ? 1 : 0;
      const steerIn = (input.left ? 1 : 0) - (input.right ? 1 : 0);

      if (throttleIn) ct.speed = Math.min(16, ct.speed + 24 * dt);
      else if (revIn) ct.speed = Math.max(-7, ct.speed - 22 * dt);
      else ct.speed *= Math.max(0, 1 - dt * 6);

      if (Math.abs(ct.speed) > 0.3) {
        ct.yaw += steerIn * 2.1 * (ct.speed >= 0 ? 1 : -1) * dt;
      }
      ct.pos.x += Math.sin(ct.yaw) * ct.speed * dt;
      ct.pos.z += Math.cos(ct.yaw) * ct.speed * dt;
      villageMap.resolveAirportWallCollision(ct.pos, prevX, prevZ, 1.45);
      ct.mesh.position.copy(ct.pos);
      ct.mesh.rotation.y = ct.yaw;

      sansChar.pos.copy(ct.pos);
      elSpeedVal.textContent = Math.round(Math.abs(ct.speed) * 3.6).toLocaleString();
      if (elSpeedUnit) elSpeedUnit.textContent = 'KM/H';
      elGearVal.textContent = 'CART';
      currentMap.update(dt, elapsed, ct.pos);
      mapUpdatedThisFrame = true;
    } else if (carDoorAnim.active) {
      // 🚪 Smooth Get-Out / Get-In Car Door Animation for Sans!
      carDoorAnim.t += dt;
      const p = Math.min(1, carDoorAnim.t / carDoorAnim.duration);
      const ease = p * p * (3 - 2 * p);
      const hopY = Math.sin(p * Math.PI) * 0.65;
      sansChar.pos.lerpVectors(carDoorAnim.startPos, carDoorAnim.endPos, ease);
      sansChar.pos.y += hopY;
      sansChar.yaw = carDoorAnim.startYaw + (carDoorAnim.endYaw - carDoorAnim.startYaw) * ease;
      sansChar.root.position.copy(sansChar.pos);
      sansChar.root.rotation.set(0, sansChar.yaw, 0);
      const sc = carDoorAnim.mode === 'exit' ? 0.72 + 0.28 * ease : 1.0 - 0.28 * ease;
      sansChar.root.scale.setScalar(sc);
      const swing = Math.sin(p * Math.PI * 2.5) * 0.72;
      if (sansChar.legL) sansChar.legL.rotation.x = swing;
      if (sansChar.legR) sansChar.legR.rotation.x = -swing;
      if (sansChar.armL) sansChar.armL.rotation.x = -0.5 - swing * 0.7;
      if (sansChar.armR) sansChar.armR.rotation.x = -0.5 + swing * 0.7;
      if (p >= 1) {
        carDoorAnim.active = false;
        sansChar.root.scale.setScalar(1.0);
        if (sansChar.legL) sansChar.legL.rotation.x = 0;
        if (sansChar.legR) sansChar.legR.rotation.x = 0;
        if (carDoorAnim.mode === 'exit') {
          sansChar.pos.copy(carDoorAnim.endPos);
          sansChar.root.position.copy(sansChar.pos);
          sansChar.grounded = true;
          sansChar.vy = 0;
        } else {
          isWalking = false;
          sansChar.hide();
          btnSans.textContent = '💀 하차 [F]';
          elSansPrompt.classList.add('hidden');
          audio.playBoostPad();
          updateCarUI();
          showToast(`🏎️🚪 ${carModel.spec.nameKr} 탑승 완료!`);
        }
      }
      if (perfFrameCount % 3 === 0) drawMinimap();
    } else if (isWalking) {
      if (!sansChar.active) sansChar.active = true;
      if (airlinerReboardCooldown > 0) airlinerReboardCooldown = Math.max(0, airlinerReboardCooldown - dt);
      // WALKING AS SANS ON FOOT (with solid Airport Terminal wall collision so Sans never clips through walls!)
      const prevSX = sansChar.pos.x;
      const prevSZ = sansChar.pos.z;
      const walkEvents = sansChar.update(dt, elapsed, input, currentMap, physics.pos, nukeSystem);
      if (activeWorld === 'village') {
        villageMap.resolveAirportWallCollision(sansChar.pos, prevSX, prevSZ, 0.85);
        sansChar.root.position.copy(sansChar.pos);
        if (villageMap.checkAirportLounge(sansChar.pos)) {
          sansChar.speedBuffTimer = 25;
          addCoins(30);
          audio.playCashRegister();
          showToast('🛋️ VIP 공항 라운지 뷔페 이용!! 스태미나 충전 & +30 🪙');
        }
      }
      if (walkEvents.enterRaceTrack) switchWorld('racetrack', false);
      else if (walkEvents.enterHighway) switchWorld('highway', false);
      else if (walkEvents.enterWideHighway) switchWorld('widehighway', false);
      else if (walkEvents.enterHouse) switchWorld('house', false);
      else if (walkEvents.enterSeoul) switchWorld('seoul', false);
      else if (walkEvents.enterVillage) switchWorld('village', false);
      else if (walkEvents.enterBusMinigame) switchWorld('busminigame', false);
      else if (walkEvents.enterMoon) switchWorld('moon', false);
      else if (walkEvents.enterDriftPark) switchWorld('driftpark', false);

      // Soft engine idle purr while parked
      audio.update({
        rpm: 900,
        throttle: 0,
        boosting: false,
        isDrifting: false,
        driftIntensity: 0,
        speed: 0,
        engineHealth: carModel.health.engine,
      });

      elSpeedVal.textContent = sansChar.isMoving ? (sansChar.isSprinting ? '24' : '12') : '0';
      if (elSpeedUnit) elSpeedUnit.textContent = 'WALK';
      elGearVal.textContent = '💀';
      elRpmVal.textContent = 'SANS';
      if (elRpmUnit) elRpmUnit.textContent = 'MODE';

      const wSample = currentMap.getClosestRoadSample(sansChar.pos);
      if (wSample) {
        elZoneName.textContent = wSample.zoneName;
        elZoneSub.textContent = wSample.zoneSub;
        elRouteNo.textContent = wSample.routeNo;
      }

      // 🖤🔥 Keep Monster Bus internal smoke storage ([9]), stored smoke release ([8]), normal exhaust & [7] underbody fire running EVEN AFTER Sans exits!
      if (!inRVInterior && (carModel.carType === 'monsterbus' || carModel.carType === 'trackedbus')) {
        const busFwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
        const busEx = carModel.getExhaustWorldPositions();
        if (busSmokeCollecting) {
          // Quietly store smoke INSIDE the bus (zero external dots or particles!)
          busSmokeTank = Math.min(100, busSmokeTank + dt * 14);
        } else if (busSmokeReleasing && busSmokeTank > 0) {
          busSmokeTank = Math.max(0, busSmokeTank - dt * 18);
          particles.emitMegaSmokeBlast(dt, busEx, new THREE.Vector3(), busFwd, busSmokeReleasePower);
          if (busSmokeTank <= 0) {
            busSmokeReleasing = false;
          }
        } else {
          particles.emitExhaustFumes(dt, busEx, new THREE.Vector3(), busFwd, 0.9, true, true);
        }
        if (busUnderbodyFire || busBlueFire) {
          particles.emitUnderbodyFlames(dt, busEx, new THREE.Vector3(), busFwd, busBlueFire);
        }
        carModel.updateVisuals(dt, {
          lateralAccel: 0,
          longitudinalAccel: 0,
          forwardSpeed: 0,
          speed: 0,
          steerAngle: 0,
          braking: false,
          handbrake: false,
          boosting: false,
          flying: false,
          jetMode: false,
          underbodyFire: busUnderbodyFire,
          blueFire: busBlueFire,
          smokeCollecting: busSmokeCollecting,
          smokeTankRatio: busSmokeTank / 100,
        });
      }

      elRestPrompt.classList.add('hidden');
      if (lastSpeedLineNonZero) {
        drawSpeedLines(0);
        lastSpeedLineNonZero = false;
      }
      if (perfFrameCount % 3 === 0) drawMinimap();
    } else {
      // DRIVING OR FLYING!
      const prevCarX = physics.pos.x;
      const prevCarZ = physics.pos.z;
      const events = physics.update(dt, input);
      if (!physics.flying && !physics.jetMode) {
        let hitSolid = false;
        if (activeWorld === 'village' && carModel.carType !== 'railcar' && typeof villageMap.resolveRailRampCollision === 'function') {
          if (villageMap.resolveRailRampCollision(physics.pos, prevCarX, prevCarZ, 1.8)) {
            physics.vel.x *= -0.15;
            hitSolid = true;
          }
        } else if (activeWorld === 'housevillage' && typeof houseVillageMap.resolveWallCollision === 'function') {
          if (houseVillageMap.resolveWallCollision(physics.pos, prevCarX, prevCarZ, 1.5)) {
            physics.vel.z *= -0.15;
            hitSolid = true;
          }
        } else if (
          activeWorld === 'house' &&
          carModel.carType !== 'indoorquad' &&
          typeof houseMap.isInsideHouseBuilding === 'function' &&
          houseMap.isInsideHouseBuilding(physics.pos.x, physics.pos.z)
        ) {
          // Keep outdoor cars from driving through the house walls or indoor stairs!
          physics.pos.x = prevCarX;
          physics.pos.z = prevCarZ;
          physics.vel.multiplyScalar(-0.2);
          hitSolid = true;
        }
        if (hitSolid) physics._syncTransform();
      }
      totalDistanceMeters += physics.speed * dt;

      if (events.upshift) audio.playUpshiftBov();
      if (events.boostPadHit) {
        audio.playBoostPad();
        showToast('⚡ 부스트 패드! NITRO +50% · 롱 부스터!');
      }
      if (events.nearMiss) {
        nearMissCount += 1;
        totalScore += 500;
        if (elNearMiss) elNearMiss.textContent = `${nearMissCount}`;
        showToast('🔥 아슬아슬 추월! +500 PTS · NITRO +10%');
      }
      if (events.coneHit) audio.playConeHit();

      // Portal Transitions across all Maps!
      if (events.enterRaceTrack) switchWorld('racetrack', true);
      else if (events.enterF1Circuit) switchWorld('f1circuit', true);
      else if (events.enterDragStrip) switchWorld('dragstrip', true);
      else if (events.enterHighway) switchWorld('highway', true);
      else if (events.enterWideHighway) switchWorld('widehighway', true);
      else if (events.enterHouse) switchWorld('house', true);
      else if (events.enterSeoul) switchWorld('seoul', true);
      else if (events.enterVillage) switchWorld('village', true);
      else if (events.enterBusMinigame) switchWorld('busminigame', true);
      else if (events.enterMoon) switchWorld('moon', true);
      else if (events.enterDriftPark) switchWorld('driftpark', true);

      if (events.restStopRepair) {
        audio.playBoostPad();
        updateDamageHUD();
        showToast('⛽ 휴게소 도착! 수리·니트로 완료 · [2+3] 동시에 눌러 수동 주유 노즐 잡기!');
      }
      // 🟨⬆️ Trigger Gold Cube 300-meter sky spring-jump right as the wheel finishes pushing DOWN!
      if (cubeJumpLaunchTimer > 0) {
        cubeJumpLaunchTimer -= dt;
        if (cubeJumpLaunchTimer <= 0 && carModel.carType === 'onewheelcube' && !physics.jetMode) {
          physics.vy = 130.0; // H = 130^2 / (2 * 28) = ~301.8 meters peak jump height!
          physics.airborne = true;
          physics.airTime = 0;
          audio.playBoostPad();
        }
      }
      // 🪂 Aerodynamic Braking Drag when 4x4 Drag Racer's Rear Blue-Bag Parachute ([9]) is deployed!
      if (carModel.carType === 'dragracer' && dragChuteOpen && !physics.jetMode && physics.forwardSpeed > 2) {
        physics.forwardSpeed *= Math.exp(-2.8 * dt);
        physics.vel.multiplyScalar(Math.exp(-2.6 * dt));
      }

      // ⛽🧼 Automated Conveyor Car Wash Sequence (Entrance Gate -> Wheel-Lock Pin & Conveyor -> Soap & Water -> Air Dryer -> Sparkling Clean!)
      if (carWashSeq) {
        const w = carWashSeq.wash;
        carWashSeq.timer += dt;
        physics.vel.set(0, 0, 0);
        physics.forwardSpeed = 0;
        physics.yaw = THREE.MathUtils.lerp(physics.yaw, Math.PI, Math.min(1, dt * 8));
        physics.pos.x = THREE.MathUtils.lerp(physics.pos.x, w.centerPos.x, Math.min(1, dt * 6));

        if (carWashSeq.phase === 'convey') {
          // Stage 1: Wheel-lock pin grabs car & conveyor belt pulls car smoothly to center!
          const prog = Math.min(1, carWashSeq.timer / 2.2);
          physics.pos.z = THREE.MathUtils.lerp(w.entryPos.z, w.centerPos.z, prog);
          if (w.lockPin) w.lockPin.position.z = THREE.MathUtils.lerp(8.8, 0, prog);
          if (prog >= 1) {
            carWashSeq.phase = 'wash';
            carWashSeq.timer = 0;
            audio.playBoostPad();
            showToast('🧼💦 비누 거품 & 고압 물로 차체와 타이어 흙을 씻어내는 중!!');
          }
        } else if (carWashSeq.phase === 'wash') {
          // Stage 2: Stopped in center — Soap bubbles & high-pressure water scrub ALL mud away!
          physics.pos.z = w.centerPos.z;
          if (Math.random() < 0.65) particles.emitCarWashBubbles(physics.pos);
          carModel.mudLevel = Math.max(0, carModel.mudLevel - dt * 0.5);
          carModel.bodyMudLevel = Math.max(0, carModel.bodyMudLevel - dt * 0.5);
          carModel.tireMudLevel = Math.max(0, carModel.tireMudLevel - dt * 0.5);
          carModel.waterSpotLevel = Math.min(1, carModel.waterSpotLevel + dt * 0.45);
          carModel._applyDirtVisuals();
          if (carWashSeq.timer >= 2.8) {
            carWashSeq.phase = 'dry';
            carWashSeq.timer = 0;
            audio.playMissileLaunch();
            showToast('💨✨ 고압 에어 블로어 건조 구간으로 이동!! 물기를 깔끔하게 말립니다!');
          }
        } else if (carWashSeq.phase === 'dry') {
          // Stage 3: Conveyor moves car through High-Power Air Dryer Blowers -> blasts wind & dries ALL water spots -> exits sparkling clean!
          const prog = Math.min(1, carWashSeq.timer / 2.4);
          physics.pos.z = THREE.MathUtils.lerp(w.centerPos.z, w.exitPos.z, prog);
          if (w.lockPin) w.lockPin.position.z = THREE.MathUtils.lerp(0, -9.2, prog);
          if (Math.random() < 0.55) {
            particles.emitRainSteam(dt, [physics.pos.clone().add(new THREE.Vector3(0, 2.2, 0))], new THREE.Vector3(0, -4, 0));
          }
          carModel.mudLevel = 0;
          carModel.bodyMudLevel = 0;
          carModel.tireMudLevel = 0;
          carModel.waterSpotLevel = Math.max(0, 1 - prog * 1.25);
          carModel._applyDirtVisuals();
          if (prog >= 1) {
            carModel.washClean();
            carModel.repairAll();
            physics.nitro = 100;
            updateDamageHUD();
            addCoins(50);
            audio.playCoinEarn();
            if (w.lockPin) w.lockPin.position.z = 8.8;
            carWashSeq = null;
            showToast('✨🧼 자동 세차 완료!! 흙·물자국 0% · 반짝반짝 새 차처럼 깨끗해졌습니다! +50 🪙');
          }
        }
        physics._syncTransform();
      } else if (
        activeWorld === 'village' &&
        !physics.flying &&
        !physics.jetMode &&
        !physics.airborne &&
        typeof villageMap.checkServiceStations === 'function'
      ) {
        const svc = villageMap.checkServiceStations(physics.pos);
        if (svc && svc.type === 'gas') {
          physics.fuel = 100;
          physics.nitro = 100;
          physics.refuelAnchorPos = new THREE.Vector3(svc.pos.x, 6.2, svc.pos.z);
          physics.refuelWireActiveTimer = 2.6;
          carModel.repairAll();
          updateDamageHUD();
          audio.playBoostPad();
          showToast('⛽ 마을 24시 주유소 도착!! 연료 100% · 니트로 100% · 차량 수리 완료!');
        } else if (svc && svc.type === 'carwash' && carModel.carType !== 'megamonster' && carModel.carType !== 'customcube' && carModel.carType !== 'militarycube') {
          carWashSeq = { wash: svc.wash, phase: 'convey', timer: 0 };
          audio.playConeHit();
          showToast('📌 자동 세차장 진입!! 차량 고정 핀 체결 · 컨베이어 벨트가 차를 중앙으로 이동합니다!');
        }
      }

      const allowedInsideAirport =
        carModel.carType === 'gokart' ||
        carModel.carType === 'airportcart' ||
        carModel.carType === 'indoorquad';
      if (activeWorld === 'village' && !isWalking && !physics.flying && !physics.jetMode && !allowedInsideAirport && villageMap.isInsideAirportTerminal(physics.pos.x, physics.pos.z)) {
        // 🚫 NO BIG VEHICLES INSIDE THE AIRPORT TERMINAL (Go-Kart, Airport Mobility Cart & Indoor Quad ARE allowed!)
        physics.pos.z = -402.5;
        physics.vel.multiplyScalar(-0.25);
        physics._syncTransform();
        showToast('✈️ 공항 터미널 내부에는 일반 차량 출입 금지! ♿ 공항 전동카트 · 🏎️ 엔진 고카트 · [F] 샌즈로 이용하세요!');
      }

      // 🏎️🏭 Texas GP F1 Pit Stop & Giga Texas Factory triggers!
      if (activeWorld === 'racetrack' && typeof raceTrackMap.checkPitAndFactory === 'function') {
        const txEvt = raceTrackMap.checkPitAndFactory(physics.pos);
        if (txEvt && txEvt.type === 'pitstop') {
          carModel.repairAll();
          carModel.washClean();
          physics.fuel = 100;
          physics.nitro = 100;
          updateDamageHUD();
          addCoins(50);
          audio.playBoostPad();
          showToast('🏎️⚡ 텍사스 GP F1 초고속 피트스톱 완료!! 타이어 교체 · 100% 수리 · 100% 주유 · +50 🪙');
        } else if (txEvt && txEvt.type === 'gigafactory') {
          carModel.repairAll();
          carModel.washClean();
          physics.fuel = 100;
          physics.nitro = 100;
          updateDamageHUD();
          addCoins(80);
          audio.playCashRegister();
          showToast('🏭📐 텍사스 기가팩토리 도착!! 사이버트럭 공장 풀 튜닝 · 100% 충전 · +80 🪙');
        }
      }
      // 🎖️ Military Base & Mountain Warfare Supply & Repair Bay trigger!
      if (
        (activeWorld === 'military' && militaryMap.checkSupplyBay(physics.pos)) ||
        (activeWorld === 'mountainwar' && mountainWarMap.checkSupplyBay(physics.pos))
      ) {
        carModel.repairAll();
        physics.fuel = 100;
        physics.nitro = 100;
        updateDamageHUD();
        audio.playBoostPad();
        showToast('🎖️🔧 군사 기지 보급 정비 완료!! 장갑 100% 수리 · 연료 100% · 니트로 100%!');
      }

      // 🟤💧 Mud ONLY accumulates in the Mountain map (zero mud on Monster Trucks),
      // and mud on tire treads gradually sheds off when driving continuously on asphalt!
      if (!carWashSeq && !physics.flying && !physics.jetMode) {
        const onMountainDirt = activeWorld === 'mountain';
        const onVillageGrass =
          activeWorld === 'village' &&
          Math.abs(((physics.pos.x % 120) + 180) % 120 - 60) < 42 &&
          Math.abs(((physics.pos.z % 120) + 180) % 120 - 60) < 42;
        const onAsphalt =
          activeWorld === 'seoul' ||
          activeWorld === 'highway' ||
          activeWorld === 'widehighway' ||
          activeWorld === 'driftpark' ||
          activeWorld === 'racetrack' ||
          activeWorld === 'f1circuit' ||
          activeWorld === 'dragstrip' ||
          (activeWorld === 'village' && !onVillageGrass);
        carModel.updateDirtAndWater(dt, onMountainDirt, onAsphalt, isRaining && !inRVInterior, physics.speed);
      }
      if (events.waterSinking) {
        audio.playCrash(0.65, false);
        showToast('🌊 풍덩!! 일반 차량은 물에 가라앉습니다... 열대섬으로 이동 중!');
      }
      if (events.islandRespawn) {
        audio.playBoostPad();
        showToast('🏝️ 열대섬에서 부활! 물 위를 달리려면 [M] 요트 또는 🚤 수륙양용차를 타세요!');
      }
      if (events.synthCut) {
        audio.playCrash(1.0, true);
        audio.playMissileLaunch();
        if (events.synthCutPos) {
          const pCut = events.synthCutPos;
          const upDir = new THREE.Vector3(0, 1, 0);
          particles.emitCrashBurst(pCut, upDir, 1.0, true);
          particles.emitCrashBurst(pCut.clone().add(new THREE.Vector3(0, 0.9, 0)), upDir, 1.0, true);
          if (typeof particles.emitUnderbodyFlames === 'function') {
            particles.emitUnderbodyFlames(0.22, [
              pCut,
              pCut.clone().add(new THREE.Vector3(0.9, 0.4, 0)),
              pCut.clone().add(new THREE.Vector3(-0.9, 0.4, 0)),
            ], new THREE.Vector3(0, 11, 0), upDir, false);
          }
          if (typeof particles.emitSparks === 'function') particles.emitSparks(pCut, 70);
          spawnSlicedHalves(pCut, '#ef4444', false);
          spawnCrushedCarEmergency(pCut);
        }
        camShake = Math.min(0.98, camShake + 0.55);
        totalScore += 900;
        addCoins(60);
        audio.playCoinEarn();
        showToast('⛓️🪚🔥 자동차를 은색 전기톱으로 완전히 두 동강 절단!! (+900 PTS · +60 🪙)');
      }
      if (events.synthLaunch) {
        audio.playCrash(1.0, true);
        audio.playMissileLaunch();
        if (events.synthLaunchPos) {
          const pHit = events.synthLaunchPos;
          const upDir = new THREE.Vector3(0, 1, 0);
          const fwdHit = new THREE.Vector3(Math.sin(physics.yaw), 0.45, Math.cos(physics.yaw)).normalize();
          particles.emitCrashBurst(pHit, upDir, 1.0, true);
          particles.emitCrashBurst(pHit.clone().add(new THREE.Vector3(0, 0.8, 0)), fwdHit, 1.0, true);
          if (typeof particles.emitUnderbodyFlames === 'function') {
            particles.emitUnderbodyFlames(0.18, [
              pHit,
              pHit.clone().add(new THREE.Vector3(0.8, 0.4, 0)),
              pHit.clone().add(new THREE.Vector3(-0.8, 0.4, 0)),
            ], new THREE.Vector3(0, 10, 0), upDir, false);
          }
          if (typeof particles.emitSparks === 'function') particles.emitSparks(pHit, 60);
          spawnCrushedCarEmergency(pHit);
        }
        camShake = Math.min(0.95, camShake + 0.52);
        totalScore += 400;
        addCoins(25);
        showToast('🪚🔥⚡ SAW-BLADE FIRE UPPERCUT!! 차량이 불꽃과 함께 하늘로 날아갔습니다!!');
      }
      if (events.monsterCrush) {
        audio.playCrash(0.95, true);
        if (events.monsterCrushPos) {
          particles.emitCrashBurst(events.monsterCrushPos, new THREE.Vector3(0, 1, 0), 1.0, true);
          if (typeof particles.emitSparks === 'function') particles.emitSparks(events.monsterCrushPos, 28);
          // 🔥💥 Spawn 3D Car Debris Particles + Blazing Wreck Fire + 10-Second Police Road Closure ($10M Fine)!
          spawnCrushedCarEmergency(events.monsterCrushPos);
        }
        camShake = Math.min(0.85, camShake + 0.45);
        totalScore += 500;
        addCoins(30);
        audio.playCoinEarn();
        showToast('🔥🛻💥 차량 압살 + 화염 폭발!! 10초 뒤 경찰이 출동해 도로를 통제합니다! (+500 PTS · +30 🪙)');
      }
      if (events.backflipLaunch) {
        audio.playCashRegister();
        totalScore += 1000;
        addCoins(80);
        autoSaveGame();
        showToast('🔄🤸‍♂️ 몬스터 트럭 360° 백플립 묘기!! +1,000 PTS · +80 🪙');
      } else if (events.jumpLaunch) {
        audio.playBoostPad();
        showToast('🚀 메가 점프대 발사! AIRBORNE!');
      }
      if (events.jumpLandAirTime > 0) {
        const airPts = Math.round(events.jumpLandAirTime * 1200);
        totalScore += airPts;
        camShake = Math.min(0.65, camShake + 0.35);
        audio.playConeHit();
        showToast(`🛬 슈퍼 점프 착지! (${events.jumpLandAirTime.toFixed(1)}초 · +${airPts.toLocaleString()} PTS)`);
      }

      if (events.collisions.length > 0) {
        for (const col of events.collisions) {
          const isFront = col.zone === 'front';
          particles.emitCrashBurst(col.point, col.normal, col.intensity, isFront);
          audio.playCrash(col.intensity, isFront);

          camShake = Math.min(0.88, camShake + col.intensity * 0.68);
          impactFlash.style.opacity = `${Math.min(0.85, col.intensity * 0.9)}`;
          setTimeout(() => {
            impactFlash.style.opacity = '0';
          }, 120);

          if (col.detachedPart) {
            showToast(`💥 충돌! [${col.detachedPart}] 파손 이탈!`);
          } else if (col.intensity > 0.55) {
            showToast(`💥 강한 충돌! 차체 손상 (-${col.damageDealt}%)`);
          }

          if (col.intensity > 0.45 && liveDriftScore > 0) {
            liveDriftScore = 0;
            liveDriftCoins = 0;
            driftCoinsCredited = 0;
            driftHoldTime = 0;
            driftCombo = 1.0;
            elDriftBanner.classList.add('hidden');
          }
        }
        updateDamageHUD();
      }

      const onWaterNow = !!(
        (typeof currentMap.isInWater === 'function' && currentMap.isInWater(physics.pos.x, physics.pos.z)) ||
        carModel.carType === 'yacht'
      );
      const groundedDrift = physics.isDrifting && !physics.airborne && !physics.flying && !onWaterNow;
      if (groundedDrift) {
        driftHoldTime += dt;
        driftBankGrace = 0.75;
        driftCombo = Math.min(5.0, 1.0 + Math.floor(driftHoldTime / 1.4) * 0.5);
        const ptsPerSec = (physics.speedKmh * 2.2 + physics.slipAngleDeg * 8) * driftCombo;
        liveDriftScore += ptsPerSec * dt;

        // Earn Drift Coins in real time while drifting!
        const coinsPerSec = (physics.speedKmh * 0.065 + physics.slipAngleDeg * 0.22) * driftCombo;
        liveDriftCoins += coinsPerSec * dt;
        const wholeCoins = Math.floor(liveDriftCoins);
        if (wholeCoins > driftCoinsCredited) {
          addCoins(wholeCoins - driftCoinsCredited);
          driftCoinsCredited = wholeCoins;
        }

        elDriftBanner.classList.remove('hidden');
        elLiveDrift.textContent = `+${Math.round(liveDriftScore).toLocaleString()}`;
        elDriftMult.textContent = `x${driftCombo.toFixed(1)}`;
        elDriftAngle.textContent = `${Math.round(physics.slipAngleDeg)}° DRIFT · +${driftCoinsCredited} 🪙`;

        if (driftCombo >= 4.0) elDriftGrade.textContent = '🔥 SUPER DRIFT KING!';
        else if (driftCombo >= 2.5) elDriftGrade.textContent = '⚡ PRO DRIFT!';
        else if (driftCombo >= 1.5) elDriftGrade.textContent = '💨 GREAT DRIFT!';
        else elDriftGrade.textContent = 'DRIFTING';
      } else if (liveDriftScore > 0) {
        driftBankGrace -= dt;
        if (driftBankGrace <= 0) {
          const banked = Math.round(liveDriftScore);
          totalScore += banked;
          if (banked > bestDrift) bestDrift = banked;
          if (driftCoinsCredited >= 3) {
            audio.playCoinEarn();
            showToast(`🪙 드리프트 보상! +${driftCoinsCredited} 코인 획득! ([B] 24시 편의점 쇼핑)`);
          }
          liveDriftScore = 0;
          liveDriftCoins = 0;
          driftCoinsCredited = 0;
          driftHoldTime = 0;
          driftCombo = 1.0;
          elDriftBanner.classList.add('hidden');
          autoSaveGame();
        }
      }

      // ◀️▶️ Update Turn Signal 0.38s Blinker Relay & White Reverse Lights (Rolls-Royce [8]/[9] & Rectangle Monster [7]/[8]!)
      const hasTurnAndRev = carModel.carType === 'rollsroyce' || carModel.carType === 'rectmonster' || carModel.carType === 'rectcar';
      if (hasTurnAndRev && turnSignalState && !physics.jetMode) {
        turnSignalTimer += dt;
        if (turnSignalTimer >= 0.38) {
          turnSignalTimer -= 0.38;
          turnSignalBlinkOn = !turnSignalBlinkOn;
          audio.playTurnSignalClick(turnSignalBlinkOn);
        }
      } else {
        if (!hasTurnAndRev) turnSignalState = null;
        turnSignalBlinkOn = false;
      }
      const brakeLampLit = !!(input.handbrake || physics.braking || physics.burnoutActive) && !physics.flying;
      const revLampLit = hasTurnAndRev && !physics.burnoutActive && !!(input.down || physics.forwardSpeed < -0.5) && !physics.flying;
      if (elBlinkLeft) {
        const onL = hasTurnAndRev && turnSignalState === 'left' && turnSignalBlinkOn;
        elBlinkLeft.style.color = onL ? '#ff9800' : 'rgba(148,163,184,0.45)';
        elBlinkLeft.style.textShadow = onL ? '0 0 12px #ff9800' : 'none';
      }
      if (elBlinkRight) {
        const onR = hasTurnAndRev && turnSignalState === 'right' && turnSignalBlinkOn;
        elBlinkRight.style.color = onR ? '#ff9800' : 'rgba(148,163,184,0.45)';
        elBlinkRight.style.textShadow = onR ? '0 0 12px #ff9800' : 'none';
      }
      if (elBrakeLamp) {
        elBrakeLamp.style.color = brakeLampLit ? '#ff2a44' : 'rgba(248,113,113,0.32)';
        elBrakeLamp.style.textShadow = brakeLampLit ? '0 0 14px #ff1e38' : 'none';
      }
      if (elRevLamp) {
        elRevLamp.style.color = revLampLit ? '#ffffff' : 'rgba(226,232,240,0.3)';
        elRevLamp.style.textShadow = revLampLit ? '0 0 14px #ffffff' : 'none';
      }

      const mechLaserActive = !!(carModel.carType === 'gokart' && carModel.mechMode && !physics.jetMode && input.boost);
      carModel.updateVisuals(dt, {
        lateralAccel: physics.lateralAccel,
        longitudinalAccel: physics.longitudinalAccel,
        forwardSpeed: physics.forwardSpeed,
        speed: physics.speed,
        yawRate: physics.yawRate,
        steerAngle: physics.steerAngle,
        crabSteerAngle: physics.crabSteerAngle || 0,
        policeSiren: policeSirenOn && carModel.carType === 'railcube',
        braking: physics.braking || !!physics.burnoutActive,
        handbrake: input.handbrake || physics.handbrake,
        burnout: !!physics.burnoutActive,
        reversing: revLampLit,
        turnSignal: hasTurnAndRev ? turnSignalState : null,
        turnBlinkOn: hasTurnAndRev && turnSignalBlinkOn,
        boosting: physics.boosting,
        flying: physics.flying,
        jetMode: physics.jetMode,
        jetBlueFire: jetBlueFire && (physics.jetMode || carModel.carType === 'customjet'),
        mechLaser: mechLaserActive,
        parachuteOpen: physics.parachuteOpen,
        dragChuteOpen: carModel.carType === 'dragracer' && dragChuteOpen,
        rectMonsterTailOpen: (carModel.carType === 'rectmonster' || carModel.carType === 'rectcar' || carModel.carType === 'rainbowmonster' || carModel.carType === 'rainbowtruck') && rectMonsterTailOpen,
        rectMonsterLift: carModel.carType === 'rectmonster' || carModel.carType === 'rectcar' || carModel.carType === 'rainbowmonster' || carModel.carType === 'rainbowtruck' ? rectMonsterLift : 0,
        solarWingsOpen: (carModel.carType === 'solarcar' || carModel.carType === 'flatsolar') && solarWingsOpen,
        flatSolarLightsOn: carModel.carType === 'flatsolar' && flatSolarLightsOn,
        railChainsawOn: carModel.carType === 'railsynth' && railChainsawOn,
        extraHighBeams,
        underbodyFire: busUnderbodyFire,
        blueFire: busBlueFire,
        busDriveMode: carModel.carType === 'monsterbus' ? physics.busDriveMode : 'normal',
        offroadMode: !!physics.offroadMode,
        railCubeSkiMode: !!physics.railCubeSkiMode,
        isOnWater: !!physics.isOnWaterNow,
        smokeCollecting: busSmokeCollecting,
        smokeTankRatio: busSmokeTank / 100,
        key5: input.key5,
        key6: input.key6,
        key7: input.key7,
        key8: input.key8,
        key9: input.key9,
      });

      // ⚡ Go-Kart Mecha Robot Twin Arm Laser Beam Hit Detection ([Shift] blasts AI traffic & cones ahead!)
      if (mechLaserActive) {
        const lFwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
        if (currentMap && currentMap.trafficCars) {
          for (const tc of currentMap.trafficCars) {
            const toTc = tc.pos.clone().sub(physics.pos);
            const proj = toTc.dot(lFwd);
            if (proj > 2 && proj < 46) {
              const perp = toTc.clone().addScaledVector(lFwd, -proj);
              if (perp.length() < 3.6 && tc.knockTimer <= 0.2) {
                tc.knockTimer = 3.2;
                tc.knockVel.copy(lFwd).multiplyScalar(42);
                tc.knockSpin = (Math.random() > 0.5 ? 1 : -1) * 9;
                particles.emitCrashBurst(tc.pos, new THREE.Vector3(0, 1, 0), 0.75, false);
                audio.playConeHit();
              }
            }
          }
        }
        if (currentMap && currentMap.destructibles) {
          for (const d of currentMap.destructibles) {
            if (d.hit) continue;
            const toD = d.mesh.position.clone().sub(physics.pos);
            const proj = toD.dot(lFwd);
            if (proj > 1.5 && proj < 46) {
              const perp = toD.clone().addScaledVector(lFwd, -proj);
              if (perp.length() < 3.2) {
                d.hit = true;
                d.respawnTimer = 14;
                d.vel.copy(lFwd).multiplyScalar(32);
                d.vel.y = 14;
                d.angVel.set(10, 10, 10);
                particles.emitCrashBurst(d.mesh.position, new THREE.Vector3(0, 1, 0), 0.5, false);
              }
            }
          }
        }
      }

      const wheelWorld = carModel.getWheelWorldPositions();
      // 🔥 Standing Burnout White + Black Tire Smoke (Brake + Accel held together: car stopped, rear wheels spinning — skipped on RailCube so ZERO white smoke!)
      if (physics.burnoutActive && carModel.carType !== 'railcube' && !physics.airborne && !physics.flying && wheelWorld.length >= 2) {
        const rearWheels = wheelWorld.slice(Math.floor(wheelWorld.length / 2));
        particles.emitBurnoutSmoke(dt, rearWheels);
      }
      const onWater = !!((typeof currentMap.isInWater === 'function' && currentMap.isInWater(physics.pos.x, physics.pos.z)) || carModel.carType === 'yacht');
      const isMonsterWader =
        carModel.carType === 'cybermonster' ||
        carModel.carType === 'megamonster' ||
        carModel.carType === 'customcube' ||
        carModel.carType === 'militarycube' ||
        carModel.carType === 'monsterbus' ||
        carModel.carType === 'trackedbus' ||
        carModel.carType === 'rectmonster' ||
        carModel.carType === 'rainbowtruck' ||
        carModel.carType === 'monsterbike';
      if (onWater) {
        particles.emitWaterWake(dt, wheelWorld, physics.vel, physics.speed, !physics.airborne && !physics.flying, isMonsterWader);
        if (
          !physics.airborne &&
          !physics.flying &&
          (carModel.carType === 'customcube' || carModel.carType === 'militarycube' || carModel.carType === 'megamonster')
        ) {
          const rearWakeFwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
          const rearWakeRight = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
          const rearBack = rearWakeFwd.clone().negate();
          const rearL = physics.pos.clone().addScaledVector(rearBack, 4.4).addScaledVector(rearWakeRight, -1.65);
          const rearR = physics.pos.clone().addScaledVector(rearBack, 4.4).addScaledVector(rearWakeRight, 1.65);
          const rearMid = physics.pos.clone().addScaledVector(rearBack, 4.6);
          particles.emitRearWaterJetSpray(dt, [rearL, rearMid, rearR], physics.vel, rearWakeFwd, physics.speed);
        }
      } else if (isRaining && !inRVInterior && !physics.airborne && !physics.flying && physics.speed > 4) {
        // 🌧️ Wet-Road Tire Water Spray when driving in the rain!
        particles.emitWaterWake(dt, wheelWorld, physics.vel, physics.speed, true, isMonsterWader);
      } else if (currentMap.isSnowMountain || currentMap.isEgypt || currentMap.isMountain || currentMap.isMonsterArena || currentMap.isJunkyard || currentMap.isOcean) {
        const isGroundedNow = !physics.airborne && !physics.flying && !physics.jetMode;
        const movingOrPivot = physics.speed > 2.2 || (carModel.carType === 'railcube' && Math.abs(physics.yawRate) > 0.3);
        if (isGroundedNow && movingOrPivot) {
          let surfaceType = null;
          if (currentMap.isSnowMountain) {
            const onConcreteSkatePark =
              Math.abs(physics.pos.x) <= 14.5 &&
              physics.pos.z >= -32.5 &&
              physics.pos.z <= -11.5;
            if (onConcreteSkatePark) {
              // Concrete skate park floor — ZERO snow or ice kicked up behind caterpillar tracks!
              surfaceType = null;
            } else {
              // Steep rocky alpine slopes kick up ROCK chips; actual snow & ice rink kick up SNOW piles!
              const h0 = currentMap.getTerrainHeightAt(physics.pos.x, physics.pos.z);
              const hx = currentMap.getTerrainHeightAt(physics.pos.x + 2.5, physics.pos.z);
              const hz = currentMap.getTerrainHeightAt(physics.pos.x, physics.pos.z + 2.5);
              const slope = Math.hypot(hx - h0, hz - h0) / 2.5;
              surfaceType = slope > 0.36 ? 'rock' : 'snow';
            }
          } else if (currentMap.isEgypt || currentMap.isOcean || currentMap.isMonsterArena) {
            surfaceType = 'sand';
          } else if (currentMap.isMountain || currentMap.isJunkyard) {
            surfaceType = 'rock';
          }
          if (surfaceType) {
            // For RailCube on Snow/Rock/Sand, blast extra-visible plumes right behind the BACK of the twin caterpillar tracks!
            const sprayOrigin =
              carModel.carType === 'railcube'
                ? [
                    new THREE.Vector3(-1.28, 0.38, -2.55).applyMatrix4(carModel.root.matrixWorld),
                    new THREE.Vector3(1.28, 0.38, -2.55).applyMatrix4(carModel.root.matrixWorld),
                    new THREE.Vector3(0, 0.32, -2.65).applyMatrix4(carModel.root.matrixWorld),
                  ]
                : wheelWorld;
            particles.emitTerrainTrackSpray(dt, sprayOrigin, physics.vel, Math.max(physics.speed, Math.abs(physics.yawRate) * 8) * (carModel.carType === 'railcube' ? 1.5 : 1.0), surfaceType, true);
          }
        }
        // ⚡⛷️ METAL SKI PLASMA SPARKS streaming straight out the back of the Rail Cube's twin chrome metal skis!
        if (carModel.carType === 'railcube' && physics.railCubeSkiMode && physics.speed > 1.2) {
          const skiRearTips = [
            new THREE.Vector3(-1.48, 0.22, -3.28).applyMatrix4(carModel.root.matrixWorld),
            new THREE.Vector3(1.48, 0.22, -3.28).applyMatrix4(carModel.root.matrixWorld),
          ];
          const skiFwd = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
          particles.emitUnderbodyFlames(dt, skiRearTips, physics.vel, skiFwd, true);
          if (Math.random() < dt * 24 && typeof particles.emitSparks === 'function') {
            particles.emitSparks(skiRearTips[0], 3);
            particles.emitSparks(skiRearTips[1], 3);
          }
        }
        if (currentMap.isEgypt || currentMap.isMonsterArena) {
          particles.emitSandRoosterTail(dt, wheelWorld, physics.vel, physics.speed, !physics.airborne && !physics.flying);
        }
      }
      // 💨 Realistic Volumetric Tire Smoke: Drift, Standing Burnout (W+Space), Hard Launch, Hard Braking & Sharp Cornering!
      const isGroundedRoad = !onWater && !physics.airborne && !physics.flying && !physics.jetMode;
      const isStandingBurnout = isGroundedRoad && input.up && physics.handbrake;
      const isHardBraking = isGroundedRoad && (physics.braking || input.brakeQ || physics.handbrake) && physics.speed > 6.5;
      const isLaunchWheelspin = isGroundedRoad && physics.throttle > 0.45 && (physics.speed < 28 || physics.boosting);
      const isF1NoDriftCar = carModel.carType === 'f1car' || carModel.carType === 'onewheelcube';
      const isHardCornering = isGroundedRoad && !isF1NoDriftCar && Math.abs(physics.steerAngle) > 0.24 && physics.speed > 13;
      let tireSmokeIntensity = 0;
      if (isGroundedRoad && carModel.carType !== 'railcube' && carModel.carType !== 'onewheelcube') {
        if (groundedDrift) tireSmokeIntensity = Math.max(tireSmokeIntensity, 0.35 + physics.driftIntensity * 0.35);
        if (isStandingBurnout) tireSmokeIntensity = Math.max(tireSmokeIntensity, 0.65);
        if (isHardBraking) tireSmokeIntensity = Math.max(tireSmokeIntensity, Math.min(0.5, 0.22 + physics.speed * 0.008));
        if (isLaunchWheelspin && physics.speed < 12) {
          tireSmokeIntensity = Math.max(tireSmokeIntensity, 0.25);
        }
        if (isHardCornering) tireSmokeIntensity = Math.max(tireSmokeIntensity, 0.2 + Math.min(0.25, Math.abs(physics.steerAngle) * 0.3));
      }
      const tireDustTint = !!(physics.offroadMode || currentMap.isEgypt || currentMap.isMountain || currentMap.isMonsterArena);
      particles.emitDriftEffects(dt, wheelWorld, physics.vel, physics.driftIntensity, !onWater && groundedDrift, {
        tireSmokeIntensity,
        laySkidMarks: isHardBraking || isStandingBurnout || groundedDrift,
        groundY: physics.pos.y,
        sizeScale: isMonsterWader ? 1.15 : 0.95,
        dustTint: tireDustTint,
      });
      particles.emitEngineDamage(dt, carModel.getEngineWorldPos(), physics.vel, carModel.health.engine);

      if (events.drift180) {
        totalScore += 500;
        audio.playCoinEarn();
        showToast('↩️🔥 180° 드리프트 성공!! (+500점)');
      }
      if (events.drift360) {
        totalScore += 1200;
        audio.playCoinEarn();
        showToast('🌀🔥 360° 풀 스핀 드리프트 성공!! (+1,200점)');
      }
      // ☀️🌙 FLAT SOLAR 6-WHEEL CAR: 10-Second No-Sun Battery Drain -> Sleep Mode until Next Sunrise!
      if (carModel.carType === 'flatsolar' && !isWalking) {
        const isIndoorNoSun = activeWorld === 'house' || activeWorld === 'jetinterior' || activeWorld === 'mall';
        const hasSunNow = !isIndoorNoSun && timeModes[timeIdx] !== 'night';
        if (!hasSunNow) {
          physics.fuel = Math.max(0, physics.fuel - dt * 10.0); // Exact 10 seconds from 100% -> 0% with no sun!
          if (physics.fuel <= 0.05) {
            physics.fuel = 0;
            physics.engineOff = true;
            if (!flatSolarSleeping) {
              flatSolarSleeping = true;
              audio.playConeHit();
              showToast('🌙💤 태양 없음 10초 경과 → 배터리 0% 슬립 모드! 다음 해가 뜰 때까지 기다리세요!');
            }
          }
        } else {
          if (flatSolarSleeping) {
            flatSolarSleeping = false;
            physics.engineOff = false;
            audio.playBoostPad();
            showToast('🌅☀️ 해가 떴습니다!! 태양광 배터리 충전 시작 — 슬립 모드 해제!');
          }
          physics.fuel = Math.min(100, physics.fuel + dt * 25.0);
        }
      } else if (flatSolarSleeping) {
        flatSolarSleeping = false;
      }

      const fwdDir = new THREE.Vector3(Math.sin(physics.yaw), 0, Math.cos(physics.yaw));
      // 🌿 Riding Lawnmower: Spray fresh green grass clippings ONLY when driving on actual GREEN GRASS (zero green on asphalt/sand/snow/water/indoors)!
      if (carModel.carType === 'lawnmower' && !physics.engineOff && !physics.airborne && !physics.flying && !physics.jetMode && !onWater && physics.speed > 1.2) {
        let onGreenGrass = false;
        const px = physics.pos.x;
        const pz = physics.pos.z;
        const py = physics.pos.y;
        if (activeWorld === 'village') {
          onGreenGrass =
            Math.abs(((px % 120) + 180) % 120 - 60) < 42 &&
            Math.abs(((pz % 120) + 180) % 120 - 60) < 42;
        } else if (activeWorld === 'housevillage') {
          const onHvRoad =
            Math.abs(pz) <= 12.0 ||
            (px > 60 && (Math.abs(pz + 105) <= 10.0 || Math.abs(pz - 105) <= 10.0)) ||
            Math.abs(px - 120) <= 11.0 ||
            Math.abs(px - 225) <= 11.0;
          onGreenGrass = !onHvRoad && py < 1.5;
        } else if (activeWorld === 'monsterpark') {
          onGreenGrass = py < 1.2;
        } else if (activeWorld === 'rainforest') {
          onGreenGrass = !onWater;
        } else if (activeWorld === 'mountain') {
          onGreenGrass = py < 18;
        } else if (activeWorld === 'military' || activeWorld === 'mountainwar') {
          onGreenGrass = py < 16;
        } else if (activeWorld === 'driftpark') {
          onGreenGrass = Math.max(Math.abs(px), Math.abs(pz)) > 225;
        } else if (
          activeWorld === 'seoul' ||
          activeWorld === 'highway' ||
          activeWorld === 'widehighway' ||
          activeWorld === 'racetrack' ||
          activeWorld === 'f1circuit' ||
          activeWorld === 'dragstrip'
        ) {
          const s = physics.currentSample;
          if (s && typeof s.lateral === 'number') {
            const roadLim = Math.max(Math.abs(s.leftLimit || 16), Math.abs(s.rightLimit || 16));
            onGreenGrass = Math.abs(s.lateral) > roadLim + 2.0 && py < 2.2;
          }
        }
        if (onGreenGrass) {
          const rightDirLm = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
          const chutePos = physics.pos.clone().addScaledVector(rightDirLm, 1.02);
          chutePos.y += 0.26;
          particles.emitGrassClippings(dt, chutePos, rightDirLm, physics.vel, physics.speed);
        }
      }
      const exhaustPos = carModel.getExhaustWorldPositions();
      particles.emitNitroTrail(dt, exhaustPos, physics.vel, fwdDir, physics.boosting || physics.flying);

      // 🌧️💨 Hot Jet Engine / Afterburner Rain-Steam (수증기!) when rain hits jet engines!
      const hasHotJetEngine =
        physics.jetMode ||
        carModel.carType === 'customjet' ||
        carModel.carType === 'thrustssc' ||
        carModel.carType === 'hovercar' ||
        physics.boosting;
      if (isRaining && !inRVInterior && hasHotJetEngine) {
        particles.emitRainSteam(dt, exhaustPos, physics.vel);
      }

      // 💙🔥 [7] Blue Plasma Jet Engine Fire Particle Stream (works on ALL Fighter Jets, Private Jet & Jet Cyber i8!)
      if (jetBlueFire && (physics.jetMode || carModel.carType === 'customjet')) {
        particles.emitUnderbodyFlames(dt, exhaustPos, physics.vel, fwdDir, true);
      }

      // 🚌 BLUE BUS PASSENGER TRANSPORT MINI-GAME LOOP!
      if (activeWorld === 'busminigame' && !isWalking) {
        const bmRes = busMinigameMap.updateMission(dt, physics.pos, physics.speed);
        if (bmRes) {
          if (bmRes.type === 'pickup') {
            audio.playBoostPad();
            showToast(`🚌 ${bmRes.count} Passengers Boarded at ${bmRes.fromName}!! Transport them to ${bmRes.toName} (Follow the GOLD light beam!)`);
          } else if (bmRes.type === 'dropoff') {
            addCoins(bmRes.reward);
            totalScore += 500;
            elTotalScore.textContent = totalScore.toLocaleString();
            audio.playCashRegister();
            particles.emitCarWashBubbles(physics.pos);
            showToast(`🎉 Delivered ${bmRes.count} Passengers! +${bmRes.reward} 🪙 (Trips: ${bmRes.trips} · Total: ${bmRes.totalTransported}) → Next pickup: ${bmRes.nextName}!`);
          }
        }
      }

      // 🖤🔥 Monster Bus: [7] Underbody Flames, [9] Collect Smoke into Tank, [8] Release Mega Smoke Blast (REAR + BOTH SIDES!), or Normal Pitch-Black Coal Smoke!
      // Note: Jet Cyber i8 (customjet) is a FUEL ENGINE (not electric!) so it emits real exhaust smoke & fumes!
      const isElectric = ['tesla', 'cybermonster', 'cybertruck', 'airportcart', 'drone', 'hovercar', 'indoorquad', 'solarcar', 'flatsolar'].includes(carModel.carType);
      const isMonsterBusDriving = (carModel.carType === 'monsterbus' || carModel.carType === 'trackedbus') && !physics.jetMode;
      // 💨 Exhaust smoke from exhaust pipes & stacks (ZERO exhaust when Engine is OFF with [M], OR while [9] Storing Exhaust Inside Engine!)
      if (!physics.engineOff && !isElectric && !isMonsterBusDriving && !physics.jetMode && !inRVInterior) {
        const exThrottle = physics.boosting ? 1.0 : input.up ? 0.75 : Math.abs(physics.speed) > 2 ? 0.45 : 0.22;
        if (engineSmokeCollecting) {
          // Quietly store exhaust inside the engine — ZERO smoke comes out while charging!
          const prevFull = engineSmokeTank >= 100;
          engineSmokeTank = Math.min(100, engineSmokeTank + dt * 22);
          if (!prevFull && engineSmokeTank >= 100) {
            audio.playCoinEarn();
            showToast('🖤💯 Engine 100% full of stored exhaust!! Press [9] again to SPREAD it everywhere!');
          }
        } else if (engineSmokeSpreading && engineSmokeTank > 0) {
          engineSmokeTank = Math.max(0, engineSmokeTank - dt * 24);
          const power = 1.05;
          const rightDirSp = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
          const spreadRear = fwdDir.clone();
          const spreadLeft = rightDirSp.clone();
          const spreadRight = rightDirSp.clone().negate();
          const spreadDiagL = fwdDir.clone().add(rightDirSp).normalize();
          const spreadDiagR = fwdDir.clone().sub(rightDirSp).normalize();
          particles.emitMegaSmokeBlast(dt, exhaustPos, physics.vel, spreadRear, power);
          particles.emitMegaSmokeBlast(dt, exhaustPos, physics.vel, spreadLeft, power * 0.9);
          particles.emitMegaSmokeBlast(dt, exhaustPos, physics.vel, spreadRight, power * 0.9);
          particles.emitMegaSmokeBlast(dt, exhaustPos, physics.vel, spreadDiagL, power * 0.8);
          particles.emitMegaSmokeBlast(dt, exhaustPos, physics.vel, spreadDiagR, power * 0.8);
          // 💨😵‍💫 Blinds & freezes thieves caught in the exhaust cloud for 10 full seconds!
          if (thiefSystem && thiefSystem.active) {
            const bEv = thiefSystem.blindByExhaust(exhaustPos, 30);
            if (bEv) {
              audio.playCoinEarn();
              showToast(bEv.msg);
            }
          }
          if (engineSmokeTank <= 0) {
            engineSmokeSpreading = false;
            showToast('💨 All stored engine exhaust has finished spreading!');
          }
        } else if (carModel.carType === 'railcube') {
          // 💨 Match the Rolls-Royce Phantom's exact refined exhaust amount (ONLY for Off-Road Rail Cube Car!)
          particles.emitLightExhaustSmoke(dt, exhaustPos, physics.vel, fwdDir, exThrottle);
          if (thiefSystem && thiefSystem.active && (physics.throttle > 0.1 || physics.speed > 1.5)) {
            const bEv = thiefSystem.blindByExhaust(exhaustPos, 13.5);
            if (bEv) {
              audio.playCoinEarn();
              showToast(bEv.msg);
            }
          }
        } else if (carModel.carType === 'railsynth' || carModel.carType === 'railsynthpure') {
          // 💨 Wrist Rail Synthwave & Rail Synthwave Pure: Quad bottom-rear exhausts pumping thick smoke!
          particles.emitExhaustFumes(dt, exhaustPos, physics.vel, fwdDir, Math.max(0.75, exThrottle), false, false);
          particles.emitLightExhaustSmoke(dt, exhaustPos, physics.vel, fwdDir, Math.max(0.8, exThrottle));
          // 🔫 Live Rapid-Fire Normal Front-Middle Gun when holding [8] on Rail Synthwave Flame Bot!
          if (carModel.carType === 'railsynthpure' && input.key8 && !physics.jetMode) {
            rearGunCooldown -= dt;
            if (rearGunCooldown <= 0) {
              rearGunCooldown = 0.095;
              const shootDirG = fwdDir.clone().normalize();
              const muzzlePos = physics.pos.clone().addScaledVector(shootDirG, 3.36);
              muzzlePos.y += 0.86;
              const bMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.065, 0.065, 0.72, 6),
                new THREE.MeshBasicMaterial({ color: '#fef08a' })
              );
              bMesh.position.copy(muzzlePos);
              bMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shootDirG);
              scene.add(bMesh);
              rearGunBullets.push({
                mesh: bMesh,
                pos: muzzlePos.clone(),
                vel: shootDirG.clone().multiplyScalar(125),
                life: 1.4,
              });
              if (typeof particles.emitSparks === 'function') particles.emitSparks(muzzlePos, 4);
              audio.playConeHit();
            }
          } else {
            rearGunCooldown = 0;
          }
          // 🔥🔫 Live Continuous Twin Rear-Edge Flame Guns when holding [9] on Rail Synthwave Pure!
          if (carModel.carType === 'railsynthpure' && input.key9 && !physics.jetMode) {
            const sideDirFg = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
            const backDirFg = fwdDir.clone().negate();
            const gunL = physics.pos.clone().addScaledVector(backDirFg, 3.05).addScaledVector(sideDirFg, -1.12);
            const gunR = physics.pos.clone().addScaledVector(backDirFg, 3.05).addScaledVector(sideDirFg, 1.12);
            gunL.y += 0.9;
            gunR.y += 0.9;
            if (typeof particles.emitUnderbodyFlames === 'function') {
              particles.emitUnderbodyFlames(dt * 2.2, [gunL, gunR], physics.vel, backDirFg, false);
            }
            if (Math.random() < dt * 20 && typeof particles.emitSparks === 'function') {
              particles.emitSparks(gunL, 4);
              particles.emitSparks(gunR, 4);
            }
            const flameZone = physics.pos.clone().addScaledVector(backDirFg, 9.5);
            if (currentMap && Array.isArray(currentMap.trafficCars)) {
              for (const tc of currentMap.trafficCars) {
                if (!tc || !tc.pos || tc.crushed || tc._synthLaunch) continue;
                const rel = tc.pos.clone().sub(physics.pos);
                const bd = rel.dot(backDirFg);
                const sd = Math.abs(rel.x * fwdDir.z - rel.z * fwdDir.x);
                if (bd > 1.2 && bd < 18 && sd < 5.5) {
                  tc._synthLaunch = {
                    vx: backDirFg.x * 22 + (Math.random() - 0.5) * 5,
                    vy: 20 + Math.random() * 6,
                    vz: backDirFg.z * 22 + (Math.random() - 0.5) * 5,
                    pitchVel: 9,
                    rollVel: 7,
                    yawVel: 6,
                    floorY: tc.pos.y,
                    lastX: tc.pos.x,
                    lastZ: tc.pos.z,
                    crashed: false,
                  };
                  tc.knockTimer = 7.5;
                  tc.knockVel.set(0, 0, 0);
                  tc.knockSpin = 0;
                  audio.playCrash(0.85, true);
                  particles.emitCrashBurst(tc.pos, new THREE.Vector3(0, 1, 0), 0.95, true);
                }
              }
            }
            if (activeWorld === 'rainforest' && rainforestMap) {
              const rfBurn = rainforestMap.checkDestroyables(flameZone, 45, true, 2.2);
              rfBurn.forEach((ev) => {
                particles.emitCrashBurst(ev.pos, new THREE.Vector3(0, 1, 0), 0.85, true);
                addCoins(25);
              });
            }
            if (thiefSystem && thiefSystem.active) {
              const sEv = thiefSystem.sliceBySynthwave(flameZone, true);
              if (sEv) {
                spawnSlicedHalves(sEv.pos, sEv.color, sEv.isPlane);
                addCoins(sEv.reward);
                showToast('🔥🔫 도둑 차량을 후방 화염방사기로 완파!! (+500 🪙)');
              }
            }
          }
        } else {
          particles.emitLightExhaustSmoke(dt, exhaustPos, physics.vel, fwdDir, exThrottle);
          if (thiefSystem && thiefSystem.active && physics.throttle > 0.15) {
            const bEv = thiefSystem.blindByExhaust(exhaustPos, 11.0);
            if (bEv) {
              audio.playCoinEarn();
              showToast(bEv.msg);
            }
          }
        }
      }

      if (isMonsterBusDriving && !physics.engineOff) {
        const rightDir = new THREE.Vector3(Math.cos(physics.yaw), 0, -Math.sin(physics.yaw));
        const sideLeftPos = physics.pos.clone().addScaledVector(rightDir, -2.15).addScaledVector(fwdDir, -1.2);
        sideLeftPos.y += 1.65;
        const sideRightPos = physics.pos.clone().addScaledVector(rightDir, 2.15).addScaledVector(fwdDir, -1.2);
        sideRightPos.y += 1.65;
        const sideLeftFlow = rightDir.clone(); // emitExhaustFumes emits opposite to passed dir -> pushes LEFT (-rightDir)!
        const sideRightFlow = rightDir.clone().negate(); // pushes RIGHT (+rightDir)!

        if (busSmokeCollecting) {
          // Quietly store exhaust smoke INSIDE the bus — ZERO outside particles or black dots!
          const prevPct = Math.floor(busSmokeTank / 25);
          busSmokeTank = Math.min(100, busSmokeTank + dt * 14);
          const nowPct = Math.floor(busSmokeTank / 25);
          if (nowPct === 4 && prevPct < 4) {
            audio.playCoinEarn();
            showToast('🖤💯 버스 안에 매연 100% 저장 완료!! [8] 버튼을 눌러 뒤와 양옆으로 매연을 방출하세요!');
          }
        } else if (busSmokeReleasing && busSmokeTank > 0) {
          busSmokeTank = Math.max(0, busSmokeTank - dt * 18);
          // Heavy Black Smoke pouring out BOTH Rear AND Left/Right Sides!
          particles.emitMegaSmokeBlast(dt, exhaustPos, physics.vel, fwdDir, busSmokeReleasePower);
          particles.emitMegaSmokeBlast(dt, sideLeftPos, physics.vel, sideLeftFlow, busSmokeReleasePower * 0.85);
          particles.emitMegaSmokeBlast(dt, sideRightPos, physics.vel, sideRightFlow, busSmokeReleasePower * 0.85);
          if (thiefSystem && thiefSystem.active) {
            const bEv = thiefSystem.blindByExhaust(exhaustPos, 30);
            if (bEv) {
              audio.playCoinEarn();
              showToast(bEv.msg);
            }
          }
          if (busSmokeTank <= 0) {
            busSmokeReleasing = false;
            showToast('🖤 버스 안에 저장해 둔 매연을 모두 방출했습니다!');
          }
        } else {
          // Dual Heavy Black Diesel Smoke: BOTH Rear AND Left/Right Side Exhausts!
          const th = Math.max(0.85, physics.throttle);
          particles.emitExhaustFumes(dt, exhaustPos, physics.vel, fwdDir, th, true, true);
          particles.emitExhaustFumes(dt, sideLeftPos, physics.vel, sideLeftFlow, th, true, true);
          particles.emitExhaustFumes(dt, sideRightPos, physics.vel, sideRightFlow, th, true, true);
        }

        if (busUnderbodyFire || busBlueFire) {
          particles.emitUnderbodyFlames(dt, exhaustPos, physics.vel, fwdDir, busBlueFire);
        }

        // 🚌 MONSTER BUS PASSENGER BOARDING ANYWHERE WHEN STOPPED (outside Blue Bus Mini-Game which has its own 4-station transport mission!)
        if (activeWorld !== 'busminigame' && !physics.flying && !physics.airborne && physics.speed < 1.8) {
          busStopBoardTimer += dt;
          if (busStopBoardTimer >= 0.85 && physics.pos.distanceTo(busStopLastBoardPos) > 18) {
            busStopLastBoardPos.copy(physics.pos);
            busStopBoardTimer = 0;
            const doorPos = physics.pos.clone().addScaledVector(rightDir, 2.2).addScaledVector(fwdDir, 1.5);
            const colors = ['#ef4444', '#38bdf8', '#facc15', '#22c55e', '#a855f7'];
            const count = 3;
            for (let k = 0; k < count; k++) {
              const pMesh = new THREE.Group();
              const b = new THREE.Mesh(
                new THREE.CylinderGeometry(0.24, 0.3, 1.05, 8),
                new THREE.MeshStandardMaterial({ color: colors[(busPassengerCount + k) % colors.length] })
              );
              b.position.y = 0.65;
              const h = new THREE.Mesh(
                new THREE.SphereGeometry(0.22, 8, 8),
                new THREE.MeshStandardMaterial({ color: '#fed7aa' })
              );
              h.position.y = 1.38;
              pMesh.add(b, h);
              const startPos = doorPos.clone().addScaledVector(rightDir, 4.5 + k * 1.4).addScaledVector(fwdDir, (k - 1) * 1.1);
              startPos.y = physics.pos.y;
              pMesh.position.copy(startPos);
              scene.add(pMesh);
              busBoardingNpcs.push({ mesh: pMesh, start: startPos, target: doorPos.clone(), t: 0 });
            }
            busPassengerCount += count;
            addCoins(120);
            audio.playCoinEarn();
            showToast(`🚌 승객 ${count}명이 거대 몬스터 버스에 탑승했습니다!! (총 ${busPassengerCount}명 탑승 중 · +120 🪙)`);
          }
        } else {
          busStopBoardTimer = 0;
        }
      } else if (!physics.engineOff && !engineSmokeCollecting && !isElectric && !physics.jetMode && !physics.boosting) {
        const isHeavyDiesel = ['tank', 'excavator', 'dumptruck', 'hauler', 'rv'].includes(carModel.carType);
        particles.emitExhaustFumes(dt, exhaustPos, physics.vel, fwdDir, physics.throttle, isHeavyDiesel, false);
      }

      // Animate walking passengers boarding the Monster Bus door!
      for (let i = busBoardingNpcs.length - 1; i >= 0; i--) {
        const bn = busBoardingNpcs[i];
        bn.t += dt * 0.95;
        if (bn.t >= 1) {
          scene.remove(bn.mesh);
          busBoardingNpcs.splice(i, 1);
        } else {
          bn.mesh.position.lerpVectors(bn.start, bn.target, bn.t);
          bn.mesh.position.y = physics.pos.y + Math.abs(Math.sin(bn.t * Math.PI * 6)) * 0.16;
        }
      }

      // 🖤🔥 MONSTER BUS BLACK SMOKE CHARRING + [7] UNDERBODY FIRE + FLAMING BOOST LIQUID CAR MELTING!
      if (currentMap && currentMap.trafficCars) {
        const backDir = fwdDir.clone().negate();
        const isBlackSmokeBus = isMonsterBusDriving && !busSmokeCollecting;
        const isMegaRelease = isMonsterBusDriving && busSmokeReleasing && busSmokeTank > 0;

        // 1. 🖤 Pitch-Black Coal Smoke (or [8] Mega Release!) Chars Trailing Cars Solid Black!
        if ((isBlackSmokeBus && !physics.boosting) || isMegaRelease) {
          const maxRange = isMegaRelease ? 44 : 28;
          const maxWidth = isMegaRelease ? 11.5 : 5.2;
          for (const tc of currentMap.trafficCars) {
            if (tc.charred || tc.melted) continue;
            const toTc = tc.pos.clone().sub(physics.pos);
            const distBehind = toTc.dot(backDir);
            if (distBehind > 1.5 && distBehind < maxRange) {
              const perp = toTc.clone().addScaledVector(backDir, -distBehind);
              if (perp.length() < maxWidth) {
                tc.charred = true;
                if (typeof tc.speed === 'number') tc.speed *= 0.45;
                tc.mesh.traverse((ch) => {
                  if (ch.isMesh && ch.material && ch.material.color) {
                    ch.material = ch.material.clone();
                    ch.material.color.set('#07080c');
                    ch.material.roughness = 0.98;
                    ch.material.metalness = 0.04;
                    if (ch.material.emissive) {
                      ch.material.emissive.set('#000000');
                      ch.material.emissiveIntensity = 0;
                    }
                  }
                });
                totalScore += 150;
                addCoins(15);
                particles.emitExhaustFumes(0.18, [tc.pos.clone().add(new THREE.Vector3(0, 1.0, 0))], new THREE.Vector3(), fwdDir, 1.0, true, true);
                audio.playConeHit();
                showToast('🖤💨 몬스터 버스 매연을 마신 뒤차가 새까맣게 탔습니다!! +150 PTS · +15 🪙');
              }
            }
          }
        }

        // 2. 🔥💙 [6]/[7] Monster Bus Rear Flame Jet Melts Trailing Cars Behind the Bus!
        if (isMonsterBusDriving && (busUnderbodyFire || busBlueFire)) {
          for (const tc of currentMap.trafficCars) {
            if (tc.melted) continue;
            const toTc = tc.pos.clone().sub(physics.pos);
            const distBehind = toTc.dot(backDir);
            if (distBehind > 1.5 && distBehind < 24) {
              const perp = toTc.clone().addScaledVector(backDir, -distBehind);
              if (perp.length() < 5.0) {
                tc.melting = true;
                tc.melted = true;
                tc.meltProg = 0;
                tc.knockTimer = 999;
                tc.knockVel.set(0, 0, 0);
                tc.knockSpin = 0;
                totalScore += 250;
                addCoins(25);
                particles.emitCrashBurst(tc.pos, new THREE.Vector3(0, 1, 0), 0.7, false);
                audio.playConeHit();
                showToast('🔥💥 몬스터 버스 후방 불꽃에 닿은 뒤차가 녹아버렸습니다!! +250 PTS · +25 🪙');
              }
            }
          }
        }

        // 2. 🔥🫠 Flaming Boost Exhaust Melts Trailing Cars Like Liquid Metal!
        if (physics.boosting || physics.flying) {
          for (const tc of currentMap.trafficCars) {
            if (tc.melted) continue;
            const toTc = tc.pos.clone().sub(physics.pos);
            const distBehind = toTc.dot(backDir);
            if (distBehind > 1.8 && distBehind < 26) {
              const perp = toTc.clone().addScaledVector(backDir, -distBehind);
              if (perp.length() < 4.5) {
                tc.melting = true;
                tc.melted = true;
                tc.meltProg = 0;
                tc.knockTimer = 999;
                tc.knockVel.set(0, 0, 0);
                tc.knockSpin = 0;
                totalScore += 250;
                addCoins(25);
                particles.emitCrashBurst(tc.pos, new THREE.Vector3(0, 1, 0), 0.7, false);
                audio.playConeHit();
                showToast('🔥🫠 배기 불길에 닿은 뒤차가 액체처럼 녹아내렸습니다!! +250 PTS · +25 🪙');
              }
            }
          }
        }
        // Smoothly liquefy melting cars into flat glowing molten orange puddles!
        for (const tc of currentMap.trafficCars) {
          if (tc.melting && tc.meltProg < 1) {
            tc.meltProg = Math.min(1, tc.meltProg + dt * 1.15);
            const p = tc.meltProg;
            const sx = 1 + p * 0.95;
            const sy = Math.max(0.05, 1 - p * 0.95);
            const sz = 1 + p * 0.95;
            tc.mesh.scale.set(sx, sy, sz);
            if (!tc.meltTinted) {
              tc.meltTinted = true;
              tc.mesh.traverse((ch) => {
                if (ch.isMesh && ch.material && ch.material.color) {
                  ch.material = ch.material.clone();
                  ch.material.color.set('#f97316');
                  if (ch.material.emissive) {
                    ch.material.emissive.set('#ea580c');
                    ch.material.emissiveIntensity = 1.4;
                  }
                }
              });
            }
          }
        }
      }
      if (physics.jetMode) {
        particles.emitJetContrails(dt, carModel.getJetWingtipWorldPositions(), true, physics.speed);
      }

      audio.update({
        rpm: physics.rpm,
        engineOff: !!physics.engineOff,
        throttle: physics.burnoutActive ? 1.0 : physics.throttle,
        boosting: physics.boosting || physics.flying,
        isDrifting: (!currentMap.isOcean && groundedDrift) || !!physics.burnoutActive,
        driftIntensity: physics.burnoutActive ? 0.92 : physics.driftIntensity,
        speed: physics.burnoutActive ? 28 : physics.speed,
        engineHealth: carModel.health.engine,
      });

      const dispKmh = Math.round(physics.speedKmh);
      elSpeedVal.textContent = dispKmh.toLocaleString();
      elSpeedVal.style.fontSize = dispKmh >= 100000000 ? '18px' : dispKmh >= 1000000 ? '24px' : '';
      if (elSpeedUnit) {
        if (dispKmh >= 1070000000) {
          elSpeedUnit.textContent = '⚡ LIGHT SPEED (1.0c)';
        } else if (dispKmh >= 100000000) {
          elSpeedUnit.textContent = `${(dispKmh / 1079252848).toFixed(2)}c · KM/H`;
        } else {
          elSpeedUnit.textContent = physics.flying ? `ALT ${Math.round(physics.pos.y)}M` : 'KM/H';
        }
      }
      elGearVal.textContent = `${physics.gear}`;
      elRpmVal.textContent = `${Math.round(physics.rpm)}`;
      if (elRpmUnit) elRpmUnit.textContent = 'RPM';
      elRpmFill.style.width = `${Math.min(100, (physics.rpm / 8400) * 100)}%`;

      elNitroPct.textContent = `${Math.round(physics.nitro)}%`;
      elNitroFill.style.width = `${physics.nitro}%`;
      elNitroFill.classList.toggle('active', physics.boosting || physics.flying);

      elTotalScore.textContent = totalScore.toLocaleString();
      elBestDrift.textContent = bestDrift.toLocaleString();
      if (elDistanceKm) elDistanceKm.textContent = `${(totalDistanceMeters / 1000).toFixed(2)} KM`;

      if (physics.speedKmh > topSpeedKmh) {
        topSpeedKmh = physics.speedKmh;
        if (elTopSpeed) elTopSpeed.textContent = Math.round(topSpeedKmh).toLocaleString();
      }

      if (physics.currentSample) {
        elZoneName.textContent = physics.currentSample.zoneName;
        elZoneSub.textContent = physics.currentSample.zoneSub;
        elRouteNo.textContent = physics.currentSample.routeNo;
      }

      // Show glowing Rest Stop / Parking [Y] Car Swap prompt when inside Rest Stop or Parking Zone!
      elRestPrompt.classList.toggle('hidden', !physics.inRestStop);

      const speedLineIntensity = physics.boosting || physics.flying
        ? 1.0
        : THREE.MathUtils.clamp((physics.speedKmh - 175) / 110, 0, 0.65);
      if (speedLineIntensity > 0.01 || lastSpeedLineNonZero) {
        drawSpeedLines(speedLineIntensity);
        lastSpeedLineNonZero = speedLineIntensity > 0.01;
      }
      if (perfFrameCount % 3 === 0) drawMinimap();
    }

    // Update Sans 3D Pistol Bullets & Live Fuel HUD/Wire every frame!
    const bulletHits = sansChar.updateBullets(dt, currentMap, carModel, physics.pos, particles);
    if (bulletHits.length > 0) {
      for (const hit of bulletHits) {
        totalScore += 150;
        audio.playConeHit();
        if (hit.target === 'playerCar') {
          updateDamageHUD();
          showToast('🔫 샌즈 피스톨 명중! 내 차량에 탄흔 발생!');
        } else if (hit.target === 'boatSunk') {
          if (currentMap && currentMap.trafficCars) {
            for (const tc of currentMap.trafficCars) {
              if (tc.type === 'boat' && tc.pos && tc.pos.distanceTo(hit.pos) < (tc.radius || 3) + 4) {
                addBoatHullHoleAndFlood(tc);
                break;
              }
            }
          }
          totalScore += 500;
          addCoins(50);
          audio.playCrash(0.95, true);
          showToast('🔫⛵🌊 10 HOLES FLOODED — Water poured in and SANK the boat!! +500 PTS · +50 🪙');
        } else if (typeof hit.target === 'string' && hit.target.startsWith('boatHit:')) {
          const cnt = hit.target.split(':')[1];
          if (currentMap && currentMap.trafficCars) {
            for (const tc of currentMap.trafficCars) {
              if (tc.type === 'boat' && tc.pos && tc.pos.distanceTo(hit.pos) < (tc.radius || 3) + 4) {
                addBoatHullHoleAndFlood(tc);
                break;
              }
            }
          }
          audio.playConeHit();
          showToast(`🔫⛵🕳️ Hull Hole #${cnt}/10! Water is flooding into the boat!`);
        } else if (hit.target === 'traffic') {
          spawnCarGroundExplosion(hit.pos);
          particles.emitCrashBurst(hit.pos, new THREE.Vector3(0, 1, 0), 1.35, true);
          audio.playCrash(0.85, true);
          showToast('💥🚗 차량 명중! 지상 충돌 폭발!! +150 PTS');
        }
      }
      elTotalScore.textContent = totalScore.toLocaleString();
    }
    updateFuelHUD();
    updateLiveFuelWire(elapsed);
    updateVehicleCannonShells(dt);
    if (excavatorDigCooldown > 0) excavatorDigCooldown = Math.max(0, excavatorDigCooldown - dt);
    if (b2ToastCooldown > 0) b2ToastCooldown = Math.max(0, b2ToastCooldown - dt);
    // 🔫🔥 Custom 8-Wheel & Military Tracked Cube Shotgun Monster: continuous rapid-fire while driving when holding [Q], [G], [X], or Left-Click!
    if (
      !isWalking &&
      !physics.jetMode &&
      (carModel.carType === 'customcube' || carModel.carType === 'militarycube') &&
      (input.shootQ || input.keyG || mouseTriggerHeld) &&
      !shopOpen &&
      !inventoryOpen &&
      !driveThruOpen
    ) {
      fireVehicleTurretCannon();
    }

    // 🦇☢️ B-2 Spirit & B-52 Stratofortress Continuous Rapid Carpet Nuke Salvo (hold [1], [0], [G], or [X]!)
    if (
      !isWalking &&
      physics.jetMode &&
      (carModel.jetType === 'b2' || carModel.jetType === 'b52') &&
      !shopOpen &&
      !inventoryOpen &&
      !driveThruOpen
    ) {
      if (input.key0 && !input.key9) {
        fireNuclearMissile(true);
      } else if (input.key1 || input.keyG) {
        fireNuclearMissile(false);
      }
    }

    // Check 24H Convenience Store proximity prompt!
    const playerPosNow =
      airportCartMode && villageMap.airportCart
        ? villageMap.airportCart.pos
        : isWalking
          ? sansChar.pos
          : physics.pos;
    let nearStore = false;
    if (currentMap && currentMap.storeZones) {
      for (const st of currentMap.storeZones) {
        if (Math.hypot(playerPosNow.x - st.pos.x, playerPosNow.z - st.pos.z) < st.radius) {
          nearStore = true;
          break;
        }
      }
    }
    if (activeWorld === 'village' && villageMap.chunkStoreZones) {
      for (const st of villageMap.chunkStoreZones.values()) {
        if (Math.hypot(playerPosNow.x - st.pos.x, playerPosNow.z - st.pos.z) < st.radius) {
          nearStore = true;
          break;
        }
      }
    }
    if (activeWorld === 'highway' && physics.inRestStop) nearStore = true;
    if (elStorePrompt) elStorePrompt.classList.toggle('hidden', !nearStore || shopOpen || inRVInterior);

    // 🍔 Drive-Thru Order Computer ([SPACE]) + Walk-In Restaurant Counter + Forward Pickup Window!
    nearDriveThruZone =
      activeWorld === 'village' && typeof villageMap.getDriveThruNear === 'function'
        ? villageMap.getDriveThruNear(playerPosNow)
        : null;
    if (elDriveThruPrompt) {
      if (nearDriveThruZone && nearDriveThruZone.station === 'order') {
        elDriveThruPrompt.textContent = '📺 드라이브스루 주문 컴퓨터 도착! [SPACE] 키를 눌러 원하는 음식을 고르세요!';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (nearDriveThruZone && nearDriveThruZone.station === 'indoor') {
        elDriveThruPrompt.textContent = '🍔 맥드라이브 매장 카운터 도착! [SPACE] 키를 눌러 메뉴를 주문하세요!';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (nearDriveThruZone && nearDriveThruZone.station === 'pickup' && pendingDriveThruOrder) {
        const received = pendingDriveThruOrder;
        pendingDriveThruOrder = null;
        playerInventory[received.id] = (playerInventory[received.id] || 0) + 1;
        particles.emitCarWashBubbles(playerPosNow);
        audio.playCashRegister();
        showToast(`🎁 픽업 창구에서 [${received.icon} ${received.name}] 수령 완료!! [9+0] 눌러 인벤토리 열기!`);
        autoSaveGame();
        elDriveThruPrompt.classList.add('hidden');
      } else if (activeWorld === 'village' && airlinerMode) {
        elDriveThruPrompt.textContent = '✈️ 대형 여객기 조종 중!! [W] 가속 · [A/D] 선회 · [SPACE/Q] 이륙·상승 · [E] 하강 · [F] 하차';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (activeWorld === 'village' && !airlinerMode && villageMap.isNearBoardableAirliner(playerPosNow)) {
        const nearGate = villageMap.getNearestAirportGate(playerPosNow);
        const gLabel = nearGate ? `GATE ${nearGate.num}` : '게이트';
        elDriveThruPrompt.textContent = `✈️ ${gLabel} 대형 여객기 탑승구 도착!! [F], [SPACE], 또는 [E] 키를 눌러 바로 탑승하세요!`;
        elDriveThruPrompt.classList.remove('hidden');
      } else if (activeWorld === 'village' && isWalking && !airlinerMode && !airportCartMode && villageMap.isNearAirportCart(playerPosNow)) {
        elDriveThruPrompt.textContent = '♿🏥 공항 환자·교통약자용 전동 카트! [SPACE] 키를 눌러 탑승해 공항 내부를 편하게 이동하세요!';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (!isWalking && !physics.jetMode && (carModel.carType === 'customcube' || carModel.carType === 'militarycube')) {
        const label = carModel.carType === 'militarycube' ? '🪖🔫 밀리터리 무한궤도 큐브샷건!' : '🔫🔥 8륜 큐브샷건 몬스터!';
        const dblLabel = doubleOrangeBulletMode ? '🟠 [T] DOUBLE ON' : '[T] Double Bullets';
        elDriveThruPrompt.textContent = `${label} Hold [Q]/Click to fire · ${dblLabel} · [8/9] Left/Right · [6/7] Up/Down!`;
        elDriveThruPrompt.classList.remove('hidden');
      } else if (activeWorld === 'dragstrip') {
        elDriveThruPrompt.textContent = dragStripMap.getBannerText();
        elDriveThruPrompt.classList.remove('hidden');
      } else if (activeWorld === 'f1circuit') {
        elDriveThruPrompt.textContent = f1CircuitMap.getBannerText();
        elDriveThruPrompt.classList.remove('hidden');
      } else if (activeWorld === 'moon') {
        elDriveThruPrompt.textContent = '🌙 ZERO-GRAVITY MOON!! Hold [SPACE / Q] to float into space · [E] to drift down · Jump off lunar craters!';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (activeWorld === 'busminigame') {
        elDriveThruPrompt.textContent = busMinigameMap.getActivePromptText(playerPosNow);
        elDriveThruPrompt.classList.remove('hidden');
      } else if (!isWalking && !physics.flying && !physics.jetMode && carModel.carType === 'hauler') {
        elDriveThruPrompt.textContent = '🚛 몬스터 수송 트럭 적재 중! [E] 키를 눌러 경사로를 내리고 몬스터 트럭을 빼서 바로 탑승하세요!';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (
        parkedHauler &&
        parkedHauler.world === activeWorld &&
        !inRVInterior &&
        !inJetInterior &&
        Math.hypot(playerPosNow.x - parkedHauler.pos.x, playerPosNow.z - parkedHauler.pos.z) < 18
      ) {
        elDriveThruPrompt.textContent = '🚛 비어 있는 몬스터 수송 트럭 도착! [E] 키를 눌러 몬스터 트럭을 다시 적재하고 탑승하세요!';
        elDriveThruPrompt.classList.remove('hidden');
      } else if (pendingDriveThruOrder) {
        elDriveThruPrompt.textContent = `🪟 [${pendingDriveThruOrder.icon} ${pendingDriveThruOrder.name}] 주문 완료! 앞쪽 픽업 창구(황금 원)로 이동해서 아이템을 받으세요! ➡️`;
        elDriveThruPrompt.classList.remove('hidden');
      } else {
        elDriveThruPrompt.classList.add('hidden');
      }
    }

    if (parkedHauler && parkedHauler.mesh) {
      parkedHauler.mesh.visible = parkedHauler.world === activeWorld && !inRVInterior && !inJetInterior;
    }

    // Keep big driving vehicles outside House walls (Indoor 4-Wheel Quad IS allowed inside the 3-story house!)
    if (
      activeWorld === 'house' &&
      !isWalking &&
      !physics.flying &&
      carModel.carType !== 'indoorquad' &&
      houseMap.isInsideHouseBuilding(physics.pos.x, physics.pos.z)
    ) {
      physics.pos.z = 13.5;
      physics.vel.multiplyScalar(-0.3);
      physics._syncTransform();
      showToast('🏠 일반 차량은 실외 마당 전용! 집 안에서는 [🛵 실내용 4륜 오토바이]나 [F] 도보로 다니세요!');
    }

    // Emit cozy rising Campfire & Indoor Fireplace smoke in the House Map!
    if (activeWorld === 'house') {
      particles.emitCampfireSmoke(dt, houseMap.campfirePos);
      particles.emitCampfireSmoke(dt, new THREE.Vector3(-7.2, 0.35, -5.2));
    }

    // House Map: Interactive Mini-Fridge Snack Grab & Custom 3D Printer in My Room!
    if (snackFridgeCooldown > 0) snackFridgeCooldown -= dt;
    if (activeWorld === 'house' && isWalking) {
      if (snackFridgeCooldown <= 0) {
        const df = Math.hypot(sansChar.pos.x - houseMap.miniFridgePos.x, sansChar.pos.z - houseMap.miniFridgePos.z);
        if (df < 3.8 && sansChar.pos.y < 4.0) {
          snackFridgeCooldown = 6.0;
          sansChar.speedBuffTimer = 25;
          addCoins(20);
          audio.playCashRegister();
          autoSaveGame();
          showToast('🍓 내 방 미니 냉장고에서 시원한 간식을 꺼내 먹었습니다! 초고속 대시 + 🪙 20!');
        }
        // 🍽️ 2F Dining Table & Snack Bar Meal Eating!
        if (houseMap.food2FPos && sansChar.pos.y >= 4.5 && sansChar.pos.y < 10.0) {
          const df2 = Math.hypot(sansChar.pos.x - houseMap.food2FPos.x, sansChar.pos.z - houseMap.food2FPos.z);
          if (df2 < 5.2) {
            snackFridgeCooldown = 5.0;
            sansChar.speedBuffTimer = 30;
            addCoins(25);
            audio.playCashRegister();
            autoSaveGame();
            const meals = [
              '🍚 2층 식탁에서 따끈한 밥과 김치찌개를 맛있게 먹었습니다! 체력·스피드 UP! ⚡ +25 🪙',
              '🍕 2층 식탁에서 페퍼로니 피자와 🍔 치즈버거를 먹었습니다! 초고속 파워 UP! ⚡ +25 🪙',
              '🍰 2층 간식 바에서 딸기 케이크 · 🍩 도넛 · 과자를 맛있게 먹었습니다! ⚡ +25 🪙',
            ];
            showToast(meals[Math.floor(Math.random() * meals.length)]);
          }
        }
      }
      // 🚨 Continuous Security Alarm Beep ("삐-삐-삐!") while wrong password alarm is active!
      if (securityAlarmTimer > 0) {
        securityAlarmTimer -= dt;
        securityBeepAccum += dt;
        if (securityBeepAccum >= 0.34) {
          securityBeepAccum = 0;
          audio.playSecurityBeep();
          if (impactFlash) {
            impactFlash.style.opacity = '0.32';
            setTimeout(() => {
              impactFlash.style.opacity = '0';
            }, 130);
          }
        }
        if (securityAlarmTimer <= 0) {
          houseMap.escDoorAlarm = false;
          houseMap.door3FAlarm = false;
        }
      }

      // 🔐 3F Treasure Room Entrance Security Door (Password: 0000!)
      if (houseMap.door3FPos && !houseMap.door3FOpen && sansChar.pos.y >= 10.0) {
        const d3 = Math.hypot(sansChar.pos.x - houseMap.door3FPos.x, sansChar.pos.z - houseMap.door3FPos.z);
        // Keep character on the 3F safety landing deck until the 3F security door is unlocked!
        if (sansChar.pos.x > -23.4 && sansChar.pos.x < -21.2 && sansChar.pos.z >= -16.0 && sansChar.pos.z <= -2.5) {
          sansChar.pos.x = -23.5;
        }
        if (d3 < 4.5 && !door3FAutoPrompted && !vaultOpen) {
          door3FAutoPrompted = true;
          toggleVaultModal(true, 'door3f');
        } else if (d3 > 6.8) {
          door3FAutoPrompted = false;
        }
      }

      // 🔐 1F Escalator Security Gate (Password: 0000!) — blocks entry & pops up keypad until unlocked!
      if (houseMap.escDoorPos && !houseMap.escDoorOpen && sansChar.pos.y < 3.5) {
        const de = Math.hypot(sansChar.pos.x - houseMap.escDoorPos.x, sansChar.pos.z - houseMap.escDoorPos.z);
        // Gently block stepping onto the escalator behind the locked security glass door
        if (sansChar.pos.x >= 23.2 && sansChar.pos.x <= 30.8 && sansChar.pos.z < -13.6 && sansChar.pos.z > -18.5) {
          sansChar.pos.z = -13.5;
        }
        if (de < 4.2 && !escDoorAutoPrompted && !vaultOpen) {
          escDoorAutoPrompted = true;
          toggleVaultModal(true, 'escalator');
        } else if (de > 6.5) {
          escDoorAutoPrompted = false;
        }
      }

      // 3F Steel Bank Vault Password Prompt (9999!)
      if (houseMap.vaultPos && sansChar.pos.y > 10.5 && !houseMap.vaultOpen) {
        const dv = Math.hypot(sansChar.pos.x - houseMap.vaultPos.x, sansChar.pos.z - houseMap.vaultPos.z);
        if (dv < 4.2 && !vaultAutoPrompted && !vaultOpen) {
          vaultAutoPrompted = true;
          toggleVaultModal(true, 'vault');
        } else if (dv > 6.5) {
          vaultAutoPrompted = false;
        }
      }

      if (houseMap.gunCratePos && sansChar.pos.y > 10.5 && snackFridgeCooldown <= 0) {
        const dg = Math.hypot(sansChar.pos.x - houseMap.gunCratePos.x, sansChar.pos.z - houseMap.gunCratePos.z);
        if (dg < 4.5) {
          snackFridgeCooldown = 8.0;
          sansChar.upgradeGoldenPistol();
          addCoins(100);
          audio.playCashRegister();
          autoSaveGame();
          showToast('📦🔫 3층 보물 금고 무기 상자 오픈!! 황금 속사 피스톨 장착 + 🪙 100 보너스!');
        }
      }

      const dp = Math.hypot(sansChar.pos.x - houseMap.printerPos.x, sansChar.pos.z - houseMap.printerPos.z);
      if (dp < 3.4 && !printerAutoPrompted) {
        printerAutoPrompted = true;
        showToast('🖨️ 내 방 3D 프린터! [P] 키를 눌러 뽑고 싶은 3D 피규어를 선택해 출력하세요!');
      } else if (dp > 5.5) {
        printerAutoPrompted = false;
      }
    }

    // House-Village Map: Interactive 3D Printer inside My House!
    if (activeWorld === 'housevillage' && isWalking && houseVillageMap.printerPos) {
      const dp = Math.hypot(sansChar.pos.x - houseVillageMap.printerPos.x, sansChar.pos.z - houseVillageMap.printerPos.z);
      if (dp < 3.6 && !printerAutoPrompted) {
        printerAutoPrompted = true;
        showToast('🖨️ 우리집 3D 프린터! [P] 키를 눌러 원하는 3D 모델을 출력하세요!');
      } else if (dp > 5.5) {
        printerAutoPrompted = false;
      }
    }

    // Ocean Map: Interactive Giant Cruise Ship Activities (Pool/Slide, Basketball, Buffet, DJ Dance Party)!
    if (activeWorld === 'ocean' && isWalking && typeof oceanMap.checkCruiseActivities === 'function') {
      const act = oceanMap.checkCruiseActivities(sansChar.pos);
      if (act) {
        addCoins(50);
        if (act.id === 'buffet') {
          physics.nitro = 100;
          carModel.repairAll();
          updateDamageHUD();
        }
        audio.playCashRegister();
        showToast(act.msg);
      }
    }

    // Snow Mountain Map: Endless Off-Road Course Checkpoint Gates (+60 🪙) & Alpine Ski Patrol Rescue Mission (+250 🪙)!
    if (activeWorld === 'snowmountain') {
      const pRef = isWalking ? sansChar.pos : physics.pos;
      if (typeof snowMountainMap.checkOffroadGates === 'function') {
        const gAct = snowMountainMap.checkOffroadGates(pRef);
        if (gAct) {
          addCoins(gAct.reward);
          audio.playBoostPad();
          showToast(gAct.msg);
        }
      }
      if (typeof snowMountainMap.checkSkiRescue === 'function') {
        const rAct = snowMountainMap.checkSkiRescue(pRef);
        if (rAct) {
          if (rAct.type === 'pickup') {
            audio.playBoostPad();
          } else {
            addCoins(rAct.reward);
            audio.playCashRegister();
          }
          showToast(rAct.msg);
        }
      }
    }

    // Ski Resort Map: Slalom Gates (+80 🪙), Giant Ski Jumps (+150 🪙), Express Lift to Summit, & Rail Cube Injured Skier Hospital Rescue (+250 🪙)!
    if (activeWorld === 'skiresort') {
      const pRef = isWalking ? sansChar.pos : physics.pos;
      if (isWalking && sansChar.skiMode && sansChar.skiSpeed > 3.5 && typeof particles.emitTerrainTrackSpray === 'function') {
        particles.emitTerrainTrackSpray(dt, sansChar.pos, new THREE.Vector3(0, 0.6, 0), sansChar.skiSpeed, 'snow', false);
      }
      const skEv = skiResortMap.checkSkiEvents(pRef, isWalking && sansChar.skiMode);
      if (skEv) {
        if (skEv.reward) addCoins(skEv.reward);
        if (skEv.type === 'lift_top' && skEv.targetPos) {
          if (isWalking) {
            sansChar.pos.copy(skEv.targetPos);
            sansChar.skiSpeed = 0;
          } else {
            physics.pos.copy(skEv.targetPos);
            physics.vel.set(0, 0, 0);
            physics._syncTransform();
          }
          audio.playCashRegister();
        } else if (skEv.type === 'jump' && skEv.launchVy) {
          if (isWalking) {
            sansChar.vy = Math.max(sansChar.vy, skEv.launchVy);
            sansChar.grounded = false;
          } else {
            physics.vy = Math.max(physics.vy, skEv.launchVy);
            physics.airborne = true;
          }
          audio.playBoostPad();
        } else {
          audio.playCoinEarn();
        }
        showToast(skEv.msg);
      }
      const rEv = skiResortMap.checkSkiRescue(pRef, !isWalking);
      if (rEv) {
        if (rEv.type === 'pickup') {
          audio.playBoostPad();
        } else {
          addCoins(rEv.reward);
          audio.playCashRegister();
        }
        showToast(rEv.msg);
      }
    }

    // ☀️🌙 Automatic Continuous 24-Hour Day/Night Cycle with Visible Orbiting 3D Sun & Moon!
    updateAutoDayNightCycle(dt, isWalking ? sansChar.pos : physics.pos);
    updateCrushedCarEmergencies(dt, elapsed);
    updateCuttableTreesAndSlicedHalves(dt);
    updateTreasureVanLoot(dt);

    // 🦹‍♂️🖤 Multi-Thief Nighttime Pursuit, Police Motorcycles, Thief Airplane & Boat (Village + Highways + Ocean Boat!)
    if (thiefSystem) {
      const allowRoadThief =
        (activeWorld === 'village' ||
          activeWorld === 'housevillage' ||
          activeWorld === 'highway' ||
          activeWorld === 'widehighway') &&
        !inRVInterior &&
        !inJetInterior;
      const allowOceanThiefBoat = activeWorld === 'ocean' && !inRVInterior && !inJetInterior;
      thiefSystem.setVisible(allowRoadThief || allowOceanThiefBoat, allowOceanThiefBoat);
      if (allowRoadThief || allowOceanThiefBoat) {
        const pRefNow = isWalking ? sansChar.pos : physics.pos;
        const isNightNow = timeModes[timeIdx] === 'night';
        const railSirenActive = policeSirenOn && carModel.carType === 'railcube' && !isWalking && !physics.jetMode;
        const tEv = thiefSystem.update(dt, elapsed, pRefNow, currentMap, railSirenActive, isNightNow, carModel.carType);
        // 💥🧱 Solid physical crash collisions (NO holograms!) against Police Station, Bank, Museum & Police vehicles!
        const solidHit = isWalking
          ? thiefSystem.resolveSolidCollisions(sansChar.pos, null, 0.72)
          : !physics.flying && !physics.jetMode
            ? thiefSystem.resolveSolidCollisions(physics.pos, physics.vel, 1.78)
            : null;
        if (solidHit) {
          physics._syncTransform();
          if (typeof particles.emitSparks === 'function') particles.emitSparks(solidHit.pos, 18);
          camShake = Math.min(0.65, camShake + 0.35);
          audio.playCrash(Math.min(0.95, solidHit.impact / 28), false);
        }
        if (tEv) {
          if (tEv.type === 'caught') {
            addCoins(tEv.reward);
            if (typeof particles.emitSparks === 'function') particles.emitSparks(tEv.pos || thiefSystem.carPos, 24);
            audio.playCashRegister();
          } else if (tEv.type === 'loot_steal') {
            addCoins(tEv.reward);
            if (typeof particles.emitSparks === 'function') particles.emitSparks(tEv.pos || thiefSystem.carPos, 20);
            audio.playCoinEarn();
          } else if (tEv.type === 'player_arrested' && tEv.stationPos) {
            // 🚓⛓️ Police Officers ARRESTED the player! Escort straight to Police Station & deduct small fine!
            coins = Math.max(0, coins - (tEv.fine || 100));
            updateCoinHUD();
            if (isWalking) {
              sansChar.pos.copy(tEv.stationPos);
              sansChar.root.position.copy(tEv.stationPos);
            } else {
              physics.pos.copy(tEv.stationPos);
              physics.vel.set(0, 0, 0);
              physics.forwardSpeed = 0;
              physics._syncTransform();
            }
            audio.playCrash(0.75, false);
            camShake = Math.min(0.8, camShake + 0.45);
          } else if (tEv.type === 'player_station_talk' && tEv.stationPos) {
            // Escort player right to the Police Station entrance to talk to the officers & clear the mistaken arrest!
            physics.pos.copy(tEv.stationPos);
            physics.vel.set(0, 0, 0);
            physics.forwardSpeed = 0;
            physics._syncTransform();
            audio.playTurnSignalClick(true);
            setTimeout(() => {
              showToast('👮‍♂️🎩 경찰관과 대화를 마쳤습니다: "도둑이 아닌 시장님이시네요! 안녕히 가세요!"');
            }, 3400);
          } else if (tEv.type === 'smoosh') {
            if (typeof particles.emitSparks === 'function') particles.emitSparks(tEv.pos || thiefSystem.carPos, 28);
            camShake = Math.min(0.85, camShake + 0.55);
            audio.playCrash(0.95, true);
          } else if (tEv.type === 'progress') {
            audio.playTurnSignalClick(true);
          } else {
            audio.playConeHit();
          }
          showToast(tEv.msg);
        }
      }
    }

    // Junkyard Map: Interactive Hydraulic Car Crusher Press & Drive-Over Car Crushing (Shattering Glass & Metal Shards!)
    if (activeWorld === 'junkyard' && typeof junkyardMap.checkJunkyardActivities === 'function') {
      const pRef = isWalking ? sansChar.pos : physics.pos;
      const jAct = junkyardMap.checkJunkyardActivities(pRef);
      if (jAct) {
        addCoins(jAct.reward);
        if (typeof particles.emitSparks === 'function') particles.emitSparks(pRef, 16);
        audio.playConeHit();
        audio.playCashRegister();
        showToast(jAct.msg);
      }
    }

    // RV Interior Master Bed Rest & Exit Door interaction!
    if (inRVInterior) {
      if (rvRestCooldown > 0) rvRestCooldown -= dt;
      if (sansChar.pos.z < -3.3 && rvRestCooldown <= 0) {
        rvRestCooldown = 6.0;
        physics.nitro = 100;
        carModel.repairAll();
        updateDamageHUD();
        audio.playCashRegister();
        autoSaveGame();
        showToast('🛏️ 캠핑카 침대에서 꿀잠 휴식! 니트로·차량 수리 100% 완충!');
      }
    }

    // 🤖 Update 3D EOD Bomb Disposal Robot & Truck Bomb Delivery Mission (Pickup & 8-Wheel Shotgun Monster Truck)!
    if (bombRobot.deployed) {
      const tLabel = getBombTruckLabel(carModel.carType);
      const robotRes = bombRobot.update(dt, elapsed, robotInput, robotControlMode, currentMap, physics.pos, physics.yaw, carModel.carType);
      if (robotControlMode && elRobotBombStatus) {
        if (bombRobot.grabbedObject) {
          elRobotBombStatus.textContent = `🦾 ${bombRobot.grabbedObject.label} 집는 중! 방향키 이동 · [B/V/C/X] 팔로 들어올리기 · [G] 내려놓기`;
        } else if (bombRobot.missionComplete) {
          elRobotBombStatus.textContent = `🎉 폭탄 ${tLabel} 탑재 완료! 주변 물건(상자·드럼통·라바콘·차량 등)도 [G]로 집을 수 있어요!`;
        } else if (bombRobot.bombGrabbed) {
          elRobotBombStatus.textContent = `🦾 폭탄 포획 완료! 🛻 ${tLabel}(초록 링, ${robotRes.truckDist.toFixed(1)}m)으로 가져가 닿거나 [1] 눌러 미션 완료!`;
        } else if (robotRes.bombDist < 3.6) {
          elRobotBombStatus.textContent = `⚡ 폭탄 접촉! 지금 바로 [G] 버튼을 눌러 집게로 잡으세요!`;
        } else {
          elRobotBombStatus.textContent = `💣 폭탄(${robotRes.bombDist.toFixed(1)}m) 또는 주변 물건 가까이 가서 [G]로 집어 보세요!`;
        }
      }
      if (robotRes.objectGrabbedNow) {
        audio.playConeHit();
        showToast(`🦾 [G] 로봇 집게로 ${robotRes.objectGrabbedNow}을(를) 집었습니다! ([B/V/C/X] 들어올리기 · [G] 내려놓기)`);
      } else if (robotRes.objectReleasedNow) {
        audio.playConeHit();
        showToast(`📦 [G] ${robotRes.objectReleasedNow}을(를) 바닥에 내려놓았습니다!`);
      } else if (robotRes.missionCompletedNow) {
        particles.emitCrashBurst(bombRobot.bombPos, new THREE.Vector3(0, 1, 0), 0.9, false);
        addCoins(300);
        audio.playCashRegister();
        autoSaveGame();
        showToast(`🎉🛻 ${tLabel} 적재함에 폭탄 수거 완료!! 폭탄 제거 미션 클리어! +300 🪙`);
      } else if (robotRes.bombDefusedNow) {
        particles.emitCrashBurst(bombRobot.bombPos, new THREE.Vector3(0, 1, 0), 0.55, false);
        addCoins(100);
        audio.playCashRegister();
        autoSaveGame();
        showToast(`🦾 [G] 폭탄 포획 성공! 이제 ${tLabel}(초록 링)에 가져가 넣으면 미션 완료! (+100 🪙)`);
      } else if (robotRes.bombGrabbedNow) {
        audio.playConeHit();
        showToast(`🦾 [G] 로봇 집게로 폭탄을 잡았습니다! ${tLabel}으로 운반하세요!`);
      } else if (robotRes.bombReleasedNow) {
        audio.playConeHit();
        showToast('📦 [G] 폭탄을 바닥에 내려놓았습니다!');
      }
    }

    // 🏔️ Mountain Off-Road Summit Conquest Bonus! (Drive or walk right up to the snowy peaks!)
    if (activeWorld === 'mountain' && mountainMap.mountainPeaks) {
      const pPos = isWalking ? sansChar.pos : physics.pos;
      for (const pk of mountainMap.mountainPeaks) {
        if (!pk.conquered && Math.hypot(pPos.x - pk.x, pPos.z - pk.z) < 11.5) {
          pk.conquered = true;
          addCoins(200);
          audio.playCashRegister();
          autoSaveGame();
          showToast(`🚩 ${pk.name} 정복 완료!! (해발 ${Math.round(pPos.y)}m) +200 🪙`);
        }
      }
    }

    // Keep active map's skyDome centered on the player so infinite altitude flight never clips out of the sky!
    const skyCenter = isWalking ? sansChar.pos : physics.pos;
    if (currentMap && currentMap.skyDome && skyCenter) {
      currentMap.skyDome.position.copy(skyCenter);
    }

    // Update dynamic 3D rain weather (rains automatically every 5 minutes!)
    updateRainWeather(dt, skyCenter);

    // Periodic Auto-Save every 3 seconds so progress persists even after closing the game!
    autoSaveAccum += dt;
    if (autoSaveAccum >= 3.0) {
      autoSaveAccum = 0;
      autoSaveGame();
    }

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) {
        elToast.classList.add('hidden');
      }
    }
  }

  if (nukeCooldown > 0) nukeCooldown -= dt;

  const detonations = nukeSystem.update(dt, currentMap);
  if (detonations.length > 0) {
    for (const det of detonations) {
      audio.playNukeExplosion(det.isMega);
      camShake = Math.min(1.4, camShake + (det.isMega ? 1.2 : 0.85));

      // Blinding warm golden-white nuclear flash!
      impactFlash.style.background =
        'radial-gradient(circle at center, rgba(255,251,235,0.92) 0%, rgba(251,146,60,0.75) 65%, rgba(220,38,38,0.6) 100%)';
      impactFlash.style.opacity = '0.95';
      setTimeout(() => {
        impactFlash.style.opacity = '0';
        setTimeout(() => {
          impactFlash.style.background =
            'radial-gradient(circle at center, transparent 40%, rgba(239, 68, 68, 0.7) 100%)';
        }, 140);
      }, 240);

      const bonus = (det.isMega ? 5000 : 2500) + det.carsBlasted * 400;
      totalScore += bonus;
      // ☢️🙌🚓 If a Nuclear Missile hits near a Thief's Car/Plane/Boat, they surrender & run straight to Police to get arrested!
      const nukeThiefEv = thiefSystem && thiefSystem.active ? thiefSystem.hitByNuke(det.pos, det.isMega) : null;
      const blastMsg = nukeThiefEv
        ? nukeThiefEv.msg
        : det.carsBlasted > 0
          ? `💥 ${det.isMega ? '메가 핵폭발' : '핵미사일 착탄'}! 차량 ${det.carsBlasted}대 날려버림 (+${bonus.toLocaleString()})`
          : `💥 ${det.isMega ? '메가 핵폭발 버섯구름' : '핵미사일 폭발'}! (+${bonus.toLocaleString()} PTS)`;
      showToast(blastMsg);
    }
  }

  sanitizePositionAndPhysics();
  if (!mapUpdatedThisFrame) {
    const mapEv =
      activeWorld === 'dragstrip'
        ? dragStripMap.update(dt, elapsed, isWalking ? sansChar.pos : physics.pos, physics.speedKmh)
        : activeWorld === 'f1circuit'
          ? f1CircuitMap.update(dt, elapsed, isWalking ? sansChar.pos : physics.pos, physics.speedKmh)
          : currentMap.update(dt, elapsed, isWalking ? sansChar.pos : physics.pos);

    // 🤖⚡ Update Synthwave BattleBot airborne-launched cars (high arc, wild tumble, explosive crash landing!)
    if (currentMap && Array.isArray(currentMap.trafficCars)) {
      for (const tc of currentMap.trafficCars) {
        if (tc._synthCut && tc.knockTimer <= 0.05) {
          tc.mesh.visible = true;
          tc.crushed = false;
          delete tc._synthCut;
        }
        const sl = tc._synthLaunch;
        if (!sl) continue;
        // If traffic car was force-respawned far away by highway/map recycling, reset cleanly
        if (Math.hypot(tc.mesh.position.x - sl.lastX, tc.mesh.position.z - sl.lastZ) > 65) {
          tc.mesh.scale.set(1, 1, 1);
          tc.mesh.rotation.set(0, 0, 0);
          tc.crushed = false;
          delete tc._synthLaunch;
          continue;
        }
        if (!sl.crashed) {
          tc.knockTimer = Math.max(tc.knockTimer, 4.5);
          sl.vy -= 28.5 * dt;
          tc.mesh.position.x += sl.vx * dt;
          tc.mesh.position.y += sl.vy * dt;
          tc.mesh.position.z += sl.vz * dt;
          tc.mesh.rotation.x += sl.pitchVel * dt;
          tc.mesh.rotation.y += sl.yawVel * dt;
          tc.mesh.rotation.z += sl.rollVel * dt;
          tc.pos.copy(tc.mesh.position);
          sl.lastX = tc.mesh.position.x;
          sl.lastZ = tc.mesh.position.z;

          if (typeof particles.emitUnderbodyFlames === 'function') {
            particles.emitUnderbodyFlames(dt * 1.8, [
              tc.pos,
              tc.pos.clone().add(new THREE.Vector3(0.5, 0.3, 0)),
            ], new THREE.Vector3(sl.vx * 0.25, sl.vy * 0.25, sl.vz * 0.25), new THREE.Vector3(0, 1, 0), false);
          }
          if (Math.random() < dt * 28 && typeof particles.emitSparks === 'function') {
            particles.emitSparks(tc.pos, 6);
          }

          let floorY = sl.floorY;
          if (typeof currentMap.getTerrainHeightAt === 'function') {
            const th = currentMap.getTerrainHeightAt(tc.mesh.position.x, tc.mesh.position.z);
            if (Number.isFinite(th)) floorY = th;
          }
          if (tc.mesh.position.y <= floorY && sl.vy < 0) {
            tc.mesh.position.y = floorY + 0.16;
            tc.pos.copy(tc.mesh.position);
            sl.crashed = true;
            tc.crushed = true;
            tc.mesh.scale.set(1.22, 0.46, 1.15);
            tc.mesh.rotation.x = (Math.random() - 0.5) * 0.42;
            tc.mesh.rotation.z = Math.PI + (Math.random() - 0.5) * 0.35;
            tc.knockTimer = 8.5;
            tc.knockVel.set(0, 0, 0);
            tc.knockSpin = 0;
            const crashPos = tc.pos.clone().add(new THREE.Vector3(0, 0.6, 0));
            audio.playCrash(1.0, true);
            audio.playMissileLaunch();
            particles.emitCrashBurst(crashPos, new THREE.Vector3(0, 1, 0), 1.0, true);
            particles.emitCrashBurst(crashPos.clone().add(new THREE.Vector3(0, 1.1, 0)), new THREE.Vector3(0, 1, 0), 1.0, true);
            if (typeof particles.emitUnderbodyFlames === 'function') {
              particles.emitUnderbodyFlames(0.24, [
                crashPos,
                crashPos.clone().add(new THREE.Vector3(1.1, 0.3, 0.5)),
                crashPos.clone().add(new THREE.Vector3(-1.1, 0.3, -0.5)),
              ], new THREE.Vector3(0, 12, 0), new THREE.Vector3(0, 1, 0), false);
            }
            if (typeof particles.emitSparks === 'function') particles.emitSparks(crashPos, 65);
            spawnCrushedCarEmergency(crashPos);
            camShake = Math.min(0.98, camShake + 0.55);
            totalScore += 800;
            addCoins(50);
            audio.playCoinEarn();
            showToast('💥🔥🚗 Synthwave 공중 추락 화염 대폭발!! (+800 PTS · +50 🪙)');
          }
        } else if (tc.knockTimer <= 0.05) {
          tc.mesh.scale.set(1, 1, 1);
          tc.mesh.rotation.set(0, 0, 0);
          tc.crushed = false;
          delete tc._synthLaunch;
        }
      }
    }
    if (mapEv && activeWorld === 'dragstrip') {
      if (mapEv.type === 'go') {
        audio.playBoostPad();
        showToast('🟢🏁 GREEN LIGHT — GO!! 풀가속으로 800M 결승선까지 질주하세요!!');
      } else if (mapEv.type === 'quarter') {
        audio.playCoinEarn();
        showToast(`⚡ 1/4 마일(402M) 통과: ${mapEv.time.toFixed(2)}초 · ${mapEv.speedKmh} km/h!`);
      } else if (mapEv.type === 'finish') {
        audio.playCashRegister();
        if (mapEv.won) {
          addCoins(300);
          totalScore += 1500;
          showToast(`🏆🔥 드래그 레이스 승리!! 800M: ${mapEv.time.toFixed(2)}초 (${mapEv.speedKmh} km/h) · +300 🪙 ([9] 낙하산 / [SPACE] 브레이크!)`);
        } else {
          addCoins(100);
          showToast(`🏁 결승선 통과! 800M: ${mapEv.time.toFixed(2)}초 (${mapEv.speedKmh} km/h) · [R] 키로 재대결! (+100 🪙)`);
        }
      }
    } else if (mapEv && activeWorld === 'f1circuit') {
      if (mapEv.type === 'lights_out') {
        audio.playBoostPad();
        showToast('🏎️💨 LIGHTS OUT AND AWAY WE GO!! F1 그랑프리 스타트!!');
      } else if (mapEv.type === 'lap') {
        audio.playCashRegister();
        addCoins(200);
        totalScore += 1200;
        showToast(`🏁 F1 LAP ${mapEv.lap} 완료! ${mapEv.time.toFixed(2)}초 (${mapEv.speedKmh} km/h) · +200 🪙`);
      } else if (mapEv.type === 'pitstop_start') {
        audio.playCoinEarn();
        showToast(`🔧⚡ ${mapEv.team} 피트스톱 시작!! 피트 크루가 타이어를 교체하고 있습니다...`);
      } else if (mapEv.type === 'pitstop') {
        carModel.repairAll();
        carModel.washClean();
        physics.fuel = 100;
        physics.nitro = 100;
        physics.pos.y = 0.22;
        physics.yaw = Math.PI / 2;
        physics.forwardSpeed = 24;
        physics.vel.set(24, 0, 0);
        physics._syncTransform();
        updateDamageHUD();
        addCoins(100);
        audio.playBoostPad();
        showToast(`🔧⚡ ${mapEv.team} F1 피트스톱 완료!! ${mapEv.duration.toFixed(2)}초 — 새 소프트 타이어 · 100% 수리 · 100% 니트로 · +100 🪙`);
      }
    }
  }
  // 🔧 Auto-hold & hydraulic jack lift in the active F1 Pit Box so the car NEVER accidentally blows past the pit crew!
  if (activeWorld === 'f1circuit' && f1CircuitMap.pitStopActive && f1CircuitMap.activePitBox && !isWalking && !physics.jetMode) {
    const pb = f1CircuitMap.activePitBox;
    physics.vel.set(0, 0, 0);
    physics.forwardSpeed = 0;
    physics.lateralSpeed = 0;
    physics.pos.x = THREE.MathUtils.lerp(physics.pos.x, pb.x, Math.min(1, dt * 8));
    physics.pos.z = THREE.MathUtils.lerp(physics.pos.z, pb.z, Math.min(1, dt * 8));
    const jackLift = f1CircuitMap.pitStopTimer > 0.3 && f1CircuitMap.pitStopTimer < 1.65 ? 0.28 : 0;
    physics.pos.y = THREE.MathUtils.lerp(physics.pos.y, 0.22 + jackLift, Math.min(1, dt * 12));
    physics.yaw = THREE.MathUtils.lerp(physics.yaw, Math.PI / 2, Math.min(1, dt * 8));
    physics._syncTransform();
  }
  pedestrians.yieldToMayorLimo = carModel.carType === 'limousine' && !isWalking && !physics.jetMode;
  const npcHit = pedestrians.update(dt, elapsed, physics.pos, physics.vel, gameStarted && !isWalking && !inRVInterior);
  if (npcHit > 0) {
    audio.playConeHit();
    camShake = Math.min(0.4, camShake + 0.14);
  }
  particles.update(dt);
  updateCamera(dt, elapsed);

  renderer.render(scene, camera);
  } catch (err) {
    console.error('[SafeFrame Guard]', err);
  }
}

loadAutoSave();
updateCarUI();
updateDamageHUD();
updateFuelHUD();
updateCoinHUD();

// ==================== 📱 MOBILE MULTI-TOUCH CONTROLS & VIRTUAL STEERING PAD ====================
(function setupMobileTouchControls() {
  const elMobileControls = document.getElementById('mobile-controls');
  const btnTouchToggle = document.getElementById('btn-touch-toggle');
  const steerPad = document.getElementById('touch-steer-pad');
  const btnTouchLeft = document.getElementById('touch-left');
  const btnTouchRight = document.getElementById('touch-right');
  if (!elMobileControls) return;

  // Keep the exact original normal desktop/notebook screen by default (touch controls OFF unless user clicks 📱 터치!)
  const touchModes = ['gesture', 'buttons', 'off'];
  let touchMode = 'off';

  function syncTouchVisibility() {
    const showControls = touchMode !== 'off' && gameStarted;
    elMobileControls.classList.toggle('hidden', !showControls);
    elMobileControls.classList.toggle('gesture-mode', touchMode === 'gesture');
    if (btnTouchToggle) {
      btnTouchToggle.classList.toggle('active', touchMode !== 'off');
      btnTouchToggle.textContent =
        touchMode === 'gesture' ? '👆 제스처' : touchMode === 'buttons' ? '📱 버튼' : '📱 터치';
    }
  }

  if (btnTouchToggle) {
    btnTouchToggle.addEventListener('click', () => {
      touchMode = touchModes[(touchModes.indexOf(touchMode) + 1) % touchModes.length];
      syncTouchVisibility();
      if (gameStarted) {
        showToast(
          touchMode === 'gesture'
            ? '👆 터치 슬라이드 제스처 모드! 화면 어디서나 위(가속)·아래(후진)·좌/우(조향)로 드래그하세요!'
            : touchMode === 'buttons'
              ? '📱 터치 버튼 + 슬라이드 제스처 모드 ON!'
              : '⌨️ 터치 조작판 OFF'
        );
      }
    });
  }

  // Unlock Web Audio cleanly on the very first touch on iOS Safari / Android Chrome!
  const unlockMobileAudio = () => {
    try {
      audio.init();
    } catch (_) {}
  };
  window.addEventListener('pointerdown', unlockMobileAudio, { once: true, passive: true });
  window.addEventListener('touchstart', unlockMobileAudio, { once: true, passive: true });

  // 👆 FULL-SCREEN TOUCH SLIDE GESTURE CONTROLLER (Slide Up = Gas, Far Up = Nitro, Down = Rev, Left/Right = Steer!)
  const gestureRing = document.getElementById('touch-gesture-ring');
  const gesturePuck = document.getElementById('touch-gesture-puck');
  const gestureLabel = document.getElementById('touch-gesture-label');
  let gesturePointerId = null;
  let gestureOriginX = 0;
  let gestureOriginY = 0;
  let gestureBoostActive = false;

  const updateCanvasGesture = (clientX, clientY) => {
    const dx = clientX - gestureOriginX;
    const dy = clientY - gestureOriginY;
    const maxR = 54;
    const dist = Math.hypot(dx, dy);
    const clampedX = dist > maxR ? (dx / dist) * maxR : dx;
    const clampedY = dist > maxR ? (dy / dist) * maxR : dy;

    const dead = 16;
    const goUp = dy < -dead;
    const goDown = dy > dead;
    const goLeft = dx < -dead;
    const goRight = dx > dead;
    const goBoost = dy < -86;

    input.up = goUp;
    input.down = goDown;
    input.left = goLeft;
    input.right = goRight;
    input.boost = goBoost;
    gestureBoostActive = goBoost;

    if (gesturePuck) {
      gesturePuck.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
    }
    if (gestureRing) {
      gestureRing.classList.toggle('boost', goBoost);
    }
    if (gestureLabel) {
      const parts = [];
      if (goBoost) parts.push('🔥 NITRO');
      else if (goUp) parts.push('▲ GAS');
      else if (goDown) parts.push('▼ REV');
      if (goLeft) parts.push('◀ LEFT');
      else if (goRight) parts.push('▶ RIGHT');
      gestureLabel.textContent = parts.length > 0 ? parts.join(' · ') : 'SLIDE';
    }
  };

  const endCanvasGesture = () => {
    if (gesturePointerId === null) return;
    gesturePointerId = null;
    input.up = false;
    input.down = false;
    input.left = false;
    input.right = false;
    if (gestureBoostActive) {
      input.boost = false;
      gestureBoostActive = false;
    }
    if (gestureRing) {
      gestureRing.classList.add('hidden');
      gestureRing.classList.remove('boost');
    }
    if (gesturePuck) gesturePuck.style.transform = 'translate(0px, 0px)';
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!gameStarted || (e.pointerType !== 'touch' && e.pointerType !== 'pen')) return;
    if (shopOpen || printerOpen || vaultOpen || driveThruOpen || inventoryOpen) return;
    e.preventDefault();
    unlockMobileAudio();
    if (gesturePointerId !== null) return;
    gesturePointerId = e.pointerId;
    gestureOriginX = e.clientX;
    gestureOriginY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (gestureRing) {
      gestureRing.style.left = `${gestureOriginX}px`;
      gestureRing.style.top = `${gestureOriginY}px`;
      gestureRing.classList.remove('hidden');
    }
    updateCanvasGesture(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== gesturePointerId) return;
    e.preventDefault();
    updateCanvasGesture(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (e.pointerId === gesturePointerId) endCanvasGesture();
  });
  canvas.addEventListener('pointercancel', (e) => {
    if (e.pointerId === gesturePointerId) endCanvasGesture();
  });
  canvas.addEventListener('lostpointercapture', endCanvasGesture);

  // Multi-touch slide steering on the left ◀ / ▶ pad (slide your left thumb left/right smoothly without lifting!)
  if (steerPad && btnTouchLeft && btnTouchRight) {
    let steerPointerId = null;
    const applySteerFromClientX = (clientX) => {
      const rect = steerPad.getBoundingClientRect();
      const mid = rect.left + rect.width * 0.5;
      const dead = rect.width * 0.06;
      const goLeft = clientX < mid - dead;
      const goRight = clientX > mid + dead;
      input.left = goLeft;
      input.right = goRight;
      btnTouchLeft.classList.toggle('active', goLeft);
      btnTouchRight.classList.toggle('active', goRight);
    };
    const clearSteer = () => {
      steerPointerId = null;
      input.left = false;
      input.right = false;
      btnTouchLeft.classList.remove('active');
      btnTouchRight.classList.remove('active');
    };

    steerPad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      unlockMobileAudio();
      steerPointerId = e.pointerId;
      try { steerPad.setPointerCapture(e.pointerId); } catch (_) {}
      applySteerFromClientX(e.clientX);
    });
    steerPad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== steerPointerId) return;
      e.preventDefault();
      applySteerFromClientX(e.clientX);
    });
    steerPad.addEventListener('pointerup', (e) => {
      if (e.pointerId === steerPointerId) clearSteer();
    });
    steerPad.addEventListener('pointercancel', (e) => {
      if (e.pointerId === steerPointerId) clearSteer();
    });
    steerPad.addEventListener('lostpointercapture', clearSteer);
  }

  // Bind all multi-touch hold pedals (GAS, REV, NITRO, SPACE, E) & special key triggers ([7], [8], [9], [2], [3])!
  const holdPointers = new Map();
  elMobileControls.querySelectorAll('button[data-hold], button[data-key]').forEach((btn) => {
    const holdProp = btn.dataset.hold;
    const keyCode = btn.dataset.key;
    if (holdProp === 'left' || holdProp === 'right') return; // Handled by smooth slide steerPad above

    const pressStart = (e) => {
      e.preventDefault();
      unlockMobileAudio();
      if (holdPointers.has(btn)) return;
      holdPointers.set(btn, e.pointerId);
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      btn.classList.add('active');
      if (holdProp) input[holdProp] = true;
      if (keyCode) {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: keyCode, bubbles: true }));
      }
    };

    const pressEnd = (e) => {
      const activeId = holdPointers.get(btn);
      if (activeId === undefined) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activeId) return;
      holdPointers.delete(btn);
      btn.classList.remove('active');
      if (holdProp) input[holdProp] = false;
      if (keyCode) {
        window.dispatchEvent(new KeyboardEvent('keyup', { code: keyCode, bubbles: true }));
      }
    };

    btn.addEventListener('pointerdown', pressStart);
    btn.addEventListener('pointerup', pressEnd);
    btn.addEventListener('pointercancel', pressEnd);
    btn.addEventListener('lostpointercapture', () => pressEnd());
  });

  // Sync mobile touch overlay cleanly whenever game starts or screen resizes!
  const btnStartRef = document.getElementById('start-btn');
  if (btnStartRef) {
    btnStartRef.addEventListener('click', () => {
      setTimeout(syncTouchVisibility, 20);
    });
  }
  window.addEventListener('resize', () => {
    syncTouchVisibility();
  });
  syncTouchVisibility();
})();

animate();

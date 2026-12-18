import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const VILLAGE_HALF_SIZE = 450; // Display window radius for minimap; actual village streams INFINITELY in all 4 directions!
const CHUNK_SIZE = 120;
const CHUNK_RADIUS = 2; // 5x5 = 25 active 120m x 120m blocks (~600m x 600m streamed around player — 2x faster FPS!)

function createVillageGrassTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3f7d20';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#4d9229' : '#356a1a';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(48, 48);
  return tex;
}

function createRoadStripTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#272c36';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(8, 0, 6, 256);
  ctx.fillRect(242, 0, 6, 256);
  ctx.fillStyle = '#facc15';
  for (let y = 12; y < 256; y += 64) {
    ctx.fillRect(124, y, 8, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  return tex;
}

function createBuildingSignTex(title, bg, accent = '#fef08a') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = accent;
  ctx.font = '900 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 64);
  return new THREE.CanvasTexture(c);
}

function hash2D(cx, cz) {
  let h = (cx * 374761393 + cz * 668265263) ^ 0x5bf03635;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0);
}

/**
 * 🏘️ INFINITE 360° OPEN-WORLD VILLAGE / TOWN MAP (어디로 가든 끝없이 펼쳐지는 무한 마을!)
 * - Streams 120m × 120m procedural village blocks seamlessly in ALL 4 directions (N/S/E/W) forever!
 * - Central clock tower fountain square, school, fire station, police station, mart & portals at (0,0),
 *   plus endless colorful houses, shops, trees, bus stops, colorful AI cars & strolling villagers everywhere!
 */
export class VillageMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isVillage = true;
    this.isInfiniteVillage = true;
    this.arenaHalfSize = VILLAGE_HALF_SIZE;
    this.halfRoad = VILLAGE_HALF_SIZE;
    this.totalLength = 1600;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 42),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏘️ 무한 마을 · 중앙 분수대 광장',
        zoneSub: 'INFINITE 360° VILLAGE • ENDLESS AVENUES, HOUSES & SHOPS IN EVERY DIRECTION',
        routeNo: 'TOWN',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.trafficLights = [];
    this.fountainWater = null;
    this.lawnMesh = null;

    this.chunkMap = new Map();
    this.gasStations = new Map();
    this.carWashes = new Map();
    this.washBrushes = new Map();
    this.driveThrus = new Map();
    this.chunkStoreZones = new Map();
    this.shopperNpcs = [];
    this.classroomActors = [];
    this.airportRadar = null;
    this.boardableAirliner = null;
    this.airportCart = null;
    this.airportLoungeZone = null;
    this._loungeCooldown = 0;
    this._serviceCooldown = 0;
    this._lastChunkX = null;
    this._lastChunkZ = null;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._initSharedAssets();
    this._buildInfiniteGround();
    this._buildCentralPlazaAndLandmarks();
    this._buildVillageSchools();
    this._buildTrafficLights();
    this._buildVillageAirport();
    this._buildAutonomousTrainSystem();
    this._updateChunksAround(0, 0);
    this._buildTownTrafficAndPortals();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  // 🚄🌊 CURVING ENDLESS L0 MAGLEV RAILWAY & NEVER-ENDING VERY LONG VILLAGE RIVER MATH!
  getRailZ(x = 0) {
    // Smooth sweeping high-speed Shinkansen/Maglev S-curve (half-wave = 1440m; slope = 0 at every Station x = n * 1440!)
    return 308 - 160 * Math.cos((x * Math.PI) / 1440);
  }

  getRailSlope(x = 0) {
    return ((160 * Math.PI) / 1440) * Math.sin((x * Math.PI) / 1440);
  }

  getRailYaw(x = 0) {
    // Forward +Z local axis aligned along (+1, dz/dx)
    return Math.atan2(1, this.getRailSlope(x));
  }

  getRailCurvature(x = 0) {
    const k = Math.PI / 1440;
    const d1 = this.getRailSlope(x);
    const d2 = 160 * k * k * Math.cos(x * k);
    return d2 / Math.pow(1 + d1 * d1, 1.5);
  }

  getRiverCenterZ(x = 0) {
    // Endless meandering Very Long Village River flowing forever from -∞ to +∞!
    return 328 + Math.sin((x * Math.PI) / 1800) * 18;
  }

  getRiverHalfWidth() {
    return 86; // 172m WIDE colossal endless river!
  }

  isPointOverRiver(x = 0, z = 0, pad = 0) {
    return Math.abs(z - this.getRiverCenterZ(x)) <= this.getRiverHalfWidth() + pad;
  }

  getTerrainHeightAt(x = 0, z = 0) {
    // 🚗 Drive-On Elevated L0 Maglev Sky Train Station Platforms (96m long!) & Wide Gentle Vehicle Ramps (every 1440m where track is straight!)
    const DECK_Y = 14.5;
    const stationCenterX = Math.round(x / 1440) * 1440;
    const stationRailZ = this.getRailZ(stationCenterX);
    const dx = Math.abs(x - stationCenterX);
    if (dx <= 48 && z >= stationRailZ + 2.5 && z <= stationRailZ + 18) {
      return DECK_Y;
    }
    if (dx <= 8.4 && z > stationRailZ + 18 && z <= stationRailZ + 66) {
      const t = 1 - (z - (stationRailZ + 18)) / 48;
      return 0.22 + (DECK_Y - 0.22) * Math.max(0, Math.min(1, t));
    }
    // Curving Elevated L0 Maglev Viaduct Surface!
    const rz = this.getRailZ(x);
    const slope = this.getRailSlope(x);
    const perpDist = Math.abs(z - rz) / Math.hypot(1, slope);
    if (perpDist <= 3.35) {
      return DECK_Y;
    }
    return 0.22;
  }

  /**
   * Solid Stair / Ramp Wall Collision — prevents cars from clipping sideways THROUGH station ramps or stairwells!
   */
  resolveRailRampCollision(pos, prevX, prevZ, radius = 1.6) {
    if (!pos) return false;
    const DECK_Y = 14.5;
    const stationCenterX = Math.round(pos.x / 1440) * 1440;
    const stationRailZ = this.getRailZ(stationCenterX);
    if (pos.z > stationRailZ + 18.5 && pos.z < stationRailZ + 64.5) {
      const dx = pos.x - stationCenterX;
      const rampSurfaceY = 0.22 + (DECK_Y - 0.22) * Math.max(0, Math.min(1, 1 - (pos.z - (stationRailZ + 18)) / 48));
      if (Math.abs(dx) < 8.6 + radius && pos.y + 1.8 < rampSurfaceY) {
        const prevDx = prevX - stationCenterX;
        if (Math.abs(prevDx) >= 8.4) {
          pos.x = stationCenterX + Math.sign(prevDx || dx || 1) * (8.6 + radius);
          return true;
        }
      }
    }
    return false;
  }

  getClosestRoadSample(worldPos) {
    const groundY = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    const distOrigin = Math.hypot(worldPos.x, worldPos.z);
    let zoneName = '🏘️ 무한 확장 마을 · 주택가 & 상점 거리';
    let zoneSub = 'INFINITE VILLAGE TOWN • DRIVE FOREVER IN ANY DIRECTION';
    let routeNo = 'TOWN';

    if (groundY > 1.5) {
      const stIdx = Math.round(worldPos.x / 1440);
      zoneName = `🚄 일본 L0 리니어 스카이 역 #${stIdx >= 0 ? stIdx + 1 : stIdx} (603km/h)`;
      zoneSub = 'CURVING ENDLESS L0 MAGLEV RAILWAY • GRAND RIVER BRIDGE & STATIONS';
      routeNo = 'L0';
    } else if (distOrigin < 42) {
      zoneName = '⛲ 무한 마을 · 중앙 시계탑 & 분수대 광장';
      zoneSub = 'TOWN SQUARE PLAZA • FOUNTAIN & CLOCK TOWER';
      routeNo = 'PLZA';
    } else if (distOrigin > 360) {
      const cx = Math.round(worldPos.x / CHUNK_SIZE);
      const cz = Math.round(worldPos.z / CHUNK_SIZE);
      zoneName = `🏘️ 무한 신도시 구역 (${cx >= 0 ? '동' : '서'}${Math.abs(cx)} · ${cz >= 0 ? '남' : '북'}${Math.abs(cz)})`;
      zoneSub = 'ENDLESS STREAMING VILLAGE DISTRICT • INFINITE WORLD';
      routeNo = 'INF';
    } else if (worldPos.x < -90 && worldPos.z < -60) {
      zoneName = '🏫 마을 초등학교 & 운동장 구역';
      zoneSub = 'VILLAGE ELEMENTARY SCHOOL & PLAYGROUND';
      routeNo = 'SCHL';
    } else if (worldPos.x > 90 && worldPos.z < -60) {
      zoneName = '🚒 마을 소방서 & 경찰서 본부';
      zoneSub = 'FIRE STATION & POLICE HQ';
      routeNo = 'SAFE';
    }

    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 12) {
        activeExit = p;
        break;
      }
    }

    return {
      t: 0,
      center: new THREE.Vector3(worldPos.x, groundY, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: groundY,
      lateral: 0,
      arenaHalf: null, // Infinite! Zero boundary walls!
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2400, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#1d4ed8') },
        midColor: { value: new THREE.Color('#60a5fa') },
        horizonColor: { value: new THREE.Color('#fef3c7') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col;
          if (h < 0.25) {
            col = mix(horizonColor, midColor, clamp(h / 0.25, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.25) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fef9c3', '#365314', 1.0);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#fffbeb', 0.44);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.45);
    this.sunLight.position.set(160, 210, 140);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -220;
    this.sunLight.shadow.camera.right = 220;
    this.sunLight.shadow.camera.top = 220;
    this.sunLight.shadow.camera.bottom = -220;
    this.sunLight.shadow.near = 10;
    this.sunLight.shadow.far = 750;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e3a8a');
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 1.0;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#60a5fa');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 2.6;
    } else {
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fed7aa');
      this.sunLight.color.set('#fdba74');
      this.sunLight.intensity = 2.4;
    }
  }

  _initSharedAssets() {
    const roadTex = createRoadStripTex();
    const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.72 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 });

    const wallColors = ['#fef3c7', '#e0f2fe', '#fce7f3', '#dcfce7', '#ffedd5', '#ede9fe', '#f8fafc', '#fef9c3', '#fee2e2', '#d1fae5'];
    const roofColors = ['#b45309', '#1e3a8a', '#be123c', '#166534', '#9a3412', '#5b21b6', '#0f766e', '#c2410c', '#1d4ed8', '#db2777'];
    const shopSigns = [
      createBuildingSignTex('☕ 마을 카페', '#78350f'),
      createBuildingSignTex('🥖 베이커리', '#9d174d'),
      createBuildingSignTex('🍕 피자 하우스', '#b91c1c'),
      createBuildingSignTex('🍦 아이스크림', '#0369a1'),
      createBuildingSignTex('🌸 꽃집 플라워', '#15803d'),
      createBuildingSignTex('📚 마을 서점', '#4338ca'),
    ];

    this._shared = {
      roadMat,
      sidewalkMat,
      swNSGeo: new THREE.PlaneGeometry(38, CHUNK_SIZE),
      roadNSGeo: new THREE.PlaneGeometry(26, CHUNK_SIZE),
      swEWGeo: new THREE.PlaneGeometry(CHUNK_SIZE, 38),
      roadEWGeo: new THREE.PlaneGeometry(26, CHUNK_SIZE),
      wallMats: wallColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 })),
      roofMats: roofColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })),
      shopSignMats: shopSigns.map((tex) => new THREE.MeshBasicMaterial({ map: tex })),
      gasSignMat: new THREE.MeshBasicMaterial({ map: createBuildingSignTex('⛽ 마을 24시 주유소 · GAS', '#b91c1c', '#fef08a') }),
      washSignMat: new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🧼 자동 세차장 · CAR WASH', '#0369a1', '#e0f2fe') }),
      dtSignMat: new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🍔 맥드라이브 · DRIVE-THRU', '#b91c1c', '#facc15') }),
      dtOrderScreenMat: new THREE.MeshBasicMaterial({ map: createBuildingSignTex('📺 주문 컴퓨터 [SPACE]', '#065f46', '#6ee7b7') }),
      dtPickupSignMat: new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🪟 픽업 창구 · PICKUP', '#92400e', '#fef08a') }),
      gasCanopyMat: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35, metalness: 0.3 }),
      gasTrimMat: new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.5 }),
      gasPumpMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 }),
      gasPadMat: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 }),
      washArchMat: new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.32, metalness: 0.35 }),
      washGantryMat: new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.45, roughness: 0.3 }),
      washWaterJetMat: new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      washGlassMat: new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.45 }),
      washBrushCyanMat: new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.35, roughness: 0.85 }),
      washBrushPinkMat: new THREE.MeshStandardMaterial({ color: '#ec4899', emissive: '#be185d', emissiveIntensity: 0.3, roughness: 0.85 }),
      dtWallMat: new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.5 }),
      dtRoofMat: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 }),
      dtFloorMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 }),
      dtCounterMat: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 }),
      dtTableMat: new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.45 }),
      dtZoneOrderMat: new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      dtZonePickupMat: new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
      dtKioskBodyMat: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.5 }),
      convSignMat: new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🏪 24시 편의점 · [B]', '#15803d', '#fef08a') }),
      convWallMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 }),
      convStripeGreen: new THREE.MeshStandardMaterial({ color: '#16a34a', emissive: '#15803d', emissiveIntensity: 0.4 }),
      convStripeOrange: new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.4 }),
      pillarMat: new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.6, roughness: 0.3 }),
      winMat: new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.85 }),
      doorMat: new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.75 }),
      trunkMat: new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 }),
      leafMats: ['#22c55e', '#16a34a', '#4ade80', '#15803d'].map(
        (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })
      ),
      shelterBlue: new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.4, roughness: 0.35 }),
      shelterGlass: new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.48 }),
      shelterSignMat: new THREE.MeshBasicMaterial({ color: '#38bdf8' }),
      houseBodyGeos: [
        new THREE.BoxGeometry(13, 6.2, 12),
        new THREE.BoxGeometry(16, 8.4, 14),
        new THREE.BoxGeometry(19, 10.6, 13),
      ],
      houseRoofGeos: [
        new THREE.ConeGeometry(10.2, 4.2, 4),
        new THREE.ConeGeometry(12.2, 4.8, 4),
        new THREE.BoxGeometry(20.2, 1.1, 14.2),
      ],
      doorGeo: new THREE.BoxGeometry(2.1, 3.2, 0.3),
      winGeo: new THREE.BoxGeometry(2.6, 2.0, 0.25),
      signGeo: new THREE.BoxGeometry(8.5, 2.0, 0.28),
      trunkGeo: new THREE.CylinderGeometry(0.35, 0.5, 4.0, 6),
      crownGeo: new THREE.DodecahedronGeometry(2.8, 0),
      shelterRoofGeo: new THREE.BoxGeometry(2.4, 0.24, 6.4),
      shelterBackGeo: new THREE.BoxGeometry(0.16, 3.0, 6.2),
      shelterPoleGeo: new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8),
      shelterHeadGeo: new THREE.BoxGeometry(0.9, 0.9, 0.18),
      gasPadGeo: new THREE.PlaneGeometry(34, 28),
      gasCanopyGeo: new THREE.BoxGeometry(24, 1.3, 15),
      gasTrimGeo: new THREE.BoxGeometry(24.4, 0.35, 15.4),
      gasPillarGeo: new THREE.CylinderGeometry(0.38, 0.38, 6.6, 10),
      gasPumpGeo: new THREE.BoxGeometry(1.1, 2.4, 0.9),
      gasSignGeo: new THREE.BoxGeometry(15, 2.8, 0.35),
      washPadGeo: new THREE.PlaneGeometry(24, 34),
      washWallGeo: new THREE.BoxGeometry(0.7, 6.6, 20),
      washRoofGeo: new THREE.BoxGeometry(14.5, 1.2, 21),
      washRollerVGeo: new THREE.CylinderGeometry(1.15, 1.15, 4.8, 12),
      washRollerHGeo: new THREE.CylinderGeometry(0.95, 0.95, 10.6, 12),
      washSignGeo: new THREE.BoxGeometry(13.5, 2.6, 0.35),
      washGantryBeamGeo: new THREE.BoxGeometry(13.4, 0.85, 1.2),
      washGantryLegGeo: new THREE.BoxGeometry(0.65, 6.2, 0.9),
      washWaterJetGeo: new THREE.PlaneGeometry(10.5, 4.6),
      washGateGeo: new THREE.BoxGeometry(12.6, 5.4, 0.45),
      washBeltGeo: new THREE.BoxGeometry(3.4, 0.14, 21.5),
      washPinGeo: new THREE.BoxGeometry(3.8, 0.48, 0.55),
      washAirArchGeo: new THREE.BoxGeometry(13.2, 1.1, 1.8),
      washAirNozzleGeo: new THREE.CylinderGeometry(0.65, 1.05, 1.3, 12),
      washGateMat: new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4, metalness: 0.3 }),
      washBeltMat: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 }),
      washPinMat: new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.55 }),
      washAirMat: new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.65 }),
      dtPadGeo: new THREE.PlaneGeometry(38, 36),
      dtBuildingGeo: new THREE.BoxGeometry(16, 7.2, 24),
      dtRoofGeo: new THREE.BoxGeometry(17.4, 1.4, 25.4),
      dtSignGeo: new THREE.BoxGeometry(16, 3.0, 0.4),
      dtKioskGeo: new THREE.BoxGeometry(1.2, 3.2, 2.8),
      dtScreenGeo: new THREE.PlaneGeometry(2.5, 1.6),
      dtZoneRingGeo: new THREE.RingGeometry(2.8, 4.2, 24),
      dtPickupWinGeo: new THREE.BoxGeometry(0.4, 2.2, 4.2),
      dtPickupSignGeo: new THREE.BoxGeometry(0.3, 1.6, 5.2),
      dtSideWallGeo: new THREE.BoxGeometry(0.6, 7.2, 24),
      dtBackWallGeo: new THREE.BoxGeometry(16, 7.2, 0.6),
      dtFrontPillarGeo: new THREE.BoxGeometry(4.5, 7.2, 0.6),
      dtHeaderGeo: new THREE.BoxGeometry(7.2, 2.2, 0.6),
      dtInteriorFloorGeo: new THREE.PlaneGeometry(15.6, 23.6),
      dtCounterGeo: new THREE.BoxGeometry(8.5, 1.35, 1.8),
      dtTableGeo: new THREE.BoxGeometry(2.4, 1.0, 2.0),
      dtChairGeo: new THREE.BoxGeometry(1.0, 0.75, 1.0),
      convBodyGeo: new THREE.BoxGeometry(11, 5.4, 12),
      convStripeGeo: new THREE.BoxGeometry(11.3, 0.48, 12.3),
      convSignGeo: new THREE.BoxGeometry(10.2, 2.0, 0.35),
      convGlassGeo: new THREE.BoxGeometry(7.6, 3.2, 0.25),
    };
  }

  _buildInfiniteGround() {
    this.lawnMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1800),
      new THREE.MeshStandardMaterial({ map: createVillageGrassTex(), roughness: 0.92 })
    );
    this.lawnMesh.rotation.x = -Math.PI / 2;
    this.lawnMesh.position.y = 0.14;
    this.lawnMesh.receiveShadow = true;
    this.group.add(this.lawnMesh);
  }

  _buildVillageChunk(cx, cz) {
    const s = this._shared;
    const g = new THREE.Group();
    const baseX = cx * CHUNK_SIZE;
    const baseZ = cz * CHUNK_SIZE;

    // 1. Wide 26m North-South & East-West Boulevards + Sidewalks (skip roads inside Colossal Airport footprint!)
    const blockCenterX = baseX + 60;
    const blockCenterZ = baseZ + 60;
    const isAirportArea = Math.abs(blockCenterX) <= 660 && blockCenterZ >= -620 && blockCenterZ <= -220;
    if (!isAirportArea) {
      const swNS = new THREE.Mesh(s.swNSGeo, s.sidewalkMat);
      swNS.rotation.x = -Math.PI / 2;
      swNS.position.set(baseX, 0.17, baseZ + CHUNK_SIZE * 0.5);
      const rNS = new THREE.Mesh(s.roadNSGeo, s.roadMat);
      rNS.rotation.x = -Math.PI / 2;
      rNS.position.set(baseX, 0.21, baseZ + CHUNK_SIZE * 0.5);
      rNS.receiveShadow = true;

      const swEW = new THREE.Mesh(s.swEWGeo, s.sidewalkMat);
      swEW.rotation.x = -Math.PI / 2;
      swEW.position.set(baseX + CHUNK_SIZE * 0.5, 0.165, baseZ);
      const rEW = new THREE.Mesh(s.roadEWGeo, s.roadMat);
      rEW.rotation.x = -Math.PI / 2;
      rEW.rotation.z = Math.PI / 2;
      rEW.position.set(baseX + CHUNK_SIZE * 0.5, 0.205, baseZ);
      rEW.receiveShadow = true;
      g.add(swNS, rNS, swEW, rEW);
    }

    // Occasional City Bus Stop Shelter along every 2nd block (skip airport & Endless River)!
    const hVal = hash2D(cx, cz);
    const isNearRiverForStop = this.isPointOverRiver(baseX + 17, baseZ + 60, 26);
    if (!isAirportArea && !isNearRiverForStop && hVal % 2 === 0 && !(cx === 0 && cz === 0)) {
      const sg = new THREE.Group();
      sg.position.set(baseX + 17, 0.22, baseZ + 60);
      const roof = new THREE.Mesh(s.shelterRoofGeo, s.shelterBlue);
      roof.position.y = 3.2;
      const back = new THREE.Mesh(s.shelterBackGeo, s.shelterGlass);
      back.position.set(1.1, 1.6, 0);
      const pole = new THREE.Mesh(s.shelterPoleGeo, s.shelterBlue);
      pole.position.set(0, 1.8, 3.4);
      const head = new THREE.Mesh(s.shelterHeadGeo, s.shelterSignMat);
      head.position.set(0, 3.4, 3.4);
      sg.add(roof, back, pole, head);
      g.add(sg);
    }

    // 2. Skip procedural houses on central landmarks, Colossal Airport, OR Real Express Railway Line & Train Stations!
    const isNearRail = this._isNearRealRailCorridor(blockCenterX, blockCenterZ, 44);
    const isLandmarkBlock =
      isAirportArea ||
      isNearRail ||
      (blockCenterX === -180 && (blockCenterZ === -180 || blockCenterZ === -60 || blockCenterZ === 60)) ||
      (blockCenterX === 180 && (blockCenterZ === -180 || blockCenterZ === -60)) ||
      (blockCenterX === 60 && blockCenterZ === 60) ||
      (blockCenterX === -60 && blockCenterZ === 180);

    if (!isLandmarkBlock) {
      const key = `${cx},${cz}`;
      const isGuaranteedGas = cx === 0 && cz === -1; // Right beside Town Square!
      const isGuaranteedWash = cx === -1 && cz === 0; // Car Wash + Adjacent 24H Convenience Store right beside Town Square!
      const isGuaranteedDriveThru = cx === 1 && cz === 0; // Walk-in + Drive-Thru McBurger right beside Town Square!
      // Generous spawning so Gas Stations, Car Washes + Convenience Stores, and Drive-Thru Restaurants are plentiful!
      const isGasBlock = isGuaranteedGas || (!isGuaranteedWash && !isGuaranteedDriveThru && hVal % 4 === 1);
      const isWashBlock = isGuaranteedWash || (!isGasBlock && !isGuaranteedDriveThru && hVal % 4 === 2);
      const isDriveThruBlock = isGuaranteedDriveThru || (!isGasBlock && !isWashBlock && hVal % 4 === 3);

      const addConvenienceStoreAt = (sx, sz) => {
        const cs = new THREE.Group();
        cs.position.set(sx, 0.22, sz);
        const body = new THREE.Mesh(s.convBodyGeo, s.convWallMat);
        body.position.y = 2.7;
        const stripeG = new THREE.Mesh(s.convStripeGeo, s.convStripeGreen);
        stripeG.position.y = 4.6;
        const stripeO = new THREE.Mesh(s.convStripeGeo, s.convStripeOrange);
        stripeO.position.y = 5.15;
        const signF = new THREE.Mesh(s.convSignGeo, s.convSignMat);
        signF.position.set(0, 6.2, 6.1);
        const signB = new THREE.Mesh(s.convSignGeo, s.convSignMat);
        signB.position.set(0, 6.2, -6.1);
        signB.rotation.y = Math.PI;
        const winF = new THREE.Mesh(s.convGlassGeo, s.washGlassMat);
        winF.position.set(0, 2.0, 6.08);
        cs.add(body, stripeG, stripeO, signF, signB, winF);
        g.add(cs);
        const szObj = { pos: new THREE.Vector3(sx, 0.22, sz), radius: 14, name: '🏪 마을 24시 편의점' };
        this.chunkStoreZones.set(`${key}_${sx}_${sz}`, szObj);
      };

      if (isGasBlock) {
        // ⛽ 3D Drive-Through Village Gas Station + Mini Mart!
        const gs = new THREE.Group();
        gs.position.set(blockCenterX - 6, 0.22, blockCenterZ);
        const pad = new THREE.Mesh(s.gasPadGeo, s.gasPadMat);
        pad.rotation.x = -Math.PI / 2;
        pad.position.y = 0.02;
        const canopy = new THREE.Mesh(s.gasCanopyGeo, s.gasCanopyMat);
        canopy.position.y = 6.9;
        const trim = new THREE.Mesh(s.gasTrimGeo, s.gasTrimMat);
        trim.position.y = 6.2;
        const signF = new THREE.Mesh(s.gasSignGeo, s.gasSignMat);
        signF.position.set(0, 7.1, 7.7);
        const signB = new THREE.Mesh(s.gasSignGeo, s.gasSignMat);
        signB.position.set(0, 7.1, -7.7);
        signB.rotation.y = Math.PI;
        gs.add(pad, canopy, trim, signF, signB);
        [-9.5, 9.5].forEach((px) => {
          [-5.5, 5.5].forEach((pz) => {
            const pil = new THREE.Mesh(s.gasPillarGeo, s.pillarMat);
            pil.position.set(px, 3.3, pz);
            gs.add(pil);
          });
        });
        [-4.8, 4.8].forEach((px) => {
          const pump = new THREE.Mesh(s.gasPumpGeo, s.gasPumpMat);
          pump.position.set(px, 1.2, 0);
          gs.add(pump);
        });
        g.add(gs);
        this.gasStations.set(key, { pos: new THREE.Vector3(blockCenterX - 6, 0.22, blockCenterZ), radius: 15 });
        // Also place a 24H Convenience Store right beside the Gas Station!
        addConvenienceStoreAt(blockCenterX + 18, blockCenterZ);
      } else if (isWashBlock) {
        // 🧼 3D Drive-Through Automatic Car Wash with MOVING Machinery + 🏪 24H Convenience Store RIGHT NEXT DOOR!
        const cw = new THREE.Group();
        cw.position.set(blockCenterX - 8, 0.22, blockCenterZ);
        const pad = new THREE.Mesh(s.washPadGeo, s.gasPadMat);
        pad.rotation.x = -Math.PI / 2;
        pad.position.y = 0.02;
        const wallL = new THREE.Mesh(s.washWallGeo, s.washGlassMat);
        wallL.position.set(-7.0, 3.3, 0);
        const wallR = new THREE.Mesh(s.washWallGeo, s.washGlassMat);
        wallR.position.set(7.0, 3.3, 0);
        const roof = new THREE.Mesh(s.washRoofGeo, s.washArchMat);
        roof.position.set(0, 6.8, 0);
        const signF = new THREE.Mesh(s.washSignGeo, s.washSignMat);
        signF.position.set(0, 7.0, 10.7);
        const signB = new THREE.Mesh(s.washSignGeo, s.washSignMat);
        signB.position.set(0, 7.0, -10.7);
        signB.rotation.y = Math.PI;

        // Moving Robotic Wash Gantry Arch (slides back & forth along tunnel rails!)
        const gantry = new THREE.Group();
        const gBeam = new THREE.Mesh(s.washGantryBeamGeo, s.washGantryMat);
        gBeam.position.set(0, 6.0, 0);
        const gLegL = new THREE.Mesh(s.washGantryLegGeo, s.washGantryMat);
        gLegL.position.set(-6.35, 3.1, 0);
        const gLegR = new THREE.Mesh(s.washGantryLegGeo, s.washGantryMat);
        gLegR.position.set(6.35, 3.1, 0);
        const waterJet = new THREE.Mesh(s.washWaterJetGeo, s.washWaterJetMat);
        waterJet.position.set(0, 3.4, 0.65);

        // Swinging & Spinning Side Foam Rollers mounted inside the moving gantry!
        const brushL = new THREE.Mesh(s.washRollerVGeo, s.washBrushCyanMat);
        brushL.position.set(-4.4, 2.6, 0);
        const brushR = new THREE.Mesh(s.washRollerVGeo, s.washBrushCyanMat);
        brushR.position.set(4.4, 2.6, 0);
        const brushTop = new THREE.Mesh(s.washRollerHGeo, s.washBrushPinkMat);
        brushTop.rotation.z = Math.PI / 2;
        brushTop.position.set(0, 4.9, 0);
        gantry.add(gBeam, gLegL, gLegR, waterJet, brushL, brushR, brushTop);

        // Secondary swinging rear foam brushes for full tunnel scrubbing!
        const brushL2 = new THREE.Mesh(s.washRollerVGeo, s.washBrushPinkMat);
        brushL2.position.set(-4.3, 2.6, 5.2);
        const brushR2 = new THREE.Mesh(s.washRollerVGeo, s.washBrushPinkMat);
        brushR2.position.set(4.3, 2.6, 5.2);

        // 🚪 Entrance Automatic Lifting Gate Door (Z = +10.4)
        const entryGate = new THREE.Mesh(s.washGateGeo, s.washGateMat);
        entryGate.position.set(0, 2.8, 10.4);

        // ⛓️ Conveyor Belt Track + Moving Wheel-Lock Pin (pulls car smoothly from entrance -> center -> air dryer -> exit!)
        const belt = new THREE.Mesh(s.washBeltGeo, s.washBeltMat);
        belt.position.set(0, 0.08, 0);
        const lockPin = new THREE.Mesh(s.washPinGeo, s.washPinMat);
        lockPin.position.set(0, 0.3, 8.8);

        // 💨 Exit High-Power Air Dryer Blower Arch (Z = -7.8)
        const airArch = new THREE.Mesh(s.washAirArchGeo, s.washAirMat);
        airArch.position.set(0, 5.8, -7.8);
        const airNozL = new THREE.Mesh(s.washAirNozzleGeo, s.pillarMat);
        airNozL.position.set(-2.4, 5.0, -7.8);
        const airNozR = new THREE.Mesh(s.washAirNozzleGeo, s.pillarMat);
        airNozR.position.set(2.4, 5.0, -7.8);

        cw.add(pad, wallL, wallR, roof, signF, signB, gantry, brushL2, brushR2, entryGate, belt, lockPin, airArch, airNozL, airNozR);
        g.add(cw);
        this.carWashes.set(key, {
          key,
          pos: new THREE.Vector3(blockCenterX - 8, 0.22, blockCenterZ),
          entryPos: new THREE.Vector3(blockCenterX - 8, 0.22, blockCenterZ + 11.2),
          centerPos: new THREE.Vector3(blockCenterX - 8, 0.22, blockCenterZ),
          airPos: new THREE.Vector3(blockCenterX - 8, 0.22, blockCenterZ - 7.8),
          exitPos: new THREE.Vector3(blockCenterX - 8, 0.22, blockCenterZ - 15.5),
          radius: 13.5,
          entryGate,
          lockPin,
        });
        this.washBrushes.set(key, {
          gantry,
          waterJet,
          entryGate,
          lockPin,
          leftBrushes: [brushL, brushL2],
          rightBrushes: [brushR, brushR2],
          top: brushTop,
          phase: (hVal % 100) * 0.1,
        });

        // 🏪 24H Convenience Store placed RIGHT NEXT TO the Car Wash!
        addConvenienceStoreAt(blockCenterX + 12, blockCenterZ + 12);

        // 🍔 Mini Drive-Thru Kiosk & Pickup Window ALSO right next to the Car Wash + Convenience Store Plaza!
        const miniDt = new THREE.Group();
        miniDt.position.set(blockCenterX + 14, 0.22, blockCenterZ - 14);
        const dtRoofSmall = new THREE.Mesh(s.convBodyGeo, s.dtRoofMat);
        dtRoofSmall.scale.set(0.95, 0.9, 0.85);
        dtRoofSmall.position.y = 2.4;
        const dtSignSmall = new THREE.Mesh(s.convSignGeo, s.dtSignMat);
        dtSignSmall.position.set(0, 5.5, 5.4);
        const dtKioskS = new THREE.Mesh(s.dtKioskGeo, s.dtKioskBodyMat);
        dtKioskS.position.set(-7.5, 1.6, 5.5);
        const dtScreenS = new THREE.Mesh(s.dtScreenGeo, s.dtOrderScreenMat);
        dtScreenS.rotation.y = -Math.PI / 2;
        dtScreenS.position.set(-8.15, 2.0, 5.5);
        const ordRingS = new THREE.Mesh(s.dtZoneRingGeo, s.dtZoneOrderMat);
        ordRingS.rotation.x = -Math.PI / 2;
        ordRingS.position.set(-11.5, 0.06, 5.5);
        const pickRingS = new THREE.Mesh(s.dtZoneRingGeo, s.dtZonePickupMat);
        pickRingS.rotation.x = -Math.PI / 2;
        pickRingS.position.set(-11.5, 0.06, -5.5);
        miniDt.add(dtRoofSmall, dtSignSmall, dtKioskS, dtScreenS, ordRingS, pickRingS);
        g.add(miniDt);
        this.driveThrus.set(`${key}_washdt`, {
          pos: new THREE.Vector3(blockCenterX + 14, 0.22, blockCenterZ - 14),
          orderPos: new THREE.Vector3(blockCenterX + 2.5, 0.22, blockCenterZ - 8.5),
          pickupPos: new THREE.Vector3(blockCenterX + 2.5, 0.22, blockCenterZ - 19.5),
        });
      } else if (isDriveThruBlock) {
        // 🍔 McDonald's-Style WALK-IN + DRIVE-THRU Restaurant! (Walk right inside the dining hall OR drive through!)
        const dtGroup = new THREE.Group();
        dtGroup.position.set(blockCenterX, 0.22, blockCenterZ);
        const pad = new THREE.Mesh(s.dtPadGeo, s.gasPadMat);
        pad.rotation.x = -Math.PI / 2;
        pad.position.y = 0.02;

        // Open-Interior Walk-In Restaurant Hall centered at X = +6, Z = 0 (open front entrance at Z = +12!)
        const inFloor = new THREE.Mesh(s.dtInteriorFloorGeo, s.dtFloorMat);
        inFloor.rotation.x = -Math.PI / 2;
        inFloor.position.set(6, 0.06, 0);
        const wallL = new THREE.Mesh(s.dtSideWallGeo, s.dtWallMat);
        wallL.position.set(-1.7, 3.6, 0);
        const wallR = new THREE.Mesh(s.dtSideWallGeo, s.dtWallMat);
        wallR.position.set(13.7, 3.6, 0);
        const wallB = new THREE.Mesh(s.dtBackWallGeo, s.dtWallMat);
        wallB.position.set(6, 3.6, -11.7);
        // Front wall with wide 7m OPEN walk-in doorway so Sans can literally walk straight into the restaurant!
        const frontL = new THREE.Mesh(s.dtFrontPillarGeo, s.dtWallMat);
        frontL.position.set(0.3, 3.6, 11.7);
        const frontR = new THREE.Mesh(s.dtFrontPillarGeo, s.dtWallMat);
        frontR.position.set(11.7, 3.6, 11.7);
        const frontHeader = new THREE.Mesh(s.dtHeaderGeo, s.dtRoofMat);
        frontHeader.position.set(6, 6.1, 11.7);
        const roof = new THREE.Mesh(s.dtRoofGeo, s.dtRoofMat);
        roof.position.set(6, 7.8, 0);
        const mainSignF = new THREE.Mesh(s.dtSignGeo, s.dtSignMat);
        mainSignF.position.set(6, 8.6, 12.9);
        const mainSignB = new THREE.Mesh(s.dtSignGeo, s.dtSignMat);
        mainSignB.position.set(6, 8.6, -12.9);
        mainSignB.rotation.y = Math.PI;

        // Inside the Restaurant: Red-Gold Order Counter + Indoor Order Menu Screen + Dining Tables & Chairs!
        const counter = new THREE.Mesh(s.dtCounterGeo, s.dtCounterMat);
        counter.position.set(6, 0.68, -7.2);
        const indoorMenu = new THREE.Mesh(s.dtScreenGeo, s.dtOrderScreenMat);
        indoorMenu.position.set(6, 4.0, -11.3);
        const indoorRing = new THREE.Mesh(s.dtZoneRingGeo, s.dtZoneOrderMat);
        indoorRing.rotation.x = -Math.PI / 2;
        indoorRing.position.set(6, 0.08, -3.2);
        dtGroup.add(inFloor, wallL, wallR, wallB, frontL, frontR, frontHeader, roof, mainSignF, mainSignB, counter, indoorMenu, indoorRing);

        // 4 Dining Tables + Chairs inside the restaurant hall!
        [
          [2.0, 2.5],
          [10.0, 2.5],
          [2.0, 7.2],
          [10.0, 7.2],
        ].forEach(([tx, tz]) => {
          const tbl = new THREE.Mesh(s.dtTableGeo, s.dtTableMat);
          tbl.position.set(tx, 0.52, tz);
          const ch1 = new THREE.Mesh(s.dtChairGeo, s.dtRoofMat);
          ch1.position.set(tx, 0.38, tz - 1.5);
          const ch2 = new THREE.Mesh(s.dtChairGeo, s.dtRoofMat);
          ch2.position.set(tx, 0.38, tz + 1.5);
          dtGroup.add(tbl, ch1, ch2);
        });

        // Station 1 (Outdoor Drive-Thru): 📺 Order Computer Kiosk at lane entrance (X = -10.5, Z = +9)
        const kiosk = new THREE.Mesh(s.dtKioskGeo, s.dtKioskBodyMat);
        kiosk.position.set(-4.2, 1.6, 9);
        const screen = new THREE.Mesh(s.dtScreenGeo, s.dtOrderScreenMat);
        screen.rotation.y = -Math.PI / 2;
        screen.position.set(-4.85, 2.0, 9);
        const orderRing = new THREE.Mesh(s.dtZoneRingGeo, s.dtZoneOrderMat);
        orderRing.rotation.x = -Math.PI / 2;
        orderRing.position.set(-10.5, 0.06, 9);

        // Station 2 (Outdoor Drive-Thru): 🪟 Forward Pickup Window along the same lane (X = -10.5, Z = -8)
        const winFrame = new THREE.Mesh(s.dtPickupWinGeo, s.winMat);
        winFrame.position.set(-2.1, 2.3, -8);
        const pickupSign = new THREE.Mesh(s.dtPickupSignGeo, s.dtPickupSignMat);
        pickupSign.rotation.y = -Math.PI / 2;
        pickupSign.position.set(-2.25, 4.6, -8);
        const pickupRing = new THREE.Mesh(s.dtZoneRingGeo, s.dtZonePickupMat);
        pickupRing.rotation.x = -Math.PI / 2;
        pickupRing.position.set(-10.5, 0.06, -8);

        dtGroup.add(pad, kiosk, screen, orderRing, winFrame, pickupSign, pickupRing);
        g.add(dtGroup);
        this.driveThrus.set(key, {
          pos: new THREE.Vector3(blockCenterX, 0.22, blockCenterZ),
          orderPos: new THREE.Vector3(blockCenterX - 10.5, 0.22, blockCenterZ + 9),
          pickupPos: new THREE.Vector3(blockCenterX - 10.5, 0.22, blockCenterZ - 8),
          indoorCounterPos: new THREE.Vector3(blockCenterX + 6, 0.22, blockCenterZ - 3.2),
        });
      } else {
        // Residential block + occasional extra 24H Convenience Store on corner!
        if (hVal % 2 === 0) {
          addConvenienceStoreAt(blockCenterX - 20, blockCenterZ + 20);
        }
        const offsets = [
          [-22, -20],
          [22, -20],
          [0, 22],
        ];
        const dims = [
          { w: 13, h: 6.2, d: 12 },
          { w: 16, h: 8.4, d: 14 },
          { w: 19, h: 10.6, d: 13 },
        ];
        offsets.forEach(([ox, oz], k) => {
          const subH = hash2D(cx * 7 + k * 13, cz * 11 + k * 29);
          const typeIdx = subH % 3;
          const dim = dims[typeIdx];
          const hx = blockCenterX + ox;
          const hz = blockCenterZ + oz;

          const hg = new THREE.Group();
          hg.position.set(hx, 0.22, hz);
          const body = new THREE.Mesh(s.houseBodyGeos[typeIdx], s.wallMats[subH % s.wallMats.length]);
          body.position.y = dim.h * 0.5;
          const roof = new THREE.Mesh(s.houseRoofGeos[typeIdx], s.roofMats[(subH >>> 4) % s.roofMats.length]);
          if (typeIdx < 2) {
            roof.rotation.y = Math.PI / 4;
            roof.position.y = dim.h + (typeIdx === 0 ? 2.1 : 2.4);
          } else {
            roof.position.y = dim.h + 0.55;
          }
          const door = new THREE.Mesh(s.doorGeo, s.doorMat);
          door.position.set(0, 1.6, dim.d * 0.5 + 0.12);
          const winL = new THREE.Mesh(s.winGeo, s.winMat);
          winL.position.set(-dim.w * 0.28, dim.h * 0.58, dim.d * 0.5 + 0.12);
          const winR = new THREE.Mesh(s.winGeo, s.winMat);
          winR.position.set(dim.w * 0.28, dim.h * 0.58, dim.d * 0.5 + 0.12);
          hg.add(body, roof, door, winL, winR);

          // Add cozy colorful village shop signs on ~35% of buildings!
          if ((subH >>> 8) % 3 === 0) {
            const sign = new THREE.Mesh(s.signGeo, s.shopSignMats[(subH >>> 10) % s.shopSignMats.length]);
            sign.position.set(0, dim.h - 1.2, dim.d * 0.5 + 0.24);
            hg.add(sign);
          }
          g.add(hg);

          // Yard tree right beside each house
          const trunk = new THREE.Mesh(s.trunkGeo, s.trunkMat);
          trunk.position.set(hx + dim.w * 0.7, 2.2, hz - 3);
          const crown = new THREE.Mesh(s.crownGeo, s.leafMats[(subH >>> 6) % s.leafMats.length]);
          crown.position.set(hx + dim.w * 0.7, 5.4, hz - 3);
          g.add(trunk, crown);
        });
      }
    }

    return g;
  }

  _updateChunksAround(px, pz) {
    const pcx = Math.floor(px / CHUNK_SIZE);
    const pcz = Math.floor(pz / CHUNK_SIZE);
    if (pcx === this._lastChunkX && pcz === this._lastChunkZ) return;
    this._lastChunkX = pcx;
    this._lastChunkZ = pcz;

    const needed = new Set();
    for (let dx = -CHUNK_RADIUS; dx <= CHUNK_RADIUS; dx++) {
      for (let dz = -CHUNK_RADIUS; dz <= CHUNK_RADIUS; dz++) {
        const cx = pcx + dx;
        const cz = pcz + dz;
        const key = `${cx},${cz}`;
        needed.add(key);
        if (!this.chunkMap.has(key)) {
          const chunk = this._buildVillageChunk(cx, cz);
          this.group.add(chunk);
          this.chunkMap.set(key, chunk);
        }
      }
    }

    for (const [key, chunk] of this.chunkMap.entries()) {
      if (!needed.has(key)) {
        this.group.remove(chunk);
        this.chunkMap.delete(key);
        this.gasStations.delete(key);
        this.carWashes.delete(key);
        this.washBrushes.delete(key);
        this.driveThrus.delete(key);
        this.driveThrus.delete(`${key}_washdt`);
        for (const sk of Array.from(this.chunkStoreZones.keys())) {
          if (sk.startsWith(`${key}_`)) this.chunkStoreZones.delete(sk);
        }
      }
    }
  }

  /**
   * Detect if player is near a Drive-Thru Order Computer ('order'), Forward Pickup Window ('pickup'), OR Walk-In Restaurant Counter ('indoor')!
   */
  getDriveThruNear(playerPos) {
    if (!playerPos) return null;
    for (const dt of this.driveThrus.values()) {
      if (Math.hypot(playerPos.x - dt.orderPos.x, playerPos.z - dt.orderPos.z) < 9.5) {
        return { station: 'order', pos: dt.orderPos, pickupPos: dt.pickupPos };
      }
      if (Math.hypot(playerPos.x - dt.pickupPos.x, playerPos.z - dt.pickupPos.z) < 9.5) {
        return { station: 'pickup', pos: dt.pickupPos };
      }
      if (dt.indoorCounterPos && Math.hypot(playerPos.x - dt.indoorCounterPos.x, playerPos.z - dt.indoorCounterPos.z) < 7.5) {
        return { station: 'indoor', pos: dt.indoorCounterPos };
      }
    }
    return null;
  }

  /**
   * Check whether the player drove into a Village Gas Station (⛽) or Automatic Car Wash (🧼)!
   */
  checkServiceStations(playerPos) {
    if (this._serviceCooldown > 0 || !playerPos) return null;
    // Never pull flying/airborne vehicles above roofs into ground gas stations or car washes!
    if (playerPos.y > 4.2) return null;
    for (const gs of this.gasStations.values()) {
      if (Math.hypot(playerPos.x - gs.pos.x, playerPos.z - gs.pos.z) < gs.radius) {
        this._serviceCooldown = 5.5;
        return { type: 'gas', pos: gs.pos };
      }
    }
    for (const cw of this.carWashes.values()) {
      // Only trigger Car Wash when driving on the ground (y <= 3.2) strictly inside the tunnel bay—never when above or passing beside it!
      if (
        playerPos.y <= 3.2 &&
        Math.abs(playerPos.x - cw.pos.x) < 4.5 &&
        Math.abs(playerPos.z - cw.pos.z) < 9.0
      ) {
        this._serviceCooldown = 11.5;
        return { type: 'carwash', wash: cw, pos: cw.pos };
      }
    }
    return null;
  }

  _buildCentralPlazaAndLandmarks() {
    // ⛲ Central Town Square Fountain Roundabout & Clock Tower at (0, 0)!
    const plazaMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 });
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(24, 24.5, 0.32, 32), plazaMat);
    plaza.position.set(0, 0.24, 0);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.5, 1.4, 24), plazaMat);
    basin.position.set(0, 0.9, 0);
    this.fountainWater = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 8.6, 0.3, 24),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.65, roughness: 0.15 })
    );
    this.fountainWater.position.set(0, 1.52, 0);

    const towerMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 });
    const clockBase = new THREE.Mesh(new THREE.BoxGeometry(4.8, 16, 4.8), towerMat);
    clockBase.position.set(0, 9.0, 0);
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 5.05, 18),
      new THREE.MeshBasicMaterial({ color: '#fef08a' })
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 14.0, 0);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6.8, 4), roofMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(0, 20.4, 0);
    this.group.add(plaza, basin, this.fountainWater, clockBase, clockFace, spire);

    const buildLandmark = (x, z, w, h, d, wallCol, roofCol, label, bgHex) => {
      const g = new THREE.Group();
      g.position.set(x, 0.22, z);
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: wallCol, roughness: 0.6 }));
      body.position.y = h / 2;
      body.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.2, d + 1.2), new THREE.MeshStandardMaterial({ color: roofCol, roughness: 0.5 }));
      roof.position.y = h + 0.6;
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w - 2, 14), 3.0, 0.35),
        new THREE.MeshBasicMaterial({ map: createBuildingSignTex(label, bgHex) })
      );
      sign.position.set(0, h - 1.2, d / 2 + 0.25);
      g.add(body, roof, sign);
      this.group.add(g);
    };

    buildLandmark(180, -180, 36, 11, 24, '#fee2e2', '#dc2626', '🚒 마을 119 소방서', '#b91c1c');
    buildLandmark(180, -60, 34, 11, 24, '#dbeafe', '#1d4ed8', '🚓 마을 경찰서', '#1e3a8a');
    buildLandmark(-180, -60, 32, 10, 22, '#fce7f3', '#db2777', '🥐 마을 베이커리 & 카페', '#9d174d');

    // 🛒 WALK-IN 3D VILLAGE SUPERMARKET & SNACK SHOP WITH ANIMATED SHOPPERS BUYING GROCERIES!
    this._buildWalkInSupermarketAndShoppers(-60, 180);

    const store = createConvenienceStoreMesh('🏪 마을 중앙 24시 편의점');
    store.group.position.set(58, 0.22, 56);
    store.group.rotation.y = -Math.PI * 0.25;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({ pos: new THREE.Vector3(50, 0.22, 48), radius: 18, name: '🏪 마을 중앙 24시 편의점' });

    // Spawn 2 animated shoppers browsing & holding shopping bags right in front of the Town Square Convenience Store!
    this._spawnShopperNpc(50, 50, 54, 46, '#38bdf8', '#f97316');
    this._spawnShopperNpc(46, 52, 52, 56, '#ec4899', '#22c55e');
  }

  /**
   * 🏫🎓 TWO FULL WALK-IN 3D VILLAGE SCHOOLS (Elementary School + High School with Classrooms, Soccer Field, Basketball Court & Yellow School Bus!)
   */
  _buildVillageSchools() {
    const deskWood = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.7 });
    const boardGreen = new THREE.MeshStandardMaterial({ color: '#065f46', roughness: 0.75 });
    const frameBrown = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 });
    const floorMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 });
    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.3 });

    const buildWalkInSchool = (sx, sz, wallHex, roofHex, signText, signBg, isElementary) => {
      const sg = new THREE.Group();
      sg.position.set(sx, 0.22, sz);

      const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.62 });
      const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.5 });

      // Walk-in Classroom Floor + Open Front Double Entrance (10m wide doorway!)
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 20), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.05;
      const wallB = new THREE.Mesh(new THREE.BoxGeometry(36, 10, 0.8), wallMat);
      wallB.position.set(0, 5, -9.6);
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 10, 20), wallMat);
      wallL.position.set(-17.6, 5, 0);
      const wallR = wallL.clone();
      wallR.position.x = 17.6;
      const frontL = new THREE.Mesh(new THREE.BoxGeometry(12.5, 10, 0.8), wallMat);
      frontL.position.set(-11.75, 5, 9.6);
      const frontR = frontL.clone();
      frontR.position.x = 11.75;
      const frontTop = new THREE.Mesh(new THREE.BoxGeometry(11, 3.6, 0.8), wallMat);
      frontTop.position.set(0, 8.2, 9.6);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(38, 1.4, 22), roofMat);
      roof.position.y = 10.6;

      // Iconic School Roof Clock Tower + Round School Clock Face!
      const clockBox = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.6, 4.6), wallMat);
      clockBox.position.set(0, 13.4, 5.2);
      const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.4, 4), roofMat);
      clockRoof.rotation.y = Math.PI / 4;
      clockRoof.position.set(0, 17.4, 5.2);
      const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.16, 18), whiteMat);
      clockFace.rotation.x = Math.PI / 2;
      clockFace.position.set(0, 13.6, 7.55);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(24, 3.4, 0.45),
        new THREE.MeshBasicMaterial({ map: createBuildingSignTex(signText, signBg, '#fef08a') })
      );
      sign.position.set(0, 8.4, 10.2);

      // Inside Classroom: Giant Green Chalkboard with Real Chalk Lessons, Teacher Lecturing & 6 Seated Students Studying!
      const chalkFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.4, 0.25), frameBrown);
      chalkFrame.position.set(0, 3.6, -9.05);
      const chalkTex = createBuildingSignTex(
        isElementary ? '📚 1+1=2 · A B C · 가나다!' : '📐 E=mc² · x²+y²=r² · STUDY!',
        '#065f46',
        '#f8fafc'
      );
      const chalkBoard = new THREE.Mesh(
        new THREE.BoxGeometry(10.0, 2.9, 0.3),
        new THREE.MeshBasicMaterial({ map: chalkTex })
      );
      chalkBoard.position.set(0, 3.6, -9.0);
      const podium = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.3), deskWood);
      podium.position.set(0, 0.6, -6.4);
      sg.add(floor, wallB, wallL, wallR, frontL, frontR, frontTop, roof, clockBox, clockRoof, clockFace, sign, chalkFrame, chalkBoard, podium);

      // 👩‍🏫 Animated 3D Teacher standing at the Chalkboard holding a Pointer Stick & Teaching!
      const skinMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
      const teacherSuit = new THREE.MeshStandardMaterial({ color: isElementary ? '#7c3aed' : '#1e3a8a', roughness: 0.6 });
      const darkPants = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 });
      const bookWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
      const pencilYel = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4 });
      const teacherG = new THREE.Group();
      teacherG.position.set(1.6, 0, -7.5);
      const tLegs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.24), darkPants);
      tLegs.position.y = 0.42;
      const tTorso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.75, 0.32), teacherSuit);
      tTorso.position.y = 1.22;
      const tHead = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), skinMat);
      tHead.position.y = 1.84;
      const tArmR = new THREE.Group();
      tArmR.position.set(0.36, 1.48, 0);
      const tSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.16), teacherSuit);
      tSleeve.position.y = -0.24;
      const pointer = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 6), deskWood);
      pointer.rotation.x = Math.PI / 2;
      pointer.position.set(0, -0.45, -0.55);
      tArmR.add(tSleeve, pointer);
      teacherG.add(tLegs, tTorso, tHead, tArmR);
      sg.add(teacherG);
      this.classroomActors.push({ kind: 'teacher', group: teacherG, armR: tArmR, head: tHead, phase: isElementary ? 0 : 2.1 });

      // 👧👦 6 Wooden Student Desks, Open Notebooks, Pencils & Animated Seated Students Studying & Raising Hands!
      const studentShirts = ['#38bdf8', '#f472b6', '#22c55e', '#f97316', '#a855f7', '#eab308'];
      let stuIdx = 0;
      for (let row = 0; row < 2; row++) {
        for (let col = -1; col <= 1; col++) {
          const dx = col * 4.8;
          const dz = -2.5 + row * 4.2;
          const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.25), deskWood);
          desk.position.set(dx, 0.48, dz);
          const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.54), bookWhite);
          notebook.position.set(dx, 0.99, dz - 0.08);
          const chair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 0.8), frameBrown);
          chair.position.set(dx, 0.26, dz + 0.98);
          sg.add(desk, notebook, chair);

          const stG = new THREE.Group();
          stG.position.set(dx, 0.52, dz + 0.92);
          stG.rotation.y = Math.PI; // Facing straight toward the chalkboard & teacher (-Z)!
          const shirtM = new THREE.MeshStandardMaterial({ color: studentShirts[stuIdx % studentShirts.length], roughness: 0.65 });
          const stTorso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.28), shirtM);
          stTorso.position.y = 0.34;
          const stHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
          stHead.position.y = 0.86;
          // Right arm holding a yellow pencil & writing in the notebook!
          const stArmR = new THREE.Group();
          stArmR.position.set(0.3, 0.52, 0.08);
          const stSlR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.14), shirtM);
          stSlR.position.y = -0.2;
          const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), pencilYel);
          pen.position.set(0, -0.44, 0.12);
          pen.rotation.x = 0.7;
          stArmR.add(stSlR, pen);
          // Left arm (occasionally raises straight up to ask the teacher a question!)
          const stArmL = new THREE.Group();
          stArmL.position.set(-0.3, 0.52, 0.08);
          const stSlL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.14), shirtM);
          stSlL.position.y = -0.2;
          stArmL.add(stSlL);
          stG.add(stTorso, stHead, stArmR, stArmL);
          sg.add(stG);
          this.classroomActors.push({
            kind: 'student',
            head: stHead,
            armR: stArmR,
            armL: stArmL,
            phase: stuIdx * 1.15 + (isElementary ? 0 : 3.3),
            raisesHand: stuIdx % 2 === 0,
          });
          stuIdx++;
        }
      }

      // Flagpole out front!
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 11.5, 8), poleMat);
      fp.position.set(-14, 5.75, 14.5);
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 1.8, 0.08),
        new THREE.MeshStandardMaterial({ color: isElementary ? '#38bdf8' : '#f43f5e', roughness: 0.5 })
      );
      flag.position.set(-12.4, 10.3, 14.5);
      sg.add(fp, flag);

      if (isElementary) {
        // ⚽ Green Soccer Playground + White Goalposts + Colorful Slide + Parked Yellow SCHOOL BUS!
        const pitch = new THREE.Mesh(
          new THREE.PlaneGeometry(34, 18),
          new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.9 })
        );
        pitch.rotation.x = -Math.PI / 2;
        pitch.position.set(0, 0.04, 24);
        sg.add(pitch);
        [-14.5, 14.5].forEach((gx) => {
          const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 0.24), whiteMat);
          postL.position.set(gx, 1.5, 21.5);
          const postR = postL.clone();
          postR.position.z = 26.5;
          const cross = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 5.2), whiteMat);
          cross.position.set(gx, 3.0, 24);
          sg.add(postL, postR, cross);
        });
        // Parked Yellow 3D School Bus out front!
        const busG = new THREE.Group();
        busG.position.set(13.5, 0, 14.2);
        busG.rotation.y = -Math.PI / 2;
        const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.3, 8.2), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 }));
        busBody.position.y = 1.65;
        const busWin = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.72, 6.2), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.1 }));
        busWin.position.y = 2.1;
        busG.add(busBody, busWin);
        sg.add(busG);
      } else {
        // 🏀 Outdoor High School Basketball Court with Twin Orange Hoops!
        const court = new THREE.Mesh(
          new THREE.PlaneGeometry(28, 16),
          new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.75 })
        );
        court.rotation.x = -Math.PI / 2;
        court.position.set(0, 0.04, 23);
        sg.add(court);
        [-12, 12].forEach((hx) => {
          const hp = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 0.25), poleMat);
          hp.position.set(hx, 2.1, 23);
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 2.4), whiteMat);
          board.position.set(hx * 0.96, 3.8, 23);
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 14), new THREE.MeshStandardMaterial({ color: '#f97316' }));
          rim.rotation.x = Math.PI / 2;
          rim.position.set(hx * 0.91, 3.45, 23);
          sg.add(hp, board, rim);
        });
      }

      this.group.add(sg);
    };

    buildWalkInSchool(-180, -180, '#fef3c7', '#b45309', '🏫 마을 초등학교 · ELEMENTARY SCHOOL', '#92400e', true);
    buildWalkInSchool(-180, 60, '#dbeafe', '#1d4ed8', '🎓 마을 중·고등학교 · VILLAGE HIGH SCHOOL', '#1e3a8a', false);

    // Friendly strolling student NPCs with colorful backpacks around both schools!
    this._spawnShopperNpc(-188, -162, -172, -162, '#38bdf8', '#facc15');
    this._spawnShopperNpc(-174, -158, -186, -152, '#f472b6', '#22c55e');
    this._spawnShopperNpc(-186, 76, -172, 76, '#60a5fa', '#ef4444');
    this._spawnShopperNpc(-174, 80, -188, 84, '#a855f7', '#f97316');
  }

  /**
   * 🚦 REAL WORKING 4-WAY OVERHEAD 3D TRAFFIC LIGHTS & ZEBRA CROSSWALKS across Village Intersections!
   * Cycles smoothly Red -> Yellow -> Green; Village AI traffic cars obey red lights and stop cleanly!
   */
  _buildTrafficLights() {
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.35 });
    const boxMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });

    const intersections = [
      { x: 0, z: -120 },
      { x: -120, z: -120 },
      { x: 120, z: -120 },
      { x: -120, z: 0 },
      { x: 120, z: 0 },
      { x: 0, z: 120 },
    ];

    intersections.forEach((inter, idx) => {
      const ig = new THREE.Group();
      ig.position.set(inter.x, 0.22, inter.z);

      // Shared glowing lens materials for this intersection's N/S vs E/W directions!
      const nsRed = new THREE.MeshBasicMaterial({ color: '#450a0a' });
      const nsYel = new THREE.MeshBasicMaterial({ color: '#422006' });
      const nsGrn = new THREE.MeshBasicMaterial({ color: '#22c55e' });
      const ewRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });
      const ewYel = new THREE.MeshBasicMaterial({ color: '#422006' });
      const ewGrn = new THREE.MeshBasicMaterial({ color: '#052e16' });

      const addSignalPost = (px, pz, rotY, mats) => {
        const pg = new THREE.Group();
        pg.position.set(px, 0, pz);
        pg.rotation.y = rotY;
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 7.6, 8), poleMat);
        mast.position.y = 3.8;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.26, 0.26), poleMat);
        arm.position.set(-3.2, 7.2, 0);
        // Horizontal 3-Lamp Signal Housing hanging cleanly over the traffic lane!
        const housing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 0.56), boxMat);
        housing.position.set(-4.6, 6.85, 0);
        const lGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.62, 12);
        lGeo.rotateX(Math.PI / 2);
        const rLamp = new THREE.Mesh(lGeo, mats.red);
        rLamp.position.set(-5.4, 6.85, 0);
        const yLamp = new THREE.Mesh(lGeo, mats.yel);
        yLamp.position.set(-4.6, 6.85, 0);
        const gLamp = new THREE.Mesh(lGeo, mats.grn);
        gLamp.position.set(-3.8, 6.85, 0);
        pg.add(mast, arm, housing, rLamp, yLamp, gLamp);
        ig.add(pg);
      };

      // 4 corner overhead signal posts facing all 4 approaches (N, S, E, W)!
      addSignalPost(11.5, 11.5, 0, { red: nsRed, yel: nsYel, grn: nsGrn });
      addSignalPost(-11.5, -11.5, Math.PI, { red: nsRed, yel: nsYel, grn: nsGrn });
      addSignalPost(-11.5, 11.5, Math.PI / 2, { red: ewRed, yel: ewYel, grn: ewGrn });
      addSignalPost(11.5, -11.5, -Math.PI / 2, { red: ewRed, yel: ewYel, grn: ewGrn });

      // Crisp White Zebra Crosswalk Stripes on all 4 road approaches!
      for (let s = -4; s <= 4; s++) {
        const zStripN = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.6), stripeMat);
        zStripN.rotation.x = -Math.PI / 2;
        zStripN.position.set(s * 2.1, 0.04, -12.5);
        const zStripS = zStripN.clone();
        zStripS.position.z = 12.5;
        const zStripE = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), stripeMat);
        zStripE.rotation.x = -Math.PI / 2;
        zStripE.position.set(12.5, 0.04, s * 2.1);
        const zStripW = zStripE.clone();
        zStripW.position.x = -12.5;
        ig.add(zStripN, zStripS, zStripE, zStripW);
      }

      this.group.add(ig);
      this.trafficLights.push({
        x: inter.x,
        z: inter.z,
        phaseOffset: idx * 2.5,
        nsState: 'green',
        ewState: 'red',
        nsRed,
        nsYel,
        nsGrn,
        ewRed,
        ewYel,
        ewGrn,
      });
    });
  }

  _spawnShopperNpc(x0, z0, x1, z1, shirtHex, bagHex) {
    const g = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
    const shirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.65 });
    const pants = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 });
    const bagMat = new THREE.MeshStandardMaterial({ color: bagHex, roughness: 0.5 });

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skin);
    head.position.y = 1.62;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.3), shirt);
    torso.position.y = 1.06;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.22), pants);
    legL.position.set(-0.14, 0.36, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.22), pants);
    legR.position.set(0.14, 0.36, 0);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.18), shirt);
    armR.position.set(0.36, 1.02, 0.14);
    armR.rotation.x = -0.35;
    // Colorful shopping bag / basket in hand!
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.26), bagMat);
    bag.position.set(0.38, 0.64, 0.24);
    g.add(head, torso, legL, legR, armR, bag);
    g.position.set(x0, 0.22, z0);
    this.group.add(g);

    this.shopperNpcs.push({
      group: g,
      legL,
      legR,
      x0,
      z0,
      x1,
      z1,
      prog: Math.random(),
      dir: Math.random() > 0.5 ? 1 : -1,
      speed: 0.18 + Math.random() * 0.12,
      phase: Math.random() * Math.PI * 2,
    });
  }

  _buildWalkInSupermarketAndShoppers(mx, mz) {
    const mg = new THREE.Group();
    mg.position.set(mx, 0.22, mz);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 24),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.06;
    const wallMat = new THREE.MeshStandardMaterial({ color: '#dcfce7', roughness: 0.55 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.45 });
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.5, 24), wallMat);
    wallL.position.set(-16.6, 4.75, 0);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.5, 24), wallMat);
    wallR.position.set(16.6, 4.75, 0);
    const wallB = new THREE.Mesh(new THREE.BoxGeometry(34, 9.5, 0.7), wallMat);
    wallB.position.set(0, 4.75, -11.6);
    // Open front entrance (wide 11m open doorway!) so Sans can walk right inside the supermarket!
    const frontL = new THREE.Mesh(new THREE.BoxGeometry(11.5, 9.5, 0.7), wallMat);
    frontL.position.set(-11.2, 4.75, 11.6);
    const frontR = new THREE.Mesh(new THREE.BoxGeometry(11.5, 9.5, 0.7), wallMat);
    frontR.position.set(11.2, 4.75, 11.6);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(35.6, 1.3, 25.4), roofMat);
    roof.position.y = 10.1;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(22, 3.4, 0.45),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🛒 마을 대형 마트 & 매점 · [B]', '#166534', '#fef08a') })
    );
    sign.position.set(0, 8.2, 12.2);
    mg.add(floor, wallL, wallR, wallB, frontL, frontR, roof, sign);

    // Colorful Grocery Aisles stocked with 3D snack boxes, fruit crates & drinks!
    const shelfMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 });
    const prodColors = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f97316', '#ec4899'];
    [-8, 0, 8].forEach((sx, si) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.2, 11.0), shelfMat);
      shelf.position.set(sx, 1.6, -2.5);
      mg.add(shelf);
      for (let p = 0; p < 5; p++) {
        const item = new THREE.Mesh(
          new THREE.BoxGeometry(2.25, 0.65, 1.4),
          new THREE.MeshStandardMaterial({ color: prodColors[(si * 3 + p) % prodColors.length], roughness: 0.45 })
        );
        item.position.set(sx, 2.2 + (p % 2) * 0.7, -6.5 + p * 2.0);
        mg.add(item);
      }
    });

    // Checkout Counter & Cashier inside the Mart!
    const checkout = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 1.25, 1.8),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4 })
    );
    checkout.position.set(-10.5, 0.65, 6.8);
    mg.add(checkout);
    this.group.add(mg);

    // Register Supermarket as a working [B] shop zone!
    this.storeZones.push({ pos: new THREE.Vector3(mx, 0.22, mz + 2), radius: 22, name: '🛒 마을 대형 마트 & 매점' });

    // 6 Animated 3D Shoppers walking the grocery aisles & buying snacks at the Supermarket!
    this._spawnShopperNpc(mx - 4, mz - 6, mx - 4, mz + 6, '#ef4444', '#facc15');
    this._spawnShopperNpc(mx + 4, mz + 6, mx + 4, mz - 6, '#3b82f6', '#22c55e');
    this._spawnShopperNpc(mx - 12, mz - 5, mx - 12, mz + 5, '#a855f7', '#f97316');
    this._spawnShopperNpc(mx + 12, mz + 4, mx + 12, mz - 5, '#22c55e', '#ec4899');
    this._spawnShopperNpc(mx - 10, mz + 8.5, mx - 6, mz + 8.5, '#f97316', '#38bdf8'); // Paying at checkout!
    this._spawnShopperNpc(mx + 2, mz + 14, mx - 5, mz + 14, '#eab308', '#ef4444');     // Walking out with groceries!
  }

  /**
   * ✈️ COLOSSAL 3D INTERNATIONAL AIRPORT (초대형 국제공항: 1,150m 쌍둥이 활주로 · 340m 여객 터미널 · 8개 탑승교 · 대형 격납고 · 이륙 여객기!)
   */
  _buildVillageAirport() {
    const ap = new THREE.Group();
    ap.position.set(0, 0.22, -410);

    // Colossal 1,240m x 360m Concrete Airport Tarmac Apron!
    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(1240, 360),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.84 })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.02, 0);
    apron.receiveShadow = true;
    ap.add(apron);

    // High-Res 1,150m Runway Texture (RWY 09L/27R & 09R/27L!)
    const rwyTex = document.createElement('canvas');
    rwyTex.width = 512;
    rwyTex.height = 128;
    const rctx = rwyTex.getContext('2d');
    rctx.fillStyle = '#1b202b';
    rctx.fillRect(0, 0, 512, 128);
    rctx.fillStyle = '#f8fafc';
    rctx.fillRect(0, 5, 512, 5);
    rctx.fillRect(0, 118, 512, 5);
    for (let x = 18; x < 512; x += 64) {
      rctx.fillRect(x, 60, 36, 8);
    }
    const rTex = new THREE.CanvasTexture(rwyTex);
    rTex.wrapS = THREE.RepeatWrapping;
    rTex.repeat.set(18, 1);
    const runwayMat = new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.7 });

    // TWO MASSIVE PARALLEL 1,150m x 56m RUNWAYS!
    [118, -118].forEach((rz) => {
      const runway = new THREE.Mesh(new THREE.PlaneGeometry(1150, 56), runwayMat);
      runway.rotation.x = -Math.PI / 2;
      runway.position.set(0, 0.06, rz);
      ap.add(runway);

      // White Threshold Piano-Key Stripes on BOTH ends of each runway!
      const keyMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
      [-555, 555].forEach((kx) => {
        for (let ky = -20; ky <= 20; ky += 6.5) {
          const bar = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.2), keyMat);
          bar.rotation.x = -Math.PI / 2;
          bar.position.set(kx, 0.08, rz + ky);
          ap.add(bar);
        }
      });

      // Glowing Runway Edge Lights all along the 1,150m runway!
      const edgeLightGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
      const edgeLightMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
      for (let lx = -540; lx <= 540; lx += 45) {
        [-29, 29].forEach((lo) => {
          const l = new THREE.Mesh(edgeLightGeo, edgeLightMat);
          l.position.set(lx, 0.5, rz + lo);
          ap.add(l);
        });
      }
    });

    // Yellow Taxiway Centerlines connecting Runways to the Mega Terminal!
    const taxiMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    [-420, -210, 0, 210, 420].forEach((tx) => {
      const conn = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 236), taxiMat);
      conn.rotation.x = -Math.PI / 2;
      conn.position.set(tx, 0.07, 0);
      ap.add(conn);
    });

    // COLOSSAL 340m WALK-IN International Glass Passenger Terminal (Hollow Interior: VIP Lounge, Duty-Free Shops, Cafe & Boarding Gates!)
    const termMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.36 });
    const termGlass = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', metalness: 0.35, roughness: 0.1, transparent: true, opacity: 0.55 });
    const termRoofMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.5, roughness: 0.28 });
    const marbleFloorMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.25, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, metalness: 0.65 });
    const sofaLeather = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.5 });
    const sofaBlue = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.5 });
    const counterWood = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.55 });
    const cafeGreen = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.4 });
    const dutyPink = new THREE.MeshStandardMaterial({ color: '#db2777', roughness: 0.35 });

    // Polished Marble Interior Floor (local z: -39 to +3, x: -170 to +170)
    const tFloor = new THREE.Mesh(new THREE.PlaneGeometry(340, 42), marbleFloorMat);
    tFloor.rotation.x = -Math.PI / 2;
    tFloor.position.set(0, 0.1, -18);
    ap.add(tFloor);

    // Roof Canopy (Real Incheon-Airport Style Curved Steel-Arch Truss Vault!) + Solid Perimeter Walls
    const termRoof = new THREE.Mesh(new THREE.BoxGeometry(358, 2.2, 52), termRoofMat);
    termRoof.position.set(0, 23.4, -18);
    // Iconic curved white steel architectural roof ribs & skylight atrium strips inside the terminal!
    const archSteelMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.55, roughness: 0.28 });
    const skylightMat = new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.65 });
    for (let rx = -150; rx <= 150; rx += 30) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 48), archSteelMat);
      rib.position.set(rx, 21.8, -18);
      ap.add(rib);
    }
    const skylight = new THREE.Mesh(new THREE.PlaneGeometry(310, 12), skylightMat);
    skylight.rotation.x = Math.PI / 2;
    skylight.position.set(0, 22.1, -18);
    ap.add(skylight);

    // Real Airport Terminal Interior Details: Departure Waiting Rows, Indoor Garden Planters & Security Archways!
    const planterMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.7 });
    const bushGreen = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.85 });
    [-64, 64].forEach((px) => {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 5), planterMat);
      planter.position.set(px, 0.7, -8);
      const greens = new THREE.Mesh(new THREE.BoxGeometry(12.5, 1.8, 3.8), bushGreen);
      greens.position.set(px, 1.9, -8);
      ap.add(planter, greens);
    });
    // Boarding Gate Waiting Seat Rows & Security Checkpoint Metal Detectors!
    const benchMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.4, roughness: 0.5 });
    [-124, -84, -18, 18, 84, 124].forEach((bx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(10, 0.8, 1.6), benchMat);
      bench.position.set(bx, 0.5, -5);
      ap.add(bench);
    });
    [-12, 12].forEach((sx) => {
      const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.2, 0.8), archSteelMat);
      gateFrame.position.set(sx, 2.1, -21);
      ap.add(gateFrame);
    });
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(340, 22, 1.4), termMat);
    northWall.position.set(0, 11, -39);
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 22, 42), termMat);
    westWall.position.set(-170, 11, -18);
    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 22, 42), termMat);
    eastWall.position.set(170, 11, -18);
    // South Front Glass Wall segments leaving 5 wide open walk-in Boarding Gate doorways (Gates 1~5 at x = -140, -60, 0, +60, +120)!
    [
      [-161, 18],
      [-100, 56],
      [-31, 34],
      [31, 34],
      [90, 36],
      [151, 38],
    ].forEach(([segX, segW]) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(segW, 22, 1.0), termGlass);
      seg.position.set(segX, 11, 3);
      ap.add(seg);
    });
    // Upper transom beam above open entrance doors
    const transom = new THREE.Mesh(new THREE.BoxGeometry(340, 12, 1.0), termGlass);
    transom.position.set(0, 16, 3);
    const termSign = new THREE.Mesh(
      new THREE.BoxGeometry(92, 8.5, 0.9),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('✈️ 초대형 국제공항 터미널 · MEGA AIRPORT', '#0f172a', '#38bdf8') })
    );
    termSign.position.set(0, 29, 8.2);
    ap.add(termRoof, northWall, westWall, eastWall, transom, termSign);

    // 🛋️ WEST WING INTERIOR: VIP AIRPORT LOUNGE (x: -160..-52, local z: -36..-2)
    const loungeCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(102, 32),
      new THREE.MeshStandardMaterial({ color: '#1e1b4b', roughness: 0.92 })
    );
    loungeCarpet.rotation.x = -Math.PI / 2;
    loungeCarpet.position.set(-106, 0.14, -19);
    const loungeSign = new THREE.Mesh(
      new THREE.BoxGeometry(28, 3.6, 0.4),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🛋️ VIP 공항 라운지 · LOUNGE', '#312e81', '#facc15') })
    );
    loungeSign.position.set(-106, 8.5, -37.5);
    ap.add(loungeCarpet, loungeSign);
    // Plush Lounge Sofas, Coffee Tables & Buffet Bar!
    [-142, -118, -94, -70].forEach((sx, idx) => {
      const sofaMat = idx % 2 === 0 ? sofaLeather : sofaBlue;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.2, 3.2), sofaMat);
      seat.position.set(sx, 0.7, -24);
      const back = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 0.7), sofaMat);
      back.position.set(sx, 1.7, -25.4);
      const table = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.9, 2.4), counterWood);
      table.position.set(sx, 0.55, -19);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 2.4, 8), goldMat);
      lamp.position.set(sx + 5.2, 1.3, -24);
      ap.add(seat, back, table, lamp);
    });
    // VIP Lounge Free Buffet Snack Counter!
    const buffet = new THREE.Mesh(new THREE.BoxGeometry(26, 1.8, 3.2), counterWood);
    buffet.position.set(-106, 1.0, -34);
    const buffetRing = new THREE.Mesh(
      new THREE.RingGeometry(2.8, 3.8, 20),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    buffetRing.rotation.x = -Math.PI / 2;
    buffetRing.position.set(-106, 0.18, -29);
    ap.add(buffet, buffetRing);
    this.airportLoungeZone = { pos: new THREE.Vector3(-106, 0.22, -410 - 29), radius: 6.5 };

    // 🎫 CENTER CONCOURSE: MAIN BOARDING AREA, CHECK-IN, 🏪 CONVENIENCE STORE, 🍜 RESTAURANT & ♿ MOBILITY CARTS!
    const flightBoard = new THREE.Mesh(
      new THREE.BoxGeometry(46, 7.2, 0.6),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🛫 출발 탑승구 GATE 1~5 ↓ (남쪽 유리문 앞 · [F] / [SPACE] 탑승!)', '#020617', '#4ade80') })
    );
    flightBoard.position.set(0, 11.5, -37.2);
    ap.add(flightBoard);
    [-28, -10, 10, 28].forEach((cx) => {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(10, 1.8, 2.8), termRoofMat);
      desk.position.set(cx, 1.0, -30);
      ap.add(desk);
    });

    // 🏪 OPEN WALK-IN AIRPORT 24H CONVENIENCE STORE (x = -44) — Shelves, Snack Boxes, Glowing Drink Coolers & Cashier!
    const convMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.4 });
    const restMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.45 });
    const whitePanel = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
    const coolerGlow = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.55 });
    const foodRed = new THREE.MeshStandardMaterial({ color: '#ef4444' });
    const foodYel = new THREE.MeshStandardMaterial({ color: '#facc15' });
    const foodGrn = new THREE.MeshStandardMaterial({ color: '#22c55e' });
    const foodBrn = new THREE.MeshStandardMaterial({ color: '#92400e' });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fed7aa' });
    const addStaffNpc = (nx, nz, shirtColor) => {
      const npc = new THREE.Group();
      npc.position.set(nx, 0.12, nz);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.15, 8), new THREE.MeshStandardMaterial({ color: shirtColor }));
      b.position.y = 0.72;
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), skinMat);
      h.position.y = 1.5;
      npc.add(b, h);
      ap.add(npc);
    };

    // Open-Front Convenience Store Canopy, Back Wall, Refrigerated Coolers, 3 Colorful Snack Shelves & Checkout Counter!
    const convBack = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 0.8), convMat);
    convBack.position.set(-44, 2.6, -37.2);
    const convRoof = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.6, 12.5), convMat);
    convRoof.position.set(-44, 5.4, -31.2);
    const airConvSign = new THREE.Mesh(
      new THREE.BoxGeometry(22, 3.0, 0.4),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🏪 공항 24시 편의점 · MART', '#0369a1', '#fef08a') })
    );
    airConvSign.position.set(-44, 7.2, -24.8);
    ap.add(convBack, convRoof, airConvSign);
    // Glowing Drink Coolers along Convenience Store back wall
    for (let cx = -53; cx <= -35; cx += 4.5) {
      const cooler = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 1.2), coolerGlow);
      cooler.position.set(cx, 1.9, -36.1);
      ap.add(cooler);
    }
    // 2 Walk-Around Colorful Snack & Ramen Display Shelves + Checkout Counter + Cashier!
    [-49, -41].forEach((sx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 1.2), whitePanel);
      sh.position.set(sx, 1.2, -31.5);
      ap.add(sh);
      [-1.8, -0.6, 0.6, 1.8].forEach((ox, idx) => {
        const snack = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.75), idx % 3 === 0 ? foodRed : idx % 3 === 1 ? foodYel : foodGrn);
        snack.position.set(sx + ox, 2.55, -31.5);
        ap.add(snack);
      });
    });
    const convCounter = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.35, 1.6), convMat);
    convCounter.position.set(-36, 0.78, -28.5);
    ap.add(convCounter);
    addStaffNpc(-36, -30.2, '#0284c7');

    // 🍜 OPEN WALK-IN AIRPORT FOOD COURT (x = +44) — Kitchen Counter, Chef, Food Displays & 6 Full Dining Tables with Food Trays!
    const restBack = new THREE.Mesh(new THREE.BoxGeometry(28, 5.4, 0.8), restMat);
    restBack.position.set(44, 2.7, -37.2);
    const restRoof = new THREE.Mesh(new THREE.BoxGeometry(28.5, 0.6, 14), restMat);
    restRoof.position.set(44, 5.6, -30.5);
    const airRestSign = new THREE.Mesh(
      new THREE.BoxGeometry(24, 3.0, 0.4),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🍜 공항 푸드코트 · FOOD COURT', '#9a3412', '#fde047') })
    );
    airRestSign.position.set(44, 7.4, -23.5);
    const foodMenuBoard = new THREE.Mesh(
      new THREE.BoxGeometry(20, 2.4, 0.3),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🍔 버거 · 🍜 라면 · 🍗 치킨 · 🍕 피자', '#431407', '#fef08a') })
    );
    foodMenuBoard.position.set(44, 4.2, -36.5);
    const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 2.2), counterWood);
    kitchenCounter.position.set(44, 0.8, -33.2);
    // Warm Food Showcase & 2 Chefs behind the Food Court Counter!
    const showcase = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.1, 1.4), termGlass);
    showcase.position.set(40, 2.0, -33.2);
    ap.add(restBack, restRoof, airRestSign, foodMenuBoard, kitchenCounter, showcase);
    addStaffNpc(41, -35.2, '#ffffff');
    addStaffNpc(48, -35.2, '#ef4444');

    // 6 Food Court Dining Tables + 12 Chairs + 3D Food Trays (Burgers, Ramen Bowls & Drinks!)
    [34, 44, 54].forEach((tx) => {
      [-28.2, -23.4].forEach((tz) => {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 2.2), whitePanel);
        tbl.position.set(tx, 1.05, tz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.95, 8), benchMat);
        leg.position.set(tx, 0.55, tz);
        // 2 Chairs per Table
        [-1.4, 1.4].forEach((cz) => {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.9), restMat);
          ch.position.set(tx, 0.42, tz + cz);
          ap.add(ch);
        });
        // 3D Food Tray + Burger/Ramen Bowl + Red Cup right on the table!
        const tray = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.95), foodBrn);
        tray.position.set(tx, 1.18, tz);
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.24, 10), foodYel);
        dish.position.set(tx - 0.3, 1.32, tz);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.32, 8), foodRed);
        cup.position.set(tx + 0.38, 1.36, tz);
        ap.add(tbl, leg, tray, dish, cup);
      });
    });

    this.storeZones.push({ pos: new THREE.Vector3(-44, 0.22, -410 - 28), radius: 18, name: '🏪 공항 24시 편의점' });
    this.storeZones.push({ pos: new THREE.Vector3(44, 0.22, -410 - 28), radius: 20, name: '🍜 공항 푸드코트 음식점' });

    // ♿🏥 Airport Electric Mobility Cart for Sick / Elderly Passengers (Rideable indoors by Sans with [SPACE]!)
    const makeMobilityCart = () => {
      const cg = new THREE.Group();
      const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.32 });
      const medBlue = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4 });
      const medRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });
      const seatMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });
      const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 3.6), whiteMat);
      base.position.y = 0.52;
      const front = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 0.7), medBlue);
      front.position.set(0, 0.95, 1.45);
      // Red Medical Cross emblem on the front & sides!
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), medRed);
      crossH.position.set(0, 1.02, 1.82);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.08), medRed);
      crossV.position.set(0, 1.02, 1.82);
      // 2 Comfortable Passenger Bench Seats + Roof Canopy + Rotating Amber Beacon!
      [0.3, -0.95].forEach((sz) => {
        const s = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.75), seatMat);
        s.position.set(0, 0.9, sz);
        const sb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.2), seatMat);
        sb.position.set(0, 1.28, sz - 0.32);
        cg.add(s, sb);
      });
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 3.5), whiteMat);
      canopy.position.set(0, 2.35, -0.1);
      [[-0.82, 1.3], [0.82, 1.3], [-0.82, -1.55], [0.82, -1.55]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 8), medBlue);
        post.position.set(px, 1.48, pz);
        cg.add(post);
      });
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10),
        new THREE.MeshBasicMaterial({ color: '#38bdf8' })
      );
      beacon.position.set(0, 2.52, 0.8);
      // 4 Compact Rubber Cart Wheels
      const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12);
      wGeo.rotateZ(Math.PI / 2);
      [-0.88, 0.88].forEach((wx) => {
        [-1.15, 1.15].forEach((wz) => {
          const wh = new THREE.Mesh(wGeo, wheelMat);
          wh.position.set(wx, 0.32, wz);
          cg.add(wh);
        });
      });
      cg.add(base, front, crossH, crossV, canopy, beacon);
      return cg;
    };

    const rideableCart = makeMobilityCart();
    rideableCart.position.set(0, 0.22, -410 - 10);
    rideableCart.rotation.y = -Math.PI / 2;
    this.group.add(rideableCart);
    this.airportCart = {
      mesh: rideableCart,
      pos: rideableCart.position.clone(),
      yaw: -Math.PI / 2,
      speed: 0,
    };
    // Parked 2nd medical mobility cart near the West Lounge!
    const spareCart = makeMobilityCart();
    spareCart.position.set(-72, 0.12, -10);
    spareCart.rotation.y = Math.PI / 2;
    ap.add(spareCart);

    // 🛍️ EAST WING INTERIOR: OPEN WALK-IN DUTY-FREE SHOP & AIRPORT CAFE (x: +70..+160)
    const dutyBack = new THREE.Mesh(new THREE.BoxGeometry(36, 5.4, 0.8), dutyPink);
    dutyBack.position.set(84, 2.7, -37.2);
    const dutyRoof = new THREE.Mesh(new THREE.BoxGeometry(36.5, 0.6, 13), dutyPink);
    dutyRoof.position.set(84, 5.6, -31);
    const dutySign = new THREE.Mesh(
      new THREE.BoxGeometry(26, 3.4, 0.4),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🛍️ 면세점 · DUTY FREE SHOP', '#831843', '#fbcfe8') })
    );
    dutySign.position.set(84, 7.6, -24.5);
    ap.add(dutyBack, dutyRoof, dutySign);
    // Illuminated Luxury Display Pedestals & Perfume/Gift Boxes inside Duty-Free!
    [72, 82, 92].forEach((dx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 2.2), whitePanel);
      ped.position.set(dx, 1.0, -31.2);
      const gift = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), goldMat);
      gift.position.set(dx, 2.35, -31.2);
      ap.add(ped, gift);
    });
    addStaffNpc(98, -34.5, '#db2777');

    // ☕ OPEN WALK-IN AIRPORT CAFE (x = 136) — Espresso Bar, Barista & 4 Cafe Tables with Coffee Cups!
    const cafeBack = new THREE.Mesh(new THREE.BoxGeometry(34, 5.4, 0.8), cafeGreen);
    cafeBack.position.set(136, 2.7, -37.2);
    const cafeRoof = new THREE.Mesh(new THREE.BoxGeometry(34.5, 0.6, 13), cafeGreen);
    cafeRoof.position.set(136, 5.6, -31);
    const cafeSign = new THREE.Mesh(
      new THREE.BoxGeometry(26, 3.4, 0.4),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('☕ 공항 카페 · STAR CAFE', '#064e3b', '#fde047') })
    );
    cafeSign.position.set(136, 7.6, -24.5);
    const cafeBar = new THREE.Mesh(new THREE.BoxGeometry(20, 1.4, 2.0), counterWood);
    cafeBar.position.set(136, 0.8, -33.5);
    const espresso = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.2), benchMat);
    espresso.position.set(132, 2.0, -33.5);
    ap.add(cafeBack, cafeRoof, cafeSign, cafeBar, espresso);
    addStaffNpc(136, -35.4, '#15803d');
    [126, 136, 146].forEach((cx) => {
      const cTbl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.16, 12), counterWood);
      cTbl.position.set(cx, 1.02, -27.2);
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.92, 8), benchMat);
      cLeg.position.set(cx, 0.52, -27.2);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.28, 8), whitePanel);
      mug.position.set(cx, 1.24, -27.2);
      ap.add(cTbl, cLeg, mug);
    });

    // Display Shelves inside East Wing
    [76, 94, 126, 144].forEach((sx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 1.8), goldMat);
      shelf.position.set(sx, 1.2, -16);
      ap.add(shelf);
    });
    this.storeZones.push({ pos: new THREE.Vector3(105, 0.22, -410 - 18), radius: 34, name: '🛍️ 공항 면세점 & 카페' });

    // Animated Airport Travelers walking inside the Terminal (Lounge & Duty-Free Shops!)
    this._spawnShopperNpc(-132, -410 - 12, -78, -410 - 12, '#3b82f6', '#facc15');
    this._spawnShopperNpc(64, -410 - 10, 145, -410 - 10, '#ec4899', '#38bdf8');
    this._spawnShopperNpc(-25, -410 - 16, 28, -410 - 16, '#22c55e', '#f97316');

    // 5 Elevated Glass Boarding Jet Bridges extending from Terminal Gates 1~5!
    const gateConfigs = [
      { num: 1, x: -140, label: '✈️ GATE 1 · 비행기 탑승 [F / SPACE]', color: '#0ea5e9', isPrimary: true },
      { num: 2, x: -60, label: '✈️ GATE 2 · 비행기 탑승 [F / SPACE]', color: '#dc2626', isPrimary: false },
      { num: 3, x: 0, label: '✈️ GATE 3 · 중앙 탑승구 [F / SPACE]', color: '#0284c7', isPrimary: false },
      { num: 4, x: 60, label: '✈️ GATE 4 · 푸드코트 앞 탑승구 [F / SPACE]', color: '#f59e0b', isPrimary: false },
      { num: 5, x: 120, label: '✈️ GATE 5 · 면세점 앞 탑승구 [F / SPACE]', color: '#10b981', isPrimary: false },
    ];
    const guideMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const ringMat = new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide });
    const outerRingMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide });
    gateConfigs.forEach((g) => {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 22), termGlass);
      bridge.position.set(g.x + 8, 6.2, 14);
      ap.add(bridge);

      // Glowing floor pathway inside the terminal leading straight to each Gate doorway!
      const pathStrip = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 20), guideMat);
      pathStrip.rotation.x = -Math.PI / 2;
      pathStrip.position.set(g.x, 0.16, -6);
      ap.add(pathStrip);

      // Bright glowing Boarding Rings BOTH inside the gate doorway AND outside by the aircraft!
      const innerRing = new THREE.Mesh(new THREE.RingGeometry(3.2, 4.4, 24), ringMat);
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.set(g.x, 0.19, -1.5);
      const outerRing = new THREE.Mesh(new THREE.RingGeometry(4.5, 6.2, 24), outerRingMat);
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.set(g.x, 0.16, 20);
      ap.add(innerRing, outerRing);

      // Huge Overhead Illuminated Gate Sign visible BOTH from inside the terminal (Food Court / Main Hall) AND outside!
      const signTex = createBuildingSignTex(g.label, '#0369a1', '#fef08a');
      const gateSignIn = new THREE.Mesh(
        new THREE.BoxGeometry(21, 3.6, 0.5),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      gateSignIn.position.set(g.x, 6.8, 1.5);
      gateSignIn.rotation.y = Math.PI;
      const gateSignOut = new THREE.Mesh(
        new THREE.BoxGeometry(21, 3.6, 0.5),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      gateSignOut.position.set(g.x, 6.8, 4.8);
      ap.add(gateSignIn, gateSignOut);
    });

    // 3 Giant Aircraft Maintenance Hangars (East Side)
    const hangarMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.65, metalness: 0.3 });
    [255, 345, 435].forEach((hx) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(68, 24, 54), hangarMat);
      h.position.set(hx, 12, -20);
      ap.add(h);
    });

    // Towering 62m Air Traffic Control Tower + Huge Spinning Radar Dish!
    const towerStem = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.8, 52, 14), termMat);
    towerStem.position.set(-225, 26, -18);
    const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 7.2, 9.5, 14), termGlass);
    towerCab.position.set(-225, 56, -18);
    const towerCap = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 1.8, 14), termRoofMat);
    towerCap.position.set(-225, 61.6, -18);
    this.airportRadar = new THREE.Mesh(
      new THREE.BoxGeometry(14, 2.4, 0.9),
      new THREE.MeshBasicMaterial({ color: '#facc15' })
    );
    this.airportRadar.position.set(-225, 65.2, -18);
    ap.add(towerStem, towerCab, towerCap, this.airportRadar);

    // Helper to build detailed Jumbo Passenger Airliners (B747 / A380 scale — some Jet-Black & some Pearl-White!)
    const pWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.35, roughness: 0.25 });
    const pBlack = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.55, roughness: 0.22 });
    const pEng = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 });
    const makeJumboJet = (tailColor = '#0284c7', isBlackBody = false) => {
      const plane = new THREE.Group();
      const bodyMat = isBlackBody ? pBlack : pWhite;
      const pAccent = new THREE.MeshStandardMaterial({ color: tailColor, metalness: 0.4, roughness: 0.3 });
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 46, 18), bodyMat);
      fuselage.rotation.x = Math.PI / 2;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(3.1, 8.5, 18), bodyMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.z = 27.2;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.85, 12.2, 9.5), pAccent);
      tail.position.set(0, 7.2, -19.5);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(52, 0.85, 9.2), bodyMat);
      wing.position.set(0, -0.5, 2.0);
      const hStab = new THREE.Mesh(new THREE.BoxGeometry(18, 0.55, 4.4), bodyMat);
      hStab.position.set(0, 1.6, -21);
      [-15.5, -8.5, 8.5, 15.5].forEach((ex) => {
        const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.25, 5.2, 12), pEng);
        eng.rotation.x = Math.PI / 2;
        eng.position.set(ex, -2.1, 3.8);
        plane.add(eng);
      });
      // Illuminated Passenger Cabin Windows with visible seated passengers along both sides!
      const winGlowMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
      const passDarkMat = new THREE.MeshBasicMaterial({ color: '#1e293b' });
      [-3.08, 3.08].forEach((wx) => {
        for (let wz = -14; wz <= 18; wz += 2.6) {
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 1.05), winGlowMat);
          wPane.position.set(wx, 0.85, wz);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), passDarkMat);
          head.position.set(wx > 0 ? wx + 0.04 : wx - 0.04, 0.78, wz);
          plane.add(wPane, head);
        }
      });
      plane.add(fuselage, nose, tail, wing, hStab);
      return plane;
    };

    // ✈️ 5 REAL BOARDABLE & FLYABLE JUMBO AIRLINER GATES (Gates 1~5 — Alternate sleek Black & Pearl-White Airliners!)
    this.airportGates = [];
    gateConfigs.forEach((g, idx) => {
      let parkedMesh = null;
      if (!g.isPrimary) {
        parkedMesh = makeJumboJet(g.color, idx % 2 === 1);
        parkedMesh.position.set(g.x, 4.8, 46);
        parkedMesh.rotation.y = Math.PI / 2;
        ap.add(parkedMesh);
      }
      this.airportGates.push({
        num: g.num,
        x: g.x,
        innerPos: new THREE.Vector3(g.x, 0.22, -410 - 1.5),
        outerPos: new THREE.Vector3(g.x, 0.22, -410 + 20),
        planePos: new THREE.Vector3(g.x, 5.0, -410 + 46),
        parkedMesh,
      });
    });

    const flyableMesh = makeJumboJet('#0ea5e9');
    flyableMesh.position.set(-140, 5.0, -410 + 46);
    flyableMesh.rotation.y = Math.PI / 2;
    this.group.add(flyableMesh);
    this.boardableAirliner = {
      mesh: flyableMesh,
      pos: flyableMesh.position.clone(),
      yaw: Math.PI / 2,
      pitch: 0,
      roll: 0,
      speed: 0,
      vy: 0,
      gatePos: new THREE.Vector3(-140, 0.22, -410 + 20),
      activeGateNum: 1,
      hiddenParkedMesh: null,
    };

    // 🅿️ COLOSSAL AIRPORT MEGA PARKING LOT RIGHT BESIDE THE TERMINAL (West Open Apron: x = -460..-265, z = -68..+68!)
    const lotAsphalt = new THREE.Mesh(
      new THREE.PlaneGeometry(195, 136),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 })
    );
    lotAsphalt.rotation.x = -Math.PI / 2;
    lotAsphalt.position.set(-362, 0.09, 0);
    ap.add(lotAsphalt);

    // Crisp White Parking Bay Lines (5 wide rows, massive stalls so even Monster Trucks & Buses fit!)
    const lineMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    [-48, -18, 18, 48].forEach((rz) => {
      const spine = new THREE.Mesh(new THREE.PlaneGeometry(172, 0.45), yellowLineMat);
      spine.rotation.x = -Math.PI / 2;
      spine.position.set(-362, 0.12, rz);
      ap.add(spine);
      for (let bx = -444; bx <= -278; bx += 9.5) {
        const divider = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 13), lineMat);
        divider.rotation.x = -Math.PI / 2;
        divider.position.set(bx, 0.12, rz);
        ap.add(divider);
      }
    });

    // Huge Blue Illuminated "🅿️ P1 공항 초대형 주차장" Entrance Arch Sign + Tollbooth + Bright Parking Light Poles!
    const archMat = new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.5, roughness: 0.3 });
    const pColL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10, 1.4), archMat);
    pColL.position.set(-266, 5, -14);
    const pColR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10, 1.4), archMat);
    pColR.position.set(-266, 5, 14);
    const pSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 4.2, 30),
      new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🅿️ P1 공항 초대형 주차장 · AIRPORT PARKING', '#0369a1', '#fef08a') })
    );
    pSign.position.set(-266, 10.6, 0);
    const tollBooth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 3.2), termMat);
    tollBooth.position.set(-266, 1.7, 16.5);
    ap.add(pColL, pColR, pSign, tollBooth);

    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65 });
    const lampGlow = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    [-425, -362, -298].forEach((lx) => {
      [-48, 0, 48].forEach((lz) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 14, 8), poleMat);
        pole.position.set(lx, 7, lz);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 1.2), lampGlow);
        bulb.position.set(lx, 14.2, lz);
        ap.add(pole, bulb);
      });
    });

    // 18 Colorful Parked Cars in Outer Stalls (leaving huge center bays wide open for player's vehicles & Monster Trucks!)
    const parkCarColors = ['#ef4444', '#f8fafc', '#0f172a', '#3b82f6', '#facc15', '#22c55e', '#94a3b8', '#f97316'];
    const pGlass = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8 });
    [-440, -421, -402, -383, -345, -326, -307, -288].forEach((cx, idx) => {
      [-51.5, 51.5].forEach((cz, rIdx) => {
        if ((idx + rIdx) % 3 === 1) return; // Leave alternating empty spaces!
        const cCol = parkCarColors[(idx * 3 + rIdx) % parkCarColors.length];
        const cg = new THREE.Group();
        cg.position.set(cx + 4.7, 0.14, cz);
        const cb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.78, 4.4), new THREE.MeshStandardMaterial({ color: cCol, roughness: 0.3, metalness: 0.45 }));
        cb.position.y = 0.58;
        const cc = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 2.0), pGlass);
        cc.position.set(0, 1.22, -0.1);
        cg.add(cb, cc);
        ap.add(cg);
      });
    });

    // 1 Live Animated Jumbo Airliner continuously taking off along the 1,150m North Runway!
    this.takeoffAirliner = makeJumboJet('#facc15', true);
    this.takeoffAirliner.rotation.y = Math.PI / 2;
    this.takeoffAirliner.position.set(-500, 4.8, -118);
    ap.add(this.takeoffAirliner);

    this.group.add(ap);
  }

  /**
   * Solid wall collision for Airport Terminal (prevents clipping through walls while allowing entry through the 3 wide doorways!)
   */
  resolveAirportWallCollision(pos, prevX, prevZ, radius = 1.0) {
    const minX = -170;
    const maxX = 170;
    const minZ = -449; // -410 - 39
    const maxZ = -407; // -410 + 3

    const wasInside = prevX > minX && prevX < maxX && prevZ > minZ && prevZ < maxZ;
    const nowInside = pos.x > minX - radius && pos.x < maxX + radius && pos.z > minZ - radius && pos.z < maxZ + radius;
    if (!wasInside && !nowInside) return false;

    const inDoorGap =
      Math.abs(pos.x + 140) < 12 ||
      Math.abs(pos.x + 60) < 12 ||
      Math.abs(pos.x) < 14 ||
      Math.abs(pos.x - 60) < 12 ||
      Math.abs(pos.x - 120) < 12;

    if (wasInside) {
      // Keep inside terminal except through the 3 open South doorways!
      if (pos.x < minX + radius) pos.x = minX + radius;
      if (pos.x > maxX - radius) pos.x = maxX - radius;
      if (pos.z < minZ + radius) pos.z = minZ + radius;
      if (pos.z > maxZ - radius && !inDoorGap) pos.z = maxZ - radius;
      return true;
    } else if (nowInside) {
      // Entering from outside: allow through South doorways only!
      if (prevZ >= maxZ && inDoorGap) return false;
      const dLeft = Math.abs(pos.x - (minX - radius));
      const dRight = Math.abs(pos.x - (maxX + radius));
      const dNorth = Math.abs(pos.z - (minZ - radius));
      const dSouth = Math.abs(pos.z - (maxZ + radius));
      const m = Math.min(dLeft, dRight, dNorth, dSouth);
      if (m === dSouth) pos.z = maxZ + radius;
      else if (m === dNorth) pos.z = minZ - radius;
      else if (m === dLeft) pos.x = minX - radius;
      else pos.x = maxX + radius;
      return true;
    }
    return false;
  }

  isInsideAirportTerminal(x, z) {
    return x > -172 && x < 172 && z > -451 && z < -405;
  }

  isNearAirportCart(playerPos) {
    if (!this.airportCart) return false;
    return Math.hypot(playerPos.x - this.airportCart.pos.x, playerPos.z - this.airportCart.pos.z) < 7.5;
  }

  getNearestAirportGate(playerPos) {
    if (!this.boardableAirliner) return null;
    const dPlane = Math.hypot(playerPos.x - this.boardableAirliner.pos.x, playerPos.z - this.boardableAirliner.pos.z);
    if (dPlane < 32) {
      return { num: this.boardableAirliner.activeGateNum || 1, directPlane: true, gate: null };
    }
    if (this.airportGates && this.airportGates.length) {
      let bestGate = null;
      let bestDist = Infinity;
      for (const g of this.airportGates) {
        const dIn = Math.hypot(playerPos.x - g.innerPos.x, playerPos.z - g.innerPos.z);
        const dOut = Math.hypot(playerPos.x - g.outerPos.x, playerPos.z - g.outerPos.z);
        const dJet = Math.hypot(playerPos.x - g.planePos.x, playerPos.z - g.planePos.z);
        const dMin = Math.min(dIn, dOut, dJet);
        if ((dIn < 15 || dOut < 18 || dJet < 32) && dMin < bestDist) {
          bestDist = dMin;
          bestGate = g;
        }
      }
      if (bestGate) {
        return { num: bestGate.num, directPlane: false, gate: bestGate };
      }
    }
    return null;
  }

  isNearBoardableAirliner(playerPos) {
    return Boolean(this.getNearestAirportGate(playerPos));
  }

  prepareAirlinerForBoarding(playerPos) {
    const near = this.getNearestAirportGate(playerPos);
    if (!near || !this.boardableAirliner) return 1;
    const pl = this.boardableAirliner;
    if (!near.directPlane && near.gate) {
      if (pl.hiddenParkedMesh) {
        pl.hiddenParkedMesh.visible = true;
        pl.hiddenParkedMesh = null;
      }
      if (near.gate.parkedMesh) {
        near.gate.parkedMesh.visible = false;
        pl.hiddenParkedMesh = near.gate.parkedMesh;
      }
      pl.pos.copy(near.gate.planePos);
      pl.yaw = Math.PI / 2;
      pl.pitch = 0;
      pl.roll = 0;
      pl.speed = 0;
      pl.vy = 0;
      pl.mesh.position.copy(pl.pos);
      pl.mesh.rotation.set(0, pl.yaw, 0);
      pl.gatePos.copy(near.gate.outerPos);
      pl.activeGateNum = near.gate.num;
    }
    return near.num;
  }

  checkAirportLounge(playerPos) {
    if (this._loungeCooldown > 0 || !this.airportLoungeZone) return false;
    if (Math.hypot(playerPos.x - this.airportLoungeZone.pos.x, playerPos.z - this.airportLoungeZone.pos.z) < this.airportLoungeZone.radius) {
      this._loungeCooldown = 8.0;
      return true;
    }
    return false;
  }

  _buildTownTrafficAndPortals() {
    // 🌈 28 Vibrant Colorful AI Town Cars cruising the Infinite Village Boulevards (zero black cars!)
    const colors = [
      '#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f97316',
      '#a855f7', '#ec4899', '#14b8a6', '#3b82f6', '#84cc16',
      '#f43f5e', '#06b6d4', '#fb923c', '#f8fafc', '#fde047',
    ];
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.2 });
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827' });

    const lanes = [
      { axis: 'z', fixed: -246, dir: 1 },
      { axis: 'z', fixed: -126, dir: 1 },
      { axis: 'z', fixed: -114, dir: -1 },
      { axis: 'z', fixed: 6, dir: 1 },
      { axis: 'z', fixed: 114, dir: 1 },
      { axis: 'z', fixed: 126, dir: -1 },
      { axis: 'z', fixed: 246, dir: -1 },
      { axis: 'x', fixed: -126, dir: 1 },
      { axis: 'x', fixed: 6, dir: -1 },
      { axis: 'x', fixed: 126, dir: -1 },
      { axis: 'x', fixed: 246, dir: 1 },
    ];
    for (let i = 0; i < 28; i++) {
      const ln = lanes[i % lanes.length];
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.35, metalness: 0.45 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 4.3), bodyMat);
      body.position.y = 0.6;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.58, 2.0), glassMat);
      cab.position.set(0, 1.2, -0.1);
      g.add(body, cab);
      [-0.95, 0.95].forEach((wx) => {
        [-1.3, 1.3].forEach((wz) => {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.position.set(wx, 0.38, wz);
          g.add(w);
        });
      });

      const startPos = -220 + ((i * 37) % 440);
      if (ln.axis === 'z') {
        g.position.set(ln.fixed, 0.22, startPos);
        g.rotation.y = ln.dir > 0 ? 0 : Math.PI;
      } else {
        g.position.set(startPos, 0.22, ln.fixed);
        g.rotation.y = ln.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      this.group.add(g);
      this.trafficCars.push({
        mesh: g,
        pos: g.position.clone(),
        axis: ln.axis,
        dir: ln.dir,
        speed: 14 + (i % 4) * 4,
        radius: 2.0,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
      });
    }

    // Glowing Village Portals near Central Plaza!
    const configs = [
      {
        x: -72,
        z: 220,
        rotY: 0,
        type: 'busminigame',
        titleKr: '🌀 BLUE BUS MINI-GAME · 블루버스 미니게임',
        subtitleEn: 'MINI-GAME PORTAL • BLUE BUS ONLY · TRANSPORT PEOPLE!',
        primaryColor: '#2563eb',
        secondaryColor: '#facc15',
      },
      {
        x: -36,
        z: 225,
        rotY: 0,
        type: 'seoul',
        titleKr: '🌀 마을 포털 → 🌉 서울 한강도로',
        subtitleEn: 'TOWN PORTAL • SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 230,
        rotY: 0,
        type: 'widehighway',
        titleKr: '🌀 마을 포털 → 🌌 초광폭 무인 고속도로',
        subtitleEn: 'TOWN PORTAL • ULTRA-WIDE EMPTY HIGHWAY',
        primaryColor: '#06b6d4',
        secondaryColor: '#facc15',
      },
      {
        x: 72,
        z: 220,
        rotY: 0,
        type: 'moon',
        titleKr: '🌀 우주 포털 → 🌙 무중력 달 우주',
        subtitleEn: 'SPACE PORTAL • ZERO-GRAVITY MOON!',
        primaryColor: '#a855f7',
        secondaryColor: '#38bdf8',
      },
      {
        x: 36,
        z: 225,
        rotY: 0,
        type: 'house',
        titleKr: '🌀 마을 포털 → 🏠 우리 집 3층 저택',
        subtitleEn: 'TOWN PORTAL • MY HOUSE',
        primaryColor: '#22c55e',
        secondaryColor: '#facc15',
      },
    ];
    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.2,
      });
      portal.group.position.set(cfg.x, 0.25, cfg.z);
      portal.group.rotation.y = cfg.rotY;
      this.group.add(portal.group);
      this.portals.push({
        type: cfg.type,
        pos: new THREE.Vector3(cfg.x, 0.25, cfg.z),
        portal,
        primaryColor: cfg.primaryColor,
        cooldown: 0,
      });
    });
  }

  update(dt, elapsed, playerPos) {
    if (this._serviceCooldown > 0) this._serviceCooldown = Math.max(0, this._serviceCooldown - dt);
    if (this.airportRadar) this.airportRadar.rotation.y = elapsed * 2.2;
    // Animate 3D Supermarket & Convenience Store Shoppers browsing aisles & carrying shopping bags!
    for (const sh of this.shopperNpcs) {
      sh.prog += sh.dir * sh.speed * dt;
      if (sh.prog > 1) {
        sh.prog = 1;
        sh.dir = -1;
      } else if (sh.prog < 0) {
        sh.prog = 0;
        sh.dir = 1;
      }
      const nx = THREE.MathUtils.lerp(sh.x0, sh.x1, sh.prog);
      const nz = THREE.MathUtils.lerp(sh.z0, sh.z1, sh.prog);
      sh.group.position.set(nx, 0.22, nz);
      sh.group.rotation.y = Math.atan2((sh.x1 - sh.x0) * sh.dir, (sh.z1 - sh.z0) * sh.dir);
      const sw = Math.sin(elapsed * 7.5 + sh.phase) * 0.42;
      sh.legL.rotation.x = sw;
      sh.legR.rotation.x = -sw;
    }
    // 🤖 Dynamically move ALL 3D Automatic Car Wash Machinery (sliding gantry arch, swinging/spinning brushes, bobbing roof roller & pulsing water jets!)
    for (const br of this.washBrushes.values()) {
      const t = elapsed + br.phase;
      if (br.gantry) {
        br.gantry.position.z = Math.sin(t * 1.15) * 6.2;
      }
      const swingIn = Math.sin(t * 2.4) * 0.75;
      br.leftBrushes.forEach((b, i) => {
        b.rotation.y += 7.2 * dt;
        b.position.x = -4.35 + (i === 0 ? swingIn : -swingIn * 0.7);
      });
      br.rightBrushes.forEach((b, i) => {
        b.rotation.y -= 7.2 * dt;
        b.position.x = 4.35 - (i === 0 ? swingIn : -swingIn * 0.7);
      });
      if (br.top) {
        br.top.rotation.x += 7.5 * dt;
        br.top.position.y = 4.65 + Math.sin(t * 2.1) * 0.65;
      }
      if (br.waterJet) {
        br.waterJet.scale.y = 0.85 + Math.sin(t * 12) * 0.15;
      }
      // Open entrance gate automatically when player approaches the Car Wash!
      if (br.entryGate && playerPos) {
        const cwObj = this.carWashes.get(
          Array.from(this.washBrushes.entries()).find(([, v]) => v === br)?.[0]
        );
        const nearEntry = cwObj && Math.hypot(playerPos.x - cwObj.entryPos.x, playerPos.z - cwObj.entryPos.z) < 16;
        const targetGateY = nearEntry ? 6.6 : 2.8;
        br.entryGate.position.y = THREE.MathUtils.lerp(br.entryGate.position.y, targetGateY, Math.min(1, dt * 6));
      }
    }
    if (playerPos) {
      // Stream 120m x 120m village chunks endlessly in ALL 4 directions (N/S/E/W)!
      this._updateChunksAround(playerPos.x, playerPos.z);

      // Anchor giant lawn & sky dome cleanly around player so ground & sky NEVER end!
      if (this.lawnMesh) {
        this.lawnMesh.position.x = Math.round(playerPos.x / CHUNK_SIZE) * CHUNK_SIZE;
        this.lawnMesh.position.z = Math.round(playerPos.z / CHUNK_SIZE) * CHUNK_SIZE;
      }
      if (this.skyDome) {
        this.skyDome.position.set(playerPos.x, 0, playerPos.z);
      }
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x + 140, 200, playerPos.z + 120);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    // 👩‍🏫👧👦 Animate Classroom Teachers Lecturing & Students Writing Notes / Raising Hands in BOTH Schools!
    if (this.classroomActors && this.classroomActors.length > 0) {
      for (const act of this.classroomActors) {
        const t = elapsed + act.phase;
        if (act.kind === 'teacher') {
          act.group.position.x = Math.sin(t * 0.75) * 2.4;
          act.group.rotation.y = Math.sin(t * 0.75) > 0 ? 0.28 : -0.28;
          act.armR.rotation.x = -1.15 + Math.sin(t * 3.8) * 0.38;
          act.head.rotation.y = Math.sin(t * 1.6) * 0.35;
        } else {
          // Students lean slightly down writing with their pencil in notebooks, and occasionally raise a hand!
          act.head.rotation.x = 0.26 + Math.sin(t * 2.2) * 0.1;
          act.armR.rotation.x = -0.95 + Math.sin(t * 7.5) * 0.16;
          act.armR.rotation.z = Math.cos(t * 6.0) * 0.12;
          const askCycle = (t % 7.5);
          const handUp = act.raisesHand && askCycle > 5.0;
          act.armL.rotation.x = handUp ? -2.75 : -0.75;
        }
      }
    }

    // 🚦 Cycle all 6 Village 4-Way Overhead Traffic Lights (16s cycle: Green 6s -> Yellow 2s -> Red 8s!)
    if (this.trafficLights && this.trafficLights.length > 0) {
      for (const tl of this.trafficLights) {
        const cyc = (elapsed + tl.phaseOffset) % 16;
        tl.nsState = cyc < 6 ? 'green' : cyc < 8 ? 'yellow' : 'red';
        tl.ewState = cyc < 8 ? 'red' : cyc < 14 ? 'green' : 'yellow';
        tl.nsRed.color.set(tl.nsState === 'red' ? '#ff2424' : '#450a0a');
        tl.nsYel.color.set(tl.nsState === 'yellow' ? '#facc15' : '#422006');
        tl.nsGrn.color.set(tl.nsState === 'green' ? '#22c55e' : '#052e16');
        tl.ewRed.color.set(tl.ewState === 'red' ? '#ff2424' : '#450a0a');
        tl.ewYel.color.set(tl.ewState === 'yellow' ? '#facc15' : '#422006');
        tl.ewGrn.color.set(tl.ewState === 'green' ? '#22c55e' : '#052e16');
      }
    }

    const px = playerPos ? playerPos.x : 0;
    const pz = playerPos ? playerPos.z : 0;
    for (const tc of this.trafficCars) {
      if (tc.melted) continue;
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.24, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.pos.copy(tc.mesh.position);
      } else {
        // 🚦 AI Traffic Cars stop cleanly behind crosswalks when approaching a RED traffic light!
        let stoppedAtRed = false;
        if (this.trafficLights) {
          for (const tl of this.trafficLights) {
            if (tc.axis === 'z' && tl.nsState === 'red' && Math.abs(tc.mesh.position.x - tl.x) < 12) {
              const ahead = (tl.z - tc.mesh.position.z) * tc.dir;
              if (ahead > 12 && ahead < 20) {
                stoppedAtRed = true;
                break;
              }
            } else if (tc.axis === 'x' && tl.ewState === 'red' && Math.abs(tc.mesh.position.z - tl.z) < 12) {
              const ahead = (tl.x - tc.mesh.position.x) * tc.dir;
              if (ahead > 12 && ahead < 20) {
                stoppedAtRed = true;
                break;
              }
            }
          }
        }
        if (!stoppedAtRed) {
          if (tc.axis === 'z') {
            tc.mesh.position.z += tc.dir * tc.speed * dt;
          } else {
            tc.mesh.position.x += tc.dir * tc.speed * dt;
          }
        }

        // Keep ALL AI town cars strictly OUTSIDE the Colossal Airport footprint (zero cars clipping through the Airport!)
        const inAirportZone =
          Math.abs(tc.mesh.position.x) < 670 &&
          tc.mesh.position.z > -635 &&
          tc.mesh.position.z < -205;
        if (inAirportZone) {
          tc.mesh.visible = false;
          // Relocate cleanly south of the airport onto village boulevards
          tc.mesh.position.z = -180 + Math.random() * 240;
          tc.pos.copy(tc.mesh.position);
          continue;
        }
        tc.mesh.visible = true;

        // Wrap AI village cars smoothly around the player's current infinite village coordinates!
        if (Math.abs(tc.mesh.position.x - px) > 290 || Math.abs(tc.mesh.position.z - pz) > 290) {
          const baseCx = Math.round(px / CHUNK_SIZE) * CHUNK_SIZE;
          const baseCz = Math.max(-120, Math.round(pz / CHUNK_SIZE) * CHUNK_SIZE);
          const laneOff = (Math.floor(Math.random() * 3) - 1) * CHUNK_SIZE + (tc.dir > 0 ? 6 : -6);
          const span = (Math.random() - 0.5) * 380;
          if (tc.axis === 'z') {
            tc.mesh.position.set(baseCx + laneOff, 0.22, Math.max(-195, baseCz + span));
            tc.mesh.rotation.y = tc.dir > 0 ? 0 : Math.PI;
          } else {
            tc.mesh.position.set(baseCx + span, 0.22, Math.max(-195, baseCz + laneOff));
            tc.mesh.rotation.y = tc.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
          }
        }
        tc.pos.copy(tc.mesh.position);
      }
    }

    for (const c of this.storeCoins) {
      c.rotation.y = elapsed * 2.6;
      c.position.y = 3.2 + Math.sin(elapsed * 3.4) * 0.35;
    }
    if (this._loungeCooldown > 0) this._loungeCooldown = Math.max(0, this._loungeCooldown - dt);
    if (this.takeoffAirliner) {
      // Smooth continuous Jumbo Jet Takeoff down the 1,150m North Runway & Climb into the Sky!
      const cycle = (elapsed * 0.055) % 1;
      const xPos = -530 + cycle * 1550;
      const climbT = Math.max(0, (cycle - 0.42) / 0.58);
      this.takeoffAirliner.position.set(xPos, 4.8 + climbT * climbT * 185, -118);
      this.takeoffAirliner.rotation.z = climbT > 0 ? Math.min(0.24, climbT * 0.5) : 0;
    }
    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
    this._updateAutonomousTrain(dt, elapsed, playerPos);
  }

  /**
   * 🚄🌊🌉 ENDLESS STREAMING CURVING JAPAN L0 MAGLEV RAILWAY + NEVER-ENDING VERY LONG VILLAGE RIVER!
   * - Smooth sweeping S-curving Maglev viaduct with glowing cyan superconducting coils!
   * - Colossal 172m-wide Never-Ending Village River stretching infinitely from -∞ to +∞ across the Village!
   * - Sweeping ~630m-long Curved Cable-Stayed Maglev River Bridges crossing high above the shimmering river again and again!
   * - Drive-On Grand L0 Maglev Sky Stations every 1,440m (where track curve is 100% straight)!
   */
  _isNearRealRailCorridor(x, z, margin = 42) {
    // Keep the Endless Very Long River AND the Curving Maglev Railway + Station ramps free of random houses!
    if (this.isPointOverRiver(x, z, margin + 12)) return true;
    const rz = this.getRailZ(x);
    if (Math.abs(z - rz) <= margin + 22) return true;
    const stX = Math.round(x / 1440) * 1440;
    const stZ = this.getRailZ(stX);
    if (Math.abs(x - stX) < 68 && z >= stZ - 18 && z <= stZ + 78) return true;
    return false;
  }

  _buildRailChunk(chunkIdx) {
    const cg = new THREE.Group();
    const DECK_Y = 14.5;
    const startX = chunkIdx * 120;
    const a = this._railAssets;
    const mod12 = ((chunkIdx % 12) + 12) % 12;

    // 1. NEVER-ENDING VERY LONG SPARKLING VILLAGE RIVER (172m wide, streams infinitely East-West in EVERY chunk!)
    const riverSegs = 4;
    const rStep = 120 / riverSegs;
    const rHalf = this.getRiverHalfWidth();
    for (let rs = 0; rs < riverSegs; rs++) {
      const rx0 = startX + rs * rStep;
      const rx1 = rx0 + rStep;
      const rz0 = this.getRiverCenterZ(rx0);
      const rz1 = this.getRiverCenterZ(rx1);
      const rmx = (rx0 + rx1) * 0.5;
      const rmz = (rz0 + rz1) * 0.5;
      const rLen = Math.hypot(rx1 - rx0, rz1 - rz0) + 1.2;
      const rAng = -Math.atan2(rz1 - rz0, rx1 - rx0);

      const waterStrip = new THREE.Mesh(new THREE.PlaneGeometry(rLen, rHalf * 2), a.riverWaterMat);
      waterStrip.rotation.x = -Math.PI / 2;
      waterStrip.rotation.z = rAng;
      waterStrip.position.set(rmx, 0.25, rmz);
      cg.add(waterStrip);

      // North & South Concrete Riverbank Embankments + Glowing Cyan Waterfront Lights!
      [-rHalf - 1.4, rHalf + 1.4].forEach((bOff) => {
        const bank = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.72, 2.8), a.riverBankMat);
        bank.position.set(rmx - Math.sin(rAng) * bOff, 0.42, rmz + Math.cos(rAng) * bOff);
        bank.rotation.y = rAng;
        cg.add(bank);
      });
    }

    // Scenic River Boat cruising calmly on the Endless Village River every 2nd chunk!
    if (((chunkIdx % 2) + 2) % 2 === 0) {
      const boatX = startX + 60;
      const boatZ = this.getRiverCenterZ(boatX) + ((chunkIdx % 4 === 0) ? -28 : 28);
      const boat = new THREE.Group();
      boat.position.set(boatX, 0.36, boatZ);
      boat.rotation.y = Math.PI / 2;
      const bHull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 7.6), a.concreteMat);
      bHull.position.y = 0.45;
      const bCab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 3.0), a.riverBridgeBlueMat);
      bCab.position.set(0, 1.25, -0.6);
      const bLight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.4), a.tunnelLampMat);
      bLight.position.set(0, 1.9, -0.6);
      boat.add(bHull, bCab, bLight);
      cg.add(boat);
    }

    // Clean Concrete Village Road Bridge Deck carrying the N-S avenue at x = startX cleanly OVER the Endless River!
    const roadBridgeZ = this.getRiverCenterZ(startX);
    const roadBridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(27.5, 0.42, rHalf * 2 + 8), a.rampMat);
    roadBridgeDeck.position.set(startX, 0.44, roadBridgeZ);
    [-13.9, 13.9].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, rHalf * 2 + 8), a.concreteMat);
      rail.position.set(startX + rx, 1.05, roadBridgeZ);
      cg.add(rail);
    });
    cg.add(roadBridgeDeck);

    // 2. CURVING ELEVATED JAPAN L0 MAGLEV GUIDEWAY (8 smooth curved segments across this 120m chunk!)
    const segCount = 8;
    const stepX = 120 / segCount;
    let bridgeSignPlaced = false;
    for (let s = 0; s < segCount; s++) {
      const x0 = startX + s * stepX;
      const x1 = x0 + stepX;
      const z0 = this.getRailZ(x0);
      const z1 = this.getRailZ(x1);
      const mx = (x0 + x1) * 0.5;
      const mz = (z0 + z1) * 0.5;
      const segLen = Math.hypot(x1 - x0, z1 - z0) + 0.55;
      const rotY = -Math.atan2(z1 - z0, x1 - x0);
      const overRiver = this.isPointOverRiver(mx, mz, 2);

      const segGroup = new THREE.Group();
      segGroup.position.set(mx, 0, mz);
      segGroup.rotation.y = rotY;

      // Sleek Concrete U-Shaped Maglev Guideway Deck + Twin Gleaming Steel Rails + Glowing Cyan Superconducting Coils!
      const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.9, 6.4), a.concreteMat);
      deck.position.set(0, DECK_Y - 0.45, 0);
      const railN = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.2, 0.18), a.steelMat);
      railN.position.set(0, DECK_Y + 0.12, -1.12);
      const railS = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.2, 0.18), a.steelMat);
      railS.position.set(0, DECK_Y + 0.12, 1.12);
      const coilN = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.34, 0.16), a.neonCyanMat);
      coilN.position.set(0, DECK_Y + 0.38, -2.85);
      const coilS = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.34, 0.16), a.neonCyanMat);
      coilS.position.set(0, DECK_Y + 0.38, 2.85);
      const wallLowN = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.85, 0.28), a.concreteMat);
      wallLowN.position.set(0, DECK_Y + 0.38, -3.08);
      const wallLowS = wallLowN.clone();
      wallLowS.position.z = 3.08;
      segGroup.add(deck, railN, railS, coilN, coilS, wallLowN, wallLowS);

      // Support Piers cleanly spaced along the curve
      if (s === 1 || s === 4 || s === 7) {
        const pier = new THREE.Mesh(a.pierGeo, overRiver ? a.riverBridgeBlueMat : a.pillarMat);
        pier.position.set(0, (DECK_Y - 0.8) * 0.5, 0);
        segGroup.add(pier);
      }

      // 3A. GRAND LONG CURVED CABLE-STAYED / ARCH MAGLEV RIVER BRIDGE whenever the curved track crosses the Endless River!
      if (overRiver) {
        const archH = 11.5 + Math.sin((s / segCount) * Math.PI) * 5.5;
        [-3.28, 3.28].forEach((rz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.52, archH, 0.52), a.riverBridgeBlueMat);
          post.position.set(0, DECK_Y + archH * 0.5, rz);
          segGroup.add(post);
        });
        const topCross = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 7.1), a.riverBridgeBlueMat);
        topCross.position.set(0, DECK_Y + archH, 0);
        const topGlow = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.26, 0.26), a.neonCyanMat);
        topGlow.position.set(0, DECK_Y + archH - 0.35, -3.28);
        const topGlowS = topGlow.clone();
        topGlowS.position.z = 3.28;
        segGroup.add(topCross, topGlow, topGlowS);

        // Soaring Twin White/Blue Suspension Pylons + Stay Cables every 4th segment over water!
        if (s === 3) {
          [-3.45, 3.45].forEach((pz) => {
            const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 24, 1.15), a.concreteMat);
            pylon.position.set(0, DECK_Y + 12, pz);
            segGroup.add(pylon);
          });
          const pylonCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.2, 8.2), a.riverBridgeBlueMat);
          pylonCap.position.set(0, DECK_Y + 23.8, 0);
          segGroup.add(pylonCap);
          if (!bridgeSignPlaced && Math.abs(mz - this.getRiverCenterZ(mx)) < 38) {
            bridgeSignPlaced = true;
            const riverSign = new THREE.Mesh(
              new THREE.BoxGeometry(18, 2.4, 0.35),
              new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🚄🌊 L0 MAGLEV GRAND RIVER BRIDGE', '#0047ab', '#fef08a') })
            );
            riverSign.position.set(0, DECK_Y + 19.5, 3.6);
            segGroup.add(riverSign);
          }
        }
      } else if (s === 0 && mod12 !== 0) {
        // Red Steel Arch Truss over dry N-S village road at x = startX!
        const archH = 8.4;
        [-3.2, 3.2].forEach((bz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.48, archH, 0.48), a.bridgeRedMat);
          post.position.set(0, DECK_Y + archH * 0.5, bz);
          segGroup.add(post);
        });
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 6.8), a.bridgeRedMat);
        cross.position.set(0, DECK_Y + archH, 0);
        segGroup.add(cross);
      }

      // 3B. CURVED LIGHTED MOUNTAIN TUNNEL on dry scenic curves (mod12 === 2 or mod12 === 10)!
      if (!overRiver && (mod12 === 2 || mod12 === 10) && s >= 1 && s <= 6) {
        const wallN = new THREE.Mesh(new THREE.BoxGeometry(segLen, 7.2, 1.25), a.tunnelStoneMat);
        wallN.position.set(0, DECK_Y + 3.4, -3.95);
        const wallS = wallN.clone();
        wallS.position.z = 3.95;
        const tunRoof = new THREE.Mesh(new THREE.BoxGeometry(segLen, 1.5, 9.2), a.tunnelStoneMat);
        tunRoof.position.set(0, DECK_Y + 7.1, 0);
        const grassCap = new THREE.Mesh(new THREE.BoxGeometry(segLen, 2.4, 10.6), a.tunnelGrassMat);
        grassCap.position.set(0, DECK_Y + 8.6, 0);
        const lamp = new THREE.Mesh(a.tunnelLampGeo, a.tunnelLampMat);
        lamp.position.set(0, DECK_Y + 6.2, 0);
        segGroup.add(wallN, wallS, tunRoof, grassCap, lamp);
      }

      cg.add(segGroup);
    }

    // 4. LONG 96m ENDLESS DRIVE-ON GRAND L0 MAGLEV SKY STATION every 1,440m (mod12 === 0, where track slope === 0!)
    if (mod12 === 0) {
      const stNum = chunkIdx / 12;
      const stLabel = stNum === 0 ? 'L0 MAGLEV CENTRAL #1' : `L0 MAGLEV STATION #${stNum >= 0 ? stNum + 1 : stNum}`;
      const stRailZ = this.getRailZ(startX);
      const sg = new THREE.Group();
      sg.position.set(startX, 0, stRailZ);

      const plat = new THREE.Mesh(new THREE.BoxGeometry(96, 0.9, 15.5), a.concreteMat);
      plat.position.set(0, DECK_Y - 0.45, 10.5);
      const safetyLine = new THREE.Mesh(new THREE.BoxGeometry(95.2, 0.06, 0.38), a.yellowLineMat);
      safetyLine.position.set(0, DECK_Y + 0.04, 3.15);
      [-42, -20, 20, 42].forEach((px) => {
        const pCol = new THREE.Mesh(new THREE.BoxGeometry(2.0, DECK_Y - 0.6, 2.0), a.pillarMat);
        pCol.position.set(px, (DECK_Y - 0.6) * 0.5, 14.5);
        sg.add(pCol);
      });

      const rampRun = 48;
      const rampLen = Math.hypot(rampRun, DECK_Y - 0.22);
      const rampAngle = Math.atan2(DECK_Y - 0.22, rampRun);
      const driveRamp = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.65, rampLen), a.rampMat);
      driveRamp.position.set(0, (DECK_Y + 0.22) * 0.5 - 0.3, 18 + rampRun * 0.5);
      driveRamp.rotation.x = rampAngle;
      [-8.35, 8.35].forEach((rx) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.15, rampLen), a.neonCyanMat);
        curb.position.set(rx, (DECK_Y + 0.22) * 0.5 + 0.35, 18 + rampRun * 0.5);
        curb.rotation.x = rampAngle;
        const sideSupport = new THREE.Mesh(new THREE.BoxGeometry(0.7, DECK_Y * 0.45, 1.6), a.pillarMat);
        sideSupport.position.set(rx, DECK_Y * 0.22, 28);
        sg.add(curb, sideSupport);
      });

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(94, 0.28, 12.6), a.glassCanopyMat);
      canopy.position.set(0, DECK_Y + 5.8, 9.5);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(28, 2.4, 0.35),
        new THREE.MeshBasicMaterial({ map: createBuildingSignTex(`🚄⚡ ${stLabel} · 603 KM/H`, '#0047ab', '#38bdf8') })
      );
      sign.position.set(0, DECK_Y + 6.6, 16.0);
      const signRamp = new THREE.Mesh(
        new THREE.BoxGeometry(15, 1.8, 0.3),
        new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🚗⬆️ DRIVE UP TO L0 MAGLEV!', '#0047ab', '#ffffff') })
      );
      signRamp.position.set(0, 4.6, 65.5);

      sg.add(plat, safetyLine, driveRamp, canopy, sign, signRamp);
      cg.add(sg);
    }

    return cg;
  }

  _updateEndlessRailChunks(trainX, playerX = trainX) {
    const trainIdx = Math.floor(trainX / 120);
    const playerIdx = Math.floor(playerX / 120);
    const keySig = `${trainIdx}|${playerIdx}`;
    if (keySig === this._lastRailChunkSig) return;
    this._lastRailChunkSig = keySig;

    // Stream wide horizon [-7 .. +8] chunks around BOTH player & train so the curving Maglev & Endless River NEVER end!
    const needed = new Set();
    for (let d = -6; d <= 7; d++) needed.add(trainIdx + d);
    for (let d = -7; d <= 8; d++) needed.add(playerIdx + d);

    for (const idx of needed) {
      if (!this.railChunkMap.has(idx)) {
        const chunk = this._buildRailChunk(idx);
        this.railGroup.add(chunk);
        this.railChunkMap.set(idx, chunk);
      }
    }
    for (const [idx, chunk] of this.railChunkMap.entries()) {
      if (!needed.has(idx)) {
        this.railGroup.remove(chunk);
        this.railChunkMap.delete(idx);
      }
    }
  }

  _buildAutonomousTrainSystem() {
    this.railGroup = new THREE.Group();
    this.railChunkMap = new Map();
    this._lastRailChunkSig = null;
    this._railAssets = {
      concreteMat: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 }),
      pillarMat: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.72 }),
      steelMat: new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.16 }),
      wireMat: new THREE.MeshBasicMaterial({ color: '#94a3b8' }),
      bridgeRedMat: new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.7, roughness: 0.28 }),
      riverBridgeBlueMat: new THREE.MeshStandardMaterial({ color: '#0047ab', metalness: 0.72, roughness: 0.22 }),
      riverWaterMat: new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0369a1', emissiveIntensity: 0.32, roughness: 0.14, metalness: 0.28 }),
      riverBankMat: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.8 }),
      tunnelStoneMat: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88 }),
      tunnelGrassMat: new THREE.MeshStandardMaterial({ color: '#3f7d20', roughness: 0.92 }),
      tunnelLampMat: new THREE.MeshBasicMaterial({ color: '#fef08a' }),
      yellowLineMat: new THREE.MeshBasicMaterial({ color: '#facc15' }),
      rampMat: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72 }),
      neonCyanMat: new THREE.MeshBasicMaterial({ color: '#38bdf8' }),
      glassCanopyMat: new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.44, roughness: 0.1 }),
      pierGeo: new THREE.BoxGeometry(2.1, 13.9, 2.1),
      tunnelLampGeo: new THREE.BoxGeometry(3.2, 0.16, 0.65),
    };

    // 🚄⚡ 2-CAR ONLY (FRONT CAR + BACK/LAST CAR) LOW-SLUNG SMOOTH-ROUNDED JAPAN L0 SERIES SCMAGLEV JET TRAIN!
    const l0White = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.28, roughness: 0.12, clearcoat: 0.95 });
    const l0Blue = new THREE.MeshPhysicalMaterial({ color: '#0047ab', emissive: '#002e70', emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.18, clearcoat: 0.9 });
    const l0Cyan = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.2, metalness: 0.45, roughness: 0.2 });
    const l0LogoMat = new THREE.MeshBasicMaterial({ map: createBuildingSignTex('🚄 JR L0 · 603 KM/H', '#0047ab', '#ffffff') });
    const winGlowMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.85, roughness: 0.12 });
    const darkVisorMat = new THREE.MeshStandardMaterial({ color: '#060a12', metalness: 0.94, roughness: 0.05 });
    const darkBogieMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7 });
    const leadLampMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const tailLampMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const doorLightMat = new THREE.MeshBasicMaterial({ color: '#22c55e' });
    const flameOuterMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.86 });
    const flameInnerMat = new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.95 });

    const cars = [];
    const jetFlames = [];
    const numCars = 2; // Strictly 2 cars ONLY: Front Lead Car + Back/Last Tail Car!
    for (let c = 0; c < numCars; c++) {
      const cg = new THREE.Group();
      const isFrontCab = c === 0;
      const signDir = isFrontCab ? 1 : -1;
      const len = 9.4;

      // Low-slung sleek L0 hull hugging the Maglev guideway!
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.28, len), l0White);
      hull.position.y = 1.22;
      const roofGeo = new THREE.CylinderGeometry(1.24, 1.4, len, 18, 1, false, -Math.PI * 0.5, Math.PI);
      roofGeo.rotateZ(Math.PI / 2);
      roofGeo.rotateY(Math.PI / 2);
      const roof = new THREE.Mesh(roofGeo, l0White);
      roof.scale.set(1.0, 0.3, 1.0);
      roof.position.y = 1.84;
      const blueBand = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.44, len + 0.06), l0Blue);
      blueBand.position.y = 0.74;
      const cyanGlow = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.14, len + 0.08), l0Cyan);
      cyanGlow.position.y = 1.02;
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.32, len), darkBogieMat);
      skirt.position.y = 0.34;
      cg.add(hull, roof, blueBand, cyanGlow, skirt);

      // Sleek Dark Window Ribbon + Glowing Side Plaques
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(2.89, 0.48, len - 1.2), winGlowMat);
      winBand.position.y = 1.48;
      cg.add(winBand);

      [-1.46, 1.46].forEach((sx) => {
        const badge = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.62), l0LogoMat);
        badge.position.set(sx, 0.96, 0);
        badge.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        cg.add(badge);
      });

      const dLight = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.14, 0.5), doorLightMat);
      dLight.position.set(0, 1.92, -signDir * 3.4);
      cg.add(dLight);

      // Single seamless smooth aerodynamic rounded L0 dome (no pointy cone, no separate round ball!)
      const domeGeo = new THREE.SphereGeometry(1.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
      domeGeo.rotateX(signDir > 0 ? Math.PI / 2 : -Math.PI / 2);
      const dome = new THREE.Mesh(domeGeo, l0White);
      dome.scale.set(1.01, 0.62, 3.4);
      dome.position.set(0, 1.02, signDir * (len * 0.5));
      const visorGeo = new THREE.SphereGeometry(1.18, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.48);
      visorGeo.rotateX(signDir > 0 ? Math.PI / 2 : -Math.PI / 2);
      const visor = new THREE.Mesh(visorGeo, darkVisorMat);
      visor.scale.set(0.96, 0.44, 1.8);
      visor.position.set(0, 1.48, signDir * (len * 0.5 + 0.45));
      const lampMat = isFrontCab ? leadLampMat : tailLampMat;
      [-0.84, 0.84].forEach((lx) => {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.48), lampMat);
        lamp.position.set(lx, 0.94, signDir * (len * 0.5 + 3.15));
        cg.add(lamp);
      });
      cg.add(dome, visor);

      // Twin Glowing 3D Jet Engines + Live Animated Afterburner Flames on BOTH Front & Back Cars!
      [-1.72, 1.72].forEach((jx) => {
        const pod = new THREE.Group();
        pod.position.set(jx, 1.02, isFrontCab ? -2.8 : -3.4);
        const bodyGeo = new THREE.CylinderGeometry(0.36, 0.44, 2.6, 16);
        bodyGeo.rotateX(Math.PI / 2);
        const body = new THREE.Mesh(bodyGeo, darkBogieMat);
        const fg = new THREE.Group();
        fg.position.set(0, 0, -1.4);
        const fOutGeo = new THREE.ConeGeometry(0.32, 3.0, 14);
        fOutGeo.rotateX(-Math.PI / 2);
        fOutGeo.translate(0, 0, -1.5);
        const fInGeo = new THREE.ConeGeometry(0.18, 1.9, 12);
        fInGeo.rotateX(-Math.PI / 2);
        fInGeo.translate(0, 0, -0.95);
        fg.add(new THREE.Mesh(fOutGeo, flameOuterMat), new THREE.Mesh(fInGeo, flameInnerMat));
        jetFlames.push(fg);
        pod.add(body, fg);
        cg.add(pod);
      });

      this.railGroup.add(cg);
      cg.visible = false; // Only the player's own Maglev train runs on the rails (AI background train removed!)
      cars.push(cg);
    }

    this.group.add(this.railGroup);
    const startZ = this.getRailZ(-22);
    this.autoTrain = {
      x: -22,
      z: startZ,
      y: 14.5,
      speed: 45,
      maxSpeed: 132, // ~475 km/h Japan L0 Maglev autonomous high-speed express!
      stopTimer: 0,
      lastStopStationIdx: -999999,
      state: 'CRUISING',
      currentStation: '🚄 L0 MAGLEV CENTRAL #1',
      cars,
      jetFlames,
      stations: [{ pos: new THREE.Vector3(0, 14.5, 148), col: '#38bdf8', short: 'L0 #1' }],
      doorLightMat,
      curvePoints: [],
      leadPos: new THREE.Vector3(-22, 16.2, startZ),
      leadYaw: this.getRailYaw(-22),
      isEndless: true,
    };
    this._updateEndlessRailChunks(0);
    this._updateAutonomousTrain(0.016, 0);
  }

  setAutoTrainVisible(visible) {
    if (!this.autoTrain || !this.autoTrain.cars) return;
    // Always keep the AI background train hidden so ONLY the player's own Maglev train runs on the railway!
    for (const car of this.autoTrain.cars) {
      car.visible = false;
    }
  }

  _updateAutonomousTrain(dt, elapsed, playerPos = null) {
    const tr = this.autoTrain;
    if (!tr || !tr.cars || tr.cars.length === 0) return;

    this._updateEndlessRailChunks(tr.x, playerPos ? playerPos.x : tr.x);

    const nearestIdx = Math.round(tr.x / 1440);
    const nearestStationX = nearestIdx * 1440;
    const distToStation = nearestStationX - tr.x;

    if (tr.stopTimer > 0) {
      tr.stopTimer = Math.max(0, tr.stopTimer - dt);
      tr.speed = THREE.MathUtils.lerp(tr.speed, 0, Math.min(1, dt * 8));
      tr.state = 'STATION STOP';
    } else if (Math.abs(distToStation) < 6.5 && tr.lastStopStationIdx !== nearestIdx) {
      tr.stopTimer = 2.8;
      tr.lastStopStationIdx = nearestIdx;
      tr.currentStation = nearestIdx === 0 ? '🚄 L0 MAGLEV CENTRAL #1' : `🚄 L0 MAGLEV STATION #${nearestIdx + 1}`;
      tr.state = 'STATION STOP';
    } else {
      const approaching = distToStation > 0 && distToStation < 110 && tr.lastStopStationIdx !== nearestIdx;
      const targetSpeed = approaching ? 18 : tr.maxSpeed;
      tr.speed = THREE.MathUtils.lerp(tr.speed, targetSpeed, Math.min(1, dt * 2.2));
      tr.state = 'CRUISING';
      tr.currentStation = nearestIdx === 0 ? '🚄 L0 MAGLEV CENTRAL #1' : `🚄 L0 MAGLEV STATION #${nearestIdx + 1}`;
    }

    // Advance smoothly along the curving Maglev track using true arc-length dx = speed * dt / sqrt(1 + slope^2)!
    const slopeNow = this.getRailSlope(tr.x);
    tr.x += (tr.speed * dt) / Math.hypot(1, slopeNow);
    tr.z = this.getRailZ(tr.x);

    if (tr.doorLightMat) {
      tr.doorLightMat.color.set(tr.state === 'STATION STOP' ? '#22c55e' : '#38bdf8');
    }

    // Flicker glowing jet engine flames proportional to speed!
    if (tr.jetFlames && tr.jetFlames.length > 0) {
      const fScale = 0.25 + (tr.speed / Math.max(1, tr.maxSpeed)) * 1.25 * (0.88 + Math.sin(elapsed * 32) * 0.14);
      for (const fg of tr.jetFlames) {
        fg.visible = tr.speed > 2;
        fg.scale.set(0.9, 0.9, fScale);
      }
    }

    // Live curved minimap rail polyline (32 curved samples around the player/train!)
    const refX = playerPos ? playerPos.x : tr.x;
    tr.curvePoints = [];
    for (let k = -16; k <= 16; k++) {
      const sx = refX + k * 40;
      tr.curvePoints.push(new THREE.Vector3(sx, tr.y, this.getRailZ(sx)));
    }
    tr.stations = [-1, 0, 1].map((off) => {
      const sx = (nearestIdx + off) * 1440;
      return {
        pos: new THREE.Vector3(sx, tr.y, this.getRailZ(sx)),
        col: off === 0 ? '#facc15' : '#38bdf8',
        short: `L0 #${nearestIdx + off + 1}`,
      };
    });

    // Position ONLY the Front Car (i=0) and Back/Last Car (i=1) cleanly along the curving track!
    let curX = tr.x;
    for (let i = 0; i < tr.cars.length; i++) {
      if (i > 0) {
        const prevSlope = this.getRailSlope(curX);
        curX -= 10.4 / Math.hypot(1, prevSlope);
      }
      const cz = this.getRailZ(curX);
      const yaw = this.getRailYaw(curX);
      const curv = this.getRailCurvature(curX);
      const bankRoll = THREE.MathUtils.clamp(curv * tr.speed * tr.speed * 0.012, -0.14, 0.14);
      tr.cars[i].position.set(curX, tr.y + 0.12, cz);
      tr.cars[i].rotation.set(0, yaw, bankRoll);
      if (i === 0) {
        tr.leadPos.set(curX, tr.y + 1.65, cz);
        tr.leadYaw = yaw;
      }
    }
  }

  isNearAutoTrainOrStation(pos) {
    if (!this.autoTrain || !pos) return false;
    for (const car of this.autoTrain.cars) {
      if (Math.hypot(pos.x - car.position.x, pos.z - car.position.z) < 18) return true;
    }
    const nearestStationX = Math.round(pos.x / 1440) * 1440;
    const nearestStationZ = this.getRailZ(nearestStationX);
    if (Math.hypot(pos.x - nearestStationX, pos.z - (nearestStationZ + 10)) < 32) return true;
    return false;
  }
}

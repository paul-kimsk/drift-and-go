import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const SNOW_MOUNTAIN_HALF_SIZE = 420; // Minimap radar window; actual snowy mountains stream INFINITELY!
const CHUNK_SIZE = 120;
const CHUNK_SEGS = 26;
const CHUNK_RADIUS = 2; // 5x5 = 25 active chunks (600m x 600m streamed around player — fast & smooth!)

function hash2D(ix, iz) {
  let h = (ix * 374761393 + iz * 668265263) ^ 0x5bf03635;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function createSignTex(text, bg = '#0c4a6e', fg = '#f8fafc') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fg;
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  return new THREE.CanvasTexture(c);
}

/**
 * 🏔️❄️ ENDLESS SNOWY MOUNTAIN OFF-ROAD & HIKING MAP!
 * - Infinite streaming snowy alpine peaks, steep hiking ridges & valleys in ALL 4 directions!
 * - Multiple marked Off-Road Courses (checkered alpine gates, snowy log ramps, boulder crawl zones & mogul trails)!
 * - Cozy Alpine Basecamp Lodge, 24H Hot-Cocoa Shop, Live Falling 3D Snowflakes & Glowing Return Portals!
 */
export class SnowMountainMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMountain = true;
    this.isSnowMountain = true;
    this.isInfiniteOffroad = true;
    this._lakeCache = new Map();
    this.arenaHalfSize = SNOW_MOUNTAIN_HALF_SIZE;
    this.halfRoad = SNOW_MOUNTAIN_HALF_SIZE;
    this.totalLength = 2400;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.25, 22),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏔️❄️ 무한 눈산 베이스캠프 · 오프로드 & 등산 출발지',
        zoneSub: 'ENDLESS SNOWY MOUNTAINS • OFF-ROAD COURSES & INFINITE HIKING PEAKS!',
        routeNo: 'SNOW',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.courseGates = new Map();
    this._gateCooldown = 0;
    this.skiers = [];
    this.skaters = [];
    this.skateboarders = [];
    this.injuredSkaterGroup = null;
    this.injuredSkaterArm = null;
    this.injuredSkaterPos = new THREE.Vector3(24, 0.28, 16);
    this.injuredBoarderGroup = null;
    this.injuredBoarderArm = null;
    this.injuredBoarderPos = new THREE.Vector3(0, 0.35, -22);
    this.wildHikers = []; // Dynamic injured hikers spawning anywhere across the endless snowy mountain peaks!
    this.carryingPatient = false;
    this.carryingSource = null; // 'skier' | 'skater' | 'boarder' | 'hiker'
    this._carryingHikerIdx = -1;
    this.hospitalPos = new THREE.Vector3(-12, 0.25, 14);
    this.hospitalBeacon = null;
    this.injuredSkierGroup = null;
    this.injuredBeacon = null;
    this.injuredPos = new THREE.Vector3(46, 0.25, -88);
    this.rescuedCount = 0;
    this._rescueIdx = 0;
    this._rescueSpots = [
      [42, -44],
      [46, -88],
      [54, -142],
      [38, -118],
      [-55, -96],
    ];

    this.chunkMap = new Map();
    this._lastChunkX = null;
    this._lastChunkZ = null;
    this.snowParticles = null;
    this.snowPositions = null;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;

    this._initSharedAssets();
    this._setupLightingAndSky();
    this._buildBasecampAndPortals();
    this._buildHospitalAndSkiCourse();
    this._buildFallingSnow();
    this._updateSnowChunksAround(0, 0);

    this.setVisible(false);
  }

  _initSharedAssets() {
    this._assets = {
      terrainMat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.04 }),
      lakeMat: new THREE.MeshPhysicalMaterial({
        color: '#0ea5e9',
        emissive: '#0284c7',
        emissiveIntensity: 0.28,
        roughness: 0.1,
        metalness: 0.25,
        transparent: true,
        opacity: 0.84,
      }),
      trunkMat: new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 }),
      pineDarkMat: new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 }),
      snowCapMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.72 }),
      rockMat: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 }),
      woodRampMat: new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 }),
      gatePostMat: new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#b91c1c', emissiveIntensity: 0.4 }),
      gateBannerMat: new THREE.MeshBasicMaterial({ map: createSignTex('🏁 OFF-ROAD COURSE GATE · +60 🪙', '#0284c7', '#fef08a') }),
      trailRedMat: new THREE.MeshBasicMaterial({ color: '#ef4444' }),
      trailWhiteMat: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      flagGoldMat: new THREE.MeshBasicMaterial({ color: '#facc15' }),
      trunkGeo: new THREE.CylinderGeometry(0.32, 0.5, 3.2, 6),
      pineCone1Geo: new THREE.ConeGeometry(2.6, 5.2, 7),
      pineCone2Geo: new THREE.ConeGeometry(1.9, 4.2, 7),
      snowTopGeo: new THREE.ConeGeometry(1.25, 2.5, 7),
      rockGeo: new THREE.DodecahedronGeometry(1.9, 0),
      trailPostGeo: new THREE.CylinderGeometry(0.14, 0.16, 3.0, 6),
      rampGeo: new THREE.BoxGeometry(8.2, 0.65, 14.0),
      plumeMat: new THREE.MeshBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0.45, depthWrite: false }),
      prayerFlagMats: ['#2563eb', '#f8fafc', '#dc2626', '#16a34a', '#facc15'].map(
        (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
      ),
    };
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  _getLakeForChunk(cx, cz) {
    const key = `${cx},${cz}`;
    if (this._lakeCache.has(key)) return this._lakeCache.get(key);
    // Keep Basecamp (0,0) and the Ski Slope chunks directly north/east clear!
    if ((cx === 0 && cz === 0) || (cx === 0 && cz === -1)) {
      this._lakeCache.set(key, null);
      return null;
    }
    const h = hash2D(cx * 37 + 11, cz * 61 + 5);
    const hasLake = (cx === -1 && cz === -1) || (cx === 1 && cz === 1) || (h % 100) < 32;
    if (!hasLake) {
      this._lakeCache.set(key, null);
      return null;
    }
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    const lx = ox + (((h >>> 5) % 40) - 20);
    const lz = oz + (((h >>> 11) % 40) - 20);
    const r = 24 + ((h >>> 17) % 15);
    const baseH = this._getBaseSnowTerrainHeightAt(lx, lz);
    const waterY = Math.max(2.0, Math.min(24.0, baseH * 0.55 + 1.6));
    const lake = { x: lx, z: lz, r, y: waterY };
    this._lakeCache.set(key, lake);
    return lake;
  }

  getActiveLakesNear(x, z) {
    const cx0 = Math.round(x / CHUNK_SIZE);
    const cz0 = Math.round(z / CHUNK_SIZE);
    const out = [];
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const lk = this._getLakeForChunk(cx0 + dx, cz0 + dz);
        if (lk) out.push(lk);
      }
    }
    return out;
  }

  isInWater(x, z) {
    const cx0 = Math.round(x / CHUNK_SIZE);
    const cz0 = Math.round(z / CHUNK_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const lk = this._getLakeForChunk(cx0 + dx, cz0 + dz);
        if (lk && Math.hypot(x - lk.x, z - lk.z) < lk.r * 0.96) return true;
      }
    }
    return false;
  }

  _getBaseSnowTerrainHeightAt(x = 0, z = 0) {
    const distBase = Math.hypot(x, z);
    // Smooth flat Basecamp clearing within 46m of origin so Basecamp, Lodge & Portals sit cleanly!
    const blend = Math.max(0, Math.min(1, (distBase - 38) / 56));
    const smoothBlend = blend * blend * (3 - 2 * blend);
    if (smoothBlend <= 0.0001) return 0.25;

    // 🏔️❄️ SHEER TOWERING MOUNT EVEREST SPIRES (Razor-steep Himalayan pyramidal faces soaring up to ~440m high!)
    const ridgeA = 1.0 - Math.abs(Math.sin(x * 0.0115 + Math.cos(z * 0.0085) * 0.65));
    const ridgeB = 1.0 - Math.abs(Math.sin(z * 0.012 - Math.sin(x * 0.0088) * 0.65));
    const everestSpire = Math.pow(Math.max(0, ridgeA * ridgeB), 1.32) * 335.0;
    const sharpArete =
      Math.pow(1.0 - Math.abs(Math.sin(x * 0.0185 - z * 0.0165 + 1.0)), 1.85) * 108.0 +
      Math.pow(1.0 - Math.abs(Math.cos(x * 0.029 + z * 0.025)), 1.65) * 28.0;
    const rockyMoguls =
      Math.sin(x * 0.085) * Math.cos(z * 0.085) * 2.6 +
      Math.sin(x * 0.14 + z * 0.11) * 1.0;

    const rawH = Math.max(0.25, everestSpire + sharpArete + rockyMoguls);
    return 0.25 + (rawH - 0.25) * smoothBlend;
  }

  /**
   * 🏔️ Continuous, deterministic INFINITE Steep, Rocky Snowy Alpine Mountain heightfield with repeating Glacial Lakes!
   */
  getTerrainHeightAt(x = 0, z = 0) {
    let h = this._getBaseSnowTerrainHeightAt(x, z);
    const cx0 = Math.round(x / CHUNK_SIZE);
    const cz0 = Math.round(z / CHUNK_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const lk = this._getLakeForChunk(cx0 + dx, cz0 + dz);
        if (!lk) continue;
        const d = Math.hypot(x - lk.x, z - lk.z);
        const outerR = lk.r * 1.5;
        if (d < outerR) {
          const t = THREE.MathUtils.smoothstep(d, lk.r * 0.72, outerR);
          h = THREE.MathUtils.lerp(lk.y - 0.55, h, t);
        }
      }
    }
    return Math.max(0.25, h);
  }

  getClosestRoadSample(worldPos) {
    const groundY = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    const altM = Math.max(0, Math.round(groundY));
    let zoneName = `🏔️❄️ 무한 눈산 오프로드 & 등산 코스 (해발 ${altM}m)`;
    let zoneSub = 'ENDLESS SNOWY MOUNTAINS • CLIMB INFINITE PEAKS & OFF-ROAD GATES!';
    let routeNo = 'SNOW';

    if (Math.hypot(worldPos.x, worldPos.z) < 52) {
      zoneName = '🏔️ 에베레스트 설산 베이스캠프 산장';
      zoneSub = 'MOUNT EVEREST BASECAMP LODGE • STEEP HIMALAYAN PEAKS FOREVER!';
      routeNo = 'CAMP';
    } else if (altM >= 165) {
      const everestM = Math.min(8848, Math.round(5400 + altM * 9.5));
      zoneName = `🚩❄️ 에베레스트 초급경사 설산 정상!! (해발 ${everestM}m)`;
      zoneSub = `MOUNT EVEREST DEATH ZONE SUMMIT • ${everestM}M!`;
      routeNo = '8848';
    } else if (altM >= 55) {
      zoneName = `🏔️❄️ 가파른 에베레스트 빙벽 능선 (고도 ${altM}m)`;
      zoneSub = 'STEEP EVEREST ICE RIDGE • CLIMB HIGHER!';
      routeNo = 'PEAK';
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
      arenaHalf: null, // 100% ENDLESS SNOWY MOUNTAINS — Zero boundary walls!
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2400, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0c4a6e') },
        midColor: { value: new THREE.Color('#7dd3fc') },
        horizonColor: { value: new THREE.Color('#f0f9ff') },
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
          vec3 col = mix(horizonColor, midColor, smoothstep(-0.04, 0.25, h));
          col = mix(col, topColor, smoothstep(0.24, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyDome);

    this.ambientLight = new THREE.AmbientLight('#e0f2fe', 0.78);
    this.scene.add(this.ambientLight);
    this.hemiLight = new THREE.HemisphereLight('#f0f9ff', '#94a3b8', 0.9);
    this.scene.add(this.hemiLight);
    this.sunLight = new THREE.DirectionalLight('#ffffff', 1.85);
    this.sunLight.position.set(160, 240, 120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const d = 220;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    const u = this.skyDome.material.uniforms;
    if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e3a8a');
      this.sunLight.intensity = 0.75;
      this.scene.fog = new THREE.FogExp2('#0f172a', 0.0014);
    } else if (mode === 'sunset') {
      u.topColor.value.set('#1e3a8a');
      u.midColor.value.set('#fb923c');
      u.horizonColor.value.set('#fef3c7');
      this.sunLight.intensity = 1.65;
      this.scene.fog = new THREE.FogExp2('#fed7aa', 0.00095);
    } else {
      u.topColor.value.set('#0369a1');
      u.midColor.value.set('#7dd3fc');
      u.horizonColor.value.set('#f0f9ff');
      this.sunLight.intensity = 1.9;
      this.scene.fog = new THREE.FogExp2('#e0f2fe', 0.00095);
    }
  }

  _buildBasecampAndPortals() {
    // Cozy Wooden Alpine Basecamp Ski Lodge at (-26, 0.25, -18)!
    const lodge = new THREE.Group();
    lodge.position.set(-26, 0.25, -18);
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 });
    const snowRoofMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 });
    const glowWin = new THREE.MeshBasicMaterial({ color: '#fef08a' });
    const body = new THREE.Mesh(new THREE.BoxGeometry(16, 7.2, 12), woodMat);
    body.position.y = 3.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(12.5, 5.2, 4), snowRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 9.7;
    [-4.2, 4.2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.25), glowWin);
      win.position.set(wx, 4.0, 6.1);
      lodge.add(win);
    });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(14, 2.4, 0.35),
      new THREE.MeshBasicMaterial({ map: createSignTex('🏔️❄️ ALPINE BASECAMP LODGE', '#0c4a6e', '#fef08a') })
    );
    sign.position.set(0, 6.6, 6.25);
    lodge.add(body, roof, sign);
    this.group.add(lodge);

    // 🏪 24H Snowy Mountain Hot-Cocoa & Gear Shop!
    const store = createConvenienceStoreMesh('🏪 눈산 알파인 24시 상점');
    store.group.position.set(28, 0.25, -18);
    store.group.rotation.y = -Math.PI * 0.2;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({ pos: new THREE.Vector3(24, 0.25, -10), radius: 18, name: '🏪 눈산 알파인 24시 상점' });

    // 3 Glowing Return Portals along the South Basecamp Edge!
    const pConfigs = [
      { x: -28, z: 42, type: 'seoul', titleKr: '🌀 포털 → 🌉 서울 한강', subtitleEn: 'SEOUL HAN RIVER', primaryColor: '#38bdf8', secondaryColor: '#facc15' },
      { x: 0, z: 46, type: 'village', titleKr: '🌀 포털 → 🏘️ 무한 초대형 마을', subtitleEn: 'INFINITE VILLAGE', primaryColor: '#22c55e', secondaryColor: '#facc15' },
      { x: 28, z: 42, type: 'junkyard', titleKr: '🌀 포털 → ♻️ 정크야드 폐차장', subtitleEn: 'MEGA JUNKYARD', primaryColor: '#f97316', secondaryColor: '#38bdf8' },
    ];
    pConfigs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.0,
      });
      portal.group.position.set(cfg.x, 0.25, cfg.z);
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

  /**
   * 🏥🎿 ALPINE MOUNTAIN HOSPITAL + DEDICATED SKI COURSE + ANIMATED SKIERS + SKI PATROL RESCUE MISSION!
   */
  _buildHospitalAndSkiCourse() {
    // ==================== 1. 🏥 ALPINE MOUNTAIN EMERGENCY HOSPITAL (x = -28, z = 14) ====================
    const hospG = new THREE.Group();
    hospG.position.set(-28, 0.25, 14);
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 });
    const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#b91c1c', emissiveIntensity: 0.35, roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.4, roughness: 0.15 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(18, 9.2, 14), whiteMat);
    body.position.y = 4.6;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.0, 15.2), roofMat);
    roof.position.y = 9.7;
    // Giant Glowing Red Cross Emblem facing the road (+X)!
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.8, 1.2), redMat);
    crossV.position.set(9.1, 6.2, 0);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.2, 3.8), redMat);
    crossH.position.set(9.1, 6.2, 0);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.45, 7.5), redMat);
    canopy.position.set(12.2, 4.4, 0);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 2.2, 13.5),
      new THREE.MeshBasicMaterial({ map: createSignTex('🏥 MOUNTAIN HOSPITAL · 산악 병원', '#991b1b', '#ffffff') })
    );
    sign.position.set(9.2, 9.2, 0);
    [-4.2, 4.2].forEach((wz) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.4, 2.8), glassMat);
      win.position.set(9.05, 3.0, wz);
      hospG.add(win);
    });
    hospG.add(body, roof, crossV, crossH, canopy, sign);
    this.group.add(hospG);

    // Glowing Green Hospital Drop-Off Ring & Tall Sky Beacon (lights up bright GREEN while carrying an injured skier!)
    const hospRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.2, 24),
      new THREE.MeshBasicMaterial({ color: '#22c55e', side: THREE.DoubleSide })
    );
    hospRing.rotation.x = -Math.PI / 2;
    hospRing.position.set(this.hospitalPos.x, 0.34, this.hospitalPos.z);
    this.hospitalBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 2.4, 90, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    this.hospitalBeacon.position.set(this.hospitalPos.x, 45, this.hospitalPos.z);
    this.hospitalBeacon.visible = false;
    this.group.add(hospRing, this.hospitalBeacon);

    // ==================== 2. 🎿 ALPINE SKI COURSE WITH SLALOM GATES, SKI LIFT & 8 ANIMATED SKIERS! ====================
    const poleSteel = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.35 });
    const gateRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const gateBlue = new THREE.MeshBasicMaterial({ color: '#2563eb' });

    // Overhead Ski Course Start Arch & Alternating Red/Blue Slalom Ski Gates running up the mountain (x = 46, z = -34 .. -195)!
    const skiArch = new THREE.Group();
    const archY = this.getTerrainHeightAt(46, -34);
    skiArch.position.set(46, archY, -34);
    [-12, 12].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 7.5, 8), poleSteel);
      post.position.set(px, 3.75, 0);
      skiArch.add(post);
    });
    const skiSign = new THREE.Mesh(
      new THREE.BoxGeometry(24, 2.4, 0.4),
      new THREE.MeshBasicMaterial({ map: createSignTex('🎿 ALPINE SKI COURSE · 눈산 스키장', '#0369a1', '#fef08a') })
    );
    skiSign.position.set(0, 7.2, 0);
    skiArch.add(skiSign);
    this.group.add(skiArch);

    for (let i = 0; i < 10; i++) {
      const gz = -46 - i * 16;
      const gx = 46 + (i % 2 === 0 ? -9 : 9);
      const gy = this.getTerrainHeightAt(gx, gz);
      const gMat = i % 2 === 0 ? gateRed : gateBlue;
      [-2.2, 2.2].forEach((ox) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 6), gMat);
        p.position.set(gx + ox, gy + 1.4, gz);
        this.group.add(p);
      });
      const flag = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 0.08), gMat);
      flag.position.set(gx, gy + 2.35, gz);
      this.group.add(flag);
    }

    // 4 Ski-Lift Pylons along the right side of the ski run (x = 68)!
    for (let t = 0; t < 4; t++) {
      const lz = -42 - t * 44;
      const ly = this.getTerrainHeightAt(68, lz);
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 12, 8), poleSteel);
      pylon.position.set(68, ly + 6, lz);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.35, 0.35), poleSteel);
      cross.position.set(68, ly + 11.4, lz);
      this.group.add(pylon, cross);
    }

    // 8 Animated 3D Skiers carving left & right down the snowy ski course!
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
    const skiMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.3 });
    const jacketCols = ['#ef4444', '#38bdf8', '#22c55e', '#f97316', '#ec4899', '#a855f7', '#0284c7', '#eab308'];
    for (let s = 0; s < 8; s++) {
      const sg = new THREE.Group();
      const jMat = new THREE.MeshStandardMaterial({ color: jacketCols[s], roughness: 0.55 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.78, 0.34), jMat);
      torso.position.y = 1.15;
      torso.rotation.x = 0.25;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), skinMat);
      head.position.set(0, 1.72, 0.08);
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), jMat);
      helmet.position.set(0, 1.76, 0.08);
      const legs = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.75, 0.28), poleSteel);
      legs.position.y = 0.44;
      [-0.22, 0.22].forEach((sx) => {
        const ski = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 2.2), skiMat);
        ski.position.set(sx, 0.05, 0.1);
        sg.add(ski);
      });
      sg.add(torso, head, helmet, legs);
      this.group.add(sg);
      this.skiers.push({
        group: sg,
        baseX: 34 + (s % 4) * 8,
        z: -42 - s * 18,
        speed: 14 + (s % 3) * 4,
        phase: s * 1.1,
      });
    }

    // ==================== 3. 🆘🚑 INJURED SKIER WAITING FOR RESCUE BY RAIL CUBE CAR! ====================
    const sosSignMat = new THREE.MeshBasicMaterial({ map: createSignTex('🆘 HELP! · 부상자 구조!', '#dc2626', '#fef08a') });
    this.injuredSkierGroup = new THREE.Group();
    const injPersonS = new THREE.Group();
    injPersonS.scale.setScalar(1.85);
    const injBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.36), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    injBody.position.set(0, 0.55, 0);
    injBody.rotation.x = -0.45;
    const injHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), skinMat);
    injHead.position.set(0, 1.02, -0.18);
    this.injuredArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    this.injuredArm.position.set(0.42, 1.25, -0.08);
    const brokenSki1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 2.2), skiMat);
    brokenSki1.position.set(0.75, 0.08, 0.6);
    brokenSki1.rotation.y = 0.7;
    injPersonS.add(injBody, injHead, this.injuredArm, brokenSki1);
    const skierSosSign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.22), sosSignMat);
    skierSosSign.position.set(0, 4.4, 0);
    const sosRing = new THREE.Mesh(
      new THREE.RingGeometry(2.8, 3.8, 24),
      new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide })
    );
    sosRing.rotation.x = -Math.PI / 2;
    sosRing.position.y = 0.18;
    this.injuredBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 2.0, 95, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    );
    this.injuredBeacon.position.y = 47;
    this.injuredSkierGroup.add(injPersonS, skierSosSign, sosRing, this.injuredBeacon);
    this.group.add(this.injuredSkierGroup);
    this._placeInjuredSkier(0);

    // ==================== 4. ⛸️❄️ ALPINE ICE SKATING RINK + 6 NORMAL SKATERS + INJURED SKATER RESCUE (x = 22, z = 14) ====================
    const rinkG = new THREE.Group();
    rinkG.position.set(22, 0.25, 14);
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      emissive: '#0284c7',
      emissiveIntensity: 0.22,
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 1.0,
    });
    const boardMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
    const rinkBlueLine = new THREE.MeshBasicMaterial({ color: '#2563eb' });
    const iceSurface = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.14, 28), iceMat);
    iceSurface.scale.set(1.0, 1.0, 0.78);
    iceSurface.position.y = 0.08;
    const rinkRim = new THREE.Mesh(new THREE.TorusGeometry(16.1, 0.45, 8, 32), boardMat);
    rinkRim.rotation.x = Math.PI / 2;
    rinkRim.scale.set(1.0, 0.78, 1.0);
    rinkRim.position.y = 0.45;
    const centerCircle = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.1, 24), rinkBlueLine);
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.y = 0.17;
    const rinkSign = new THREE.Mesh(
      new THREE.BoxGeometry(16, 2.2, 0.35),
      new THREE.MeshBasicMaterial({ map: createSignTex('⛸️❄️ ICE SKATING RINK · 스케이트장', '#0369a1', '#ffffff') })
    );
    rinkSign.position.set(0, 5.2, -13.2);
    [-7.5, 7.5].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.2, 8), poleSteel);
      p.position.set(px, 2.6, -13.2);
      rinkG.add(p);
    });
    rinkG.add(iceSurface, rinkRim, centerCircle, rinkSign);

    // 6 Normal Ice Skaters gliding smoothly around the frozen rink!
    const skateBladeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.95, roughness: 0.1 });
    const skaterCols = ['#38bdf8', '#f472b6', '#22c55e', '#facc15', '#a855f7', '#ef4444'];
    for (let k = 0; k < 6; k++) {
      const skG = new THREE.Group();
      const coatM = new THREE.MeshStandardMaterial({ color: skaterCols[k], roughness: 0.55 });
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), poleSteel);
      legL.position.set(-0.14, 0.42, 0);
      const legR = legL.clone();
      legR.position.x = 0.14;
      const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.55), skateBladeMat);
      bladeL.position.set(-0.14, 0.06, 0.05);
      const bladeR = bladeL.clone();
      bladeR.position.x = 0.14;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), coatM);
      torso.position.y = 1.08;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat);
      head.position.y = 1.62;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.14), coatM);
      armL.position.set(-0.34, 1.1, 0);
      const armR = armL.clone();
      armR.position.x = 0.34;
      skG.add(legL, legR, bladeL, bladeR, torso, head, armL, armR);
      rinkG.add(skG);
      this.skaters.push({
        group: skG,
        legL,
        legR,
        armL,
        armR,
        rx: 5.5 + (k % 3) * 3.4,
        rz: 4.2 + (k % 3) * 2.5,
        speed: (k % 2 === 0 ? 1 : -1) * (0.55 + (k % 3) * 0.18),
        phase: (k / 6) * Math.PI * 2,
      });
    }

    // 🆘⛸️ Injured Ice Skater sitting on the ice & waving for Rescue (Scaled up 1.85x + Floating SOS Sign!)
    this.injuredSkaterGroup = new THREE.Group();
    this.injuredSkaterGroup.position.set(2.5, 0.16, 2.0);
    const injSkP = new THREE.Group();
    injSkP.scale.setScalar(1.85);
    const injSkBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.74, 0.34), new THREE.MeshStandardMaterial({ color: '#f97316' }));
    injSkBody.position.set(0, 0.5, 0);
    injSkBody.rotation.x = -0.45;
    const injSkHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), skinMat);
    injSkHead.position.set(0, 0.96, -0.16);
    this.injuredSkaterArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), new THREE.MeshStandardMaterial({ color: '#f97316' }));
    this.injuredSkaterArm.position.set(0.38, 1.18, -0.05);
    injSkP.add(injSkBody, injSkHead, this.injuredSkaterArm);
    const skSosSign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.22), sosSignMat);
    skSosSign.position.set(0, 4.4, 0);
    const skSosRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.5, 22),
      new THREE.MeshBasicMaterial({ color: '#f97316', side: THREE.DoubleSide })
    );
    skSosRing.rotation.x = -Math.PI / 2;
    skSosRing.position.y = 0.08;
    const skBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.7, 78, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.36, side: THREE.DoubleSide })
    );
    skBeacon.position.y = 39;
    this.injuredSkaterGroup.add(injSkP, skSosSign, skSosRing, skBeacon);
    rinkG.add(this.injuredSkaterGroup);
    this.injuredSkaterPos.set(22 + 2.5, 0.4, 14 + 2.0);

    this.group.add(rinkG);

    // ==================== 5. 🛹🔥 SKATEBOARDING PARK + 4 ACTIVE SKATEBOARDERS + INJURED SKATEBOARDER RESCUE (x = 0, z = -22) ====================
    const skateG = new THREE.Group();
    skateG.position.set(0, 0.25, -22);
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 });
    const rampWoodMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.6 });
    const railMetalMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.16 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.45 });
    const wheelBlk = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });

    // Smooth Concrete Skate Plaza Floor + Quarter-Pipe Ramps + Center Grind Rail & Funbox!
    const pad = new THREE.Mesh(new THREE.BoxGeometry(26, 0.18, 18), concreteMat);
    pad.position.y = 0.09;
    pad.receiveShadow = true;
    const rampL = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 14), rampWoodMat);
    rampL.position.set(-10.8, 0.85, 0);
    rampL.rotation.z = -0.45;
    const rampR = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 14), rampWoodMat);
    rampR.position.set(10.8, 0.85, 0);
    rampR.rotation.z = 0.45;
    const funbox = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.0, 3.6), concreteMat);
    funbox.position.set(0, 0.58, -3.5);
    const grindRail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.2, 8), railMetalMat);
    grindRail.rotation.z = Math.PI / 2;
    grindRail.position.set(0, 1.35, -3.5);
    const skateSign = new THREE.Mesh(
      new THREE.BoxGeometry(15, 2.2, 0.35),
      new THREE.MeshBasicMaterial({ map: createSignTex('🛹🔥 SKATEBOARD PARK · 스케이트보드장', '#581c87', '#facc15') })
    );
    skateSign.position.set(0, 5.4, -9.2);
    [-7.2, 7.2].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.4, 8), poleSteel);
      p.position.set(px, 2.7, -9.2);
      skateG.add(p);
    });
    skateG.add(pad, rampL, rampR, funbox, grindRail, skateSign);

    const makeBoardMesh = (colHex) => {
      const bg = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.25), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.4 }));
      deck.position.y = 0.14;
      [[-0.14, 0.38], [0.14, 0.38], [-0.14, -0.38], [0.14, -0.38]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 8), wheelBlk);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.07, wz);
        bg.add(w);
      });
      bg.add(deck);
      return bg;
    };

    // 4 Active Skateboarders cruising & pulling ollie jumps across the Skate Park!
    const boarderCols = ['#22c55e', '#38bdf8', '#facc15', '#ef4444'];
    for (let b = 0; b < 4; b++) {
      const bg = new THREE.Group();
      const hoodieM = new THREE.MeshStandardMaterial({ color: boarderCols[b], roughness: 0.6 });
      const board = makeBoardMesh(boarderCols[(b + 2) % 4]);
      const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.24), poleSteel);
      legs.position.y = 0.54;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), hoodieM);
      torso.position.y = 1.22;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat);
      head.position.y = 1.74;
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), deckMat);
      helmet.position.y = 1.78;
      bg.add(board, legs, torso, head, helmet);
      skateG.add(bg);
      this.skateboarders.push({
        group: bg,
        laneZ: -6 + b * 4.0,
        spanX: 7.8,
        speed: 0.9 + b * 0.22,
        phase: b * 1.55,
      });
    }

    // 🆘🛹 Injured Skateboarder who wiped out beside a flipped skateboard — Scaled 1.85x + Floating SOS Sign!
    this.injuredBoarderGroup = new THREE.Group();
    this.injuredBoarderGroup.position.set(0.5, 0.2, 4.2);
    const injBP = new THREE.Group();
    injBP.scale.setScalar(1.85);
    const injBBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.74, 0.34), new THREE.MeshStandardMaterial({ color: '#a855f7' }));
    injBBody.position.set(0, 0.5, 0);
    injBBody.rotation.x = -0.45;
    const injBHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), skinMat);
    injBHead.position.set(0, 0.96, -0.16);
    this.injuredBoarderArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), new THREE.MeshStandardMaterial({ color: '#a855f7' }));
    this.injuredBoarderArm.position.set(0.38, 1.18, -0.05);
    const flippedBoard = makeBoardMesh('#facc15');
    flippedBoard.rotation.z = Math.PI;
    flippedBoard.position.set(1.05, 0.18, 0.5);
    injBP.add(injBBody, injBHead, this.injuredBoarderArm, flippedBoard);
    const sbSosSign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.22), sosSignMat);
    sbSosSign.position.set(0, 4.4, 0);
    const sbSosRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.5, 22),
      new THREE.MeshBasicMaterial({ color: '#a855f7', side: THREE.DoubleSide })
    );
    sbSosRing.rotation.x = -Math.PI / 2;
    sbSosRing.position.y = 0.06;
    const sbBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.7, 78, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.36, side: THREE.DoubleSide })
    );
    sbBeacon.position.y = 39;
    this.injuredBoarderGroup.add(injBP, sbSosSign, sbSosRing, sbBeacon);
    skateG.add(this.injuredBoarderGroup);
    this.injuredBoarderPos.set(0.5, 0.4, -22 + 4.2);

    this.group.add(skateG);

    // ==================== 5B. 🚓 ALPINE POLICE STATION & 🚒 119 FIRE STATION (with Parked Fire Engine!) ====================
    const policeSt = new THREE.Group();
    policeSt.position.set(-54, this.getTerrainHeightAt(-54, 14), 14);
    const polBody = new THREE.Mesh(new THREE.BoxGeometry(18, 9.0, 14), new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.5 }));
    polBody.position.y = 4.5;
    const polRoof = new THREE.Mesh(new THREE.BoxGeometry(19, 1.2, 15), new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 }));
    polRoof.position.y = 9.5;
    const polSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 2.4, 13.5),
      new THREE.MeshBasicMaterial({ map: createSignTex('🚓 POLICE STATION · 산악 경찰서', '#1e3a8a', '#fef08a') })
    );
    polSign.position.set(9.2, 8.2, 0);
    const polBlueLight = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 3.2), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
    polBlueLight.position.set(9.1, 10.2, 0);
    policeSt.add(polBody, polRoof, polSign, polBlueLight);
    this.group.add(policeSt);

    const fireSt = new THREE.Group();
    fireSt.position.set(54, this.getTerrainHeightAt(54, 14), 14);
    const fireBody = new THREE.Mesh(new THREE.BoxGeometry(18, 9.2, 14), new THREE.MeshStandardMaterial({ color: '#fee2e2', roughness: 0.55 }));
    fireBody.position.y = 4.6;
    const fireRoof = new THREE.Mesh(new THREE.BoxGeometry(19, 1.2, 15), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 }));
    fireRoof.position.y = 9.6;
    const fireSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 2.4, 13.5),
      new THREE.MeshBasicMaterial({ map: createSignTex('🚒 119 FIRE STATION · 소방서', '#991b1b', '#fef08a') })
    );
    fireSign.position.set(-9.2, 8.2, 0);
    // Parked Bright Red 3D Fire Truck with Ladder right outside the Fire Station!
    const ft = new THREE.Group();
    ft.position.set(-12.5, 0, 0);
    const ftHull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 8.5), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35 }));
    ftHull.position.y = 1.65;
    const ftLadder = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 7.6), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85 }));
    ftLadder.position.set(0, 3.05, -0.4);
    ft.add(ftHull, ftLadder);
    fireSt.add(fireBody, fireRoof, fireSign, ft);
    this.group.add(fireSt);

    // ==================== 6. 🆘🥾 3 DYNAMIC INJURED MOUNTAIN HIKERS SPAWNING ALL OVER THE ENDLESS SNOWY PEAKS! ====================
    const hikerSosMat = new THREE.MeshBasicMaterial({ map: createSignTex('🆘 HIKER HELP! · 등산객 구조!', '#0369a1', '#fef08a') });
    const hikerColors = ['#06b6d4', '#eab308', '#22c55e'];
    const initialWildSpots = [
      [-118, -126],
      [148, -94],
      [-92, 132],
    ];
    initialWildSpots.forEach(([hx, hz], idx) => {
      const hg = new THREE.Group();
      const hp = new THREE.Group();
      hp.scale.setScalar(1.85);
      const coatMat = new THREE.MeshStandardMaterial({ color: hikerColors[idx % hikerColors.length], roughness: 0.6 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.34), coatMat);
      body.position.set(0, 0.52, 0);
      body.rotation.x = -0.45;
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
      pack.position.set(0, 0.55, -0.26);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), skinMat);
      head.position.set(0, 0.98, -0.16);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.68, 0.17), coatMat);
      arm.position.set(0.4, 1.2, -0.06);
      hp.add(body, pack, head, arm);

      const sign = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.45, 0.22), hikerSosMat);
      sign.position.set(0, 4.6, 0);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.8, 3.8, 22),
        new THREE.MeshBasicMaterial({ color: '#06b6d4', side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.22;
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 2.0, 120, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: '#06b6d4', transparent: true, opacity: 0.34, side: THREE.DoubleSide })
      );
      beacon.position.y = 60;
      hg.add(hp, sign, ring, beacon);
      const hy = this.getTerrainHeightAt(hx, hz);
      hg.position.set(hx, hy, hz);
      this.group.add(hg);
      this.wildHikers.push({
        group: hg,
        arm,
        beacon,
        pos: new THREE.Vector3(hx, hy, hz),
        phase: idx * 2.1,
      });
    });
  }

  _respawnWildHikerNear(hiker, refPos) {
    const baseX = refPos ? refPos.x : 0;
    const baseZ = refPos ? refPos.z : 0;
    const ang = Math.random() * Math.PI * 2;
    const dist = 105 + Math.random() * 145;
    let nx = baseX + Math.cos(ang) * dist;
    let nz = baseZ + Math.sin(ang) * dist;
    // Keep away from Basecamp center so wild hikers always spawn out in the rugged mountains!
    if (Math.hypot(nx, nz) < 75) {
      nx += Math.cos(ang) * 90;
      nz += Math.sin(ang) * 90;
    }
    const ny = this.getTerrainHeightAt(nx, nz);
    hiker.pos.set(nx, ny, nz);
    hiker.group.position.set(nx, ny, nz);
    hiker.group.visible = true;
  }

  _placeInjuredSkier(idx) {
    const [ix, iz] = this._rescueSpots[idx % this._rescueSpots.length];
    const iy = this.getTerrainHeightAt(ix, iz);
    this.injuredPos.set(ix, iy, iz);
    if (this.injuredSkierGroup) {
      this.injuredSkierGroup.position.set(ix, iy, iz);
      this.injuredSkierGroup.visible = true;
    }
    if (this.hospitalBeacon) this.hospitalBeacon.visible = false;
  }

  /**
   * 🚑 Check Ski Patrol & Ice Rink Rescue Pickup (load injured skier OR injured skater into Rail Cube) & Mountain Hospital Drop-Off!
   */
  checkSkiRescue(pos) {
    if (!pos) return null;
    if (!this.carryingPatient) {
      if (this.injuredSkierGroup && this.injuredSkierGroup.visible && Math.hypot(pos.x - this.injuredPos.x, pos.z - this.injuredPos.z) < 7.5) {
        this.carryingPatient = true;
        this.carryingSource = 'skier';
        this.injuredSkierGroup.visible = false;
        if (this.hospitalBeacon) this.hospitalBeacon.visible = true;
        return {
          type: 'pickup',
          msg: '🚑🎿 부상당한 스키어를 레일 큐브카에 태웠습니다!! [6] 사이렌을 켜고 초록색 [산악 병원]으로 이송하세요!',
        };
      }
      if (this.injuredSkaterGroup && this.injuredSkaterGroup.visible && Math.hypot(pos.x - this.injuredSkaterPos.x, pos.z - this.injuredSkaterPos.z) < 7.0) {
        this.carryingPatient = true;
        this.carryingSource = 'skater';
        this.injuredSkaterGroup.visible = false;
        if (this.hospitalBeacon) this.hospitalBeacon.visible = true;
        return {
          type: 'pickup',
          msg: '🚑⛸️ 스케이트장에서 다친 사람을 레일 큐브카에 태웠습니다!! [6] 사이렌을 켜고 초록색 [산악 병원]으로 이송하세요!',
        };
      }
      if (this.injuredBoarderGroup && this.injuredBoarderGroup.visible && Math.hypot(pos.x - this.injuredBoarderPos.x, pos.z - this.injuredBoarderPos.z) < 7.0) {
        this.carryingPatient = true;
        this.carryingSource = 'boarder';
        this.injuredBoarderGroup.visible = false;
        if (this.hospitalBeacon) this.hospitalBeacon.visible = true;
        return {
          type: 'pickup',
          msg: '🚑🛹 스케이트보드장에서 다친 보더를 레일 큐브카에 태웠습니다!! [6] 사이렌을 켜고 초록색 [산악 병원]으로 이송하세요!',
        };
      }
      // Check Dynamic Injured Mountain Hikers anywhere across the endless snowy peaks!
      for (let hi = 0; hi < this.wildHikers.length; hi++) {
        const hk = this.wildHikers[hi];
        if (hk.group.visible && Math.hypot(pos.x - hk.pos.x, pos.z - hk.pos.z) < 8.0) {
          this.carryingPatient = true;
          this.carryingSource = 'hiker';
          this._carryingHikerIdx = hi;
          hk.group.visible = false;
          if (this.hospitalBeacon) this.hospitalBeacon.visible = true;
          return {
            type: 'pickup',
            msg: `🚑🥾 설산 등산 중 다친 조난자(해발 ${Math.round(hk.pos.y)}m)를 태웠습니다!! 초록색 [산악 병원]으로 이송하세요!`,
          };
        }
      }
    } else {
      if (Math.hypot(pos.x - this.hospitalPos.x, pos.z - this.hospitalPos.z) < 9.5) {
        const wasWildHiker = this.carryingSource === 'hiker';
        this.carryingPatient = false;
        this.rescuedCount += 1;
        if (this.carryingSource === 'skier') {
          this._rescueIdx = (this._rescueIdx + 1) % this._rescueSpots.length;
          this._placeInjuredSkier(this._rescueIdx);
        } else if (this.carryingSource === 'skater' && this.injuredSkaterGroup) {
          this.injuredSkaterGroup.visible = true;
          if (this.hospitalBeacon) this.hospitalBeacon.visible = false;
        } else if (this.carryingSource === 'boarder' && this.injuredBoarderGroup) {
          this.injuredBoarderGroup.visible = true;
          if (this.hospitalBeacon) this.hospitalBeacon.visible = false;
        } else if (wasWildHiker && this._carryingHikerIdx >= 0 && this.wildHikers[this._carryingHikerIdx]) {
          this._respawnWildHikerNear(this.wildHikers[this._carryingHikerIdx], pos);
          if (this.hospitalBeacon) this.hospitalBeacon.visible = false;
        }
        this.carryingSource = null;
        this._carryingHikerIdx = -1;
        const reward = wasWildHiker ? 300 : 250;
        return {
          type: 'dropoff',
          reward,
          msg: `🏥🎉 산악 병원에 환자 무사 이송 완료!! +${reward} 🪙 (총 ${this.rescuedCount}명 구조!)`,
        };
      }
    }
    return null;
  }

  _buildFallingSnow() {
    // 450 Live Drifting 3D Snowflakes surrounding the player!
    const count = 450;
    const posArr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      posArr[i * 3] = (Math.random() - 0.5) * 120;
      posArr[i * 3 + 1] = Math.random() * 55;
      posArr[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const mat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.55, transparent: true, opacity: 0.88 });
    this.snowParticles = new THREE.Points(geo, mat);
    this.snowPositions = posArr;
    this.group.add(this.snowParticles);
  }

  _buildSnowChunk(cx, cz) {
    const cg = new THREE.Group();
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    const a = this._assets;

    // 1. High-resolution vertex-colored Snow / Glacier Ice / Alpine Rock Terrain Chunk!
    const geo = new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE, CHUNK_SEGS, CHUNK_SEGS);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cSnow = new THREE.Color('#f8fafc');
    const cIce = new THREE.Color('#bae6fd');
    const cRock = new THREE.Color('#334155');
    const cYellowBand = new THREE.Color('#b59461');
    const cTrail = new THREE.Color('#cbd5e1');
    const tmpCol = new THREE.Color();

    let peakX = ox;
    let peakZ = oz;
    let peakY = -999;

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = ox + lx;
      const wz = oz + lz;
      const wy = this.getTerrainHeightAt(wx, wz);
      pos.setY(i, wy);
      if (wy > peakY) {
        peakY = wy;
        peakX = wx;
        peakZ = wz;
      }

      // Compute local slope for dramatic exposed dark Himalayan granite cliffs & Everest Yellow Band vs bright alpine snow!
      const hx = this.getTerrainHeightAt(wx + 2.5, wz);
      const hz = this.getTerrainHeightAt(wx, wz + 2.5);
      const slope = Math.hypot(hx - wy, hz - wy) / 2.5;
      if (wy >= 135 && wy <= 175 && slope > 0.52) {
        tmpCol.copy(cYellowBand).lerp(cSnow, Math.max(0.1, 0.45 - slope * 0.25));
      } else if (slope > 0.56) {
        tmpCol.copy(cRock).lerp(cSnow, Math.max(0.08, 0.42 - slope * 0.24));
      } else if (wy > 140) {
        tmpCol.copy(cSnow).lerp(cIce, 0.3);
      } else if (Math.abs(Math.sin(wx * 0.025 + wz * 0.018)) < 0.09) {
        tmpCol.copy(cTrail);
      } else {
        tmpCol.copy(cSnow);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrainMesh = new THREE.Mesh(geo, a.terrainMat);
    terrainMesh.position.set(ox, 0, oz);
    terrainMesh.receiveShadow = true;
    cg.add(terrainMesh);

    // 🚩💨 Everest Jet-Stream Summit Snow Plumes & Tibetan Prayer Flags on Soaring Snowy Peaks!
    if (peakY > 175) {
      const summitG = new THREE.Group();
      summitG.position.set(peakX, peakY, peakZ);
      for (let p = 0; p < 3; p++) {
        const plume = new THREE.Mesh(new THREE.ConeGeometry(8.5 + p * 4.0, 42 + p * 14, 7), a.plumeMat);
        plume.rotation.z = -Math.PI / 2.15;
        plume.position.set(18 + p * 16, 3.5 + p * 2.5, (p - 1) * 4.0);
        summitG.add(plume);
      }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.8, 6), a.trailWhiteMat);
      pole.position.y = 2.8;
      summitG.add(pole);
      for (let f = 0; f < 5; f++) {
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.75), a.prayerFlagMats[f]);
        flag.position.set(0.85 + f * 1.18, 5.1 - f * 0.22, 0);
        flag.rotation.z = -0.18;
        summitG.add(flag);
      }
      cg.add(summitG);
    }

    const hVal = hash2D(cx, cz);
    const isBasecampChunk = cx === 0 && cz === 0;
    const lake = this._getLakeForChunk(cx, cz);
    if (lake) {
      const lakeGeo = new THREE.CircleGeometry(lake.r, 30);
      lakeGeo.rotateX(-Math.PI / 2);
      const lakeMesh = new THREE.Mesh(lakeGeo, a.lakeMat);
      lakeMesh.position.set(lake.x, lake.y, lake.z);
      cg.add(lakeMesh);
    }

    if (!isBasecampChunk) {
      // 2. 🏁 DOUBLE OFF-ROAD COURSE CHECKPOINT GATES per chunk (packed steep mountain off-road courses!)
      const gatePositions = [];
      for (let gIdx = 0; gIdx < 2; gIdx++) {
        const gh = hash2D(cx * 13 + gIdx * 29, cz * 19 + gIdx * 37);
        const gx = ox + ((gh % 76) - 38);
        const gz = oz + (((gh >>> 7) % 76) - 38);
        const gy = this.getTerrainHeightAt(gx, gz);
        const gateG = new THREE.Group();
        gateG.position.set(gx, gy, gz);
        gateG.rotation.y = ((gh >>> 12) % 8) * (Math.PI / 4);
        [-5.6, 5.6].forEach((px) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.2, 8), a.gatePostMat);
          post.position.set(px, 3.1, 0);
          gateG.add(post);
        });
        const banner = new THREE.Mesh(new THREE.BoxGeometry(11.8, 1.85, 0.3), a.gateBannerMat);
        banner.position.set(0, 5.8, 0);
        gateG.add(banner);
        cg.add(gateG);
        this.courseGates.set(`${cx},${cz}_${gIdx}`, { pos: new THREE.Vector3(gx, gy, gz), cleared: false });
        gatePositions.push([gx, gz]);
      }

      // 3. 🥾 HIKING TRAIL MARKER POSTS & SUMMIT FLAG on the highest snowy peak of this chunk!
      if (peakY > 22) {
        const fPole = new THREE.Mesh(a.trailPostGeo, a.trailWhiteMat);
        fPole.position.set(peakX, peakY + 1.5, peakZ);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 0.12), a.flagGoldMat);
        flag.position.set(peakX + 1.2, peakY + 2.5, peakZ);
        cg.add(fPole, flag);
      }
      for (let m = 0; m < 4; m++) {
        const mh = hash2D(cx * 17 + m, cz * 23 + m);
        const mx = ox + ((mh % 96) - 48);
        const mz = oz + (((mh >>> 8) % 96) - 48);
        const my = this.getTerrainHeightAt(mx, mz);
        const post = new THREE.Mesh(a.trailPostGeo, m % 2 === 0 ? a.trailRedMat : a.trailWhiteMat);
        post.position.set(mx, my + 1.4, mz);
        cg.add(post);
      }

      // 4. 🌲 DENSE SNOW-DUSTED ALPINE PINE FOREST (15 trees per chunk -> 375 lush mountain pines!)
      for (let t = 0; t < 15; t++) {
        const th = hash2D(cx * 31 + t * 7, cz * 47 + t * 11);
        const tx = ox + ((th % 110) - 55);
        const tz = oz + (((th >>> 8) % 110) - 55);
        if (lake && Math.hypot(tx - lake.x, tz - lake.z) < lake.r + 5) continue;
        if (gatePositions.some(([gx, gz]) => Math.hypot(tx - gx, tz - gz) < 11)) continue;
        const ty = this.getTerrainHeightAt(tx, tz);
        const treeScale = 0.85 + ((th >>> 16) % 7) * 0.1;
        const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
        trunk.position.set(tx, ty + 1.5 * treeScale, tz);
        trunk.scale.setScalar(treeScale);
        const c1 = new THREE.Mesh(a.pineCone1Geo, a.pineDarkMat);
        c1.position.set(tx, ty + 4.4 * treeScale, tz);
        c1.scale.setScalar(treeScale);
        const c2 = new THREE.Mesh(a.pineCone2Geo, a.pineDarkMat);
        c2.position.set(tx, ty + 6.9 * treeScale, tz);
        c2.scale.setScalar(treeScale);
        const cap = new THREE.Mesh(a.snowTopGeo, a.snowCapMat);
        cap.position.set(tx, ty + 8.5 * treeScale, tz);
        cap.scale.setScalar(treeScale);
        cg.add(trunk, c1, c2, cap);
      }

      // 5. 🪨 RUGGED ALPINE BOULDERS & JAGGED ROCK-CRAWLING CRAGS (10 rocky outcrops per chunk!)
      for (let r = 0; r < 10; r++) {
        const rh = hash2D(cx * 53 + r * 13, cz * 67 + r * 17);
        const rx = ox + ((rh % 108) - 54);
        const rz = oz + (((rh >>> 8) % 108) - 54);
        if (gatePositions.some(([gx, gz]) => Math.hypot(rx - gx, rz - gz) < 10)) continue;
        const ry = this.getTerrainHeightAt(rx, rz);
        const rs = 0.9 + ((rh >>> 14) % 10) * 0.22;
        const rock = new THREE.Mesh(a.rockGeo, a.rockMat);
        rock.scale.set(rs * 1.35, rs * 0.88, rs * 1.15);
        rock.position.set(rx, ry + rs * 0.55, rz);
        rock.rotation.set(r * 0.7, r * 1.3, 0.4);
        cg.add(rock);
      }

      // 6. 🪵 STEEP OFF-ROAD WOODEN SNOW BRIDGES & JUMP RAMPS on EVERY chunk!
      const ramp1X = ox + 26;
      const ramp1Z = oz - 22;
      const ramp1 = new THREE.Mesh(a.rampGeo, a.woodRampMat);
      ramp1.position.set(ramp1X, this.getTerrainHeightAt(ramp1X, ramp1Z) + 1.3, ramp1Z);
      ramp1.rotation.x = 0.34;
      const ramp2X = ox - 28;
      const ramp2Z = oz + 24;
      const ramp2 = new THREE.Mesh(a.rampGeo, a.woodRampMat);
      ramp2.position.set(ramp2X, this.getTerrainHeightAt(ramp2X, ramp2Z) + 1.3, ramp2Z);
      ramp2.rotation.y = Math.PI / 2;
      ramp2.rotation.z = -0.32;
      cg.add(ramp1, ramp2);
    }

    return cg;
  }

  _updateSnowChunksAround(px, pz) {
    const pcx = Math.round(px / CHUNK_SIZE);
    const pcz = Math.round(pz / CHUNK_SIZE);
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
          const chunk = this._buildSnowChunk(cx, cz);
          this.group.add(chunk);
          this.chunkMap.set(key, chunk);
        }
      }
    }
    for (const [key, chunk] of this.chunkMap.entries()) {
      if (!needed.has(key)) {
        this.group.remove(chunk);
        this.chunkMap.delete(key);
        this.courseGates.delete(`${key}_0`);
        this.courseGates.delete(`${key}_1`);
      }
    }
  }

  checkOffroadGates(pos) {
    if (!pos || this._gateCooldown > 0) return null;
    for (const g of this.courseGates.values()) {
      if (!g.cleared && Math.hypot(pos.x - g.pos.x, pos.z - g.pos.z) < 7.5) {
        g.cleared = true;
        this._gateCooldown = 1.2;
        return {
          reward: 60,
          msg: `🏁❄️ 눈산 오프로드 게이트 통과!! (해발 ${Math.round(pos.y)}m · +60 🪙)`,
        };
      }
    }
    return null;
  }

  update(dt, elapsed, playerPos) {
    if (this._gateCooldown > 0) this._gateCooldown = Math.max(0, this._gateCooldown - dt);

    const px = playerPos ? playerPos.x : 0;
    const py = playerPos ? playerPos.y : 0;
    const pz = playerPos ? playerPos.z : 0;

    if (playerPos) {
      this._updateSnowChunksAround(px, pz);
      if (this.skyDome) this.skyDome.position.set(px, 0, pz);
      if (this.sunLight) {
        this.sunLight.position.set(px + 140, py + 220, pz + 110);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    // Animate live gently falling 3D snowflakes around the player!
    if (this.snowParticles && this.snowPositions) {
      const arr = this.snowPositions;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += Math.sin(elapsed + i) * 1.4 * dt;
        arr[i + 1] -= 7.2 * dt;
        arr[i + 2] += Math.cos(elapsed * 0.8 + i) * 1.2 * dt;
        if (arr[i + 1] < py - 10) {
          arr[i] = px + (Math.random() - 0.5) * 110;
          arr[i + 1] = py + 28 + Math.random() * 24;
          arr[i + 2] = pz + (Math.random() - 0.5) * 110;
        }
      }
      this.snowParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Animate & dynamically relocate Wild Injured Mountain Hikers across the endless snowy peaks as you explore!
    for (const hk of this.wildHikers) {
      if (!hk.group.visible) continue;
      hk.arm.rotation.z = Math.sin(elapsed * 8.0 + hk.phase) * 0.68;
      hk.beacon.material.opacity = 0.22 + 0.16 * Math.abs(Math.sin(elapsed * 4.2 + hk.phase));
      if (playerPos && Math.hypot(playerPos.x - hk.pos.x, playerPos.z - hk.pos.z) > 360) {
        this._respawnWildHikerNear(hk, playerPos);
      }
    }

    // Animate 4 Active Skateboarders cruising & popping ollie jumps across the Skateboarding Park + waving Injured Skateboarder!
    for (const sb of this.skateboarders) {
      const t = elapsed * sb.speed + sb.phase;
      const sx = Math.sin(t) * sb.spanX;
      const dir = Math.cos(t) >= 0 ? 1 : -1;
      const ollie = Math.pow(Math.max(0, Math.sin(t * 2.2)), 4) * 1.15;
      sb.group.position.set(sx, 0.2 + ollie, sb.laneZ);
      sb.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      sb.group.rotation.x = ollie > 0.15 ? -0.22 : 0;
    }
    if (this.injuredBoarderArm && this.injuredBoarderGroup && this.injuredBoarderGroup.visible) {
      this.injuredBoarderArm.rotation.z = Math.sin(elapsed * 8.2) * 0.65;
    }

    // Animate 6 Normal Ice Skaters gliding gracefully across the Ice Skating Rink + waving Injured Skater!
    for (const st of this.skaters) {
      const ang = elapsed * st.speed + st.phase;
      const sx = Math.cos(ang) * st.rx;
      const sz = Math.sin(ang) * st.rz;
      const vx = -Math.sin(ang) * st.rx * st.speed;
      const vz = Math.cos(ang) * st.rz * st.speed;
      st.group.position.set(sx, 0.16, sz);
      st.group.rotation.y = Math.atan2(vx, vz);
      const stride = Math.sin(elapsed * 5.2 + st.phase) * 0.45;
      st.legL.rotation.x = stride;
      st.legR.rotation.x = -stride;
      st.armL.rotation.x = -stride * 0.7;
      st.armR.rotation.x = stride * 0.7;
    }
    if (this.injuredSkaterArm && this.injuredSkaterGroup && this.injuredSkaterGroup.visible) {
      this.injuredSkaterArm.rotation.z = Math.sin(elapsed * 8.5) * 0.65;
    }

    // Animate 8 3D Skiers carving down the Alpine Ski Course & waving Injured Skier!
    for (const sk of this.skiers) {
      sk.z += sk.speed * dt;
      if (sk.z > -28) sk.z = -195;
      const sx = sk.baseX + Math.sin(elapsed * 2.2 + sk.phase) * 7.5;
      const sy = this.getTerrainHeightAt(sx, sk.z);
      sk.group.position.set(sx, sy, sk.z);
      sk.group.rotation.y = Math.cos(elapsed * 2.2 + sk.phase) * 0.45;
    }
    if (this.injuredArm && this.injuredSkierGroup && this.injuredSkierGroup.visible) {
      this.injuredArm.rotation.z = Math.sin(elapsed * 8.0) * 0.65;
    }
    if (this.injuredBeacon && this.injuredSkierGroup && this.injuredSkierGroup.visible) {
      this.injuredBeacon.material.opacity = 0.22 + 0.16 * Math.abs(Math.sin(elapsed * 4.5));
    }
    if (this.hospitalBeacon && this.hospitalBeacon.visible) {
      this.hospitalBeacon.material.opacity = 0.22 + 0.16 * Math.abs(Math.sin(elapsed * 4.5));
    }

    for (const c of this.storeCoins) {
      c.rotation.y = elapsed * 2.6;
      c.position.y = 3.2 + Math.sin(elapsed * 3.4) * 0.35;
    }
    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

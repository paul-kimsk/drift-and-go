import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const MOUNTAIN_HALF_SIZE = 380; // Minimap radar window; actual off-road mountains & lakes stream INFINITELY!
const CHUNK_SIZE = 120;
const CHUNK_SEGS = 28;
const CHUNK_RADIUS = 2; // 5x5 = 25 active chunks (600m x 600m streamed seamlessly around the player forever!)

function hash2D(ix, iz) {
  let h = (ix * 374761393 + iz * 668265263) ^ 0x5bf03635;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function createMountainDirtTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c4b37';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const pick = Math.random();
    ctx.fillStyle = pick < 0.35 ? '#4a3c2c' : pick < 0.7 ? '#6f5c44' : '#3f6212';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 3, 3 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * ⛰️🏞️ INFINITE OPEN-WORLD MOUNTAIN & LAKES OFF-ROAD COURSE (무한 산악 & 호수 오프로드)
 * - Repeats INFINITELY in ALL 4 directions (ZERO boundary walls!)
 * - Scenic turquoise alpine lakes appear in select valleys and repeat infinitely forever so you can splash & off-road endlessly!
 * - Towering climbable snow-capped peaks, dirt ridges, rock crawls, pine forests & wooden jump ramps!
 */
export class MountainMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMountain = true;
    this.isInfiniteOffroad = true;
    this.arenaHalfSize = MOUNTAIN_HALF_SIZE;
    this.halfRoad = MOUNTAIN_HALF_SIZE;
    this.totalLength = 2400;

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.mountainPeaks = [
      { name: '🏔️ 중앙 대설산 정상', x: 0, z: -155, r: 120, h: 78, conquered: false },
      { name: '⛰️ 서쪽 알프스 봉우리', x: -165, z: -95, r: 115, h: 68, conquered: false },
      { name: '⛰️ 동쪽 암벽 정상', x: 185, z: -40, r: 115, h: 72, conquered: false },
    ];

    this.chunkMap = new Map();
    this._lastChunkX = null;
    this._lastChunkZ = null;
    this._lakeCache = new Map();

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._initSharedAssets();
    this._setupLightingAndSky();

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, this.getTerrainHeightAt(0, 20), 20),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '⛰️🏞️ 무한 산악 & 호수 오프로드 · 베이스캠프',
        zoneSub: 'INFINITE OFF-ROAD MOUNTAINS & SCENIC LAKES • DRIVE FOREVER!',
        routeNo: 'MTN',
      },
    ];

    this._buildCampStoreAndPortals();
    this._updateChunksAround(0, 0);
    this.setTimeOfDay('sunset');
  }

  _initSharedAssets() {
    this._assets = {
      terrainMat: new THREE.MeshStandardMaterial({
        map: createMountainDirtTexture(),
        vertexColors: true,
        roughness: 0.9,
        metalness: 0.04,
      }),
      lakeMat: new THREE.MeshPhysicalMaterial({
        color: '#0284c7',
        emissive: '#0369a1',
        emissiveIntensity: 0.25,
        roughness: 0.12,
        metalness: 0.25,
        transmission: 0.2,
        transparent: true,
        opacity: 0.84,
      }),
      trunkMat: new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 }),
      pineMat1: new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 }),
      pineMat2: new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.85 }),
      boulderMat: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 }),
      woodRampMat: new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 }),
      trunkGeo: new THREE.CylinderGeometry(0.34, 0.5, 3.2, 6),
      cone1Geo: new THREE.ConeGeometry(2.6, 5.2, 7),
      cone2Geo: new THREE.ConeGeometry(1.9, 4.4, 7),
      rockGeo: new THREE.DodecahedronGeometry(1.6, 0),
      rampGeo: new THREE.BoxGeometry(9.6, 0.52, 15.0),
      plumeMat: new THREE.MeshBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0.42, depthWrite: false }),
      flagPoleMat: new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7, roughness: 0.3 }),
      prayerFlagMats: ['#2563eb', '#f8fafc', '#dc2626', '#16a34a', '#facc15'].map(
        (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
      ),
    };
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  /**
   * 🏞️ Deterministic infinite lake placement — select scenic valleys (~38% of chunks, plus a close starter lake) repeat infinitely!
   */
  _getLakeForChunk(cx, cz) {
    const key = `${cx},${cz}`;
    if (this._lakeCache.has(key)) return this._lakeCache.get(key);
    if (cx === 0 && cz === 0) {
      this._lakeCache.set(key, null);
      return null;
    }
    const h = hash2D(cx * 41 + 7, cz * 53 + 13);
    // Guaranteed scenic lake right near Basecamp at (1, -1) + ~38% of infinite chunks everywhere!
    const hasLake = (cx === 1 && cz === -1) || (cx === -1 && cz === 1) || (h % 100) < 38;
    if (!hasLake) {
      this._lakeCache.set(key, null);
      return null;
    }
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    const lx = cx === 1 && cz === -1 ? 96 : ox + (((h >>> 4) % 44) - 22);
    const lz = cx === 1 && cz === -1 ? -86 : oz + (((h >>> 10) % 44) - 22);
    const radius = 26 + ((h >>> 16) % 16); // 26m .. 41m wide sparkling mountain lake!
    // Base water surface sits naturally in the valley floor
    const baseH = this._getBaseTerrainHeightAt(lx, lz);
    const waterY = Math.max(2.2, Math.min(18.0, baseH * 0.55 + 1.8));
    const lake = { x: lx, z: lz, r: radius, y: waterY };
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
        if (lk && Math.hypot(x - lk.x, z - lk.z) < lk.r * 0.96) {
          return true;
        }
      }
    }
    return false;
  }

  _getBaseTerrainHeightAt(x, z) {
    // Keep Basecamp meadow gently flat around (0, 24)
    const distFromCenter = Math.hypot(x, z - 24);
    const centerFlat = THREE.MathUtils.smoothstep(distFromCenter, 26, 68);
    if (centerFlat <= 0.0001) return 0.25;

    // 🏔️ MOUNT EVEREST STEEP & TOWERING PYRAMIDAL PEAKS (Sheer knife-edge arêtes soaring up to ~350m high!)
    const ridgeA = 1.0 - Math.abs(Math.sin(x * 0.0112 + Math.cos(z * 0.0082) * 0.65));
    const ridgeB = 1.0 - Math.abs(Math.sin(z * 0.0118 - Math.sin(x * 0.0085) * 0.65));
    const everestSpire = Math.pow(Math.max(0, ridgeA * ridgeB), 1.35) * 265.0;
    const knifeArete = Math.pow(1.0 - Math.abs(Math.sin(x * 0.0175 - z * 0.0155 + 0.85)), 1.9) * 86.0;
    const steepCrags =
      Math.pow(1.0 - Math.abs(Math.cos(x * 0.032 + z * 0.028)), 1.6) * 22.0 +
      Math.sin(x * 0.068) * Math.cos(z * 0.064) * 2.1;

    const raw = (everestSpire + knifeArete + steepCrags) * centerFlat;
    return Math.max(0.25, raw + 2.8 * centerFlat + 0.25);
  }

  /**
   * ⛰️🏞️ Continuous INFINITE alpine heightmap with carved natural lake basins in select repeating valleys!
   */
  getTerrainHeightAt(x, z) {
    let h = this._getBaseTerrainHeightAt(x, z);
    const cx0 = Math.round(x / CHUNK_SIZE);
    const cz0 = Math.round(z / CHUNK_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const lk = this._getLakeForChunk(cx0 + dx, cz0 + dz);
        if (!lk) continue;
        const d = Math.hypot(x - lk.x, z - lk.z);
        const outerR = lk.r * 1.55;
        if (d < outerR) {
          // Smooth natural bank sloping gently into a splashable shallow lake floor!
          const t = THREE.MathUtils.smoothstep(d, lk.r * 0.72, outerR);
          const lakeBedY = lk.y - 0.55;
          h = THREE.MathUtils.lerp(lakeBedY, h, t);
        }
      }
    }
    return Math.max(0.25, h);
  }

  getClosestRoadSample(worldPos) {
    const h = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    const inLake = this.isInWater(worldPos.x, worldPos.z);
    let zoneName = '⛰️🏞️ 무한 산악 & 호수 오프로드 (끝없이 질주!)';
    let zoneSub = 'INFINITE OFF-ROAD MOUNTAINS & LAKES • NO LIMITS!';
    let routeNo = 'MTN';

    if (inLake) {
      zoneName = '🏞️💦 에베레스트 빙하 호수!! (물보라 오프로드!)';
      zoneSub = 'HIMALAYAN GLACIAL LAKE • SPLASH & EXPLORE INFINITE VALLEYS!';
      routeNo = 'LAKE';
    } else if (h >= 150) {
      const everestM = Math.min(8848, Math.round(5300 + h * 11));
      zoneName = `🏔️🚩 에베레스트 초급경사 데스존 정상!! (해발 ${everestM}m)`;
      zoneSub = `MOUNT EVEREST SUMMIT PYRAMID • ${everestM}M ELEVATION!`;
      routeNo = '8848';
    } else if (h >= 55) {
      zoneName = `⛰️ 가파른 에베레스트 암벽 능선 (고도 ${Math.round(h)}m)`;
      zoneSub = `STEEP EVEREST RIDGE • ELEV ${Math.round(h)}M`;
      routeNo = '4X4';
    } else if (Math.hypot(worldPos.x, worldPos.z - 24) < 35) {
      zoneName = '⛺ 에베레스트 무한 오프로드 베이스캠프';
      zoneSub = 'MOUNT EVEREST OFF-ROAD BASECAMP • STEEP PEAKS & LAKES FOREVER!';
      routeNo = 'BASE';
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
      center: new THREE.Vector3(worldPos.x, h, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: h,
      lateral: 0,
      arenaHalf: null, // 100% INFINITE — ZERO boundary walls!
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2200, 32, 20);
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

    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#3f6212', 0.95);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#f8fafc', 0.42);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.45);
    this.sunLight.position.set(160, 210, 140);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.left = -220;
    this.sunLight.shadow.camera.right = 220;
    this.sunLight.shadow.camera.top = 220;
    this.sunLight.shadow.camera.bottom = -220;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 750;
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
      this.sunLight.intensity = 0.95;
      this.hemiLight.intensity = 0.65;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#60a5fa');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 2.6;
      this.hemiLight.intensity = 1.15;
    } else {
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fed7aa');
      this.sunLight.color.set('#fdba74');
      this.sunLight.intensity = 2.35;
      this.hemiLight.intensity = 0.92;
    }
  }

  _buildChunk(cx, cz) {
    const cg = new THREE.Group();
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    const a = this._assets;
    const lake = this._getLakeForChunk(cx, cz);

    // 1. Vertex-colored Mount Everest Terrain Chunk (glacial shore -> valley -> dark Himalayan granite -> Yellow Band -> glacier ice & snow!)
    const geo = new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE, CHUNK_SEGS, CHUNK_SEGS);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const cShore = new THREE.Color('#c2a679');
    const cMeadow = new THREE.Color('#4d7c0f');
    const cDirt = new THREE.Color('#6b563c');
    const cDarkGranite = new THREE.Color('#334155');
    const cYellowBand = new THREE.Color('#b59461');
    const cIce = new THREE.Color('#bae6fd');
    const cSnow = new THREE.Color('#f8fafc');
    const tmp = new THREE.Color();

    let peakX = ox;
    let peakZ = oz;
    let peakY = -999;

    for (let i = 0; i < posAttr.count; i++) {
      const wx = ox + posAttr.getX(i);
      const wz = oz + posAttr.getZ(i);
      const vy = this.getTerrainHeightAt(wx, wz);
      posAttr.setY(i, vy);
      if (vy > peakY) {
        peakY = vy;
        peakX = wx;
        peakZ = wz;
      }

      const hx = this.getTerrainHeightAt(wx + 2.5, wz);
      const hz = this.getTerrainHeightAt(wx, wz + 2.5);
      const slope = Math.hypot(hx - vy, hz - vy) / 2.5;

      let nearLakeShore = false;
      if (lake) {
        const dL = Math.hypot(wx - lake.x, wz - lake.z);
        if (dL < lake.r * 1.18) nearLakeShore = true;
      }

      if (nearLakeShore) {
        tmp.copy(cShore);
      } else if (vy < 18.0 && slope < 0.62) {
        tmp.copy(cMeadow).lerp(cDirt, THREE.MathUtils.clamp((vy - 2.0) / 16.0, 0, 1));
      } else if (vy >= 98.0 && vy <= 132.0 && slope > 0.45) {
        // Iconic Mount Everest Yellow Band limestone rock stratum!
        tmp.copy(cYellowBand).lerp(cSnow, Math.max(0.08, 0.55 - slope * 0.35));
      } else if (slope > 0.72) {
        // Sheer exposed Himalayan dark slate/granite cliff walls with wind-blown snow streaks!
        tmp.copy(cDarkGranite).lerp(cSnow, vy > 130 ? 0.32 : 0.12);
      } else if (vy < 68.0) {
        tmp.copy(cDirt).lerp(cDarkGranite, THREE.MathUtils.clamp((vy - 18.0) / 50.0, 0, 1));
      } else if (vy < 145.0) {
        tmp.copy(cDarkGranite).lerp(cSnow, THREE.MathUtils.clamp((vy - 68.0) / 65.0, 0, 1));
      } else {
        tmp.copy(cSnow).lerp(cIce, Math.min(0.32, slope * 0.3));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();

    const terrain = new THREE.Mesh(geo, a.terrainMat);
    terrain.position.set(ox, 0, oz);
    terrain.receiveShadow = true;
    cg.add(terrain);

    // 🚩💨 Iconic Mount Everest Summit Jet-Stream Snow Plumes & Himalayan Prayer Flags on Towering Peaks!
    if (peakY > 135) {
      const summitG = new THREE.Group();
      summitG.position.set(peakX, peakY, peakZ);
      for (let p = 0; p < 3; p++) {
        const plume = new THREE.Mesh(new THREE.ConeGeometry(7 + p * 3.5, 34 + p * 12, 7), a.plumeMat);
        plume.rotation.z = -Math.PI / 2.15;
        plume.position.set(16 + p * 14, 3 + p * 2.2, (p - 1) * 3.5);
        summitG.add(plume);
      }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.5, 6), a.flagPoleMat);
      pole.position.y = 2.6;
      summitG.add(pole);
      for (let f = 0; f < 5; f++) {
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.72), a.prayerFlagMats[f]);
        flag.position.set(0.8 + f * 1.15, 4.9 - f * 0.22, 0);
        flag.rotation.z = -0.18;
        summitG.add(flag);
      }
      cg.add(summitG);
    }

    // 2. 🏞️ Sparkling Turquoise Mountain Lake Surface (when this chunk has a scenic lake!)
    if (lake) {
      const lakeGeo = new THREE.CircleGeometry(lake.r, 32);
      lakeGeo.rotateX(-Math.PI / 2);
      const lakeMesh = new THREE.Mesh(lakeGeo, a.lakeMat);
      lakeMesh.position.set(lake.x, lake.y, lake.z);
      cg.add(lakeMesh);

      // Natural shoreline boulders ringing parts of the lake bank
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2 + (hash2D(cx + b, cz) % 10) * 0.1;
        const bx = lake.x + Math.cos(ang) * (lake.r * 1.06);
        const bz = lake.z + Math.sin(ang) * (lake.r * 1.06);
        const by = this.getTerrainHeightAt(bx, bz);
        const rock = new THREE.Mesh(a.rockGeo, a.boulderMat);
        const s = 0.7 + (b % 3) * 0.45;
        rock.scale.set(s * 1.25, s * 0.65, s);
        rock.position.set(bx, by + s * 0.3, bz);
        rock.rotation.set(b * 0.6, b * 1.1, 0);
        cg.add(rock);
      }
    }

    // 3. 🌲 Infinite Alpine Pine Trees scattered around slopes & lakeside banks!
    const isBase = cx === 0 && cz === 0;
    for (let t = 0; t < 10; t++) {
      const th = hash2D(cx * 29 + t * 7, cz * 37 + t * 11);
      const tx = ox + ((th % 108) - 54);
      const tz = oz + (((th >>> 8) % 108) - 54);
      if (isBase && Math.hypot(tx, tz - 24) < 38) continue;
      if (lake && Math.hypot(tx - lake.x, tz - lake.z) < lake.r + 5) continue;
      const ty = this.getTerrainHeightAt(tx, tz);
      if (ty > 32) continue;

      const tree = new THREE.Group();
      tree.position.set(tx, ty, tz);
      const sc = 0.85 + (t % 4) * 0.22;
      tree.scale.setScalar(sc);
      const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
      trunk.position.y = 1.6;
      const c1 = new THREE.Mesh(a.cone1Geo, t % 2 === 0 ? a.pineMat1 : a.pineMat2);
      c1.position.y = 4.6;
      const c2 = new THREE.Mesh(a.cone2Geo, a.pineMat1);
      c2.position.y = 7.4;
      tree.add(trunk, c1, c2);
      cg.add(tree);
    }

    // 4. 🪨 Off-Road Crawl Boulders & Periodic Wooden Jump Ramps!
    for (let r = 0; r < 4; r++) {
      const rh = hash2D(cx * 59 + r * 13, cz * 67 + r * 17);
      const bx = ox + ((rh % 100) - 50);
      const bz = oz + (((rh >>> 8) % 100) - 50);
      if (isBase && Math.hypot(bx, bz - 24) < 36) continue;
      if (lake && Math.hypot(bx - lake.x, bz - lake.z) < lake.r + 4) continue;
      const by = this.getTerrainHeightAt(bx, bz);
      if (by > 28) continue;
      const rock = new THREE.Mesh(a.rockGeo, a.boulderMat);
      const s = 0.85 + (r % 3) * 0.55;
      rock.scale.set(s * 1.2, s * 0.72, s);
      rock.position.set(bx, by + s * 0.35, bz);
      rock.rotation.set(r * 0.7, r * 1.3, 0.3);
      cg.add(rock);
    }

    const rampHash = hash2D(cx * 11, cz * 19);
    if (!isBase && (rampHash % 3) === 0) {
      const rx = ox + ((rampHash % 48) - 24);
      const rz = oz + (((rampHash >>> 8) % 48) - 24);
      if (!lake || Math.hypot(rx - lake.x, rz - lake.z) > lake.r + 12) {
        const ry = this.getTerrainHeightAt(rx, rz);
        const ramp = new THREE.Mesh(a.rampGeo, a.woodRampMat);
        ramp.position.set(rx, ry + 1.85, rz);
        ramp.rotation.x = -Math.atan2(4.0, 15.0);
        cg.add(ramp);
      }
    }

    return cg;
  }

  _updateChunksAround(px, pz) {
    const cx = Math.round(px / CHUNK_SIZE);
    const cz = Math.round(pz / CHUNK_SIZE);
    if (cx === this._lastChunkX && cz === this._lastChunkZ) return;
    this._lastChunkX = cx;
    this._lastChunkZ = cz;

    const needed = new Set();
    for (let dx = -CHUNK_RADIUS; dx <= CHUNK_RADIUS; dx++) {
      for (let dz = -CHUNK_RADIUS; dz <= CHUNK_RADIUS; dz++) {
        const k = `${cx + dx},${cz + dz}`;
        needed.add(k);
        if (!this.chunkMap.has(k)) {
          const chunk = this._buildChunk(cx + dx, cz + dz);
          this.group.add(chunk);
          this.chunkMap.set(k, chunk);
        }
      }
    }
    for (const [k, chunk] of this.chunkMap.entries()) {
      if (!needed.has(k)) {
        this.group.remove(chunk);
        this.chunkMap.delete(k);
      }
    }
  }

  _buildCampStoreAndPortals() {
    // Alpine Basecamp Convenience Store + Off-Road Banner
    const store = createConvenienceStoreMesh('⛺ 무한 산악·호수 24시 휴게소');
    const sy = this.getTerrainHeightAt(-28, 30);
    store.group.position.set(-28, sy, 30);
    store.group.rotation.y = Math.PI * 0.35;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({ pos: new THREE.Vector3(-22, sy, 28), radius: 15, name: '⛺ 산악 휴게소 편의점' });

    const configs = [
      {
        x: -24,
        z: 56,
        rotY: 0.25,
        type: 'seoul',
        titleKr: '🌀 포털 → 🌉 서울 한강도로',
        subtitleEn: 'PORTAL TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 60,
        rotY: 0,
        type: 'widehighway',
        titleKr: '🌀 포털 → 🌌 초광폭 무인 고속도로',
        subtitleEn: 'PORTAL TO ULTRA-WIDE EMPTY HIGHWAY',
        primaryColor: '#06b6d4',
        secondaryColor: '#facc15',
      },
      {
        x: 24,
        z: 56,
        rotY: -0.25,
        type: 'house',
        titleKr: '🌀 포털 → 🏠 우리 집 3층 저택',
        subtitleEn: 'PORTAL TO MY LUXURY HOUSE',
        primaryColor: '#22c55e',
        secondaryColor: '#facc15',
      },
    ];
    configs.forEach((cfg) => {
      const py = this.getTerrainHeightAt(cfg.x, cfg.z);
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.0,
      });
      portal.group.position.set(cfg.x, py, cfg.z);
      portal.group.rotation.y = cfg.rotY;
      this.group.add(portal.group);
      this.portals.push({
        type: cfg.type,
        pos: new THREE.Vector3(cfg.x, py, cfg.z),
        portal,
        primaryColor: cfg.primaryColor,
        cooldown: 0,
      });
    });
  }

  update(dt, elapsed, playerPos) {
    if (playerPos) {
      this._updateChunksAround(playerPos.x, playerPos.z);
      if (this.skyDome) {
        this.skyDome.position.set(playerPos.x, 0, playerPos.z);
      }
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x + 180, Math.max(260, playerPos.y + 200), playerPos.z + 140);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }
    if (this._assets && this._assets.lakeMat) {
      this._assets.lakeMat.emissiveIntensity = 0.22 + Math.sin(elapsed * 2.2) * 0.08;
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

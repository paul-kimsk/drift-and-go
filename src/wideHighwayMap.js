import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const WIDE_HIGHWAY_WIDTH = 76; // 14-Lane Ultra-Wide Straight Empty Super-Highway!
export const HALF_WIDE_HIGHWAY = WIDE_HIGHWAY_WIDTH / 2;

const CHUNK_LEN = 160;
const NUM_CHUNKS = 10; // 1,600m seamless infinite straight speedway!

function createWideHighwayAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Deep smooth obsidian speedway asphalt
  ctx.fillStyle = '#1b1f28';
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const v = 24 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer red/white high-speed kerbs & solid neon-cyan edge lines
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? '#06b6d4' : '#f8fafc';
    ctx.fillRect(2, y, 10, 32);
    ctx.fillRect(1012, y, 10, 32);
  }
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(18, 0, 8, 512);
  ctx.fillRect(998, 0, 8, 512);

  // Double gold center stripe
  ctx.fillStyle = '#facc15';
  ctx.fillRect(504, 0, 6, 512);
  ctx.fillRect(514, 0, 6, 512);

  // 14 spacious lane dashed dividers (6 lanes left, 6 lanes right, plus extra-wide center lanes)
  const laneStep = 970 / 12;
  ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
  for (let lane = 1; lane < 12; lane++) {
    if (lane === 6) continue;
    const dx = Math.round(26 + lane * laneStep);
    for (let y = 16; y < 512; y += 84) {
      ctx.fillRect(dx, y, 6, 44);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function createWideSignTexture(badge, title, subtitle, bg = '#0c4a6e', accent = '#38bdf8') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(36, 46, 150, 164);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 46, 150, 164);

  ctx.fillStyle = accent;
  ctx.font = '900 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, 111, 128);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px sans-serif';
  ctx.fillText(title, 214, 100);

  ctx.fillStyle = accent;
  ctx.font = '700 32px sans-serif';
  ctx.fillText(subtitle, 214, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createBoostChevronTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 30; y < 500; y += 84) {
    ctx.strokeStyle = y % 168 === 30 ? '#38bdf8' : '#facc15';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(28, y + 48);
    ctx.lineTo(128, y);
    ctx.lineTo(228, y + 48);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * 🌌 ULTRA-WIDE EMPTY SUPER-HIGHWAY (초광폭 무인 고속도로 — 차 없는 무한 직선!)
 * - 76m wide 14-lane straight endless speedway
 * - ZERO AI traffic cars — pure unrestricted top-speed driving & wide drifting!
 * - Glowing overhead futuristic speed arches & right-hand portals to Normal Highway, Seoul, House & Drift Park
 */
export class WideHighwayMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isEndlessHighway = true;
    this.isWideEmptyHighway = true;
    this.halfRoad = HALF_WIDE_HIGHWAY;
    this.totalLength = CHUNK_LEN * NUM_CHUNKS;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.2, 0),
        tangent: new THREE.Vector3(0, 0, 1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🌌 초광폭 무인 고속도로 (14차선 · 차 없음!)',
        zoneSub: 'ULTRA-WIDE EMPTY SUPER-HIGHWAY • ZERO TRAFFIC • FULL SPEED!',
        routeNo: 'FREE',
      },
    ];

    this.chunks = [];
    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = []; // ALWAYS EMPTY — ZERO TRAFFIC CARS!
    this.jumpRamps = [];
    this.exitZones = [];
    this.portalGates = [];
    this.streetLightBulbs = [];

    this.skyDome = null;
    this.groundMesh = null;
    this.horizonGroup = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildEndlessSaltFlatsAndHorizon();
    this._buildWideHighwayChunks();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  getClosestRoadSample(worldPos) {
    const km = Math.max(0, worldPos.z / 1000);
    let zoneName = '🌌 초광폭 무인 고속도로 (차 없음 · 무한 직선!)';
    let zoneSub = `ULTRA-WIDE EMPTY HIGHWAY • ${km.toFixed(1)} KM • ZERO TRAFFIC`;
    let routeNo = 'FREE';

    let rightLimit = HALF_WIDE_HIGHWAY - 1.5;
    const leftLimit = -(HALF_WIDE_HIGHWAY - 1.5);
    let activeExit = null;

    for (const ez of this.exitZones) {
      if (worldPos.z >= ez.zStart && worldPos.z <= ez.zEnd) {
        rightLimit = ez.rightLimit;
        activeExit = ez;
        if (ez.type === 'highway') {
          zoneName = '🌀 포털 → 🛣️ 일반 고속도로 (차량 주행) ↗';
          zoneSub = 'EXIT PORTAL • NORMAL TRAFFIC HIGHWAY';
          routeNo = 'I-35';
        } else if (ez.type === 'seoul') {
          zoneName = '🌀 포털 → 🌉 서울 한강도로 서킷 ↗';
          zoneSub = 'EXIT PORTAL • SEOUL HAN RIVER';
          routeNo = 'SEOUL';
        } else if (ez.type === 'house') {
          zoneName = '🌀 포털 → 🏠 우리 집 3층 저택 ↗';
          zoneSub = 'EXIT PORTAL • MY LUXURY HOUSE';
          routeNo = 'HOME';
        } else if (ez.type === 'driftpark') {
          zoneName = '🌀 포털 → 🎡 드리프트 공원 & 주차장 ↗';
          zoneSub = 'EXIT PORTAL • DRIFT PARK';
          routeNo = 'PARK';
        }
        break;
      }
    }

    return {
      index: 0,
      t: (worldPos.z % 1000) / 1000,
      center: new THREE.Vector3(0, 0.2, worldPos.z),
      tangent: new THREE.Vector3(0, 0, 1),
      right: new THREE.Vector3(1, 0, 0),
      height: 0.2,
      lateral: worldPos.x,
      leftLimit,
      rightLimit,
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2000, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0f172a') },
        midColor: { value: new THREE.Color('#1d4ed8') },
        horizonColor: { value: new THREE.Color('#7dd3fc') },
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
          if (h < 0.22) {
            col = mix(horizonColor, midColor, clamp(h / 0.22, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.22) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#334155', 0.95);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#f0f9ff', 0.42);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.4);
    this.sunLight.position.set(-180, 160, 220);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -160;
    this.sunLight.shadow.camera.right = 160;
    this.sunLight.shadow.camera.top = 160;
    this.sunLight.shadow.camera.bottom = -160;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 700;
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
      this.sunLight.intensity = 1.1;
      this.hemiLight.intensity = 0.65;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 2.6;
      this.hemiLight.intensity = 1.15;
    } else {
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#4338ca');
      u.horizonColor.value.set('#fb923c');
      this.sunLight.color.set('#fed7aa');
      this.sunLight.intensity = 2.35;
      this.hemiLight.intensity = 0.92;
    }
  }

  _buildEndlessSaltFlatsAndHorizon() {
    // Wide scenic coastal / salt-flat speedway terrain stretching to the horizon
    const groundMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.92 });
    this.groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.y = -0.15;
    this.groundMesh.receiveShadow = true;
    this.group.add(this.groundMesh);

    this.horizonGroup = new THREE.Group();
    const peakMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.95 });
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 240 + (i % 4) * 90;
      const h = 55 + (i % 5) * 28;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(85 + (i % 3) * 35, h, 5), peakMat);
      cone.position.set(side * dist, h * 0.45, (i - 12) * 140);
      this.horizonGroup.add(cone);
    }
    this.group.add(this.horizonGroup);
  }

  _buildWideHighwayChunks() {
    const asphaltTex = createWideHighwayAsphaltTexture();
    asphaltTex.repeat.set(1, 5);
    const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.65, metalness: 0.1 });
    const roadGeo = new THREE.PlaneGeometry(WIDE_HIGHWAY_WIDTH, CHUNK_LEN);
    roadGeo.rotateX(-Math.PI / 2);

    const exitAsphaltMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.72 });
    const railMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.6, roughness: 0.3 });
    const neonRailMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const archMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.25 });
    const archGlowMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const archGoldMat = new THREE.MeshBasicMaterial({ color: '#facc15' });

    this.boostPadTexture = createBoostChevronTexture();
    const boostMat = new THREE.MeshBasicMaterial({ map: this.boostPadTexture, transparent: true, opacity: 0.9 });

    const signMats = {
      highway: new THREE.MeshBasicMaterial({
        map: createWideSignTexture('I-35', '일반 고속도로 (차량 주행) ↗', '우측 포털 — 차가 달리는 6차선 고속도로', '#065f46', '#fde047'),
      }),
      seoul: new THREE.MeshBasicMaterial({
        map: createWideSignTexture('SEOUL', '서울 한강도로 서킷 ↗', '우측 포털 — 서울 한강으로 이동', '#0c4a6e', '#38bdf8'),
      }),
      house: new THREE.MeshBasicMaterial({
        map: createWideSignTexture('HOME', '우리 집 3층 저택 ↗', '우측 포털 — 마이 하우스로 귀환', '#7c2d12', '#facc15'),
      }),
      driftpark: new THREE.MeshBasicMaterial({
        map: createWideSignTexture('PARK', '드리프트 공원 & 주차장 ↗', '우측 포털 — 드리프트 공원', '#581c87', '#f472b6'),
      }),
    };

    const getChunkExitType = (idx) => {
      if (idx === 1 || idx === 6) return 'highway';
      if (idx === 3) return 'house';
      if (idx === 5) return 'seoul';
      if (idx === 8) return 'driftpark';
      return null;
    };

    const railGeoFull = new THREE.BoxGeometry(0.6, 1.3, CHUNK_LEN);
    const neonGeoFull = new THREE.BoxGeometry(0.18, 0.22, CHUNK_LEN);

    for (let i = 0; i < NUM_CHUNKS; i++) {
      const chunk = new THREE.Group();
      const zCenter = (i - 1) * CHUNK_LEN;
      chunk.position.set(0, 0, zCenter);

      const exitType = getChunkExitType(i);

      // 76m Ultra-Wide 14-Lane Asphalt
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.position.y = 0.2;
      road.receiveShadow = true;
      chunk.add(road);

      // Left Glowing Guardrail
      const railL = new THREE.Mesh(railGeoFull, railMat);
      railL.position.set(-HALF_WIDE_HIGHWAY - 0.5, 0.75, 0);
      const neonL = new THREE.Mesh(neonGeoFull, neonRailMat);
      neonL.position.set(-HALF_WIDE_HIGHWAY - 0.1, 1.25, 0);
      chunk.add(railL, neonL);

      // Futuristic Giant Overhead Speed Arch spanning all 76m!
      const archPillarL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 15.5, 1.8), archMat);
      archPillarL.position.set(-HALF_WIDE_HIGHWAY - 1.4, 7.75, -55);
      const archPillarR = archPillarL.clone();
      archPillarR.position.x = HALF_WIDE_HIGHWAY + 1.4;
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(WIDE_HIGHWAY_WIDTH + 4.4, 1.4, 1.8), archMat);
      archTop.position.set(0, 15.2, -55);
      const archGlow = new THREE.Mesh(
        new THREE.BoxGeometry(WIDE_HIGHWAY_WIDTH + 2.0, 0.38, 2.0),
        i % 2 === 0 ? archGlowMat : archGoldMat
      );
      archGlow.position.set(0, 14.4, -55);
      chunk.add(archPillarL, archPillarR, archTop, archGlow);

      let exitZoneObj = null;
      if (!exitType) {
        const railR = new THREE.Mesh(railGeoFull, railMat);
        railR.position.set(HALF_WIDE_HIGHWAY + 0.5, 0.75, 0);
        const neonR = new THREE.Mesh(neonGeoFull, neonRailMat);
        neonR.position.set(HALF_WIDE_HIGHWAY + 0.1, 1.25, 0);
        chunk.add(railR, neonR);
      } else {
        const stubLen = 24;
        const stubGeo = new THREE.BoxGeometry(0.6, 1.3, stubLen);
        const rStart = new THREE.Mesh(stubGeo, railMat);
        rStart.position.set(HALF_WIDE_HIGHWAY + 0.5, 0.75, -CHUNK_LEN / 2 + stubLen / 2);
        const rEnd = new THREE.Mesh(stubGeo, railMat);
        rEnd.position.set(HALF_WIDE_HIGHWAY + 0.5, 0.75, CHUNK_LEN / 2 - stubLen / 2);
        chunk.add(rStart, rEnd);

        const apronW = 24;
        const apronLen = 112;
        const apron = new THREE.Mesh(new THREE.PlaneGeometry(apronW, apronLen), exitAsphaltMat);
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(HALF_WIDE_HIGHWAY + apronW / 2 - 0.4, 0.19, 0);
        chunk.add(apron);

        const outerRail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.25, apronLen), railMat);
        outerRail.position.set(HALF_WIDE_HIGHWAY + apronW - 0.5, 0.75, 0);
        chunk.add(outerRail);

        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(22, 4.6, 0.4), signMats[exitType]);
        signBoard.position.set(14, 12.2, -55.8);
        chunk.add(signBoard);

        const portalCfg = {
          highway: { kr: '🌀 포털 → 🛣️ 일반 고속도로 (차량 주행)', en: 'PORTAL TO TRAFFIC HIGHWAY ↗', c1: '#22c55e', c2: '#facc15' },
          seoul: { kr: '🌀 포털 → 🌉 서울 한강도로', en: 'PORTAL TO SEOUL HAN RIVER ↗', c1: '#38bdf8', c2: '#a855f7' },
          house: { kr: '🌀 포털 → 🏠 우리 집 3층 저택', en: 'PORTAL TO MY HOUSE ↗', c1: '#facc15', c2: '#f97316' },
          driftpark: { kr: '🌀 포털 → 🎡 드리프트 공원', en: 'PORTAL TO DRIFT PARK ↗', c1: '#ec4899', c2: '#38bdf8' },
        }[exitType];

        const portal = createPortalGate({
          titleKr: portalCfg.kr,
          subtitleEn: portalCfg.en,
          primaryColor: portalCfg.c1,
          secondaryColor: portalCfg.c2,
          radius: 5.2,
        });
        portal.group.position.set(HALF_WIDE_HIGHWAY + 11.5, 0.2, 14);
        chunk.add(portal.group);
        this.portalGates.push(portal);

        exitZoneObj = {
          type: exitType,
          localZStart: -54,
          localZEnd: 54,
          zStart: zCenter - 54,
          zEnd: zCenter + 54,
          rightLimit: HALF_WIDE_HIGHWAY + apronW - 2.2,
          triggerX: HALF_WIDE_HIGHWAY + 6.5,
          cooldown: 0,
        };
        this.exitZones.push(exitZoneObj);
      }

      // Ground nitro boost pads removed per user request
      let padObj = null;

      this.group.add(chunk);
      this.chunks.push({ group: chunk, zCenter, padObj, exitZoneObj });
    }
  }

  update(dt, elapsed, playerPos) {
    const pz = playerPos ? playerPos.z : 0;

    if (playerPos) {
      this.skyDome.position.set(0, 0, pz);
      this.groundMesh.position.z = pz;
      this.horizonGroup.position.z = pz;
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x - 140, 145, playerPos.z + 110);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    if (this.boostPadTexture) {
      this.boostPadTexture.offset.y = -(elapsed * 2.8) % 1;
    }

    for (const pg of this.portalGates) {
      pg.update(elapsed);
    }

    const totalSpan = CHUNK_LEN * NUM_CHUNKS;
    const syncChunk = (c) => {
      if (c.padObj) {
        c.padObj.pos.z = c.zCenter + c.padObj.localZ;
        c.padObj.cooldown = 0;
      }
      if (c.exitZoneObj) {
        c.exitZoneObj.zStart = c.zCenter + c.exitZoneObj.localZStart;
        c.exitZoneObj.zEnd = c.zCenter + c.exitZoneObj.localZEnd;
        c.exitZoneObj.cooldown = 0;
      }
    };

    for (const c of this.chunks) {
      while (c.zCenter < pz - CHUNK_LEN * 1.8) {
        c.zCenter += totalSpan;
        c.group.position.z = c.zCenter;
        syncChunk(c);
      }
      while (c.zCenter > pz + CHUNK_LEN * (NUM_CHUNKS - 1.5)) {
        c.zCenter -= totalSpan;
        c.group.position.z = c.zCenter;
        syncChunk(c);
      }
    }

    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }
    for (const ez of this.exitZones) {
      if (ez.cooldown > 0) ez.cooldown -= dt;
    }
  }
}

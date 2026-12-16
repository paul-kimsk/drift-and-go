import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const ROAD_WIDTH = 23;
export const HALF_ROAD = ROAD_WIDTH / 2;

const TRACK_POINTS = [
  // South Bank: Olympic-daero (Yeouido -> Banpo -> Jamsil)
  new THREE.Vector3(-240, 0.4, 155),
  new THREE.Vector3(-120, 0.4, 172),
  new THREE.Vector3(20, 0.4, 162),
  new THREE.Vector3(165, 0.4, 178),
  new THREE.Vector3(310, 0.8, 150),
  // East Sweeping Hairpin onto Olympic/Cheongdam Bridge
  new THREE.Vector3(415, 2.2, 85),
  new THREE.Vector3(430, 5.5, -10),
  // Crossing Han River (East Cable-Stayed Bridge)
  new THREE.Vector3(385, 8.2, -105),
  new THREE.Vector3(295, 3.8, -165),
  // North Bank: Gangbyeonbuk-ro (Seongsu -> Namsan -> Mapo)
  new THREE.Vector3(165, 0.6, -185),
  new THREE.Vector3(25, 0.4, -158),
  new THREE.Vector3(-115, 0.4, -182),
  new THREE.Vector3(-255, 0.8, -162),
  // West Curve onto Banpo Moonlight Rainbow Bridge
  new THREE.Vector3(-375, 2.8, -102),
  new THREE.Vector3(-410, 7.6, 5),
  new THREE.Vector3(-360, 4.0, 108),
];

function createRoadTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Dark asphalt base
  ctx.fillStyle = '#232730';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain noise
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 26 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Slight tire wear tracks in lanes
  ctx.fillStyle = 'rgba(12,14,18,0.22)';
  [78, 188, 324, 434].forEach((lx) => {
    ctx.fillRect(lx - 18, 0, 36, 512);
  });

  // Outer solid white shoulder lines
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(16, 0, 8, 512);
  ctx.fillRect(488, 0, 8, 512);

  // Subtle red/white edge rumble strips on very edge
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? '#dc2626' : '#f8fafc';
    ctx.fillRect(0, y, 10, 32);
    ctx.fillRect(502, y, 10, 32);
  }

  // Double yellow center line
  ctx.fillStyle = '#facc15';
  ctx.fillRect(249, 0, 5, 512);
  ctx.fillRect(258, 0, 5, 512);

  // White dashed lane dividers (4 lanes total)
  ctx.fillStyle = 'rgba(241,245,249,0.88)';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(132, y, 6, 36);
    ctx.fillRect(374, y, 6, 36);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function createWindowTexture(seedOffset = 0) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 8;
  const rows = 24;
  const padX = 5;
  const padY = 5;
  const w = (256 - padX * (cols + 1)) / cols;
  const h = (512 - padY * (rows + 1)) / rows;

  const palette = ['#fef3c7', '#fde68a', '#bae6fd', '#e0f2fe', '#fed7aa', '#ffffff'];

  for (let r = 0; r < rows; r++) {
    const floorLitBias = Math.sin(r * 0.7 + seedOffset) * 0.25 + 0.55;
    for (let col = 0; col < cols; col++) {
      const lit = Math.random() < floorLitBias;
      if (lit) {
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.globalAlpha = 0.5 + Math.random() * 0.5;
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.globalAlpha = 0.9;
      }
      ctx.fillRect(padX + col * (w + padX), padY + r * (h + padY), w, h);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createHighwaySignTexture(mainText, subText, routeNo = '88') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Authentic Korean highway emerald green
  ctx.fillStyle = '#006341';
  ctx.fillRect(0, 0, 1024, 256);

  // Crisp white border
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 1000, 232);

  // Route shield circle
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(108, 128, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = '900 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(routeNo, 108, 130);

  // Korean title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(mainText, 200, 102);

  // English subtitle
  ctx.fillStyle = '#d1fae5';
  ctx.font = '600 34px sans-serif';
  ctx.fillText(subText, 204, 174);

  // Downward lane arrows
  ctx.fillStyle = '#ffffff';
  [840, 930].forEach((ax) => {
    ctx.beginPath();
    ctx.moveTo(ax, 196);
    ctx.lineTo(ax - 22, 152);
    ctx.lineTo(ax - 8, 152);
    ctx.lineTo(ax - 8, 72);
    ctx.lineTo(ax + 8, 72);
    ctx.lineTo(ax + 8, 152);
    ctx.lineTo(ax + 22, 152);
    ctx.closePath();
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createNeonBillBoardTexture(text, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = fg;
  ctx.font = '900 66px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 84);
  return new THREE.CanvasTexture(c);
}

export class SeoulMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.curve = new THREE.CatmullRomCurve3(TRACK_POINTS, true, 'centripetal', 0.5);
    this.samples = [];
    this.sampleCount = 480;
    this.totalLength = this.curve.getLength();
    this.halfRoad = HALF_ROAD;

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.fountainJets = [];
    this.streetLightBulbs = [];
    this.buildingWindowMats = [];
    this.waterMesh = null;
    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.nTowerLights = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.trafficLights = [];
    this.timeMode = 'sunset';

    this._sampleTrack();
    this._setupLightingAndSky();
    this._buildTerrainAndHanRiver();
    this._buildRoadAndGuardrails();
    this._buildBridges();
    this._buildHighwayGantriesAndLights();
    this._buildSeoulTrafficLights();
    // Ground nitro boost pads removed per user request
    this._buildExitPortals();
    this._buildConvenienceStore();
    this._buildSeoulLandmarksAndSkyline();
    this._buildDestructibleProps();
    this._buildTrafficCars();

    this.setTimeOfDay('sunset');
  }

  _buildSeoulTrafficLights() {
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.32 });
    const boxMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 });
    const lampGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.65, 12);
    lampGeo.rotateX(Math.PI / 2);

    [0.035, 0.22, 0.45, 0.68, 0.86].forEach((tFrac, idx) => {
      const s = this.samples[Math.floor(tFrac * this.sampleCount)];
      if (!s) return;
      const g = new THREE.Group();
      g.position.copy(s.pos);
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const span = HALF_ROAD * 2 + 2.4;
      [-HALF_ROAD - 1.1, HALF_ROAD + 1.1].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 8.2, 8), poleMat);
        post.position.set(px, 4.1, 0);
        g.add(post);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(span, 0.34, 0.34), poleMat);
      beam.position.set(0, 7.9, 0);
      g.add(beam);

      const redMat = new THREE.MeshBasicMaterial({ color: '#450a0a' });
      const yelMat = new THREE.MeshBasicMaterial({ color: '#422006' });
      const grnMat = new THREE.MeshBasicMaterial({ color: '#22c55e' });

      [-4.2, 4.2].forEach((hx) => {
        const house = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.05, 0.58), boxMat);
        house.position.set(hx, 7.55, 0);
        const rL = new THREE.Mesh(lampGeo, redMat);
        rL.position.set(hx - 0.9, 7.55, 0);
        const yL = new THREE.Mesh(lampGeo, yelMat);
        yL.position.set(hx, 7.55, 0);
        const gL = new THREE.Mesh(lampGeo, grnMat);
        gL.position.set(hx + 0.9, 7.55, 0);
        g.add(house, rL, yL, gL);
      });

      this.group.add(g);
      this.trafficLights.push({ redMat, yelMat, grnMat, phaseOffset: idx * 2.8 });
    });
  }

  _buildConvenienceStore() {
    // 3D 한강 24시 편의점 right beside the starting Olympic-daero straight!
    const s = this.samples[Math.floor(0.022 * this.sampleCount)];
    const store = createConvenienceStoreMesh('🏪 한강 24시 편의점');
    const pos = s.pos.clone().addScaledVector(s.right, HALF_ROAD + 10.5);
    store.group.position.set(pos.x, s.pos.y, pos.z);
    // Face directly inward toward the road (-s.right)
    const inwardYaw = Math.atan2(-s.right.x, -s.right.z);
    store.group.rotation.y = inwardYaw;
    this.group.add(store.group);

    this.storeCoins.push(store.floatingCoin);
    const padPos = s.pos.clone().addScaledVector(s.right, HALF_ROAD + 1.2);
    this.storeZones.push({ pos: padPos, radius: 15, name: '🏪 한강 24시 편의점' });
  }

  _buildExitPortals() {
    // 2 Glowing 3D Exit Portals on Seoul Han River Circuit!
    const configs = [
      {
        t: 0.14,
        type: 'highway',
        titleKr: '🌀 나가는 포털 → 6차선 고속도로',
        subtitleEn: 'EXIT PORTAL • ENDLESS HIGHWAY ↗',
        primaryColor: '#22c55e',
        secondaryColor: '#38bdf8',
      },
      {
        t: 0.62,
        type: 'racetrack',
        titleKr: '🌀 나가는 포털 → 미국 텍사스 서킷',
        subtitleEn: 'EXIT PORTAL • TEXAS GP CIRCUIT ↗',
        primaryColor: '#facc15',
        secondaryColor: '#ec4899',
      },
      {
        t: 0.045,
        type: 'busminigame',
        titleKr: '🌀 BLUE BUS MINI-GAME · 블루버스 미니게임',
        subtitleEn: 'MINI-GAME PORTAL • BLUE BUS ONLY · TRANSPORT PEOPLE! ↗',
        primaryColor: '#2563eb',
        secondaryColor: '#facc15',
      },
      {
        t: 0.44,
        type: 'driftpark',
        titleKr: '🌀 나가는 포털 → 드리프트 공원 & 주차장',
        subtitleEn: 'EXIT PORTAL • DRIFT PARK & PARKING ↗',
        primaryColor: '#ec4899',
        secondaryColor: '#38bdf8',
      },
    ];

    const apronMat = new THREE.MeshStandardMaterial({ color: '#262b34', roughness: 0.72 });

    configs.forEach((cfg) => {
      const idx = Math.floor(cfg.t * this.sampleCount);
      const s = this.samples[idx];
      const holder = new THREE.Group();
      holder.position.copy(s.pos);
      holder.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      // Paved right-hand portal exit apron
      const apron = new THREE.Mesh(new THREE.PlaneGeometry(16, 46), apronMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(HALF_ROAD + 7.5, 0.04, 0);
      holder.add(apron);

      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 4.5,
      });
      portal.group.position.set(HALF_ROAD + 7.5, 0.05, 6);
      holder.add(portal.group);

      this.group.add(holder);
      this.portals.push({
        tMin: cfg.t - 0.025,
        tMax: cfg.t + 0.025,
        tCenter: cfg.t,
        type: cfg.type,
        primaryColor: cfg.primaryColor,
        triggerX: HALF_ROAD + 3.2,
        cooldown: 0,
        portal,
      });
    });
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  _sampleTrack() {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / this.sampleCount;
      const pos = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const normal = new THREE.Vector3().crossVectors(right, tangent).normalize();

      const isBridge = pos.y > 2.4;
      let zoneName = '올림픽대로 · 여의도 방면';
      let zoneSub = 'OLYMPIC-DAERO • YEOUIDO';
      let routeNo = '88';

      if (t >= 0.0 && t < 0.25) {
        zoneName = '올림픽대로 · 여의도 → 반포';
        zoneSub = 'OLYMPIC-DAERO • SOUTH HAN RIVER';
        routeNo = '88';
      } else if (t >= 0.25 && t < 0.48) {
        zoneName = '올림픽대교 · 한강 횡단 구간';
        zoneSub = 'OLYMPIC BRIDGE • HAN RIVER CROSSING';
        routeNo = '88';
      } else if (t >= 0.48 && t < 0.78) {
        zoneName = '강변북로 · 남산 · 성수 방면';
        zoneSub = 'GANGBYEONBUK-RO • NAMSAN VIEW';
        routeNo = '70';
      } else {
        zoneName = '반포대교 · 달빛무지개분수';
        zoneSub = 'BANPO BRIDGE • RAINBOW FOUNTAIN';
        routeNo = '70';
      }

      this.samples.push({ t, pos, tangent, right, normal, isBridge, zoneName, zoneSub, routeNo });
    }
  }

  getClosestRoadSample(worldPos) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.samples.length; i++) {
      const p = this.samples[i].pos;
      const dx = worldPos.x - p.x;
      const dz = worldPos.z - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    const s = this.samples[bestIdx];
    const next = this.samples[(bestIdx + 1) % this.samples.length];
    const prev = this.samples[(bestIdx - 1 + this.samples.length) % this.samples.length];

    // Refine projection along local tangent for smooth height interpolation
    const rel = new THREE.Vector3().subVectors(worldPos, s.pos);
    const along = rel.dot(s.tangent);
    const lateral = rel.dot(s.right);

    const segLen = this.totalLength / this.sampleCount;
    let height = s.pos.y;
    if (along > 0) {
      const alpha = Math.min(1, along / segLen);
      height = THREE.MathUtils.lerp(s.pos.y, next.pos.y, alpha);
    } else {
      const alpha = Math.min(1, -along / segLen);
      height = THREE.MathUtils.lerp(s.pos.y, prev.pos.y, alpha);
    }

    let rightLimit = HALF_ROAD - 1.35;
    let activeExit = null;
    let zoneName = s.zoneName;
    let zoneSub = s.zoneSub;
    let routeNo = s.routeNo;

    for (const p of this.portals) {
      if (s.t >= p.tMin && s.t <= p.tMax) {
        rightLimit = HALF_ROAD + 13.5;
        activeExit = p;
        if (p.type === 'highway') {
          zoneName = '🌀 나가는 포털 · 6차선 직선 고속도로 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → ENDLESS HIGHWAY';
          routeNo = 'EXIT';
        } else if (p.type === 'busminigame') {
          zoneName = '🌀 BLUE BUS MINI-GAME PORTAL · 블루버스 승객 수송 미니게임 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → BLUE BUS ONLY MINI-GAME!';
          routeNo = 'BUS';
        } else if (p.type === 'driftpark') {
          zoneName = '🌀 나가는 포털 · 드리프트 공원 & 주차장 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → DRIFT PARK & PARKING';
          routeNo = 'PARK';
        } else {
          zoneName = '🌀 나가는 포털 · 미국 텍사스 GP 서킷 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → TEXAS GP CIRCUIT';
          routeNo = 'EXIT';
        }
        break;
      }
    }

    return {
      index: bestIdx,
      t: s.t,
      center: s.pos,
      tangent: s.tangent,
      right: s.right,
      height,
      lateral,
      leftLimit: -(HALF_ROAD - 1.35),
      rightLimit,
      activeExit,
      isBridge: s.isBridge,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    // Procedural gradient Sky Dome
    const skyGeo = new THREE.SphereGeometry(1800, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0f172a') },
        midColor: { value: new THREE.Color('#7c2d12') },
        horizonColor: { value: new THREE.Color('#fb923c') },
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
          if (h < 0.16) {
            col = mix(horizonColor, midColor, clamp(h / 0.16, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.16) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fde68a', '#1e293b', 0.85);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.35);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#ffb870', 2.2);
    this.sunLight.position.set(-320, 190, -180);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 1100;
    const d = 160;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'sunset') {
      u.topColor.value.set('#141b3a');
      u.midColor.value.set('#8c354a');
      u.horizonColor.value.set('#ff8f4a');
      this.scene.fog = new THREE.FogExp2('#4b2b3d', 0.00088);
      this.sunLight.color.set('#ffaa64');
      this.sunLight.intensity = 2.2;
      this.sunLight.position.set(-360, 120, -140);
      this.hemiLight.color.set('#ffbf86');
      this.hemiLight.groundColor.set('#1f2937');
      this.hemiLight.intensity = 0.85;
      this.ambientLight.intensity = 0.32;
      if (this.waterMesh) {
        this.waterMesh.material.color.set('#1a334e');
        this.waterMesh.material.emissive.set('#281624');
      }
      this.streetLightBulbs.forEach((m) => (m.emissiveIntensity = 2.4));
      this.buildingWindowMats.forEach((m) => (m.emissiveIntensity = 0.85));
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0b1530');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#070d1f', 0.0011);
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 0.85;
      this.sunLight.position.set(220, 260, 140);
      this.hemiLight.color.set('#3b82f6');
      this.hemiLight.groundColor.set('#0f172a');
      this.hemiLight.intensity = 0.65;
      this.ambientLight.intensity = 0.35;
      if (this.waterMesh) {
        this.waterMesh.material.color.set('#0a192f');
        this.waterMesh.material.emissive.set('#071327');
      }
      this.streetLightBulbs.forEach((m) => (m.emissiveIntensity = 3.5));
      this.buildingWindowMats.forEach((m) => (m.emissiveIntensity = 1.45));
    } else {
      // Clear Seoul Day
      u.topColor.value.set('#1d4ed8');
      u.midColor.value.set('#60a5fa');
      u.horizonColor.value.set('#dbeafe');
      this.scene.fog = new THREE.FogExp2('#bfdbfe', 0.00055);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.6;
      this.sunLight.position.set(250, 320, 180);
      this.hemiLight.color.set('#e0f2fe');
      this.hemiLight.groundColor.set('#475569');
      this.hemiLight.intensity = 1.05;
      this.ambientLight.intensity = 0.45;
      if (this.waterMesh) {
        this.waterMesh.material.color.set('#0284c7');
        this.waterMesh.material.emissive.set('#03396c');
      }
      this.streetLightBulbs.forEach((m) => (m.emissiveIntensity = 0.25));
      this.buildingWindowMats.forEach((m) => (m.emissiveIntensity = 0.12));
    }
  }

  _buildTerrainAndHanRiver() {
    // Wide Han River water plane running right through the center
    const waterGeo = new THREE.PlaneGeometry(3600, 3600, 48, 48);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#1a334e',
      emissive: '#1e1b2e',
      roughness: 0.18,
      metalness: 0.72,
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.y = -3.8;
    this.waterMesh.receiveShadow = true;
    this.group.add(this.waterMesh);

    // North & South Seoul City land embankments (leaving Han River channel open between z=-125 and z=+125)
    const landMat = new THREE.MeshStandardMaterial({ color: '#1f2a24', roughness: 0.95 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85 });
    const parkMat = new THREE.MeshStandardMaterial({ color: '#274734', roughness: 0.92 });

    // South Bank (Yeouido / Gangnam / Jamsil)
    const southLand = new THREE.Mesh(new THREE.BoxGeometry(2800, 4.2, 1200), landMat);
    southLand.position.set(0, -2.15, 720);
    southLand.receiveShadow = true;
    this.group.add(southLand);

    // South Han River Park green strip & concrete wall
    const southPark = new THREE.Mesh(new THREE.BoxGeometry(1100, 4.25, 95), parkMat);
    southPark.position.set(0, -2.12, 155);
    southPark.receiveShadow = true;
    this.group.add(southPark);

    const southWall = new THREE.Mesh(new THREE.BoxGeometry(1400, 4.4, 8), concreteMat);
    southWall.position.set(0, -2.1, 112);
    this.group.add(southWall);

    // North Bank (Mapo / Yongsan / Namsan / Seongsu)
    const northLand = new THREE.Mesh(new THREE.BoxGeometry(2800, 4.2, 1200), landMat);
    northLand.position.set(0, -2.15, -720);
    northLand.receiveShadow = true;
    this.group.add(northLand);

    const northPark = new THREE.Mesh(new THREE.BoxGeometry(1100, 4.25, 95), parkMat);
    northPark.position.set(0, -2.12, -155);
    northPark.receiveShadow = true;
    this.group.add(northPark);

    const northWall = new THREE.Mesh(new THREE.BoxGeometry(1400, 4.4, 8), concreteMat);
    northWall.position.set(0, -2.1, -112);
    this.group.add(northWall);

    // Riverside trees along Han River Parks
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 3.5, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.9 });
    const crownGeo = new THREE.DodecahedronGeometry(2.8, 0);
    const crownMat = new THREE.MeshStandardMaterial({ color: '#2d6a4f', roughness: 0.85 });

    const treePositions = [];
    for (let x = -320; x <= 320; x += 26) {
      treePositions.push([x + (Math.random() - 0.5) * 8, 126 + Math.random() * 14]);
      treePositions.push([x + (Math.random() - 0.5) * 8, -126 - Math.random() * 14]);
      treePositions.push([x + (Math.random() - 0.5) * 8, 206 + Math.random() * 18]);
      treePositions.push([x + (Math.random() - 0.5) * 8, -206 - Math.random() * 18]);
    }
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
    const dummy = new THREE.Object3D();
    treePositions.forEach(([tx, tz], i) => {
      const s = 0.85 + Math.random() * 0.55;
      dummy.position.set(tx, 1.5 * s, tz);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx, 4.4 * s, tz);
      dummy.scale.set(s * 1.15, s * 1.2, s * 1.15);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i, dummy.matrix);
    });
    this.group.add(trunkInst, crownInst);
  }

  _buildRoadAndGuardrails() {
    const N = this.sampleCount;
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const deckPositions = [];
    const deckIndices = [];

    const railLeftPos = [];
    const railLeftIdx = [];
    const railRightPos = [];
    const railRightIdx = [];

    const roadTex = createRoadTexture();
    const repeatY = Math.round(this.totalLength / 18);

    for (let i = 0; i <= N; i++) {
      const s = this.samples[i % N];
      const vCoord = (i / N) * repeatY;

      const leftEdge = s.pos.clone().addScaledVector(s.right, -HALF_ROAD);
      const rightEdge = s.pos.clone().addScaledVector(s.right, HALF_ROAD);

      positions.push(leftEdge.x, leftEdge.y, leftEdge.z);
      positions.push(rightEdge.x, rightEdge.y, rightEdge.z);
      normals.push(0, 1, 0, 0, 1, 0);
      uvs.push(0, vCoord, 1, vCoord);

      // Concrete road underside / slab thickness
      const deckH = 1.6;
      const dlTop = leftEdge.clone().addScaledVector(s.right, -0.7);
      const drTop = rightEdge.clone().addScaledVector(s.right, 0.7);
      const dlBot = dlTop.clone().setY(dlTop.y - deckH);
      const drBot = drTop.clone().setY(drTop.y - deckH);
      deckPositions.push(
        dlTop.x, dlTop.y, dlTop.z,
        dlBot.x, dlBot.y, dlBot.z,
        drTop.x, drTop.y, drTop.z,
        drBot.x, drBot.y, drBot.z
      );

      // Left & Right Highway Guardrails (silver steel W-beam + red reflectors)
      const railH = 1.15;
      const rlBase = leftEdge.clone().addScaledVector(s.right, -0.35);
      const rlTop = rlBase.clone().setY(rlBase.y + railH);
      railLeftPos.push(rlBase.x, rlBase.y, rlBase.z, rlTop.x, rlTop.y, rlTop.z);

      const rrBase = rightEdge.clone().addScaledVector(s.right, 0.35);
      const rrTop = rrBase.clone().setY(rrBase.y + railH);
      railRightPos.push(rrBase.x, rrBase.y, rrBase.z, rrTop.x, rrTop.y, rrTop.z);

      if (i < N) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);

        const db = i * 4;
        const dbn = (i + 1) * 4;
        // Left concrete side wall
        deckIndices.push(db, db + 1, dbn, db + 1, dbn + 1, dbn);
        // Right concrete side wall
        deckIndices.push(db + 2, dbn + 2, db + 3, db + 3, dbn + 2, dbn + 3);
        // Underside
        deckIndices.push(db + 1, db + 3, dbn + 1, db + 3, dbn + 3, dbn + 1);

        // Guardrails (leave clean right opening at both Exit Portal bays!)
        railLeftIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        const tVal = i / N;
        const inPortalGap =
          (tVal >= 0.115 && tVal <= 0.165) ||
          (tVal >= 0.415 && tVal <= 0.465) ||
          (tVal >= 0.595 && tVal <= 0.645);
        if (!inPortalGap) {
          railRightIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);

    // Concrete bridge/highway slab
    const deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPositions, 3));
    deckGeo.setIndex(deckIndices);
    deckGeo.computeVertexNormals();
    const deckMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    this.group.add(new THREE.Mesh(deckGeo, deckMat));

    // Metallic guardrails
    const railMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.65,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });

    const rlGeo = new THREE.BufferGeometry();
    rlGeo.setAttribute('position', new THREE.Float32BufferAttribute(railLeftPos, 3));
    rlGeo.setIndex(railLeftIdx);
    rlGeo.computeVertexNormals();
    this.group.add(new THREE.Mesh(rlGeo, railMat));

    const rrGeo = new THREE.BufferGeometry();
    rrGeo.setAttribute('position', new THREE.Float32BufferAttribute(railRightPos, 3));
    rrGeo.setIndex(railRightIdx);
    rrGeo.computeVertexNormals();
    this.group.add(new THREE.Mesh(rrGeo, railMat));

    // Start / Finish arch banner at sample 0
    const s0 = this.samples[0];
    this._createStartArch(s0);
  }

  _createStartArch(sample) {
    const g = new THREE.Group();
    g.position.copy(sample.pos);
    const angle = Math.atan2(sample.tangent.x, sample.tangent.z);
    g.rotation.y = angle;

    const pillarMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.5, roughness: 0.4 });
    const leftP = new THREE.Mesh(new THREE.BoxGeometry(1.4, 11, 1.4), pillarMat);
    leftP.position.set(-HALF_ROAD - 1.2, 5.5, 0);
    const rightP = leftP.clone();
    rightP.position.x = HALF_ROAD + 1.2;

    const bannerTex = createNeonBillBoardTexture('SEOUL HAN RIVER DRIFT', '#0f172a', '#38bdf8');
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(ROAD_WIDTH + 3.8, 3.2, 1.1),
      new THREE.MeshStandardMaterial({
        map: bannerTex,
        emissiveMap: bannerTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.9,
      })
    );
    banner.position.set(0, 10.2, 0);

    // Checkered road paint strip
    const checkCanvas = document.createElement('canvas');
    checkCanvas.width = 256;
    checkCanvas.height = 64;
    const ctx = checkCanvas.getContext('2d');
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < 4; y++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#111827';
        ctx.fillRect(x * 16, y * 16, 16, 16);
      }
    }
    const checkTex = new THREE.CanvasTexture(checkCanvas);
    const lineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_WIDTH - 1.2, 3.8),
      new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.6 })
    );
    lineMesh.rotation.x = -Math.PI / 2;
    lineMesh.position.y = 0.04;

    g.add(leftP, rightP, banner, lineMesh);
    this.group.add(g);
  }

  _buildBridges() {
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.8 });
    const pylonMat = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      metalness: 0.4,
      roughness: 0.35,
    });
    const cableMat = new THREE.MeshBasicMaterial({ color: '#bae6fd' });

    // Support piers under elevated bridge sections
    for (let i = 0; i < this.sampleCount; i += 10) {
      const s = this.samples[i];
      if (!s.isBridge) continue;
      const h = s.pos.y + 5.5;
      const pierL = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 3.4), pillarMat);
      pierL.position.copy(s.pos).addScaledVector(s.right, -HALF_ROAD * 0.6);
      pierL.position.y = s.pos.y - h / 2 - 1.2;

      const pierR = pierL.clone();
      pierR.position.copy(s.pos).addScaledVector(s.right, HALF_ROAD * 0.6);
      pierR.position.y = s.pos.y - h / 2 - 1.2;

      this.group.add(pierL, pierR);
    }

    // Iconic East Cable-Stayed Bridge Pylons (Olympic / Seongsu style)
    const eastTowerIdx = Math.floor(this.sampleCount * 0.38);
    const es = this.samples[eastTowerIdx];
    const pylonGroup = new THREE.Group();
    pylonGroup.position.copy(es.pos);
    pylonGroup.rotation.y = Math.atan2(es.tangent.x, es.tangent.z);

    const legGeo = new THREE.BoxGeometry(2.4, 58, 2.8);
    const legL = new THREE.Mesh(legGeo, pylonMat);
    legL.position.set(-HALF_ROAD - 2.4, 24, 0);
    const legR = new THREE.Mesh(legGeo, pylonMat);
    legR.position.set(HALF_ROAD + 2.4, 24, 0);

    const cross1 = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 7, 2.6, 2.8), pylonMat);
    cross1.position.set(0, 26, 0);
    const cross2 = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 7, 3.0, 2.8), pylonMat);
    cross2.position.set(0, 48, 0);

    // Glowing Korean emblem torch top
    const torch = new THREE.Mesh(
      new THREE.OctahedronGeometry(3.2, 0),
      new THREE.MeshStandardMaterial({
        color: '#f97316',
        emissive: '#fb923c',
        emissiveIntensity: 2.2,
      })
    );
    torch.position.set(0, 54, 0);
    pylonGroup.add(legL, legR, cross1, cross2, torch);

    // Suspension cables fanning from pylon top to deck
    for (let k = -6; k <= 6; k++) {
      if (k === 0) continue;
      const anchorZ = k * 14;
      [-HALF_ROAD - 1.5, HALF_ROAD + 1.5].forEach((ax) => {
        const start = new THREE.Vector3(ax, 47 - Math.abs(k) * 2.2, 0);
        const end = new THREE.Vector3(ax, 1.0, anchorZ);
        const dist = start.distanceTo(end);
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, dist, 5), cableMat);
        cable.position.copy(start).add(end).multiplyScalar(0.5);
        cable.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          end.clone().sub(start).normalize()
        );
        pylonGroup.add(cable);
      });
    }
    this.group.add(pylonGroup);

    // West Bridge: Banpo Moonlight Rainbow Fountain (반포대교 달빛무지개분수)
    const rainbowColors = ['#38bdf8', '#a855f7', '#ec4899', '#f97316', '#22c55e', '#facc15'];
    for (let i = Math.floor(this.sampleCount * 0.84); i < Math.floor(this.sampleCount * 0.96); i += 2) {
      const s = this.samples[i];
      if (!s.isBridge) continue;
      const col = rainbowColors[i % rainbowColors.length];
      const jetMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.62,
      });

      [-1, 1].forEach((side) => {
        // Curved water arc shooting off the side of Banpo Bridge into Han River
        const pts = [];
        for (let step = 0; step <= 8; step++) {
          const u = step / 8;
          const outDist = HALF_ROAD + 0.8 + u * 16;
          const dropY = Math.sin(u * Math.PI * 0.6) * 2.2 - u * u * 11.5;
          const p = s.pos.clone().addScaledVector(s.right, side * outDist);
          p.y = s.pos.y + dropY;
          pts.push(p);
        }
        const arcCurve = new THREE.CatmullRomCurve3(pts);
        const tubeGeo = new THREE.TubeGeometry(arcCurve, 8, 0.28, 5, false);
        const jet = new THREE.Mesh(tubeGeo, jetMat);
        this.group.add(jet);
        this.fountainJets.push({ mesh: jet, phase: i * 0.45 + side });
      });
    }
  }

  _buildHighwayGantriesAndLights() {
    // Overhead Korean highway signs
    const signConfigs = [
      { t: 0.08, kr: '올림픽대로 · 반포 · 잠실', en: 'OLYMPIC-DAERO • BANPO / JAMSIL', no: '88' },
      { t: 0.31, kr: '올림픽대교 · 강변북로 진입', en: 'OLYMPIC BRIDGE • HAN RIVER', no: '88' },
      { t: 0.56, kr: '강변북로 · 남산 · 여의도', en: 'GANGBYEONBUK-RO • NAMSAN', no: '70' },
      { t: 0.81, kr: '반포대교 · 달빛무지개분수', en: 'BANPO BRIDGE • RAINBOW FOUNTAIN', no: '70' },
    ];

    const steelMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.6, roughness: 0.4 });

    signConfigs.forEach((cfg) => {
      const idx = Math.floor(cfg.t * this.sampleCount);
      const s = this.samples[idx];
      const g = new THREE.Group();
      g.position.copy(s.pos);
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 10, 8), steelMat);
      postL.position.set(-HALF_ROAD - 1.4, 5, 0);
      const postR = postL.clone();
      postR.position.x = HALF_ROAD + 1.4;

      const beam = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 3.4, 0.6, 0.6), steelMat);
      beam.position.set(0, 9.6, 0);

      const tex = createHighwaySignTexture(cfg.kr, cfg.en, cfg.no);
      const signMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: '#ffffff',
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(15.5, 3.8, 0.35), signMat);
      signBoard.position.set(0, 9.4, 0.25);

      g.add(postL, postR, beam, signBoard);
      this.group.add(g);
    });

    // Highway Streetlights every 12 samples
    const poleGeo = new THREE.CylinderGeometry(0.14, 0.22, 10.5, 6);
    const armGeo = new THREE.BoxGeometry(3.2, 0.18, 0.18);
    const bulbGeo = new THREE.BoxGeometry(1.1, 0.22, 0.45);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#fde047',
      emissiveIntensity: 2.5,
    });
    this.streetLightBulbs.push(bulbMat);

    for (let i = 0; i < this.sampleCount; i += 10) {
      const s = this.samples[i];
      const side = (i / 10) % 2 === 0 ? 1 : -1;
      const g = new THREE.Group();
      g.position.copy(s.pos).addScaledVector(s.right, side * (HALF_ROAD + 1.1));
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const pole = new THREE.Mesh(poleGeo, steelMat);
      pole.position.y = 5.2;
      const arm = new THREE.Mesh(armGeo, steelMat);
      arm.position.set(-side * 1.5, 10.3, 0);
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(-side * 2.8, 10.15, 0);

      g.add(pole, arm, bulb);
      this.group.add(g);
    }
  }

  _buildBoostPads() {
    const padTs = [0.14, 0.38, 0.64, 0.89];

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 18;
    for (let y = 70; y < 480; y += 110) {
      ctx.beginPath();
      ctx.moveTo(32, y + 60);
      ctx.lineTo(128, y);
      ctx.lineTo(224, y + 60);
      ctx.stroke();
    }
    const padTex = new THREE.CanvasTexture(c);
    padTex.wrapT = THREE.RepeatWrapping;

    const padMat = new THREE.MeshBasicMaterial({
      map: padTex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    this.boostPadTexture = padTex;

    padTs.forEach((t) => {
      const idx = Math.floor(t * this.sampleCount);
      const s = this.samples[idx];
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 14), padMat);
      pad.position.copy(s.pos);
      pad.position.y += 0.08;
      pad.rotation.order = 'YXZ';
      pad.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
      pad.rotation.x = -Math.PI / 2;
      this.group.add(pad);

      this.boostPads.push({
        pos: s.pos.clone(),
        radius: 6.5,
        cooldown: 0,
      });
    });
  }

  _buildSeoulLandmarksAndSkyline() {
    // 1. NAMSAN MOUNTAIN & N SEOUL TOWER (North of Gangbyeonbuk-ro)
    const namsanGroup = new THREE.Group();
    namsanGroup.position.set(15, -2, -415);

    const hillMat = new THREE.MeshStandardMaterial({ color: '#1b3b2a', roughness: 0.95 });
    const hill = new THREE.Mesh(new THREE.ConeGeometry(165, 92, 16), hillMat);
    hill.position.y = 44;
    namsanGroup.add(hill);

    // N Seoul Tower Base & Shaft
    const towerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 14, 14, 12),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 })
    );
    towerBase.position.y = 92;

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 4.4, 72, 16),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4, metalness: 0.3 })
    );
    shaft.position.y = 132;

    // Iconic LED Ring & Observation Pod
    const obsRingMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 2.5,
    });
    this.nTowerLights.push(obsRingMat);

    const obsLower = new THREE.Mesh(new THREE.CylinderGeometry(11, 7.5, 7, 20), obsRingMat);
    obsLower.position.y = 166;
    const obsMid = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 11.5, 8.5, 20),
      new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        emissive: '#fef08a',
        emissiveIntensity: 1.4,
      })
    );
    obsMid.position.y = 173.5;
    const obsTop = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 11, 6, 20), obsRingMat);
    obsTop.position.y = 180.5;

    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 1.8, 52, 10),
      new THREE.MeshStandardMaterial({ color: '#f1f5f9', emissive: '#ef4444', emissiveIntensity: 0.7 })
    );
    antenna.position.y = 208;

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ef4444' })
    );
    beacon.position.y = 235;

    namsanGroup.add(towerBase, shaft, obsLower, obsMid, obsTop, antenna, beacon);
    this.group.add(namsanGroup);

    // 2. LOTTE WORLD TOWER (Southeast Jamsil Skyline)
    const lotteGroup = new THREE.Group();
    lotteGroup.position.set(490, 0, 345);
    const lotteWinTex = createWindowTexture(7);
    lotteWinTex.repeat.set(3, 12);
    const lotteMat = new THREE.MeshStandardMaterial({
      color: '#93c5fd',
      map: lotteWinTex,
      emissiveMap: lotteWinTex,
      emissive: '#bae6fd',
      emissiveIntensity: 1.1,
      metalness: 0.65,
      roughness: 0.22,
    });
    this.buildingWindowMats.push(lotteMat);

    const lotteBody = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 24, 285, 8), lotteMat);
    lotteBody.position.y = 142.5;
    lotteGroup.add(lotteBody);

    // Iconic glowing vertical split seam
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 280, 18),
      new THREE.MeshBasicMaterial({ color: '#e0f2fe' })
    );
    seam.position.set(0, 142, 10);
    lotteGroup.add(seam);
    this.group.add(lotteGroup);

    // 3. 63 BUILDING (Yeouido Golden Glass Tower - Southwest)
    const b63Group = new THREE.Group();
    b63Group.position.set(-285, 0, 295);
    const b63Tex = createWindowTexture(3);
    b63Tex.repeat.set(2, 6);
    const b63Mat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      map: b63Tex,
      emissiveMap: b63Tex,
      emissive: '#fbbf24',
      emissiveIntensity: 0.95,
      metalness: 0.82,
      roughness: 0.18,
    });
    this.buildingWindowMats.push(b63Mat);
    const b63 = new THREE.Mesh(new THREE.BoxGeometry(36, 155, 22), b63Mat);
    b63.position.y = 77.5;
    // Slight golden trapezoid crown
    const b63Top = new THREE.Mesh(new THREE.BoxGeometry(30, 24, 18), b63Mat);
    b63Top.position.y = 166;
    b63Group.add(b63, b63Top);
    this.group.add(b63Group);

    // 4. SEOUL SKYLINE SKYSCRAPERS & APARTMENTS (North & South banks)
    const winMats = [0, 1, 2, 3].map((idx) => {
      const tex = createWindowTexture(idx * 2.1);
      const m = new THREE.MeshStandardMaterial({
        color: idx % 2 === 0 ? '#334155' : '#1e293b',
        map: tex,
        emissiveMap: tex,
        emissive: idx === 2 ? '#bae6fd' : '#fde68a',
        emissiveIntensity: 0.9,
        roughness: 0.45,
        metalness: 0.35,
      });
      this.buildingWindowMats.push(m);
      return m;
    });

    const neonSigns = [
      { text: '서울 SEOUL', bg: '#0f172a', fg: '#38bdf8' },
      { text: '강남 GANGNAM', bg: '#1e1b4b', fg: '#f472b6' },
      { text: '여의도 IFC', bg: '#172554', fg: '#facc15' },
      { text: '한강 DRIFT', bg: '#3b0764', fg: '#fb923c' },
    ];

    const addBuildingCluster = (cx, cz, count, spreadX, spreadZ, minH, maxH) => {
      for (let i = 0; i < count; i++) {
        const w = 16 + Math.random() * 24;
        const d = 16 + Math.random() * 24;
        const h = minH + Math.random() * (maxH - minH);
        const bx = cx + (Math.random() - 0.5) * spreadX;
        const bz = cz + (Math.random() - 0.5) * spreadZ;

        const mat = winMats[i % winMats.length];
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        b.position.set(bx, h / 2 - 1, bz);
        this.group.add(b);

        // Occasional glowing Korean rooftop billboard facing Han River
        if (i % 7 === 0 && h > 55) {
          const cfg = neonSigns[Math.floor(Math.random() * neonSigns.length)];
          const signTex = createNeonBillBoardTexture(cfg.text, cfg.bg, cfg.fg);
          const sign = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.9, 6.5, 1.2),
            new THREE.MeshBasicMaterial({ map: signTex })
          );
          sign.position.set(bx, h + 3.2, bz + (bz > 0 ? -d / 2 : d / 2));
          this.group.add(sign);
        }
      }
    };

    // Yeouido financial district (SW)
    addBuildingCluster(-160, 310, 28, 300, 140, 42, 130);
    // Banpo & Gangnam skyline (SE)
    addBuildingCluster(195, 315, 34, 340, 150, 48, 145);
    // Mapo / Yongsan skyline (NW)
    addBuildingCluster(-200, -315, 28, 300, 140, 38, 115);
    // Seongsu / Ttukseom skyline (NE)
    addBuildingCluster(235, -310, 28, 310, 140, 40, 125);
  }

  _buildDestructibleProps() {
    const coneGeo = new THREE.ConeGeometry(0.45, 1.1, 8);
    const coneMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#9a3412',
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const barrelGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.25, 10);
    const barrelMat = new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.5,
      metalness: 0.2,
    });

    // Place clusters of traffic cones & safety barrels on curve shoulders
    const spotIndices = [35, 78, 118, 165, 210, 260, 310, 365, 420];
    spotIndices.forEach((idx, k) => {
      const s = this.samples[idx % this.sampleCount];
      const side = k % 2 === 0 ? 1 : -1;
      for (let j = 0; j < 4; j++) {
        const sj = this.samples[(idx + j * 2) % this.sampleCount];
        const isBarrel = j % 2 === 0;
        const mesh = new THREE.Mesh(isBarrel ? barrelGeo : coneGeo, isBarrel ? barrelMat : coneMat);
        const pos = sj.pos.clone().addScaledVector(sj.right, side * (HALF_ROAD - 1.9));
        pos.y += 0.62;
        mesh.position.copy(pos);
        mesh.castShadow = true;
        this.group.add(mesh);

        this.destructibles.push({
          mesh,
          originPos: pos.clone(),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          radius: 0.75,
          hit: false,
          respawnTimer: 0,
          isBarrel,
        });
      }
    });
  }

  _buildTrafficCars() {
    // 🌈 Bright colorful cars only (virtually zero black cars!)
    const colors = [
      '#ef4444', '#38bdf8', '#facc15', '#22c55e', '#f97316',
      '#ec4899', '#a855f7', '#14b8a6', '#3b82f6', '#84cc16',
      '#f43f5e', '#eab308', '#06b6d4', '#f8fafc', '#fb923c',
    ];
    const headlightMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    const taillightMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.15 });
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.8 });

    for (let i = 0; i < 8; i++) {
      const carGroup = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        metalness: 0.55,
        roughness: 0.3,
      });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 4.4), bodyMat);
      chassis.position.y = 0.62;
      chassis.castShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 2.2), glassMat);
      cabin.position.set(0, 1.25, -0.15);

      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.1), headlightMat);
      hlL.position.set(-0.68, 0.65, 2.21);
      const hlR = hlL.clone();
      hlR.position.x = 0.68;

      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.1), taillightMat);
      tlL.position.set(-0.62, 0.68, -2.21);
      const tlR = tlL.clone();
      tlR.position.x = 0.62;

      carGroup.add(chassis, cabin, hlL, hlR, tlL, tlR);

      [
        [-0.98, 0.4, 1.35],
        [0.98, 0.4, 1.35],
        [-0.98, 0.4, -1.35],
        [0.98, 0.4, -1.35],
      ].forEach(([wx, wy, wz]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, wy, wz);
        carGroup.add(w);
      });

      this.group.add(carGroup);

      const laneSign = i % 2 === 0 ? 1 : -1;
      const laneOffset = laneSign * (3.2 + (i % 2) * 3.8);
      this.trafficCars.push({
        mesh: carGroup,
        t: (i / 8 + 0.08) % 1,
        laneOffset,
        speed: 18 + (i % 3) * 5, // m/s
        dir: laneSign > 0 ? 1 : -1,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        radius: 2.0,
        pos: new THREE.Vector3(),
      });
    }
  }

  update(dt, elapsed, playerPos) {
    // Keep shadow frustum centered near player for razor-sharp car & highway shadows
    if (playerPos && this.sunLight) {
      const sunOffset =
        this.timeMode === 'sunset'
          ? new THREE.Vector3(-180, 95, -90)
          : this.timeMode === 'night'
            ? new THREE.Vector3(110, 150, 80)
            : new THREE.Vector3(130, 180, 100);
      this.sunLight.position.copy(playerPos).add(sunOffset);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }

    // Animate boost pad chevrons
    if (this.boostPadTexture) {
      this.boostPadTexture.offset.y = -(elapsed * 1.8) % 1;
    }

    // Animate glowing Exit Portals
    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }

    // Pulse Banpo Moonlight Rainbow Fountain
    for (let i = 0; i < this.fountainJets.length; i++) {
      const f = this.fountainJets[i];
      const pulse = 0.52 + 0.25 * Math.sin(elapsed * 4.5 + f.phase);
      f.mesh.material.opacity = pulse;
    }

    // Cycle N Seoul Tower LED color smoothly
    if (this.nTowerLights.length > 0) {
      const hue = (elapsed * 0.06) % 1;
      this.nTowerLights[0].color.setHSL(hue, 0.85, 0.6);
      this.nTowerLights[0].emissive.setHSL(hue, 0.9, 0.55);
    }

    // 🚦 Cycle Seoul Overhead Traffic Lights (Green 7s -> Yellow 2s -> Red 5s)
    if (this.trafficLights) {
      for (const tl of this.trafficLights) {
        const cyc = (elapsed + tl.phaseOffset) % 14;
        const st = cyc < 7 ? 'green' : cyc < 9 ? 'yellow' : 'red';
        tl.redMat.color.set(st === 'red' ? '#ff2424' : '#450a0a');
        tl.yelMat.color.set(st === 'yellow' ? '#facc15' : '#422006');
        tl.grnMat.color.set(st === 'green' ? '#22c55e' : '#052e16');
      }
    }

    // Update boost pad cooldowns
    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }

    for (const c of this.storeCoins) {
      c.rotation.y = elapsed * 2.6;
      c.position.y = 3.2 + Math.sin(elapsed * 3.4) * 0.35;
    }

    // Update knocked destructible cones/barrels
    for (const d of this.destructibles) {
      if (!d.hit) continue;
      d.vel.y -= 24 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.angVel.x * dt;
      d.mesh.rotation.y += d.angVel.y * dt;
      d.mesh.rotation.z += d.angVel.z * dt;

      if (d.mesh.position.y < d.originPos.y - 0.1) {
        d.mesh.position.y = d.originPos.y - 0.1;
        d.vel.y *= -0.35;
        d.vel.x *= 0.78;
        d.vel.z *= 0.78;
        d.angVel.multiplyScalar(0.8);
      }

      d.respawnTimer -= dt;
      if (d.respawnTimer <= 0) {
        d.hit = false;
        d.mesh.position.copy(d.originPos);
        d.mesh.rotation.set(0, 0, 0);
        d.vel.set(0, 0, 0);
      }
    }

    // Update AI Traffic Cars along Seoul Han River circuit
    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.25, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.knockSpin *= Math.pow(0.2, dt);
        tc.pos.copy(tc.mesh.position);
      } else {
        tc.t = (tc.t + (tc.dir * tc.speed * dt) / this.totalLength + 1) % 1;
        const idx = Math.floor(tc.t * this.sampleCount) % this.sampleCount;
        const nextIdx = (idx + 1) % this.sampleCount;
        const frac = tc.t * this.sampleCount - idx;

        const s0 = this.samples[idx];
        const s1 = this.samples[nextIdx];
        const p = new THREE.Vector3().lerpVectors(s0.pos, s1.pos, frac);
        const r = new THREE.Vector3().lerpVectors(s0.right, s1.right, frac).normalize();
        const tan = new THREE.Vector3().lerpVectors(s0.tangent, s1.tangent, frac).normalize();

        p.addScaledVector(r, tc.laneOffset);
        tc.mesh.position.copy(p);
        const yaw = Math.atan2(tan.x * tc.dir, tan.z * tc.dir);
        tc.mesh.rotation.set(0, yaw, 0);
        tc.pos.copy(p);
      }
    }
  }
}

import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const TRACK_WIDTH = 24;
export const HALF_TRACK = TRACK_WIDTH / 2;

// Circuit of Texas (Austin COTA-inspired) Layout:
// Steep uphill Turn 1 climb -> high-speed Esses -> Long Lone Star Back Straight -> Stadium Drift Section!
const TEXAS_TRACK_POINTS = [
  // Main Start/Finish Straight climbing steeply toward iconic Turn 1 crest!
  new THREE.Vector3(-210, 0.4, 175),
  new THREE.Vector3(-45, 1.2, 175),
  new THREE.Vector3(125, 4.8, 172),
  // Iconic COTA Turn 1 Steep Uphill Hairpin Crest!
  new THREE.Vector3(268, 13.5, 148),
  new THREE.Vector3(342, 12.2, 72),
  // Flowing Downhill High-Speed Austin Esses (Turns 3-6)
  new THREE.Vector3(270, 8.0, -5),
  new THREE.Vector3(330, 5.2, -78),
  new THREE.Vector3(245, 3.0, -148),
  // Long Lone Star Back Straight (Full Nitro Blast Zone!)
  new THREE.Vector3(145, 1.8, -222),
  new THREE.Vector3(-25, 1.2, -238),
  new THREE.Vector3(-195, 1.4, -222),
  // Heavy Braking Turn 12 into Austin Stadium Drift Bowl (around Red Observation Tower!)
  new THREE.Vector3(-335, 2.4, -162),
  new THREE.Vector3(-348, 3.2, -52),
  new THREE.Vector3(-245, 2.0, -12),
  new THREE.Vector3(-310, 1.2, 78),
  new THREE.Vector3(-295, 0.5, 152),
];

function createTexasAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Sun-baked Texas GP tarmac
  ctx.fillStyle = '#272a32';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 32 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v + 2},${v + 1},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Rubberized dark racing groove
  const grooveGrad = ctx.createLinearGradient(0, 0, 512, 0);
  grooveGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  grooveGrad.addColorStop(0.24, 'rgba(10,12,16,0.28)');
  grooveGrad.addColorStop(0.5, 'rgba(10,12,16,0.1)');
  grooveGrad.addColorStop(0.76, 'rgba(10,12,16,0.28)');
  grooveGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grooveGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Iconic COTA Red / White / Blue Stars-and-Stripes FIA Kerbs!
  const kerbW = 26;
  const colors = ['#dc2626', '#f8fafc', '#1d4ed8', '#f8fafc'];
  for (let y = 0; y < 512; y += 64) {
    const col = colors[(y / 64) % colors.length];
    ctx.fillStyle = col;
    ctx.fillRect(0, y, kerbW, 64);
    ctx.fillRect(512 - kerbW, y, kerbW, 64);
  }

  // Solid white FIA track limits
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(kerbW + 4, 0, 8, 512);
  ctx.fillRect(512 - kerbW - 12, 0, 8, 512);

  // Subtle center racing line dashes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let y = 20; y < 512; y += 84) {
    ctx.fillRect(254, y, 4, 34);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function createTexasRunoffTexture() {
  // Famous COTA Austin Red-White-Blue Painted Runoff Stripes!
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1e3a8a'; // Deep Texas Navy Blue
  ctx.fillRect(0, 0, 256, 256);

  // Bold alternating Red & White diagonal COTA stripes
  ctx.fillStyle = '#dc2626';
  for (let y = 0; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 28);
  }
  ctx.fillStyle = '#f8fafc';
  for (let y = 28; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 8);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createTexasFlagTexture() {
  // Authentic Lone Star Flag of Texas!
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');

  // Blue vertical hoist bar
  ctx.fillStyle = '#002868';
  ctx.fillRect(0, 0, 88, 160);

  // Top white stripe, bottom red stripe
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(88, 0, 168, 80);
  ctx.fillStyle = '#bf0a30';
  ctx.fillRect(88, 80, 168, 80);

  // White 5-pointed Lone Star
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  const cx = 44, cy = 80, outerR = 26, innerR = 11;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  return new THREE.CanvasTexture(c);
}

function createBannerTexture(title, subtitle, bg, accent) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1024, 18);
  ctx.fillRect(0, 238, 1024, 18);

  // Lone Star emblems flanking the title
  const drawStar = (cx, cy, r) => {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      else ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  };
  drawStar(92, 128, 42);
  drawStar(932, 128, 42);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, 106);

  ctx.fillStyle = '#fde047';
  ctx.font = '700 34px sans-serif';
  ctx.fillText(subtitle, 512, 182);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createDistanceBoardTexture(text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#1d4ed8';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 178);
  ctx.fillStyle = '#bf0a30';
  ctx.font = '900 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 102);
  return new THREE.CanvasTexture(c);
}

function createCheckeredTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 4; y++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#111827';
      ctx.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  return new THREE.CanvasTexture(c);
}

function createCrowdTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 128);
  const colors = ['#ef4444', '#ffffff', '#2563eb', '#f59e0b', '#fb923c', '#38bdf8', '#fde047'];
  for (let r = 0; r < 10; r++) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, r * 12 + 8, 256, 3);
    for (let col = 0; col < 36; col++) {
      if (Math.random() < 0.85) {
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(col * 7 + 1, r * 12 + 2, 5, 7);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

export class RaceTrackMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.curve = new THREE.CatmullRomCurve3(TEXAS_TRACK_POINTS, true, 'centripetal', 0.5);
    this.samples = [];
    this.sampleCount = 520;
    this.totalLength = this.curve.getLength();
    this.halfRoad = HALF_TRACK;

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.floodlightBulbs = [];
    this.startLights = [];
    this.flagMeshes = [];
    this.cotaTowerGlowMats = [];
    this.portals = [];
    this.pitStopZones = [];
    this.factoryZone = null;
    this._pitCooldown = 0;
    this._factoryCooldown = 0;
    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._sampleTrack();
    this._setupLightingAndSky();
    this._buildTexasLandscapeAndMesas();
    this._buildTrackSurfaceAndBarriers();
    this._buildCotaObservationTower();
    this._buildStartFinishAndPitComplex();
    this._buildGigaTexasFactory();
    this._buildGrandstandsFlagsAndLights();
    this._buildSponsorBridgesAndBoards();
    // Ground nitro boost pads removed per user request
    this._buildDestructibleProps();
    this._buildHighwayReturnExit();
    this._buildRivalRaceCars(); // Live AI Grand Prix F1 Rivals racing around the circuit!

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  _buildHighwayReturnExit() {
    // 2 Glowing 3D Exit Portals on Texas GP Race Track (to Highway & to Seoul Han River!)
    const configs = [
      {
        t: 0.095,
        type: 'highway',
        titleKr: '🌀 나가는 포털 → 6차선 고속도로',
        subtitleEn: 'EXIT PORTAL • ENDLESS HIGHWAY ↗',
        primaryColor: '#22c55e',
        secondaryColor: '#38bdf8',
      },
      {
        t: 0.60,
        type: 'seoul',
        titleKr: '🌀 나가는 포털 → 서울 한강도로',
        subtitleEn: 'EXIT PORTAL • SEOUL HAN RIVER ↗',
        primaryColor: '#38bdf8',
        secondaryColor: '#a855f7',
      },
      {
        t: 0.82,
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
      const g = new THREE.Group();
      g.position.copy(s.pos);
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const apron = new THREE.Mesh(new THREE.PlaneGeometry(16, 48), apronMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(HALF_TRACK + 8, 0.05, 0);
      g.add(apron);

      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 4.5,
      });
      portal.group.position.set(HALF_TRACK + 8, 0.06, 8);
      g.add(portal.group);

      this.group.add(g);
      this.portals.push({
        tMin: cfg.t - 0.03,
        tMax: cfg.t + 0.03,
        tCenter: cfg.t,
        type: cfg.type,
        primaryColor: cfg.primaryColor,
        triggerX: HALF_TRACK + 4.5,
        cooldown: 0,
        portal,
      });
    });
  }

  _sampleTrack() {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / this.sampleCount;
      const pos = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const normal = new THREE.Vector3().crossVectors(right, tangent).normalize();

      let zoneName = '섹터 1 · 오스틴 메인 & 턴 1 업힐';
      let zoneSub = 'SECTOR 1 • TURN 1 BIG RED HILL';
      let routeNo = 'TX1';

      if (t >= 0.0 && t < 0.25) {
        zoneName = '섹터 1 · 턴 1 업힐 & 텍사스 에세스';
        zoneSub = 'SECTOR 1 • TURN 1 HILL & ESSES';
        routeNo = 'TX1';
      } else if (t >= 0.25 && t < 0.52) {
        zoneName = '섹터 2 · 오스틴 S자 고속 코너';
        zoneSub = 'SECTOR 2 • AUSTIN HIGH-SPEED ESSES';
        routeNo = 'TX2';
      } else if (t >= 0.52 && t < 0.72) {
        zoneName = '섹터 2 · 론스타 백 스트레이트 (니트로 존)';
        zoneSub = 'SECTOR 2 • LONE STAR BACK STRAIGHT';
        routeNo = 'TX2';
      } else {
        zoneName = '섹터 3 · COTA 타워 & 스타디움 드리프트';
        zoneSub = 'SECTOR 3 • COTA TOWER & STADIUM';
        routeNo = 'TX3';
      }

      this.samples.push({ t, pos, tangent, right, normal, zoneName, zoneSub, routeNo });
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

    const rel = new THREE.Vector3().subVectors(worldPos, s.pos);
    const along = rel.dot(s.tangent);
    const lateral = rel.dot(s.right);

    const segLen = this.totalLength / this.sampleCount;
    let height = s.pos.y;
    if (along > 0) {
      height = THREE.MathUtils.lerp(s.pos.y, next.pos.y, Math.min(1, along / segLen));
    } else {
      height = THREE.MathUtils.lerp(s.pos.y, prev.pos.y, Math.min(1, -along / segLen));
    }

    let rightLimit = HALF_TRACK + 1.5;
    let activeExit = null;
    let zoneName = s.zoneName;
    let zoneSub = s.zoneSub;
    let routeNo = s.routeNo;

    // Open Pit Lane entry along the Main Start/Finish Straight (t >= 0.955 || t <= 0.055)!
    if (s.t >= 0.955 || s.t <= 0.055) {
      rightLimit = HALF_TRACK + 17.5;
      if (lateral > HALF_TRACK + 1.2) {
        zoneName = '🏎️ 텍사스 GP 피트레인 (F1 PIT LANE)';
        zoneSub = 'PIT STOP • 초고속 타이어 교체 · 100% 수리 · 100% 주유!';
        routeNo = 'PIT';
      }
    }

    // Open Giga Texas Factory entry bay off the Back Straight (t: 0.635..0.705)!
    if (s.t >= 0.635 && s.t <= 0.705) {
      rightLimit = HALF_TRACK + 28.0;
      if (lateral > HALF_TRACK + 2.0) {
        zoneName = '🏭 텍사스 기가팩토리 공장 (GIGA TEXAS FACTORY)';
        zoneSub = 'TESLA GIGA TEXAS • 사이버트럭 생산 공장 & 출고장';
        routeNo = 'GIGA';
      }
    }

    for (const p of this.portals) {
      if (s.t >= p.tMin && s.t <= p.tMax) {
        rightLimit = HALF_TRACK + 13.5;
        activeExit = p;
        if (p.type === 'highway') {
          zoneName = '🌀 나가는 포털 · 6차선 직선 고속도로 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → ENDLESS HIGHWAY';
          routeNo = 'EXIT';
        } else if (p.type === 'driftpark') {
          zoneName = '🌀 나가는 포털 · 드리프트 공원 & 주차장 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → DRIFT PARK & PARKING';
          routeNo = 'PARK';
        } else {
          zoneName = '🌀 나가는 포털 · 서울 한강도로 서킷 ↗';
          zoneSub = 'STEER RIGHT INTO PORTAL → SEOUL HAN RIVER';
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
      leftLimit: -(HALF_TRACK + 1.5),
      rightLimit,
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(1900, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#1e1b4b') },
        midColor: { value: new THREE.Color('#b45309') },
        horizonColor: { value: new THREE.Color('#fdba74') },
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
          if (h < 0.2) {
            col = mix(horizonColor, midColor, clamp(h / 0.2, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.2) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fed7aa', '#5c3a21', 0.92);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#fff7ed', 0.36);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#ffb36b', 2.45);
    this.sunLight.position.set(-280, 165, -150);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 980;
    const d = 160;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'sunset') {
      // Blazing Texas Golden Desert Sunset!
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fed7aa');
      this.scene.fog = new THREE.FogExp2('#6e3525', 0.00068);
      this.sunLight.color.set('#ffb067');
      this.sunLight.intensity = 2.45;
      this.hemiLight.color.set('#fde68a');
      this.hemiLight.groundColor.set('#6b3e26');
      this.hemiLight.intensity = 0.92;
      this.ambientLight.intensity = 0.35;
      this.floodlightBulbs.forEach((m) => (m.emissiveIntensity = 2.5));
      this.cotaTowerGlowMats.forEach((m) => (m.emissiveIntensity = 1.6));
    } else if (mode === 'night') {
      // Starry Austin Night GP under Floodlights
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#080d1d', 0.0009);
      this.sunLight.color.set('#bfdbfe');
      this.sunLight.intensity = 1.1;
      this.hemiLight.color.set('#60a5fa');
      this.hemiLight.groundColor.set('#1c1917');
      this.hemiLight.intensity = 0.7;
      this.ambientLight.intensity = 0.36;
      this.floodlightBulbs.forEach((m) => (m.emissiveIntensity = 4.6));
      this.cotaTowerGlowMats.forEach((m) => (m.emissiveIntensity = 3.2));
    } else {
      // Bright High-Noon Austin Texas Blue Sky!
      u.topColor.value.set('#0369a1');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#fef3c7');
      this.scene.fog = new THREE.FogExp2('#fde8c8', 0.00038);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.8;
      this.hemiLight.color.set('#e0f2fe');
      this.hemiLight.groundColor.set('#92623a');
      this.hemiLight.intensity = 1.15;
      this.ambientLight.intensity = 0.45;
      this.floodlightBulbs.forEach((m) => (m.emissiveIntensity = 0.25));
      this.cotaTowerGlowMats.forEach((m) => (m.emissiveIntensity = 0.45));
    }
  }

  _buildTexasLandscapeAndMesas() {
    // Warm Texas Hill Country Sun-Baked Prairie & Terracotta Red Earth!
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#9a6842'; // Warm Texas red-tan earth
    ctx.fillRect(0, 0, 256, 256);

    // Dry golden prairie grass patches & sandy earth speckles
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = Math.random() > 0.48 ? '#b38352' : '#7c5333';
      ctx.fillRect(x, y, 4, 4);
    }
    // Subtle sun-baked savanna scrub streaks
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = 'rgba(104, 118, 62, 0.35)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 9, 4);
    }

    const desertTex = new THREE.CanvasTexture(c);
    desertTex.wrapS = THREE.RepeatWrapping;
    desertTex.wrapT = THREE.RepeatWrapping;
    desertTex.repeat.set(55, 55);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(3600, 3600),
      new THREE.MeshStandardMaterial({ map: desertTex, roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.35;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Iconic Texas Flat-Topped Red-Rock Mesas & Buttes on the Horizon!
    const mesaMat1 = new THREE.MeshStandardMaterial({ color: '#9a4a2e', roughness: 0.94 });
    const mesaMat2 = new THREE.MeshStandardMaterial({ color: '#7c3a24', roughness: 0.95 });
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + 0.15;
      const dist = 740 + (i % 3) * 145;
      const topR = 55 + (i % 4) * 28;
      const botR = topR + 65 + (i % 3) * 32;
      const h = 55 + (i % 4) * 28;
      // Flat-topped frustum = authentic Southwest / West Texas Mesa!
      const mesa = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, h, 8),
        i % 2 === 0 ? mesaMat1 : mesaMat2
      );
      mesa.position.set(Math.cos(ang) * dist, h * 0.45 - 3, Math.sin(ang) * dist);
      this.group.add(mesa);
    }

    // Saguaro Cacti & Desert Red Rocks scattered around the Texas outfield!
    const cactusMat = new THREE.MeshStandardMaterial({ color: '#3b6e3f', roughness: 0.85 });
    const rockMat = new THREE.MeshStandardMaterial({ color: '#8f4d32', roughness: 0.92 });
    const bushMat = new THREE.MeshStandardMaterial({ color: '#6b7038', roughness: 0.9 });

    const cactusStemGeo = new THREE.CylinderGeometry(0.42, 0.48, 5.2, 7);
    const cactusArmGeo = new THREE.CylinderGeometry(0.28, 0.32, 2.2, 6);
    const rockGeo = new THREE.DodecahedronGeometry(3.2, 0);

    for (let i = 0; i < 95; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 415 + Math.random() * 240;
      const cx = Math.cos(ang) * rad;
      const cz = Math.sin(ang) * rad;

      if (i % 3 === 0) {
        // Stylized Saguaro Cactus
        const cg = new THREE.Group();
        const s = 0.85 + Math.random() * 0.6;
        cg.position.set(cx, 0, cz);
        cg.rotation.y = Math.random() * Math.PI * 2;
        cg.scale.set(s, s, s);

        const stem = new THREE.Mesh(cactusStemGeo, cactusMat);
        stem.position.y = 2.6;
        const armL = new THREE.Mesh(cactusArmGeo, cactusMat);
        armL.position.set(-0.95, 3.2, 0);
        armL.rotation.z = 0.35;
        const armR = new THREE.Mesh(cactusArmGeo, cactusMat);
        armR.position.set(0.95, 2.6, 0);
        armR.rotation.z = -0.35;
        cg.add(stem, armL, armR);
        this.group.add(cg);
      } else if (i % 3 === 1) {
        // Red Sandstone Desert Boulder
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(cx, 1.2, cz);
        rock.scale.set(1.2 + Math.random() * 1.4, 0.7 + Math.random() * 0.8, 1.1 + Math.random() * 1.4);
        rock.rotation.set(Math.random(), Math.random(), Math.random());
        this.group.add(rock);
      } else {
        // Dry Texas Hill Country Scrub Oak
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 0), bushMat);
        bush.position.set(cx, 1.8, cz);
        bush.scale.set(1.3, 0.8, 1.3);
        this.group.add(bush);
      }
    }

    // Classic West Texas Oil Pumpjacks silhouetted on the distant southeast hills!
    const steelDark = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.5, roughness: 0.6 });
    [
      [485, 290],
      [530, 215],
      [445, 355],
    ].forEach(([ox, oz]) => {
      const pj = new THREE.Group();
      pj.position.set(ox, 0, oz);
      pj.rotation.y = -0.7;
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, 14, 1.4), steelDark);
      post.position.y = 7;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(16, 1.4, 1.2), steelDark);
      beam.position.set(0, 14, 0);
      beam.rotation.z = 0.18;
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5.5, 1.6), steelDark);
      head.position.set(8, 15.2, 0);
      pj.add(post, beam, head);
      this.group.add(pj);
    });
  }

  _buildCotaObservationTower() {
    // ICONIC CIRCUIT OF THE AMERICAS (AUSTIN, TEXAS) 77m RED-RIBBED OBSERVATION TOWER!
    const tower = new THREE.Group();
    tower.position.set(-145, 0, -58);

    const whiteSteel = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      metalness: 0.45,
      roughness: 0.3,
    });
    const crimsonRed = new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 1.4,
      metalness: 0.5,
      roughness: 0.25,
    });
    this.cotaTowerGlowMats.push(crimsonRed);

    const deckGlass = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      emissive: '#38bdf8',
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.12,
    });
    this.cotaTowerGlowMats.push(deckGlass);

    // Concrete plaza base
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 28, 3, 24),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.8 })
    );
    plaza.position.y = 1.5;
    tower.add(plaza);

    // Tall tapered central elevator shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 86, 16), whiteSteel);
    shaft.position.y = 44;
    tower.add(shaft);

    // Cantilevered Observation Deck Pod at 72m
    const podBottom = new THREE.Mesh(new THREE.CylinderGeometry(16, 7.5, 5.5, 24), whiteSteel);
    podBottom.position.y = 70;
    const podGlass = new THREE.Mesh(new THREE.CylinderGeometry(16.4, 16.4, 5.2, 24), deckGlass);
    podGlass.position.y = 75.2;
    const podRoof = new THREE.Mesh(new THREE.CylinderGeometry(13, 17, 3.2, 24), crimsonRed);
    podRoof.position.y = 79.2;
    tower.add(podBottom, podGlass, podRoof);

    // Signature Sweeping Crimson-Red Sculptural Veil Ribs arching dramatically from ground over the top!
    for (let r = 0; r < 10; r++) {
      const angle = (r / 10) * Math.PI * 1.1 - 0.55;
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const y = 2 + u * 90;
        const flare = Math.sin(u * Math.PI) * 14 + (1 - u) * 16 + u * 4;
        const bend = u > 0.75 ? (u - 0.75) * 28 : 0;
        const x = Math.cos(angle) * flare + bend;
        const z = Math.sin(angle) * flare;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const ribCurve = new THREE.CatmullRomCurve3(pts);
      const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 18, 0.52, 6, false), crimsonRed);
      tower.add(ribMesh);
    }

    this.group.add(tower);
  }

  _buildTrackSurfaceAndBarriers() {
    const N = this.sampleCount;
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const runoffPos = [];
    const runoffUVs = [];
    const runoffIdx = [];

    const wallLPos = [];
    const wallLIdx = [];
    const wallRPos = [];
    const wallRIdx = [];
    const wallUVs = [];

    const roadTex = createTexasAsphaltTexture();
    const runoffTex = createTexasRunoffTexture();
    const repeatY = Math.round(this.totalLength / 18);

    // Red-White-Blue USA Tecpro Racing Barrier Texture
    const barC = document.createElement('canvas');
    barC.width = 256;
    barC.height = 64;
    const bctx = barC.getContext('2d');
    const bCols = ['#dc2626', '#f8fafc', '#1d4ed8', '#f8fafc'];
    for (let x = 0; x < 4; x++) {
      bctx.fillStyle = bCols[x];
      bctx.fillRect(x * 64, 0, 64, 64);
    }
    bctx.fillStyle = 'rgba(0,0,0,0.22)';
    bctx.fillRect(0, 48, 256, 16);
    const barrierTex = new THREE.CanvasTexture(barC);
    barrierTex.wrapS = THREE.RepeatWrapping;
    barrierTex.wrapT = THREE.RepeatWrapping;

    const barrierOffset = HALF_TRACK + 2.8;
    const runoffHalf = HALF_TRACK + 3.4;

    for (let i = 0; i <= N; i++) {
      const s = this.samples[i % N];
      const vCoord = (i / N) * repeatY;
      const wallU = (i / N) * Math.round(this.totalLength / 10);

      const lEdge = s.pos.clone().addScaledVector(s.right, -HALF_TRACK);
      const rEdge = s.pos.clone().addScaledVector(s.right, HALF_TRACK);
      positions.push(lEdge.x, lEdge.y, lEdge.z, rEdge.x, rEdge.y, rEdge.z);
      normals.push(0, 1, 0, 0, 1, 0);
      uvs.push(0, vCoord, 1, vCoord);

      // Famous COTA Red/White/Blue striped runoff apron
      const rl = s.pos.clone().addScaledVector(s.right, -runoffHalf);
      const rr = s.pos.clone().addScaledVector(s.right, runoffHalf);
      runoffPos.push(rl.x, rl.y - 0.14, rl.z, rr.x, rr.y - 0.14, rr.z);
      runoffUVs.push(0, vCoord * 0.65, 1, vCoord * 0.65);

      const wallH = 1.38;
      const wlBot = s.pos.clone().addScaledVector(s.right, -barrierOffset);
      const wlTop = wlBot.clone().setY(wlBot.y + wallH);
      wallLPos.push(wlBot.x, wlBot.y - 0.25, wlBot.z, wlTop.x, wlTop.y, wlTop.z);

      const wrBot = s.pos.clone().addScaledVector(s.right, barrierOffset);
      const wrTop = wrBot.clone().setY(wrBot.y + wallH);
      wallRPos.push(wrBot.x, wrBot.y - 0.25, wrBot.z, wrTop.x, wrTop.y, wrTop.z);
      wallUVs.push(wallU, 0, wallU, 1);

      if (i < N) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        runoffIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        wallLIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        const tVal = i / N;
        const inPortalGap =
          (tVal >= 0.065 && tVal <= 0.125) ||
          (tVal >= 0.57 && tVal <= 0.63) ||
          (tVal >= 0.79 && tVal <= 0.85) ||
          tVal >= 0.955 ||
          tVal <= 0.055 ||
          (tVal >= 0.635 && tVal <= 0.705);
        if (!inPortalGap) {
          wallRIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.68, metalness: 0.08 })
    );
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);

    // Striped Red/White/Blue COTA Runoff Apron
    const runoffGeo = new THREE.BufferGeometry();
    runoffGeo.setAttribute('position', new THREE.Float32BufferAttribute(runoffPos, 3));
    runoffGeo.setAttribute('uv', new THREE.Float32BufferAttribute(runoffUVs, 2));
    runoffGeo.setIndex(runoffIdx);
    runoffGeo.computeVertexNormals();
    const runoffMesh = new THREE.Mesh(
      runoffGeo,
      new THREE.MeshStandardMaterial({ map: runoffTex, roughness: 0.85 })
    );
    runoffMesh.receiveShadow = true;
    this.group.add(runoffMesh);

    // Embankment skirt underneath elevated Turn 1 uphill section so track sits solidly on the hill!
    const hillSlopePos = [];
    const hillSlopeIdx = [];
    for (let i = 0; i <= N; i++) {
      const s = this.samples[i % N];
      const rl = s.pos.clone().addScaledVector(s.right, -runoffHalf);
      const rr = s.pos.clone().addScaledVector(s.right, runoffHalf);
      const gl = s.pos.clone().addScaledVector(s.right, -(runoffHalf + 16));
      const gr = s.pos.clone().addScaledVector(s.right, runoffHalf + 16);
      hillSlopePos.push(
        rl.x, rl.y - 0.18, rl.z,
        gl.x, -0.5, gl.z,
        rr.x, rr.y - 0.18, rr.z,
        gr.x, -0.5, gr.z
      );
      if (i < N) {
        const b = i * 4;
        const bn = (i + 1) * 4;
        hillSlopeIdx.push(b, b + 1, bn, b + 1, bn + 1, bn);
        hillSlopeIdx.push(b + 2, bn + 2, b + 3, b + 3, bn + 2, bn + 3);
      }
    }
    const slopeGeo = new THREE.BufferGeometry();
    slopeGeo.setAttribute('position', new THREE.Float32BufferAttribute(hillSlopePos, 3));
    slopeGeo.setIndex(hillSlopeIdx);
    slopeGeo.computeVertexNormals();
    this.group.add(
      new THREE.Mesh(
        slopeGeo,
        new THREE.MeshStandardMaterial({ color: '#8d5b3a', roughness: 0.96, side: THREE.DoubleSide })
      )
    );

    const barrierMat = new THREE.MeshStandardMaterial({
      map: barrierTex,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });

    const wlGeo = new THREE.BufferGeometry();
    wlGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallLPos, 3));
    wlGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wallUVs, 2));
    wlGeo.setIndex(wallLIdx);
    wlGeo.computeVertexNormals();
    this.group.add(new THREE.Mesh(wlGeo, barrierMat));

    const wrGeo = new THREE.BufferGeometry();
    wrGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallRPos, 3));
    wrGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wallUVs, 2));
    wrGeo.setIndex(wallRIdx);
    wrGeo.computeVertexNormals();
    this.group.add(new THREE.Mesh(wrGeo, barrierMat));

    // Tire wall stacks behind sharp corners
    const tireGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.35, 10);
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const tirePositions = [];
    for (let i = 0; i < N; i += 6) {
      const prev = this.samples[(i - 4 + N) % N];
      const curr = this.samples[i];
      const next = this.samples[(i + 4) % N];
      if (prev.tangent.dot(next.tangent) < 0.985) {
        [-1, 1].forEach((side) => {
          const tp = curr.pos.clone().addScaledVector(curr.right, side * (barrierOffset + 0.9));
          tp.y += 0.65;
          tirePositions.push(tp);
        });
      }
    }
    const tireInst = new THREE.InstancedMesh(tireGeo, tireMat, tirePositions.length);
    const dummy = new THREE.Object3D();
    tirePositions.forEach((tp, idx) => {
      dummy.position.copy(tp);
      dummy.updateMatrix();
      tireInst.setMatrixAt(idx, dummy.matrix);
    });
    this.group.add(tireInst);
  }

  _buildStartFinishAndPitComplex() {
    const s0 = this.samples[0];
    const g = new THREE.Group();
    g.position.copy(s0.pos);
    g.rotation.y = Math.atan2(s0.tangent.x, s0.tangent.z);

    const steelMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.6, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 });

    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 12.5, 1.8), steelMat);
    pL.position.set(-HALF_TRACK - 3.6, 6.2, 0);
    const pR = pL.clone();
    pR.position.x = HALF_TRACK + 3.6;

    const gantryTex = createBannerTexture('CIRCUIT OF TEXAS', 'AUSTIN, TEXAS • USA GRAND PRIX', '#002868', '#bf0a30');
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(TRACK_WIDTH + 9.2, 3.6, 1.6),
      new THREE.MeshStandardMaterial({
        map: gantryTex,
        emissiveMap: gantryTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.72,
      })
    );
    header.position.set(0, 11.4, 0);

    // 5 F1/GT Starting Lights
    const lightHousing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.1, 0.7), darkMat);
    lightHousing.position.set(0, 8.9, 0.3);
    g.add(lightHousing);

    for (let k = -2; k <= 2; k++) {
      const mat = new THREE.MeshStandardMaterial({
        color: '#22c55e',
        emissive: '#22c55e',
        emissiveIntensity: 3.0,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 10), mat);
      bulb.position.set(k * 1.55, 8.9, 0.7);
      g.add(bulb);
      this.startLights.push(mat);
    }

    const checkMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(TRACK_WIDTH - 2.6, 4.2),
      new THREE.MeshStandardMaterial({ map: createCheckeredTexture(), roughness: 0.65 })
    );
    checkMesh.rotation.x = -Math.PI / 2;
    checkMesh.position.y = 0.05;

    const gridMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.78 });
    for (let row = 0; row < 4; row++) {
      const side = row % 2 === 0 ? -4.5 : 4.5;
      const zOff = -8 - row * 9;
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.35), gridMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(side, 0.05, zOff);
      g.add(bar);
    }

    // 🏎️ DRIVEABLE F1 PIT LANE & INTERACTIVE PIT STOP BOXES (right beside Main Straight!)
    const pitLaneAsphalt = new THREE.Mesh(
      new THREE.PlaneGeometry(17.5, 132),
      new THREE.MeshStandardMaterial({ color: '#1e2430', roughness: 0.75 })
    );
    pitLaneAsphalt.rotation.x = -Math.PI / 2;
    pitLaneAsphalt.position.set(HALF_TRACK + 10.5, 0.04, 10);
    pitLaneAsphalt.receiveShadow = true;
    g.add(pitLaneAsphalt);

    // Pit Wall dividing Main Track & Pit Lane (with wide entry & exit openings!)
    const pitWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.25, 76),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 })
    );
    pitWall.position.set(HALF_TRACK + 2.2, 0.62, 10);
    g.add(pitWall);

    // Bright Yellow-Red Pit Entry & Exit Guides + Overhead "PIT LANE" Archway!
    const pitSignTex = createBannerTexture('F1 PIT LANE ↗', '초고속 타이어 교체 · 100% 수리 · 100% 주유', '#991b1b', '#facc15');
    const pitArch = new THREE.Mesh(
      new THREE.BoxGeometry(16, 2.8, 0.8),
      new THREE.MeshStandardMaterial({
        map: pitSignTex,
        emissiveMap: pitSignTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.7,
      })
    );
    pitArch.position.set(HALF_TRACK + 10.5, 7.6, -42);
    g.add(pitArch);
    [-7.5, 7.5].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.6, 0.6), steelMat);
      post.position.set(HALF_TRACK + 10.5 + px, 3.8, -42);
      g.add(post);
    });

    // Austin COTA Pit Building Complex (pushed back cleanly behind the drivable Pit Lane!)
    const pitBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(15, 10.5, 112),
      new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.4, metalness: 0.2 })
    );
    pitBuilding.position.set(HALF_TRACK + 26.5, 5.25, 10);
    pitBuilding.castShadow = true;

    const pitRoofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(16.4, 1.5, 114),
      new THREE.MeshStandardMaterial({ color: '#bf0a30', roughness: 0.4 })
    );
    pitRoofTrim.position.set(HALF_TRACK + 26.5, 10.7, 10);

    const bayMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      emissive: '#38bdf8',
      emissiveIntensity: 0.55,
    });
    const pitBoxLineMat = new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const crewSuitMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.5 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.5, roughness: 0.2 });
    const boomMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.5, roughness: 0.35 });

    for (let b = -28; b <= 44; b += 24) {
      // Illuminated Garage Bay Door
      const bay = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.6, 11.5), bayMat);
      bay.position.set(HALF_TRACK + 18.8, 2.3, b);
      g.add(bay);

      // Glowing Green Pit Stop Box on the Pit Lane floor!
      const pitPad = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 11.5), pitBoxLineMat);
      pitPad.rotation.x = -Math.PI / 2;
      pitPad.position.set(HALF_TRACK + 12.2, 0.07, b);
      g.add(pitPad);

      // Overhead Pneumatic Pit Boom Arm
      const boom = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.35, 0.4), boomMat);
      boom.position.set(HALF_TRACK + 15.5, 4.8, b);
      g.add(boom);

      // Pit Crew Mechanics standing ready beside the Pit Box!
      [-3.4, 0, 3.4].forEach((cz) => {
        const crew = new THREE.Group();
        crew.position.set(HALF_TRACK + 16.5, 0, b + cz);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.25, 8), crewSuitMat);
        body.position.y = 0.75;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), helmetMat);
        head.position.y = 1.56;
        crew.add(body, head);
        g.add(crew);
      });

      // Compute world position of this interactive Pit Box!
      const localPit = new THREE.Vector3(HALF_TRACK + 12.2, 0.07, b);
      localPit.applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position);
      this.pitStopZones.push({ pos: localPit, radius: 11.5 });
    }

    g.add(pL, pR, header, checkMesh, pitBuilding, pitRoofTrim);
    this.group.add(g);
  }

  /**
   * 🏭 TESLA GIGA TEXAS FACTORY (텍사스 기가팩토리 공장 + 사이버트럭 출고장!)
   */
  _buildGigaTexasFactory() {
    const idx = Math.floor(0.67 * this.sampleCount);
    const s = this.samples[idx];
    const g = new THREE.Group();
    g.position.copy(s.pos);
    g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

    const wallWhite = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.3, roughness: 0.38 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      emissive: '#0284c7',
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.15,
    });
    const solarMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.65, roughness: 0.25 });
    const redAccent = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#b91c1c', emissiveIntensity: 0.7 });
    const yardMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 });
    const steelCyber = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.2 });

    // Paved Drive-In Factory Apron connecting right to the Back Straight!
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(46, 130), yardMat);
    yard.rotation.x = -Math.PI / 2;
    yard.position.set(HALF_TRACK + 24, 0.05, 0);
    g.add(yard);

    // Colossal Giga Texas Factory Mega-Structure!
    const factory = new THREE.Mesh(new THREE.BoxGeometry(58, 22, 136), wallWhite);
    factory.position.set(HALF_TRACK + 68, 11, 0);
    factory.castShadow = true;
    g.add(factory);

    // Modern Giant Glass Facade Strip & Red Tesla Trim
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 12, 116), glassMat);
    frontGlass.position.set(HALF_TRACK + 38.8, 11, 0);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(60, 1.6, 138), redAccent);
    topTrim.position.set(HALF_TRACK + 68, 22.4, 0);
    g.add(frontGlass, topTrim);

    // Rooftop Solar Panel Array
    for (let sz = -52; sz <= 52; sz += 18) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(42, 0.4, 12), solarMat);
      panel.position.set(HALF_TRACK + 68, 23.4, sz);
      g.add(panel);
    }

    // 4 Factory Industrial Smokestacks / Cooling Silos behind the building
    const siloMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.6, roughness: 0.4 });
    [-40, -14, 14, 40].forEach((sz) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 34, 12), siloMat);
      stack.position.set(HALF_TRACK + 88, 17, sz);
      g.add(stack);
    });

    // Huge Illuminated "GIGA TEXAS FACTORY" Sign Facing the Circuit!
    const gigaTex = createBannerTexture('GIGA TEXAS FACTORY', '🏭 텍사스 사이버트럭 생산 공장 · FACTORY TUNE-UP', '#0f172a', '#ef4444');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 7.5, 58),
      new THREE.MeshStandardMaterial({
        map: gigaTex,
        emissiveMap: gigaTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.82,
      })
    );
    signBoard.position.set(HALF_TRACK + 38.2, 26.5, 0);
    g.add(signBoard);

    // Row of 5 Freshly Built Stainless-Steel Cybertrucks on Display Outside the Factory Loading Bays!
    const darkWheel = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    for (let k = -2; k <= 2; k++) {
      const ct = new THREE.Group();
      ct.position.set(HALF_TRACK + 32, 0.1, k * 14);
      ct.rotation.y = -Math.PI / 2;
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 4.9), steelCyber);
      body.position.y = 0.85;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.8, 4), steelCyber);
      roof.scale.set(1.0, 1.0, 2.3);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 1.55;
      [-1.0, 1.0].forEach((wx) => {
        [-1.5, 1.5].forEach((wz) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.35, 12), darkWheel);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(wx, 0.46, wz);
          ct.add(wh);
        });
      });
      ct.add(body, roof);
      g.add(ct);
    }

    // Glowing Cyan Factory Service Zone on the Yard!
    const zoneRing = new THREE.Mesh(
      new THREE.RingGeometry(4.5, 6.2, 28),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
    );
    zoneRing.rotation.x = -Math.PI / 2;
    zoneRing.position.set(HALF_TRACK + 20, 0.12, 0);
    g.add(zoneRing);

    const localFactory = new THREE.Vector3(HALF_TRACK + 20, 0.12, 0);
    localFactory.applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position);
    this.factoryZone = { pos: localFactory, radius: 10.5 };

    this.group.add(g);
  }

  checkPitAndFactory(playerPos) {
    if (this._pitCooldown <= 0) {
      for (const pz of this.pitStopZones) {
        if (Math.hypot(playerPos.x - pz.pos.x, playerPos.z - pz.pos.z) < pz.radius) {
          this._pitCooldown = 6.0;
          return { type: 'pitstop', pos: pz.pos };
        }
      }
    }
    if (this._factoryCooldown <= 0 && this.factoryZone) {
      if (Math.hypot(playerPos.x - this.factoryZone.pos.x, playerPos.z - this.factoryZone.pos.z) < this.factoryZone.radius) {
        this._factoryCooldown = 8.0;
        return { type: 'gigafactory', pos: this.factoryZone.pos };
      }
    }
    return null;
  }

  _buildGrandstandsFlagsAndLights() {
    const crowdTex = createCrowdTexture();
    const flagTex = createTexasFlagTexture();
    const flagMat = new THREE.MeshStandardMaterial({
      map: flagTex,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });

    const standSpots = [
      { t: 0.03, side: -1, len: 82 },
      { t: 0.19, side: 1, len: 60 }, // Turn 1 Big Red Hill Grandstand!
      { t: 0.68, side: -1, len: 66 },
      { t: 0.84, side: 1, len: 70 },
    ];

    const concreteMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.25 });
    const redStripeMat = new THREE.MeshStandardMaterial({ color: '#bf0a30', roughness: 0.4 });
    const crowdMat = new THREE.MeshStandardMaterial({ map: crowdTex, roughness: 0.8 });

    standSpots.forEach((cfg) => {
      const idx = Math.floor(cfg.t * this.sampleCount);
      const s = this.samples[idx];
      const g = new THREE.Group();
      g.position.copy(s.pos).addScaledVector(s.right, cfg.side * (HALF_TRACK + 19));
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const base = new THREE.Mesh(new THREE.BoxGeometry(16, 12, cfg.len), concreteMat);
      base.position.set(cfg.side * 4, 5.5, 0);
      const seating = new THREE.Mesh(new THREE.PlaneGeometry(cfg.len, 15), crowdMat);
      seating.position.set(-cfg.side * 3.2, 7.2, 0);
      seating.rotation.y = cfg.side > 0 ? -Math.PI / 2 : Math.PI / 2;
      seating.rotation.x = cfg.side > 0 ? 0.55 : -0.55;

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(21, 0.8, cfg.len + 4), roofMat);
      canopy.position.set(cfg.side * 2, 16.5, 0);
      canopy.rotation.z = cfg.side * 0.14;

      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, cfg.len + 4), redStripeMat);
      trim.position.set(-cfg.side * 8.2, 17.8, 0);

      g.add(base, seating, canopy, trim);
      this.group.add(g);
    });

    // Flying Texas Lone Star Flagpoles lining Turn 1 Hill & Main Straight!
    const poleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7, roughness: 0.3 });
    for (let i = 0; i < this.sampleCount; i += 28) {
      const s = this.samples[i];
      const side = (i / 28) % 2 === 0 ? -1 : 1;
      const fg = new THREE.Group();
      fg.position.copy(s.pos).addScaledVector(s.right, side * (HALF_TRACK + 7.5));

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 16, 6), poleMat);
      pole.position.y = 8;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.4), flagMat);
      flag.position.set(2.8, 14.1, 0);
      fg.add(pole, flag);
      this.group.add(fg);
      this.flagMeshes.push({ mesh: flag, phase: i * 0.4 });
    }

    // Stadium Floodlight Towers
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#fef9c3',
      emissiveIntensity: 3.0,
    });
    this.floodlightBulbs.push(bulbMat);

    for (let i = 12; i < this.sampleCount; i += 26) {
      const s = this.samples[i];
      const side = (i / 26) % 2 === 0 ? 1 : -1;
      const g = new THREE.Group();
      g.position.copy(s.pos).addScaledVector(s.right, side * (HALF_TRACK + 7.0));
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 22, 6), poleMat);
      pole.position.y = 11;
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 5.2), bulbMat);
      rack.position.set(-side * 1.4, 21.5, 0);
      rack.rotation.z = side * 0.35;

      g.add(pole, rack);
      this.group.add(g);
    }
  }

  _buildSponsorBridgesAndBoards() {
    const bridges = [
      { t: 0.22, title: 'TURN 1 • BIG RED', sub: 'AUSTIN UPHILL CREST ★', bg: '#7f1d1d', accent: '#f8fafc' },
      { t: 0.57, title: 'LONE STAR STRAIGHT', sub: 'TEXAS FULL NITRO ZONE', bg: '#002868', accent: '#ef4444' },
      { t: 0.84, title: 'AUSTIN STADIUM GP', sub: 'CIRCUIT OF TEXAS DRIFT', bg: '#1e1b4b', accent: '#f97316' },
    ];
    const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.35 });

    bridges.forEach((cfg) => {
      const idx = Math.floor(cfg.t * this.sampleCount);
      const s = this.samples[idx];
      const g = new THREE.Group();
      g.position.copy(s.pos);
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const pL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 11.5, 2.0), steelMat);
      pL.position.set(-HALF_TRACK - 3.6, 5.7, 0);
      const pR = pL.clone();
      pR.position.x = HALF_TRACK + 3.6;

      const tex = createBannerTexture(cfg.title, cfg.sub, cfg.bg, cfg.accent);
      const span = new THREE.Mesh(
        new THREE.BoxGeometry(TRACK_WIDTH + 9.0, 3.4, 2.2),
        new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: '#ffffff',
          emissiveIntensity: 0.65,
        })
      );
      span.position.set(0, 10.6, 0);

      g.add(pL, pR, span);
      this.group.add(g);
    });

    // Corner Braking Distance Markers (150, 100, 50)
    const cornerIndices = [92, 235, 368];
    const distLabels = ['150', '100', '50'];
    const distMats = distLabels.map(
      (txt) => new THREE.MeshStandardMaterial({ map: createDistanceBoardTexture(txt), roughness: 0.4 })
    );

    cornerIndices.forEach((cIdx) => {
      distMats.forEach((mat, step) => {
        const s = this.samples[(cIdx - (3 - step) * 8 + this.sampleCount) % this.sampleCount];
        const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 0.18), mat);
        board.position.copy(s.pos).addScaledVector(s.right, -(HALF_TRACK + 3.2));
        board.position.y += 1.6;
        board.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
        this.group.add(board);
      });
    });
  }

  _buildBoostPads() {
    const padTs = [0.08, 0.34, 0.55, 0.77];

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(14, 165, 233, 0.24)';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 20;
    for (let y = 70; y < 480; y += 110) {
      ctx.beginPath();
      ctx.moveTo(30, y + 62);
      ctx.lineTo(128, y);
      ctx.lineTo(226, y + 62);
      ctx.stroke();
    }
    const padTex = new THREE.CanvasTexture(c);
    padTex.wrapT = THREE.RepeatWrapping;
    this.boostPadTexture = padTex;

    const padMat = new THREE.MeshBasicMaterial({
      map: padTex,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    });

    padTs.forEach((t) => {
      const idx = Math.floor(t * this.sampleCount);
      const s = this.samples[idx];
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 15), padMat);
      pad.position.copy(s.pos);
      pad.position.y += 0.08;
      pad.rotation.order = 'YXZ';
      pad.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
      pad.rotation.x = -Math.PI / 2;
      this.group.add(pad);

      this.boostPads.push({ pos: s.pos.clone(), radius: 6.8, cooldown: 0 });
    });
  }

  _buildDestructibleProps() {
    const coneGeo = new THREE.ConeGeometry(0.45, 1.1, 8);
    const coneMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#9a3412',
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const bollardGeo = new THREE.CylinderGeometry(0.32, 0.35, 1.2, 8);
    const bollardMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      roughness: 0.45,
    });

    const spotIndices = [45, 108, 170, 232, 290, 350, 410, 468];
    spotIndices.forEach((idx, k) => {
      const side = k % 2 === 0 ? 1 : -1;
      for (let j = 0; j < 4; j++) {
        const sj = this.samples[(idx + j * 2) % this.sampleCount];
        const isBollard = j % 2 === 0;
        const mesh = new THREE.Mesh(isBollard ? bollardGeo : coneGeo, isBollard ? bollardMat : coneMat);
        const pos = sj.pos.clone().addScaledVector(sj.right, side * (HALF_TRACK - 1.1));
        pos.y += 0.58;
        mesh.position.copy(pos);
        mesh.castShadow = true;
        this.group.add(mesh);

        this.destructibles.push({
          mesh,
          originPos: pos.clone(),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          radius: 0.78,
          hit: false,
          respawnTimer: 0,
        });
      }
    });
  }

  _buildRivalRaceCars() {
    const liveries = [
      { body: '#1d4ed8', accent: '#ffffff', name: 'TEXAS BLUE GT' },
      { body: '#facc15', accent: '#111827', name: 'AUSTIN GOLD GT' },
      { body: '#22c55e', accent: '#f8fafc', name: 'EMERALD GT' },
      { body: '#f97316', accent: '#ffffff', name: 'LONGHORN ORANGE GT' },
      { body: '#f8fafc', accent: '#bf0a30', name: 'LONE STAR GT' },
    ];

    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.12 });
    const hlMat = new THREE.MeshBasicMaterial({ color: '#e0f2fe' });
    const tlMat = new THREE.MeshBasicMaterial({ color: '#ff002b' });
    const carbonMat = new THREE.MeshStandardMaterial({ color: '#181c24', roughness: 0.4 });
    const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.32, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });

    for (let i = 0; i < liveries.length; i++) {
      const liv = liveries[i];
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: liv.body,
        metalness: 0.55,
        roughness: 0.25,
        clearcoat: 0.85,
      });
      const stripeMat = new THREE.MeshStandardMaterial({ color: liv.accent, roughness: 0.35 });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.58, 4.45), bodyMat);
      chassis.position.y = 0.62;
      chassis.castShadow = true;

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.6, 4.47), stripeMat);
      stripe.position.y = 0.62;

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 1.85), glassMat);
      cabin.position.set(0, 1.12, -0.2);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 0.34), carbonMat);
      wing.position.set(0, 1.32, -2.02);
      const sL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.2), carbonMat);
      sL.position.set(-0.55, 1.1, -2.0);
      const sR = sL.clone();
      sR.position.x = 0.55;

      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.1), hlMat);
      hlL.position.set(-0.7, 0.68, 2.24);
      const hlR = hlL.clone();
      hlR.position.x = 0.7;

      const tlBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 0.1), tlMat);
      tlBar.position.set(0, 0.72, -2.24);

      g.add(chassis, stripe, cabin, wing, sL, sR, hlL, hlR, tlBar);

      [
        [-1.02, 0.39, 1.38],
        [1.02, 0.39, 1.38],
        [-1.02, 0.39, -1.36],
        [1.02, 0.39, -1.36],
      ].forEach(([wx, wy, wz]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, wy, wz);
        g.add(w);
      });

      this.group.add(g);

      this.trafficCars.push({
        mesh: g,
        t: (0.015 + i * 0.028) % 1,
        lap: 1,
        laneOffset: (i % 2 === 0 ? -1 : 1) * (3.8 + (i % 3) * 1.4),
        baseSpeed: 30 + i * 2.4,
        speed: 30 + i * 2.4,
        dir: 1,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        radius: 2.05,
        pos: new THREE.Vector3(),
      });
    }
  }

  getPlayerRacePosition(playerLap, playerTrackT) {
    const playerProgress = playerLap + playerTrackT;
    let rank = 1;
    for (const rc of this.trafficCars) {
      const rivalProgress = rc.lap + rc.t;
      if (rivalProgress > playerProgress) {
        rank++;
      }
    }
    return { rank, total: this.trafficCars.length + 1 };
  }

  update(dt, elapsed, playerPos) {
    if (this._pitCooldown > 0) this._pitCooldown = Math.max(0, this._pitCooldown - dt);
    if (this._factoryCooldown > 0) this._factoryCooldown = Math.max(0, this._factoryCooldown - dt);
    if (playerPos && this.sunLight) {
      const sunOffset =
        this.timeMode === 'sunset'
          ? new THREE.Vector3(-175, 88, -90)
          : this.timeMode === 'night'
            ? new THREE.Vector3(105, 160, 80)
            : new THREE.Vector3(135, 195, 100);
      this.sunLight.position.copy(playerPos).add(sunOffset);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }

    if (this.boostPadTexture) {
      this.boostPadTexture.offset.y = -(elapsed * 2.0) % 1;
    }

    // Gentle Texas wind waving flags
    for (const f of this.flagMeshes) {
      f.mesh.rotation.y = Math.sin(elapsed * 3.2 + f.phase) * 0.25;
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }

    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }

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

    for (const rc of this.trafficCars) {
      if (rc.knockTimer > 0) {
        rc.knockTimer -= dt;
        rc.mesh.position.addScaledVector(rc.knockVel, dt);
        rc.knockVel.multiplyScalar(Math.pow(0.28, dt));
        rc.mesh.rotation.y += rc.knockSpin * dt;
        rc.knockSpin *= Math.pow(0.2, dt);
        rc.pos.copy(rc.mesh.position);
      } else {
        const idx = Math.floor(rc.t * this.sampleCount) % this.sampleCount;
        const lookAhead = this.samples[(idx + 12) % this.sampleCount];
        const curr = this.samples[idx];
        const cornerSharpness = Math.max(0, 1 - curr.tangent.dot(lookAhead.tangent));
        const targetSpd = rc.baseSpeed * Math.max(0.62, 1 - cornerSharpness * 3.2);
        rc.speed = THREE.MathUtils.lerp(rc.speed, targetSpd, Math.min(1, dt * 3));

        const prevT = rc.t;
        rc.t = (rc.t + (rc.speed * dt) / this.totalLength) % 1;
        if (prevT > 0.85 && rc.t < 0.15) {
          rc.lap += 1;
        }

        const nextIdx = (idx + 1) % this.sampleCount;
        const frac = rc.t * this.sampleCount - idx;
        const s0 = this.samples[idx];
        const s1 = this.samples[nextIdx];

        const p = new THREE.Vector3().lerpVectors(s0.pos, s1.pos, frac);
        const r = new THREE.Vector3().lerpVectors(s0.right, s1.right, frac).normalize();
        const tan = new THREE.Vector3().lerpVectors(s0.tangent, s1.tangent, frac).normalize();

        const dynamicLane = rc.laneOffset + Math.sin(elapsed * 0.45 + rc.baseSpeed) * 1.4;
        p.addScaledVector(r, dynamicLane);
        rc.mesh.position.copy(p);

        const yaw = Math.atan2(tan.x, tan.z) + cornerSharpness * 0.8;
        rc.mesh.rotation.set(0, yaw, 0);
        rc.pos.copy(p);
      }
    }
  }
}

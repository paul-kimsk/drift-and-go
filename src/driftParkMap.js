import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const PARK_HALF_SIZE = 128; // 256m x 256m open Drift Park & Parking Plaza!

function createPlazaAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#252a33';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 16000; i++) {
    const v = 30 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Subtle concrete expansion grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  for (let p = 0; p < 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = 8;
  return tex;
}

function createParkingBayTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#20252e';
  ctx.fillRect(0, 0, 512, 256);

  // Crisp white painted parking bay stalls (8 stalls per strip!)
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 10, 504, 236);

  const bays = 8;
  const bayW = 504 / bays;
  for (let i = 1; i < bays; i++) {
    const x = 4 + i * bayW;
    ctx.beginPath();
    ctx.moveTo(x, 10);
    ctx.lineTo(x, 246);
    ctx.stroke();
  }

  // Yellow wheel-stop curbs + 'P' markings
  ctx.fillStyle = '#facc15';
  for (let i = 0; i < bays; i++) {
    const cx = 4 + (i + 0.5) * bayW;
    ctx.fillRect(cx - 18, 224, 36, 10);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.35)';
    ctx.font = '900 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P', cx, 115);
    ctx.fillStyle = '#facc15';
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createSignTexture(title, sub, bg, border) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 66);
  ctx.fillStyle = border;
  ctx.font = '700 26px sans-serif';
  ctx.fillText(sub, 256, 120);
  return new THREE.CanvasTexture(c);
}

function createJumpRampTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 40; y < 490; y += 78) {
    ctx.strokeStyle = y % 156 === 40 ? '#ec4899' : '#38bdf8';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(26, y + 48);
    ctx.lineTo(128, y);
    ctx.lineTo(230, y + 48);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

export class DriftParkMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.arenaHalfSize = PARK_HALF_SIZE - 4;
    this.halfRoad = PARK_HALF_SIZE;
    this.totalLength = 1000;

    // Starting spawn spot facing the center drift park & parking lot
    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(-42, 0.2, 62),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🎡 드리프트 공원 & 대형 주차장',
        zoneSub: 'DRIFT PARK PLAZA & PARKING ZONE',
        routeNo: 'PARK',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = []; // Parked cars + cruising parking cars!
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.lampBulbs = [];
    this.fountainRings = [];

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildPlazaGroundAndWalls();
    this._buildDriftParkZones();
    this._buildParkingLotAndParkedCars();
    this._buildConvenienceStore();
    this._buildStuntRampsAndBoostPads();
    this._buildExitPortals();
    this._buildDestructibleCones();

    this.setTimeOfDay('sunset');
  }

  _buildConvenienceStore() {
    // 3D 24시 편의점 right inside Drift Park Plaza (walk up as Sans or drive right up!)
    const store = createConvenienceStoreMesh('🏪 공원 24시 편의점');
    store.group.position.set(16, 0.2, 56);
    store.group.rotation.y = -Math.PI * 0.38;
    this.group.add(store.group);

    this.storeCoins.push(store.floatingCoin);
    const padPos = new THREE.Vector3(8.5, 0.2, 59);
    this.storeZones.push({ pos: padPos, radius: 14, name: '🏪 공원 24시 편의점' });
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  getClosestRoadSample(worldPos) {
    let zoneName = '🎡 드리프트 공원 광장 · 자유 드리프트';
    let zoneSub = 'DRIFT PARK ARENA • PRESS [F] TO WALK';
    let routeNo = 'PARK';

    if (worldPos.x > 26) {
      zoneName = '🅿️ 대형 주차장 · 주차된 차량 존';
      zoneSub = 'PARKING LOT ZONE • PARK OR WALK AROUND [F]';
      routeNo = 'P';
    } else if (Math.hypot(worldPos.x + 36, worldPos.z + 10) < 42) {
      zoneName = '🍩 도넛 드리프트 서클 · 공원 분수대';
      zoneSub = 'DONUT DRIFT RING • FOUNTAIN PLAZA';
      routeNo = 'DRFT';
    }

    // Check proximity to any of the 3 glowing Exit Portals!
    let activeExit = null;
    for (const p of this.portals) {
      const dist = Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z);
      if (dist < 11.5) {
        activeExit = p;
        zoneName = `🌀 나가는 포털 · ${p.labelKr}`;
        zoneSub = 'ENTER PORTAL TO WARP';
        routeNo = 'EXIT';
        break;
      }
    }

    return {
      index: 0,
      t: 0,
      center: new THREE.Vector3(0, 0.2, 0),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: 0.2,
      lateral: 0,
      arenaHalf: this.arenaHalfSize,
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(1800, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#141b3a') },
        midColor: { value: new THREE.Color('#8c354a') },
        horizonColor: { value: new THREE.Color('#ff8f4a') },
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
          if (h < 0.18) {
            col = mix(horizonColor, midColor, clamp(h / 0.18, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.18) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fde68a', '#1e293b', 0.92);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.38);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#ffb870', 2.3);
    this.sunLight.position.set(-160, 130, -120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 750;
    const d = 145;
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
      u.topColor.value.set('#141b3a');
      u.midColor.value.set('#8c354a');
      u.horizonColor.value.set('#ff8f4a');
      this.scene.fog = new THREE.FogExp2('#3d243b', 0.00075);
      this.sunLight.color.set('#ffaa64');
      this.sunLight.intensity = 2.3;
      this.hemiLight.color.set('#ffbf86');
      this.hemiLight.groundColor.set('#1f2937');
      this.hemiLight.intensity = 0.9;
      this.lampBulbs.forEach((m) => (m.emissiveIntensity = 2.8));
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#070d1f', 0.00105);
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 1.05;
      this.hemiLight.color.set('#60a5fa');
      this.hemiLight.groundColor.set('#0f172a');
      this.hemiLight.intensity = 0.72;
      this.lampBulbs.forEach((m) => (m.emissiveIntensity = 4.6));
    } else {
      u.topColor.value.set('#1d4ed8');
      u.midColor.value.set('#60a5fa');
      u.horizonColor.value.set('#dbeafe');
      this.scene.fog = new THREE.FogExp2('#bfdbfe', 0.00042);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.7;
      this.hemiLight.color.set('#e0f2fe');
      this.hemiLight.groundColor.set('#334155');
      this.hemiLight.intensity = 1.1;
      this.lampBulbs.forEach((m) => (m.emissiveIntensity = 0.3));
    }
  }

  _buildPlazaGroundAndWalls() {
    // Surrounding lush green park hills outside the arena
    const outerGrass = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 2400),
      new THREE.MeshStandardMaterial({ color: '#244a32', roughness: 0.95 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.1;
    this.group.add(outerGrass);

    // Main 256m x 256m subdivided smooth Drift Park & Parking Asphalt Deck (deformable by nuclear craters!)
    this.plazaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(PARK_HALF_SIZE * 2, PARK_HALF_SIZE * 2, 84, 84),
      new THREE.MeshStandardMaterial({ map: createPlazaAsphaltTexture(), roughness: 0.68, metalness: 0.08 })
    );
    this.plazaMesh.rotation.x = -Math.PI / 2;
    this.plazaMesh.position.y = 0.2;
    this.plazaMesh.receiveShadow = true;
    this.group.add(this.plazaMesh);

    // Colorful perimeter Drift Arena Concrete Walls + Neon Strip
    const wallMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.75 });
    const neonMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 2.2,
    });
    this.lampBulbs.push(neonMat);

    const S = PARK_HALF_SIZE;
    [
      [0, -S, S * 2, 1.8],
      [0, S, S * 2, 1.8],
      [-S, 0, 1.8, S * 2],
      [S, 0, 1.8, S * 2],
    ].forEach(([wx, wz, ww, wd]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 2.2, wd), wallMat);
      wall.position.set(wx, 1.1, wz);
      this.group.add(wall);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(ww > 10 ? ww : 0.35, 0.25, wd > 10 ? wd : 0.35), neonMat);
      trim.position.set(wx, 2.3, wz);
      this.group.add(trim);
    });

    // Surrounding Park Trees & Modern Skyline Silhouette
    const trunkGeo = new THREE.CylinderGeometry(0.45, 0.6, 4.2, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.9 });
    const leafGeo = new THREE.DodecahedronGeometry(3.2, 0);
    const greenLeaf = new THREE.MeshStandardMaterial({ color: '#2d6a4f', roughness: 0.85 });
    const sakuraLeaf = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.85 });

    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2;
      const dist = S + 16 + (i % 3) * 14;
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * dist;
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 2.1;
      const crown = new THREE.Mesh(leafGeo, i % 4 === 0 ? sakuraLeaf : greenLeaf);
      crown.position.y = 5.5;
      tg.add(trunk, crown);
      this.group.add(tg);
    }
  }

  _buildDriftParkZones() {
    // 1. Central Donut Drift Circle with Illuminated Park Fountain Monument (West-Center: x = -36, z = -10)
    const cx = -36;
    const cz = -10;

    // Painted Red/White/Blue Donut Drift Target Rings on asphalt
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(22, 24.2, 48),
      new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide })
    );
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.set(cx, 0.24, cz);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(33, 34.4, 48),
      new THREE.MeshBasicMaterial({ color: '#f8fafc', side: THREE.DoubleSide })
    );
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.set(cx, 0.24, cz);
    this.group.add(ring1, ring2);

    // Central Park Grass Island + Glowing Fountain Pool (nice to walk around on foot too!)
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11.8, 0.7, 24),
      new THREE.MeshStandardMaterial({ color: '#2d6a4f', roughness: 0.9 })
    );
    island.position.set(cx, 0.35, cz);

    const pool = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.2, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9, roughness: 0.15 })
    );
    pool.position.set(cx, 0.55, cz);

    // Swirling fountain water ring
    const fRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.35, 8, 24),
      new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 2.2 })
    );
    fRing.rotation.x = Math.PI / 2;
    fRing.position.set(cx, 2.2, cz);
    this.fountainRings.push(fRing);

    const centerSpire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 1.3, 6.5, 12),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7, roughness: 0.25 })
    );
    centerSpire.position.set(cx, 3.6, cz);

    this.group.add(island, pool, fRing, centerSpire);

    // Park Wooden Benches & Ornamental Sakura Trees around the park promenade (West & South-West)
    const benchWood = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 });
    const benchLeg = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5 });
    const sakuraMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.9 });

    [
      [-92, -62],
      [-92, -14],
      [-92, 34],
      [-52, -88],
      [2, -88],
    ].forEach(([px, pz]) => {
      // Raised green planter + sakura tree + park bench
      const planter = new THREE.Mesh(
        new THREE.BoxGeometry(9, 0.65, 9),
        new THREE.MeshStandardMaterial({ color: '#274d31', roughness: 0.9 })
      );
      planter.position.set(px, 0.32, pz);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.48, 3.6, 6), trunkMat);
      trunk.position.set(px, 2.1, pz);
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(3.1, 0), sakuraMat);
      canopy.position.set(px, 5.2, pz);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 1.0), benchWood);
      bench.position.set(px, 0.72, pz + 6.0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.7), benchLeg);
      leg.position.set(px, 0.35, pz + 6.0);

      this.group.add(planter, trunk, canopy, bench, leg);
    });

    // Overhead Glowing "DRIFT PARK" Welcome Sign
    const parkSignTex = createSignTexture('🎡 DRIFT PARK PLAZA', '자유 드리프트 공원 • [F] 차에서 내리기', '#0f172a', '#ec4899');
    const parkSign = new THREE.Mesh(
      new THREE.BoxGeometry(16, 4.2, 0.6),
      new THREE.MeshStandardMaterial({ map: parkSignTex, emissiveMap: parkSignTex, emissive: '#ffffff', emissiveIntensity: 0.85 })
    );
    parkSign.position.set(cx, 10.2, cz - 46);
    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65, roughness: 0.35 });
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 10, 8), poleMat);
    pL.position.set(cx - 7.5, 5, cz - 46);
    const pR = pL.clone();
    pR.position.x = cx + 7.5;
    this.group.add(parkSign, pL, pR);

    // Park Tall Lamp Posts
    const bulbMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 2.8 });
    this.lampBulbs.push(bulbMat);
    [
      [-76, -76], [-76, 56], [10, -76], [10, 56], [85, -76], [85, 56],
    ].forEach(([lx, lz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 12, 6), poleMat);
      pole.position.set(lx, 6, lz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 2.4), bulbMat);
      head.position.set(lx, 12.1, lz);
      this.group.add(pole, head);
    });
  }

  _createParkedVehicleMesh(type, colorHex) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.55,
      roughness: 0.28,
      clearcoat: 0.78,
    });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.14 });
    const hlMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    const tlMat = new THREE.MeshBasicMaterial({ color: '#ff1e42' });
    const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.3, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });

    if (type === 'suv') {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.8, 4.6), bodyMat);
      lower.position.y = 0.7;
      lower.castShadow = true;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.7, 3.0), glassMat);
      upper.position.set(0, 1.4, -0.2);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 2.8), bodyMat);
      roof.position.set(0, 1.78, -0.2);
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.1), hlMat);
      hlL.position.set(-0.68, 0.76, 2.31);
      const hlR = hlL.clone();
      hlR.position.x = 0.68;
      const tlBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 0.1), tlMat);
      tlBar.position.set(0, 0.8, -2.31);
      g.add(lower, upper, roof, hlL, hlR, tlBar);
    } else {
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.62, 4.4), bodyMat);
      chassis.position.y = 0.58;
      chassis.castShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.52, 2.1), glassMat);
      cabin.position.set(0, 1.14, -0.15);
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.1), hlMat);
      hlL.position.set(-0.68, 0.64, 2.21);
      const hlR = hlL.clone();
      hlR.position.x = 0.68;
      const tlBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.1), tlMat);
      tlBar.position.set(0, 0.68, -2.21);
      g.add(chassis, cabin, hlL, hlR, tlBar);
    }

    [1.36, -1.36].forEach((wz) => {
      [-0.98, 0.98].forEach((wx) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, 0.39, wz);
        g.add(w);
      });
    });

    return g;
  }

  _buildParkingLotAndParkedCars() {
    // Large Multi-Row Parking Lot on East Half (x = +34 .. +106, z = -76 .. +68)
    const bayTex = createParkingBayTexture();
    const bayMat = new THREE.MeshStandardMaterial({ map: bayTex, roughness: 0.72 });

    // Overhead Glowing Parking Lot Entrance Arch
    const signTex = createSignTexture('🅿️ PARKING LOT · 주차장', '주차된 차량 존 · 빈칸에 드리프트 주차 도전!', '#002868', '#38bdf8');
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(16, 4.0, 0.6),
      new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 0.9 })
    );
    signMesh.position.set(70, 9.2, 68);
    const poleMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.6, roughness: 0.35 });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 9.2, 8), poleMat);
    p1.position.set(62.5, 4.6, 68);
    const p2 = p1.clone();
    p2.position.x = 77.5;
    this.group.add(signMesh, p1, p2);

    // 4 Rows of Parking Bays (each strip holds 8 parking stalls!)
    const rowZs = [-56, -24, 8, 40];
    const rowWidth = 56;
    const rowDepth = 11.5;
    const rowCenterX = 72;

    const carColors = [
      '#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7',
      '#f97316', '#ec4899', '#14b8a6', '#84cc16', '#3b82f6',
      '#f43f5e', '#06b6d4', '#f8fafc', '#fbbf24', '#fb7185',
    ];

    let carCounter = 0;
    rowZs.forEach((rz, rowIdx) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(rowWidth, rowDepth), bayMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(rowCenterX, 0.25, rz);
      strip.receiveShadow = true;
      this.group.add(strip);

      // Populate stalls with parked cars, leaving inviting empty bays to drift-park into!
      const stallCount = 8;
      const stallW = rowWidth / stallCount;
      for (let s = 0; s < stallCount; s++) {
        // Leave ~35% of stalls empty so player can drift-park cleanly!
        if ((rowIdx + s) % 3 === 1) continue;

        const sx = rowCenterX - rowWidth / 2 + (s + 0.5) * stallW;
        const type = carCounter % 3 === 0 ? 'suv' : 'sedan';
        const col = carColors[carCounter % carColors.length];
        const mesh = this._createParkedVehicleMesh(type, col);
        const facingYaw = rowIdx % 2 === 0 ? 0 : Math.PI;
        mesh.position.set(sx, 0.2, rz);
        mesh.rotation.y = facingYaw;
        this.group.add(mesh);

        // Register in trafficCars (speed = 0) so crashing into parked cars knocks them realistically & damages your car!
        this.trafficCars.push({
          mesh,
          type,
          isParked: true,
          originPos: new THREE.Vector3(sx, 0.2, rz),
          originYaw: facingYaw,
          dir: 1,
          speed: 0,
          radius: 2.05,
          halfLen: 2.25,
          knockVel: new THREE.Vector3(),
          knockSpin: 0,
          knockTimer: 0,
          pos: new THREE.Vector3(sx, 0.2, rz),
        });
        carCounter++;
      }
    });

    // 2 Slowly Cruising Parking Cars looping around the Parking Lot perimeter aisle!
    [0, 1].forEach((k) => {
      const mesh = this._createParkedVehicleMesh('sedan', k === 0 ? '#06b6d4' : '#fbbf24');
      this.group.add(mesh);
      this.trafficCars.push({
        mesh,
        type: 'sedan',
        isParkingCruiser: true,
        cruiserAngle: k * Math.PI,
        dir: 1,
        speed: 9.5,
        radius: 2.05,
        halfLen: 2.25,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        pos: new THREE.Vector3(34, 0.2, 0),
      });
    });
  }

  _buildStuntRampsAndBoostPads() {
    // 1 Arena Stunt Jump Ramp near North-Center (launches toward +Z across Drift Park!)
    const rampTex = createJumpRampTexture();
    const rampW = 10;
    const rampLen = 22;
    const rampH = 4.4;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(rampLen, 0);
    shape.lineTo(rampLen, rampH);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: rampW, bevelEnabled: false });
    geo.rotateY(-Math.PI / 2);
    geo.translate(rampW / 2, 0, -rampLen / 2);

    const g = new THREE.Group();
    g.position.set(14, 0.2, -32);
    const wedge = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));
    const hyp = Math.hypot(rampLen, rampH);
    const slope = Math.atan2(rampH, rampLen);
    const deck = new THREE.Mesh(
      new THREE.PlaneGeometry(rampW, hyp),
      new THREE.MeshStandardMaterial({ map: rampTex, emissiveMap: rampTex, emissive: '#ffffff', emissiveIntensity: 0.7 })
    );
    deck.rotation.x = -Math.PI / 2 + slope;
    deck.position.set(0, rampH / 2 + 0.04, 0);
    g.add(wedge, deck);
    this.group.add(g);

    this.jumpRamps.push({
      x: 14,
      zStart: -32 - rampLen / 2,
      zEnd: -32 + rampLen / 2,
      halfW: rampW / 2 + 0.5,
      length: rampLen,
      height: rampH,
    });

    // Ground nitro boost pads removed per user request
  }

  _buildExitPortals() {
    // 3 Glowing Swirling Exit Portals placed along the perimeter walls of the Drift Park!
    const configs = [
      {
        pos: new THREE.Vector3(-106, 0.2, -96),
        rotY: Math.PI * 0.25,
        type: 'seoul',
        labelKr: '서울 한강도로',
        titleKr: '🌀 나가는 포털 → 서울 한강도로',
        subtitleEn: 'PORTAL TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#a855f7',
      },
      {
        pos: new THREE.Vector3(0, 0.2, 108),
        rotY: 0,
        type: 'highway',
        labelKr: '6차선 직선 고속도로',
        titleKr: '🌀 나가는 포털 → 6차선 고속도로',
        subtitleEn: 'PORTAL TO ENDLESS HIGHWAY',
        primaryColor: '#22c55e',
        secondaryColor: '#38bdf8',
      },
      {
        pos: new THREE.Vector3(106, 0.2, -96),
        rotY: -Math.PI * 0.25,
        type: 'racetrack',
        labelKr: '미국 텍사스 GP 서킷',
        titleKr: '🌀 나가는 포털 → 텍사스 GP 서킷',
        subtitleEn: 'PORTAL TO TEXAS GP CIRCUIT',
        primaryColor: '#facc15',
        secondaryColor: '#ec4899',
      },
    ];

    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 4.8,
      });
      portal.group.position.copy(cfg.pos);
      portal.group.rotation.y = cfg.rotY;
      this.group.add(portal.group);

      this.portals.push({
        pos: cfg.pos.clone(),
        type: cfg.type,
        labelKr: cfg.labelKr,
        primaryColor: cfg.primaryColor,
        cooldown: 0,
        portal,
      });
    });
  }

  _buildDestructibleCones() {
    const coneGeo = new THREE.ConeGeometry(0.45, 1.1, 8);
    const coneMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#9a3412', emissiveIntensity: 0.4 });
    // Ring of drift cones around the central donut zone!
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cx = -36 + Math.cos(a) * 28.5;
      const cz = -10 + Math.sin(a) * 28.5;
      const mesh = new THREE.Mesh(coneGeo, coneMat);
      mesh.position.set(cx, 0.75, cz);
      mesh.castShadow = true;
      this.group.add(mesh);

      this.destructibles.push({
        mesh,
        originPos: new THREE.Vector3(cx, 0.75, cz),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        radius: 0.75,
        hit: false,
        respawnTimer: 0,
      });
    }
  }

  update(dt, elapsed, playerPos) {
    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x - 120, 125, playerPos.z - 90);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }

    for (const r of this.fountainRings) {
      r.rotation.z = elapsed * 1.8;
      r.position.y = 2.0 + Math.sin(elapsed * 3.2) * 0.35;
    }

    for (const c of this.storeCoins) {
      c.rotation.y = elapsed * 2.6;
      c.position.y = 3.2 + Math.sin(elapsed * 3.4) * 0.35;
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }

    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }

    // Update destructible drift cones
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

    // Update parked cars (when knocked!) & cruising parking lot cars
    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.22, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.knockSpin *= Math.pow(0.18, dt);
        tc.pos.copy(tc.mesh.position);
      } else if (tc.isParkingCruiser) {
        // Slowly cruise around the parking lot perimeter lane!
        tc.cruiserAngle += dt * 0.22;
        const rx = 72 + Math.cos(tc.cruiserAngle) * 40;
        const rz = -8 + Math.sin(tc.cruiserAngle) * 76;
        const nextX = 72 + Math.cos(tc.cruiserAngle + 0.05) * 40;
        const nextZ = -8 + Math.sin(tc.cruiserAngle + 0.05) * 76;
        tc.mesh.position.set(rx, 0.2, rz);
        tc.mesh.rotation.y = Math.atan2(nextX - rx, nextZ - rz);
        tc.pos.copy(tc.mesh.position);
      }
    }
  }
}

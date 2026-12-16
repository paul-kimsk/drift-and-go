import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const MONSTER_PARK_HALF = 230; // 460m x 460m Outdoor Monster Truck Festival Park!

function createParkDirtTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#78502b';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.35 ? '#654020' : r < 0.7 ? '#8c5e34' : '#9c6d40';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);
  return tex;
}

function createBannerTex(title, subtitle, bg = '#1e1b4b', accent = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 60);
  ctx.fillStyle = accent;
  ctx.font = '700 24px sans-serif';
  ctx.fillText(subtitle, 256, 116);
  return new THREE.CanvasTexture(c);
}

/**
 * 🏆 OUTDOOR MONSTER TRUCK FESTIVAL PARK (몬스터 트럭 페스티벌 파크!)
 * - 6 Live AI Rival Monster Trucks (Giant 80" spinning tires, lifted frames, vibrant liveries!) cruising & rallying!
 * - 8 Driving Everyday AI Cars + 10 Parked Crushable Cars & School Buses!
 * - Giant Dirt Hills, Jump Ramps, 360° Backflip Launchers, Repair Tent & Portals!
 */
export class MonsterParkMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMonsterArena = true;
    this.arenaHalfSize = MONSTER_PARK_HALF - 10;
    this.halfRoad = MONSTER_PARK_HALF;
    this.totalLength = 1500;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 95),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏆 몬스터 트럭 페스티벌 파크 (다른 몬스터 트럭 & 일반차 출동!)',
        zoneSub: 'MONSTER TRUCK FESTIVAL PARK • RIVAL MONSTER TRUCKS + CARS + JUMPS',
        routeNo: 'MTF',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.rivalMonsterTrucks = [];
    this.roamingCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildParkTerrainAndDecor();
    this._buildRampsAndCrushZones();
    this._buildRivalMonsterTrucks();
    this._buildOtherCarsAndBuses();
    this._buildPortals();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  getTerrainHeightAt(x, z) {
    let h = 0.22;
    // 3 Sculpted Dirt Festival Mounds for wild monster truck airtime!
    const mounds = [
      { cx: -75, cz: -45, r: 30, peak: 5.2 },
      { cx: 78, cz: -35, r: 32, peak: 5.8 },
      { cx: 0, cz: -105, r: 36, peak: 6.4 },
    ];
    for (const m of mounds) {
      const d = Math.hypot(x - m.cx, z - m.cz);
      if (d < m.r) {
        const u = 1 - d / m.r;
        h = Math.max(h, 0.22 + Math.sin(u * Math.PI * 0.5) * m.peak);
      }
    }
    return h;
  }

  getClosestRoadSample(worldPos) {
    const h = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '🏆 몬스터 트럭 페스티벌 파크 · 중앙 광장';
    let zoneSub = '라이벌 몬스터 트럭 6대 + 일반 자동차 18대 함께 주행 & 점프!';
    let routeNo = 'MTF';

    if (worldPos.z < -65) {
      zoneName = '🏔️ 메가 더트 힐 & 몬스터 랠리 코스';
      zoneSub = 'GIANT DIRT MOUNDS & MONSTER RALLY COURSE';
      routeNo = 'HILL';
    } else if (worldPos.x > 60) {
      zoneName = '💥 자동차 압살 존 & 백플립 점프대';
      zoneSub = 'CAR CRUSH ZONE & 360° BACKFLIP LAUNCHERS';
      routeNo = 'CRUSH';
    } else if (worldPos.x < -60) {
      zoneName = '🛻 라이벌 몬스터 트럭 전시장 & 주행장';
      zoneSub = 'RIVAL MONSTER TRUCK SHOWCASE & DIRT TRACK';
      routeNo = 'SHOW';
    }

    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 11) {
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
      arenaHalf: this.arenaHalfSize,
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
        topColor: { value: new THREE.Color('#0c4a6e') },
        midColor: { value: new THREE.Color('#c2410c') },
        horizonColor: { value: new THREE.Color('#fde047') },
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

    this.hemiLight = new THREE.HemisphereLight('#fef3c7', '#451a03', 1.1);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#fff7ed', 0.45);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.45);
    this.sunLight.position.set(130, 200, 110);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -190;
    this.sunLight.shadow.camera.right = 190;
    this.sunLight.shadow.camera.top = 190;
    this.sunLight.shadow.camera.bottom = -190;
    this.sunLight.shadow.camera.far = 650;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#1e1b4b');
      u.horizonColor.value.set('#312e81');
      this.sunLight.intensity = 1.1;
      this.sunLight.color.set('#93c5fd');
      this.hemiLight.intensity = 0.65;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.intensity = 2.6;
      this.sunLight.color.set('#ffffff');
      this.hemiLight.intensity = 1.25;
    } else {
      u.topColor.value.set('#0c4a6e');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fde047');
      this.sunLight.intensity = 2.4;
      this.sunLight.color.set('#fde68a');
      this.hemiLight.intensity = 1.05;
    }
  }

  _buildParkTerrainAndDecor() {
    // Subdivided Outdoor Dirt Park Ground sculpted with the 3 giant hills!
    const geo = new THREE.PlaneGeometry(520, 520, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this.getTerrainHeightAt(x, z) - 0.02);
    }
    geo.computeVertexNormals();
    const ground = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: createParkDirtTex(), roughness: 0.94 })
    );
    ground.receiveShadow = true;
    this.group.add(ground);

    // Outer Asphalt Festival Ring Road where everyday cars cruise around the park!
    const roadMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.78 });
    const ringOuter = new THREE.Mesh(new THREE.RingGeometry(158, 182, 48), roadMat);
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.y = 0.25;
    this.group.add(ringOuter);

    // Giant Entrance Festival Archway Sign!
    const archMat = new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.4, roughness: 0.35 });
    [-16, 16].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(2.4, 15, 2.4), archMat);
      pil.position.set(px, 7.5, 42);
      this.group.add(pil);
    });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(36, 6.2, 1.4),
      new THREE.MeshBasicMaterial({
        map: createBannerTex('🏆 MONSTER TRUCK FESTIVAL', '다른 몬스터 트럭 & 자동차들과 함께 달리는 파크!', '#7f1d1d', '#facc15'),
      })
    );
    sign.position.set(0, 14.5, 42);
    this.group.add(sign);

    // Surrounding Festival Grandstands & Colorful Banners around Perimeter
    const standMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45 });
    [
      { x: 0, z: -212, rot: 0, w: 120 },
      { x: -212, z: 0, rot: Math.PI / 2, w: 120 },
      { x: 212, z: 0, rot: -Math.PI / 2, w: 120 },
    ].forEach((st) => {
      const g = new THREE.Group();
      g.position.set(st.x, 0, st.z);
      g.rotation.y = st.rot;
      const base = new THREE.Mesh(new THREE.BoxGeometry(st.w, 12, 16), standMat);
      base.position.y = 6;
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(st.w + 4, 1.4, 20), roofMat);
      canopy.position.y = 13.5;
      g.add(base, canopy);
      this.group.add(g);
    });
  }

  _buildRampsAndCrushZones() {
    const rampConfigs = [
      { x: -32, zStart: -22, length: 18, width: 12, height: 5.5, color: '#f97316', isBackflip: false },
      { x: 32, zStart: -22, length: 18, width: 12, height: 5.5, color: '#38bdf8', isBackflip: false },
      { x: 96, zStart: 12, length: 16, width: 13, height: 6.8, color: '#ef4444', isBackflip: true },
      { x: -96, zStart: 12, length: 16, width: 13, height: 6.8, color: '#22c55e', isBackflip: true },
    ];
    rampConfigs.forEach((rc) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(rc.length, 0);
      shape.lineTo(rc.length, rc.height);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: rc.width, bevelEnabled: false });
      geo.translate(0, 0, -rc.width / 2);
      geo.rotateY(-Math.PI / 2);
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: rc.color, roughness: 0.6, metalness: 0.2 })
      );
      mesh.position.set(rc.x, 0.22, rc.zStart);
      mesh.castShadow = true;
      this.group.add(mesh);
      this.jumpRamps.push({
        x: rc.x,
        halfW: rc.width / 2,
        zStart: rc.zStart,
        zEnd: rc.zStart + rc.length,
        length: rc.length,
        height: rc.height,
        isBackflip: rc.isBackflip,
      });
    });
  }

  _createMonsterTruckMesh(bodyColor, accentColor) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.55, roughness: 0.28 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.35, metalness: 0.5 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.12 });
    const rimMat = new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.85, roughness: 0.2 });

    // Heavy Lifted Chassis Frame + 4 Colored Suspension Struts
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 4.5), darkMat);
    frame.position.y = 1.48;
    g.add(frame);
    [[-1.3, 1.65], [1.3, 1.65], [-1.3, -1.65], [1.3, -1.65]].forEach(([sx, sz]) => {
      const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.2, 8), accentMat);
      shock.position.set(sx, 1.65, sz);
      g.add(shock);
    });

    // Muscular Pickup Monster Truck Body + Cab + Rollbar + Roof Spotlights!
    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.82, 5.1), bodyMat);
    lower.position.y = 2.28;
    lower.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.85, 2.2), bodyMat);
    cab.position.set(0, 3.05, 0.35);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.65, 0.15), glassMat);
    wind.position.set(0, 3.08, 1.48);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 5.15), accentMat);
    stripe.position.set(0, 2.32, 0);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 0.14), accentMat);
    grille.position.set(0, 2.25, 2.58);
    g.add(lower, cab, wind, stripe, grille);

    // 4 GIANT 80" Monster Truck Tires!
    const wheelMeshes = [];
    const tireGeo = new THREE.CylinderGeometry(1.18, 1.18, 0.94, 18);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.98, 14);
    rimGeo.rotateZ(Math.PI / 2);
    [[-1.75, 1.85], [1.75, 1.85], [-1.75, -1.85], [1.75, -1.85]].forEach(([wx, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, 1.18, wz);
      wg.add(new THREE.Mesh(tireGeo, darkMat), new THREE.Mesh(rimGeo, rimMat));
      g.add(wg);
      wheelMeshes.push(wg);
    });

    return { group: g, wheels: wheelMeshes };
  }

  _buildRivalMonsterTrucks() {
    // 6 Awesome Rival Monster Trucks (Grave Digger Green, Dragon Red, Megalodon Shark Blue, Gold Thunder, Purple Titan, Orange Crusher!)
    const configs = [
      { body: '#16a34a', accent: '#a855f7', radius: 112, speed: 0.26, phase: 0.0, cx: 0, cz: -10 },
      { body: '#dc2626', accent: '#facc15', radius: 124, speed: -0.24, phase: 1.1, cx: 0, cz: -10 },
      { body: '#0284c7', accent: '#38bdf8', radius: 98, speed: 0.29, phase: 2.2, cx: 0, cz: -10 },
      { body: '#eab308', accent: '#ef4444', radius: 136, speed: 0.22, phase: 3.3, cx: 0, cz: -10 },
      { body: '#7c3aed', accent: '#22d3ee', radius: 85, speed: -0.31, phase: 4.4, cx: 0, cz: -10 },
      { body: '#ea580c', accent: '#fef08a', radius: 146, speed: -0.2, phase: 5.5, cx: 0, cz: -10 },
    ];
    configs.forEach((cfg) => {
      const mt = this._createMonsterTruckMesh(cfg.body, cfg.accent);
      this.group.add(mt.group);
      const tc = {
        mesh: mt.group,
        pos: mt.group.position.clone(),
        radius: 3.8,
        halfLen: 3.2,
        isRivalMonsterTruck: true,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: 1,
        speed: 0,
      };
      this.trafficCars.push(tc);
      this.rivalMonsterTrucks.push({ ...cfg, group: mt.group, wheels: mt.wheels, trafficRef: tc });
    });

    // Plus 2 Display Monster Trucks parked by the Showcase Area (ALSO crushable by the 5x Mega Monster Truck!)
    [
      [-128, 72, '#ec4899', '#facc15', 0.45],
      [-110, 72, '#14b8a6', '#f97316', -0.45],
    ].forEach(([mx, mz, bc, ac, rot]) => {
      const mt = this._createMonsterTruckMesh(bc, ac);
      mt.group.position.set(mx, this.getTerrainHeightAt(mx, mz), mz);
      mt.group.rotation.y = rot;
      this.group.add(mt.group);
      this.trafficCars.push({
        mesh: mt.group,
        pos: mt.group.position.clone(),
        radius: 3.8,
        halfLen: 3.2,
        isRivalMonsterTruck: true,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: 1,
        speed: 0,
      });
    });
  }

  _createNormalCarMesh(colorHex, isBus = false) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.48, roughness: 0.3 });
    const glass = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.15 });
    const dark = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10);
    wGeo.rotateZ(Math.PI / 2);

    if (isBus) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 8.2), mat);
      body.position.y = 1.5;
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.72, 7.2), glass);
      win.position.y = 2.05;
      g.add(body, win);
      [-1.25, 1.25].forEach((wx) => {
        [-2.7, 2.7].forEach((wz) => {
          const w = new THREE.Mesh(wGeo, dark);
          w.position.set(wx, 0.42, wz);
          g.add(w);
        });
      });
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.68, 4.4), mat);
      body.position.y = 0.68;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 2.2), glass);
      cab.position.set(0, 1.24, -0.15);
      g.add(body, cab);
      [-0.98, 0.98].forEach((wx) => {
        [-1.35, 1.35].forEach((wz) => {
          const w = new THREE.Mesh(wGeo, dark);
          w.position.set(wx, 0.38, wz);
          g.add(w);
        });
      });
    }
    return g;
  }

  _buildOtherCarsAndBuses() {
    // 1. 8 Everyday AI Cars & Yellow School Buses cruising the Outer Festival Ring Road!
    const roadColors = ['#ef4444', '#38bdf8', '#facc15', '#22c55e', '#f97316', '#ec4899', '#a855f7', '#eab308'];
    roadColors.forEach((col, i) => {
      const isBus = i === 2 || i === 7;
      const mesh = this._createNormalCarMesh(col, isBus);
      this.group.add(mesh);
      const tc = {
        mesh,
        pos: new THREE.Vector3(),
        radius: isBus ? 3.2 : 2.1,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: i % 2 === 0 ? 1 : -1,
        speed: isBus ? 0.14 : 0.22,
      };
      this.trafficCars.push(tc);
      this.roamingCars.push({
        mesh,
        radius: i % 2 === 0 ? 165 : 175,
        speed: (i % 2 === 0 ? 1 : -1) * (isBus ? 0.14 : 0.21),
        phase: (i / roadColors.length) * Math.PI * 2,
        trafficRef: tc,
      });
    });

    // 2. 10 Parked Colorful Cars & Buses in the Car-Crush Zone (Ready to be Flattened by Monster Trucks!)
    const crushCols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#f97316', '#ec4899', '#06b6d4', '#a855f7', '#eab308', '#84cc16'];
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 5; k++) {
        const idx = row * 5 + k;
        const mesh = this._createNormalCarMesh(crushCols[idx], false);
        const px = 84 + (k - 2) * 3.8;
        const pz = 52 + row * 16;
        mesh.position.set(px, 0.22, pz);
        this.group.add(mesh);
        this.trafficCars.push({
          mesh,
          pos: mesh.position.clone(),
          radius: 2.0,
          knockVel: new THREE.Vector3(),
          knockSpin: 0,
          knockTimer: 0,
          crushed: false,
          dir: 1,
          speed: 0,
        });
      }
    }
  }

  _buildPortals() {
    const configs = [
      {
        x: -30,
        z: 190,
        type: 'monsterarena',
        titleKr: '🌀 포털 → 🏟️ 몬스터 스타디움',
        subtitleEn: 'PORTAL TO MONSTER STADIUM',
        primaryColor: '#f97316',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 192,
        type: 'seoul',
        titleKr: '🌀 포털 → 🌉 서울 한강도로',
        subtitleEn: 'PORTAL TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 30,
        z: 190,
        type: 'village',
        titleKr: '🌀 포털 → 🏘️ 초대형 마을',
        subtitleEn: 'PORTAL TO MEGA VILLAGE',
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

  update(dt, elapsed, playerPos) {
    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x + 130, 200, playerPos.z + 110);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }

    // Animate 6 Rival Monster Trucks rallying & bouncing smoothly across the dirt hills (stop if squashed flat by the 5x Titan Monster!)
    for (const mt of this.rivalMonsterTrucks) {
      if (mt.trafficRef && (mt.trafficRef.crushed || mt.trafficRef.knockTimer > 0)) continue;
      const a = elapsed * mt.speed + mt.phase;
      const x = mt.cx + Math.cos(a) * mt.radius;
      const z = mt.cz + Math.sin(a) * mt.radius;
      const dx = -Math.sin(a) * mt.radius * mt.speed;
      const dz = Math.cos(a) * mt.radius * mt.speed;
      const groundH = this.getTerrainHeightAt(x, z);
      const bounce = Math.abs(Math.sin(elapsed * 4.5 + mt.phase)) * 0.22;
      mt.group.position.set(x, groundH + bounce, z);
      mt.group.rotation.y = Math.atan2(dx, dz);
      if (mt.trafficRef) mt.trafficRef.pos.copy(mt.group.position);
      for (const w of mt.wheels) {
        w.rotation.x += dt * 7.5;
      }
    }

    // Animate 8 Roaming Everyday Cars & Buses on the Outer Festival Road (stop if crushed!)
    for (const rc of this.roamingCars) {
      if (rc.trafficRef && (rc.trafficRef.crushed || rc.trafficRef.knockTimer > 0)) continue;
      const a = elapsed * rc.speed + rc.phase;
      const x = Math.cos(a) * rc.radius;
      const z = Math.sin(a) * rc.radius;
      const dx = -Math.sin(a) * rc.radius * rc.speed;
      const dz = Math.cos(a) * rc.radius * rc.speed;
      rc.mesh.position.set(x, 0.24, z);
      rc.mesh.rotation.y = Math.atan2(dx, dz);
      if (rc.trafficRef) rc.trafficRef.pos.copy(rc.mesh.position);
    }

    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0 && !tc.crushed) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.22, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.pos.copy(tc.mesh.position);
      }
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

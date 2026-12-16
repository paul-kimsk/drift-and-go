import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const JUNKYARD_HALF_SIZE = 280;

function createSignTex(text, bg = '#451a03', fg = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fg;
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  return new THREE.CanvasTexture(c);
}

function createJunkDirtTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c4938';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#6e5844' : i % 3 === 1 ? '#4a3b2d' : '#78716c';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

/**
 * ♻️🏗️ MEGA 3D JUNKYARD / SCRAPYARD MAP (초대형 폐차장!)
 * Features:
 * - Towering stacked crushed-car mountains & rusted bus shells
 * - Animated Giant Overhead Electromagnet Crane swinging a wrecked car!
 * - Working Hydraulic Car Crusher Press with pumping piston & sparks!
 * - Monster-truck scrap jump ramps, smashable oil barrels/tire stacks, cruising scrap haulers & return portals!
 */
export class JunkyardMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isJunkyard = true;
    this.arenaHalfSize = JUNKYARD_HALF_SIZE;
    this.halfRoad = JUNKYARD_HALF_SIZE;
    this.totalLength = 1200;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 92),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '♻️ 초대형 정크야드 폐차장 · 입구 광장',
        zoneSub: 'MEGA JUNKYARD • MAGNET CRANE, CAR CRUSHER & SCRAP MOUNTAINS!',
        routeNo: 'JUNK',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];

    this.magnetBoom = null;
    this.magnetCable = null;
    this.magnetCar = null;
    this.crusherPiston = null;
    this.crusherBeacon = null;
    this.crusherPos = new THREE.Vector3(-58, 0.22, -26);
    this._crusherCooldown = 0;
    this.forklifts = [];
    this.truckLoaders = [];
    this.driveableCars = [];
    this.carMountains = [];
    this.debrisShards = [];
    this._lastCrusherSlam = false;
    this._shardGeos = {
      glass: new THREE.TetrahedronGeometry(0.28, 0),
      metal: new THREE.BoxGeometry(0.46, 0.08, 0.28),
    };
    this._shardMats = {
      glass1: new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.85 }),
      glass2: new THREE.MeshStandardMaterial({ color: '#f0f9ff', emissive: '#e0f2fe', emissiveIntensity: 0.45, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.8 }),
      metal1: new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.22 }),
      metal2: new THREE.MeshStandardMaterial({ color: '#9a3412', metalness: 0.65, roughness: 0.5 }),
      metal3: new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.85, roughness: 0.3 }),
    };

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;

    this._setupLightingAndSky();
    this._buildYardGroundAndFences();
    this._buildCarStacksAndWrecks();
    this._buildMagnetCraneAndCrusher();
    this._buildRampsDestructiblesAndPortals();

    this.setVisible(false);
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  getTerrainHeightAt(x = 0, z = 0) {
    let h = 0.22;
    // 1. Smooth drive-over Jump Ramps inside the Junkyard!
    for (const r of this.jumpRamps) {
      const dx = Math.abs(x - r.pos.x);
      const dz = z - r.pos.z;
      if (dx <= r.halfW && Math.abs(dz) <= r.halfL) {
        const t = Math.max(0, Math.min(1, (r.halfL - dz) / (r.halfL * 2)));
        h = Math.max(h, 0.22 + t * r.height);
      }
    }
    // 2. Drive RIGHT ON TOP OF the Junkyard Wrecked Cars (Monster Truck / Supercar car-crushing rows!)
    for (const c of this.driveableCars) {
      const dx = Math.abs(x - c.x);
      const dz = Math.abs(z - c.z);
      if (dx <= 2.4 && dz <= 3.1) {
        // Smooth bevel so cars climb smoothly up onto the hood & roof of each wrecked car!
        const edgeX = Math.max(0, Math.min(1, (2.4 - dx) / 0.85));
        const edgeZ = Math.max(0, Math.min(1, (3.1 - dz) / 0.95));
        const topH = c.crushed ? 1.05 : 1.75;
        h = Math.max(h, 0.22 + topH * edgeX * edgeZ);
      }
    }
    // 3. Climb & Drive RIGHT UP the 4 Colossal Pyramidal Mountains of Cars!
    for (const m of this.carMountains) {
      const dist = Math.hypot(x - m.x, z - m.z);
      if (dist < m.baseR + 4) {
        const t = Math.max(0, 1 - dist / (m.baseR + 4));
        const peakH = m.layers * 2.25;
        h = Math.max(h, 0.22 + t * peakH);
      }
    }
    return h;
  }

  /**
   * 💥 Burst glittering 3D shattering glass shards & flying bent metal scraps into the air!
   */
  spawnGlassAndMetalBurst(worldPos, count = 20) {
    if (!worldPos) return;
    // Cap total live debris shards for rock-solid 60 FPS!
    while (this.debrisShards.length > 120) {
      const old = this.debrisShards.shift();
      this.group.remove(old.mesh);
    }
    const gMats = [this._shardMats.glass1, this._shardMats.glass2];
    const mMats = [this._shardMats.metal1, this._shardMats.metal2, this._shardMats.metal3];
    for (let i = 0; i < count; i++) {
      const isGlass = i % 2 === 0;
      const mesh = new THREE.Mesh(
        isGlass ? this._shardGeos.glass : this._shardGeos.metal,
        isGlass ? gMats[i % gMats.length] : mMats[i % mMats.length]
      );
      const ang = Math.random() * Math.PI * 2;
      const spd = 4.5 + Math.random() * 11.5;
      mesh.position.set(
        worldPos.x + (Math.random() - 0.5) * 2.2,
        Math.max(0.8, worldPos.y + 0.5 + Math.random() * 1.1),
        worldPos.z + (Math.random() - 0.5) * 2.2
      );
      mesh.scale.setScalar(0.75 + Math.random() * 0.85);
      this.group.add(mesh);
      this.debrisShards.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 6.5 + Math.random() * 9.5, Math.sin(ang) * spd),
        spin: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
        life: 2.2 + Math.random() * 1.4,
      });
    }
  }

  getClosestRoadSample(worldPos) {
    const groundY = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '♻️ 초대형 정크야드 폐차장 · 고철 야적장';
    let zoneSub = 'MEGA JUNKYARD • SMASH BARRELS, JUMP SCRAP PILES & CRUSH CARS!';
    let routeNo = 'JUNK';

    if (Math.hypot(worldPos.x - this.crusherPos.x, worldPos.z - this.crusherPos.z) < 26) {
      zoneName = '⚙️ 대형 유압 폐차 압축기 (CAR CRUSHER)';
      zoneSub = 'HYDRAULIC CAR CRUSHER • DRIVE CLOSE TO CRUSH SCRAP FOR +75 🪙!';
      routeNo = 'CRSH';
    } else if (Math.hypot(worldPos.x - 42, worldPos.z + 28) < 35) {
      zoneName = '🧲 초대형 전자석 크레인 구역';
      zoneSub = 'GIANT ELECTROMAGNET CRANE • SCRAP PIT';
      routeNo = 'CRNE';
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
      arenaHalf: JUNKYARD_HALF_SIZE,
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2000, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#334155') },
        midColor: { value: new THREE.Color('#c2410c') },
        horizonColor: { value: new THREE.Color('#fde68a') },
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
          vec3 col = mix(horizonColor, midColor, smoothstep(-0.04, 0.26, h));
          col = mix(col, topColor, smoothstep(0.24, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyDome);

    this.ambientLight = new THREE.AmbientLight('#fef3c7', 0.65);
    this.scene.add(this.ambientLight);
    this.hemiLight = new THREE.HemisphereLight('#fed7aa', '#451a03', 0.85);
    this.scene.add(this.hemiLight);
    this.sunLight = new THREE.DirectionalLight('#ffedd5', 1.85);
    this.sunLight.position.set(140, 210, 110);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const d = 240;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
  }

  setTimeOfDay(mode) {
    const u = this.skyDome.material.uniforms;
    if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#1e293b');
      u.horizonColor.value.set('#451a03');
      this.sunLight.intensity = 0.65;
      this.scene.fog = new THREE.FogExp2('#0f172a', 0.0014);
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#7dd3fc');
      u.horizonColor.value.set('#fef3c7');
      this.sunLight.intensity = 1.95;
      this.scene.fog = new THREE.FogExp2('#e7e5e4', 0.00075);
    } else {
      u.topColor.value.set('#334155');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fde68a');
      this.sunLight.intensity = 1.8;
      this.scene.fog = new THREE.FogExp2('#7c2d12', 0.00085);
    }
  }

  _buildYardGroundAndFences() {
    const dirtMat = new THREE.MeshStandardMaterial({ map: createJunkDirtTex(), roughness: 0.96 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(JUNKYARD_HALF_SIZE * 2 + 60, JUNKYARD_HALF_SIZE * 2 + 60), dirtMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.22;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Concrete Main Junkyard Access Lane & Weighbridge Pad!
    const concMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 });
    const mainLane = new THREE.Mesh(new THREE.PlaneGeometry(24, 380), concMat);
    mainLane.rotation.x = -Math.PI / 2;
    mainLane.position.set(0, 0.24, -10);
    const crossLane = new THREE.Mesh(new THREE.PlaneGeometry(360, 22), concMat);
    crossLane.rotation.x = -Math.PI / 2;
    crossLane.position.set(0, 0.24, 30);
    this.group.add(mainLane, crossLane);

    // Rusted Corrugated Metal Perimeter Wall + Giant Entrance Sign Archway!
    const fenceMat = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.88, metalness: 0.35 });
    const H = JUNKYARD_HALF_SIZE;
    [
      [0, -H, H * 2, 1.5],
      [0, H, H * 2, 1.5],
      [-H, 0, 1.5, H * 2],
      [H, 0, 1.5, H * 2],
    ].forEach(([x, z, w, d]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 6.5, d), fenceMat);
      wall.position.set(x, 3.4, z);
      this.group.add(wall);
    });

    // Iconic MEGA JUNKYARD Overhead Steel Entrance Gantry!
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.4 });
    [-14, 14].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12, 1.8), steelMat);
      col.position.set(px, 6.2, 62);
      this.group.add(col);
    });
    const archSign = new THREE.Mesh(
      new THREE.BoxGeometry(28, 3.8, 0.8),
      new THREE.MeshBasicMaterial({ map: createSignTex('♻️ MEGA JUNKYARD · 초대형 폐차장', '#451a03', '#facc15') })
    );
    archSign.position.set(0, 11.4, 62);
    this.group.add(archSign);

    // 🏪 24H Scrapyard Office & Parts Store (wired into [B] shopping!)
    const store = createConvenienceStoreMesh('🏪 폐차장 24시 부품 상점');
    store.group.position.set(-48, 0.22, 68);
    store.group.rotation.y = Math.PI * 0.25;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({ pos: new THREE.Vector3(-38, 0.22, 58), radius: 18, name: '🏪 폐차장 24시 부품 상점' });
  }

  _createWreckedCarMesh(colorHex, crushed = false) {
    const g = new THREE.Group();
    const rustMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.92, metalness: 0.22 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 });
    const hScale = crushed ? 0.55 : 1.0;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95 * hScale, 4.7), rustMat);
    body.position.y = 0.75 * hScale;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.75 * hScale, 2.2), darkMat);
    cabin.position.set(0, 1.48 * hScale, -0.2);
    g.add(body, cabin);
    if (!crushed) {
      [[-1.1, 1.35], [1.1, 1.35], [-1.1, -1.35], [1.1, -1.35]].forEach(([wx, wz]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 8), darkMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.42, wz);
        g.add(wheel);
      });
    }
    return g;
  }

  _buildCarStacksAndWrecks() {
    const rustColors = ['#991b1b', '#9a3412', '#1e40af', '#166534', '#854d0e', '#475569', '#6b21a8', '#b45309'];
    // 18 Towering Multi-Level Crushed Car Stacks lining the Scrapyard!
    const stackCoords = [
      [-110, -110], [-85, -120], [-55, -115], [-25, -125], [35, -118], [72, -115],
      [112, -108], [128, -55], [122, -10], [128, 72], [95, 115], [45, 132],
      [-115, -62], [-125, -12], [-118, 52], [-96, 118], [-45, 138], [105, -145],
    ];
    stackCoords.forEach(([sx, sz], idx) => {
      const levels = 3 + (idx % 3); // 3 to 5 wrecked cars stacked high!
      for (let lv = 0; lv < levels; lv++) {
        const car = this._createWreckedCarMesh(rustColors[(idx + lv * 3) % rustColors.length], lv > 0);
        car.position.set(sx + ((lv % 2) - 0.5) * 0.9, 0.22 + lv * 1.45, sz + ((lv % 3) - 1) * 0.6);
        car.rotation.set(((idx + lv) % 3 - 1) * 0.08, (idx * 0.7 + lv * 0.55) % Math.PI, ((lv % 2) - 0.5) * 0.1);
        this.group.add(car);
      }
    });

    // 🏔️🚗 4 COLOSSAL PYRAMIDAL MOUNTAINS OF CARS (dozens of real colorful wrecked cars piled 5 layers tall — DRIVEABLE!)
    const mountainCenters = [
      { x: -138, z: -135, baseR: 26, layers: 5 },
      { x: 138, z: -135, baseR: 28, layers: 5 },
      { x: 148, z: 118, baseR: 24, layers: 4 },
      { x: -142, z: 122, baseR: 24, layers: 4 },
    ];
    this.carMountains = mountainCenters;
    mountainCenters.forEach((m, mIdx) => {
      // Inner compacted scrap core so the car mountain looks dense & solid from every angle
      const core = new THREE.Mesh(
        new THREE.ConeGeometry(m.baseR * 0.85, m.layers * 2.3, 10),
        new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.96, metalness: 0.25 })
      );
      core.position.set(m.x, m.layers * 1.05, m.z);
      this.group.add(core);

      for (let lv = 0; lv < m.layers; lv++) {
        const ringR = Math.max(0, m.baseR * (1 - lv / m.layers) * 0.82);
        const count = lv === m.layers - 1 ? 1 : Math.max(4, Math.round(12 - lv * 2.4));
        for (let c = 0; c < count; c++) {
          const ang = (c / count) * Math.PI * 2 + lv * 0.55 + mIdx * 0.4;
          const cx = m.x + Math.cos(ang) * ringR;
          const cz = m.z + Math.sin(ang) * ringR;
          const cy = 0.22 + lv * 2.15;
          const carCol = rustColors[(mIdx * 7 + lv * 5 + c * 3) % rustColors.length];
          const car = this._createWreckedCarMesh(carCol, lv > 0 && (c + lv) % 2 === 0);
          car.position.set(cx, cy, cz);
          // Tilt cars organically up the mountain slope!
          const tiltOut = lv === m.layers - 1 ? 0.14 : 0.28;
          car.rotation.set(Math.sin(ang) * tiltOut, ang + Math.PI * 0.5 + ((c % 3) - 1) * 0.25, -Math.cos(ang) * tiltOut);
          car.scale.setScalar(1.18);
          this.group.add(car);
        }
      }
    });

    // 🚗💥 4 MASSIVE JUNKYARD CAR FIELDS (64 drive-over wrecked cars in dense rows so you can drive ON TOP of cars everywhere!)
    const fieldSpecs = [
      // West-Center Car Field (3 rows x 6 cars = 18 cars)
      { xStart: -28, zStart: 48, cols: 3, rows: 6, dx: 7.2, dz: -7.0 },
      // East-Center Car Field (3 rows x 6 cars = 18 cars)
      { xStart: 14, zStart: 48, cols: 3, rows: 6, dx: 7.2, dz: -7.0 },
      // Far-West Car Field (2 rows x 7 cars = 14 cars)
      { xStart: -82, zStart: 52, cols: 2, rows: 7, dx: 7.5, dz: -7.2 },
      // Far-East Car Field (2 rows x 7 cars = 14 cars)
      { xStart: 64, zStart: 52, cols: 2, rows: 7, dx: 7.5, dz: -7.2 },
    ];
    let fieldCarIdx = 0;
    fieldSpecs.forEach((f) => {
      for (let c = 0; c < f.cols; c++) {
        for (let r = 0; r < f.rows; r++) {
          const cx = f.xStart + c * f.dx;
          const cz = f.zStart + r * f.dz;
          const col = rustColors[(fieldCarIdx * 3 + r + c) % rustColors.length];
          const carMesh = this._createWreckedCarMesh(col, false);
          carMesh.position.set(cx, 0.22, cz);
          carMesh.rotation.y = Math.PI / 2 + ((fieldCarIdx % 3) - 1) * 0.08;
          this.group.add(carMesh);
          this.driveableCars.push({
            mesh: carMesh,
            x: cx,
            z: cz,
            crushed: false,
            burstCooldown: 0,
          });
          fieldCarIdx++;
        }
      }
    });

    // 🚜🚗 4 HEAVY-DUTY INDUSTRIAL JUNKYARD FORKLIFTS ACTIVELY HOLDING & LIFTING CARS ON THEIR FORKS!
    this._buildCarCarryingForklifts();
    // 🚛🚜🚗 DEDICATED FLATBED TRUCK LOADING BAY: 2 Forklifts actively picking up cars & placing them ONTO a parked Flatbed Semi Truck!
    this._buildTruckLoadingBay();

    // Giant Stacks of Old Monster Truck Tires!
    const tireMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.92 });
    [[-32, -72], [34, -72], [-78, 12], [86, 12]].forEach(([tx, tz]) => {
      for (let k = 0; k < 5; k++) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.72, 8, 14), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(tx + (k % 2) * 0.35, 0.95 + k * 1.32, tz);
        this.group.add(tire);
      }
    });

    // Rusted Abandoned Yellow School Bus & Shipping Containers!
    const busG = new THREE.Group();
    busG.position.set(78, 0.22, -62);
    busG.rotation.y = 0.45;
    const busBody = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.8, 11.5), new THREE.MeshStandardMaterial({ color: '#ca8a04', roughness: 0.9 }));
    busBody.position.y = 1.6;
    busG.add(busBody);
    this.group.add(busG);

    const contColors = ['#991b1b', '#1e3a8a', '#14532d', '#b45309'];
    [[-92, -32, 0], [98, -32, Math.PI / 2], [92, 68, 0.2], [-96, 86, -0.3]].forEach(([cx, cz, ry], i) => {
      const cont = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 3.4, 11.5),
        new THREE.MeshStandardMaterial({ color: contColors[i % contColors.length], roughness: 0.82 })
      );
      cont.position.set(cx, 1.9, cz);
      cont.rotation.y = ry;
      cont.castShadow = true;
      this.group.add(cont);
    });
  }

  _buildCarCarryingForklifts() {
    const bodyYellow = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.42, metalness: 0.28 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55, metalness: 0.72 });
    const forkSilver = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35, metalness: 0.85 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.88 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#f97316' });

    const configs = [
      // 2 Patrol Forklifts driving right through the Junkyard holding cars high on their forks!
      { mode: 'patrol', x0: -48, z0: 32, x1: 52, z1: 32, carCol: '#ef4444', speed: 0.14, phase: 0 },
      { mode: 'patrol', x0: 18, z0: -68, x1: 18, z1: 42, carCol: '#3b82f6', speed: 0.13, phase: 1.8 },
      // 2 Stacking Forklifts actively lifting & lowering cars beside the Crusher & Car Mountains!
      { mode: 'stack', x0: -42, z0: -26, rotY: -Math.PI / 2, carCol: '#22c55e', phase: 0.6 },
      { mode: 'stack', x0: -98, z0: -102, rotY: -Math.PI * 0.75, carCol: '#a855f7', phase: 2.4 },
    ];

    configs.forEach((cfg) => {
      const fg = new THREE.Group();
      fg.position.set(cfg.x0, 0.22, cfg.z0);
      if (cfg.rotY !== undefined) fg.rotation.y = cfg.rotY;

      // Chunky Yellow Industrial Forklift Counterweight Chassis + Roll Cage Overhead Guard!
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 4.1), bodyYellow);
      chassis.position.set(0, 1.05, -0.4);
      chassis.castShadow = true;
      const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.5, 1.25), darkSteel);
      counterWeight.position.set(0, 1.15, -2.05);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.85), darkSteel);
      seat.position.set(0, 2.05, -0.75);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 2.4), darkSteel);
      roof.position.set(0, 3.65, -0.55);
      [[-1.05, -1.6], [1.05, -1.6], [-1.05, 0.55], [1.05, 0.55]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.0, 0.16), darkSteel);
        post.position.set(px, 2.65, pz);
        fg.add(post);
      });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 8), beaconMat);
      beacon.position.set(0, 3.9, -0.55);

      // Heavy Chunky Forklift Tires (Big Front Drive Wheels + Smaller Rear Steer Wheels)
      [[-1.4, 1.05, 0.72], [1.4, 1.05, 0.72], [-1.35, -1.65, 0.55], [1.35, -1.65, 0.55]].forEach(([wx, wz, wr]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(wr, wr, 0.48, 12), tireMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, wr, wz);
        fg.add(wheel);
      });

      // Tall Twin Steel Vertical Hydraulic Mast Rails on the Front (+Z)!
      [-0.78, 0.78].forEach((mx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.34), darkSteel);
        rail.position.set(mx, 3.45, 1.85);
        fg.add(rail);
      });
      const mastTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 0.34), darkSteel);
      mastTop.position.set(0, 6.45, 1.85);

      // Moving Lift Carriage + Twin Long Steel Fork Tines + REAL WRECKED CAR HELD RIGHT ON THE FORKS!
      const carriage = new THREE.Group();
      carriage.position.set(0, 2.6, 2.1);
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.22), darkSteel);
      backPlate.position.y = 0.55;
      [-0.65, 0.65].forEach((fx) => {
        const tine = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 3.1), forkSilver);
        tine.position.set(fx, 0, 1.55);
        carriage.add(tine);
      });
      // Wrecked Car resting sideways right across both steel forks!
      const heldCar = this._createWreckedCarMesh(cfg.carCol, false);
      heldCar.rotation.y = Math.PI / 2;
      heldCar.position.set(0, 0.12, 1.65);
      carriage.add(backPlate, heldCar);

      fg.add(chassis, counterWeight, seat, roof, beacon, mastTop, carriage);
      this.group.add(fg);

      this.forklifts.push({
        group: fg,
        carriage,
        mode: cfg.mode,
        x0: cfg.x0,
        z0: cfg.z0,
        x1: cfg.x1 ?? cfg.x0,
        z1: cfg.z1 ?? cfg.z0,
        speed: cfg.speed ?? 0,
        phase: cfg.phase,
      });
    });
  }

  /**
   * 🚛🚜🚗 JUNKYARD FLATBED TRUCK LOADING BAY (at x = 44, z = -78)!
   * A big parked Flatbed Car-Hauler Semi Truck + 2 Animated Forklifts repeatedly picking up wrecked cars and placing them right ONTO the flatbed truck!
   */
  _buildTruckLoadingBay() {
    const bayG = new THREE.Group();
    bayG.position.set(44, 0.22, -78);

    const truckBlue = new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.45, roughness: 0.3 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.16 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.45 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.88 });
    const bodyYellow = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.42, metalness: 0.28 });
    const forkSilver = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.32, metalness: 0.85 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#f97316' });

    // 1. Parked Heavy Flatbed Car-Hauler Semi Truck facing East (+X)!
    const semiG = new THREE.Group();
    // Tractor Cab at x = +10.5
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 3.4), truckBlue);
    cab.position.set(10.5, 2.55, 0);
    cab.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 3.1), truckBlue);
    hood.position.set(13.4, 1.8, 0);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.5, 2.3), chromeMat);
    grille.position.set(14.72, 1.75, 0);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 2.9), darkSteel);
    windshield.position.set(12.42, 3.35, 0);
    // Long Open Steel Flatbed Trailer (x = -8.5 .. +8.5, bed top at y = 1.65m!)
    const trailerBed = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.48, 3.8), darkSteel);
    trailerBed.position.set(0, 1.42, 0);
    const headBoard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 3.8), darkSteel);
    headBoard.position.set(8.45, 2.6, 0);
    // 10 Heavy Semi-Truck Wheels under tractor & trailer!
    [-6.6, -4.4, 3.2, 5.4, 13.0].forEach((wx) => {
      [-1.75, 1.75].forEach((wz) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.52, 12), tireMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.72, wz);
        semiG.add(w);
      });
    });
    // One already-loaded red wrecked car sitting on the middle of the flatbed!
    const preLoaded = this._createWreckedCarMesh('#b91c1c', true);
    preLoaded.position.set(0, 1.66, 0);
    preLoaded.rotation.y = Math.PI / 2;
    semiG.add(cab, hood, grille, windshield, trailerBed, headBoard, preLoaded);

    const baySign = new THREE.Mesh(
      new THREE.BoxGeometry(16, 2.4, 0.35),
      new THREE.MeshBasicMaterial({ map: createSignTex('🚛🚜 CAR LOADING BAY · 트럭 상차장', '#1e3a8a', '#facc15') })
    );
    baySign.position.set(0, 6.2, -5.2);
    bayG.add(semiG, baySign);

    // 2. Two Animated Loading Forklifts (South side at x = -5.2 & x = +5.2) picking up wrecked cars & placing them ONTO the flatbed truck!
    [
      { slotX: -5.2, carCol: '#38bdf8', phase: 0 },
      { slotX: 5.2, carCol: '#22c55e', phase: 0.5 },
    ].forEach((cfg) => {
      const fl = new THREE.Group();
      fl.position.set(cfg.slotX, 0, 11.0);
      fl.rotation.y = Math.PI; // Facing North (-Z) straight toward the parked Flatbed Truck!

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.3, 3.9), bodyYellow);
      chassis.position.set(0, 1.0, -0.4);
      const cw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.45, 1.2), darkSteel);
      cw.position.set(0, 1.1, -2.0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 2.3), darkSteel);
      roof.position.set(0, 3.55, -0.5);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 8), beaconMat);
      beacon.position.set(0, 3.8, -0.5);
      [[-1.35, 1.0, 0.68], [1.35, 1.0, 0.68], [-1.3, -1.6, 0.52], [1.3, -1.6, 0.52]].forEach(([wx, wz, wr]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(wr, wr, 0.46, 10), tireMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, wr, wz);
        fl.add(w);
      });
      [-0.75, 0.75].forEach((mx) => {
        const mast = new THREE.Mesh(new THREE.BoxGeometry(0.26, 5.8, 0.32), darkSteel);
        mast.position.set(mx, 3.2, 1.8);
        fl.add(mast);
      });

      const carriage = new THREE.Group();
      carriage.position.set(0, 1.6, 2.0);
      [-0.62, 0.62].forEach((fx) => {
        const tine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 3.0), forkSilver);
        tine.position.set(fx, 0, 1.5);
        carriage.add(tine);
      });
      fl.add(chassis, cw, roof, beacon, carriage);

      // The Wrecked Car being picked up & placed right ONTO the parked Flatbed Truck!
      const loadCar = this._createWreckedCarMesh(cfg.carCol, false);
      loadCar.rotation.y = Math.PI / 2;
      loadCar.position.set(cfg.slotX, 0.0, 12.2);

      bayG.add(fl, loadCar);
      this.truckLoaders.push({
        forklift: fl,
        carriage,
        car: loadCar,
        slotX: cfg.slotX,
        phase: cfg.phase,
      });
    });

    this.group.add(bayG);
  }

  _buildMagnetCraneAndCrusher() {
    const yellowMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.45, metalness: 0.35 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55, metalness: 0.72 });
    const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });

    // ==================== 1. 🧲 GIANT ANIMATED ELECTROMAGNET CRANE (x = 46, z = -28) ====================
    const craneG = new THREE.Group();
    craneG.position.set(46, 0.22, -28);
    const base = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.8, 9.5), darkSteel);
    base.position.y = 1.4;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.4, 6.2), yellowMat);
    cab.position.set(0, 4.8, 0);
    craneG.add(base, cab);

    this.magnetBoom = new THREE.Group();
    this.magnetBoom.position.set(0, 6.5, 0);
    const boomArm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 24), yellowMat);
    boomArm.position.set(0, 7.5, -9.5);
    boomArm.rotation.x = 0.62;
    this.magnetCable = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.0, 6), darkSteel);
    this.magnetCable.position.set(0, 10.5, -19.2);
    const magnetDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.0, 16), redMat);
    magnetDisc.position.set(0, 5.8, -19.2);
    this.magnetCar = this._createWreckedCarMesh('#ef4444', true);
    this.magnetCar.position.set(0, 4.3, -19.2);
    this.magnetBoom.add(boomArm, this.magnetCable, magnetDisc, this.magnetCar);
    craneG.add(this.magnetBoom);
    this.group.add(craneG);

    // ==================== 2. ⚙️ WORKING HYDRAULIC CAR CRUSHER MACHINE (x = -58, z = -26) ====================
    const crushG = new THREE.Group();
    crushG.position.copy(this.crusherPos);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 9.5), darkSteel);
    bed.position.y = 0.7;
    [-6.2, 6.2].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12.5, 2.2), yellowMat);
      pillar.position.set(px, 6.6, 0);
      crushG.add(pillar);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(15.5, 2.4, 3.2), yellowMat);
    topBeam.position.y = 12.6;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(14, 2.4, 0.4),
      new THREE.MeshBasicMaterial({ map: createSignTex('⚙️ CAR CRUSHER · 폐차 압축기', '#7f1d1d', '#facc15') })
    );
    sign.position.set(0, 15.2, 1.5);

    this.crusherPiston = new THREE.Group();
    this.crusherPiston.position.y = 8.2;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.4, 7.2), redMat);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 6.0, 10), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.12 }));
    rod.position.y = 3.5;
    this.crusherPiston.add(plate, rod);

    const crushedTarget = this._createWreckedCarMesh('#3b82f6', true);
    crushedTarget.position.set(0, 1.45, 0);
    this.crusherBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), new THREE.MeshBasicMaterial({ color: '#f97316' }));
    this.crusherBeacon.position.set(0, 16.8, 0);

    const crushRing = new THREE.Mesh(
      new THREE.RingGeometry(4.0, 4.9, 24),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    crushRing.rotation.x = -Math.PI / 2;
    crushRing.position.set(0, 0.1, 10.5);

    crushG.add(bed, topBeam, sign, this.crusherPiston, crushedTarget, this.crusherBeacon, crushRing);
    this.group.add(crushG);
  }

  /**
   * Interactive Car Crusher reward + Car-Over-Car Crushing with Shattering Glass & Flying Metal Bursts!
   */
  checkJunkyardActivities(pos) {
    if (!pos) return null;

    // 1. Driving ON TOP of Junkyard Wrecked Cars -> crush them flat & explode shattering glass + metal shards!
    for (const c of this.driveableCars) {
      if (c.burstCooldown <= 0 && Math.abs(pos.x - c.x) < 2.6 && Math.abs(pos.z - c.z) < 3.2) {
        c.burstCooldown = 2.4;
        const firstCrush = !c.crushed;
        c.crushed = true;
        c.mesh.scale.set(1.06, 0.52, 1.04);
        this.spawnGlassAndMetalBurst(new THREE.Vector3(c.x, 1.2, c.z), 22);
        return {
          reward: firstCrush ? 40 : 15,
          msg: firstCrush
            ? '🚗💥 폐차 위를 밟고 질주!! 유리창과 고철 파편이 사방으로 튀었습니다! (+40 🪙)'
            : '💥 유리와 금속 파편이 튀며 폐차 위를 달립니다! (+15 🪙)',
        };
      }
    }

    // 2. Climbing & Driving ON TOP of the 4 Colossal Mountains of Cars -> shatter glass & metal off the car mountain!
    if (this._crusherCooldown <= 0) {
      for (const m of this.carMountains) {
        const dist = Math.hypot(pos.x - m.x, pos.z - m.z);
        if (dist < m.baseR * 0.85 && pos.y > 2.2) {
          this._crusherCooldown = 1.6;
          this.spawnGlassAndMetalBurst(pos, 18);
          return {
            reward: 35,
            msg: '🏔️🚗💥 폐차 산 위를 정복 중!! 유리 조각과 철판 파편이 쏟아집니다! (+35 🪙)',
          };
        }
      }
    }

    // 3. Hydraulic Car Crusher Press Zone!
    if (this._crusherCooldown <= 0 && Math.hypot(pos.x - this.crusherPos.x, pos.z - (this.crusherPos.z + 10.5)) < 6.5) {
      this._crusherCooldown = 4.5;
      this.spawnGlassAndMetalBurst(new THREE.Vector3(this.crusherPos.x, 2.5, this.crusherPos.z), 28);
      return {
        reward: 75,
        msg: '⚙️💥 대형 폐차 압축기 가동!! 유리와 금속 파편이 튀며 납작하게 압축! (+75 🪙)',
      };
    }
    return null;
  }

  _buildRampsDestructiblesAndPortals() {
    // 4 Scrap Metal Dirt Jump Ramps for Monster Truck & Supercar Jumps!
    const rampMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.75, metalness: 0.35 });
    const rampDefs = [
      { x: 0, z: -22, halfW: 6.5, halfL: 11, height: 5.2 },
      { x: -32, z: 22, halfW: 5.5, halfL: 9.5, height: 4.5 },
      { x: 38, z: 22, halfW: 5.5, halfL: 9.5, height: 4.5 },
      { x: 0, z: -85, halfW: 7.0, halfL: 12, height: 6.0 },
    ];
    rampDefs.forEach((r) => {
      const slopeLen = Math.hypot(r.halfL * 2, r.height);
      const ang = Math.atan2(r.height, r.halfL * 2);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(r.halfW * 2, 0.55, slopeLen), rampMat);
      mesh.position.set(r.x, 0.22 + r.height * 0.5 - 0.2, r.z);
      mesh.rotation.x = ang;
      this.group.add(mesh);
      this.jumpRamps.push({ pos: new THREE.Vector3(r.x, 0.22, r.z), halfW: r.halfW, halfL: r.halfL, height: r.height });
    });

    // 22 Smashable Junkyard Oil Drums & Scrap Crates (fly through the air when hit!)
    const barrelColors = ['#dc2626', '#facc15', '#2563eb', '#16a34a'];
    for (let i = 0; i < 22; i++) {
      const ang = (i / 22) * Math.PI * 2;
      const rad = 22 + (i % 5) * 18;
      const bx = Math.cos(ang) * rad;
      const bz = Math.sin(ang) * rad - 5;
      const isDrum = i % 2 === 0;
      const mesh = new THREE.Mesh(
        isDrum ? new THREE.CylinderGeometry(0.55, 0.55, 1.35, 10) : new THREE.BoxGeometry(1.3, 1.3, 1.3),
        new THREE.MeshStandardMaterial({ color: barrelColors[i % barrelColors.length], roughness: 0.72 })
      );
      mesh.position.set(bx, 0.9, bz);
      this.group.add(mesh);
      this.destructibles.push({
        mesh,
        pos: mesh.position.clone(),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        hit: false,
        radius: 1.0,
      });
    }

    // Zero circling/spinning traffic cars in the Junkyard — pure car fields, forklifts & crusher!

    // 3 Glowing Return Portals along the South Exit!
    const pConfigs = [
      { x: -34, z: 148, type: 'seoul', titleKr: '🌀 포털 → 🌉 서울 한강', subtitleEn: 'SEOUL HAN RIVER', primaryColor: '#38bdf8', secondaryColor: '#facc15' },
      { x: 0, z: 152, type: 'village', titleKr: '🌀 포털 → 🏘️ 무한 초대형 마을', subtitleEn: 'INFINITE VILLAGE', primaryColor: '#22c55e', secondaryColor: '#facc15' },
      { x: 34, z: 148, type: 'house', titleKr: '🌀 포털 → 🏠 우리집', subtitleEn: 'MY HOUSE', primaryColor: '#f97316', secondaryColor: '#38bdf8' },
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

  update(dt, elapsed) {
    if (this._crusherCooldown > 0) this._crusherCooldown = Math.max(0, this._crusherCooldown - dt);

    // Animate Car-Carrying Junkyard Forklifts driving & hoisting wrecked cars on their forks!
    for (const fl of this.forklifts) {
      const t = elapsed + fl.phase;
      if (fl.mode === 'patrol') {
        const s = 0.5 + 0.5 * Math.sin(t * fl.speed * Math.PI);
        const dir = Math.cos(t * fl.speed * Math.PI) >= 0 ? 1 : -1;
        const nx = THREE.MathUtils.lerp(fl.x0, fl.x1, s);
        const nz = THREE.MathUtils.lerp(fl.z0, fl.z1, s);
        fl.group.position.set(nx, 0.22, nz);
        fl.group.rotation.y = Math.atan2((fl.x1 - fl.x0) * dir, (fl.z1 - fl.z0) * dir);
        // Smoothly raise/lower the car held on the forks as it drives!
        fl.carriage.position.y = 2.4 + Math.sin(t * 1.4) * 0.9;
      } else {
        // Actively hoist & stack cars high up and down beside the Crusher & Car Mountains!
        fl.carriage.position.y = 1.4 + (0.5 + 0.5 * Math.sin(t * 1.15)) * 3.4;
      }
    }

    // Animate Flatbed Truck Loading Bay Forklifts picking up wrecked cars & placing them right ONTO the parked Flatbed Truck!
    for (const tl of this.truckLoaders) {
      // Smooth 10-second choreographed 4-stage cycle:
      // 0.00..0.20: Lift car high on forks at pickup spot (z = 11.2)
      // 0.20..0.48: Drive straight forward to the parked Flatbed Semi Truck (z = 3.55) holding the car
      // 0.48..0.64: Lower forks to set the car cleanly ONTO the truck flatbed (y = 1.72, z = 0)
      // 0.64..0.88: Back forklift smoothly away to pickup spot while the car rests ON the truck bed!
      // 0.88..1.00: Fresh wrecked car arrives at pickup spot & cycle repeats!
      const cyc = ((elapsed * 0.11) + tl.phase) % 1;
      let fz = 11.2;
      let forkY = 0.25;
      let carX = tl.slotX;
      let carY = 0.0;
      let carZ = 7.6;

      if (cyc < 0.2) {
        const u = cyc / 0.2;
        fz = 11.2;
        forkY = 0.25 + u * 2.55; // Lift car high!
        carZ = fz - 3.6;
        carY = forkY + 0.14;
      } else if (cyc < 0.48) {
        const u = (cyc - 0.2) / 0.28;
        const ease = u * u * (3 - 2 * u);
        fz = THREE.MathUtils.lerp(11.2, 3.6, ease);
        forkY = 2.8;
        carZ = fz - 3.6;
        carY = forkY + 0.14;
      } else if (cyc < 0.64) {
        const u = (cyc - 0.48) / 0.16;
        fz = 3.6;
        forkY = THREE.MathUtils.lerp(2.8, 1.58, u); // Set car right onto flatbed!
        carZ = 0.0;
        carY = Math.max(1.66, forkY + 0.14);
      } else if (cyc < 0.88) {
        const u = (cyc - 0.64) / 0.24;
        const ease = u * u * (3 - 2 * u);
        fz = THREE.MathUtils.lerp(3.6, 11.2, ease);
        forkY = THREE.MathUtils.lerp(1.58, 0.25, ease);
        // Car stays placed right ON TOP of the Flatbed Truck!
        carZ = 0.0;
        carY = 1.66;
      } else {
        const u = (cyc - 0.88) / 0.12;
        fz = 11.2;
        forkY = 0.25;
        carZ = 7.6;
        carY = (1 - u) * 0.15;
      }

      tl.forklift.position.set(tl.slotX, 0, fz);
      tl.carriage.position.y = forkY;
      tl.car.position.set(carX, carY, carZ);
    }

    // Swing Giant Overhead Electromagnet Crane back & forth over the scrap pit!
    if (this.magnetBoom) {
      this.magnetBoom.rotation.y = Math.sin(elapsed * 0.65) * 1.15;
      const liftY = Math.sin(elapsed * 1.3) * 1.5;
      if (this.magnetCar) {
        this.magnetCar.position.y = 4.3 + liftY;
        this.magnetCar.rotation.y = elapsed * 0.8;
      }
    }

    // Pump Hydraulic Car Crusher Press continuously down & up (burst glass & metal shards on every slam!)
    if (this.crusherPiston) {
      const pressWave = 0.5 + 0.5 * Math.sin(elapsed * 2.1);
      this.crusherPiston.position.y = 2.95 + pressWave * 5.6;
      const isSlamming = pressWave < 0.08;
      if (isSlamming && !this._lastCrusherSlam) {
        this.spawnGlassAndMetalBurst(new THREE.Vector3(this.crusherPos.x, 2.2, this.crusherPos.z), 14);
      }
      this._lastCrusherSlam = isSlamming;
    }

    // Tick down car-crush burst cooldowns & animate flying 3D glass + metal shards!
    for (const c of this.driveableCars) {
      if (c.burstCooldown > 0) c.burstCooldown = Math.max(0, c.burstCooldown - dt);
    }
    for (let i = this.debrisShards.length - 1; i >= 0; i--) {
      const sh = this.debrisShards[i];
      sh.life -= dt;
      if (sh.life <= 0) {
        this.group.remove(sh.mesh);
        this.debrisShards.splice(i, 1);
        continue;
      }
      sh.vel.y -= 26 * dt;
      sh.mesh.position.addScaledVector(sh.vel, dt);
      sh.mesh.rotation.x += sh.spin.x * dt;
      sh.mesh.rotation.y += sh.spin.y * dt;
      sh.mesh.rotation.z += sh.spin.z * dt;
      if (sh.mesh.position.y < 0.35) {
        sh.mesh.position.y = 0.35;
        sh.vel.y *= -0.42;
        sh.vel.x *= 0.78;
        sh.vel.z *= 0.78;
      }
    }
    if (this.crusherBeacon) {
      this.crusherBeacon.material.color.set(Math.floor(elapsed * 5) % 2 === 0 ? '#f97316' : '#facc15');
    }

    // Animate cruising Scrapyard Tow Trucks!
    for (const tc of this.trafficCars) {
      if (tc.melted) continue;
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.24, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.pos.copy(tc.mesh.position);
      } else {
        tc.orbitAng += tc.orbitSpd * dt;
        const x = Math.cos(tc.orbitAng) * tc.orbitR;
        const z = Math.sin(tc.orbitAng) * tc.orbitR;
        const nx = Math.cos(tc.orbitAng + Math.sign(tc.orbitSpd) * 0.05) * tc.orbitR;
        const nz = Math.sin(tc.orbitAng + Math.sign(tc.orbitSpd) * 0.05) * tc.orbitR;
        tc.mesh.position.set(x, 0.22, z);
        tc.mesh.rotation.y = Math.atan2(nx - x, nz - z);
        tc.pos.copy(tc.mesh.position);
      }
    }

    // Animate smashed barrels/crates physics!
    for (const d of this.destructibles) {
      if (!d.hit) continue;
      d.vel.y -= 24 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.angVel.x * dt;
      d.mesh.rotation.y += d.angVel.y * dt;
      if (d.mesh.position.y < 0.7) {
        d.mesh.position.y = 0.7;
        d.vel.y *= -0.35;
        d.vel.x *= 0.82;
        d.vel.z *= 0.82;
      }
      d.pos.copy(d.mesh.position);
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

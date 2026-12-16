import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const HOUSE_VILLAGE_HALF_SIZE = 320;
const RIVER_HALF_W = 54;
const BRIDGE_HALF_LEN = 58;
const BRIDGE_HALF_W = 12.0;

function createSignTex(text, bg = '#0f172a', fg = '#fef08a') {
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

function createGrassTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3f8624';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#4ca12c' : '#336f1c';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

function createRiverWaterTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.28)' : 'rgba(12, 74, 110, 0.25)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 6, 26);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 24);
  return tex;
}

/**
 * 🏠🌉🏘️ HOUSE -> RIVER BRIDGE -> VILLAGE MAP!
 * - West Bank (x: -320 .. -56): Your Luxury 3-Story House, Backyard Pool, Garden & Driveway!
 * - Center (x: -56 .. +56): Sparkling Flowing River with Sailboats + Grand Red/Gold Suspension Bridge!
 * - East Bank (x: +56 .. +320): Bustling Riverfront Village with Traffic Lights, School, Shops, Fountain & AI Cars!
 */
export class HouseVillageMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isHouseVillage = true;
    this.arenaHalfSize = HOUSE_VILLAGE_HALF_SIZE;
    this.halfRoad = HOUSE_VILLAGE_HALF_SIZE;
    this.totalLength = 1200;

    // Spawn right on My House driveway facing East (+X) straight toward the Grand River Bridge & Village!
    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(-148, 0.22, 0),
        tangent: new THREE.Vector3(1, 0, 0),
        right: new THREE.Vector3(0, 0, 1),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏠 우리집 앞마당 → 🌉 강다리 건너 마을!',
        zoneSub: 'MY HOUSE • CROSS THE RIVER BRIDGE TO THE VILLAGE!',
        routeNo: 'HOME',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.trafficLights = [];
    this.classroomActors = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.riverBoats = [];
    this.riverWaterTex = null;
    this.fountainWater = null;
    // Interactive 3D Printer & Couch inside My House (West Bank x = -212, z = 0)!
    this.printerPos = new THREE.Vector3(-223.5, 0.22, -11.5);
    this.printerHead = null;
    this.printObject = null;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;

    this._setupLightingAndSky();
    this._buildTerrainAndRiver();
    this._buildGrandRiverBridge();
    this._buildWestBankMyHouse();
    this._buildEastBankVillage();
    this._buildVillageTrafficAndPortals();

    this.setVisible(false);
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  /**
   * Smooth cosine arch bridge elevation matching the 3D bridge deck planks!
   */
  _getBridgeDeckY(x) {
    const t = Math.max(-1, Math.min(1, x / BRIDGE_HALF_LEN));
    return 0.22 + 6.6 * 0.5 * (1 + Math.cos(Math.PI * t));
  }

  getTerrainHeightAt(x = 0, z = 0) {
    if (Math.abs(x) <= BRIDGE_HALF_LEN && Math.abs(z) <= BRIDGE_HALF_W + 0.5) {
      return this._getBridgeDeckY(x);
    }
    if (Math.abs(x) < RIVER_HALF_W) {
      return -0.35; // River water level
    }
    return 0.22;
  }

  isInWater(x = 0, z = 0) {
    // Crossing the Grand River Bridge is 100% dry! Going off the bridge into the river splashes into water!
    if (Math.abs(x) < RIVER_HALF_W - 1.5 && Math.abs(z) > BRIDGE_HALF_W + 0.4) {
      return true;
    }
    return false;
  }

  getWaterRespawnPos(pos) {
    if (pos && pos.x >= 0) {
      return new THREE.Vector3(78, 0.35, 0); // East Bank Village bridge entrance
    }
    return new THREE.Vector3(-78, 0.35, 0); // West Bank My House bridge entrance
  }

  /**
   * Keep cars cleanly on the bridge road deck (guardrails prevent driving off sideways or clipping through bridge sides)
   */
  resolveWallCollision(pos, prevX, prevZ, radius = 1.5) {
    if (!pos) return false;
    // Bridge guardrails along z = ±11.6 when driving across the river bridge
    if (Math.abs(pos.x) <= BRIDGE_HALF_LEN - 1 && Math.abs(prevZ) <= BRIDGE_HALF_W - 0.5) {
      const limitZ = BRIDGE_HALF_W - 0.6 - radius * 0.5;
      if (Math.abs(pos.z) > limitZ) {
        pos.z = Math.sign(pos.z) * limitZ;
        return true;
      }
    }
    return false;
  }

  getClosestRoadSample(worldPos) {
    const groundY = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '🏘️ 강 건너 마을 · 주택가 & 상점 거리';
    let zoneSub = 'RIVERFRONT VILLAGE • DRIVE ACROSS THE BRIDGE TO MY HOUSE!';
    let routeNo = 'TOWN';

    if (Math.abs(worldPos.x) <= BRIDGE_HALF_LEN && Math.abs(worldPos.z) <= BRIDGE_HALF_W + 2) {
      zoneName = '🌉 우리집 ↔ 마을 리버 브리지 (강다리)';
      zoneSub = 'GRAND RIVER SUSPENSION BRIDGE • SCENIC CROSSING';
      routeNo = 'BRDG';
    } else if (Math.abs(worldPos.x) < RIVER_HALF_W) {
      zoneName = '🌊 에메랄드 강 (리버)';
      zoneSub = 'EMERALD RIVER • [M] YACHT OR SWIM!';
      routeNo = 'RIVR';
    } else if (worldPos.x <= -BRIDGE_HALF_LEN) {
      zoneName = '🏠 나의 3층 럭셔리 우리집 · 정원 & 수영장';
      zoneSub = 'MY HOUSE ESTATE • DRIVE EAST ACROSS THE BRIDGE TO THE VILLAGE';
      routeNo = 'HOME';
    } else if (worldPos.x > 235 && worldPos.z < -20) {
      zoneName = '🏫 강변 마을 학교 & 운동장';
      zoneSub = 'RIVER VILLAGE SCHOOL • WALK-IN CLASSROOM';
      routeNo = 'SCHL';
    } else if (Math.hypot(worldPos.x - 172, worldPos.z + 52) < 35) {
      zoneName = '⛲ 강변 마을 중앙 분수 광장';
      zoneSub = 'VILLAGE FOUNTAIN PLAZA';
      routeNo = 'PLZA';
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
      tangent: new THREE.Vector3(1, 0, 0),
      right: new THREE.Vector3(0, 0, 1),
      height: groundY,
      lateral: 0,
      arenaHalf: HOUSE_VILLAGE_HALF_SIZE,
      activeExit,
      zoneName,
      zoneSub,
      routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2200, 28, 18);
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
          vec3 col = mix(horizonColor, midColor, smoothstep(-0.04, 0.25, h));
          col = mix(col, topColor, smoothstep(0.22, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyDome);

    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.7);
    this.scene.add(this.ambientLight);
    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#3f7d20', 0.85);
    this.scene.add(this.hemiLight);
    this.sunLight = new THREE.DirectionalLight('#fffbeb', 1.85);
    this.sunLight.position.set(160, 240, 120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 700;
    const d = 260;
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
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e3a8a');
      this.sunLight.intensity = 0.65;
      this.hemiLight.intensity = 0.45;
      this.scene.fog = new THREE.FogExp2('#0f172a', 0.0012);
    } else if (mode === 'sunset') {
      u.topColor.value.set('#1e3a8a');
      u.midColor.value.set('#f97316');
      u.horizonColor.value.set('#fde68a');
      this.sunLight.intensity = 1.65;
      this.hemiLight.intensity = 0.78;
      this.scene.fog = new THREE.FogExp2('#fed7aa', 0.00075);
    } else {
      u.topColor.value.set('#1d4ed8');
      u.midColor.value.set('#60a5fa');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.intensity = 1.95;
      this.hemiLight.intensity = 0.9;
      this.scene.fog = new THREE.FogExp2('#dbeafe', 0.00065);
    }
  }

  _buildTerrainAndRiver() {
    const grassMat = new THREE.MeshStandardMaterial({ map: createGrassTex(), roughness: 0.92 });
    const stoneWallMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.8 });
    const sandMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.9 });

    // West Bank Grass Ground (x: -360 .. -54)
    const westW = 310;
    const westGround = new THREE.Mesh(new THREE.BoxGeometry(westW, 2.0, 720), grassMat);
    westGround.position.set(-RIVER_HALF_W - westW * 0.5, -0.78, 0);
    westGround.receiveShadow = true;
    this.group.add(westGround);

    // East Bank Grass Ground (x: +54 .. +360)
    const eastW = 310;
    const eastGround = new THREE.Mesh(new THREE.BoxGeometry(eastW, 2.0, 720), grassMat);
    eastGround.position.set(RIVER_HALF_W + eastW * 0.5, -0.78, 0);
    eastGround.receiveShadow = true;
    this.group.add(eastGround);

    // Riverbank Stone Embankment Walls & Sandy Shore Strips along BOTH sides of the river!
    [-RIVER_HALF_W, RIVER_HALF_W].forEach((bx) => {
      const emb = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 720), stoneWallMat);
      emb.position.set(bx, -0.76, 0);
      const shore = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.35, 720), sandMat);
      shore.position.set(bx > 0 ? bx - 3.6 : bx + 3.6, -1.35, 0);
      this.group.add(emb, shore);
    });

    // Sparkling Flowing Turquoise River Surface (x: -54 .. +54, z: -360 .. +360)!
    this.riverWaterTex = createRiverWaterTex();
    const riverMat = new THREE.MeshStandardMaterial({
      map: this.riverWaterTex,
      color: '#38bdf8',
      emissive: '#0369a1',
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.25,
    });
    const riverBed = new THREE.Mesh(new THREE.PlaneGeometry(RIVER_HALF_W * 2 + 8, 720), riverMat);
    riverBed.rotation.x = -Math.PI / 2;
    riverBed.position.set(0, -0.55, 0);
    this.group.add(riverBed);

    // 3 Scenic Sailboats gliding smoothly up & down the river under the bridge!
    const hullWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
    const sailColors = ['#ef4444', '#facc15', '#22c55e'];
    [-26, 0, 26].forEach((bx, idx) => {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 8.2), hullWhite);
      hull.position.y = 0.25;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.2, 8), stoneWallMat);
      mast.position.set(0, 3.6, 0.2);
      const sail = new THREE.Mesh(
        new THREE.ConeGeometry(2.2, 5.0, 3),
        new THREE.MeshStandardMaterial({ color: sailColors[idx], roughness: 0.55 })
      );
      sail.position.set(0, 3.8, -0.4);
      boat.add(hull, mast, sail);
      boat.position.set(bx, -0.5, -180 + idx * 140);
      this.group.add(boat);
      this.riverBoats.push({
        group: boat,
        x: bx,
        z: -180 + idx * 140,
        dir: idx % 2 === 0 ? 1 : -1,
        speed: 9 + idx * 2.5,
      });
    });
  }

  _buildGrandRiverBridge() {
    const bg = new THREE.Group();
    const asphaltMat = new THREE.MeshStandardMaterial({ color: '#272c36', roughness: 0.82 });
    const redSteelMat = new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.65, roughness: 0.28 });
    const goldCableMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.82, roughness: 0.22 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.72 });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    // 16 Smooth Arched Bridge Road Deck Segments matching _getBridgeDeckY(x) precisely!
    const segs = 16;
    const stepX = (BRIDGE_HALF_LEN * 2) / segs;
    for (let i = 0; i < segs; i++) {
      const x0 = -BRIDGE_HALF_LEN + i * stepX;
      const x1 = x0 + stepX;
      const xm = (x0 + x1) * 0.5;
      const y0 = this._getBridgeDeckY(x0);
      const y1 = this._getBridgeDeckY(x1);
      const ym = (y0 + y1) * 0.5;
      const len = Math.hypot(stepX, y1 - y0) + 0.25;
      const angle = Math.atan2(y1 - y0, stepX);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.7, BRIDGE_HALF_W * 2), asphaltMat);
      deck.position.set(xm, ym - 0.35, 0);
      deck.rotation.z = angle;
      deck.receiveShadow = true;

      const centerDash = new THREE.Mesh(new THREE.BoxGeometry(len * 0.65, 0.05, 0.35), yellowLineMat);
      centerDash.position.set(xm, ym + 0.03, 0);
      centerDash.rotation.z = angle;

      // Raised Sidewalks + Crimson Safety Guardrails on both edges of the bridge!
      [-BRIDGE_HALF_W + 0.45, BRIDGE_HALF_W - 0.45].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 1.15, 0.55), redSteelMat);
        rail.position.set(xm, ym + 0.55, rz);
        rail.rotation.z = angle;
        bg.add(rail);
      });

      bg.add(deck, centerDash);
    }

    // Twin Iconic Red Steel Suspension Towers at x = -28 and x = +28!
    [-28, 28].forEach((tx) => {
      const towerBaseY = this._getBridgeDeckY(tx);
      const pier = new THREE.Mesh(new THREE.BoxGeometry(4.2, towerBaseY + 3.5, BRIDGE_HALF_W * 2 + 2), concreteMat);
      pier.position.set(tx, (towerBaseY - 3.5) * 0.5, 0);
      bg.add(pier);

      [-BRIDGE_HALF_W + 0.5, BRIDGE_HALF_W - 0.5].forEach((tz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(2.1, 24, 2.1), redSteelMat);
        leg.position.set(tx, towerBaseY + 12, tz);
        leg.castShadow = true;
        bg.add(leg);
      });
      // Twin Crossbeams connecting each tower arch!
      [14, 22].forEach((cy) => {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, BRIDGE_HALF_W * 2), redSteelMat);
        cross.position.set(tx, towerBaseY + cy, 0);
        bg.add(cross);
      });

      // Overhead Scenic Welcome Sign on BOTH bridge towers!
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 2.4, 15.5),
        new THREE.MeshBasicMaterial({ map: createSignTex(tx < 0 ? '🌉 BRIDGE TO VILLAGE →' : '← 🏠 BRIDGE TO MY HOUSE', '#991b1b', '#fef08a') })
      );
      sign.position.set(tx, towerBaseY + 11.2, 0);
      bg.add(sign);
    });

    // Sweeping Golden Suspension Cables & Vertical Hangers from x = -56 to +56!
    const cablePts = 20;
    for (let i = 0; i < cablePts; i++) {
      const x0 = -56 + (i / cablePts) * 112;
      const x1 = -56 + ((i + 1) / cablePts) * 112;
      const cableY = (x) => {
        if (Math.abs(x) <= 28) {
          return 15.0 + 14.5 * Math.pow(x / 28, 2);
        }
        const t = (Math.abs(x) - 28) / 28;
        return 29.5 * (1 - t) + 2.2 * t;
      };
      const y0 = cableY(x0);
      const y1 = cableY(x1);
      const len = Math.hypot(x1 - x0, y1 - y0);
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const xm = (x0 + x1) * 0.5;
      const ym = (y0 + y1) * 0.5;
      const deckM = this._getBridgeDeckY(xm);

      [-BRIDGE_HALF_W + 0.5, BRIDGE_HALF_W - 0.5].forEach((cz) => {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.15, 0.34, 0.34), goldCableMat);
        seg.position.set(xm, ym, cz);
        seg.rotation.z = ang;
        bg.add(seg);

        if (i % 2 === 1 && ym > deckM + 2.2) {
          const hLen = ym - deckM;
          const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.14, hLen, 0.14), goldCableMat);
          hanger.position.set(xm, deckM + hLen * 0.5, cz);
          bg.add(hanger);
        }
      });
    }

    // Glowing Golden Bridge Streetlamps!
    for (let lx = -48; lx <= 48; lx += 16) {
      const dy = this._getBridgeDeckY(lx);
      [-BRIDGE_HALF_W + 0.7, BRIDGE_HALF_W - 0.7].forEach((lz) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 6), concreteMat);
        pole.position.set(lx, dy + 2.2, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), lampGlowMat);
        bulb.position.set(lx, dy + 4.5, lz);
        bg.add(pole, bulb);
      });
    }

    this.group.add(bg);
  }

  _buildWestBankMyHouse() {
    const asphaltMat = new THREE.MeshStandardMaterial({ color: '#272c36', roughness: 0.82 });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const creamWall = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 });
    const warmBrick = new THREE.MeshStandardMaterial({ color: '#fed7aa', roughness: 0.65 });
    const slateRoof = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.8, roughness: 0.22 });
    const glassGlow = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.45, roughness: 0.15 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.68 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });

    // Paved West Avenue connecting My House circular driveway directly onto the River Bridge (x = -182 .. -56)!
    const westRoad = new THREE.Mesh(new THREE.PlaneGeometry(130, 22), asphaltMat);
    westRoad.rotation.x = -Math.PI / 2;
    westRoad.position.set(-120, 0.235, 0);
    westRoad.receiveShadow = true;
    const westCenter = new THREE.Mesh(new THREE.PlaneGeometry(118, 0.45), yellowLineMat);
    westCenter.rotation.x = -Math.PI / 2;
    westCenter.position.set(-116, 0.245, 0);
    const drivewayPad = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 0.08, 28), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.72 }));
    drivewayPad.position.set(-164, 0.22, 0);
    this.group.add(westRoad, westCenter, drivewayPad);

    // 🏠 MY GRAND 3-STORY WALK-IN LUXURY HOUSE (centered at x = -212, z = 0, facing East toward the Bridge!)
    const hg = new THREE.Group();
    hg.position.set(-212, 0.22, 0);

    const floor1 = new THREE.Mesh(new THREE.PlaneGeometry(32, 34), new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.6 }));
    floor1.rotation.x = -Math.PI / 2;
    floor1.position.y = 0.05;
    // Open Walk-In 1F Walls (wide 12m glowing archway facing East +X!)
    const backW = new THREE.Mesh(new THREE.BoxGeometry(1.0, 14, 34), creamWall);
    backW.position.set(-15.5, 7, 0);
    const sideN = new THREE.Mesh(new THREE.BoxGeometry(32, 14, 1.0), creamWall);
    sideN.position.set(0, 7, -16.5);
    const sideS = sideN.clone();
    sideS.position.z = 16.5;
    const frontN = new THREE.Mesh(new THREE.BoxGeometry(1.0, 14, 11), creamWall);
    frontN.position.set(15.5, 7, -11.5);
    const frontS = frontN.clone();
    frontS.position.z = 11.5;
    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 8.6, 12.5), creamWall);
    frontTop.position.set(15.5, 9.7, 0);

    // 2F & 3F Luxury Upper Floors + Pitched Villa Roof + Golden Balcony!
    const upperBox = new THREE.Mesh(new THREE.BoxGeometry(28, 7.5, 28), warmBrick);
    upperBox.position.set(-1, 17.7, 0);
    upperBox.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(22, 7.2, 4), slateRoof);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-1, 25.0, 0);
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.45, 16), goldMat);
    balcony.position.set(15.8, 7.4, 0);

    // Panoramic Glowing Windows on 2F & 3F!
    [-9, 0, 9].forEach((wz) => {
      const win2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 4.4), glassGlow);
      win2.position.set(16.1, 10.6, wz);
      const win3 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.8, 4.2), glassGlow);
      win3.position.set(13.1, 17.8, wz);
      hg.add(win2, win3);
    });

    // Cozy Walk-In Living Room, Plush L-Shaped Couch, Interactive 3D Printer, Gaming PC, Kitchen, Dining & Bedroom inside 1F!
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.9 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(-1.5, 0.08, 0.5);

    // 🛋️ Plush L-Shaped Luxury Living Room Couch + Throw Pillows + Coffee Table + Floor Lamp!
    const couchMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.72 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.68 });
    const pillowRed = new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.75 });
    const pillowGold = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.75 });
    const couchG = new THREE.Group();
    couchG.position.set(-6.5, 0, -0.5);
    const seatMain = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 7.6), couchMat);
    seatMain.position.set(0, 0.42, 0);
    const backMain = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 7.6), couchMat);
    backMain.position.set(0.95, 0.92, 0);
    const chaise = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.75, 2.3), couchMat);
    chaise.position.set(-1.2, 0.42, -2.65);
    const armS = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 0.55), cushionMat);
    armS.position.set(0, 0.65, 3.65);
    const pil1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.85), pillowGold);
    pil1.position.set(0.4, 1.02, -2.2);
    const pil2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.85), pillowRed);
    pil2.position.set(0.4, 1.02, 2.2);
    couchG.add(seatMain, backMain, chaise, armS, pil1, pil2);

    const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 3.4), woodMat);
    coffeeTable.position.set(-10.2, 0.28, 0.2);
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 6.2), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));
    tvStand.position.set(-14.2, 0.48, 0.2);
    const tv = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.9, 5.6), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
    tv.position.set(-14.6, 2.75, 0.2);

    // 🖨️ INTERACTIVE 3D PRINTER WORKBENCH & RGB GAMING PC DESK (North Corner: local x = -11.5, z = -11.5 -> world -223.5, -11.5)!
    const desk3D = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.05, 2.2), woodMat);
    desk3D.position.set(-11.5, 0.52, -13.2);
    const printerG = new THREE.Group();
    printerG.position.set(-11.5, 1.05, -13.2);
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.5), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.3 }));
    pBase.position.y = 0.12;
    const pFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 0.14), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.6 }));
    pFrameL.position.set(-0.72, 0.95, 0);
    const pFrameR = pFrameL.clone();
    pFrameR.position.x = 0.72;
    const pTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.16), pFrameL.material);
    pTopBar.position.set(0, 1.75, 0);
    const pBed = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 1.15), new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 0.85 }));
    pBed.position.y = 0.28;
    this.printerHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.5 }));
    this.printerHead.position.set(0, 1.15, 0);
    this.printObject = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), goldMat);
    this.printObject.position.set(0, 0.58, 0);
    printerG.add(pBase, pFrameL, pFrameR, pTopBar, pBed, this.printerHead, this.printObject);

    const printerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.15, 22),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
    );
    printerRing.rotation.x = -Math.PI / 2;
    printerRing.position.set(-11.5, 0.09, -11.5);
    const printerSign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.85, 0.15),
      new THREE.MeshBasicMaterial({ map: createSignTex('🖨️ 3D PRINTER [P]', '#0f172a', '#38bdf8') })
    );
    printerSign.position.set(-11.5, 3.65, -14.2);

    // 🖥️ RGB Gaming PC Monitor & Chair right next to the 3D Printer!
    const pcDesk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 1.9), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45 }));
    pcDesk.position.set(-5.5, 0.5, -13.4);
    const pcScreen = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.12), new THREE.MeshBasicMaterial({ color: '#a855f7' }));
    pcScreen.position.set(-5.5, 1.65, -13.9);
    const pcChair = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 1.1), new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.6 }));
    pcChair.position.set(-5.5, 0.7, -11.6);

    // 🍽️ Kitchen Counter, Fridge & Dining Table with 4 Chairs on the East-North Side!
    const counter = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.15, 1.8), whiteMat);
    counter.position.set(5.5, 0.58, -13.6);
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.2, 1.8), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.65, roughness: 0.22 }));
    fridge.position.set(10.2, 1.6, -13.6);
    const diningTbl = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 2.4), woodMat);
    diningTbl.position.set(5.8, 0.5, -7.8);
    [[-1.2, -1.7], [1.2, -1.7], [-1.2, 1.7], [1.2, 1.7]].forEach(([cx, cz]) => {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.85), creamWall);
      ch.position.set(5.8 + cx, 0.48, -7.8 + cz);
      hg.add(ch);
    });

    // 📚 Bookshelf + Cozy Bedroom Corner (King Bed, Nightstand Lamp & Wall Mirror!)
    const bookshelf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.8, 4.2), woodMat);
    bookshelf.position.set(-14.3, 1.9, 10.5);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 3.8), whiteMat);
    bed.position.set(-7.5, 0.48, 10.8);
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 3.85), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.7 }));
    duvet.position.set(-6.7, 1.0, 10.8);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 0.12), new THREE.MeshStandardMaterial({ color: '#e0f2fe', metalness: 0.95, roughness: 0.05 }));
    mirror.position.set(-7.5, 2.2, 15.8);
    const chandelier = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 10), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
    chandelier.position.set(0, 6.2, 0);

    const houseSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.8, 16.5),
      new THREE.MeshBasicMaterial({ map: createSignTex('🏠 MY LUXURY HOUSE · 우리집', '#14532d', '#fef08a') })
    );
    houseSign.position.set(16.3, 14.5, 0);
    hg.add(
      floor1, backW, sideN, sideS, frontN, frontS, frontTop, upperBox, roof, balcony,
      rug, couchG, coffeeTable, tvStand, tv,
      desk3D, printerG, printerRing, printerSign, pcDesk, pcScreen, pcChair,
      counter, fridge, diningTbl, bookshelf, bed, duvet, mirror, chandelier, houseSign
    );
    this.group.add(hg);

    // 🏊‍♂️ Backyard Sparkling Swimming Pool & Sun Deck beside My House!
    const deck = new THREE.Mesh(new THREE.BoxGeometry(26, 0.25, 22), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.65 }));
    deck.position.set(-206, 0.26, -34);
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(19, 0.3, 14),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.55, roughness: 0.12 })
    );
    pool.position.set(-206, 0.32, -34);
    this.group.add(deck, pool);

    // Lush Garden Trees framing My House & West Riverfront!
    const trunkMat = woodMat;
    const leafGreens = ['#16a34a', '#22c55e', '#ec4899']; // Green + Pink Cherry Blossom trees!
    const treeCoords = [
      [-172, -28], [-172, 28], [-140, -26], [-140, 26], [-102, -24], [-102, 24],
      [-74, -34], [-74, 34], [-74, -85], [-74, 85], [-245, -18], [-245, 24],
    ];
    treeCoords.forEach(([tx, tz], i) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 4.4, 7), trunkMat);
      trunk.position.set(tx, 2.4, tz);
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(3.1, 0),
        new THREE.MeshStandardMaterial({ color: leafGreens[i % leafGreens.length], roughness: 0.85 })
      );
      crown.position.set(tx, 5.8, tz);
      this.group.add(trunk, crown);
    });
  }

  _buildEastBankVillage() {
    const asphaltMat = new THREE.MeshStandardMaterial({ color: '#272c36', roughness: 0.82 });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });

    // East Bank Village Road Grid (Main E-W Avenue z = 0, North/South Streets z = ±105, N-S Boulevards x = 120, 225)!
    const addRoad = (x, z, w, d, horiz) => {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asphaltMat);
      r.rotation.x = -Math.PI / 2;
      r.position.set(x, 0.235, z);
      r.receiveShadow = true;
      const line = new THREE.Mesh(new THREE.PlaneGeometry(horiz ? w - 6 : 0.42, horiz ? 0.42 : d - 6), yellowLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.245, z);
      this.group.add(r, line);
    };
    addRoad(182, 0, 250, 22, true);
    addRoad(182, -105, 220, 18, true);
    addRoad(182, 105, 220, 18, true);
    addRoad(120, 0, 20, 320, false);
    addRoad(225, 0, 20, 320, false);

    // 🚦 TWO WORKING 4-WAY OVERHEAD TRAFFIC LIGHTS at (120, 0) & (225, 0)!
    const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.35 });
    const housingMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 });
    [
      { x: 120, z: 0, phase: 0 },
      { x: 225, z: 0, phase: 7 },
    ].forEach((ix) => {
      const nsRed = new THREE.MeshBasicMaterial({ color: '#450a0a' });
      const nsYel = new THREE.MeshBasicMaterial({ color: '#422006' });
      const nsGrn = new THREE.MeshBasicMaterial({ color: '#22c55e' });
      const ewRed = new THREE.MeshBasicMaterial({ color: '#ff2424' });
      const ewYel = new THREE.MeshBasicMaterial({ color: '#422006' });
      const ewGrn = new THREE.MeshBasicMaterial({ color: '#052e16' });

      const addHead = (hx, hy, hz, rotY, isNS) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.3, 0.65), housingMat);
        box.position.set(hx, hy, hz);
        box.rotation.y = rotY;
        const rL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), isNS ? nsRed : ewRed);
        rL.position.set(0, 0.68, 0.32);
        const yL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), isNS ? nsYel : ewYel);
        yL.position.set(0, 0, 0.32);
        const gL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), isNS ? nsGrn : ewGrn);
        gL.position.set(0, -0.68, 0.32);
        box.add(rL, yL, gL);
        this.group.add(box);
      };

      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 8.2, 8), poleMat);
      p1.position.set(ix.x + 12, 4.3, ix.z + 12);
      const a1 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.28, 0.28), poleMat);
      a1.position.set(ix.x + 6, 7.9, ix.z + 12);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 8.2, 8), poleMat);
      p2.position.set(ix.x - 12, 4.3, ix.z - 12);
      const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 12), poleMat);
      a2.position.set(ix.x - 12, 7.9, ix.z - 6);
      this.group.add(p1, a1, p2, a2);

      addHead(ix.x + 5, 7.4, ix.z + 12, Math.PI, true);
      addHead(ix.x - 12, 7.4, ix.z - 5, Math.PI / 2, false);

      this.trafficLights.push({
        x: ix.x,
        z: ix.z,
        phaseOffset: ix.phase,
        nsState: 'green',
        ewState: 'red',
        nsRed, nsYel, nsGrn, ewRed, ewYel, ewGrn,
      });
    });

    // ⛲ Central Village Fountain Square at (172, -52)!
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(20, 20.5, 0.25, 24), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.72 }));
    plaza.position.set(172, 0.24, -52);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.8, 1.3, 20), whiteMat);
    basin.position.set(172, 0.85, -52);
    this.fountainWater = new THREE.Mesh(
      new THREE.CylinderGeometry(6.4, 6.4, 0.3, 20),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.6, roughness: 0.14 })
    );
    this.fountainWater.position.set(172, 1.45, -52);
    const monument = new THREE.Mesh(new THREE.BoxGeometry(2.6, 9.5, 2.6), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 }));
    monument.position.set(172, 5.2, -52);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.8, 4), new THREE.MeshStandardMaterial({ color: '#2563eb' }));
    spire.rotation.y = Math.PI / 4;
    spire.position.set(172, 11.8, -52);
    this.group.add(plaza, basin, this.fountainWater, monument, spire);

    // 🏪 24H Convenience Store at (156, 52) — full [B] shopping!
    const store = createConvenienceStoreMesh('🏪 강변 마을 24시 편의점');
    store.group.position.set(156, 0.22, 52);
    store.group.rotation.y = Math.PI;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({ pos: new THREE.Vector3(156, 0.22, 42), radius: 18, name: '🏪 강변 마을 24시 편의점' });

    // 🏫 Walk-In River Village School with Animated Teacher & Studying Students at (268, -54)!
    const sg = new THREE.Group();
    sg.position.set(268, 0.22, -54);
    const schoolWall = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.6 });
    const schoolRoof = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.5 });
    const sFloor = new THREE.Mesh(new THREE.PlaneGeometry(32, 18), new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.6 }));
    sFloor.rotation.x = -Math.PI / 2;
    sFloor.position.y = 0.05;
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(32, 9.5, 0.8), schoolWall);
    sBack.position.set(0, 4.75, -8.6);
    const sLeft = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.5, 18), schoolWall);
    sLeft.position.set(-15.6, 4.75, 0);
    const sRight = sLeft.clone();
    sRight.position.x = 15.6;
    const sFrontL = new THREE.Mesh(new THREE.BoxGeometry(11, 9.5, 0.8), schoolWall);
    sFrontL.position.set(-10.5, 4.75, 8.6);
    const sFrontR = sFrontL.clone();
    sFrontR.position.x = 10.5;
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(34, 1.3, 20), schoolRoof);
    sRoof.position.y = 10.1;
    const sSign = new THREE.Mesh(
      new THREE.BoxGeometry(20, 3.0, 0.4),
      new THREE.MeshBasicMaterial({ map: createSignTex('🏫 강변 마을 학교 · VILLAGE SCHOOL', '#1e3a8a', '#fef08a') })
    );
    sSign.position.set(0, 8.2, 9.2);
    const chalk = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 2.6, 0.25),
      new THREE.MeshBasicMaterial({ map: createSignTex('📚 A B C · 1+1=2 · STUDY!', '#065f46', '#ffffff') })
    );
    chalk.position.set(0, 3.4, -8.1);
    sg.add(sFloor, sBack, sLeft, sRight, sFrontL, sFrontR, sRoof, sSign, chalk);

    // Animated Teacher & 4 Studying Students inside River Village School!
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
    const deskWood = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.7 });
    const teacherG = new THREE.Group();
    teacherG.position.set(1.2, 0, -6.5);
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.4, 0.32), new THREE.MeshStandardMaterial({ color: '#7c3aed' }));
    tBody.position.y = 0.85;
    const tHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
    tHead.position.y = 1.78;
    const tArmR = new THREE.Group();
    tArmR.position.set(0.35, 1.42, 0);
    const tSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.56, 0.15), new THREE.MeshStandardMaterial({ color: '#7c3aed' }));
    tSleeve.position.y = -0.24;
    tArmR.add(tSleeve);
    teacherG.add(tBody, tHead, tArmR);
    sg.add(teacherG);
    this.classroomActors.push({ kind: 'teacher', group: teacherG, armR: tArmR, head: tHead, phase: 0 });

    const sCols = ['#38bdf8', '#f472b6', '#22c55e', '#f97316'];
    [-5.5, -1.8, 1.8, 5.5].forEach((dx, idx) => {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.2), deskWood);
      desk.position.set(dx, 0.45, -1.6);
      const stG = new THREE.Group();
      stG.position.set(dx, 0.48, -0.75);
      stG.rotation.y = Math.PI;
      const stTorso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.26), new THREE.MeshStandardMaterial({ color: sCols[idx] }));
      stTorso.position.y = 0.32;
      const stHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
      stHead.position.y = 0.82;
      const stArmR = new THREE.Group();
      stArmR.position.set(0.28, 0.5, 0.08);
      stArmR.add(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.45, 0.13), new THREE.MeshStandardMaterial({ color: sCols[idx] })));
      const stArmL = new THREE.Group();
      stArmL.position.set(-0.28, 0.5, 0.08);
      stArmL.add(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.45, 0.13), new THREE.MeshStandardMaterial({ color: sCols[idx] })));
      stG.add(stTorso, stHead, stArmR, stArmL);
      sg.add(desk, stG);
      this.classroomActors.push({ kind: 'student', head: stHead, armR: stArmR, armL: stArmL, phase: idx * 1.4, raisesHand: idx % 2 === 0 });
    });
    this.group.add(sg);

    // 🏘️ Colorful Cozy Village Houses, Shops, Bakery & Fire Station lining the East Bank!
    const wallPalette = ['#fef3c7', '#dbeafe', '#fce7f3', '#dcfce7', '#ffedd5', '#ede9fe'];
    const roofPalette = ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed', '#0f172a'];
    const winGlowMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.7 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.88 });

    const housePlots = [
      [88, -48, 16, 8.2, 14, '🥐 강변 베이커리'],
      [88, 48, 16, 8.6, 14, '☕ 리버뷰 카페'],
      [88, -148, 15, 7.6, 13, null],
      [88, 148, 15, 7.8, 13, null],
      [158, -148, 18, 9.2, 14, '🚒 마을 119 소방서'],
      [194, -148, 16, 8.0, 14, null],
      [194, 52, 16, 8.4, 14, '🍕 피자 하우스'],
      [158, 148, 16, 8.0, 13, null],
      [194, 148, 18, 9.4, 14, '🚓 마을 경찰서'],
      [268, 52, 18, 9.0, 15, '🛒 마을 마트'],
      [268, 148, 16, 8.2, 14, null],
      [268, -148, 16, 8.0, 14, null],
    ];
    housePlots.forEach(([hx, hz, w, h, d, label], i) => {
      const hg = new THREE.Group();
      hg.position.set(hx, 0.22, hz);
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: wallPalette[i % wallPalette.length], roughness: 0.62 }));
      body.position.y = h * 0.5;
      body.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 4.2, 4), new THREE.MeshStandardMaterial({ color: roofPalette[i % roofPalette.length], roughness: 0.5 }));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = h + 2.0;
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.3), doorMat);
      door.position.set(0, 1.6, d * 0.5 + 0.12);
      const winL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.3), winGlowMat);
      winL.position.set(-w * 0.28, h * 0.58, d * 0.5 + 0.12);
      const winR = winL.clone();
      winR.position.x = w * 0.28;
      hg.add(body, roof, door, winL, winR);
      if (label) {
        const sMesh = new THREE.Mesh(
          new THREE.BoxGeometry(Math.min(w - 1, 13), 2.2, 0.35),
          new THREE.MeshBasicMaterial({ map: createSignTex(label, '#0f172a', '#fef08a') })
        );
        sMesh.position.set(0, h - 1.1, d * 0.5 + 0.24);
        hg.add(sMesh);
      }
      this.group.add(hg);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 4.0, 6), trunkMat);
      trunk.position.set(hx + w * 0.68, 2.2, hz - 3);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 0), leafMat);
      crown.position.set(hx + w * 0.68, 5.2, hz - 3);
      this.group.add(trunk, crown);
    });
  }

  _buildVillageTrafficAndPortals() {
    // 10 Cruising AI Traffic Cars on the East Bank Village Boulevards!
    const colors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316', '#f8fafc', '#06b6d4'];
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.15 });
    const lanes = [
      { axis: 'z', fixed: 124.5, dir: 1, min: -145, max: 145 },
      { axis: 'z', fixed: 115.5, dir: -1, min: -145, max: 145 },
      { axis: 'z', fixed: 229.5, dir: 1, min: -145, max: 145 },
      { axis: 'z', fixed: 220.5, dir: -1, min: -145, max: 145 },
      { axis: 'x', fixed: 4.5, dir: 1, min: 76, max: 280 },
      { axis: 'x', fixed: -4.5, dir: -1, min: 76, max: 280 },
      { axis: 'x', fixed: -101, dir: 1, min: 76, max: 280 },
      { axis: 'x', fixed: 109, dir: -1, min: 76, max: 280 },
    ];
    for (let i = 0; i < 10; i++) {
      const ln = lanes[i % lanes.length];
      const cg = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.9, 4.4),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], metalness: 0.45, roughness: 0.3 })
      );
      body.position.y = 0.82;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 2.2), glassMat);
      cab.position.set(0, 1.52, -0.2);
      cg.add(body, cab);
      [[-1.05, 1.3], [1.05, 1.3], [-1.05, -1.3], [1.05, -1.3]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 10), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.42, wz);
        cg.add(w);
      });

      const startPos = ln.min + ((i * 57) % (ln.max - ln.min));
      if (ln.axis === 'z') {
        cg.position.set(ln.fixed, 0.22, startPos);
        cg.rotation.y = ln.dir > 0 ? 0 : Math.PI;
      } else {
        cg.position.set(startPos, 0.22, ln.fixed);
        cg.rotation.y = ln.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      this.group.add(cg);
      this.trafficCars.push({
        mesh: cg,
        pos: cg.position.clone(),
        axis: ln.axis,
        dir: ln.dir,
        min: ln.min,
        max: ln.max,
        speed: 13 + (i % 4) * 3.5,
        radius: 2.0,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
      });
    }

    // 3 Glowing Portals at the East Village Boulevard End!
    const pConfigs = [
      { x: 294, z: -28, type: 'seoul', titleKr: '🌀 포털 → 🌉 서울 한강', subtitleEn: 'SEOUL HAN RIVER', primaryColor: '#38bdf8', secondaryColor: '#facc15' },
      { x: 294, z: 0, type: 'house', titleKr: '🌀 포털 → 🏠 101층 우리집', subtitleEn: '101F LUXURY HOUSE', primaryColor: '#22c55e', secondaryColor: '#facc15' },
      { x: 294, z: 28, type: 'village', titleKr: '🌀 포털 → 🏘️ 무한 초대형 마을', subtitleEn: 'INFINITE VILLAGE', primaryColor: '#f97316', secondaryColor: '#38bdf8' },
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
      portal.group.rotation.y = -Math.PI / 2;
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
    // Animate flowing river surface & gliding sailboats!
    if (this.riverWaterTex) {
      this.riverWaterTex.offset.y = (elapsed * 0.22) % 1;
    }
    for (const b of this.riverBoats) {
      b.z += b.dir * b.speed * dt;
      if (b.z > 290) b.z = -290;
      if (b.z < -290) b.z = 290;
      b.group.position.set(b.x, -0.52 + Math.sin(elapsed * 2.2 + b.x) * 0.14, b.z);
      b.group.rotation.y = b.dir > 0 ? 0 : Math.PI;
    }

    // Animate My House 3D Printer gliding head & spinning gold crystal print!
    if (this.printerHead) {
      this.printerHead.position.x = Math.sin(elapsed * 3.4) * 0.42;
      this.printerHead.position.z = Math.cos(elapsed * 2.5) * 0.35;
      this.printerHead.position.y = 0.88 + Math.sin(elapsed * 1.1) * 0.28;
    }
    if (this.printObject) {
      this.printObject.rotation.y = elapsed * 1.6;
    }

    // Animate River Village School teacher & students studying!
    for (const act of this.classroomActors) {
      const t = elapsed + act.phase;
      if (act.kind === 'teacher') {
        act.group.position.x = Math.sin(t * 0.75) * 2.1;
        act.armR.rotation.x = -1.1 + Math.sin(t * 3.6) * 0.35;
        act.head.rotation.y = Math.sin(t * 1.5) * 0.32;
      } else {
        act.head.rotation.x = 0.25 + Math.sin(t * 2.1) * 0.1;
        act.armR.rotation.x = -0.9 + Math.sin(t * 7.2) * 0.16;
        act.armL.rotation.x = act.raisesHand && (t % 7.5) > 5.0 ? -2.7 : -0.75;
      }
    }

    // Cycle East Bank Traffic Lights!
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

    // Update East Bank AI Traffic Cars (stopping on red traffic lights!)
    for (const tc of this.trafficCars) {
      if (tc.melted) continue;
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.24, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.pos.copy(tc.mesh.position);
      } else {
        let stopped = false;
        for (const tl of this.trafficLights) {
          if (tc.axis === 'z' && tl.nsState === 'red' && Math.abs(tc.mesh.position.x - tl.x) < 11) {
            const ahead = (tl.z - tc.mesh.position.z) * tc.dir;
            if (ahead > 11 && ahead < 19) { stopped = true; break; }
          } else if (tc.axis === 'x' && tl.ewState === 'red' && Math.abs(tc.mesh.position.z - tl.z) < 11) {
            const ahead = (tl.x - tc.mesh.position.x) * tc.dir;
            if (ahead > 11 && ahead < 19) { stopped = true; break; }
          }
        }
        if (!stopped) {
          if (tc.axis === 'z') {
            tc.mesh.position.z += tc.dir * tc.speed * dt;
            if (tc.mesh.position.z > tc.max) tc.mesh.position.z = tc.min;
            if (tc.mesh.position.z < tc.min) tc.mesh.position.z = tc.max;
          } else {
            tc.mesh.position.x += tc.dir * tc.speed * dt;
            if (tc.mesh.position.x > tc.max) tc.mesh.position.x = tc.min;
            if (tc.mesh.position.x < tc.min) tc.mesh.position.x = tc.max;
          }
        }
        tc.pos.copy(tc.mesh.position);
      }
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

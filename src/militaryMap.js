import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const MILITARY_HALF = 560; // 1,120m x 1,120m COLOSSAL Joint Military Warzone (Army + Air Force + Navy Sea!)

function createSignTex(title, subtitle, bg = '#1e293b', accent = '#facc15') {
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
  ctx.font = '900 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 62);
  ctx.fillStyle = accent;
  ctx.font = '700 24px sans-serif';
  ctx.fillText(subtitle, 256, 118);
  return new THREE.CanvasTexture(c);
}

function createRunwayTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#272b34';
  ctx.fillRect(0, 0, 256, 512);
  // Edge stripes
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(10, 0, 6, 512);
  ctx.fillRect(240, 0, 6, 512);
  // Center dashed runway line
  ctx.fillStyle = '#f8fafc';
  for (let y = 20; y < 512; y += 92) {
    ctx.fillRect(123, y, 10, 52);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  return tex;
}

function createBaseGroundTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4b5340';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.35 ? '#3f4735' : r < 0.7 ? '#555e49' : '#636c54';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

/**
 * 🎖️ JOINT MILITARY BASE (육·해·공 통합 군사 기지 오픈월드!)
 * - West Armored Depot: K2 / Abrams Main Battle Tanks + 8x8 Armored Personnel Carriers (parked & patrolling!)
 * - North Airbase: 340m Military Runway, Hangars, F-22/F-35 Fighter Jets, B-2 Stealth & B-52 Strategic Bombers + Flying Squadron!
 * - South Naval Harbor: Real swimmable/boatable Military Sea Harbor with 2 Aegis Battleships & 1 Giant Aircraft Carrier!
 */
export class MilitaryMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMilitaryBase = true;
    this.arenaHalfSize = MILITARY_HALF - 10;
    this.halfRoad = MILITARY_HALF;
    this.totalLength = 1600;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 25),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '⚔️ 리얼 대규모 전쟁터 · 중앙 격전지 (LIVE BATTLEFIELD)',
        zoneSub: '탱크·장갑차 실시간 포격전 | 남쪽 해군 전함 포격 | 상공 전투기·폭격기 출격!',
        routeNo: 'WAR',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];

    this.patrolUnits = [];
    this.flyingAircraft = [];
    this.radarDishes = [];
    this.battleShells = [];
    this.battleExplosions = [];
    this.battleFireLights = [];
    this.invaderShips = [];
    this.invaderVehicles = [];
    this.waterMesh = null;
    this.supplyZone = { pos: new THREE.Vector3(35, 0.22, 18), radius: 11 };
    this._supplyCooldown = 0;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildTerrainRunwayAndHarbor();
    this._buildArmoredDivisionTanksAndAPCs();
    this._buildForeignInvasionForce();
    this._buildBattlefieldFrontlineAndFx();
    this._buildAirbaseFightersAndBombers();
    this._buildNavalFleetBattleshipsAndCarrier();
    this._buildCommandHQAndPortals();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  isInWater(x, z) {
    // South Naval Harbor Sea (z > 142, except on the 2 concrete naval piers!)
    if (z <= 142) return false;
    const onPierWest = Math.abs(x + 80) < 12 && z < 238;
    const onPierEast = Math.abs(x - 75) < 12 && z < 238;
    if (onPierWest || onPierEast) return false;
    return true;
  }

  getWaterRespawnPos() {
    return new THREE.Vector3(0, 0.25, 118);
  }

  getTerrainHeightAt(x, z) {
    if (this.isInWater(x, z)) return -0.1;
    return 0.22;
  }

  checkSupplyBay(playerPos) {
    if (this._supplyCooldown > 0) return false;
    if (Math.hypot(playerPos.x - this.supplyZone.pos.x, playerPos.z - this.supplyZone.pos.z) < this.supplyZone.radius) {
      this._supplyCooldown = 6.0;
      return true;
    }
    return false;
  }

  getClosestRoadSample(worldPos) {
    const h = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '⚔️ 리얼 대규모 전쟁터 · 중앙 격전지';
    let zoneSub = '실시간 탱크·장갑차 포격전 | 남쪽 해군 전함 함포 사격 | 상공 전투기·폭격기 편대!';
    let routeNo = 'WAR';

    if (worldPos.z > 135) {
      zoneName = '⚓ 해전 구역 · 전함 & 항공모함 함포 사격 전선';
      zoneSub = 'NAVAL WARZONE • BATTLESHIPS & AIRCRAFT CARRIER (수륙양용·요트 항해 가능!)';
      routeNo = 'NAVY';
    } else if (worldPos.z < -65) {
      zoneName = '✈️ 전선 공군 활주로 · 전투기 & 폭격기 긴급 출격장';
      zoneSub = 'AIRSTRIKE FRONT • F-22/F-35 FIGHTERS • B-2 & B-52 BOMBERS';
      routeNo = 'AIR';
    } else if (worldPos.x < -55) {
      zoneName = '🪖 서부 기갑 전선 · 탱크 & 8륜 장갑차 돌격대 (밟아서 압살 가능!)';
      zoneSub = 'TANK BATTLEFIELD • CRUSHABLE TANKS & 8x8 APCs';
      routeNo = 'TANK';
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
        topColor: { value: new THREE.Color('#0f172a') },
        midColor: { value: new THREE.Color('#334155') },
        horizonColor: { value: new THREE.Color('#f59e0b') },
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

    this.hemiLight = new THREE.HemisphereLight('#e0f2fe', '#334155', 1.05);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#f8fafc', 0.45);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.4);
    this.sunLight.position.set(140, 210, 110);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -180;
    this.sunLight.shadow.camera.right = 180;
    this.sunLight.shadow.camera.top = 180;
    this.sunLight.shadow.camera.bottom = -180;
    this.sunLight.shadow.camera.far = 650;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e3a5f');
      this.sunLight.intensity = 1.1;
      this.sunLight.color.set('#93c5fd');
      this.hemiLight.intensity = 0.65;
      this.ambientLight.intensity = 0.35;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.intensity = 2.6;
      this.sunLight.color.set('#ffffff');
      this.hemiLight.intensity = 1.2;
      this.ambientLight.intensity = 0.55;
    } else {
      u.topColor.value.set('#0f172a');
      u.midColor.value.set('#475569');
      u.horizonColor.value.set('#fb923c');
      this.sunLight.intensity = 2.3;
      this.sunLight.color.set('#fde68a');
      this.hemiLight.intensity = 1.0;
      this.ambientLight.intensity = 0.45;
    }
  }

  _buildTerrainRunwayAndHarbor() {
    // 1. Expanded Colossal Military Battlefield Land Ground (1,340m wide, z from -620 to +142!)
    const land = new THREE.Mesh(
      new THREE.PlaneGeometry(1340, 762),
      new THREE.MeshStandardMaterial({ map: createBaseGroundTex(), roughness: 0.92 })
    );
    land.rotation.x = -Math.PI / 2;
    land.position.set(0, 0.2, -239);
    land.receiveShadow = true;
    this.group.add(land);

    // Concrete Apron & Expanded Military Road Grid
    const tarmacMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.82 });
    const centralRoadNS = new THREE.Mesh(new THREE.PlaneGeometry(28, 660), tarmacMat);
    centralRoadNS.rotation.x = -Math.PI / 2;
    centralRoadNS.position.set(0, 0.23, -188);
    const centralRoadEW = new THREE.Mesh(new THREE.PlaneGeometry(1020, 26), tarmacMat);
    centralRoadEW.rotation.x = -Math.PI / 2;
    centralRoadEW.position.set(0, 0.23, 25);
    const motorPoolPad = new THREE.Mesh(new THREE.PlaneGeometry(165, 145), tarmacMat);
    motorPoolPad.rotation.x = -Math.PI / 2;
    motorPoolPad.position.set(-140, 0.23, 18);
    this.group.add(centralRoadNS, centralRoadEW, motorPoolPad);

    // 2. Expanded North Airbase 620m Military Runway + Taxi Apron!
    const runway = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 620),
      new THREE.MeshStandardMaterial({ map: createRunwayTex(), roughness: 0.72 })
    );
    runway.rotation.x = -Math.PI / 2;
    runway.rotation.z = Math.PI / 2; // East-West Runway along z = -155!
    runway.position.set(0, 0.24, -155);
    runway.receiveShadow = true;
    this.group.add(runway);

    // Runway Edge Lights
    const rLightMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    for (let rx = -295; rx <= 295; rx += 26) {
      [-19.2, 19.2].forEach((rz) => {
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), rLightMat);
        bulb.position.set(rx, 0.45, -155 + rz);
        this.group.add(bulb);
      });
    }

    // Bomber & Fighter Concrete Apron South of Runway
    const airApron = new THREE.Mesh(new THREE.PlaneGeometry(420, 76), tarmacMat);
    airApron.rotation.x = -Math.PI / 2;
    airApron.position.set(0, 0.23, -100);
    this.group.add(airApron);

    // 3. Giant Expanded South Naval Sea Warzone (z > 142) + Wide Concrete Seawall & 2 Naval Piers!
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 1400),
      new THREE.MeshStandardMaterial({
        color: '#0369a1',
        roughness: 0.22,
        metalness: 0.35,
      })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.1, 830);
    this.waterMesh = sea;
    this.group.add(sea);

    const seawallMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 });
    const seawall = new THREE.Mesh(new THREE.BoxGeometry(1340, 2.2, 5), seawallMat);
    seawall.position.set(0, -0.5, 141);
    this.group.add(seawall);

    // Two Drivable Concrete Naval Piers stretching right beside the Battleships & Aircraft Carrier!
    [-80, 75].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 98), seawallMat);
      pier.position.set(px, -0.45, 190);
      this.group.add(pier);
      // Yellow caution stripes along pier edges
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(22.4, 0.16, 98),
        new THREE.MeshBasicMaterial({ color: '#facc15' })
      );
      stripe.position.set(px, 0.26, 190);
      this.group.add(stripe);
    });

    // Military Base Perimeter Fence Walls (West, East, North)
    const wallMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.9 });
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(540, 4.5, 2.5), wallMat);
    northWall.position.set(0, 2.25, -268);
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4.5, 412), wallMat);
    westWall.position.set(-268, 2.25, -62);
    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4.5, 412), wallMat);
    eastWall.position.set(268, 2.25, -62);
    this.group.add(northWall, westWall, eastWall);
  }

  _createTankMesh(colorHex = '#4b5b3a') {
    const g = new THREE.Group();
    const armor = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.62, metalness: 0.35 });
    const dark = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.9 });
    const steel = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.35 });

    // Tracks
    [-1.55, 1.55].forEach((tx) => {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.05, 6.4), dark);
      track.position.set(tx, 0.52, 0);
      g.add(track);
    });
    // Sloped Armored Hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 6.2), armor);
    hull.position.set(0, 1.05, 0);
    hull.castShadow = true;
    g.add(hull);

    // Rotating Turret + Long 120mm Cannon Barrel!
    const turret = new THREE.Group();
    turret.position.set(0, 1.9, 0.15);
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.85, 3.1), armor);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.8, 10), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.08, 3.4);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.65, 10), dark);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.08, 2.1);
    const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.24, 10), dark);
    hatch.position.set(0.45, 0.52, -0.3);
    // Clear Allied Blue vs Foreign Invader Red faction beacon stripe on turret!
    const isEnemy = colorHex === '#7f1d1d' || colorHex === '#572017' || colorHex === '#450a0a';
    const factionStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.42, 0.2, 0.6),
      new THREE.MeshBasicMaterial({ color: isEnemy ? '#ef4444' : '#38bdf8' })
    );
    factionStrip.position.set(0, 0.36, -0.9);
    turret.add(tBody, barrel, muzzle, hatch, factionStrip);
    g.add(turret);

    return { group: g, turret };
  }

  _createApcMesh(colorHex = '#526049') {
    const g = new THREE.Group();
    const armor = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.6, metalness: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const glass = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.15 });

    // Sloped 8x8 Armored Personnel Carrier Hull (K808 / Stryker style!)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.5, 6.4), armor);
    hull.position.set(0, 1.38, 0);
    hull.castShadow = true;
    const nose = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 1.4), armor);
    nose.position.set(0, 1.2, 3.3);
    nose.rotation.x = 0.28;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 0.2), glass);
    visor.position.set(0, 1.78, 3.05);
    g.add(hull, nose, visor);

    // 8 Heavy Armored Wheels (4 per side!)
    const wGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.46, 12);
    wGeo.rotateZ(Math.PI / 2);
    [-1.42, 1.42].forEach((wx) => {
      [-2.2, -0.75, 0.75, 2.2].forEach((wz) => {
        const w = new THREE.Mesh(wGeo, dark);
        w.position.set(wx, 0.58, wz);
        g.add(w);
      });
    });

    // Roof Remote Autocannon Turret + Whip Antenna
    const turret = new THREE.Group();
    turret.position.set(0, 2.38, 0.4);
    const tBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.55, 1.45), armor);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), dark);
    gun.rotation.x = Math.PI / 2;
    gun.position.set(0, 0.06, 1.55);
    const isEnemy = colorHex === '#7f1d1d' || colorHex === '#572017' || colorHex === '#450a0a';
    const fBadge = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.16, 0.45),
      new THREE.MeshBasicMaterial({ color: isEnemy ? '#ef4444' : '#38bdf8' })
    );
    fBadge.position.set(0, 0.28, -0.35);
    turret.add(tBox, gun, fBadge);
    g.add(turret);

    return { group: g, turret };
  }

  _buildArmoredDivisionTanksAndAPCs() {
    // Sign for Army Armored Division
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(20, 5.5, 0.8),
      new THREE.MeshBasicMaterial({ map: createSignTex('🪖 기갑부대 · 탱크 & 장갑차', 'ARMORED DIVISION • TANKS & 8x8 APCs', '#1f2937', '#84cc16') })
    );
    sign.position.set(-140, 7.5, -48);
    this.group.add(sign);

    // 6 Parked Main Battle Tanks (Olive & Desert Camo — CRUSHABLE by Monster Trucks!)
    const tankColors = ['#4b5b3a', '#3f4f32', '#b49a67', '#4b5b3a', '#3f4f32', '#64748b'];
    tankColors.forEach((col, i) => {
      const t = this._createTankMesh(col);
      t.group.position.set(-192 + i * 20, 0.22, -22);
      t.group.rotation.y = Math.PI;
      this.group.add(t.group);
      this.trafficCars.push({
        mesh: t.group,
        pos: t.group.position.clone(),
        radius: 3.2,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: 1,
        speed: 0,
      });
    });

    // 5 Parked 8x8 Armored Personnel Carriers (장갑차 — CRUSHABLE by Monster Trucks!)
    const apcColors = ['#4d5d43', '#3b4a36', '#a89060', '#4d5d43', '#475569'];
    apcColors.forEach((col, i) => {
      const a = this._createApcMesh(col);
      a.group.position.set(-182 + i * 20, 0.22, 62);
      a.group.rotation.y = 0;
      this.group.add(a.group);
      this.trafficCars.push({
        mesh: a.group,
        pos: a.group.position.clone(),
        radius: 3.0,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: 1,
        speed: 0,
      });
    });

    // 5 LIVE PATROLLING MILITARY UNITS (3 Main Battle Tanks + 2 Armored APCs — ALSO CRUSHABLE by Monster Trucks!)
    const patrolConfigs = [
      { kind: 'tank', color: '#4b5b3a', cx: -110, cz: 20, rx: 58, rz: 48, speed: 0.22, phase: 0 },
      { kind: 'tank', color: '#a89060', cx: -110, cz: 20, rx: 58, rz: 48, speed: 0.22, phase: 2.1 },
      { kind: 'tank', color: '#3f4f32', cx: 95, cz: 28, rx: 52, rz: 42, speed: 0.2, phase: 4.2 },
      { kind: 'apc', color: '#4d5d43', cx: -110, cz: 20, rx: 40, rz: 32, speed: -0.32, phase: 1.0 },
      { kind: 'apc', color: '#475569', cx: 95, cz: 28, rx: 38, rz: 30, speed: -0.3, phase: 3.5 },
    ];
    patrolConfigs.forEach((cfg) => {
      const unit = cfg.kind === 'tank' ? this._createTankMesh(cfg.color) : this._createApcMesh(cfg.color);
      this.group.add(unit.group);
      const tc = {
        mesh: unit.group,
        pos: unit.group.position.clone(),
        radius: 3.1,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: 1,
        speed: 0,
      };
      this.trafficCars.push(tc);
      this.patrolUnits.push({ ...cfg, group: unit.group, turret: unit.turret, trafficRef: tc });
    });
  }

  /**
   * 🔴 FOREIGN INVASION FORCE (외국 침공 함대 + 외국 침공 탱크·장갑차 돌격대 + 적국 전투기 침투!)
   * Actively advances & fires live red artillery shells at our base — ALL tanks & armored cars are CRUSHABLE!
   */
  _buildForeignInvasionForce() {
    // 1. 5 Foreign Red-Banner Invading Warships steaming in from the South Sea — ALL SINKABLE when shot!
    const enemyBannerMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    [
      { baseX: -320, baseZ: 340, rot: 0.18, phase: 0.5 },
      { baseX: -165, baseZ: 315, rot: 0.15, phase: 0 },
      { baseX: 20, baseZ: 345, rot: -0.08, phase: 2.1 },
      { baseX: 175, baseZ: 310, rot: -0.22, phase: 4.0 },
      { baseX: 345, baseZ: 360, rot: -0.26, phase: 5.2 },
    ].forEach((cfg) => {
      const ship = this._createBattleshipMesh();
      const redBand = new THREE.Mesh(new THREE.BoxGeometry(19.2, 2.2, 34), enemyBannerMat);
      redBand.position.set(0, 12.2, 4);
      const redFlag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.2, 8.5), enemyBannerMat);
      redFlag.position.set(0, 31.5, 14);
      ship.add(redBand, redFlag);
      ship.position.set(cfg.baseX, 0, cfg.baseZ);
      ship.rotation.y = Math.PI + cfg.rot;
      this.group.add(ship);
      const shipTc = {
        mesh: ship,
        type: 'boat',
        pos: ship.position.clone(),
        radius: 16,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        sinking: false,
        sinkTimer: 0,
        dir: 1,
        speed: 0,
      };
      this.trafficCars.push(shipTc);
      this.invaderShips.push({ mesh: ship, trafficRef: shipTc, ...cfg });
    });

    // 2. 10 Foreign Invading Heavy Tanks + 6 Armored Assault APCs charging across the colossal battlefield!
    const invaderSpecs = [
      { kind: 'tank', color: '#7f1d1d', startX: 460, endX: -220, z: -260, speed: 14, phase: 0.1 },
      { kind: 'tank', color: '#572017', startX: 480, endX: -240, z: -180, speed: 13, phase: 0.55 },
      { kind: 'tank', color: '#7f1d1d', startX: 420, endX: -120, z: -38, speed: 12, phase: 0.0 },
      { kind: 'tank', color: '#572017', startX: 435, endX: -115, z: -8, speed: 10.5, phase: 0.22 },
      { kind: 'tank', color: '#7f1d1d', startX: 420, endX: -135, z: 22, speed: 11.5, phase: 0.45 },
      { kind: 'tank', color: '#450a0a', startX: 440, endX: -95, z: 54, speed: 10, phase: 0.68 },
      { kind: 'tank', color: '#7f1d1d', startX: 415, endX: -110, z: 82, speed: 12.5, phase: 0.14 },
      { kind: 'tank', color: '#572017', startX: 430, endX: -90, z: 108, speed: 11, phase: 0.82 },
      { kind: 'tank', color: '#450a0a', startX: -460, endX: 160, z: -290, speed: 13, phase: 0.3 },
      { kind: 'tank', color: '#7f1d1d', startX: 470, endX: -260, z: -340, speed: 12, phase: 0.72 },
      { kind: 'apc', color: '#7f1d1d', startX: 440, endX: -145, z: -22, speed: 16, phase: 0.1 },
      { kind: 'apc', color: '#572017', startX: 445, endX: -135, z: 10, speed: 15, phase: 0.35 },
      { kind: 'apc', color: '#7f1d1d', startX: 435, endX: -140, z: 40, speed: 17, phase: 0.6 },
      { kind: 'apc', color: '#450a0a', startX: 442, endX: -130, z: 72, speed: 15.5, phase: 0.85 },
      { kind: 'apc', color: '#7f1d1d', startX: 465, endX: -210, z: -220, speed: 18, phase: 0.42 },
      { kind: 'apc', color: '#572017', startX: 455, endX: -195, z: -310, speed: 17, phase: 0.76 },
    ];

    invaderSpecs.forEach((cfg) => {
      const unit = cfg.kind === 'tank' ? this._createTankMesh(cfg.color) : this._createApcMesh(cfg.color);
      unit.group.position.set(cfg.startX, 0.22, cfg.z);
      unit.group.rotation.y = -Math.PI / 2; // Charging Westward into the battle!
      this.group.add(unit.group);
      const tc = {
        mesh: unit.group,
        pos: unit.group.position.clone(),
        radius: 3.1,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: -1,
        speed: cfg.speed,
      };
      this.trafficCars.push(tc);
      this.invaderVehicles.push({ ...cfg, group: unit.group, turret: unit.turret, trafficRef: tc });
    });

    // 3. 2 Crimson-Wing Foreign Invading Fighter Jets swooping overhead!
    [
      { mesh: this._createFighterJetMesh('#991b1b'), radius: 165, alt: 46, speed: -0.52, phase: 0.9 },
      { mesh: this._createFighterJetMesh('#7f1d1d'), radius: 145, alt: 52, speed: -0.52, phase: 1.25 },
    ].forEach((ac) => {
      this.group.add(ac.mesh);
      this.flyingAircraft.push(ac);
    });

    // 4. Red Foreign Naval & Tank Attack Artillery Shells bombarding our lines!
    const redShellGeo = new THREE.BoxGeometry(0.55, 0.55, 6.2);
    const redShellMat = new THREE.MeshBasicMaterial({ color: '#ff2222' });
    const expGeo = new THREE.SphereGeometry(4.8, 10, 10);
    [
      { from: [-165, 11, 305], to: [-85, 2, 45], speed: 0.36 },   // Foreign Ship #1 attacking West!
      { from: [20, 11, 335], to: [10, 2, 20], speed: 0.34 },      // Foreign Ship #2 attacking Center!
      { from: [175, 11, 300], to: [82, 2, -18], speed: 0.38 },    // Foreign Ship #3 attacking HQ!
      { from: [185, 3, -15], to: [-110, 2, -10], speed: 0.52 },   // Invading Tank firing West!
      { from: [175, 3, 45], to: [-100, 2, 50], speed: 0.48 },     // Invading Tank #2 firing West!
      { from: [165, 3, 85], to: [-60, 2, 75], speed: 0.56 },      // Invading APC firing West!
    ].forEach((r, idx) => {
      const shell = new THREE.Mesh(redShellGeo, redShellMat);
      const expMat = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0 });
      const exp = new THREE.Mesh(expGeo, expMat);
      exp.position.set(r.to[0], r.to[1] + 2, r.to[2]);
      this.group.add(shell, exp);
      this.battleShells.push({
        shell,
        exp,
        expMat,
        from: new THREE.Vector3(...r.from),
        to: new THREE.Vector3(...r.to),
        speed: r.speed,
        phase: idx * 0.19 + 0.08,
      });
    });
  }

  /**
   * ⚔️ REAL BATTLEFIELD WARZONE PROPS & LIVE ARTILLERY FIRE!
   * Trenches, Sandbag Bunkers, Anti-Tank Hedgehogs, Bomb Craters, Ruined War Buildings,
   * Burning Wreckage Smoke Plumes & Live Tracer Shells + Explosions across the Frontline!
   */
  _buildBattlefieldFrontlineAndFx() {
    const sandbagMat = new THREE.MeshStandardMaterial({ color: '#a89060', roughness: 0.95 });
    const ruinMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.92 });
    const craterMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.98 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.45 });
    const fireMat = new THREE.MeshBasicMaterial({ color: '#ff5500', transparent: true, opacity: 0.85 });
    const smokeMat = new THREE.MeshBasicMaterial({ color: '#111827', transparent: true, opacity: 0.55 });

    // 1. Bomb Craters & Scorched Ground scattered across the Frontline!
    const craterSpots = [
      [-65, 10], [-30, -18], [15, -32], [55, 12], [-45, 58],
      [25, 65], [-90, 40], [85, -15], [-15, 15], [40, -5],
      [-125, -45], [120, 45],
    ];
    craterSpots.forEach(([cx, cz]) => {
      const crater = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 7.2, 0.35, 14), craterMat);
      crater.position.set(cx, 0.25, cz);
      this.group.add(crater);
    });

    // 2. Sandbag Bunkers, Trenches & Steel Anti-Tank Hedgehogs along Frontline!
    [-60, -10, 40, 88].forEach((bz) => {
      [-28, 28].forEach((bx) => {
        // Sandbag Bunker Wall
        const wall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 12), sandbagMat);
        wall.position.set(bx, 1.1, bz);
        this.group.add(wall);
        // Steel X-shaped Anti-Tank Hedgehog
        const hog = new THREE.Group();
        hog.position.set(bx + (bx < 0 ? 5 : -5), 1.1, bz);
        for (let k = 0; k < 3; k++) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.8, 0.26), steelMat);
          beam.rotation.set(k === 0 ? 0.65 : -0.65, k * 1.05, 0.55);
          hog.add(beam);
        }
        this.group.add(hog);
      });
    });

    // 3. War-Torn Ruined Concrete Buildings & Burning Flames + Rising Black Smoke Plumes!
    [
      [-75, -52],
      [62, -48],
      [135, 18],
      [-55, 86],
    ].forEach(([rx, rz]) => {
      const ruin = new THREE.Group();
      ruin.position.set(rx, 0.22, rz);
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 1.6), ruinMat);
      w1.position.set(0, 5.5, -7);
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 8.5, 14), ruinMat);
      w2.position.set(-7.5, 4.2, 0);
      const rubble = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), ruinMat);
      rubble.scale.set(1.8, 0.6, 1.5);
      rubble.position.set(2, 1.0, 1);
      // Blazing Fire & Rising Smoke Pillar!
      const flame = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6.5, 8), fireMat);
      flame.position.set(0, 3.2, 0);
      const smoke1 = new THREE.Mesh(new THREE.SphereGeometry(3.6, 8, 8), smokeMat);
      smoke1.position.set(0, 9.5, 0);
      const smoke2 = new THREE.Mesh(new THREE.SphereGeometry(4.8, 8, 8), smokeMat);
      smoke2.position.set(1.2, 16, -1.0);
      ruin.add(w1, w2, rubble, flame, smoke1, smoke2);
      this.group.add(ruin);
      this.battleFireLights.push({ flame, smoke1, smoke2, phase: rx * 0.1 });
    });

    // 4. 10 Live Animated Artillery Tracer Shells & Impact Explosions flying across the Battlefield!
    const shellGeo = new THREE.BoxGeometry(0.45, 0.45, 5.5);
    const shellMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
    const expGeo = new THREE.SphereGeometry(4.2, 10, 10);
    const shellRoutes = [
      { from: [-155, 3, -15], to: [95, 2, 15], speed: 0.48 },
      { from: [110, 3, 25], to: [-120, 2, 40], speed: 0.44 },
      { from: [-140, 3, 55], to: [65, 2, -25], speed: 0.52 },
      { from: [-116, 10, 195], to: [50, 2, -30], speed: 0.35 }, // Battleship Naval Artillery!
      { from: [112, 10, 195], to: [-70, 2, -10], speed: 0.37 }, // Battleship #2 Naval Artillery!
      { from: [0, 62, -60], to: [-45, 2, 35], speed: 0.6 },     // Fighter Jet Airstrike!
      { from: [-60, 82, 10], to: [75, 2, 45], speed: 0.5 },     // Bomber Air-Drop!
      { from: [95, 3, -10], to: [-85, 2, 10], speed: 0.55 },
    ];
    shellRoutes.forEach((r, idx) => {
      const shell = new THREE.Mesh(shellGeo, shellMat);
      const expMat = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0 });
      const exp = new THREE.Mesh(expGeo, expMat);
      exp.position.set(r.to[0], r.to[1] + 2, r.to[2]);
      this.group.add(shell, exp);
      this.battleShells.push({
        shell,
        exp,
        expMat,
        from: new THREE.Vector3(...r.from),
        to: new THREE.Vector3(...r.to),
        speed: r.speed,
        phase: idx * 0.17,
      });
    });
  }

  _createFighterJetMesh(colorHex = '#475569') {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.65, roughness: 0.3 });
    const canopy = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#0284c7', emissiveIntensity: 0.4, metalness: 0.9, roughness: 0.1 });
    const flame = new THREE.MeshBasicMaterial({ color: '#38bdf8' });

    const body = new THREE.Mesh(new THREE.ConeGeometry(1.15, 11.5, 6), mat);
    body.rotation.x = Math.PI / 2;
    body.scale.set(1.2, 0.55, 1);
    body.position.y = 1.65;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 4.2), mat);
    wings.position.set(0, 1.55, -1.2);
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 2.0), mat);
    tailL.position.set(-1.35, 2.5, -4.4);
    tailL.rotation.z = 0.3;
    const tailR = tailL.clone();
    tailR.position.x = 1.35;
    tailR.rotation.z = -0.3;
    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 8), canopy);
    cockpit.scale.set(0.75, 0.55, 2.2);
    cockpit.position.set(0, 2.05, 1.8);
    const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.25, 1.2, 8), flame);
    ab.rotation.x = Math.PI / 2;
    ab.position.set(0, 1.6, -5.9);
    g.add(body, wings, tailL, tailR, cockpit, ab);
    return g;
  }

  _createBomberMesh(isStealthB2 = false) {
    const g = new THREE.Group();
    const dark = new THREE.MeshStandardMaterial({ color: isStealthB2 ? '#111827' : '#64748b', metalness: 0.55, roughness: 0.35 });
    const canopy = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0369a1', emissiveIntensity: 0.45, metalness: 0.85 });

    if (isStealthB2) {
      // 🦇 B-2 Spirit Stealth Flying-Wing Strategic Bomber!
      const shape = new THREE.Shape();
      shape.moveTo(0, 8.5);
      shape.lineTo(18.5, -2.5);
      shape.lineTo(14.5, -6.5);
      shape.lineTo(6.5, -3.5);
      shape.lineTo(0, -6.8);
      shape.lineTo(-6.5, -3.5);
      shape.lineTo(-14.5, -6.5);
      shape.lineTo(-18.5, -2.5);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.4, bevelEnabled: false });
      geo.rotateX(Math.PI / 2);
      const wing = new THREE.Mesh(geo, dark);
      wing.position.set(0, 3.2, 0);
      wing.castShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 8), canopy);
      dome.scale.set(1.2, 0.45, 2.0);
      dome.position.set(0, 3.6, 3.2);
      g.add(wing, dome);
    } else {
      // ☢️ B-52 Stratofortress Giant 8-Engine Strategic Bomber!
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.65, 28, 12), dark);
      fuse.rotation.x = Math.PI / 2;
      fuse.position.set(0, 3.4, 0);
      fuse.castShadow = true;
      const nose = new THREE.Mesh(new THREE.SphereGeometry(1.85, 12, 10), dark);
      nose.scale.set(1, 0.9, 1.8);
      nose.position.set(0, 3.4, 14);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(36, 0.55, 5.2), dark);
      wing.position.set(0, 3.8, 1.5);
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.8, 5.6), dark);
      tailFin.position.set(0, 7.2, -11.5);
      const tailWing = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.4, 3.2), dark);
      tailWing.position.set(0, 3.8, -12.5);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 2.6), canopy);
      glass.position.set(0, 4.4, 11.2);
      g.add(fuse, nose, wing, tailFin, tailWing, glass);
      // 4 Twin-Engine Pods under the giant swept wings
      [-11.5, -6.2, 6.2, 11.5].forEach((ex) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.65, 4.2, 10), dark);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(ex, 2.5, 2.4);
        g.add(pod);
      });
    }
    return g;
  }

  _buildAirbaseFightersAndBombers() {
    // 4 Open Concrete Arch Hangars along the North side of the Runway!
    const hangarMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.72, metalness: 0.25 });
    [-125, -45, 45, 125].forEach((hx) => {
      const hArch = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 14, 28, 16, 1, true, 0, Math.PI),
        hangarMat
      );
      hArch.rotation.z = Math.PI / 2;
      hArch.rotation.y = Math.PI / 2;
      hArch.position.set(hx, 0.2, -205);
      this.group.add(hArch);
    });

    // Airbase Control Tower + Spinning Radar Dish!
    const towerMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.45 });
    const towerGlass = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.6 });
    const tower = new THREE.Group();
    tower.position.set(158, 0.2, -108);
    const tShaft = new THREE.Mesh(new THREE.BoxGeometry(8, 26, 8), towerMat);
    tShaft.position.y = 13;
    const tCab = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 5.8, 5.5, 8), towerGlass);
    tCab.position.y = 28.5;
    const tRoof = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 1.2, 8), hangarMat);
    tRoof.position.y = 31.8;
    const radarDish = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.4, 0.7), new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.5 }));
    radarDish.position.y = 33.8;
    tower.add(tShaft, tCab, tRoof, radarDish);
    this.group.add(tower);
    this.radarDishes.push(radarDish);

    // Signboard for Airbase
    const airSign = new THREE.Mesh(
      new THREE.BoxGeometry(24, 5.8, 0.8),
      new THREE.MeshBasicMaterial({ map: createSignTex('✈️ 공군 기지 · 전투기 & 전략 폭격기', 'FIGHTER JETS (F-22/F-35) • B-2 & B-52 BOMBERS', '#0f172a', '#38bdf8') })
    );
    airSign.position.set(0, 8.2, -62);
    this.group.add(airSign);

    // 5 Parked Stealth Fighter Jets (F-22 / F-35 Squadron!)
    [-125, -102, -79, -56, -33].forEach((fx, idx) => {
      const jet = this._createFighterJetMesh(idx % 2 === 0 ? '#475569' : '#334155');
      jet.position.set(fx, 0.22, -102);
      jet.rotation.y = Math.PI;
      this.group.add(jet);
    });

    // 4 Parked Heavy Strategic Bombers (2 B-2 Stealth Flying Wings + 2 Giant B-52 Stratofortress Bombers!)
    const b2a = this._createBomberMesh(true);
    b2a.position.set(16, 0.22, -102);
    b2a.rotation.y = Math.PI;
    const b2b = this._createBomberMesh(true);
    b2b.position.set(62, 0.22, -102);
    b2b.rotation.y = Math.PI;
    const b52a = this._createBomberMesh(false);
    b52a.position.set(112, 0.22, -102);
    b52a.rotation.y = Math.PI;
    const b52b = this._createBomberMesh(false);
    b52b.position.set(-125, 0.22, -205);
    this.group.add(b2a, b2b, b52a, b52b);

    // LIVE FLYING SQUADRON IN THE SKY (2 Supersonic Fighter Jets + 1 Overhead Stealth Bomber!)
    [
      { mesh: this._createFighterJetMesh('#64748b'), radius: 195, alt: 58, speed: 0.42, phase: 0 },
      { mesh: this._createFighterJetMesh('#334155'), radius: 175, alt: 64, speed: 0.42, phase: 0.28 },
      { mesh: this._createBomberMesh(true), radius: 225, alt: 88, speed: -0.22, phase: 1.8 },
    ].forEach((ac) => {
      this.group.add(ac.mesh);
      this.flyingAircraft.push(ac);
    });
  }

  _createBattleshipMesh() {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.55, roughness: 0.42 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.78 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.65, roughness: 0.35 });
    const redHull = new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.65 });

    // Massive 118m Naval Warship Hull (Aegis Destroyer / Battleship!)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(18, 7.5, 108), hullMat);
    hull.position.set(0, 3.2, 0);
    hull.castShadow = true;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(12.7, 22, 4), hullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.scale.set(1.0, 1.0, 0.62);
    bow.position.set(0, 3.2, 64);
    const waterline = new THREE.Mesh(new THREE.BoxGeometry(18.6, 1.8, 110), redHull);
    waterline.position.set(0, 0.2, 0);
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(17.4, 106), deckMat);
    deck.rotation.x = -Math.PI / 2;
    deck.position.set(0, 7.05, 0);

    // Multi-Tiered Aegis Bridge Superstructure + Funnel + Rotating Naval Radar!
    const super1 = new THREE.Mesh(new THREE.BoxGeometry(13, 8.5, 38), hullMat);
    super1.position.set(0, 11.2, 4);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6.2, 18), hullMat);
    bridge.position.set(0, 18.2, 10);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.2, 15, 8), darkMat);
    mast.position.set(0, 28, 10);
    const radar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 0.7), new THREE.MeshStandardMaterial({ color: '#e2e8f0', emissive: '#38bdf8', emissiveIntensity: 0.45 }));
    radar.position.set(0, 34, 10);
    this.radarDishes.push(radar);

    // Twin Heavy Naval Main Gun Turrets (Bow + Aft!)
    [40, -34].forEach((tz) => {
      const tur = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 6.5), hullMat);
      tur.position.set(0, 8.6, tz);
      const dir = tz > 0 ? 1 : -1;
      [-1.1, 1.1].forEach((bx) => {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 10.5, 8), darkMat);
        bar.rotation.x = Math.PI / 2 - dir * 0.12;
        bar.position.set(bx, 9.4, tz + dir * 7.2);
        g.add(bar);
      });
      g.add(tur);
    });

    // Rear Helipad Ring
    const heli = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.2, 20),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    heli.rotation.x = -Math.PI / 2;
    heli.position.set(0, 7.12, -46);

    g.add(hull, bow, waterline, deck, super1, bridge, mast, radar, heli);
    return g;
  }

  _createAircraftCarrierMesh() {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.5, roughness: 0.48 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });

    // Colossal 165m Aircraft Carrier Flight Deck!
    const hull = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 155), hullMat);
    hull.position.set(0, 4.5, 0);
    const flightDeck = new THREE.Mesh(new THREE.BoxGeometry(38, 1.4, 168), deckMat);
    flightDeck.position.set(0, 10.2, 0);
    // White carrier runway stripe
    const line = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 158), new THREE.MeshBasicMaterial({ color: '#f8fafc' }));
    line.rotation.x = -Math.PI / 2;
    line.position.set(-4, 10.95, 0);
    // Starboard Carrier Control Island
    const island = new THREE.Mesh(new THREE.BoxGeometry(7.5, 16, 26), hullMat);
    island.position.set(14.5, 18.5, -14);
    const radar = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 0.8), new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.5 }));
    radar.position.set(14.5, 27.6, -14);
    this.radarDishes.push(radar);

    g.add(hull, flightDeck, line, island, radar);
    // 3 Naval Fighter Jets parked right on the Aircraft Carrier Flight Deck!
    [-46, -18, 28].forEach((jz) => {
      const jet = this._createFighterJetMesh('#64748b');
      jet.position.set(-6, 10.9, jz);
      jet.rotation.y = 0.22;
      g.add(jet);
    });
    return g;
  }

  _buildNavalFleetBattleshipsAndCarrier() {
    const navySign = new THREE.Mesh(
      new THREE.BoxGeometry(24, 5.8, 0.8),
      new THREE.MeshBasicMaterial({ map: createSignTex('⚓ 해군 전함 군항 · 전함 & 항공모함', 'NAVAL HARBOR • AEGIS BATTLESHIPS & CARRIER', '#0c4a6e', '#38bdf8') })
    );
    navySign.position.set(0, 8.0, 134);
    this.group.add(navySign);

    // Battleship #1 moored along West Pier
    const ship1 = this._createBattleshipMesh();
    ship1.position.set(-116, 0, 202);
    this.group.add(ship1);

    // Battleship #2 moored along East Pier
    const ship2 = this._createBattleshipMesh();
    ship2.position.set(112, 0, 202);
    this.group.add(ship2);

    // Giant Aircraft Carrier anchored proudly in the South Naval Harbor!
    const carrier = this._createAircraftCarrierMesh();
    carrier.position.set(-2, 0, 232);
    carrier.rotation.y = Math.PI / 2;
    this.group.add(carrier);
  }

  _buildCommandHQAndPortals() {
    // Central Military Command HQ & Supply/Repair Depot
    const hqMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.65 });
    const hq = new THREE.Mesh(new THREE.BoxGeometry(36, 14, 24), hqMat);
    hq.position.set(82, 7, -18);
    hq.castShadow = true;
    const hqSign = new THREE.Mesh(
      new THREE.BoxGeometry(22, 4.5, 0.7),
      new THREE.MeshBasicMaterial({ map: createSignTex('🎖️ 통합 군사 사령부 HQ', 'JOINT MILITARY COMMAND • REPAIR BAY', '#1e293b', '#facc15') })
    );
    hqSign.position.set(82, 16.5, -5.5);
    this.group.add(hq, hqSign);

    // Glowing Green Military Supply / Repair Pad (x: 35, z: 18)
    const supplyRing = new THREE.Mesh(
      new THREE.RingGeometry(5.5, 7.2, 24),
      new THREE.MeshBasicMaterial({ color: '#22c55e', side: THREE.DoubleSide })
    );
    supplyRing.rotation.x = -Math.PI / 2;
    supplyRing.position.set(35, 0.27, 18);
    this.group.add(supplyRing);

    // 3 Glowing Portals to Seoul, Texas GP & Village!
    const portalConfigs = [
      {
        x: -28,
        z: 96,
        type: 'seoul',
        titleKr: '🌀 포털 → 🌉 서울 한강도로',
        subtitleEn: 'PORTAL TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 98,
        type: 'racetrack',
        titleKr: '🌀 포털 → 🏁 텍사스 GP & 기가팩토리',
        subtitleEn: 'PORTAL TO TEXAS GP & GIGA FACTORY',
        primaryColor: '#ef4444',
        secondaryColor: '#facc15',
      },
      {
        x: 28,
        z: 96,
        type: 'village',
        titleKr: '🌀 포털 → 🏘️ 초대형 마을',
        subtitleEn: 'PORTAL TO MEGA VILLAGE',
        primaryColor: '#22c55e',
        secondaryColor: '#facc15',
      },
    ];
    portalConfigs.forEach((cfg) => {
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
    if (this._supplyCooldown > 0) this._supplyCooldown = Math.max(0, this._supplyCooldown - dt);

    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x + 140, 210, playerPos.z + 110);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }

    // Spin Radar Dishes on Airbase Control Tower, Battleships & Aircraft Carrier!
    for (const r of this.radarDishes) {
      r.rotation.y += dt * 1.9;
    }

    // Animate Invading Foreign Warships (flood through hull holes & sink beneath the sea after 10 hits!)
    for (const iship of this.invaderShips) {
      const tr = iship.trafficRef;
      if (tr && tr.holeStreams && tr.holeStreams.length) {
        tr.holeStreams.forEach((st, idx) => {
          const pulse = 0.75 + Math.sin(elapsed * 14 + idx * 2) * 0.35;
          st.scale.set(pulse, 0.85 + Math.cos(elapsed * 12 + idx) * 0.25, pulse);
        });
      }
      if (tr && tr.sinking) {
        tr.sinkTimer = (tr.sinkTimer || 0) + dt;
        iship.mesh.position.y -= 3.2 * dt;
        iship.mesh.rotation.x = THREE.MathUtils.lerp(iship.mesh.rotation.x, 0.45, Math.min(1, dt * 1.4));
        iship.mesh.rotation.z = THREE.MathUtils.lerp(iship.mesh.rotation.z, 0.38, Math.min(1, dt * 1.4));
        tr.pos.copy(iship.mesh.position);
        if (tr.sinkTimer > 12) {
          tr.sinking = false;
          tr.sinkTimer = 0;
          tr.boatHits = 0;
          if (tr.hullHoles) {
            tr.hullHoles.forEach((h) => iship.mesh.remove(h));
            tr.hullHoles = [];
          }
          if (tr.holeStreams) tr.holeStreams = [];
          if (tr.floodWaterMesh) tr.floodWaterMesh.visible = false;
          iship.mesh.rotation.set(0, Math.PI + iship.rot, 0);
        }
        continue;
      }
      const surge = Math.sin(elapsed * 0.18 + iship.phase) * 28;
      const floodDraft = tr ? ((tr.boatHits || 0) / 10) * 2.8 : 0;
      const listAngle = tr ? ((tr.boatHits || 0) / 10) * 0.16 : 0;
      iship.mesh.position.set(iship.baseX + Math.cos(elapsed * 0.12 + iship.phase) * 14, Math.sin(elapsed * 1.4 + iship.phase) * 0.45 - floodDraft, iship.baseZ - 18 + surge);
      iship.mesh.rotation.z = Math.sin(elapsed * 1.1 + iship.phase) * 0.028 + listAngle;
      if (tr) tr.pos.copy(iship.mesh.position);
    }

    // Animate Invading Foreign Tanks & Armored Vehicles charging Westward across the battlefield!
    for (const inv of this.invaderVehicles) {
      if (inv.trafficRef && (inv.trafficRef.crushed || inv.trafficRef.knockTimer > 0)) continue;
      const dist = inv.startX - inv.endX;
      const prog = ((elapsed * (inv.speed / dist)) + inv.phase) % 1;
      const x = THREE.MathUtils.lerp(inv.startX, inv.endX, prog);
      const zSway = inv.z + Math.sin(elapsed * 0.9 + inv.phase * 6) * 4.5;
      inv.group.position.set(x, 0.22, zSway);
      inv.group.rotation.y = -Math.PI / 2 + Math.cos(elapsed * 0.9 + inv.phase * 6) * 0.12;
      if (inv.trafficRef) inv.trafficRef.pos.copy(inv.group.position);
      if (inv.turret) {
        inv.turret.rotation.y = Math.sin(elapsed * 1.3 + inv.phase * 4) * 0.4;
      }
    }

    // Animate Patrolling Battle Tanks & 8x8 Armored Personnel Carriers (stop if crushed flat by a Monster Truck!)
    for (const u of this.patrolUnits) {
      if (u.trafficRef && (u.trafficRef.crushed || u.trafficRef.knockTimer > 0)) continue;
      const a = elapsed * u.speed + u.phase;
      const x = u.cx + Math.cos(a) * u.rx;
      const z = u.cz + Math.sin(a) * u.rz;
      const dx = -Math.sin(a) * u.rx * u.speed;
      const dz = Math.cos(a) * u.rz * u.speed;
      u.group.position.set(x, 0.22, z);
      u.group.rotation.y = Math.atan2(dx, dz);
      if (u.trafficRef) u.trafficRef.pos.copy(u.group.position);
      if (u.turret) {
        u.turret.rotation.y = Math.sin(elapsed * 0.8 + u.phase) * 0.55;
      }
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

    // Animate Overhead Flying Fighter Jets & Stealth Bomber Squadron!
    for (const ac of this.flyingAircraft) {
      const a = elapsed * ac.speed + ac.phase;
      const x = Math.cos(a) * ac.radius;
      const z = -40 + Math.sin(a) * ac.radius;
      const dx = -Math.sin(a) * ac.radius * ac.speed;
      const dz = Math.cos(a) * ac.radius * ac.speed;
      ac.mesh.position.set(x, ac.alt, z);
      ac.mesh.rotation.y = Math.atan2(dx, dz);
      ac.mesh.rotation.z = ac.speed > 0 ? 0.32 : -0.22;
    }

    // Animate Live Battlefield Tracer Shells, Impact Explosions & Flickering War Flames!
    for (const bf of this.battleFireLights) {
      const flick = 0.8 + Math.sin(elapsed * 14 + bf.phase) * 0.25;
      bf.flame.scale.set(flick, 0.85 + Math.cos(elapsed * 11 + bf.phase) * 0.3, flick);
      bf.smoke1.position.y = 9 + ((elapsed * 3 + bf.phase) % 6);
      bf.smoke2.position.y = 14 + ((elapsed * 2.5 + bf.phase) % 8);
    }
    for (const bs of this.battleShells) {
      const u = (elapsed * bs.speed + bs.phase) % 1;
      if (u < 0.78) {
        const p = u / 0.78;
        const pos = new THREE.Vector3().lerpVectors(bs.from, bs.to, p);
        pos.y += Math.sin(p * Math.PI) * 18;
        bs.shell.visible = true;
        bs.shell.position.copy(pos);
        bs.shell.lookAt(bs.to);
        bs.expMat.opacity = 0;
        bs.exp.scale.setScalar(0.1);
      } else {
        bs.shell.visible = false;
        const ep = (u - 0.78) / 0.22;
        bs.expMat.opacity = Math.max(0, 1 - ep);
        bs.exp.scale.setScalar(0.5 + ep * 2.8);
      }
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

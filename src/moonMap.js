import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const MOON_HALF_SIZE = 230;
const MOON_CHUNK_SIZE = 160;

function chunkHash(cx, cz) {
  let n = Math.imul(cx, 374761393) + Math.imul(cz, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function createMoonRegolithTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.35 ? '#64748b' : r < 0.7 ? '#cbd5e1' : '#94a3b8';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2.5, 2.5);
  }
  for (let k = 0; k < 24; k++) {
    const cx = Math.random() * 512;
    const cy = Math.random() * 512;
    const rad = 8 + Math.random() * 28;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(71, 85, 105, 0.45)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  return tex;
}

function createEarthTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#22c55e';
  [
    [110, 95, 58, 36],
    [165, 145, 38, 42],
    [290, 82, 74, 44],
    [355, 138, 46, 36],
    [425, 172, 34, 22],
  ].forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
  ctx.fillRect(0, 0, 512, 22);
  ctx.fillRect(0, 234, 512, 22);
  for (let i = 0; i < 35; i++) {
    ctx.beginPath();
    ctx.ellipse(Math.random() * 512, 30 + Math.random() * 196, 20 + Math.random() * 35, 5 + Math.random() * 8, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

/**
 * 🌙 ENDLESS ZERO-GRAVITY MOON SURFACE MAP (무한 무중력 달 우주 맵!)
 * - Streams endless 160m x 160m lunar chunks with craters, moon rocks, space rings & launch ramps in ALL 4 directions!
 * - Zero invisible walls! Drive or float across the Moon forever under twinkling stars, Earth & Saturn!
 * - Features Central Lunar Base Domes, Apollo Gold Lander, Giant Space Rocket, AI Rovers & Earth Return Portals!
 */
export class MoonMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isInfinite = true;
    this.isMoon = true;
    this.arenaHalfSize = 1e9;
    this.halfRoad = 1e9;
    this.totalLength = 1e9;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.35, 95),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🌙 무한 무중력 달 우주 · ENDLESS ZERO-G MOON',
        zoneSub: 'ENDLESS MOON • [SPACE/Q] FLOAT UP • [E] DESCEND • NO BOUNDARIES!',
        routeNo: 'MOON',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.craters = [];
    this.spaceRings = [];
    this.rovers = [];

    this.skyGroup = null;
    this.groundMesh = null;
    this.earthMesh = null;
    this.radarDish = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;

    // Endless chunk streaming state
    this.chunkMap = new Map();
    this._lastChunkX = null;
    this._lastChunkZ = null;
    this._sharedMats = null;

    this._setupSpaceSkyAndLighting();
    this._initSharedAssets();
    this._buildLunarBaseAndRocket();
    this._buildMoonRoversAndPortals();
    this._updateLunarChunks(0, 95);

    this.setTimeOfDay('night');
    this.setVisible(false);
  }

  _setupSpaceSkyAndLighting() {
    this.ambientLight = new THREE.AmbientLight('#cbd5e1', 0.78);
    this.hemiLight = new THREE.HemisphereLight('#e2e8f0', '#334155', 0.68);
    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.0);
    this.sunLight.position.set(160, 190, 90);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.left = -220;
    this.sunLight.shadow.camera.right = 220;
    this.sunLight.shadow.camera.top = 220;
    this.sunLight.shadow.camera.bottom = -220;
    this.group.add(this.ambientLight, this.hemiLight, this.sunLight, this.sunLight.target);

    // Sky Group anchored dynamically around player so space, stars, Earth & Saturn NEVER end!
    this.skyGroup = new THREE.Group();
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(1800, 24, 16),
      new THREE.MeshBasicMaterial({ color: '#02040a', side: THREE.BackSide })
    );
    this.skyGroup.add(sky);

    const starPositions = [];
    for (let i = 0; i < 520; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      const rad = 1100 + Math.random() * 450;
      starPositions.push(
        Math.sin(phi) * Math.cos(theta) * rad,
        Math.cos(phi) * rad + 40,
        Math.sin(phi) * Math.sin(theta) * rad
      );
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: '#ffffff', size: 7.5, sizeAttenuation: true })
    );
    this.skyGroup.add(stars);

    // 🌍 Giant Rising Planet Earth
    this.earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(135, 32, 24),
      new THREE.MeshBasicMaterial({ map: createEarthTex() })
    );
    this.earthMesh.position.set(-220, 270, -760);
    const earthGlow = new THREE.Mesh(
      new THREE.SphereGeometry(144, 24, 18),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.22, side: THREE.BackSide })
    );
    this.earthMesh.add(earthGlow);
    this.skyGroup.add(this.earthMesh);

    // 🪐 Ringed Saturn
    const saturn = new THREE.Group();
    saturn.position.set(580, 340, -520);
    const satBody = new THREE.Mesh(new THREE.SphereGeometry(48, 20, 16), new THREE.MeshBasicMaterial({ color: '#fde68a' }));
    const satRing = new THREE.Mesh(
      new THREE.RingGeometry(64, 98, 32),
      new THREE.MeshBasicMaterial({ color: '#fcd34d', side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    satRing.rotation.x = Math.PI * 0.36;
    satRing.rotation.y = 0.25;
    saturn.add(satBody, satRing);
    this.skyGroup.add(saturn);
    this.group.add(this.skyGroup);

    // Endless Silver Regolith Ground Plane (snaps seamlessly to player chunk grid!)
    const regolithTex = createMoonRegolithTex();
    this.groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 2400),
      new THREE.MeshStandardMaterial({ map: regolithTex, roughness: 0.92, metalness: 0.06 })
    );
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.y = 0.22;
    this.groundMesh.receiveShadow = true;
    this.group.add(this.groundMesh);
  }

  _initSharedAssets() {
    this._sharedMats = {
      craterRimMat: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.92 }),
      craterFloorMat: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.95 }),
      rockMat: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.94 }),
      rockGeo: new THREE.DodecahedronGeometry(1.0, 0),
      ringCyan: new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide }),
      ringGold: new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide }),
      ringGeo: new THREE.TorusGeometry(11, 0.85, 10, 24),
      rampMat: new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.45, roughness: 0.35 }),
    };
  }

  setVisible(visible) {
    this.group.visible = visible;
  }

  setTimeOfDay() {
    this.scene.fog = new THREE.FogExp2('#02040a', 0.00045);
  }

  getHeightAt(x, z) {
    // Smooth crater rim elevations in active chunks!
    let h = 0.25;
    for (const c of this.craters) {
      const d = Math.hypot(x - c.x, z - c.z);
      if (d < c.r * 1.25 && d > c.r * 0.65) {
        const rimT = 1 - Math.abs(d / c.r - 0.95) / 0.3;
        if (rimT > 0) h = Math.max(h, 0.25 + rimT * c.rimH);
      }
    }
    return h;
  }

  getClosestRoadSample(worldPos) {
    const h = this.getHeightAt(worldPos.x, worldPos.z);
    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 9.0) {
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
      zoneName: '🌙 무한 무중력 달 우주 · ENDLESS ZERO-G MOON',
      zoneSub: 'ENDLESS MOON • [SPACE/Q] FLOAT UP • [E] DESCEND • NO BOUNDARIES!',
      routeNo: 'MOON',
      activeExit,
      arenaHalf: 1e9,
    };
  }

  _buildLunarChunk(cx, cz) {
    const key = `${cx},${cz}`;
    const g = new THREE.Group();
    const ox = cx * MOON_CHUNK_SIZE;
    const oz = cz * MOON_CHUNK_SIZE;
    const s = this._sharedMats;
    const chunkCraters = [];
    const chunkRamps = [];
    const chunkRings = [];

    const isHomeBaseChunk = Math.abs(cx) <= 0 && Math.abs(cz) <= 1;

    // 1. 2 Procedural 3D Lunar Craters per chunk!
    for (let i = 0; i < 2; i++) {
      const h1 = chunkHash(cx * 17 + i * 31, cz * 29 + i * 13);
      const h2 = chunkHash(cx * 43 + i * 7, cz * 19 + i * 53);
      const crX = ox + (h1 - 0.5) * (MOON_CHUNK_SIZE - 45);
      const crZ = oz + (h2 - 0.5) * (MOON_CHUNK_SIZE - 45);
      if (isHomeBaseChunk && Math.hypot(crX, crZ - 30) < 62) continue;
      const r = 16 + h1 * 18;
      const rimH = 2.0 + h2 * 1.8;

      const rim = new THREE.Mesh(new THREE.TorusGeometry(r, rimH * 0.9, 8, 22), s.craterRimMat);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1, 1, 0.45);
      rim.position.set(crX, 0.35, crZ);
      const pit = new THREE.Mesh(new THREE.CircleGeometry(r * 0.85, 20), s.craterFloorMat);
      pit.rotation.x = -Math.PI / 2;
      pit.position.set(crX, 0.27, crZ);
      g.add(rim, pit);
      chunkCraters.push({ x: crX, z: crZ, r, rimH });
    }

    // 2. 6 Moon Rocks scattered across the chunk!
    for (let i = 0; i < 6; i++) {
      const rx = ox + (chunkHash(cx * 11 + i, cz * 23) - 0.5) * (MOON_CHUNK_SIZE - 16);
      const rz = oz + (chunkHash(cx * 37, cz * 13 + i) - 0.5) * (MOON_CHUNK_SIZE - 16);
      if (isHomeBaseChunk && Math.hypot(rx, rz - 40) < 42) continue;
      const sc = 1.2 + chunkHash(cx + i * 5, cz - i * 3) * 3.2;
      const rock = new THREE.Mesh(s.rockGeo, s.rockMat);
      rock.scale.set(sc * 1.25, sc * 0.78, sc);
      rock.position.set(rx, 0.25 + sc * 0.38, rz);
      rock.rotation.set(i * 1.1, i * 0.8, 0);
      g.add(rock);
    }

    // 3. Giant Floating Zero-G Neon Space Ring every chunk!
    const ringH = chunkHash(cx * 71, cz * 83);
    const ring = new THREE.Mesh(s.ringGeo, ringH > 0.5 ? s.ringCyan : s.ringGold);
    ring.position.set(
      ox + (ringH - 0.5) * 70,
      18 + ringH * 24,
      oz + (chunkHash(cx * 19, cz * 97) - 0.5) * 70
    );
    ring.rotation.y = ringH * Math.PI;
    g.add(ring);
    chunkRings.push(ring);

    // 4. Zero-G Lunar Launch Ramp in alternating chunks!
    if ((Math.abs(cx + cz) % 2) === 0) {
      const rX = ox + (chunkHash(cx * 53, cz * 17) - 0.5) * 50;
      const rZ = oz + (chunkHash(cx * 29, cz * 61) - 0.5) * 50;
      if (!isHomeBaseChunk || Math.hypot(rX, rZ - 85) > 28) {
        const w = 15;
        const len = 24;
        const ht = 5.8;
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(len, 0);
        shape.lineTo(0, ht);
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
        geo.rotateY(-Math.PI / 2);
        const rMesh = new THREE.Mesh(geo, s.rampMat);
        rMesh.position.set(rX + w / 2, 0.24, rZ - len / 2);
        g.add(rMesh);
        chunkRamps.push({
          x: rX,
          zStart: rZ - len / 2,
          zEnd: rZ + len / 2,
          halfW: w / 2,
          height: ht,
          launchVy: 22,
        });
      }
    }

    this.group.add(g);
    this.chunkMap.set(key, { group: g, craters: chunkCraters, ramps: chunkRamps, rings: chunkRings });
  }

  _updateLunarChunks(px, pz) {
    const curCx = Math.round(px / MOON_CHUNK_SIZE);
    const curCz = Math.round(pz / MOON_CHUNK_SIZE);
    if (curCx === this._lastChunkX && curCz === this._lastChunkZ) return;
    this._lastChunkX = curCx;
    this._lastChunkZ = curCz;

    const radius = 2; // 5 x 5 = 25 chunks = 800m x 800m visible endlessly around player!
    const needed = new Set();
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        const key = `${curCx + dx},${curCz + dz}`;
        needed.add(key);
        if (!this.chunkMap.has(key)) {
          this._buildLunarChunk(curCx + dx, curCz + dz);
        }
      }
    }
    for (const [key, ch] of this.chunkMap.entries()) {
      if (!needed.has(key)) {
        this.group.remove(ch.group);
        this.chunkMap.delete(key);
      }
    }

    // Rebuild active craters, ramps, and rings lists from loaded chunks!
    this.craters = [];
    this.jumpRamps = [];
    this.spaceRings = [];
    for (const ch of this.chunkMap.values()) {
      this.craters.push(...ch.craters);
      this.jumpRamps.push(...ch.ramps);
      this.spaceRings.push(...ch.rings);
    }
  }

  _buildLunarBaseAndRocket() {
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.25 });
    const goldFoil = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.88, roughness: 0.22, emissive: '#a16207', emissiveIntensity: 0.25 });
    const solarBlue = new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.72, roughness: 0.18, emissive: '#1e3a8a', emissiveIntensity: 0.35 });
    const glassGlow = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const darkMetal = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.35 });

    // 1. 🌕 Pressurized Lunar Base Domes (West Ridge: x = -65, z = 115)
    const baseY = 0.24;
    const domeMain = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), whiteMat);
    domeMain.position.set(-65, baseY, 115);
    const domeSub = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), whiteMat);
    domeSub.position.set(-42, baseY, 118);
    const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 16, 12), whiteMat);
    tunnel.rotation.z = Math.PI / 2;
    tunnel.position.set(-53, baseY + 2.5, 116.5);
    const domeWindow = new THREE.Mesh(new THREE.BoxGeometry(8, 3.4, 1.2), glassGlow);
    domeWindow.position.set(-65, baseY + 4.5, 102);
    this.group.add(domeMain, domeSub, tunnel, domeWindow);

    [-86, -80].forEach((sx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.2, 12), solarBlue);
      panel.position.set(sx, baseY + 3.2, 115);
      panel.rotation.z = 0.28;
      this.group.add(panel);
    });
    this.radarDish = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.6, 16, 1, true), whiteMat);
    this.radarDish.position.set(-42, baseY + 11.5, 118);
    this.radarDish.rotation.x = 0.55;
    this.group.add(this.radarDish);

    // 2. 🛸 Gold-Foil Apollo Lunar Lander Module (x = 45, z = 110)
    const lander = new THREE.Group();
    lander.position.set(45, baseY, 110);
    const descent = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 3.2, 8), goldFoil);
    descent.position.y = 3.2;
    const ascent = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 3.4, 8), whiteMat);
    ascent.position.y = 6.2;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.3), glassGlow);
    win.position.set(0, 6.4, 3.05);
    [0, 1, 2, 3].forEach((i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 5.2, 8), darkMetal);
      leg.position.set(Math.cos(a) * 4.5, 2.0, Math.sin(a) * 4.5);
      leg.rotation.z = -Math.cos(a) * 0.45;
      leg.rotation.x = Math.sin(a) * 0.45;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.25, 10), goldFoil);
      pad.position.set(Math.cos(a) * 5.8, 0.15, Math.sin(a) * 5.8);
      lander.add(leg, pad);
    });
    lander.add(descent, ascent, win);
    this.group.add(lander);

    // 3. 🚀 GIANT SPACE ROCKET ON LAUNCHPAD (x = 0, z = -35)
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 1.4, 16), darkMetal);
    pad.position.set(0, baseY + 0.7, -35);
    const rocketBody = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 38, 20), whiteMat);
    rocketBody.position.set(0, baseY + 21, -35);
    const rocketStripe = new THREE.Mesh(new THREE.CylinderGeometry(3.52, 3.52, 6, 20), darkMetal);
    rocketStripe.position.set(0, baseY + 26, -35);
    const rocketNose = new THREE.Mesh(new THREE.ConeGeometry(3.4, 11, 20), new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.3 }));
    rocketNose.position.set(0, baseY + 45.5, -35);
    const engineGlow = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 3.5, 16), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
    engineGlow.position.set(0, baseY + 2.2, -35);
    this.group.add(pad, rocketBody, rocketStripe, rocketNose, engineGlow);
  }

  _buildMoonRoversAndPortals() {
    const roverBodyMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.65, roughness: 0.25 });
    const roverWheelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.8 });
    const wGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.32, 12);
    wGeo.rotateZ(Math.PI / 2);
    [72, 128].forEach((orbitR, idx) => {
      const rg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 3.4), roverBodyMat);
      body.position.y = 0.72;
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.35, 10), roverWheelMat);
      dish.position.set(0, 1.45, -0.6);
      rg.add(body, dish);
      [[-1.1, 1.1], [1.1, 1.1], [-1.1, -1.1], [1.1, -1.1]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(wGeo, roverWheelMat);
        w.position.set(wx, 0.45, wz);
        rg.add(w);
      });
      this.group.add(rg);
      const roverObj = {
        mesh: rg,
        pos: new THREE.Vector3(orbitR, 0.4, 0),
        orbitR,
        angle: idx * Math.PI,
        speed: idx === 0 ? 0.14 : -0.11,
        radius: 2.2,
        knockTimer: 0,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
      };
      this.rovers.push(roverObj);
      this.trafficCars.push(roverObj);
    });

    [
      {
        x: -22,
        z: 158,
        type: 'seoul',
        titleKr: '🌀 지구 귀환 → 🌉 서울 한강도로',
        subtitleEn: 'BACK TO EARTH • SEOUL',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 22,
        z: 158,
        type: 'village',
        titleKr: '🌀 지구 귀환 → 🏘️ 초대형 마을',
        subtitleEn: 'BACK TO EARTH • VILLAGE',
        primaryColor: '#22c55e',
        secondaryColor: '#facc15',
      },
    ].forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.2,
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
    if (playerPos) {
      // Stream 160m x 160m lunar chunks endlessly in ALL 4 directions!
      this._updateLunarChunks(playerPos.x, playerPos.z);
      if (this.groundMesh) {
        this.groundMesh.position.x = Math.round(playerPos.x / MOON_CHUNK_SIZE) * MOON_CHUNK_SIZE;
        this.groundMesh.position.z = Math.round(playerPos.z / MOON_CHUNK_SIZE) * MOON_CHUNK_SIZE;
      }
      if (this.skyGroup) {
        this.skyGroup.position.set(playerPos.x, 0, playerPos.z);
      }
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x + 160, 190, playerPos.z + 90);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }
    if (this.earthMesh) this.earthMesh.rotation.y = elapsed * 0.03;
    if (this.radarDish) this.radarDish.rotation.y = elapsed * 1.4;
    this.spaceRings.forEach((r, idx) => {
      r.rotation.z = elapsed * (idx % 2 === 0 ? 0.55 : -0.55);
    });
    for (const rv of this.rovers) {
      if (rv.knockTimer > 0) {
        rv.knockTimer -= dt;
        rv.mesh.position.addScaledVector(rv.knockVel, dt);
        rv.knockVel.multiplyScalar(Math.pow(0.45, dt));
        rv.mesh.rotation.y += rv.knockSpin * dt;
        rv.pos.copy(rv.mesh.position);
      } else {
        rv.angle += rv.speed * dt;
        const x = Math.cos(rv.angle) * rv.orbitR;
        const z = Math.sin(rv.angle) * rv.orbitR;
        const y = this.getHeightAt(x, z);
        rv.mesh.position.set(x, y, z);
        rv.mesh.rotation.y = -rv.angle + (rv.speed > 0 ? 0 : Math.PI);
        rv.pos.set(x, y, z);
      }
    }
    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const MOUNTAIN_HALF_SIZE = 320; // Massive 640m x 640m Open-World Climbable Mountain Range!

function createMountainDirtTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c4b37';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const pick = Math.random();
    ctx.fillStyle = pick < 0.35 ? '#4a3c2c' : pick < 0.7 ? '#6f5c44' : '#3f6212';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 3, 3 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

/**
 * ⛰️ OPEN-WORLD FREE-ROAM MOUNTAIN OFF-ROAD ARENA (자유 산악 오프로드)
 * - ZERO fixed course! Drive freely over 480m x 480m of rugged peaks, ridges, valleys, dirt jumps & boulders!
 * - Built specifically for Off-Road Buggies, Dirtbikes, Cyber Monster Trucks, and 4x4 Pickups!
 */
export class MountainMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMountain = true;
    this.arenaHalfSize = MOUNTAIN_HALF_SIZE - 8;
    this.halfRoad = MOUNTAIN_HALF_SIZE;
    this.totalLength = 1400;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, this.getTerrainHeightAt(0, 20), 20),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '⛰️ 자유 산악 오프로드 · 베이스캠프',
        zoneSub: 'OPEN MOUNTAIN OFF-ROAD • NO FIXED COURSE • BUGGY PLAYGROUND',
        routeNo: 'MTN',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    // 6 Giant Directly-Climbable Snow-Capped Mountain Peaks inside the playable arena!
    this.mountainPeaks = [
      { name: '🏔️ 중앙 대설산 정상', x: 0, z: -145, r: 145, h: 88, conquered: false },
      { name: '⛰️ 서쪽 알프스 봉우리', x: -165, z: -95, r: 130, h: 72, conquered: false },
      { name: '⛰️ 동쪽 암벽 정상', x: 170, z: -85, r: 135, h: 78, conquered: false },
      { name: '🏔️ 남서쪽 능선 정상', x: -155, z: 145, r: 125, h: 64, conquered: false },
      { name: '🏔️ 남동쪽 만년설 봉우리', x: 160, z: 150, r: 130, h: 68, conquered: false },
      { name: '⛰️ 남쪽 전망봉', x: 0, z: 205, r: 118, h: 58, conquered: false },
    ];

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildMountainTerrain();
    this._buildAlpineForestRocksAndRamps();
    this._buildCampStoreAndPortals();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  /**
   * Continuous smooth multi-peak alpine heightmap — climbable ALL THE WAY up to 88m snow-capped mountain summits!
   */
  getTerrainHeightAt(x, z) {
    // Keep central basecamp spawn meadow gently flat (~0.5m) for easy start
    const distFromCenter = Math.hypot(x, z - 24);
    const centerFlat = THREE.MathUtils.smoothstep(distFromCenter, 16, 48);

    // Sweeping rolling mountain ridges + off-road hills
    const majorHills =
      Math.sin(x * 0.017) * Math.cos(z * 0.016) * 10.5 +
      Math.sin(x * 0.01 - z * 0.012) * 8.5;
    const midRidges =
      Math.cos(x * 0.038 + z * 0.032) * 3.4 +
      Math.sin(x * 0.052 - z * 0.044) * 1.9;
    const trailBumps = Math.sin(x * 0.11) * Math.sin(z * 0.11) * 0.55;

    // 6 Giant Directly-Climbable Snow-Capped Mountains right inside the arena!
    let peakSum = 0;
    const peaks = this.mountainPeaks || [
      { x: 0, z: -145, r: 145, h: 88 },
      { x: -165, z: -95, r: 130, h: 72 },
      { x: 170, z: -85, r: 135, h: 78 },
      { x: -155, z: 145, r: 125, h: 64 },
      { x: 160, z: 150, r: 130, h: 68 },
      { x: 0, z: 205, r: 118, h: 58 },
    ];
    for (const pk of peaks) {
      const d = Math.hypot(x - pk.x, z - pk.z);
      if (d < pk.r) {
        const u = 1 - d / pk.r;
        // Smooth rounded summit plateau + thrilling steep climbable flanks!
        peakSum += pk.h * Math.pow(u, 1.48);
      }
    }

    const raw = (majorHills + midRidges + trailBumps + peakSum) * centerFlat;
    return Math.max(0.25, raw + 4.0 * centerFlat + 0.25);
  }

  getClosestRoadSample(worldPos) {
    const h = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '⛰️ 자유 산악 오프로드 (직접 산 정상까지 등반 가능!)';
    let zoneSub = 'CLIMBABLE ALPINE MOUNTAINS • DRIVE TO THE SNOWY SUMMITS!';
    let routeNo = 'MTN';

    if (h >= 52) {
      zoneName = `🏔️ 만년설 산 정상 등반!! (고도 ${Math.round(h)}M)`;
      zoneSub = `HIGH ALPINE SUMMIT • ELEV ${Math.round(h)}M`;
      routeNo = 'TOP';
    } else if (h >= 22) {
      zoneName = `🌲 가파른 산악 등반 코스 (고도 ${Math.round(h)}M)`;
      zoneSub = `MOUNTAIN CLIMB SLOPE • ELEV ${Math.round(h)}M`;
      routeNo = '4X4';
    } else if (Math.hypot(worldPos.x, worldPos.z - 24) < 35) {
      zoneName = '⛺ 산악 오프로드 베이스캠프 · 정면 대설산 등반 출발!';
      zoneSub = 'OFF-ROAD BASECAMP • CLIMB ANY MOUNTAIN PEAK!';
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
      arenaHalf: this.arenaHalfSize,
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
    this.sunLight.shadow.mapSize.set(2048, 2048);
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

  _buildMountainTerrain() {
    const size = MOUNTAIN_HALF_SIZE * 2;
    const segs = 150;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const cMeadow = new THREE.Color('#4d7c0f');
    const cDirt = new THREE.Color('#785538');
    const cRock = new THREE.Color('#64748b');
    const cSnow = new THREE.Color('#f8fafc');
    const tmp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = this.getTerrainHeightAt(vx, vz);
      posAttr.setY(i, vy);

      // Vivid elevation-based alpine biome coloring (meadow -> mountain dirt -> granite cliff -> bright snow summit!)
      if (vy < 14.0) {
        tmp.copy(cMeadow).lerp(cDirt, THREE.MathUtils.clamp((vy - 2.0) / 12.0, 0, 1));
      } else if (vy < 44.0) {
        tmp.copy(cDirt).lerp(cRock, THREE.MathUtils.clamp((vy - 14.0) / 30.0, 0, 1));
      } else {
        tmp.copy(cRock).lerp(cSnow, THREE.MathUtils.clamp((vy - 44.0) / 18.0, 0, 1));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: createMountainDirtTexture(),
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
    });
    const terrain = new THREE.Mesh(geo, mat);
    terrain.receiveShadow = true;
    this.group.add(terrain);

    // Mountain summits are kept 100% open and clear (no flags, poles, or beacons on top of peaks!)

    // Far-horizon alpine silhouette peaks well outside the climbable range (so every close mountain is 100% climbable!)
    const ringMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.95 });
    const capMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.85 });
    for (let k = 0; k < 24; k++) {
      const ang = (k / 24) * Math.PI * 2;
      const dist = MOUNTAIN_HALF_SIZE + 220 + (k % 3) * 55;
      const h = 135 + (k % 4) * 45;
      const r = 115 + (k % 3) * 35;
      const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), ringMat);
      mtn.position.set(Math.cos(ang) * dist, h * 0.42, Math.sin(ang) * dist);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.36, h * 0.34, 6), capMat);
      cap.position.set(mtn.position.x, h * 0.78, mtn.position.z);
      this.group.add(mtn, cap);
    }
  }

  _buildAlpineForestRocksAndRamps() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 });
    const pineMat1 = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.85 });
    const boulderMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 });
    const woodRampMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 });

    // 95 Alpine Pine Trees scattered naturally across slopes (leaving open driving valleys!)
    for (let i = 0; i < 95; i++) {
      const rx = (Math.sin(i * 19.7) * 0.5 + Math.cos(i * 7.3) * 0.5) * (MOUNTAIN_HALF_SIZE - 26);
      const rz = (Math.cos(i * 13.1) * 0.5 + Math.sin(i * 23.9) * 0.5) * (MOUNTAIN_HALF_SIZE - 26);
      if (Math.hypot(rx, rz - 15) < 34) continue; // Keep basecamp clear
      const ry = this.getTerrainHeightAt(rx, rz);
      if (ry > 26) continue; // Above treeline

      const tree = new THREE.Group();
      tree.position.set(rx, ry, rz);
      const scale = 0.85 + (i % 5) * 0.22;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.48 * scale, 3.2 * scale, 6), trunkMat);
      trunk.position.y = 1.6 * scale;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.6 * scale, 5.2 * scale, 7), i % 2 === 0 ? pineMat1 : pineMat2);
      c1.position.y = 4.6 * scale;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.9 * scale, 4.4 * scale, 7), pineMat1);
      c2.position.y = 7.4 * scale;
      tree.add(trunk, c1, c2);
      this.group.add(tree);
    }

    // 40 Rugged Mountain Boulders & Rock Outcrops (strictly on lower slopes, keeping mountain tops completely clear!)
    for (let i = 0; i < 40; i++) {
      const bx = Math.sin(i * 31.3) * (MOUNTAIN_HALF_SIZE - 30);
      const bz = Math.cos(i * 29.7) * (MOUNTAIN_HALF_SIZE - 30);
      if (Math.hypot(bx, bz - 15) < 32) continue;
      const by = this.getTerrainHeightAt(bx, bz);
      if (by > 22) continue; // Keep upper peaks completely open!
      const s = 1.2 + (i % 4) * 0.75;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), boulderMat);
      rock.scale.set(1.2, 0.75, 1.0);
      rock.position.set(bx, by + s * 0.35, bz);
      rock.rotation.set(i * 0.7, i * 1.1, i * 0.5);
      this.group.add(rock);
    }

    // 4 Rustic Wooden Off-Road Stunt Jump Ramps scattered in open clearings!
    [
      { x: 0, z: -26, len: 18, h: 4.2, hw: 5.5 },
      { x: -58, z: -48, len: 16, h: 4.5, hw: 5.0 },
      { x: 64, z: -32, len: 16, h: 4.5, hw: 5.0 },
      { x: 25, z: 72, len: 16, h: 4.2, hw: 5.0 },
    ].forEach((r) => {
      const baseH = this.getTerrainHeightAt(r.x, r.z);
      const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(r.hw * 2, 0.5, r.len), woodRampMat);
      rampMesh.position.set(r.x, baseH + r.h * 0.45, r.z);
      rampMesh.rotation.x = -Math.atan2(r.h, r.len);
      this.group.add(rampMesh);
      this.jumpRamps.push({
        x: r.x,
        zStart: r.z - r.len / 2,
        zEnd: r.z + r.len / 2,
        length: r.len,
        height: r.h,
        halfW: r.hw,
      });
    });
  }

  _buildCampStoreAndPortals() {
    // Alpine Basecamp Convenience Store + Off-Road Banner
    const store = createConvenienceStoreMesh('⛺ 산악 오프로드 24시 휴게소');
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
    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x + 140, 200, playerPos.z + 120);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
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

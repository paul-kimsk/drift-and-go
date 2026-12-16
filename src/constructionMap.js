import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const CONSTRUCTION_HALF_SIZE = 280; // 560m x 560m Heavy Construction Site Sandbox!

function createDirtSiteTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#7c654d';
  ctx.fillRect(0, 0, 512, 512);

  // Gravel, tire ruts & concrete dust patches
  for (let i = 0; i < 4800; i++) {
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(65, 50, 35, 0.28)' : i % 3 === 1 ? 'rgba(168, 148, 120, 0.22)' : 'rgba(100, 116, 139, 0.16)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 5, 2 + Math.random() * 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.anisotropy = 8;
  return tex;
}

function createHazardStripeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#111827';
  for (let x = -64; x < 320; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 22, 0);
    ctx.lineTo(x + 4, 64);
    ctx.lineTo(x - 18, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

/**
 * 3D Construction Site Open-World Sandbox (건설 현장 맵!)
 * Features rotating Tower Cranes, steel skyscraper frames, dirt/gravel mounds,
 * shipping containers, destructible safety cones, stunt steel ramps,
 * parked heavy machinery, 24H Site Convenience Store, and 3 glowing Portals!
 */
export class ConstructionMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isConstruction = true;
    this.arenaHalfSize = CONSTRUCTION_HALF_SIZE - 6;
    this.halfRoad = CONSTRUCTION_HALF_SIZE;
    this.totalLength = 1200;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 88),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🚧 대형 건설 현장 · 타워크레인 구역',
        zoneSub: 'CONSTRUCTION SITE • EXCAVATOR & DUMP TRUCK',
        routeNo: 'WORK',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.craneJibs = [];
    this.mounds = [];
    this.pipeRows = [];
    this.dugPits = [];

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildSiteGroundAndFences();
    this._buildTowerCranesAndSkyscrapers();
    this._buildDirtMoundsContainersAndStore();
    this._buildSteelRampsAndCones();
    this._buildConstructionPortals();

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
   * Solid 3D elevation over ALL construction gravel piles, dirt mounds & concrete pipes so cars CLIMB over them!
   */
  getTerrainHeightAt(x, z) {
    let h = 0.22;
    for (const m of this.mounds) {
      const dist = Math.hypot(x - m.x, z - m.z);
      if (dist < m.r) {
        const slopeH = 0.22 + (1 - dist / m.r) * m.peakH;
        if (slopeH > h) h = slopeH;
      }
    }
    for (const p of this.pipeRows) {
      if (Math.abs(z - p.z) < p.halfLen && Math.abs(x - p.x) < p.radius) {
        const dx = (x - p.x) / p.radius;
        const pipeTop = 0.22 + Math.sqrt(Math.max(0, 1 - dx * dx)) * (p.radius * 1.9);
        if (pipeTop > h) h = pipeTop;
      }
    }
    return h;
  }

  getClosestRoadSample(worldPos) {
    let zoneName = '🚧 대형 건설 현장 · 자유 중장비 구역';
    let zoneSub = 'CONSTRUCTION SITE • HEAVY MACHINERY';
    let routeNo = 'WORK';

    if (worldPos.z < -40) {
      zoneName = '🏗️ 고층 빌딩 철골 & 타워크레인 현장';
      zoneSub = 'TOWER CRANE ZONE • HARD HAT AREA';
      routeNo = 'CRANE';
    } else if (Math.hypot(worldPos.x - 52, worldPos.z - 52) < 35) {
      zoneName = '🏪 건설 현장 24시 편의점 & 쉼터';
      zoneSub = 'SITE CONVENIENCE STORE • [B] SHOP';
      routeNo = 'MART';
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
      center: new THREE.Vector3(worldPos.x, 0, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: 0.22,
      lateral: 0,
      zoneName,
      zoneSub,
      routeNo,
      activeExit,
      arenaHalf: this.arenaHalfSize,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(1900, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#1e293b') },
        midColor: { value: new THREE.Color('#ea580c') },
        horizonColor: { value: new THREE.Color('#fed7aa') },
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

    this.hemiLight = new THREE.HemisphereLight('#fef3c7', '#475569', 1.0);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.4);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fde68a', 2.45);
    this.sunLight.position.set(-160, 155, 130);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 800;
    const d = 155;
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
      u.topColor.value.set('#1e293b');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fed7aa');
      this.scene.fog = new THREE.FogExp2('#5c3828', 0.00065);
      this.sunLight.color.set('#fbbf24');
      this.sunLight.intensity = 2.45;
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#070d1f', 0.00085);
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 1.1;
    } else {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.scene.fog = new THREE.FogExp2('#cbd5e1', 0.00038);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.75;
    }
  }

  _buildSiteGroundAndFences() {
    const dirtTex = createDirtSiteTexture();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(CONSTRUCTION_HALF_SIZE * 2.2, CONSTRUCTION_HALF_SIZE * 2.2),
      new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.94 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.06;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Central Paved Concrete Staging Pad
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(95, 110),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.14, 55);
    pad.receiveShadow = true;
    this.group.add(pad);

    // Yellow-Black Striped Hazard Perimeter Walls!
    const hazardMat = new THREE.MeshStandardMaterial({ map: createHazardStripeTexture(), roughness: 0.6 });
    const wallLen = CONSTRUCTION_HALF_SIZE * 2;
    [
      [0, -CONSTRUCTION_HALF_SIZE, wallLen, 3.2, 1.5],
      [0, CONSTRUCTION_HALF_SIZE, wallLen, 3.2, 1.5],
      [-CONSTRUCTION_HALF_SIZE, 0, 1.5, 3.2, wallLen],
      [CONSTRUCTION_HALF_SIZE, 0, 1.5, 3.2, wallLen],
    ].forEach(([x, z, w, h, d]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hazardMat);
      wall.position.set(x, h / 2, z);
      this.group.add(wall);
    });
  }

  _buildTowerCranesAndSkyscrapers() {
    const craneYellow = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.4, metalness: 0.35 });
    const craneRed = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4, metalness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.65, roughness: 0.4 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85 });

    // 2 Towering 3D Construction Tower Cranes (with rotating jibs & suspended steel beams!)
    [
      { x: -75, z: -95, h: 72, mat: craneYellow },
      { x: 95, z: -110, h: 84, mat: craneRed },
    ].forEach((c) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, c.h, 4.2), c.mat);
      tower.position.set(c.x, c.h / 2, c.z);
      tower.castShadow = true;
      this.group.add(tower);

      const jibGroup = new THREE.Group();
      jibGroup.position.set(c.x, c.h + 1.5, c.z);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(68, 2.4, 2.4), c.mat);
      jib.position.x = 18;
      const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(8, 3.5, 4.2), concreteMat);
      counterWeight.position.x = -14;
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 3.8, 3.8),
        new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.4 })
      );
      cab.position.set(2.5, -1.2, 2.8);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 26, 6), steelMat);
      cable.position.set(36, -13, 0);
      const hookBeam = new THREE.Mesh(new THREE.BoxGeometry(11, 1.2, 1.4), craneRed);
      hookBeam.position.set(36, -26, 0);

      jibGroup.add(jib, counterWeight, cab, cable, hookBeam);
      this.group.add(jibGroup);
      this.craneJibs.push(jibGroup);
    });

    // 2 Under-Construction Steel Frame Skyscrapers!
    [
      { x: -135, z: -120, w: 36, d: 30, floors: 7 },
      { x: 140, z: -75, w: 32, d: 28, floors: 6 },
    ].forEach((b) => {
      for (let f = 0; f < b.floors; f++) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(b.w, 1.0, b.d), concreteMat);
        slab.position.set(b.x, 0.5 + f * 6.5, b.z);
        this.group.add(slab);
      }
      const totalH = b.floors * 6.5;
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(1.6, totalH, 1.6), steelMat);
          col.position.set(b.x + sx * (b.w / 2 - 1), totalH / 2, b.z + sz * (b.d / 2 - 1));
          this.group.add(col);
        });
      });
    });
  }

  _buildDirtMoundsContainersAndStore() {
    // Giant & Medium Climbable & DIGGABLE Dirt & Gravel Excavation Mounds!
    const dirtMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.95 });
    const gravelMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 });
    const lightGravelMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.9 });
    [
      { x: -125, z: 55, r: 22, h: 11, mat: dirtMat, matType: 'dirt', col: '#92400e' },
      { x: -92, z: 95, r: 18, h: 8.5, mat: gravelMat, matType: 'gravel', col: '#64748b' },
      { x: 120, z: 95, r: 24, h: 12, mat: dirtMat, matType: 'dirt', col: '#92400e' },
      { x: 25, z: -140, r: 28, h: 14, mat: gravelMat, matType: 'gravel', col: '#64748b' },
      // Extra climbable & diggable gravel & dirt mounds right near the central construction yard & spawn!
      { x: -32, z: 68, r: 13, h: 4.8, mat: lightGravelMat, matType: 'gravel', col: '#94a3b8' },
      { x: 28, z: 32, r: 14, h: 5.4, mat: gravelMat, matType: 'gravel', col: '#64748b' },
      { x: -18, z: -55, r: 16, h: 6.5, mat: lightGravelMat, matType: 'gravel', col: '#94a3b8' },
      { x: 78, z: -48, r: 19, h: 8.2, mat: dirtMat, matType: 'dirt', col: '#92400e' },
      // Floor gravel & dirt piles right next to spawn for instant excavator digging!
      { x: -14, z: 74, r: 6.5, h: 2.6, mat: lightGravelMat, matType: 'gravel', col: '#94a3b8' },
      { x: 15, z: 72, r: 7.0, h: 2.8, mat: dirtMat, matType: 'dirt', col: '#92400e' },
      { x: -8, z: 56, r: 5.8, h: 2.3, mat: gravelMat, matType: 'gravel', col: '#64748b' },
      { x: 12, z: 54, r: 6.2, h: 2.4, mat: dirtMat, matType: 'dirt', col: '#92400e' },
    ].forEach((m) => {
      const mound = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 16), m.mat);
      mound.position.set(m.x, m.h * 0.45, m.z);
      mound.castShadow = true;
      mound.receiveShadow = true;
      this.group.add(mound);
      this.mounds.push({
        x: m.x,
        z: m.z,
        r: m.r,
        origH: m.h,
        peakH: m.h * 0.95,
        mesh: mound,
        matType: m.matType,
        color: m.col,
      });
    });
    this._buildContainersAndStore();
  }

  /**
   * 🚜 Excavate gravel or dirt from a Construction Site mound OR right out of the site floor!
   */
  digAt(worldPos) {
    // 1. Check if bucket is digging into an existing gravel or dirt mound — visibly shrinks & scoops it!
    for (const m of this.mounds) {
      const dist = Math.hypot(worldPos.x - m.x, worldPos.z - m.z);
      if (dist < m.r + 3.2 && m.peakH > 0.35) {
        m.peakH = Math.max(0.25, m.peakH - Math.max(0.55, m.origH * 0.18));
        const ratio = Math.max(0.08, m.peakH / (m.origH * 0.95));
        if (m.mesh) {
          m.mesh.scale.set(0.65 + 0.35 * ratio, ratio, 0.65 + 0.35 * ratio);
          m.mesh.position.y = m.origH * ratio * 0.45;
        }
        return {
          fromMound: true,
          matType: m.matType || 'gravel',
          color: m.color || '#64748b',
        };
      }
    }

    // 2. Dig directly into the Construction Site dirt/gravel floor (carves a persistent 3D pit with rim!)
    const isGravel = Math.random() > 0.45;
    const col = isGravel ? '#64748b' : '#7c4a1e';
    const pitGroup = new THREE.Group();
    pitGroup.position.set(worldPos.x, 0.24, worldPos.z);
    const hole = new THREE.Mesh(
      new THREE.CircleGeometry(1.85, 16),
      new THREE.MeshStandardMaterial({ color: '#2b1d12', roughness: 0.98 })
    );
    hole.rotation.x = -Math.PI / 2;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.42, 8, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.14;
    pitGroup.add(hole, rim);
    this.group.add(pitGroup);
    this.dugPits.push(pitGroup);
    if (this.dugPits.length > 48) {
      const old = this.dugPits.shift();
      this.group.remove(old);
    }
    return { fromMound: false, matType: isGravel ? 'gravel' : 'dirt', color: col };
  }

  /**
   * 🚜 Dump a full excavator bucket of gravel or dirt onto the Construction Site floor (builds a real climbable mound!)
   */
  dumpAt(worldPos, matType = 'gravel', colorHex = '#64748b') {
    const r = 3.6;
    const h = 2.0;
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 14),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.94 })
    );
    mesh.position.set(worldPos.x, h * 0.46, worldPos.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    this.mounds.push({
      x: worldPos.x,
      z: worldPos.z,
      r,
      origH: h,
      peakH: h * 0.92,
      mesh,
      matType,
      color: colorHex,
    });
    if (this.mounds.length > 64) {
      const oldest = this.mounds.splice(12, 1)[0];
      if (oldest && oldest.mesh) this.group.remove(oldest.mesh);
    }
  }

  _buildContainersAndStore() {

    // Stacked Colorful Shipping Containers & Concrete Drain Pipes
    const containerColors = ['#2563eb', '#dc2626', '#16a34a', '#ea580c'];
    [
      { x: -95, z: -10, y: 2.2, ry: 0.2, c: 0 },
      { x: -95, z: -10, y: 6.4, ry: 0.25, c: 1 },
      { x: 115, z: 18, y: 2.2, ry: -0.3, c: 2 },
      { x: 115, z: 28, y: 2.2, ry: -0.3, c: 3 },
    ].forEach((ct) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(12, 4.2, 4.6),
        new THREE.MeshStandardMaterial({ color: containerColors[ct.c], roughness: 0.55 })
      );
      box.position.set(ct.x, ct.y, ct.z);
      box.rotation.y = ct.ry;
      box.castShadow = true;
      this.group.add(box);
    });

    // Concrete Pipes lined up on site (also climbable!)
    const pipeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 });
    for (let i = 0; i < 4; i++) {
      const px = -48 + i * 3.4;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 9, 14, 1, true), pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(px, 1.6, 128);
      this.group.add(pipe);
      this.pipeRows.push({ x: px, z: 128, radius: 1.75, halfLen: 4.8 });
    }

    // 3D 24H Construction Site Convenience Store!
    const store = createConvenienceStoreMesh('🏪 현장 24시 편의점');
    store.group.position.set(55, 0.2, 52);
    store.group.rotation.y = -Math.PI * 0.45;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({
      pos: new THREE.Vector3(47, 0.2, 54),
      radius: 15,
      name: '🏪 현장 24시 편의점',
    });

    // Parked Heavy Construction Vehicles on site (smashable / shootable!)
    const eqColors = ['#facc15', '#f97316', '#eab308'];
    [
      [-34, 22, 0.4],
      [-34, -18, 1.2],
      [42, -32, -0.8],
      [68, -5, 2.2],
    ].forEach(([ex, ez, ery], idx) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.5, 4.8),
        new THREE.MeshStandardMaterial({ color: eqColors[idx % 3], roughness: 0.45 })
      );
      base.position.y = 1.05;
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 1.3, 1.8),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
      );
      cab.position.set(0, 2.2, 0.6);
      g.add(base, cab);
      g.position.set(ex, 0.2, ez);
      g.rotation.y = ery;
      this.group.add(g);
      this.trafficCars.push({
        mesh: g,
        pos: new THREE.Vector3(ex, 0.2, ez),
        dir: 1,
        speed: 0,
        halfLen: 2.5,
        radius: 2.5,
        knockTimer: 0,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
      });
    });
  }

  _buildSteelRampsAndCones() {
    const rampMat = new THREE.MeshStandardMaterial({ map: createHazardStripeTexture(), side: THREE.DoubleSide });
    [
      { x: 0, z: -15, w: 12, len: 22, h: 5.5 },
      { x: -65, z: 45, w: 11, len: 20, h: 5.2 },
    ].forEach((rc) => {
      const geo = new THREE.BufferGeometry();
      const hw = rc.w / 2;
      const hl = rc.len / 2;
      const verts = new Float32Array([
        -hw, 0, -hl, hw, 0, -hl, hw, rc.h, hl,
        -hw, 0, -hl, hw, rc.h, hl, -hw, rc.h, hl,
      ]);
      const uvs = new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]);
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, rampMat);
      mesh.position.set(rc.x, 0.22, rc.z);
      this.group.add(mesh);
      this.jumpRamps.push({
        x: rc.x,
        zStart: rc.z - hl,
        zEnd: rc.z + hl,
        halfW: hw + 0.8,
        length: rc.len,
        height: rc.h,
      });
    });

    // Destructible Orange Safety Cones scattered around the construction yard!
    const coneGeo = new THREE.ConeGeometry(0.42, 1.15, 8);
    const coneMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.35 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 34 + (i % 3) * 16;
      const cx = Math.cos(a) * r;
      const cz = 18 + Math.sin(a) * r;
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(cx, 0.72, cz);
      this.group.add(cone);
      this.destructibles.push({
        mesh: cone,
        originPos: cone.position.clone(),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        hit: false,
        respawnTimer: 0,
      });
    }
  }

  _buildConstructionPortals() {
    const configs = [
      {
        x: -90,
        z: 165,
        rotY: 0.3,
        type: 'seoul',
        titleKr: '🌀 현장 포털 → 서울 한강도로',
        subtitleEn: 'SITE PORTAL • SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 180,
        rotY: 0,
        type: 'highway',
        titleKr: '🌀 현장 포털 → 6차선 고속도로',
        subtitleEn: 'SITE PORTAL • ENDLESS HIGHWAY',
        primaryColor: '#22c55e',
        secondaryColor: '#f97316',
      },
      {
        x: 90,
        z: 165,
        rotY: -0.3,
        type: 'driftpark',
        titleKr: '🌀 현장 포털 → 드리프트 공원',
        subtitleEn: 'SITE PORTAL • DRIFT PARK',
        primaryColor: '#ec4899',
        secondaryColor: '#38bdf8',
      },
    ];
    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.2,
      });
      portal.group.position.set(cfg.x, 0.25, cfg.z);
      portal.group.rotation.y = cfg.rotY;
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
      this.sunLight.position.set(playerPos.x - 140, 150, playerPos.z + 110);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }

    // Slowly rotate the giant Tower Crane jibs overhead!
    this.craneJibs.forEach((jib, i) => {
      jib.rotation.y = Math.sin(elapsed * 0.22 + i * 2.1) * 0.9;
    });

    for (const c of this.storeCoins) {
      c.rotation.y = elapsed * 2.6;
      c.position.y = 3.2 + Math.sin(elapsed * 3.4) * 0.35;
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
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
      }
      d.respawnTimer -= dt;
      if (d.respawnTimer <= 0) {
        d.hit = false;
        d.mesh.position.copy(d.originPos);
        d.mesh.rotation.set(0, 0, 0);
        d.vel.set(0, 0, 0);
      }
    }

    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.22, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.knockSpin *= Math.pow(0.18, dt);
        tc.pos.copy(tc.mesh.position);
      }
    }
  }
}

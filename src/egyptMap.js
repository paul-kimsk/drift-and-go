import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const EGYPT_HALF_SIZE = 380; // Massive 760m x 760m Open Egypt Sahara Desert!

function createDesertSandTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d99b52';
  ctx.fillRect(0, 0, 512, 512);

  // Wind-blown Sahara sand ripples
  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(254, 215, 170, 0.22)' : 'rgba(146, 64, 14, 0.14)';
    ctx.fillRect(0, y, 512, 4);
  }
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.16)' : 'rgba(120,53,15,0.14)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 4, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(34, 34);
  tex.anisotropy = 8;
  return tex;
}

function createPyramidStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c89b5a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(105, 65, 20, 0.38)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const offset = (y / 16) % 2 === 0 ? 0 : 16;
    for (let x = offset; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 16);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

function createDesertRampTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 40; y < 490; y += 78) {
    ctx.strokeStyle = y % 156 === 40 ? '#facc15' : '#f97316';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(26, y + 48);
    ctx.lineTo(128, y);
    ctx.lineTo(230, y + 48);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

/**
 * Open-world Egypt Sahara Desert Sandbox with Rolling 3D Sand Dunes,
 * Great Pyramids of Giza, Giant Sphinx, Oasis, Off-Road Dune Jumps,
 * AI Desert Rally Buggies, 24H Desert Convenience Store, and 3 Portals!
 */
export class EgyptMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isEgypt = true;
    this.arenaHalfSize = EGYPT_HALF_SIZE - 8;
    this.halfRoad = EGYPT_HALF_SIZE;
    this.totalLength = 1400;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.35, 110),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏜️ 이집트 기자 피라미드 사막',
        zoneSub: 'EGYPT SAHARA OFF-ROAD SANDBOX',
        routeNo: 'GIZA',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.pyramids = [];

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildRollingSandDunes();
    this._buildGreatPyramidsAndSphinx();
    this._buildDesertOasisAndStore();
    this._buildDuneRampsAndBoosts();
    this._buildDesertCactuses();
    this._buildDesertPortals();
    this._buildAIRallyVehicles();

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
   * Smooth, fun undulating Sahara sand dune height (flat around spawn, oasis, pyramids & ramps!)
   */
  getTerrainHeightAt(x, z) {
    const distCenter = Math.hypot(x, z - 80);
    const flatBlend = THREE.MathUtils.clamp((distCenter - 45) / 55, 0, 1);
    const oasisDist = Math.hypot(x - 85, z - 45);
    const oasisBlend = THREE.MathUtils.clamp((oasisDist - 36) / 30, 0, 1);
    const h =
      (Math.sin(x * 0.022) * Math.cos(z * 0.019) * 3.6 +
        Math.sin((x + z) * 0.013) * 2.2) *
      flatBlend *
      oasisBlend;
    return 0.25 + Math.max(0, h);
  }

  /**
   * Blue Desert Oasis water zone — non-amphibious / non-yacht cars sink right in!
   */
  isInWater(x, z) {
    return Math.hypot(x - 85, z - 45) < 27.5;
  }

  getWaterRespawnPos() {
    return new THREE.Vector3(85, 0.35, 84);
  }

  getClosestRoadSample(worldPos) {
    let zoneName = '🏜️ 이집트 사하라 사막 · 자유 오프로드';
    let zoneSub = 'EGYPT SAHARA • PYRAMIDS & DUNES';
    let routeNo = 'GIZA';

    if (Math.hypot(worldPos.x - 85, worldPos.z - 45) < 48) {
      zoneName = '🌴 사막 오아시스 & 24시 편의점';
      zoneSub = 'DESERT OASIS • [B] CONVENIENCE STORE';
      routeNo = 'OASIS';
    } else if (worldPos.z < -70) {
      zoneName = '🔺 기자 대피라미드 & 스핑크스 광장';
      zoneSub = 'GREAT PYRAMIDS OF GIZA • FREE ROAM';
      routeNo = 'PYRA';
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
      height: this.getTerrainHeightAt(worldPos.x, worldPos.z),
      lateral: 0,
      zoneName,
      zoneSub,
      routeNo,
      activeExit,
      arenaHalf: this.arenaHalfSize,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2000, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#1d4ed8') },
        midColor: { value: new THREE.Color('#f59e0b') },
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

    this.hemiLight = new THREE.HemisphereLight('#fef3c7', '#92400e', 1.05);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#fffbeb', 0.42);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fde68a', 2.6);
    this.sunLight.position.set(220, 190, -140);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 900;
    const d = 165;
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
      u.topColor.value.set('#312e81');
      u.midColor.value.set('#ea580c');
      u.horizonColor.value.set('#fde68a');
      this.scene.fog = new THREE.FogExp2('#9a4a1e', 0.00055);
      this.sunLight.color.set('#fbbf24');
      this.sunLight.intensity = 2.6;
      this.hemiLight.intensity = 1.0;
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#1e1b4b');
      u.horizonColor.value.set('#312e81');
      this.scene.fog = new THREE.FogExp2('#0c1126', 0.00075);
      this.sunLight.color.set('#bfdbfe');
      this.sunLight.intensity = 1.15;
      this.hemiLight.intensity = 0.65;
    } else {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#fef9c3');
      this.scene.fog = new THREE.FogExp2('#fde68a', 0.00035);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.85;
      this.hemiLight.intensity = 1.18;
    }
  }

  _buildRollingSandDunes() {
    const sandTex = createDesertSandTexture();
    const geo = new THREE.PlaneGeometry(EGYPT_HALF_SIZE * 2.3, EGYPT_HALF_SIZE * 2.3, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this.getTerrainHeightAt(x, z) - 0.15);
    }
    geo.computeVertexNormals();

    const terrain = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94, metalness: 0.04 })
    );
    terrain.receiveShadow = true;
    this.group.add(terrain);

    // Distant golden Sahara horizon ring
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(EGYPT_HALF_SIZE * 1.1, 1800, 48),
      new THREE.MeshStandardMaterial({ color: '#d49448', roughness: 0.96 })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.35;
    this.group.add(outer);
  }

  _buildGreatPyramidsAndSphinx() {
    const stoneTex = createPyramidStoneTexture();
    const pyraMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.88 });
    const goldCapMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.55,
      metalness: 0.92,
      roughness: 0.16,
    });

    // 3 Iconic Great Pyramids of Giza (Khufu, Khafre, Menkaure)!
    const specs = [
      { x: -135, z: -185, r: 92, h: 108 },
      { x: 55, z: -225, r: 78, h: 92 },
      { x: 205, z: -140, r: 58, h: 68 },
    ];
    this.pyramids = specs;

    specs.forEach((sp) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.ConeGeometry(sp.r, sp.h, 4), pyraMat);
      base.position.y = sp.h * 0.5;
      base.rotation.y = Math.PI / 4;
      base.castShadow = true;
      base.receiveShadow = true;

      // Gleaming Golden Pyramidion Capstone!
      const capH = sp.h * 0.14;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(sp.r * 0.145, capH, 4), goldCapMat);
      cap.position.y = sp.h - capH * 0.48;
      cap.rotation.y = Math.PI / 4;

      g.add(base, cap);
      g.position.set(sp.x, 0, sp.z);
      this.group.add(g);
    });

    // Giant 3D Great Sphinx of Giza facing east toward the open desert!
    const sphinx = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: '#c49654', roughness: 0.88 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(16, 13, 38), sMat);
    body.position.set(0, 6.5, 0);
    body.castShadow = true;
    const pawL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.2, 16), sMat);
    pawL.position.set(-5.6, 2.1, 24);
    const pawR = pawL.clone();
    pawR.position.x = 5.6;

    const head = new THREE.Mesh(new THREE.BoxGeometry(9.5, 11, 9.5), sMat);
    head.position.set(0, 17.5, 13);
    const nemes = new THREE.Mesh(new THREE.BoxGeometry(14.5, 12.5, 7.5), sMat);
    nemes.position.set(0, 17.2, 11.2);
    const crownBand = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.4, 7.8), stripeMat);
    crownBand.position.set(0, 21.6, 11.2);

    sphinx.add(body, pawL, pawR, head, nemes, crownBand);
    sphinx.position.set(-20, 0.2, -92);
    sphinx.rotation.y = 0.25;
    this.group.add(sphinx);

    // Tall Egyptian Sandstone Obelisks lining the desert boulevard!
    const obMat = new THREE.MeshStandardMaterial({ color: '#d4a362', roughness: 0.78 });
    [
      [-34, 40],
      [34, 40],
      [-34, -22],
      [34, -22],
    ].forEach(([ox, oz]) => {
      const ob = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 22, 4), obMat);
      shaft.position.y = 11;
      shaft.rotation.y = Math.PI / 4;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(1.55, 3.2, 4), goldCapMat);
      tip.position.y = 23.6;
      tip.rotation.y = Math.PI / 4;
      ob.add(shaft, tip);
      ob.position.set(ox, this.getTerrainHeightAt(ox, oz) - 0.5, oz);
      this.group.add(ob);
    });
  }

  _buildDesertOasisAndStore() {
    // Shimmering Turquoise Desert Oasis Pool with Palm Trees!
    const oasisX = 85;
    const oasisZ = 45;
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(28, 32),
      new THREE.MeshPhysicalMaterial({
        color: '#0ea5e9',
        emissive: '#0369a1',
        emissiveIntensity: 0.45,
        roughness: 0.12,
        metalness: 0.35,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(oasisX, 0.3, oasisZ);
    this.group.add(pool);

    const grassRing = new THREE.Mesh(
      new THREE.RingGeometry(27, 35, 32),
      new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.9 })
    );
    grassRing.rotation.x = -Math.PI / 2;
    grassRing.position.set(oasisX, 0.26, oasisZ);
    this.group.add(grassRing);

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.8 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const px = oasisX + Math.cos(a) * 31;
      const pz = oasisZ + Math.sin(a) * 31;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 9, 6), trunkMat);
      trunk.position.set(px, 4.5, pz);
      trunk.rotation.z = Math.cos(a) * 0.16;
      const fronds = new THREE.Mesh(new THREE.DodecahedronGeometry(3.6, 0), leafMat);
      fronds.scale.set(1.5, 0.45, 1.5);
      fronds.position.set(px, 9.2, pz);
      this.group.add(trunk, fronds);
    }

    // 3D 24H Desert Oasis Convenience Store right beside the Oasis!
    const store = createConvenienceStoreMesh('🏪 사막 오아시스 편의점');
    store.group.position.set(42, 0.25, 78);
    store.group.rotation.y = -Math.PI * 0.4;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({
      pos: new THREE.Vector3(35, 0.25, 81),
      radius: 15,
      name: '🏪 사막 오아시스 편의점',
    });
  }

  _buildDuneRampsAndBoosts() {
    const rampTex = createDesertRampTex();
    const rampConfigs = [
      { x: -75, z: 25, w: 12, len: 24, h: 6.2 },
      { x: 115, z: -65, w: 12, len: 24, h: 6.5 },
      { x: -160, z: 120, w: 13, len: 26, h: 7.2 },
    ];
    rampConfigs.forEach((rc) => {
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
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ map: rampTex, roughness: 0.65, side: THREE.DoubleSide })
      );
      const gy = this.getTerrainHeightAt(rc.x, rc.z);
      mesh.position.set(rc.x, gy, rc.z);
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

    // Ground desert boost rings removed per user request
  }

  _buildDesertCactuses() {
    const cactusMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.85 });
    const stemGeo = new THREE.CylinderGeometry(0.42, 0.48, 4.4, 8);
    const armGeo = new THREE.CylinderGeometry(0.28, 0.32, 1.9, 7);

    // 32 Destructible 3D Desert Saguaro Cactuses scattered across the Sahara dunes!
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 + (i % 3) * 0.14;
      const dist = 58 + (i % 5) * 44;
      const cx = Math.cos(a) * dist;
      const cz = Math.sin(a) * dist;
      // Keep spawn & oasis clear
      if (Math.hypot(cx, cz - 110) < 28 || Math.hypot(cx - 85, cz - 45) < 38) continue;

      const cg = new THREE.Group();
      const stem = new THREE.Mesh(stemGeo, cactusMat);
      stem.position.y = 2.2;
      stem.castShadow = true;
      const armL = new THREE.Mesh(armGeo, cactusMat);
      armL.position.set(-0.78, 2.7, 0);
      armL.rotation.z = 0.42;
      const armR = new THREE.Mesh(armGeo, cactusMat);
      armR.position.set(0.78, 2.1, 0);
      armR.rotation.z = -0.42;
      cg.add(stem, armL, armR);

      const gy = this.getTerrainHeightAt(cx, cz);
      cg.position.set(cx, gy, cz);
      cg.rotation.y = i * 1.1;
      this.group.add(cg);

      this.destructibles.push({
        mesh: cg,
        originPos: cg.position.clone(),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        hit: false,
        respawnTimer: 0,
      });
    }
  }

  _buildDesertPortals() {
    const configs = [
      {
        x: -110,
        z: 165,
        rotY: 0.35,
        type: 'seoul',
        titleKr: '🌀 사막 포털 → 서울 한강도로',
        subtitleEn: 'DESERT PORTAL • SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 195,
        rotY: 0,
        type: 'highway',
        titleKr: '🌀 사막 포털 → 6차선 고속도로',
        subtitleEn: 'DESERT PORTAL • ENDLESS HIGHWAY',
        primaryColor: '#22c55e',
        secondaryColor: '#f97316',
      },
      {
        x: 115,
        z: 165,
        rotY: -0.35,
        type: 'driftpark',
        titleKr: '🌀 사막 포털 → 드리프트 공원',
        subtitleEn: 'DESERT PORTAL • DRIFT PARK',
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
        radius: 5.4,
      });
      const gy = this.getTerrainHeightAt(cfg.x, cfg.z);
      portal.group.position.set(cfg.x, gy + 0.2, cfg.z);
      portal.group.rotation.y = cfg.rotY;
      this.group.add(portal.group);

      this.portals.push({
        type: cfg.type,
        pos: new THREE.Vector3(cfg.x, gy + 0.2, cfg.z),
        portal,
        primaryColor: cfg.primaryColor,
        cooldown: 0,
      });
    });
  }

  _buildAIRallyVehicles() {
    const colors = ['#f97316', '#facc15', '#ef4444', '#22c55e', '#38bdf8'];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 1.0, 3.8),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.4 })
      );
      body.position.y = 0.85;
      const cage = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.85, 1.8),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 })
      );
      cage.position.set(0, 1.65, -0.2);
      g.add(body, cage);

      const angle = (i / 6) * Math.PI * 2;
      const orbitR = 125 + (i % 3) * 48;
      const x = Math.cos(angle) * orbitR;
      const z = Math.sin(angle) * orbitR;
      const gy = this.getTerrainHeightAt(x, z);
      g.position.set(x, gy, z);
      this.group.add(g);

      this.trafficCars.push({
        mesh: g,
        pos: new THREE.Vector3(x, gy, z),
        angle,
        orbitR,
        orbitSpd: (i % 2 === 0 ? 1 : -1) * (0.09 + (i % 3) * 0.025),
        dir: 1,
        speed: 14,
        halfLen: 2.0,
        radius: 2.2,
        knockTimer: 0,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
      });
    }
  }

  update(dt, elapsed, playerPos) {
    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x + 180, 175, playerPos.z - 120);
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

    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }

    // Update smashed flying Desert Cactuses!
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
        tc.knockVel.multiplyScalar(Math.pow(0.25, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.knockSpin *= Math.pow(0.2, dt);
        tc.pos.copy(tc.mesh.position);
      } else {
        tc.angle += tc.orbitSpd * dt;
        const x = Math.cos(tc.angle) * tc.orbitR;
        const z = Math.sin(tc.angle) * tc.orbitR;
        const nx = Math.cos(tc.angle + tc.orbitSpd * 0.05) * tc.orbitR;
        const nz = Math.sin(tc.angle + tc.orbitSpd * 0.05) * tc.orbitR;
        const gy = this.getTerrainHeightAt(x, z);
        tc.mesh.position.set(x, gy, z);
        tc.mesh.rotation.y = Math.atan2(nx - x, nz - z);
        tc.pos.copy(tc.mesh.position);
      }
    }
  }
}

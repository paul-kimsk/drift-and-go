import * as THREE from 'three';

export const RAINFOREST_HALF_SIZE = 380; // Minimap radar radius; actual wild rainforest streams INFINITELY!
const CHUNK_SIZE = 120;
const CHUNK_SEGS = 22;
const CHUNK_RADIUS = 2; // 5x5 = 25 seamless endless jungle chunks!

function hash2D(ix, iz) {
  let h = (ix * 374761393 + iz * 668265263) ^ 0x5bf03635;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function createJungleFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.35 ? '#14532d' : r < 0.68 ? '#166534' : r < 0.88 ? '#2d6a4f' : '#3f2e21';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 4, 3 + Math.random() * 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * 🌴🐒🦍 ENDLESS WILD RAINFOREST MAP (무한 열대우림 정글 · 사람 0명!)
 * - 100% ENDLESS in every direction (X & Z stream seamlessly forever, zero walls, ZERO people!)
 * - Animated 3D Monkeys (climbing/hopping), Silverback Gorillas (chest-beating & lumbering), Tropical Toucans & Jaguars!
 * - TONS of Destroyable Things everywhere: Cuttable Towering Rainforest Trees, Palm Trees, Bamboo Totems, Wooden Crates, Mossy Jungle Ruins & Fallen Logs!
 */
export class RainforestMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isRainforest = true;
    this.isInfiniteOffroad = true;
    this.arenaHalfSize = RAINFOREST_HALF_SIZE;
    this.halfRoad = RAINFOREST_HALF_SIZE;
    this.totalLength = 2400;

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];

    this.chunks = new Map();
    this._lastChunkCX = null;
    this._lastChunkCZ = null;

    this.destroyables = []; // Live endless cuttable trees, crates, bamboo totems & mossy pillars!
    this.animals = [];      // Animated 3D Monkeys, Gorillas, Toucans & Jaguars (ZERO people!)
    this.mayorTargetTree = null;
    this.mayorBeaconGroup = null;
    this.mayorCompletedCount = 0;

    this._setupLightingAndSky();
    this._initSharedAssets();
    this._updateChunksAround(0, 0);
    this._spawnEndlessWildlifeAndDestroyables(0, 0);
    this._setupMayorTargetBeacon();

    this.setVisible(false);
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2000, 28, 18);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#064e3b') },
        midColor: { value: new THREE.Color('#10b981') },
        horizonColor: { value: new THREE.Color('#a7f3d0') },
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
          vec3 col = h < 0.25
            ? mix(horizonColor, midColor, clamp(h / 0.25, 0.0, 1.0))
            : mix(midColor, topColor, clamp((h - 0.25) / 0.65, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    this.group.add(this.skyDome);

    this.ambientLight = new THREE.AmbientLight('#d1fae5', 0.92);
    this.hemiLight = new THREE.HemisphereLight('#ecfdf5', '#14532d', 1.1);
    this.sunLight = new THREE.DirectionalLight('#fef9c3', 1.95);
    this.sunLight.position.set(160, 260, 120);
    this.group.add(this.ambientLight, this.hemiLight, this.sunLight);
  }

  _initSharedAssets() {
    this._assets = {
      floorMat: new THREE.MeshStandardMaterial({ map: createJungleFloorTexture(), roughness: 0.94, metalness: 0.02 }),
      trunkMat: new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.92 }),
      cutWoodMat: new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.75 }),
      canopyDark: new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 }),
      canopyMid: new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.82 }),
      canopyBright: new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.78 }),
      bambooMat: new THREE.MeshStandardMaterial({ color: '#84cc16', roughness: 0.68 }),
      crateMat: new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.85 }),
      mossStoneMat: new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.92 }),
      vineMat: new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.85 }),
      flowerRed: new THREE.MeshStandardMaterial({ color: '#f43f5e', emissive: '#e11d48', emissiveIntensity: 0.2 }),
      flowerGold: new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.2 }),
      waterMat: new THREE.MeshPhysicalMaterial({
        color: '#0d9488',
        emissive: '#115e59',
        emissiveIntensity: 0.2,
        roughness: 0.16,
        metalness: 0.2,
        transparent: true,
        opacity: 0.86,
      }),
    };
  }

  getTerrainHeightAt(x, z) {
    // Gentle rolling wild rainforest floor with lush mounds & repeating turquoise jungle lake basins!
    const distOrigin = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.clamp((distOrigin - 22) / 30, 0, 1);
    const baseH =
      Math.sin(x * 0.015) * Math.cos(z * 0.015) * 3.4 +
      Math.sin((x + z) * 0.008) * 2.2 +
      Math.cos(x * 0.032 - z * 0.028) * 1.1;

    // Carve repeating tropical jungle lake basins every ~140m so lakes appear abundantly everywhere!
    const cellX = Math.floor(x / 140 + 0.5);
    const cellZ = Math.floor(z / 140 + 0.5);
    const hHash = hash2D(cellX, cellZ);
    const hasLake = !(cellX === 0 && cellZ === 0) && (hHash % 3 !== 0); // ~67% of all jungle sectors have a sparkling lake!
    let lakeDip = 0;
    if (hasLake) {
      const lx = cellX * 140 + (((hHash >>> 4) % 40) - 20);
      const lz = cellZ * 140 + (((hHash >>> 12) % 40) - 20);
      const lakeR = 26 + ((hHash >>> 20) % 18); // 26m..44m wide tropical jungle lakes!
      const d = Math.hypot(x - lx, z - lz);
      if (d < lakeR + 10) {
        const t = THREE.MathUtils.clamp(1 - d / (lakeR + 10), 0, 1);
        lakeDip = t * t * 6.8;
      }
    }
    return baseH * flatCenter - lakeDip;
  }

  isInWater(x, z) {
    return this.getTerrainHeightAt(x, z) < -1.15;
  }

  getSurfaceTypeAt() {
    return 'grass';
  }

  getClosestRoadSample(worldPos) {
    const y = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    return {
      index: 0,
      t: 0,
      center: new THREE.Vector3(worldPos.x, y, worldPos.z),
      tangent: new THREE.Vector3(0, 0, 1),
      right: new THREE.Vector3(1, 0, 0),
      height: y,
      lateral: 0,
      leftLimit: -99999,
      rightLimit: 99999,
      zoneName: '🌴🐒 무한 열대우림 정글 (ENDLESS RAINFOREST)',
      zoneSub: 'ZERO PEOPLE • MONKEYS, GORILLAS & DESTROYABLE JUNGLE',
      routeNo: 'JUNGLE',
      activeExit: null,
    };
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  setTimeOfDay(mode) {
    if (!this.skyMat) return;
    if (mode === 'night') {
      this.skyMat.uniforms.topColor.value.set('#020617');
      this.skyMat.uniforms.midColor.value.set('#064e3b');
      this.skyMat.uniforms.horizonColor.value.set('#065f46');
      this.sunLight.intensity = 0.5;
      this.ambientLight.intensity = 0.45;
    } else if (mode === 'sunset') {
      this.skyMat.uniforms.topColor.value.set('#1e1b4b');
      this.skyMat.uniforms.midColor.value.set('#c2410c');
      this.skyMat.uniforms.horizonColor.value.set('#fbbf24');
      this.sunLight.intensity = 1.45;
      this.ambientLight.intensity = 0.78;
    } else {
      this.skyMat.uniforms.topColor.value.set('#064e3b');
      this.skyMat.uniforms.midColor.value.set('#10b981');
      this.skyMat.uniforms.horizonColor.value.set('#a7f3d0');
      this.sunLight.intensity = 1.95;
      this.ambientLight.intensity = 0.92;
    }
  }

  _buildChunk(cx, cz) {
    const cg = new THREE.Group();
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    const geo = new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE, CHUNK_SEGS, CHUNK_SEGS);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const wx = ox + posAttr.getX(i);
      const wz = oz + posAttr.getZ(i);
      posAttr.setY(i, this.getTerrainHeightAt(wx, wz));
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, this._assets.floorMat);
    mesh.position.set(ox, 0, oz);
    mesh.receiveShadow = true;
    cg.add(mesh);

    // 💧 Sparkling Tropical Jungle Lake Water Plane filling every low valley & lake basin seamlessly!
    const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE), this._assets.waterMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.set(ox, -1.15, oz);
    cg.add(waterPlane);

    // Lush ferns, lily pads, tropical flowers & hanging vines scattered naturally on each infinite chunk!
    let seed = hash2D(cx, cz);
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 20; i++) {
      const lx = (rnd() - 0.5) * (CHUNK_SIZE - 10);
      const lz = (rnd() - 0.5) * (CHUNK_SIZE - 10);
      const wx = ox + lx;
      const wz = oz + lz;
      const wy = this.getTerrainHeightAt(wx, wz);
      if (wy < -1.15) {
        // Floating green tropical lily pad on the jungle lake surface!
        const lily = new THREE.Mesh(new THREE.CylinderGeometry(0.95 + rnd() * 0.65, 0.95 + rnd() * 0.65, 0.06, 10), this._assets.canopyBright);
        lily.position.set(wx, -1.1, wz);
        cg.add(lily);
        continue;
      }
      const fern = new THREE.Mesh(
        new THREE.ConeGeometry(1.4 + rnd() * 1.1, 1.3 + rnd() * 0.8, 6),
        i % 2 === 0 ? this._assets.canopyBright : this._assets.canopyMid
      );
      fern.position.set(wx, wy + 0.55, wz);
      cg.add(fern);
      if (i % 3 === 0) {
        const flower = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.32, 0),
          i % 6 === 0 ? this._assets.flowerRed : this._assets.flowerGold
        );
        flower.position.set(wx + 0.6, wy + 0.9, wz + 0.4);
        cg.add(flower);
      }
    }

    this.group.add(cg);
    return { group: cg, geo };
  }

  _updateChunksAround(px, pz) {
    const cx = Math.floor(px / CHUNK_SIZE + 0.5);
    const cz = Math.floor(pz / CHUNK_SIZE + 0.5);
    if (cx === this._lastChunkCX && cz === this._lastChunkCZ) return;
    this._lastChunkCX = cx;
    this._lastChunkCZ = cz;

    const needed = new Set();
    for (let dx = -CHUNK_RADIUS; dx <= CHUNK_RADIUS; dx++) {
      for (let dz = -CHUNK_RADIUS; dz <= CHUNK_RADIUS; dz++) {
        const key = `${cx + dx},${cz + dz}`;
        needed.add(key);
        if (!this.chunks.has(key)) {
          this.chunks.set(key, this._buildChunk(cx + dx, cz + dz));
        }
      }
    }
    for (const [key, ch] of this.chunks.entries()) {
      if (!needed.has(key)) {
        this.group.remove(ch.group);
        ch.geo.dispose();
        this.chunks.delete(key);
      }
    }
  }

  _createDestroyableObject(kind, x, z) {
    const y = this.getTerrainHeightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const A = this._assets;

    let topGroup = new THREE.Group();
    let stump = null;
    let stumpCut = null;
    let upperTrunkMesh = null;
    let cutBotMesh = null;
    let baseTrunkH = 5.4;
    let radius = 2.6;
    let label = '🌴 열대 나무';

    if (kind === 'jungle_tree' || kind === 'palm_tree') {
      // Bottom stump dynamically scales to the EXACT height & angle of your chainsaw cut!
      stump = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.64, 1.0, 10), A.trunkMat);
      stump.scale.y = 1.15;
      stump.position.y = 0.575;
      stumpCut = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 10), A.cutWoodMat);
      stumpCut.position.y = 1.16;
      g.add(stump, stumpCut);

      topGroup.position.y = 1.15;
      cutBotMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 10), A.cutWoodMat);
      cutBotMesh.position.y = 0.03;
      topGroup.add(cutBotMesh);

      if (kind === 'palm_tree') {
        label = '🌴 야자수 나무';
        baseTrunkH = 6.2;
        upperTrunkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, baseTrunkH, 8), A.trunkMat);
        upperTrunkMesh.position.y = baseTrunkH * 0.5;
        topGroup.add(upperTrunkMesh);
        for (let f = 0; f < 6; f++) {
          const ang = (f / 6) * Math.PI * 2;
          const frond = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 3.6), A.canopyBright);
          frond.position.set(Math.sin(ang) * 1.5, 6.1, Math.cos(ang) * 1.5);
          frond.rotation.y = ang;
          frond.rotation.x = 0.42;
          topGroup.add(frond);
        }
      } else {
        label = '🌳 거대 열대우림 나무';
        baseTrunkH = 5.4;
        upperTrunkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, baseTrunkH, 10), A.trunkMat);
        upperTrunkMesh.position.y = baseTrunkH * 0.5;
        const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.1, 0), A.canopyDark);
        c1.position.set(0, 6.2, 0);
        c1.scale.set(1.25, 0.72, 1.25);
        const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 0), A.canopyMid);
        c2.position.set(1.3, 7.1, 0.6);
        const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), A.canopyBright);
        c3.position.set(-1.1, 6.9, -0.8);
        // Hanging jungle vines!
        for (let v = 0; v < 3; v++) {
          const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 5), A.vineMat);
          vine.position.set((v - 1) * 1.6, 3.9, (v % 2 === 0 ? 1 : -1) * 1.1);
          topGroup.add(vine);
        }
        topGroup.add(upperTrunkMesh, c1, c2, c3);
      }
      g.add(topGroup);
      radius = 2.7;
    } else if (kind === 'bamboo_totem') {
      label = '🎋 대나무 토템';
      topGroup.position.y = 0.1;
      for (let b = 0; b < 4; b++) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6 + (b % 2) * 1.1, 8), A.bambooMat);
        stalk.position.set((b - 1.5) * 0.42, 2.3, (b % 2 === 0 ? 0.2 : -0.2));
        topGroup.add(stalk);
      }
      g.add(topGroup);
      radius = 2.4;
    } else if (kind === 'crate_stack') {
      label = '📦 정글 나무 상자';
      topGroup.position.y = 0.1;
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.8), A.crateMat);
      b1.position.set(-0.95, 0.9, 0);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.8), A.crateMat);
      b2.position.set(0.95, 0.9, 0.2);
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), A.crateMat);
      b3.position.set(0, 2.55, 0.1);
      topGroup.add(b1, b2, b3);
      g.add(topGroup);
      radius = 2.8;
    } else {
      label = '🪨 이끼 고대 기둥';
      topGroup.position.y = 0.1;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.4, 1.6), A.mossStoneMat);
      pillar.position.y = 2.2;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 2.2), A.mossStoneMat);
      cap.position.y = 4.65;
      topGroup.add(pillar, cap);
      g.add(topGroup);
      radius = 2.6;
    }

    this.group.add(g);
    return {
      kind,
      label,
      group: g,
      topGroup,
      stump,
      stumpCut,
      upperTrunkMesh,
      cutBotMesh,
      baseTrunkH,
      pos: new THREE.Vector3(x, y, z),
      radius,
      destroyed: false,
      cutCount: 0,
      cutCooldown: 0,
      fallAngle: 0,
      fallSpeed: 0,
      fallAxisX: 1,
      fallAxisZ: 0,
      vel: new THREE.Vector3(),
      spin: new THREE.Vector3(),
    };
  }

  _createMonkeyMesh() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.88 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: '#d6a574', roughness: 0.85 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 8), furMat);
    body.scale.set(0.85, 1.15, 0.82);
    body.position.y = 0.72;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bellyMat);
    belly.position.set(0, 0.7, 0.2);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), furMat);
    head.position.set(0, 1.32, 0.08);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bellyMat);
    muzzle.position.set(0, 1.24, 0.34);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), bellyMat);
    earL.position.set(-0.34, 1.35, 0.05);
    const earR = earL.clone();
    earR.position.x = 0.34;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
    eyeL.position.set(-0.1, 1.38, 0.38);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;

    // Long swinging arms + curled tail!
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 6), furMat);
    armL.position.set(-0.42, 0.82, 0.12);
    const armR = armL.clone();
    armR.position.x = 0.42;
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.5, 6), furMat);
    legL.position.set(-0.18, 0.25, 0);
    const legR = legL.clone();
    legR.position.x = 0.18;
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 6, 12, Math.PI * 1.45), furMat);
    tail.position.set(0, 0.82, -0.42);
    tail.rotation.y = Math.PI / 2;

    g.add(body, belly, head, muzzle, earL, earR, eyeL, eyeR, armL, armR, legL, legR, tail);
    return { group: g, armL, armR, legL, legR, tail };
  }

  _createGorillaMesh() {
    const g = new THREE.Group();
    const blackFur = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.92 });
    const silverBack = new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.85 });
    const faceMat = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.75 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#facc15' });

    // Massive Silverback Gorilla torso!
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 1.15), blackFur);
    chest.position.set(0, 1.52, 0.12);
    chest.rotation.x = 0.18;
    const backSilver = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.18, 0.35), silverBack);
    backSilver.position.set(0, 1.58, -0.42);
    backSilver.rotation.x = 0.18;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.78), blackFur);
    head.position.set(0, 2.52, 0.38);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.24), faceMat);
    brow.position.set(0, 2.62, 0.76);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    eyeL.position.set(-0.18, 2.54, 0.78);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.18;

    // Huge muscular gorilla arms (animated chest-beating!)
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.65, 0.46), blackFur);
    armL.position.set(-0.98, 1.25, 0.28);
    const armR = armL.clone();
    armR.position.x = 0.98;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.05, 0.52), blackFur);
    legL.position.set(-0.46, 0.52, -0.08);
    const legR = legL.clone();
    legR.position.x = 0.46;

    g.add(chest, backSilver, head, brow, eyeL, eyeR, armL, armR, legL, legR);
    return { group: g, armL, armR, legL, legR };
  }

  _createJaguarMesh() {
    const g = new THREE.Group();
    const goldFur = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.8 });
    const spotMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 1.75), goldFur);
    body.position.y = 0.85;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.58), goldFur);
    head.position.set(0, 1.04, 1.05);
    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.2, 0.28), spotMat);
    spot1.position.set(0, 0.94, 0.25);
    const spot2 = spot1.clone();
    spot2.position.z = -0.35;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), goldFur);
    tail.position.set(0, 0.92, -1.25);
    tail.rotation.x = 1.1;
    const legs = [];
    [[-0.24, 0.55], [0.24, 0.55], [-0.24, -0.55], [0.24, -0.55]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.72, 6), goldFur);
      leg.position.set(lx, 0.36, lz);
      g.add(leg);
      legs.push(leg);
    });
    g.add(body, head, spot1, spot2, tail);
    return { group: g, legL: legs[0], legR: legs[1], tail };
  }

  _createToucanMesh() {
    const g = new THREE.Group();
    const blackMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.65 });
    const beakMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.2 });
    const throatMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), blackMat);
    body.scale.set(0.8, 0.9, 1.35);
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), throatMat);
    throat.position.set(0, 0.08, 0.25);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 6), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.08, 0.62);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.42), blackMat);
    wingL.position.set(-0.56, 0.06, 0);
    const wingR = wingL.clone();
    wingR.position.x = 0.56;
    g.add(body, throat, beak, wingL, wingR);
    return { group: g, wingL, wingR };
  }

  _spawnEndlessWildlifeAndDestroyables(px, pz) {
    // 🌳🌴 ULTRA-DENSE Endless Cuttable Rainforest: 165 destroyable objects (~90% towering Jungle & Palm Trees!)
    const kinds = [
      'jungle_tree', 'palm_tree', 'jungle_tree', 'jungle_tree', 'palm_tree',
      'jungle_tree', 'palm_tree', 'jungle_tree', 'jungle_tree', 'bamboo_totem',
      'jungle_tree', 'palm_tree', 'crate_stack', 'jungle_tree', 'moss_pillar',
    ];
    for (let i = 0; i < 165; i++) {
      let x = px;
      let z = pz;
      for (let tries = 0; tries < 5; tries++) {
        const ang = (i / 165) * Math.PI * 2 + (i % 9) * 0.23 + tries * 0.5;
        const dist = 14 + (i % 24) * 9.5 + Math.random() * 11;
        x = px + Math.cos(ang) * dist;
        z = pz + Math.sin(ang) * dist;
        if (!this.isInWater(x, z)) break;
      }
      this.destroyables.push(this._createDestroyableObject(kinds[i % kinds.length], x, z));
    }

    // Spawn 16 Monkeys, 10 Silverback Gorillas, 6 Jaguars & 10 Flying Toucans (ZERO people!)
    const animalSpecs = [
      ...Array(16).fill('monkey'),
      ...Array(10).fill('gorilla'),
      ...Array(6).fill('jaguar'),
      ...Array(10).fill('toucan'),
    ];
    animalSpecs.forEach((species, idx) => {
      const ang = (idx / animalSpecs.length) * Math.PI * 2;
      const dist = 18 + (idx % 9) * 18 + Math.random() * 12;
      const x = px + Math.cos(ang) * dist;
      const z = pz + Math.sin(ang) * dist;
      const y = this.getTerrainHeightAt(x, z);
      const rig =
        species === 'monkey'
          ? this._createMonkeyMesh()
          : species === 'gorilla'
            ? this._createGorillaMesh()
            : species === 'jaguar'
              ? this._createJaguarMesh()
              : this._createToucanMesh();
      rig.group.position.set(x, species === 'toucan' ? y + 7 + (idx % 5) * 2.4 : y, z);
      this.group.add(rig.group);
      this.animals.push({
        species,
        rig,
        pos: rig.group.position.clone(),
        yaw: Math.random() * Math.PI * 2,
        speed: species === 'jaguar' ? 9.5 : species === 'toucan' ? 11.0 : species === 'monkey' ? 5.2 : 3.2,
        phase: Math.random() * Math.PI * 2,
        flyAlt: 7 + (idx % 5) * 2.4,
      });
    });
  }

  _recycleDestroyable(obj, px, pz) {
    let nx = px;
    let nz = pz;
    for (let tries = 0; tries < 6; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 115 + Math.random() * 120;
      nx = px + Math.cos(ang) * dist;
      nz = pz + Math.sin(ang) * dist;
      if (!this.isInWater(nx, nz)) break;
    }
    const ny = this.getTerrainHeightAt(nx, nz);
    obj.pos.set(nx, ny, nz);
    obj.group.position.copy(obj.pos);
    if (obj.stump && obj.stumpCut) {
      obj.stump.scale.y = 1.15;
      obj.stump.position.y = 0.575;
      obj.stumpCut.position.y = 1.16;
      obj.stumpCut.rotation.set(0, 0, 0);
    }
    if (obj.cutBotMesh) obj.cutBotMesh.rotation.set(0, 0, 0);
    if (obj._appliedDeltaH) {
      obj.topGroup.children.forEach((ch) => {
        if (ch !== obj.cutBotMesh) ch.position.y += obj._appliedDeltaH;
      });
      obj._appliedDeltaH = 0;
    }
    obj.topGroup.position.set(0, obj.kind === 'jungle_tree' || obj.kind === 'palm_tree' ? 1.15 : 0.1, 0);
    obj.topGroup.rotation.set(0, 0, 0);
    obj.topGroup.visible = true;
    obj.destroyed = false;
    obj.cutCount = 0;
    obj.cutCooldown = 0;
    obj.fallAngle = 0;
    if (obj.stump) obj.stump.visible = true;
    if (obj.stumpCut) obj.stumpCut.visible = true;
    obj.fallSpeed = 0;
    obj.vel.set(0, 0, 0);
  }

  _setupMayorTargetBeacon() {
    // 🎩💰 Mayor's Official Tree-Cutting Designation Beacon (tall golden beam + rotating gold target ring!)
    const g = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#facc15',
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 48, 16, 1, true), beamMat);
    beam.position.y = 24;
    const ringMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 10, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.6;
    const crownRing = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.16, 8, 20), ringMat);
    crownRing.rotation.x = Math.PI / 2;
    crownRing.position.y = 11.5;
    g.add(beam, ring, crownRing);
    this.mayorBeaconRing = ring;
    this.mayorBeaconCrown = crownRing;
    this.mayorBeaconGroup = g;
    this.group.add(g);
    this._pickNextMayorTree(0, 0);
  }

  _pickNextMayorTree(px, pz) {
    let best = null;
    let bestScore = Infinity;
    for (const obj of this.destroyables) {
      if (obj.destroyed || (obj.kind !== 'jungle_tree' && obj.kind !== 'palm_tree')) continue;
      const d = Math.hypot(obj.pos.x - px, obj.pos.z - pz);
      // Prefer a visible nearby tree 28m..95m away so the player can spot the Mayor's golden beam right away!
      const score = Math.abs(d - 52);
      if (d > 20 && score < bestScore) {
        bestScore = score;
        best = obj;
      }
    }
    this.mayorTargetTree = best;
    if (best && this.mayorBeaconGroup) {
      this.mayorBeaconGroup.visible = true;
      this.mayorBeaconGroup.position.copy(best.pos);
    } else if (this.mayorBeaconGroup) {
      this.mayorBeaconGroup.visible = false;
    }
    return best;
  }

  /**
   * 💥🪚 Check collisions against destroyable rainforest trees, bamboo totems, wooden crates & mossy ruins!
   * Cuts trees at the EXACT height & slant angle where your chainsaw / saw blade sliced through them!
   */
  checkDestroyables(hitPos, carSpeed, isSawBot = false, reachMult = 1.0, sawInfo = null) {
    const events = [];
    for (const obj of this.destroyables) {
      if (obj.cutCooldown > 0) continue;
      if (obj.destroyed && (!isSawBot || (obj.kind !== 'jungle_tree' && obj.kind !== 'palm_tree') || obj.cutCount >= 6)) continue;
      const d = Math.hypot(hitPos.x - obj.pos.x, hitPos.z - obj.pos.z);
      if (d < obj.radius * reachMult + (isSawBot ? 1.8 : 0.7)) {
        obj.cutCooldown = 0.45;
        if (obj.destroyed && isSawBot) {
          // 🪚🪵 MULTI-CUT CHOP!! Slice the already-cut tree / stump AGAIN into flying log pieces!
          obj.cutCount = (obj.cutCount || 1) + 1;
          if (obj.stump && obj.stumpCut) {
            const newScaleY = Math.max(0.18, obj.stump.scale.y * 0.72);
            obj.stump.scale.y = newScaleY;
            obj.stump.position.y = newScaleY * 0.5;
            obj.stumpCut.position.y = newScaleY;
          }
          if (obj.cutCount >= 5) {
            obj.topGroup.visible = false;
          } else {
            obj.topGroup.scale.multiplyScalar(0.84);
          }
          events.push({
            pos: new THREE.Vector3(obj.pos.x, obj.pos.y + 0.9, obj.pos.z),
            kind: 'log_chop',
            label: `${obj.label} x${obj.cutCount} 연속 절단`,
            multiCut: true,
          });
          continue;
        }
        obj.destroyed = true;
        obj.cutCount = 1;
        obj.fallAngle = 0;
        obj.fallSpeed = 1.4;
        // Fall along the exact direction your blade sliced through the tree!
        const dirX = sawInfo && sawInfo.dir ? sawInfo.dir.x : obj.pos.x - hitPos.x;
        const dirZ = sawInfo && sawInfo.dir ? sawInfo.dir.z : obj.pos.z - hitPos.z;
        const len = Math.max(0.1, Math.hypot(dirX, dirZ));
        obj.fallAxisX = dirZ / len;
        obj.fallAxisZ = -dirX / len;
        let cutWorldY = obj.pos.y + 1.2;
        if ((obj.kind === 'jungle_tree' || obj.kind === 'palm_tree') && obj.stump && obj.stumpCut) {
          const sawLocalY = sawInfo && sawInfo.pos ? sawInfo.pos.y - obj.pos.y : 1.15;
          const cutH = THREE.MathUtils.clamp(sawLocalY, 0.35, 4.4);
          const tiltX = sawInfo ? THREE.MathUtils.clamp(sawInfo.tiltX * 0.55, -0.42, 0.42) : 0;
          const tiltZ = sawInfo ? THREE.MathUtils.clamp(sawInfo.tiltZ * 0.55, -0.42, 0.42) : 0;
          obj.stump.scale.y = cutH;
          obj.stump.position.y = cutH * 0.5;
          obj.stumpCut.position.y = cutH;
          obj.stumpCut.rotation.set(tiltX, 0, tiltZ);
          if (obj.cutBotMesh) obj.cutBotMesh.rotation.set(tiltX, 0, tiltZ);
          // Shift topGroup smoothly to exact cut height while keeping canopy continuous!
          const deltaH = cutH - 1.15;
          obj.topGroup.position.y = cutH;
          obj.topGroup.children.forEach((ch) => {
            if (ch !== obj.cutBotMesh) ch.position.y -= deltaH;
          });
          // Store offset so recycle restores cleanly
          obj._appliedDeltaH = (obj._appliedDeltaH || 0) + deltaH;
          cutWorldY = obj.pos.y + cutH;
        } else {
          const dx = obj.pos.x - hitPos.x;
          const dz = obj.pos.z - hitPos.z;
          const l2 = Math.max(0.1, Math.hypot(dx, dz));
          obj.vel.set((dx / l2) * Math.max(12, carSpeed * 0.65), 11 + Math.random() * 7, (dz / l2) * Math.max(12, carSpeed * 0.65));
          obj.spin.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
        }
        const isMayorTree = obj === this.mayorTargetTree;
        if (isMayorTree) {
          this.mayorCompletedCount += 1;
          this._pickNextMayorTree(hitPos.x, hitPos.z);
        }
        events.push({
          pos: new THREE.Vector3(obj.pos.x, cutWorldY, obj.pos.z),
          kind: obj.kind,
          label: obj.label,
          isMayorTarget: isMayorTree,
          mayorCount: this.mayorCompletedCount,
        });
      }
    }
    return events;
  }

  update(dt, elapsed, playerPos) {
    const px = playerPos ? playerPos.x : 0;
    const pz = playerPos ? playerPos.z : 0;
    this._updateChunksAround(px, pz);

    if (this.skyDome) this.skyDome.position.set(px, 0, pz);
    if (this.sunLight) {
      this.sunLight.position.set(px + 160, 260, pz + 120);
      this.sunLight.target.position.set(px, 0, pz);
      this.sunLight.target.updateMatrixWorld();
    }
    // 🎩💰 Keep Mayor's Golden Tree Target Beacon pulsing & always within reach as you explore endlessly!
    if (
      !this.mayorTargetTree ||
      this.mayorTargetTree.destroyed ||
      Math.hypot(this.mayorTargetTree.pos.x - px, this.mayorTargetTree.pos.z - pz) > 190
    ) {
      this._pickNextMayorTree(px, pz);
    }
    if (this.mayorBeaconGroup && this.mayorBeaconGroup.visible) {
      if (this.mayorBeaconRing) {
        this.mayorBeaconRing.rotation.z = elapsed * 2.2;
        const sc = 1 + Math.sin(elapsed * 4.5) * 0.1;
        this.mayorBeaconRing.scale.set(sc, sc, 1);
      }
      if (this.mayorBeaconCrown) {
        this.mayorBeaconCrown.position.y = 11.5 + Math.sin(elapsed * 3.0) * 1.1;
      }
    }

    // Animate & endlessly recycle destroyable rainforest trees, crates, totems & ruins!
    for (const obj of this.destroyables) {
      if (obj.cutCooldown > 0) obj.cutCooldown = Math.max(0, obj.cutCooldown - dt);
      if (Math.hypot(obj.pos.x - px, obj.pos.z - pz) > 255) {
        this._recycleDestroyable(obj, px, pz);
        continue;
      }
      if (obj.destroyed) {
        if (obj.kind === 'jungle_tree' || obj.kind === 'palm_tree') {
          if (obj.fallAngle < Math.PI / 2) {
            obj.fallSpeed += 6.0 * dt;
            obj.fallAngle = Math.min(Math.PI / 2, obj.fallAngle + obj.fallSpeed * dt);
            obj.topGroup.rotation.set(obj.fallAxisX * obj.fallAngle, 0, obj.fallAxisZ * obj.fallAngle);
          }
        } else {
          obj.vel.y -= 28 * dt;
          obj.topGroup.position.addScaledVector(obj.vel, dt);
          obj.topGroup.rotation.x += obj.spin.x * dt;
          obj.topGroup.rotation.y += obj.spin.y * dt;
          obj.topGroup.rotation.z += obj.spin.z * dt;
          if (obj.topGroup.position.y < -1.5) {
            obj.topGroup.visible = false;
          }
        }
      }
    }

    // Animate & endlessly recycle Monkeys, Silverback Gorillas, Jaguars & Flying Toucans!
    for (const a of this.animals) {
      a.phase += dt * (a.species === 'monkey' ? 8.5 : a.species === 'toucan' ? 14 : a.species === 'jaguar' ? 10 : 5.2);
      if (Math.hypot(a.pos.x - px, a.pos.z - pz) > 230) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 95 + Math.random() * 115;
        a.pos.x = px + Math.cos(ang) * dist;
        a.pos.z = pz + Math.sin(ang) * dist;
      }
      // Gentle wandering curve
      a.yaw += Math.sin(elapsed * 0.6 + a.phase * 0.05) * 0.55 * dt;
      a.pos.x += Math.sin(a.yaw) * a.speed * dt;
      a.pos.z += Math.cos(a.yaw) * a.speed * dt;
      const gy = this.getTerrainHeightAt(a.pos.x, a.pos.z);

      if (a.species === 'monkey') {
        // Playful hopping monkeys swinging arms & tails!
        const hop = Math.abs(Math.sin(a.phase)) * 0.85;
        a.rig.group.position.set(a.pos.x, gy + hop, a.pos.z);
        a.rig.group.rotation.y = a.yaw;
        a.rig.armL.rotation.x = Math.sin(a.phase) * 0.85;
        a.rig.armR.rotation.x = -Math.sin(a.phase) * 0.85;
        a.rig.legL.rotation.x = -Math.sin(a.phase) * 0.65;
        a.rig.legR.rotation.x = Math.sin(a.phase) * 0.65;
      } else if (a.species === 'gorilla') {
        // Mighty Silverback Gorillas lumbering & thumping chests!
        a.rig.group.position.set(a.pos.x, gy, a.pos.z);
        a.rig.group.rotation.y = a.yaw;
        const beat = Math.sin(a.phase * 1.4);
        a.rig.armL.rotation.x = -0.65 + beat * 0.55;
        a.rig.armR.rotation.x = -0.65 - beat * 0.55;
        a.rig.legL.rotation.x = Math.sin(a.phase * 0.7) * 0.4;
        a.rig.legR.rotation.x = -Math.sin(a.phase * 0.7) * 0.4;
      } else if (a.species === 'jaguar') {
        // Prowling golden jungle jaguars!
        a.rig.group.position.set(a.pos.x, gy, a.pos.z);
        a.rig.group.rotation.y = a.yaw;
        a.rig.legL.rotation.x = Math.sin(a.phase) * 0.7;
        a.rig.legR.rotation.x = -Math.sin(a.phase) * 0.7;
      } else {
        // Flying tropical Toucans soaring through the emerald canopy!
        a.rig.group.position.set(a.pos.x, gy + a.flyAlt + Math.sin(elapsed * 2.2 + a.phase * 0.1) * 1.6, a.pos.z);
        a.rig.group.rotation.y = a.yaw;
        const flap = Math.sin(a.phase) * 0.72;
        a.rig.wingL.rotation.z = flap;
        a.rig.wingR.rotation.z = -flap;
      }
    }
  }
}

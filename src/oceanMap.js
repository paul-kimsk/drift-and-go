import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const OCEAN_HALF_SIZE = 420; // Giant 840m x 840m open ocean playground!

function createOceanWaterTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle layered ocean wave caustic ripples
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 18 + Math.random() * 44;
    const h = 3 + Math.random() * 6;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.24)' : 'rgba(12, 74, 110, 0.28)';
    ctx.fillRect(x, y, w, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  return tex;
}

function createRampTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 40; y < 490; y += 78) {
    ctx.strokeStyle = y % 156 === 40 ? '#38bdf8' : '#22c55e';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(26, y + 48);
    ctx.lineTo(128, y);
    ctx.lineTo(230, y + 48);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

export class OceanMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isOcean = true;
    this.arenaHalfSize = OCEAN_HALF_SIZE;
    this.halfRoad = OCEAN_HALF_SIZE;
    this.totalLength = 1500;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 1.85, 62),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🌊 푸른 바다 맵 · 마리나 선착장 (일반차는 물에 빠지면 섬에서 부활!)',
        zoneSub: 'OPEN OCEAN • [M] YACHT OR AMPHIBIOUS CAR!',
        routeNo: 'SEA',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = []; // AI Cruising Sea Yachts & Speedboats!
    this.jumpRamps = [];
    this.portals = [];
    this.cruiseActivities = [];
    this.cruisePassengers = [];
    this._cruiseActivityCooldown = 0;
    this.cruiseDiscoMat = null;
    this.lighthouseBeam = null;
    this.waterTex = null;
    this.waterMesh = null;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildOceanSurface();
    this._buildMarinaAndLighthouse();
    this._buildTropicalIslands();
    this._buildGiantCruiseShip();
    this._buildFloatingWaveRampsAndBoosts();
    this._buildSeaPortals();
    this._buildAISeaBoats();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  getWaveHeightAt(x, z, elapsed = 0) {
    return 0.25 + Math.sin(x * 0.045 + elapsed * 1.9) * 0.22 + Math.cos(z * 0.038 + elapsed * 1.4) * 0.2;
  }

  /**
   * Returns true if (x, z) is on the Marina Pier, on the Giant Cruise Ship Deck, OR on one of the Tropical Islands (safe land!)
   */
  isOnSafeLand(x, z) {
    // Wooden Marina Pier & Lighthouse Dock
    if (Math.abs(x) < 15 && z > 42 && z < 118) return true;
    // Giant Walk-In Luxury Ocean Cruise Ship Deck & Boarding Ramp (x: 52 .. 91, z: -12 .. 98)!
    if (x >= 52 && x <= 91 && z >= -12 && z <= 98) return true;
    // 5 Tropical Islands
    if (this.islands) {
      for (const isl of this.islands) {
        if (Math.hypot(x - isl.x, z - isl.z) < isl.r * 0.94) return true;
      }
    }
    return false;
  }

  getTerrainHeightAt(x = 0, z = 0) {
    // Giant Luxury Cruise Ship Main Sun Deck (x: 63 .. 90, z: -10 .. 96 -> y = 3.0m) + Boarding Ramp (x: 52 .. 63 -> 0.5 .. 3.0m)!
    if (x >= 63 && x <= 90 && z >= -10 && z <= 96) {
      return 3.0;
    }
    if (x >= 52 && x < 63 && z >= 34 && z <= 54) {
      const t = (x - 52) / 11;
      return 0.45 + 2.55 * Math.max(0, Math.min(1, t));
    }
    return 0.25;
  }

  /**
   * Respawn point on the nearest Tropical Island beach when a non-amphibious/non-yacht car sinks!
   */
  isInWater(x, z) {
    return !this.isOnSafeLand(x, z);
  }

  getWaterRespawnPos(fromPos) {
    return this.getNearestIslandSpawn(fromPos);
  }

  getNearestIslandSpawn(fromPos) {
    let best = new THREE.Vector3(145, 2.2, -92);
    let bestDist = Infinity;
    if (this.islands) {
      for (const isl of this.islands) {
        const d = Math.hypot(fromPos.x - isl.x, fromPos.z - isl.z);
        if (d < bestDist) {
          bestDist = d;
          // Place cleanly on the wide sandy beach facing open water
          best = new THREE.Vector3(isl.x, 2.2, isl.z + isl.r * 0.52);
        }
      }
    }
    return best;
  }

  getClosestRoadSample(worldPos) {
    const deckH = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '🌊 끝없는 무한 푸른 바다 · [M] 요트 탑승 가능!';
    let zoneSub = 'ENDLESS OPEN OCEAN • SAIL FOREVER WITH OTHER YACHTS & CRUISE SHIP!';
    let routeNo = 'SEA';

    if (worldPos.x >= 52 && worldPos.x <= 91 && worldPos.z >= -12 && worldPos.z <= 98) {
      zoneName = '🚢 로열 오션 크루즈선 · 수영장·농구장·뷔페·DJ 파티!';
      zoneSub = 'ROYAL OCEAN CRUISE SHIP • WALK TO GLOWING RINGS FOR ACTIVITIES!';
      routeNo = 'SHIP';
    } else if (Math.hypot(worldPos.x, worldPos.z - 65) < 55) {
      zoneName = '⚓ 마리나 요트 선착장 · 등대 앞바다';
      zoneSub = 'MARINA HARBOR & LIGHTHOUSE • CRUISE SHIP TO THE RIGHT →';
      routeNo = 'PORT';
    }

    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 12) {
        activeExit = p;
        zoneName = `🌀 해상 포털 · ${p.labelKr}`;
        zoneSub = 'SAIL THROUGH PORTAL TO WARP';
        routeNo = 'EXIT';
        break;
      }
    }

    return {
      index: 0,
      t: 0,
      center: new THREE.Vector3(worldPos.x, deckH, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: deckH,
      lateral: 0,
      arenaHalf: null, // 100% ENDLESS OCEAN — Zero invisible boundary walls!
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
        midColor: { value: new THREE.Color('#0284c7') },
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

    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#0369a1', 0.95);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.4);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#ffcf91', 2.45);
    this.sunLight.position.set(-220, 145, -180);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 900;
    const d = 160;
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
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fde68a');
      this.scene.fog = new THREE.FogExp2('#4b2b3d', 0.00048);
      this.sunLight.color.set('#ffba78');
      this.sunLight.intensity = 2.4;
      if (this.waterMesh) {
        this.waterMesh.material.color.set('#0284c7');
        this.waterMesh.material.emissive.set('#1e1b4b');
      }
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#070d1f', 0.00068);
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 1.05;
      if (this.waterMesh) {
        this.waterMesh.material.color.set('#0c4a6e');
        this.waterMesh.material.emissive.set('#020617');
      }
    } else {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.scene.fog = new THREE.FogExp2('#bae6fd', 0.0003);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.75;
      if (this.waterMesh) {
        this.waterMesh.material.color.set('#0ea5e9');
        this.waterMesh.material.emissive.set('#0369a1');
      }
    }
  }

  _buildOceanSurface() {
    this.waterTex = createOceanWaterTexture();
    const waterGeo = new THREE.PlaneGeometry(3400, 3400, 36, 36);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      map: this.waterTex,
      color: '#0284c7',
      emissive: '#0c4a6e',
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.72,
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.y = 0.0;
    this.waterMesh.receiveShadow = true;
    this.group.add(this.waterMesh);
  }

  _buildMarinaAndLighthouse() {
    // Wooden Marina Pier Deck near spawn (x = -24, z = 75)
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 });

    const mainPier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.8, 65), woodMat);
    mainPier.position.set(-28, 0.9, 65);
    mainPier.receiveShadow = true;
    this.group.add(mainPier);

    for (let z = 36; z <= 94; z += 12) {
      [-32.5, -23.5].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 3.2, 8), postMat);
        post.position.set(px, 0.5, z);
        this.group.add(post);
      });
    }

    // Classic Red & White Striped Coastal Lighthouse on Marina Rock Island!
    const lhGroup = new THREE.Group();
    lhGroup.position.set(-48, 0, 96);

    const rockIsland = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 26, 4.5, 14),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 })
    );
    rockIsland.position.y = 1.6;
    lhGroup.add(rockIsland);

    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
    const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 });
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8 - s * 0.35, 4.15 - s * 0.35, 5.2, 16),
        s % 2 === 0 ? whiteMat : redMat
      );
      seg.position.y = 6 + s * 5.2;
      lhGroup.add(seg);
    }

    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 3.4, 16),
      new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 3.5 })
    );
    lantern.position.y = 31.2;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.2, 16), redMat);
    roof.position.y = 34.4;

    // Rotating Lighthouse Searchlight Beam!
    const beamGeo = new THREE.ConeGeometry(12, 110, 14, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    beamGeo.translate(0, 0, 55);
    this.lighthouseBeam = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    this.lighthouseBeam.position.y = 31.2;

    lhGroup.add(lantern, roof, this.lighthouseBeam);
    this.group.add(lhGroup);
  }

  _buildTropicalIslands() {
    const sandMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.92 });
    const hillMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.88 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.8 });

    const islands = [
      { x: 145, z: -120, r: 46, h: 24 },
      { x: -165, z: -155, r: 54, h: 32 },
      { x: 195, z: 130, r: 42, h: 20 },
      { x: -210, z: 165, r: 58, h: 36 },
      { x: 15, z: -265, r: 65, h: 42 },
    ];
    this.islands = islands;

    islands.forEach((isl) => {
      const g = new THREE.Group();
      g.position.set(isl.x, 0, isl.z);

      const beach = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 0.72, isl.r, 3.5, 16), sandMat);
      beach.position.y = 1.2;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(isl.r * 0.58, isl.h, 12), hillMat);
      peak.position.y = 2.6 + isl.h * 0.5;
      g.add(beach, peak);

      // Palm Trees ringing the beach!
      for (let p = 0; p < 7; p++) {
        const a = (p / 7) * Math.PI * 2;
        const px = Math.cos(a) * (isl.r * 0.65);
        const pz = Math.sin(a) * (isl.r * 0.65);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 7.5, 6), trunkMat);
        trunk.position.set(px, 5.5, pz);
        trunk.rotation.z = (Math.random() - 0.5) * 0.25;
        const fronds = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), leafMat);
        fronds.scale.set(1.4, 0.45, 1.4);
        fronds.position.set(px, 9.5, pz);
        g.add(trunk, fronds);
      }

      this.group.add(g);
    });

    // Red & White Floating Ocean Navigation Buoys marking the open sea!
    const buoyMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.4 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const bx = Math.cos(a) * 115;
      const bz = Math.sin(a) * 115;
      const buoy = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 8), buoyMat);
      buoy.position.set(bx, 1.2, bz);
      this.group.add(buoy);
    }
  }

  _buildFloatingWaveRampsAndBoosts() {
    const rampTex = createRampTex();
    const spots = [
      { x: 35, z: -35 },
      { x: -55, z: -75 },
    ];
    spots.forEach(({ x, z }) => {
      const w = 11, len = 24, h = 5.2;
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(len, 0);
      shape.lineTo(len, h);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2);
      geo.translate(w / 2, 0, -len / 2);

      const g = new THREE.Group();
      g.position.set(x, 0.1, z);
      const wedge = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));
      const hyp = Math.hypot(len, h);
      const slope = Math.atan2(h, len);
      const deck = new THREE.Mesh(
        new THREE.PlaneGeometry(w, hyp),
        new THREE.MeshStandardMaterial({ map: rampTex, emissiveMap: rampTex, emissive: '#ffffff', emissiveIntensity: 0.75 })
      );
      deck.rotation.x = -Math.PI / 2 + slope;
      deck.position.set(0, h / 2 + 0.04, 0);
      g.add(wedge, deck);
      this.group.add(g);

      this.jumpRamps.push({
        x,
        zStart: z - len / 2,
        zEnd: z + len / 2,
        halfW: w / 2 + 0.6,
        length: len,
        height: h,
      });
    });

    // Ground hydro-boost pads removed per user request
  }

  _buildSeaPortals() {
    const configs = [
      {
        pos: new THREE.Vector3(-95, 0.2, 25),
        rotY: Math.PI * 0.4,
        type: 'seoul',
        labelKr: '서울 한강도로',
        titleKr: '🌀 해상 포털 → 서울 한강도로',
        subtitleEn: 'PORTAL TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#a855f7',
      },
      {
        pos: new THREE.Vector3(95, 0.2, 25),
        rotY: -Math.PI * 0.4,
        type: 'driftpark',
        labelKr: '드리프트 공원 & 주차장',
        titleKr: '🌀 해상 포털 → 드리프트 공원',
        subtitleEn: 'PORTAL TO DRIFT PARK',
        primaryColor: '#ec4899',
        secondaryColor: '#38bdf8',
      },
      {
        pos: new THREE.Vector3(0, 0.2, -165),
        rotY: 0,
        type: 'highway',
        labelKr: '6차선 직선 고속도로',
        titleKr: '🌀 해상 포털 → 6차선 고속도로',
        subtitleEn: 'PORTAL TO ENDLESS HIGHWAY',
        primaryColor: '#22c55e',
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

  /**
   * 🚢 COLOSSAL WALK-IN LUXURY OCEAN CRUISE SHIP (x = 76.5, z = 43, length = 108m, width = 26m)!
   * Includes 4 interactive deck activities (Pool & Water Slide, Basketball Court, Grand Buffet, Live DJ Dance Floor) + 16 lively NPC Passengers!
   */
  _buildGiantCruiseShip() {
    const cg = new THREE.Group();
    const CX = 76.5;
    const CZ = 43.0;
    cg.position.set(CX, 0, CZ);

    const hullNavy = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.35 });
    const hullWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.28, metalness: 0.2 });
    const redFunnel = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35 });
    const teakDeck = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.8, roughness: 0.2 });
    const glassBlue = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.45, roughness: 0.12 });
    const poolWaterMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 0.65, roughness: 0.1 });

    // Lower Steel Ship Hull + Pointed Bow & Stern + Wide Teak Promenade Sun Deck (y = 3.0m)!
    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(26.5, 3.2, 92), hullNavy);
    lowerHull.position.y = 1.1;
    const upperHull = new THREE.Mesh(new THREE.BoxGeometry(27.0, 1.4, 96), hullWhite);
    upperHull.position.y = 2.35;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(13.8, 22, 4), hullWhite);
    bow.rotation.x = -Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.scale.set(1.0, 1.0, 0.22);
    bow.position.set(0, 2.0, -56);
    const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.25, 102), teakDeck);
    sunDeck.position.y = 2.95;
    sunDeck.receiveShadow = true;
    cg.add(lowerHull, upperHull, bow, sunDeck);

    // Wide West Boarding Gangway Ramp (local x = -24.5 .. -13.5, z = 0 -> world x = 52 .. 63, z = 43)!
    const rampLen = Math.hypot(11.5, 2.6);
    const rampAng = Math.atan2(2.6, 11.5);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.4, 16), teakDeck);
    ramp.position.set(-19.0, 1.65, 0);
    ramp.rotation.z = rampAng;
    const rampRail1 = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.8, 0.35), goldMat);
    rampRail1.position.set(-19.0, 2.15, -7.8);
    rampRail1.rotation.z = rampAng;
    const rampRail2 = rampRail1.clone();
    rampRail2.position.z = 7.8;
    cg.add(ramp, rampRail1, rampRail2);

    // Forward Bridge Tower & Iconic Twin Red Cruise Funnels at Bow (local z = -34)!
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(21, 9.5, 16), hullWhite);
    bridge.position.set(0, 7.8, -36);
    const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(21.4, 2.4, 5.2), glassBlue);
    bridgeGlass.position.set(0, 10.6, -42.5);
    [-4.2, 4.2].forEach((fx) => {
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 8.5, 14), redFunnel);
      funnel.position.set(fx, 15.8, -32);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.4, 14), hullNavy);
      cap.position.set(fx, 20.2, -32);
      cg.add(funnel, cap);
    });
    cg.add(bridge, bridgeGlass);

    // White Safety Railings along East & West Deck Edges!
    [-12.5, 12.5].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.05, 96), hullWhite);
      rail.position.set(rx, 3.6, 0);
      cg.add(rail);
    });

    // Helper for Glowing Interactive Activity Rings on the Cruise Deck!
    const addActivityRing = (lx, lz, colorHex, id, title, msg) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 2.8, 24),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(lx, 3.12, lz);
      cg.add(ring);
      this.cruiseActivities.push({
        id,
        title,
        msg,
        pos: new THREE.Vector3(CX + lx, 3.0, CZ + lz),
        ring,
      });
    };

    // ==================== ACTIVITY 1: 🏊‍♂️ CRUISE SWIMMING POOL & GIANT WATER SLIDE (local z = -19 -> world z = 24) ====================
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.5, 16.5), hullWhite);
    poolRim.position.set(0, 3.2, -19);
    const poolWater = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.55, 14.6), poolWaterMat);
    poolWater.position.set(0, 3.24, -19);
    const slideTower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.2, 2.6), redFunnel);
    slideTower.position.set(8.8, 6.6, -24);
    const slideChute = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.45, 1.8), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.25 }));
    slideChute.position.set(5.4, 6.1, -21);
    slideChute.rotation.z = 0.65;
    cg.add(poolRim, poolWater, slideTower, slideChute);
    addActivityRing(0, -19, '#22d3ee', 'pool', '🏊‍♂️ 크루즈 워터슬라이드 & 수영장', '🏊‍♂️ 크루즈 Giant 워터슬라이드 풍덩!! 시원하게 수영 성공! (+50 🪙)');

    // ==================== ACTIVITY 2: 🏀 OCEAN DECK BASKETBALL COURT (local z = +5 -> world z = 48) ====================
    const court = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.72 }));
    court.rotation.x = -Math.PI / 2;
    court.position.set(0, 3.09, 5);
    cg.add(court);
    [-7.2, 7.2].forEach((hx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), hullWhite);
      pole.position.set(hx, 5.1, 5);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 2.2), hullWhite);
      board.position.set(hx * 0.94, 6.7, 5);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 12), new THREE.MeshStandardMaterial({ color: '#f97316' }));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(hx * 0.88, 6.35, 5);
      cg.add(pole, board, rim);
    });
    addActivityRing(0, 5, '#f97316', 'basketball', '🏀 선상 농구장', '🏀 바다 위 크루즈 농구장 3점 슛 클린 스워시!! 관객들이 환호합니다! (+50 🪙)');

    // ==================== ACTIVITY 3: 🍽️ GRAND CRUISE BUFFET & ICE CREAM BAR (local z = +23 -> world z = 66) ====================
    const buffetCanopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 7.5), redFunnel);
    buffetCanopy.position.set(0, 6.8, 23);
    const buffetCounter = new THREE.Mesh(new THREE.BoxGeometry(13.5, 1.15, 2.4), hullWhite);
    buffetCounter.position.set(0, 3.6, 23);
    [-5, -2.5, 0, 2.5, 5].forEach((px, i) => {
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.35, 10),
        new THREE.MeshStandardMaterial({ color: ['#facc15', '#ef4444', '#22c55e', '#f472b6', '#38bdf8'][i] })
      );
      dish.position.set(px, 4.35, 23);
      cg.add(dish);
    });
    cg.add(buffetCanopy, buffetCounter);
    addActivityRing(0, 26.5, '#22c55e', 'buffet', '🍽️ 크루즈 뷔페 & 아이스크림 바', '🍦🍽️ 크루즈 럭셔리 뷔페에서 스테이크와 아이스크림을 맛있게 먹었습니다!! (+50 🪙)');

    // ==================== ACTIVITY 4: 🎵 LIVE DECK DJ DANCE PARTY STAGE (local z = +39 -> world z = 82) ====================
    this.cruiseDiscoMat = new THREE.MeshBasicMaterial({ color: '#a855f7' });
    const stage = new THREE.Mesh(new THREE.BoxGeometry(15, 0.65, 10), hullNavy);
    stage.position.set(0, 3.35, 41);
    const danceFloor = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 8.2), this.cruiseDiscoMat);
    danceFloor.rotation.x = -Math.PI / 2;
    danceFloor.position.set(0, 3.7, 41);
    const djBooth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 1.6), goldMat);
    djBooth.position.set(0, 4.4, 44.5);
    cg.add(stage, danceFloor, djBooth);
    addActivityRing(0, 39, '#ec4899', 'dance', '🎵 선상 DJ 댄스 파티', '🎵🕺 크루즈 선상 DJ 댄스 파티!! 승객들과 함께 신나게 춤을 췄습니다! (+50 🪙)');

    // ==================== 👥 16 LIVELY ANIMATED CRUISE SHIP PASSENGERS & CREW! ====================
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 });
    const shirtColors = ['#ef4444', '#38bdf8', '#22c55e', '#facc15', '#ec4899', '#a855f7', '#f97316', '#f8fafc'];
    const passengerSpecs = [
      // Strolling & cheering around Pool
      { x: -8.5, z: -18, mode: 'cheer', rot: Math.PI / 2 },
      { x: -8.5, z: -14, mode: 'stroll', x1: -8.5, z1: -24 },
      { x: 9.2, z: -16, mode: 'cheer', rot: -Math.PI / 2 },
      { x: 8.5, z: -11, mode: 'stroll', x1: 8.5, z1: -2 },
      // Playing / Watching Basketball Court
      { x: -4.2, z: 4, mode: 'dance', rot: Math.PI / 2 },
      { x: 4.2, z: 6, mode: 'dance', rot: -Math.PI / 2 },
      { x: -9.5, z: 5, mode: 'cheer', rot: Math.PI / 2 },
      { x: 9.5, z: 5, mode: 'cheer', rot: -Math.PI / 2 },
      // Dining at Grand Buffet
      { x: -5.5, z: 26, mode: 'cheer', rot: Math.PI },
      { x: -1.8, z: 26, mode: 'cheer', rot: Math.PI },
      { x: 3.2, z: 26, mode: 'cheer', rot: Math.PI },
      { x: 6.5, z: 21, mode: 'stroll', x1: -6.5, z1: 21 },
      // Dancing at Live DJ Stage + DJ at the Turntable!
      { x: 0, z: 44.5, mode: 'dance', rot: Math.PI },
      { x: -4.2, z: 40, mode: 'dance', rot: 0.3 },
      { x: 0.2, z: 38.5, mode: 'dance', rot: 0 },
      { x: 4.2, z: 40, mode: 'dance', rot: -0.3 },
    ];
    passengerSpecs.forEach((sp, i) => {
      const pg = new THREE.Group();
      pg.position.set(sp.x, 3.08, sp.z);
      if (sp.rot !== undefined) pg.rotation.y = sp.rot;
      const shirtM = new THREE.MeshStandardMaterial({ color: shirtColors[i % shirtColors.length], roughness: 0.65 });
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.18), pantsMat);
      legL.position.set(-0.12, 0.39, 0);
      const legR = legL.clone();
      legR.position.x = 0.12;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.26), shirtM);
      torso.position.y = 1.12;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
      head.position.y = 1.68;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), shirtM);
      armL.position.set(-0.34, 1.14, 0);
      const armR = armL.clone();
      armR.position.x = 0.34;
      pg.add(legL, legR, torso, head, armL, armR);
      cg.add(pg);
      this.cruisePassengers.push({
        group: pg,
        legL,
        legR,
        armL,
        armR,
        mode: sp.mode,
        x0: sp.x,
        z0: sp.z,
        x1: sp.x1 ?? sp.x,
        z1: sp.z1 ?? sp.z,
        phase: i * 0.9,
      });
    });

    this.group.add(cg);
  }

  /**
   * Check if player walked into any of the 4 Cruise Ship Activity Rings!
   */
  checkCruiseActivities(pos) {
    if (!pos || this._cruiseActivityCooldown > 0) return null;
    for (const act of this.cruiseActivities) {
      if (Math.hypot(pos.x - act.pos.x, pos.z - act.pos.z) < 4.2 && pos.y >= 1.8) {
        this._cruiseActivityCooldown = 4.5;
        return act;
      }
    }
    return null;
  }
  _buildAISeaBoats() {
    // 12 Other People's Multi-Deck Luxury Yachts & Speedboats (with visible captains/people on deck!) streaming endlessly around you!
    const hullWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22, metalness: 0.24 });
    const deckTeak = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.88, roughness: 0.08 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.8, roughness: 0.2 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
    const accents = ['#0284c7', '#ef4444', '#facc15', '#22c55e', '#a855f7', '#f97316', '#ec4899', '#14b8a6'];

    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const isSuperYacht = i % 2 === 0;
      const stripeMat = new THREE.MeshStandardMaterial({ color: accents[i % accents.length], roughness: 0.32 });
      const scale = isSuperYacht ? 1.45 : 1.05;

      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8 * scale, 1.05 * scale, 6.8 * scale), hullWhite);
      hull.position.y = 0.55 * scale;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.55 * scale, 0.12, 6.4 * scale), deckTeak);
      deck.position.y = 1.1 * scale;
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.55 * scale, 3.0 * scale, 4), hullWhite);
      bow.rotation.x = Math.PI / 2;
      bow.rotation.y = Math.PI / 4;
      bow.position.set(0, 0.62 * scale, 4.8 * scale);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.86 * scale, 0.26 * scale, 6.6 * scale), stripeMat);
      stripe.position.y = 0.72 * scale;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.15 * scale, 0.95 * scale, 3.1 * scale), glassMat);
      cabin.position.set(0, 1.52 * scale, -0.25 * scale);

      g.add(hull, deck, bow, stripe, cabin);

      if (isSuperYacht) {
        // Upper Flybridge Sun Deck + Radar Arch + Yacht Owner Standing on Deck!
        const flyDeck = new THREE.Mesh(new THREE.BoxGeometry(1.95 * scale, 0.55 * scale, 2.2 * scale), hullWhite);
        flyDeck.position.set(0, 2.15 * scale, -0.45 * scale);
        const radarArch = new THREE.Mesh(new THREE.TorusGeometry(0.95 * scale, 0.08 * scale, 6, 12, Math.PI), goldMat);
        radarArch.position.set(0, 2.45 * scale, -0.75 * scale);
        g.add(flyDeck, radarArch);
      }

      // Visible Captain / Yacht Owner waving from the deck!
      const capTorso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.26), stripeMat);
      capTorso.position.set(0, (isSuperYacht ? 2.65 : 1.5) * scale, isSuperYacht ? -0.1 : -2.2);
      const capHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
      capHead.position.set(0, (isSuperYacht ? 2.65 : 1.5) * scale + 0.5, isSuperYacht ? -0.1 : -2.2);
      g.add(capTorso, capHead);

      this.group.add(g);

      const angle = (i / 12) * Math.PI * 2;
      const rad = 75 + (i % 6) * 42;
      this.trafficCars.push({
        mesh: g,
        type: 'boat',
        heading: angle + Math.PI * 0.5,
        turnRate: (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 4) * 0.015),
        dir: 1,
        speed: 13 + (i % 4) * 4.5,
        radius: 2.6 * scale,
        halfLen: 3.8 * scale,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        sinking: false,
        sinkTimer: 0,
        pos: new THREE.Vector3(Math.cos(angle) * rad, 0.25, Math.sin(angle) * rad),
      });
    }
  }

  update(dt, elapsed, playerPos) {
    if (this._cruiseActivityCooldown > 0) this._cruiseActivityCooldown = Math.max(0, this._cruiseActivityCooldown - dt);

    // 🌊 100% ENDLESS OCEAN: Keep the giant water surface & sky dome seamlessly centered around the player forever!
    if (playerPos) {
      if (this.waterMesh) {
        this.waterMesh.position.x = Math.round(playerPos.x / 100) * 100;
        this.waterMesh.position.z = Math.round(playerPos.z / 100) * 100;
      }
      if (this.skyDome) {
        this.skyDome.position.set(playerPos.x, 0, playerPos.z);
      }
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x - 160, 130, playerPos.z - 120);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    // Animate Cruise Ship Disco Floor & 16 Lively Passengers!
    if (this.cruiseDiscoMat) {
      this.cruiseDiscoMat.color.setHSL((elapsed * 0.28) % 1, 0.85, 0.56);
    }
    for (const p of this.cruisePassengers) {
      const t = elapsed + p.phase;
      if (p.mode === 'dance') {
        p.group.position.y = 3.08 + Math.abs(Math.sin(t * 5.2)) * 0.28;
        p.armL.rotation.x = -2.2 + Math.sin(t * 6.0) * 0.6;
        p.armR.rotation.x = -2.2 - Math.sin(t * 6.0) * 0.6;
      } else if (p.mode === 'cheer') {
        p.armL.rotation.x = -1.6 + Math.sin(t * 3.8) * 0.5;
        p.armR.rotation.x = -1.6 + Math.cos(t * 3.8) * 0.5;
      } else if (p.mode === 'stroll') {
        const s = 0.5 + 0.5 * Math.sin(t * 0.55);
        p.group.position.x = THREE.MathUtils.lerp(p.x0, p.x1, s);
        p.group.position.z = THREE.MathUtils.lerp(p.z0, p.z1, s);
        const sw = Math.sin(t * 6.5) * 0.4;
        p.legL.rotation.x = sw;
        p.legR.rotation.x = -sw;
      }
    }

    // Gently scroll ocean water wave ripples
    if (this.waterTex) {
      this.waterTex.offset.x = (elapsed * 0.04) % 1;
      this.waterTex.offset.y = (elapsed * 0.03) % 1;
    }

    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation.y = elapsed * 0.75;
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }

    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }

    for (const b of this.trafficCars) {
      // Animate foaming water gushing into hull holes & rising inside the boat as it floods!
      if (b.floodWaterMesh) {
        const floodRatio = b.sinking ? 1.0 : Math.min(1, (b.boatHits || 0) / 10);
        b.floodWaterMesh.visible = floodRatio > 0;
        b.floodWaterMesh.position.y = 0.25 + floodRatio * 0.85;
        b.floodWaterMesh.scale.y = 0.2 + floodRatio * 1.4;
      }
      if (b.holeStreams && b.holeStreams.length) {
        b.holeStreams.forEach((st, idx) => {
          const pulse = 0.75 + Math.sin(elapsed * 14 + idx * 2) * 0.35;
          st.scale.set(pulse, 0.85 + Math.cos(elapsed * 12 + idx) * 0.25, pulse);
        });
      }
      if (b.sinking) {
        b.sinkTimer = (b.sinkTimer || 0) + dt;
        // Dramatically tilt & sink straight beneath the blue ocean waves as water floods in!
        b.mesh.position.y -= 2.2 * dt;
        b.mesh.rotation.x = THREE.MathUtils.lerp(b.mesh.rotation.x, 0.58, Math.min(1, dt * 2.2));
        b.mesh.rotation.z = THREE.MathUtils.lerp(b.mesh.rotation.z, 0.45, Math.min(1, dt * 2.0));
        b.pos.copy(b.mesh.position);
        if (b.sinkTimer > 9.5) {
          // Respawn fresh undamaged boat cleanly further out on the sea!
          b.sinking = false;
          b.sinkTimer = 0;
          b.boatHits = 0;
          if (b.hullHoles) {
            b.hullHoles.forEach((h) => b.mesh.remove(h));
            b.hullHoles = [];
          }
          if (b.holeStreams) b.holeStreams = [];
          if (b.floodWaterMesh) b.floodWaterMesh.visible = false;
          b.orbitAngle += 1.4;
          b.mesh.rotation.set(0, 0, 0);
        }
      } else if (b.knockTimer > 0) {
        b.knockTimer -= dt;
        b.mesh.position.addScaledVector(b.knockVel, dt);
        b.knockVel.multiplyScalar(Math.pow(0.25, dt));
        b.mesh.rotation.y += b.knockSpin * dt;
        b.knockSpin *= Math.pow(0.2, dt);
        b.pos.copy(b.mesh.position);
      } else {
        // Endless Ocean AI Yachts cruise smoothly and wrap around the player wherever you sail forever!
        b.heading += (b.turnRate || 0.05) * dt;
        const vx = Math.sin(b.heading) * b.speed;
        const vz = Math.cos(b.heading) * b.speed;
        b.pos.x += vx * dt;
        b.pos.z += vz * dt;
        // Avoid clipping through the Giant Cruise Ship!
        if (b.pos.x > 46 && b.pos.x < 98 && b.pos.z > -20 && b.pos.z < 105) {
          b.heading += 1.2 * dt;
        }
        if (playerPos) {
          const dx = b.pos.x - playerPos.x;
          const dz = b.pos.z - playerPos.z;
          if (Math.hypot(dx, dz) > 420) {
            const ang = Math.random() * Math.PI * 2;
            const r = 135 + Math.random() * 190;
            b.pos.x = playerPos.x + Math.cos(ang) * r;
            b.pos.z = playerPos.z + Math.sin(ang) * r;
            b.heading = ang + Math.PI * 0.6;
          }
        }
        const floodDraft = ((b.boatHits || 0) / 10) * 0.55;
        const wy = this.getWaveHeightAt(b.pos.x, b.pos.z, elapsed) - floodDraft;
        b.pos.y = wy;
        b.mesh.position.set(b.pos.x, wy, b.pos.z);
        const listAngle = ((b.boatHits || 0) / 10) * 0.22;
        b.mesh.rotation.set(listAngle * 0.5, b.heading, Math.sin(elapsed * 2 + b.speed) * 0.04 + listAngle);
      }
    }
  }
}

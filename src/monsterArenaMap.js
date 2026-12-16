import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const MONSTER_ARENA_HALF = 175; // 350m x 350m Monster Jam Race Track + Backflip Stunt Stadium!

function createArenaDirtTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 20000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.4 ? '#58361a' : r < 0.8 ? '#7c512c' : '#8d623a';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function createRampArrowTexture(bgHex, stripeHex, labelText) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 40; y < 480; y += 84) {
    ctx.strokeStyle = stripeHex;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(28, y + 48);
    ctx.lineTo(128, y);
    ctx.lineTo(228, y + 48);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(labelText, 128, 490);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/**
 * 🏟️ MONSTER TRUCK RACE TRACK & BACKFLIP STUNT STADIUM (몬스터 트럭 전용 레이스 트랙 + 묘기/백플립 존!)
 * - LEFT SIDE (x < -10): Dedicated wide dirt oval Monster Truck Race Track with open side crossover!
 * - RIGHT SIDE (x > 10): Freestyle Stunt Park with 360° Backflip Launchers, Mega Jump Ramps,
 *   Flaming Stunt Ring, Center Dirt Table-Top Mound & Rows of Crushable Cars!
 */
export class MonsterArenaMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMonsterArena = true;
    this.arenaHalfSize = MONSTER_ARENA_HALF - 10;
    this.halfRoad = MONSTER_ARENA_HALF;
    this.totalLength = 1200;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(-72, 0.22, 48),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏟️ 몬스터 트럭 전용 레이스 트랙 (우측 → 묘기·백플립 존!)',
        zoneSub: 'MONSTER TRUCK STADIUM • RACE TRACK + BACKFLIP STUNT ZONE',
        routeNo: 'JAM',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = []; // Rows of parked crushable junker cars!
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.stuntRing = null;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildStadiumBowlAndDirtFloor();
    this._buildLeftMonsterRaceTrack();
    this._buildRightBackflipAndStuntZone();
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

  /**
   * Sculpted dirt pyramid mound in center of Stunt Zone + smooth flat race track & crossover!
   */
  getTerrainHeightAt(x, z) {
    // Center dirt freestyle pyramid table-top mound in the Stunt Zone (x: 72, z: 0)
    const dMound = Math.hypot(x - 72, z);
    if (dMound < 24) {
      const u = THREE.MathUtils.clamp(1 - dMound / 24, 0, 1);
      return 0.22 + Math.min(4.8, u * 7.6);
    }
    return 0.22;
  }

  getClosestRoadSample(worldPos) {
    const h = this.getTerrainHeightAt(worldPos.x, worldPos.z);
    let zoneName = '🏟️ 몬스터 트럭 스타디움 · 중앙 연결 구간';
    let zoneSub = 'MONSTER JAM ARENA • LEFT: RACE TRACK | RIGHT: BACKFLIP STUNTS';
    let routeNo = 'JAM';

    if (worldPos.x < -12) {
      zoneName = '🏁 몬스터 트럭 전용 레이스 트랙 (오른쪽으로 넘어가면 묘기 존!)';
      zoneSub = 'MONSTER TRUCK DIRT OVAL RACE TRACK • CROSS RIGHT FOR STUNTS!';
      routeNo = 'RACE';
    } else if (worldPos.x > 12) {
      zoneName = '🤸‍♂️ 몬스터 트럭 묘기 존 · 백플립 도구 & 메가 점프대!';
      zoneSub = 'BACKFLIP LAUNCHERS • MEGA JUMPS • CRUSHABLE CARS!';
      routeNo = 'FLIP';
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
    const skyGeo = new THREE.SphereGeometry(2000, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0f172a') },
        midColor: { value: new THREE.Color('#7c2d12') },
        horizonColor: { value: new THREE.Color('#fb923c') },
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

    this.hemiLight = new THREE.HemisphereLight('#fef3c7', '#451a03', 1.05);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#fff7ed', 0.45);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.4);
    this.sunLight.position.set(120, 190, 110);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -200;
    this.sunLight.shadow.camera.right = 200;
    this.sunLight.shadow.camera.top = 200;
    this.sunLight.shadow.camera.bottom = -200;
    this.sunLight.shadow.camera.near = 10;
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
      this.sunLight.color.set('#bae6fd');
      this.sunLight.intensity = 1.35;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#60a5fa');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 2.6;
    } else {
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#9a3412');
      u.horizonColor.value.set('#fdba74');
      this.sunLight.color.set('#fed7aa');
      this.sunLight.intensity = 2.4;
    }
  }

  _buildStadiumBowlAndDirtFloor() {
    const size = MONSTER_ARENA_HALF * 2;
    const dirtGeo = new THREE.PlaneGeometry(size, size, 90, 90);
    dirtGeo.rotateX(-Math.PI / 2);
    const posAttr = dirtGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      posAttr.setY(i, this.getTerrainHeightAt(vx, vz));
    }
    posAttr.needsUpdate = true;
    dirtGeo.computeVertexNormals();

    const dirtFloor = new THREE.Mesh(
      dirtGeo,
      new THREE.MeshStandardMaterial({ map: createArenaDirtTexture(), roughness: 0.92 })
    );
    dirtFloor.receiveShadow = true;
    this.group.add(dirtFloor);

    // Towering Illuminated Stadium Grandstand Bleachers around all 4 sides!
    const wallMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65 });
    const tierMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72 });
    const crowdColors = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f97316', '#ec4899'];
    const edge = MONSTER_ARENA_HALF - 4;

    const addStand = (x, z, rotY, len) => {
      const sg = new THREE.Group();
      sg.position.set(x, 0, z);
      sg.rotation.y = rotY;
      const base = new THREE.Mesh(new THREE.BoxGeometry(len, 5.5, 4), wallMat);
      base.position.set(0, 2.75, 0);
      sg.add(base);
      for (let t = 0; t < 4; t++) {
        const tier = new THREE.Mesh(new THREE.BoxGeometry(len, 3.6, 5.5), tierMat);
        tier.position.set(0, 6.2 + t * 3.4, -3.5 - t * 4.2);
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(len - 4, 1.2, 0.5),
          new THREE.MeshBasicMaterial({ color: crowdColors[t % crowdColors.length] })
        );
        strip.position.set(0, 7.6 + t * 3.4, -1.0 - t * 4.2);
        sg.add(tier, strip);
      }
      this.group.add(sg);
    };
    addStand(0, -edge, 0, size);
    addStand(0, edge, Math.PI, size);
    addStand(-edge, 0, Math.PI / 2, size);
    addStand(edge, 0, -Math.PI / 2, size);

    // 4 Corner Stadium Floodlight Towers!
    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65 });
    const lampMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    [
      [-edge + 6, -edge + 6],
      [edge - 6, -edge + 6],
      [-edge + 6, edge - 6],
      [edge - 6, edge - 6],
    ].forEach(([tx, tz]) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 48, 8), poleMat);
      tower.position.set(tx, 24, tz);
      const bank = new THREE.Mesh(new THREE.BoxGeometry(10, 4.5, 1.6), lampMat);
      bank.position.set(tx, 48, tz);
      bank.lookAt(0, 5, 0);
      this.group.add(tower, bank);
    });

    // Center Neon Divider Banner Overhead (shows LEFT: RACE TRACK | RIGHT: BACKFLIP STUNTS!)
    const bc = document.createElement('canvas');
    bc.width = 1024;
    bc.height = 192;
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#0f172a';
    bctx.fillRect(0, 0, 1024, 192);
    bctx.strokeStyle = '#f97316';
    bctx.lineWidth = 10;
    bctx.strokeRect(8, 8, 1008, 176);
    bctx.fillStyle = '#facc15';
    bctx.font = '900 46px sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText('◀ 🏁 몬스터 레이스 트랙  |  🤸‍♂️ 백플립 & 점프 묘기 존 ▶', 512, 96);
    const signBanner = new THREE.Mesh(
      new THREE.BoxGeometry(36, 6.2, 0.6),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc) })
    );
    signBanner.position.set(0, 18, -edge + 8);
    this.group.add(signBanner);
  }

  _buildLeftMonsterRaceTrack() {
    // Dedicated Monster Truck Dirt Oval Race Track on the LEFT side (x: -142 .. -14, z: -135 .. +135)!
    const trackMat = new THREE.MeshStandardMaterial({ color: '#3b2412', roughness: 0.88 });
    const kerbRed = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.35 });
    const kerbWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc' });

    // Build wide oval dirt track ring centered at (-78, 0) with open side access to the right Stunt Zone!
    const segs = 48;
    const rx = 54;
    const rz = 112;
    const trackW = 24;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const x = -78 + Math.cos(am) * rx;
      const z = Math.sin(am) * rz;
      const dx = -Math.sin(am) * rx;
      const dz = Math.cos(am) * rz;
      const segLen = Math.hypot(
        (Math.cos(a1) - Math.cos(a0)) * rx,
        (Math.sin(a1) - Math.sin(a0)) * rz
      );
      const yaw = Math.atan2(dx, dz);

      const patch = new THREE.Mesh(new THREE.BoxGeometry(trackW, 0.14, segLen + 2.2), trackMat);
      patch.position.set(x, 0.22, z);
      patch.rotation.y = yaw;
      patch.receiveShadow = true;
      this.group.add(patch);

      // Inner red/white dirt track kerb markers
      const inX = -78 + Math.cos(am) * (rx - trackW * 0.52);
      const inZ = Math.sin(am) * (rz - trackW * 0.52);
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, segLen * 0.85), i % 2 === 0 ? kerbRed : kerbWhite);
      kerb.position.set(inX, 0.35, inZ);
      kerb.rotation.y = yaw;
      this.group.add(kerb);
    }

    // Checkered Start / Finish Arch over the Race Track straight (x = -132, z = 0) & Inner straight (x = -24, z = 0)!
    const archMat = new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.4 });
    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 12, 1.4), archMat);
    pL.position.set(-144, 6, 0);
    const pR = pL.clone();
    pR.position.x = -120;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(26, 2.4, 1.4), new THREE.MeshBasicMaterial({ color: '#facc15' }));
    beam.position.set(-132, 11.8, 0);
    this.group.add(pL, pR, beam);

    // Glowing Crossover Lane connecting the Race Track directly to the Right Stunt Zone!
    const crossMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.35 });
    [-40, 40].forEach((cz) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(46, 16), crossMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(-2, 0.29, cz);
      this.group.add(strip);
    });
  }

  _buildRightBackflipAndStuntZone() {
    const backflipTex = createRampArrowTexture('#4c1d95', '#facc15', '🔄 BACKFLIP!');
    const jumpTex = createRampArrowTexture('#7c2d12', '#38bdf8', '🚀 MEGA JUMP!');
    const backflipMat = new THREE.MeshStandardMaterial({
      map: backflipTex,
      emissiveMap: backflipTex,
      emissive: '#a855f7',
      emissiveIntensity: 0.55,
      roughness: 0.4,
    });
    const jumpMat = new THREE.MeshStandardMaterial({
      map: jumpTex,
      emissiveMap: jumpTex,
      emissive: '#f97316',
      emissiveIntensity: 0.45,
      roughness: 0.45,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6 });

    // Helper to build a curved 3D Backflip Launcher Ramp OR Mega Stunt Jump Ramp!
    const addRamp = (x, z, len, height, halfW, isBackflip = false) => {
      const g = new THREE.Group();
      g.position.set(x, 0.22, z);

      // Sloped launch deck (sloping up toward +Z so driving north/south launches cleanly!)
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(halfW * 2, 0.45, Math.hypot(len, height)),
        isBackflip ? backflipMat : jumpMat
      );
      deck.position.set(0, height * 0.5, 0);
      deck.rotation.x = -Math.atan2(height, len);
      deck.castShadow = true;

      // Extra steep vertical backflip kick-lip at the top of Backflip Ramps!
      if (isBackflip) {
        const kickLip = new THREE.Mesh(
          new THREE.BoxGeometry(halfW * 2, 0.42, 3.6),
          new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.8 })
        );
        kickLip.position.set(0, height + 0.95, len * 0.5 + 0.55);
        kickLip.rotation.x = -0.95;
        g.add(kickLip);
      }

      // Solid steel side walls supporting the ramp
      [-halfW + 0.3, halfW - 0.3].forEach((sx) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.55, height, len * 0.55), frameMat);
        wall.position.set(sx, height * 0.5, len * 0.22);
        g.add(wall);
      });

      this.group.add(g);
      this.jumpRamps.push({
        x,
        zStart: z - len / 2,
        zEnd: z + len / 2,
        length: len,
        height,
        halfW,
        isBackflip,
      });
    };

    // 🔄 3 DEDICATED 360° BACKFLIP LAUNCHER RAMPS (백플립 묘기 도구!)
    addRamp(45, -75, 16, 6.4, 7.0, true);
    addRamp(112, -12, 16, 6.8, 7.5, true);
    addRamp(55, 78, 16, 6.4, 7.0, true);

    // 🚀 4 MEGA STUNT JUMP RAMPS (대형 점프대!)
    addRamp(112, -92, 20, 5.4, 6.8, false);
    addRamp(42, -8, 18, 5.2, 6.5, false);
    addRamp(112, 72, 20, 5.4, 6.8, false);
    addRamp(22, 118, 18, 4.8, 6.2, false);

    // 🔥 GIANT FLAMING STUNT RING hovering above the Center Dirt Mound (x = 72, z = 0)!
    this.stuntRing = new THREE.Mesh(
      new THREE.TorusGeometry(9.5, 0.72, 12, 32),
      new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ef4444', emissiveIntensity: 2.2 })
    );
    this.stuntRing.position.set(72, 14.5, 0);
    this.group.add(this.stuntRing);

    // 🚗 TWO ROWS OF 5 CRUSHABLE JUNKER CARS FOR CYBER MONSTER TRUCK TO FLATTEN!
    const junkColors = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#a855f7'];
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.2, metalness: 0.7 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10);
    wheelGeo.rotateZ(Math.PI / 2);

    [
      { baseX: 72, baseZ: -44 },
      { baseX: 72, baseZ: 44 },
    ].forEach((row) => {
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({ color: junkColors[i % junkColors.length], roughness: 0.55 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 4.3), bodyMat);
        body.position.y = 0.62;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.58, 2.0), glassMat);
        cab.position.set(0, 1.22, -0.1);
        g.add(body, cab);
        [-0.95, 0.95].forEach((wx) => {
          [-1.3, 1.3].forEach((wz) => {
            const w = new THREE.Mesh(wheelGeo, wheelMat);
            w.position.set(wx, 0.38, wz);
            g.add(w);
          });
        });
        const px = row.baseX + (i - 2) * 3.6;
        const pz = row.baseZ;
        g.position.set(px, 0.22, pz);
        this.group.add(g);
        this.trafficCars.push({
          mesh: g,
          pos: g.position.clone(),
          radius: 2.0,
          knockVel: new THREE.Vector3(),
          knockSpin: 0,
          knockTimer: 0,
          crushed: false,
          dir: 1,
          speed: 0,
        });
      }
    });
  }

  _buildPortals() {
    const configs = [
      {
        x: -32,
        z: 145,
        rotY: 0,
        type: 'seoul',
        titleKr: '🌀 포털 → 🌉 서울 한강도로',
        subtitleEn: 'PORTAL TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 0,
        z: 148,
        rotY: 0,
        type: 'widehighway',
        titleKr: '🌀 포털 → 🌌 초광폭 무인 고속도로',
        subtitleEn: 'PORTAL TO ULTRA-WIDE EMPTY HIGHWAY',
        primaryColor: '#06b6d4',
        secondaryColor: '#facc15',
      },
      {
        x: 32,
        z: 145,
        rotY: 0,
        type: 'house',
        titleKr: '🌀 포털 → 🏠 우리 집 3층 저택',
        subtitleEn: 'PORTAL TO MY HOUSE',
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
      this.sunLight.position.set(playerPos.x + 120, 190, playerPos.z + 110);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }
    if (this.stuntRing) {
      this.stuntRing.rotation.y = elapsed * 0.65;
    }
    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0) {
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

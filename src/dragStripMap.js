import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const DRAG_HALF_WIDTH = 34; // MASSIVE 68m-WIDE 6-Lane Pro Oval Drag Track!
const OVAL_HALF_STRAIGHT = 310;    // 620m front drag straight + 620m back drag straight!
const OVAL_TURN_RADIUS = 195;      // Sweeping wide high-speed banked oval turns!

function createOvalAsphaltTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Deep realistic coarse blacktop racing asphalt!
  ctx.fillStyle = '#232830';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle darker rubber tire racing grooves across 6 wide lanes
  ctx.fillStyle = 'rgba(10, 12, 16, 0.35)';
  for (let lane = 0; lane < 6; lane++) {
    ctx.fillRect(28 + lane * 78, 0, 46, 512);
  }

  // Crisp coarse asphalt aggregate speckle
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 2, 2 + Math.random() * 2);
  }

  // Crisp outer solid white sidelines + dashed lane dividers + center yellow line!
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(10, 0, 8, 512);
  ctx.fillRect(494, 0, 8, 512);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.65)';
  for (let l = 1; l <= 5; l++) {
    if (l === 3) continue;
    const lx = Math.round((l / 6) * 512);
    for (let y = 18; y < 512; y += 64) {
      ctx.fillRect(lx - 2, y, 4, 34);
    }
  }
  ctx.fillStyle = '#facc15';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(253, y, 6, 38);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function createCheckeredTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const sq = 16;
  for (let y = 0; y < 64; y += sq) {
    for (let x = 0; x < 256; x += sq) {
      ctx.fillStyle = (x / sq + y / sq) % 2 === 0 ? '#ffffff' : '#0f172a';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  return new THREE.CanvasTexture(c);
}

function createBannerTex(title, sub, bg = '#0f172a', accent = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 1008, 176);
  ctx.fillStyle = accent;
  ctx.font = '900 66px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, 74);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 34px sans-serif';
  ctx.fillText(sub, 512, 142);
  return new THREE.CanvasTexture(c);
}

/**
 * 🏁 3D OVAL DRAG RACING CIRCUIT (타원형 드래그 레이싱 전용 서킷!)
 * - Seamless continuous high-speed OVAL circuit: two 560m drag straights linked by sweeping 155m-radius oval turns!
 * - Live animated 3D Christmas Tree Starting Lights, Checkered Start/Finish Gantry,
 *   Head-to-Head AI Rival Dragster lapping the oval, packed Grandstands & Floodlights!
 */
export class DragStripMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isEndlessHighway = false;
    this.isDragStrip = true;
    this.isOvalDrag = true;
    this.halfRoad = DRAG_HALF_WIDTH;
    this.sampleCount = 480;
    this.samples = [];
    this.totalLength = 2100;

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.exitZones = [];
    this.storeZones = [];
    this.storeCoins = [];

    // Live Oval Drag Race State!
    this.treeLights = { stage: null, amber1: null, amber2: null, amber3: null, green: null };
    this.raceState = 'countdown'; // 'countdown' | 'racing' | 'finished'
    this.countdownTimer = 0;
    this.raceElapsed = 0;
    this.lastLapTime = null;
    this.bestLapTime = null;
    this.lapsCompleted = 0;
    this._passedHalfway = false;
    this.rivalCar = null;
    this.rivals = [];
    this.rivalT = 0;
    this.rivalSpeed = 0;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._sampleOvalTrack();
    this._setupLightingAndSky();
    this._buildOvalTrackAndWalls();
    this._buildChristmasTreeAndGantries();
    this._buildGrandstandsAndFloodlights();
    this._buildRivalDragster();
    this._buildInfieldPortals();

    this.setTimeOfDay('sunset');
  }

  _sampleOvalTrack() {
    // True stadium oval perimeter parameterized cleanly with uniform arc length:
    // Segment 1 (Front Drag Straight): x = -R, z: -L -> +L (length = 2L)
    // Segment 2 (North Oval Turn): center (0, +L), angle PI -> 0 (length = PI * R)
    // Segment 3 (Back Drag Straight): x = +R, z: +L -> -L (length = 2L)
    // Segment 4 (South Oval Turn): center (0, -L), angle 0 -> -PI (length = PI * R)
    const L = OVAL_HALF_STRAIGHT;
    const R = OVAL_TURN_RADIUS;
    const straightLen = 2 * L;
    const turnLen = Math.PI * R;
    const perim = 2 * straightLen + 2 * turnLen;
    this.totalLength = perim;

    this.samples = [];
    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / this.sampleCount;
      // Start at mid-front straight (s = L) so start/finish line is right at (-R, 0) heading +Z!
      let s = (t * perim + L) % perim;
      let x = 0;
      let z = 0;
      let tx = 0;
      let tz = 1;
      let zoneName = '🏁 타원형 드래그 서킷 · 메인 직선 코스';
      let zoneSub = 'OVAL DRAG CIRCUIT • FULL-THROTTLE FRONT STRAIGHT';
      let routeNo = 'DRAG';

      if (s < straightLen) {
        x = -R;
        z = -L + s;
        tx = 0;
        tz = 1;
        zoneName = '🏁 타원형 드래그 서킷 · 메인 드래그 직선';
        zoneSub = 'FRONT DRAG STRAIGHT • LAUNCH & FULL NITRO!';
        routeNo = 'STR1';
      } else if (s < straightLen + turnLen) {
        const a = Math.PI - ((s - straightLen) / turnLen) * Math.PI;
        x = Math.cos(a) * R;
        z = L + Math.sin(a) * R;
        tx = Math.sin(a);
        tz = -Math.cos(a);
        zoneName = '🔄 타원형 드래그 서킷 · 북쪽 고속 코너';
        zoneSub = 'NORTH BANKED OVAL TURN • HIGH-SPEED DRIFT!';
        routeNo = 'TRN1';
      } else if (s < 2 * straightLen + turnLen) {
        const ds = s - (straightLen + turnLen);
        x = R;
        z = L - ds;
        tx = 0;
        tz = -1;
        zoneName = '⚡ 타원형 드래그 서킷 · 백스트레이트 직선';
        zoneSub = 'BACK DRAG STRAIGHT • TOP SPEED ZONE!';
        routeNo = 'STR2';
      } else {
        const a = -((s - (2 * straightLen + turnLen)) / turnLen) * Math.PI;
        x = Math.cos(a) * R;
        z = -L + Math.sin(a) * R;
        tx = Math.sin(a);
        tz = -Math.cos(a);
        zoneName = '🔄 타원형 드래그 서킷 · 남쪽 고속 코너';
        zoneSub = 'SOUTH BANKED OVAL TURN • SETUP FOR FINISH!';
        routeNo = 'TRN2';
      }

      const tangent = new THREE.Vector3(tx, 0, tz).normalize();
      const normal = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, normal).normalize();

      this.samples.push({
        t,
        pos: new THREE.Vector3(x, 0.22, z),
        tangent,
        right,
        normal,
        zoneName,
        zoneSub,
        routeNo,
      });
    }
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  resetRace() {
    this.raceState = 'countdown';
    this.countdownTimer = 0;
    this.raceElapsed = 0;
    this._passedHalfway = false;
    this.rivalT = 0;
    this.rivalSpeed = 0;
    this.rivals.forEach((rv, i) => {
      rv.t = (1 - 0.004 * Math.floor(i / 4)) % 1;
      rv.speed = 0;
      this._placeRivalObj(rv);
    });
  }

  getTerrainHeightAt() {
    return 0.22;
  }

  getClosestRoadSample(worldPos) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.sampleCount; i++) {
      const sp = this.samples[i].pos;
      const dx = worldPos.x - sp.x;
      const dz = worldPos.z - sp.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
    const s = this.samples[bestIdx];
    const rel = new THREE.Vector3(worldPos.x - s.pos.x, 0, worldPos.z - s.pos.z);
    const lateral = rel.dot(s.right);

    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 10.5) {
        activeExit = p;
        break;
      }
    }

    return {
      t: s.t,
      center: s.pos.clone(),
      tangent: s.tangent.clone(),
      right: s.right.clone(),
      height: 0.22,
      lateral,
      leftLimit: -(DRAG_HALF_WIDTH - 1.5),
      rightLimit: DRAG_HALF_WIDTH - 1.5,
      activeExit,
      zoneName: s.zoneName,
      zoneSub: s.zoneSub,
      routeNo: s.routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2600, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#1e1b4b') },
        midColor: { value: new THREE.Color('#c2410c') },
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
          vec3 col = h < 0.25
            ? mix(horizonColor, midColor, clamp(h / 0.25, 0.0, 1.0))
            : mix(midColor, topColor, clamp((h - 0.25) / 0.55, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fef3c7', '#1e293b', 1.05);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.45);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fde68a', 2.45);
    this.sunLight.position.set(180, 210, 220);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -220;
    this.sunLight.shadow.camera.right = 220;
    this.sunLight.shadow.camera.top = 220;
    this.sunLight.shadow.camera.bottom = -220;
    this.sunLight.shadow.far = 850;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#312e81');
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 1.25;
    } else if (mode === 'day') {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 2.65;
    } else {
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#c2410c');
      u.horizonColor.value.set('#fed7aa');
      this.sunLight.color.set('#fdba74');
      this.sunLight.intensity = 2.45;
    }
  }

  _buildOvalTrackAndWalls() {
    // Lush Stadium Infield & Surrounding Grounds
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 2200),
      new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.06;
    this.group.add(ground);

    // Continuous Closed Oval Asphalt Ribbon Mesh!
    const N = this.sampleCount;
    const hw = DRAG_HALF_WIDTH;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= N; i++) {
      const s = this.samples[i % N];
      const leftP = s.pos.clone().addScaledVector(s.right, -hw);
      const rightP = s.pos.clone().addScaledVector(s.right, hw);
      positions.push(leftP.x, 0.21, leftP.z, rightP.x, 0.21, rightP.z);
      const vCoord = (i / N) * 84;
      uvs.push(0, vCoord, 1, vCoord);
      if (i < N) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }
    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    roadGeo.computeVertexNormals();
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshStandardMaterial({ map: createOvalAsphaltTex(), roughness: 0.72, side: THREE.DoubleSide })
    );
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);

    // Continuous Inner & Outer Concrete Safety Walls + Red Racing Top Rail!
    const wallMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 });
    const railMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.3 });
    [-1, 1].forEach((side) => {
      const wPos = [];
      const wIdx = [];
      const rPos = [];
      const rIdx = [];
      const offset = side * (hw + 0.65);
      for (let i = 0; i <= N; i++) {
        const s = this.samples[i % N];
        const p = s.pos.clone().addScaledVector(s.right, offset);
        wPos.push(p.x, 0.1, p.z, p.x, 2.2, p.z);
        rPos.push(p.x, 2.2, p.z, p.x, 2.55, p.z);
        if (i < N) {
          const a = i * 2;
          if (side > 0) {
            wIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            rIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          } else {
            wIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
            rIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
          }
        }
      }
      const wg = new THREE.BufferGeometry();
      wg.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
      wg.setIndex(wIdx);
      wg.computeVertexNormals();
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rg.setIndex(rIdx);
      rg.computeVertexNormals();
      const wm = new THREE.Mesh(wg, wallMat);
      wm.material.side = THREE.DoubleSide;
      const rm = new THREE.Mesh(rg, railMat);
      rm.material.side = THREE.DoubleSide;
      this.group.add(wm, rm);
    });

    // Checkered Start / Finish Line at sample 0 (-OVAL_TURN_RADIUS, 0)!
    const startSample = this.samples[0];
    const chk = new THREE.Mesh(
      new THREE.PlaneGeometry(hw * 2 - 2, 4.8),
      new THREE.MeshBasicMaterial({ map: createCheckeredTex() })
    );
    chk.rotation.x = -Math.PI / 2;
    chk.position.set(startSample.pos.x, 0.24, startSample.pos.z);
    this.group.add(chk);
  }

  _buildChristmasTreeAndGantries() {
    const steelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.3 });
    const startX = -OVAL_TURN_RADIUS;

    // 🚦 3D NHRA Christmas Tree Starting Tower right beside the Start/Finish line!
    const treeGroup = new THREE.Group();
    treeGroup.position.set(startX, 0.22, 12);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 10), steelMat);
    pole.position.y = 3.1;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, 0.55), steelMat);
    housing.position.y = 3.8;
    treeGroup.add(pole, housing);

    const mkLamp = (y, col) => {
      const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.12 });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat);
      lamp.position.set(0, y, -0.32);
      treeGroup.add(lamp);
      return mat;
    };
    this.treeLights.stage = mkLamp(5.5, '#e0f2fe');
    this.treeLights.amber1 = mkLamp(4.65, '#facc15');
    this.treeLights.amber2 = mkLamp(3.85, '#facc15');
    this.treeLights.amber3 = mkLamp(3.05, '#facc15');
    this.treeLights.green = mkLamp(2.15, '#22c55e');
    this.group.add(treeGroup);

    // Overhead Start/Finish Gantry (Front Straight) & Speed-Trap Gantry (Back Straight)!
    const buildGantry = (x, z, rotY, title, sub, bg, accent) => {
      const gg = new THREE.Group();
      gg.position.set(x, 0.22, z);
      gg.rotation.y = rotY;
      [-DRAG_HALF_WIDTH - 1.2, DRAG_HALF_WIDTH + 1.2].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 13, 1.4), steelMat);
        leg.position.set(px, 6.5, 0);
        gg.add(leg);
      });
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(DRAG_HALF_WIDTH * 2 + 4, 4.2, 1.1),
        new THREE.MeshBasicMaterial({ map: createBannerTex(title, sub, bg, accent) })
      );
      board.position.set(0, 12.2, 0);
      gg.add(board);
      this.group.add(gg);
    };

    buildGantry(startX, 3, 0, '🏁 OVAL DRAG RACING CIRCUIT', 'START / FINISH • LAUNCH ON GREEN LIGHT!', '#0f172a', '#facc15');
    buildGantry(OVAL_TURN_RADIUS, 0, Math.PI, '⚡ BACK DRAG STRAIGHT · SPEED TRAP', 'TOP FUEL OVAL • FULL NITRO BOOST!', '#1e1b4b', '#38bdf8');
  }

  _buildGrandstandsAndFloodlights() {
    const concMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });
    const crowdCols = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#ec4899', '#a855f7', '#f97316'];
    const crowdMats = crowdCols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65, roughness: 0.35 });
    const floodBulbMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });

    // Massive Grandstands outside BOTH Front & Back Drag Straights!
    [-1, 1].forEach((side) => {
      const outerX = side * (OVAL_TURN_RADIUS + DRAG_HALF_WIDTH + 18);
      for (let z = -200; z <= 200; z += 130) {
        const stand = new THREE.Group();
        stand.position.set(outerX, 0.2, z);
        for (let tier = 0; tier < 5; tier++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 96), concMat);
          step.position.set(side * tier * 3.1, 0.7 + tier * 1.4, 0);
          stand.add(step);
          for (let k = -42; k <= 42; k += 8) {
            const fan = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 1.25, 3.8),
              crowdMats[Math.abs(tier * 7 + k) % crowdMats.length]
            );
            fan.position.set(side * (tier * 3.1 - 0.3), 1.9 + tier * 1.4, k);
            stand.add(fan);
          }
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(18, 0.8, 98), canopyMat);
        roof.position.set(side * 7.5, 11.2, 0);
        stand.add(roof);
        this.group.add(stand);

        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 28, 8), poleMat);
        tower.position.set(side * (OVAL_TURN_RADIUS + DRAG_HALF_WIDTH + 8), 14, z + 56);
        const lampHead = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 1.2), floodBulbMat);
        lampHead.position.set(side * (OVAL_TURN_RADIUS + DRAG_HALF_WIDTH + 6.5), 27.5, z + 56);
        lampHead.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        this.group.add(tower, lampHead);
      }
    });
  }

  _buildRivalDragster() {
    // 🏎️ 8 LIVE AI RIVAL DRAG RACER PLAYERS lined up across the 68m-wide Oval Drag Circuit!
    const rivalConfigs = [
      { body: '#facc15', stripe: '#dc2626', lane: 6.5, maxSpd: 158, accel: 52, startT: 0.0 },
      { body: '#22c55e', stripe: '#f8fafc', lane: 15.5, maxSpd: 146, accel: 48, startT: 0.0 },
      { body: '#38bdf8', stripe: '#facc15', lane: 24.0, maxSpd: 164, accel: 55, startT: 0.0 },
      { body: '#f97316', stripe: '#1e293b', lane: -15.5, maxSpd: 152, accel: 50, startT: 0.0 },
      { body: '#a855f7', stripe: '#f472b6', lane: -24.0, maxSpd: 142, accel: 46, startT: 0.996 },
      { body: '#ef4444', stripe: '#facc15', lane: 11.0, maxSpd: 168, accel: 56, startT: 0.996 },
      { body: '#14b8a6', stripe: '#ffffff', lane: -10.5, maxSpd: 150, accel: 49, startT: 0.996 },
      { body: '#f43f5e', stripe: '#38bdf8', lane: 20.0, maxSpd: 160, accel: 53, startT: 0.996 },
    ];
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.95, roughness: 0.12 });
    const wGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.72, 14);
    wGeo.rotateZ(Math.PI / 2);

    this.rivals = [];
    rivalConfigs.forEach((cfg) => {
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshPhysicalMaterial({ color: cfg.body, metalness: 0.65, roughness: 0.2, clearcoat: 1.0 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: cfg.stripe, roughness: 0.3 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.84, 6.5), bodyMat);
      body.position.y = 1.1;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 6.52), stripeMat);
      stripe.position.y = 1.54;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.0), glassMat);
      cab.position.set(0, 1.76, -1.1);
      const blower = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 1.65), chromeMat);
      blower.position.set(0, 1.9, 1.3);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 0.78), stripeMat);
      wing.position.set(0, 2.6, -2.95);
      g.add(body, stripe, cab, blower, wing);

      [
        [-1.42, 0.84, 2.25],
        [1.42, 0.84, 2.25],
        [-1.42, 0.84, -2.15],
        [1.42, 0.84, -2.15],
      ].forEach(([wx, wy, wz]) => {
        const w = new THREE.Mesh(wGeo, tireMat);
        w.position.set(wx, wy, wz);
        g.add(w);
      });

      this.group.add(g);
      const rv = {
        mesh: g,
        color: cfg.body,
        lane: cfg.lane,
        maxSpd: cfg.maxSpd,
        accel: cfg.accel,
        t: cfg.startT,
        speed: 0,
      };
      this._placeRivalObj(rv);
      this.rivals.push(rv);
    });
    this.rivalCar = this.rivals[0] ? this.rivals[0].mesh : null;
  }

  _placeRivalObj(rv) {
    if (!rv || !rv.mesh) return;
    const idx = Math.floor((((rv.t % 1) + 1) % 1) * this.sampleCount) % this.sampleCount;
    const s = this.samples[idx];
    const p = s.pos.clone().addScaledVector(s.right, rv.lane);
    rv.mesh.position.set(p.x, 0.22, p.z);
    rv.mesh.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
  }

  _buildInfieldPortals() {
    // Glowing Return Portals parked cleanly on the inner edge of the front straight!
    const configs = [
      {
        x: -OVAL_TURN_RADIUS + 13.5,
        z: -140,
        type: 'seoul',
        titleKr: '🌀 타원 드래그 → 🌉 서울 한강도로',
        subtitleEn: 'EXIT TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: -OVAL_TURN_RADIUS + 13.5,
        z: -105,
        type: 'racetrack',
        titleKr: '🌀 타원 드래그 → 🏁 텍사스 GP 서킷',
        subtitleEn: 'EXIT TO TEXAS GP CIRCUIT',
        primaryColor: '#ef4444',
        secondaryColor: '#facc15',
      },
      {
        x: -OVAL_TURN_RADIUS + 13.5,
        z: -70,
        type: 'widehighway',
        titleKr: '🌀 타원 드래그 → 🌌 초광폭 고속도로',
        subtitleEn: 'EXIT TO ULTRA-WIDE HIGHWAY',
        primaryColor: '#06b6d4',
        secondaryColor: '#facc15',
      },
    ];
    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 4.4,
      });
      portal.group.position.set(cfg.x, 0.25, cfg.z);
      portal.group.rotation.y = Math.PI / 2;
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

  update(dt, elapsed, playerPos, playerSpeedKmh = 0) {
    if (playerPos) {
      if (this.skyDome) this.skyDome.position.set(playerPos.x, 0, playerPos.z);
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x + 160, 200, playerPos.z + 140);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    const tl = this.treeLights;
    let raceEvent = null;
    const sample = playerPos ? this.getClosestRoadSample(playerPos) : null;

    if (this.raceState === 'countdown') {
      this.countdownTimer += dt;
      tl.stage.emissiveIntensity = 3.5;
      tl.amber1.emissiveIntensity = this.countdownTimer >= 0.7 ? 4.2 : 0.12;
      tl.amber2.emissiveIntensity = this.countdownTimer >= 1.4 ? 4.2 : 0.12;
      tl.amber3.emissiveIntensity = this.countdownTimer >= 2.1 ? 4.2 : 0.12;
      tl.green.emissiveIntensity = 0.12;

      if (this.countdownTimer >= 2.8 || (sample && sample.t > 0.02 && sample.t < 0.5)) {
        this.raceState = 'racing';
        this.raceElapsed = 0;
        tl.green.emissiveIntensity = 5.5;
        raceEvent = { type: 'go' };
      }
    } else if (this.raceState === 'racing') {
      this.raceElapsed += dt;
      tl.green.emissiveIntensity = 5.0;

      // All 8 AI Rival Drag Racer Players race together around the 68m-wide oval!
      for (const rv of this.rivals) {
        rv.speed = Math.min(rv.maxSpd, rv.speed + rv.accel * dt);
        rv.t = (rv.t + (rv.speed * dt) / this.totalLength) % 1;
        this._placeRivalObj(rv);
      }

      if (sample) {
        if (sample.t > 0.42 && sample.t < 0.65) {
          this._passedHalfway = true;
        }
        if (this._passedHalfway && sample.t < 0.08) {
          this._passedHalfway = false;
          this.lapsCompleted += 1;
          this.lastLapTime = this.raceElapsed;
          if (this.bestLapTime === null || this.lastLapTime < this.bestLapTime) {
            this.bestLapTime = this.lastLapTime;
          }
          this.raceElapsed = 0;
          raceEvent = {
            type: 'finish',
            won: true,
            time: this.lastLapTime,
            speedKmh: Math.round(playerSpeedKmh),
            lap: this.lapsCompleted,
          };
        }
      }
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
    return raceEvent;
  }

  getBannerText() {
    if (this.raceState === 'countdown') {
      const rem = Math.max(0, 2.8 - this.countdownTimer);
      return `🚦 OVAL DRAG COUNTDOWN: ${rem > 0.1 ? rem.toFixed(1) + 's — GET READY!' : 'GREEN GO!!'}`;
    }
    const bestStr = this.bestLapTime !== null ? ` · BEST ${this.bestLapTime.toFixed(2)}s` : '';
    return `🏁 OVAL DRAG CIRCUIT · LAP ${this.lapsCompleted + 1} · ET ${this.raceElapsed.toFixed(2)}s${bestStr} ([9] 낙하산 · [SPACE] 브레이크)`;
  }
}

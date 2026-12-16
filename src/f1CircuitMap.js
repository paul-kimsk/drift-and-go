import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const F1_HALF_WIDTH = 14.5; // 29m-wide FIA Grade-1 Formula 1 Grand Prix tarmac!

// Dedicated Formula 1 Grand Prix Circuit Layout:
// Starts at Pole Position on the Main Pit Straight (x=-60, z=180, heading +X)
// -> Turn 1-2 Sweeping Chicane -> High-Speed S-Curves -> Back DRS Straight -> Stadium Sweeper & Final Chicane -> Pit Entry!
const F1_GP_POINTS = [
  new THREE.Vector3(-60, 0.22, 180),
  new THREE.Vector3(60, 0.22, 180),
  new THREE.Vector3(175, 0.22, 180),
  new THREE.Vector3(265, 0.22, 174),
  // Turn 1-2 Fast Sweeping Chicane
  new THREE.Vector3(350, 0.22, 138),
  new THREE.Vector3(382, 0.22, 65),
  new THREE.Vector3(325, 0.22, 0),
  // High-Speed Flowing F1 S-Curves (Esses)
  new THREE.Vector3(368, 0.22, -78),
  new THREE.Vector3(292, 0.22, -148),
  new THREE.Vector3(334, 0.22, -236),
  // Grand Hairpin into Back DRS Straight
  new THREE.Vector3(230, 0.22, -280),
  new THREE.Vector3(75, 0.22, -278),
  new THREE.Vector3(-90, 0.22, -278),
  new THREE.Vector3(-245, 0.22, -274),
  // Fast Stadium Sweeper & Final Pit-Entry Chicane
  new THREE.Vector3(-355, 0.22, -220),
  new THREE.Vector3(-376, 0.22, -120),
  new THREE.Vector3(-296, 0.22, -52),
  new THREE.Vector3(-364, 0.22, 38),
  new THREE.Vector3(-344, 0.22, 132),
  new THREE.Vector3(-278, 0.22, 176),
  new THREE.Vector3(-180, 0.22, 180),
];

function createF1AsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // FIA Grade-1 dark high-grip Grand Prix tarmac
  ctx.fillStyle = '#1f232b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 26 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Rubberized dark F1 racing groove down the middle
  const groove = ctx.createLinearGradient(0, 0, 512, 0);
  groove.addColorStop(0.0, 'rgba(0,0,0,0)');
  groove.addColorStop(0.28, 'rgba(8,10,14,0.34)');
  groove.addColorStop(0.5, 'rgba(8,10,14,0.16)');
  groove.addColorStop(0.72, 'rgba(8,10,14,0.34)');
  groove.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = groove;
  ctx.fillRect(0, 0, 512, 512);

  // Iconic Red & White FIA Formula 1 Kerbs along both edges!
  const kerbW = 30;
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 === 0 ? '#ef4444' : '#f8fafc';
    ctx.fillRect(0, y, kerbW, 64);
    ctx.fillRect(512 - kerbW, y, kerbW, 64);
  }

  // Crisp Solid White FIA Track Limit Lines
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(kerbW + 3, 0, 9, 512);
  ctx.fillRect(512 - kerbW - 12, 0, 9, 512);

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
      ctx.fillStyle = (x / sq + y / sq) % 2 === 0 ? '#ffffff' : '#090d16';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  return new THREE.CanvasTexture(c);
}

function createF1BannerTex(title, sub, bg = '#0f172a', accent = '#ef4444') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1024, 16);
  ctx.fillRect(0, 176, 1024, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, 76);
  ctx.fillStyle = '#facc15';
  ctx.font = '800 32px sans-serif';
  ctx.fillText(sub, 512, 138);
  return new THREE.CanvasTexture(c);
}

function createPitSignTex(team, boxNum, color) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 118, 128);
  ctx.fillRect(0, 112, 512, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(boxNum, 59, 64);
  ctx.textAlign = 'left';
  ctx.font = 'italic 900 40px sans-serif';
  ctx.fillText(team, 138, 60);
  return new THREE.CanvasTexture(c);
}

function createDistanceBoardTex(meters) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 114);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 76px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${meters}`, 128, 66);
  return new THREE.CanvasTexture(c);
}

/**
 * 🏎️🏁 DEDICATED FORMULA 1 GRAND PRIX CIRCUIT & PIT LANE!
 * - Official 29m-wide FIA Grade-1 asphalt circuit with red/white kerbs, DRS zones & 20-slot Starting Grid
 * - Animated 5-Red-Light F1 Start Gantry ("LIGHTS OUT AND AWAY WE GO!")
 * - Dedicated Parallel F1 Pit Lane with Pit Entry/Exit, 6 F1 Team Garages, Tire Stacks & Animated Pit Crew
 * - Interactive 2-second F1 Pit Stop (Full Repair + Fresh Soft Slick Tires + 100% Nitro + 100% Fuel + +100 Coins)
 * - 10 Live Sleek AI Formula 1 Rival Race Cars racing full Grand Prix laps around the circuit!
 */
export class F1CircuitMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isEndlessHighway = false;
    this.isF1Circuit = true;
    this.halfRoad = F1_HALF_WIDTH;
    this.sampleCount = 640;
    this.samples = [];
    this.totalLength = 2400;

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.exitZones = [];
    this.storeZones = [];
    this.storeCoins = [];

    // Pit Lane Geometry Reference (parallel right side of Main Pit Straight z = +180)
    this.pitLaneZ = 207;
    this.pitEntryX = -175;
    this.pitExitX = 175;
    this.pitBoxes = [];
    this.pitCrewActors = [];
    this.pitPulseRing = null;
    this.pitStopActive = false;
    this.activePitBox = null;
    this.pitStopTimer = 0;
    this.pitStopCooldown = 0;
    this.lastPitStopTime = null;
    this._jumbotronTimer = 0;
    this.jumbotronCanvas = null;
    this.jumbotronCtx = null;
    this.jumbotronTex = null;

    // 5-Red-Light F1 Start Sequence & Lap Timer
    this.startLightMats = [];
    this.raceState = 'lights'; // 'lights' | 'racing'
    this.lightsTimer = 0;
    this.lapTimer = 0;
    this.lapsCompleted = 0;
    this.bestLapTime = null;
    this._passedHalfway = false;

    this.rivals = [];

    this._buildCurveSamples();
    this._setupLightingAndSky();
    this._buildGroundAndRunoff();
    this._buildCircuitRibbon();
    this._buildStartGridAndGantry();
    this._buildDedicatedPitLaneAndGarages();
    this._buildGrandstandsAndTowers();
    this._buildDistanceBoardsAndBarriers();
    this._buildRivalF1Grid();
    this._buildInfieldPortals();
  }

  _buildCurveSamples() {
    this.curve = new THREE.CatmullRomCurve3(F1_GP_POINTS, true, 'catmullrom', 0.45);
    this.totalLength = this.curve.getLength();
    this.samples = [];

    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / this.sampleCount;
      const pos = this.curve.getPointAt(t);
      pos.y = 0.22;
      const tangent = this.curve.getTangentAt(t);
      tangent.y = 0;
      tangent.normalize();
      const normal = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, normal).normalize();

      let zoneName = '🏎️ F1 그랑프리 · 메인 피트 스트레이트 (DRS 1)';
      let zoneSub = 'MAIN PIT STRAIGHT • PIT LANE ON RIGHT →';
      let routeNo = 'DRS1';
      if (t >= 0.14 && t < 0.27) {
        zoneName = '🏎️ F1 그랑프리 · 턴 1-2 고속 시케인';
        zoneSub = 'TURN 1-2 GRAND PRIX CHICANE';
        routeNo = 'T1-2';
      } else if (t >= 0.27 && t < 0.44) {
        zoneName = '🏎️ F1 그랑프리 · 고속 S자 에스 코너';
        zoneSub = 'HIGH-SPEED FORMULA 1 ESSES';
        routeNo = 'T3-6';
      } else if (t >= 0.44 && t < 0.68) {
        zoneName = '🏎️ F1 그랑프리 · 백 스트레이트 (DRS 2)';
        zoneSub = 'BACK DRS STRAIGHT • FULL THROTTLE!';
        routeNo = 'DRS2';
      } else if (t >= 0.68 && t < 0.88) {
        zoneName = '🏎️ F1 그랑프리 · 스타디움 고속 스위퍼';
        zoneSub = 'STADIUM SWEEPER & FINAL CHICANE';
        routeNo = 'STAD';
      }

      this.samples.push({ t, pos, tangent, right, normal, zoneName, zoneSub, routeNo });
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
    this.raceState = 'lights';
    this.lightsTimer = 0;
    this.lapTimer = 0;
    this._passedHalfway = false;
    this.pitStopActive = false;
    this.activePitBox = null;
    this.pitStopTimer = 0;
    this.pitStopCooldown = 0;
    this.rivals.forEach((rv, i) => {
      // Stagger 10 F1 rivals neatly on the starting grid behind and beside P1!
      rv.t = (1 - 0.005 * (Math.floor(i / 2) + 1) + 0.002 * (i % 2)) % 1;
      rv.speed = 0;
      this._placeRivalF1(rv);
    });
  }

  getTerrainHeightAt() {
    return 0.22;
  }

  isInWater() {
    return false;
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

    // Along the Main Pit Straight (x between -210 and +210, z > 130), open RIGHT boundary to include the entire F1 Pit Lane & Garages!
    const onPitStraight = worldPos.z > 135 && worldPos.x > -225 && worldPos.x < 225;
    const rightLimit = onPitStraight ? 40.5 : F1_HALF_WIDTH + 6.5;
    const leftLimit = -(F1_HALF_WIDTH + 6.5);

    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 10.5) {
        activeExit = p;
        break;
      }
    }

    const inPitLane = onPitStraight && worldPos.z > 194.5 && worldPos.z < 224 && Math.abs(worldPos.x) < 185;

    return {
      t: s.t,
      center: s.pos.clone(),
      tangent: s.tangent.clone(),
      right: s.right.clone(),
      height: 0.22,
      lateral,
      leftLimit,
      rightLimit,
      activeExit,
      zoneName: inPitLane ? '🔧 F1 피트레인 & 팀 개러지 (PIT LANE)' : s.zoneName,
      zoneSub: inPitLane ? 'PULL INTO GLOWING PIT BOX FOR 2.0s TIRE CHANGE & FULL REPAIR!' : s.zoneSub,
      routeNo: inPitLane ? 'PIT' : s.routeNo,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(2800, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0284c7') },
        midColor: { value: new THREE.Color('#38bdf8') },
        horizonColor: { value: new THREE.Color('#e0f2fe') },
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
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.24, max(h, 0.0)));
          col = mix(col, topColor, smoothstep(0.24, 0.72, max(h, 0.0)));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.skyMat = skyMat;
    this.scene.add(this.skyDome);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.4);
    this.sunLight.position.set(220, 260, 180);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const sc = this.sunLight.shadow.camera;
    sc.left = -160;
    sc.right = 160;
    sc.top = 160;
    sc.bottom = -160;
    sc.near = 10;
    sc.far = 700;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight('#e0f2fe', '#166534', 1.15);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#f1f5f9', 0.45);
    this.scene.add(this.ambientLight);
  }

  setTimeOfDay(mode) {
    if (!this.skyMat) return;
    if (mode === 'night') {
      this.skyMat.uniforms.topColor.value.set('#020617');
      this.skyMat.uniforms.midColor.value.set('#0f172a');
      this.skyMat.uniforms.horizonColor.value.set('#1e293b');
      this.sunLight.color.set('#cbd5e1');
      this.sunLight.intensity = 1.45;
      this.hemiLight.intensity = 0.75;
    } else if (mode === 'day') {
      this.skyMat.uniforms.topColor.value.set('#0284c7');
      this.skyMat.uniforms.midColor.value.set('#38bdf8');
      this.skyMat.uniforms.horizonColor.value.set('#e0f2fe');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 2.5;
      this.hemiLight.intensity = 1.25;
    } else {
      this.skyMat.uniforms.topColor.value.set('#1e1b4b');
      this.skyMat.uniforms.midColor.value.set('#c2410c');
      this.skyMat.uniforms.horizonColor.value.set('#fed7aa');
      this.sunLight.color.set('#fdba74');
      this.sunLight.intensity = 2.25;
      this.hemiLight.intensity = 1.05;
    }
  }

  _buildGroundAndRunoff() {
    // Lush emerald Grand Prix manicured grass infield & grounds
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(3400, 3400),
      new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Scenic distant grand hills around the circuit perimeter
    const hillMat = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.95 });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const dist = 760 + (i % 3) * 140;
      const hill = new THREE.Mesh(new THREE.ConeGeometry(160 + (i % 4) * 35, 70 + (i % 3) * 28, 7), hillMat);
      hill.position.set(Math.cos(a) * dist, 28, Math.sin(a) * dist);
      this.group.add(hill);
    }
  }

  _buildCircuitRibbon() {
    const N = this.sampleCount;
    const roadTex = createF1AsphaltTexture();

    // 1. Wide Red-and-Blue FIA Painted Asphalt Runoff Ribbon beneath the track
    const runoffVerts = [];
    const runoffUVs = [];
    const runoffIdx = [];
    const runoffHalf = F1_HALF_WIDTH + 7.5;
    for (let i = 0; i <= N; i++) {
      const s = this.samples[i % N];
      const leftP = s.pos.clone().addScaledVector(s.right, -runoffHalf);
      const rightP = s.pos.clone().addScaledVector(s.right, runoffHalf);
      runoffVerts.push(leftP.x, 0.08, leftP.z, rightP.x, 0.08, rightP.z);
      const v = (i / N) * 140;
      runoffUVs.push(0, v, 1, v);
      if (i < N) {
        const a = i * 2;
        runoffIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const runoffGeo = new THREE.BufferGeometry();
    runoffGeo.setAttribute('position', new THREE.Float32BufferAttribute(runoffVerts, 3));
    runoffGeo.setAttribute('uv', new THREE.Float32BufferAttribute(runoffUVs, 2));
    runoffGeo.setIndex(runoffIdx);
    runoffGeo.computeVertexNormals();
    const runoffMesh = new THREE.Mesh(
      runoffGeo,
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.92, side: THREE.DoubleSide })
    );
    runoffMesh.receiveShadow = true;
    this.group.add(runoffMesh);

    // 2. Main FIA Grade-1 Formula 1 Asphalt Circuit Surface
    const roadVerts = [];
    const roadUVs = [];
    const roadIdx = [];
    for (let i = 0; i <= N; i++) {
      const s = this.samples[i % N];
      const leftP = s.pos.clone().addScaledVector(s.right, -F1_HALF_WIDTH);
      const rightP = s.pos.clone().addScaledVector(s.right, F1_HALF_WIDTH);
      roadVerts.push(leftP.x, 0.22, leftP.z, rightP.x, 0.22, rightP.z);
      const v = (i / N) * 125;
      roadUVs.push(0, v, 1, v);
      if (i < N) {
        const a = i * 2;
        roadIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUVs, 2));
    roadGeo.setIndex(roadIdx);
    roadGeo.computeVertexNormals();
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.78, metalness: 0.06, side: THREE.DoubleSide })
    );
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);
  }

  _buildStartGridAndGantry() {
    // Checkered Start/Finish Line at x = 0, z = 180
    const finishLine = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, F1_HALF_WIDTH * 1.9),
      new THREE.MeshBasicMaterial({ map: createCheckeredTex(), side: THREE.DoubleSide })
    );
    finishLine.rotation.x = -Math.PI / 2;
    finishLine.position.set(0, 0.25, 180);
    this.group.add(finishLine);

    // 14 Painted White F1 Starting Grid Brackets behind Start/Finish (P1 at x = -60!)
    const whiteMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (let slot = 0; slot < 14; slot++) {
      const gx = -12 - slot * 11.5;
      const gz = 180 + (slot % 2 === 0 ? -4.2 : 4.2);
      const frontBar = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 3.6), whiteMat);
      frontBar.rotation.x = -Math.PI / 2;
      frontBar.position.set(gx + 2.8, 0.25, gz);
      this.group.add(frontBar);
      [-1.8, 1.8].forEach((dz) => {
        const sideBar = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.35), whiteMat);
        sideBar.rotation.x = -Math.PI / 2;
        sideBar.position.set(gx + 1.8, 0.25, gz + dz);
        this.group.add(sideBar);
      });
    }

    // Official Overhead F1 Start Gantry + 5 Glowing Red Starting Lights!
    const gantry = new THREE.Group();
    gantry.position.set(0, 0, 180);
    const steelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.3 });
    [-16.5, 16.5].forEach((dz) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 11.5, 1.5), steelMat);
      pillar.position.set(0, 5.75, dz);
      gantry.add(pillar);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.2, 35.5), steelMat);
    beam.position.set(0, 10.6, 0);
    gantry.add(beam);

    // F1 Grand Prix Overhead Banner facing approaching drivers (-X)
    const f1BannerTex = createF1BannerTex('FORMULA 1 GRAND PRIX', 'FIA WORLD CHAMPIONSHIP CIRCUIT • PIT LANE →', '#090d16', '#ef4444');
    const bannerFront = new THREE.Mesh(
      new THREE.PlaneGeometry(33, 3.2),
      new THREE.MeshBasicMaterial({ map: f1BannerTex, side: THREE.DoubleSide })
    );
    bannerFront.rotation.y = -Math.PI / 2;
    bannerFront.position.set(-1.05, 11.4, 0);
    gantry.add(bannerFront);

    // 5-Pod Official F1 Red Starting Lights hanging beneath the gantry!
    this.startLightMats = [];
    for (let i = 0; i < 5; i++) {
      const dz = -8.4 + i * 4.2;
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.0, 1.5), new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.4 }));
      pod.position.set(-1.1, 8.6, dz);
      gantry.add(pod);

      const lightMat = new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#ef4444',
        emissiveIntensity: 0.12,
        roughness: 0.2,
      });
      const bulbTop = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), lightMat);
      bulbTop.position.set(-1.6, 8.95, dz);
      const bulbBot = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), lightMat);
      bulbBot.position.set(-1.6, 8.2, dz);
      gantry.add(bulbTop, bulbBot);
      this.startLightMats.push(lightMat);
    }
    this.group.add(gantry);

    // Second Overhead DRS Arch on the Back Straight!
    const drsArch = new THREE.Group();
    drsArch.position.set(0, 0, -278);
    [-16.5, 16.5].forEach((dz) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, 10.5, 1.3), steelMat);
      p.position.set(0, 5.25, dz);
      drsArch.add(p);
    });
    const drsBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(33, 3.0),
      new THREE.MeshBasicMaterial({
        map: createF1BannerTex('DRS ZONE — FULL SPEED', 'APEX F1 GRAND PRIX CIRCUIT', '#0f172a', '#22c55e'),
        side: THREE.DoubleSide,
      })
    );
    drsBanner.rotation.y = Math.PI / 2;
    drsBanner.position.set(0, 10.0, 0);
    drsArch.add(drsBanner);
    this.group.add(drsArch);
  }

  _buildDedicatedPitLaneAndGarages() {
    // Dedicated Parallel F1 Pit Lane Pad on the RIGHT side of Main Straight (z = 194.5 to 225, x = -210 to +210)
    const pitAsphalt = new THREE.Mesh(
      new THREE.PlaneGeometry(410, 30),
      new THREE.MeshStandardMaterial({ color: '#272c36', roughness: 0.85 })
    );
    pitAsphalt.rotation.x = -Math.PI / 2;
    pitAsphalt.position.set(0, 0.21, 209);
    pitAsphalt.receiveShadow = true;
    this.group.add(pitAsphalt);

    // Smooth diagonal Pit Entry & Pit Exit Aprons connecting to Main Straight
    [-192, 192].forEach((px) => {
      const apron = new THREE.Mesh(
        new THREE.PlaneGeometry(58, 18),
        new THREE.MeshStandardMaterial({ color: '#272c36', roughness: 0.85 })
      );
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(px, 0.205, 194);
      this.group.add(apron);
    });

    // Bright Painted Pit Lane Fast-Lane Divider & Entry/Exit Arrows
    const yellowMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const pitDivider = new THREE.Mesh(new THREE.PlaneGeometry(330, 0.45), yellowMat);
    pitDivider.rotation.x = -Math.PI / 2;
    pitDivider.position.set(0, 0.23, 204.5);
    this.group.add(pitDivider);

    // Real Concrete F1 Pit Wall separating Main Track (z=180..194.5) from Pit Lane (z=197..224), leaving wide Pit Entry (-195..-145) & Pit Exit (+145..+195) openings!
    const pitWall = new THREE.Mesh(
      new THREE.BoxGeometry(275, 1.35, 1.1),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 })
    );
    pitWall.position.set(0, 0.88, 195.8);
    this.group.add(pitWall);

    // Red/White top strip on Pit Wall + Team Strategy Pit Wall Booths
    const pitWallTop = new THREE.Mesh(
      new THREE.BoxGeometry(275, 0.22, 1.16),
      new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.45 })
    );
    pitWallTop.position.set(0, 1.62, 195.8);
    this.group.add(pitWallTop);

    for (let bx = -110; bx <= 110; bx += 55) {
      const booth = new THREE.Mesh(
        new THREE.BoxGeometry(10, 2.8, 2.2),
        new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.35 })
      );
      booth.position.set(bx, 1.6, 197.4);
      this.group.add(booth);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(8.5, 1.1),
        new THREE.MeshBasicMaterial({ color: '#38bdf8' })
      );
      screen.position.set(bx, 2.2, 198.55);
      this.group.add(screen);
    }

    // Overhead "PIT ENTRY" and "PIT EXIT" Arches!
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.35 });
    [
      { x: -162, title: '↘ PIT LANE ENTRY', sub: '2.0s TIRE CHANGE & FULL REPAIR', color: '#22c55e' },
      { x: 162, title: 'PIT EXIT → TRACK', sub: 'MERGE CLEAR FOR TURN 1', color: '#f59e0b' },
    ].forEach((cfg) => {
      const arch = new THREE.Group();
      arch.position.set(cfg.x, 0, 206);
      [-10.5, 10.5].forEach((dz) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 0.8), steelMat);
        p.position.set(0, 3.75, dz);
        arch.add(p);
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(22, 2.6),
        new THREE.MeshBasicMaterial({ map: createF1BannerTex(cfg.title, cfg.sub, '#090d16', cfg.color), side: THREE.DoubleSide })
      );
      sign.rotation.y = -Math.PI / 2;
      sign.position.set(0, 7.2, 0);
      arch.add(sign);
      this.group.add(arch);
    });

    // Main Multi-Story F1 Pit Complex Building & Paddock Club behind the Pit Garages (z = 228)
    const pitBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(275, 14, 18),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.3 })
    );
    pitBuilding.position.set(0, 7.2, 232);
    this.group.add(pitBuilding);

    // Glass Paddock Club upper floor + sleek cantilevered Pit Roof canopy over the Pit Boxes!
    const paddockGlass = new THREE.Mesh(
      new THREE.BoxGeometry(265, 4.4, 0.5),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.8 })
    );
    paddockGlass.position.set(0, 10.4, 222.9);
    this.group.add(paddockGlass);

    const pitCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(275, 0.7, 13),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
    );
    pitCanopy.position.set(0, 6.2, 217.5);
    this.group.add(pitCanopy);

    // 6 Iconic F1 Team Pit Garages + Pit Boxes + Tire Racks + Animated Pit Crew!
    const teams = [
      { name: 'SCUDERIA RED', num: 'P1', color: '#dc2626', x: -105 },
      { name: 'APEX BULL GP', num: 'P2', color: '#1d4ed8', x: -63 },
      { name: 'SILVER ARROWS', num: 'P3', color: '#14b8a6', x: -21 },
      { name: 'YOUR PIT BOX ★', num: 'YOU', color: '#22c55e', x: 21, isPlayerBox: true },
      { name: 'PAPAYA RACING', num: 'P5', color: '#f97316', x: 63 },
      { name: 'EMERALD GP', num: 'P6', color: '#10b981', x: 105 },
    ];

    const tireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
    const softRingMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const medRingMat = new THREE.MeshBasicMaterial({ color: '#facc15' });

    teams.forEach((tm) => {
      // Garage bay glowing team sign above the pit box
      const baySign = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 3.6),
        new THREE.MeshBasicMaterial({ map: createPitSignTex(tm.name, tm.num, tm.color) })
      );
      baySign.rotation.y = Math.PI;
      baySign.position.set(tm.x, 5.2, 222.85);
      this.group.add(baySign);

      // Painted Pit Box Stop Rectangle on the Pit Lane tarmac (z = 211.5)
      const boxFrame = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 6.6),
        new THREE.MeshBasicMaterial({
          color: tm.isPlayerBox ? '#22c55e' : tm.color,
          transparent: true,
          opacity: tm.isPlayerBox ? 0.38 : 0.22,
        })
      );
      boxFrame.rotation.x = -Math.PI / 2;
      boxFrame.position.set(tm.x, 0.24, 211.5);
      this.group.add(boxFrame);

      // Overhead Wheel-Gun Gantry Boom above each Pit Box
      const boom = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.32, 0.32),
        new THREE.MeshStandardMaterial({ color: tm.color, metalness: 0.6, roughness: 0.3 })
      );
      boom.position.set(tm.x, 4.9, 211.5);
      this.group.add(boom);

      // Spare F1 Slick Tire Stacks beside each garage
      [-10.5, 10.5].forEach((dx, idx) => {
        for (let st = 0; st < 3; st++) {
          const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.38, 12), tireMat);
          tire.position.set(tm.x + dx, 0.42 + st * 0.4, 219.5);
          this.group.add(tire);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 6, 12), idx === 0 ? softRingMat : medRingMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(tm.x + dx, 0.62 + st * 0.4, 219.5);
          this.group.add(ring);
        }
      });

      const boxObj = { x: tm.x, z: 211.5, team: tm.name, isPlayerBox: !!tm.isPlayerBox };
      // 4 Animated 3D F1 Pit Crew Mechanics per Pit Box (wearing team suits & racing helmets!)
      const suitMat = new THREE.MeshStandardMaterial({ color: tm.color, roughness: 0.6 });
      const helmMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.4, roughness: 0.2 });
      [
        { dx: -4.2, dz: 215.2 },
        { dx: -1.4, dz: 215.2 },
        { dx: 1.4, dz: 215.2 },
        { dx: 4.2, dz: 215.2 },
      ].forEach((posCfg, idx) => {
        const crew = new THREE.Group();
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.15, 8), suitMat);
        torso.position.y = 1.05;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), helmMat);
        head.position.y = 1.85;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.18), new THREE.MeshBasicMaterial({ color: '#0f172a' }));
        visor.position.set(0, 1.86, -0.18);
        crew.add(torso, head, visor);
        crew.position.set(tm.x + posCfg.dx, 0.22, posCfg.dz);
        this.group.add(crew);
        this.pitCrewActors.push({ mesh: crew, baseZ: posCfg.dz, phase: idx * 1.1 + tm.x * 0.05, box: boxObj });
      });

      if (tm.isPlayerBox) {
        // Bright pulsing green beacon ring so the player spots YOUR PIT BOX immediately!
        const pulseRing = new THREE.Mesh(
          new THREE.RingGeometry(4.2, 5.2, 28),
          new THREE.MeshBasicMaterial({ color: '#4ade80', transparent: true, opacity: 0.85, side: THREE.DoubleSide })
        );
        pulseRing.rotation.x = -Math.PI / 2;
        pulseRing.position.set(tm.x, 0.26, 211.5);
        this.group.add(pulseRing);
        this.pitPulseRing = pulseRing;
      }

      this.pitBoxes.push(boxObj);
    });
  }

  _buildGrandstandsAndTowers() {
    const concMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
    const redAccent = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });
    const crowdColors = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f97316', '#ffffff', '#ec4899'];

    const addGrandstand = (x, z, rotY, len = 110) => {
      const gs = new THREE.Group();
      gs.position.set(x, 0, z);
      gs.rotation.y = rotY;
      for (let tier = 0; tier < 5; tier++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(len, 1.8, 3.6), concMat);
        step.position.set(0, 1.0 + tier * 1.8, tier * 3.1);
        gs.add(step);

        // Colorful packed Grand Prix crowd rows
        const crowdRow = new THREE.Mesh(
          new THREE.BoxGeometry(len - 4, 0.9, 1.6),
          new THREE.MeshStandardMaterial({ color: crowdColors[tier % crowdColors.length], roughness: 0.85 })
        );
        crowdRow.position.set(0, 2.3 + tier * 1.8, tier * 3.1);
        gs.add(crowdRow);
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(len + 6, 0.7, 19), roofMat);
      roof.position.set(0, 13.5, 7.5);
      roof.rotation.x = 0.1;
      gs.add(roof);
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(len + 6, 1.1, 0.6), redAccent);
      fascia.position.set(0, 14.3, -1.8);
      gs.add(fascia);
      this.group.add(gs);
    };

    // Main Straight Opposite Grandstand (facing the Pit Lane!)
    addGrandstand(-45, 140, Math.PI, 165);
    addGrandstand(120, 140, Math.PI, 115);
    // Turn 1-2 & Stadium Sweeper Grandstands
    addGrandstand(415, 95, -Math.PI / 2, 110);
    addGrandstand(-415, -135, Math.PI / 2, 120);
    addGrandstand(0, -322, 0, 145);

    // 📺 GIANT LIVE F1 JUMBOTRON BIG SCREENS RIGHT IN FRONT OF EVERY GRANDSTAND CROWD!!
    this.jumbotronCanvas = document.createElement('canvas');
    this.jumbotronCanvas.width = 1024;
    this.jumbotronCanvas.height = 512;
    this.jumbotronCtx = this.jumbotronCanvas.getContext('2d');
    this.jumbotronTex = new THREE.CanvasTexture(this.jumbotronCanvas);
    this._drawJumbotronScreen(0, 0);

    const screenFrameMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.35 });
    const screenMat = new THREE.MeshBasicMaterial({ map: this.jumbotronTex, side: THREE.DoubleSide });
    const screenRimMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });

    const addCrowdBigScreen = (x, y, z, rotY, w = 44, h = 22) => {
      const sg = new THREE.Group();
      sg.position.set(x, 0, z);
      sg.rotation.y = rotY;
      [-w * 0.34, w * 0.34].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.8, y, 1.8), screenFrameMat);
        leg.position.set(px, y * 0.5, 0);
        sg.add(leg);
      });
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(w + 2.2, h + 2.2, 1.6), screenFrameMat);
      cabinet.position.set(0, y, 0);
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 2.4, 0.85, 1.9), screenRimMat);
      topTrim.position.set(0, y + h * 0.5 + 1.15, 0);
      const frontDisp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
      frontDisp.position.set(0, y, 0.88);
      const backDisp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
      backDisp.rotation.y = Math.PI;
      backDisp.position.set(0, y, -0.88);
      sg.add(cabinet, topTrim, frontDisp, backDisp);
      this.group.add(sg);
    };

    // 1. Massive Main Crowd Big Screen directly across the track in front of the Main Grandstands (above Pit Complex!)
    addCrowdBigScreen(0, 26, 232, Math.PI, 58, 26);
    // 2. Front-Row Main Crowd Big Screen right in front of the Main Grandstand crowd!
    addCrowdBigScreen(38, 14, 155, Math.PI, 36, 17);
    // 3. Turn 1-2 Crowd Big Screen right in front of the Turn 1-2 Grandstand crowd!
    addCrowdBigScreen(344, 15, 95, Math.PI / 2, 38, 18);
    // 4. Stadium Sweeper Crowd Big Screen right in front of the West Grandstand crowd!
    addCrowdBigScreen(-332, 15, -135, -Math.PI / 2, 38, 18);
    // 5. Back Straight Crowd Big Screen right in front of the North Grandstand crowd!
    addCrowdBigScreen(0, 15, -242, Math.PI, 44, 20);

    // Tall Iconic FIA Formula 1 Timing & Leaderboard Tower beside Turn 1!
    const tower = new THREE.Group();
    tower.position.set(225, 0, 132);
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 42, 6.5),
      new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.3 })
    );
    shaft.position.y = 21;
    tower.add(shaft);

    const towerColors = ['#dc2626', '#2563eb', '#14b8a6', '#f97316', '#22c55e', '#facc15'];
    for (let i = 0; i < 6; i++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 2.2, 7.2),
        new THREE.MeshBasicMaterial({ color: towerColors[i] })
      );
      strip.position.y = 12 + i * 4.5;
      tower.add(strip);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 14, 10), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
    beacon.position.y = 43.5;
    tower.add(beacon);
    this.group.add(tower);

    // Tall Circuit Floodlight Towers around the Grand Prix track
    const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.3 });
    const lampMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    [
      [-160, 148],
      [0, 148],
      [160, 148],
      [398, 45],
      [370, -180],
      [120, -315],
      [-140, -315],
      [-405, -80],
      [-370, 115],
    ].forEach(([fx, fz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 28, 8), poleMat);
      pole.position.set(fx, 14, fz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.4, 1.4), lampMat);
      head.position.set(fx, 28.2, fz);
      this.group.add(pole, head);
    });
  }

  _buildDistanceBoardsAndBarriers() {
    // Authentic FIA 150m / 100m / 50m Braking Marker Boards into Turn 1 and Back Straight Hairpin!
    [
      { x: 160, z: 162, m: 150, rotY: -Math.PI / 2 },
      { x: 195, z: 162, m: 100, rotY: -Math.PI / 2 },
      { x: 230, z: 162, m: 50, rotY: -Math.PI / 2 },
      { x: -165, z: -260, m: 150, rotY: Math.PI / 2 },
      { x: -200, z: -260, m: 100, rotY: Math.PI / 2 },
      { x: -235, z: -260, m: 50, rotY: Math.PI / 2 },
    ].forEach((b) => {
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 2.0),
        new THREE.MeshBasicMaterial({ map: createDistanceBoardTex(b.m), side: THREE.DoubleSide })
      );
      board.position.set(b.x, 1.5, b.z);
      board.rotation.y = b.rotY;
      this.group.add(board);
    });

    // Wide-spaced Red & White FIA Corner Markers (leaving the track edges completely open so your F1 car can drive freely OFF-TRACK anywhere!)
    const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 });
    for (let i = 0; i < this.sampleCount; i += 28) {
      const s = this.samples[i];
      const isPitZone = s.pos.z > 130 && s.pos.x > -235 && s.pos.x < 235;
      if (isPitZone) continue;
      const p = s.pos.clone().addScaledVector(s.right, F1_HALF_WIDTH + 14.0);
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 6.5), (i / 28) % 2 === 0 ? redMat : whiteMat);
      barrier.position.set(p.x, 0.75, p.z);
      barrier.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
      this.group.add(barrier);
    }
  }

  _buildRivalF1CarMesh(primaryHex, accentHex) {
    const car = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: primaryHex, metalness: 0.45, roughness: 0.25 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.35, roughness: 0.3 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.3, roughness: 0.65 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0b0f19', roughness: 0.9 });

    // Low F1 carbon floor + sleek sculpted nose & monocoque
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 4.9), carbonMat);
    floor.position.set(0, 0.28, -0.1);
    const monocoque = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.56, 3.6), bodyMat);
    monocoque.position.set(0, 0.62, -0.2);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 2.0), bodyMat);
    nose.position.set(0, 0.46, 2.25);
    const sidepods = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.46, 2.1), bodyMat);
    sidepods.position.set(0, 0.56, -0.45);
    const engineCover = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 1.85), accentMat);
    engineCover.position.set(0, 1.0, -0.85);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 6, 12, Math.PI), carbonMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 1.05, 0.35);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), accentMat);
    helmet.position.set(0, 1.02, 0.15);

    // Wide Front & Rear DRS Wings
    const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.55), accentMat);
    frontWing.position.set(0, 0.28, 3.0);
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.48), accentMat);
    rearWing.position.set(0, 1.24, -2.45);
    [-0.86, 0.86].forEach((sx) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.65), bodyMat);
      endplate.position.set(sx, 1.05, -2.45);
      car.add(endplate);
    });

    // 4 Wide Open-Wheel F1 Slick Tires
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.44, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    [
      [-1.08, 0.42, 1.85],
      [1.08, 0.42, 1.85],
      [-1.12, 0.44, -1.65],
      [1.12, 0.44, -1.65],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, wy, wz);
      car.add(w);
    });

    car.add(floor, monocoque, nose, sidepods, engineCover, halo, helmet, frontWing, rearWing);
    return car;
  }

  _buildRivalF1Grid() {
    const f1Roster = [
      { lane: 4.2, color: '#dc2626', accent: '#facc15', maxSpd: 54, accel: 19 },  // Scuderia Red
      { lane: -4.2, color: '#1e3a8a', accent: '#ef4444', maxSpd: 56, accel: 20 }, // Apex Bull Navy
      { lane: 4.2, color: '#94a3b8', accent: '#14b8a6', maxSpd: 52, accel: 18 },  // Silver Arrows
      { lane: -4.2, color: '#f97316', accent: '#0f172a', maxSpd: 55, accel: 19.5 },// Papaya McLaren
      { lane: 4.2, color: '#059669', accent: '#a3e635', maxSpd: 50, accel: 17.5 },// Emerald Aston
      { lane: -4.2, color: '#2563eb', accent: '#ec4899', maxSpd: 49, accel: 17 }, // Alpine Blue/Pink
      { lane: 4.2, color: '#f8fafc', accent: '#dc2626', maxSpd: 47, accel: 16.5 },// White/Red GP
      { lane: -4.2, color: '#1d4ed8', accent: '#38bdf8', maxSpd: 48, accel: 16.8 },// Royal Blue GP
      { lane: 4.2, color: '#111827', accent: '#4ade80', maxSpd: 46, accel: 16 },  // Neon Green GP
      { lane: -4.2, color: '#7c3aed', accent: '#facc15', maxSpd: 51, accel: 18 },  // Purple GP
    ];

    this.rivals = f1Roster.map((cfg, i) => {
      const mesh = this._buildRivalF1CarMesh(cfg.color, cfg.accent);
      this.group.add(mesh);
      return {
        mesh,
        lane: cfg.lane,
        baseLane: cfg.lane,
        color: cfg.color,
        t: (1 - 0.005 * (Math.floor(i / 2) + 1) + 0.002 * (i % 2)) % 1,
        speed: 0,
        maxSpd: cfg.maxSpd,
        accel: cfg.accel,
        weavePhase: i * 0.9,
      };
    });
    this.resetRace();
  }

  _placeRivalF1(rv) {
    const idx = Math.floor((((rv.t % 1) + 1) % 1) * this.sampleCount) % this.sampleCount;
    const s = this.samples[idx];
    const p = s.pos.clone().addScaledVector(s.right, rv.lane);
    rv.mesh.position.set(p.x, 0.22, p.z);
    rv.mesh.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
  }

  _buildInfieldPortals() {
    const configs = [
      {
        x: -155,
        z: 158,
        type: 'racetrack',
        titleKr: '🌀 F1 서킷 → 🏁 텍사스 GP 서킷',
        subtitleEn: 'EXIT TO TEXAS GP CIRCUIT',
        primaryColor: '#ef4444',
        secondaryColor: '#facc15',
      },
      {
        x: -120,
        z: 158,
        type: 'dragstrip',
        titleKr: '🌀 F1 서킷 → 🔥 드래그 서킷',
        subtitleEn: 'EXIT TO OVAL DRAG CIRCUIT',
        primaryColor: '#ec4899',
        secondaryColor: '#38bdf8',
      },
      {
        x: -85,
        z: 158,
        type: 'seoul',
        titleKr: '🌀 F1 서킷 → 🌉 서울 한강도로',
        subtitleEn: 'EXIT TO SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
    ];
    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 4.3,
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

  update(dt, elapsed, playerPos, playerSpeedKmh = 0) {
    if (playerPos) {
      if (this.skyDome) this.skyDome.position.set(playerPos.x, 0, playerPos.z);
      if (this.sunLight) {
        this.sunLight.position.set(playerPos.x + 180, 240, playerPos.z + 150);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    // Pulse YOUR PIT BOX beacon ring & animate Pit Crew readiness
    if (this.pitPulseRing) {
      const pulse = 1 + Math.sin(elapsed * 5.2) * 0.14;
      this.pitPulseRing.scale.set(pulse, pulse, 1);
    }
    for (const actor of this.pitCrewActors) {
      const isActiveTeam = this.pitStopActive && this.activePitBox && actor.box === this.activePitBox;
      if (isActiveTeam) {
        // Pit Crew rushes right up to all 4 tires of the car and works rapidly!
        actor.mesh.position.z = THREE.MathUtils.lerp(actor.mesh.position.z, 212.85, Math.min(1, dt * 11));
        actor.mesh.position.y = 0.22 + Math.abs(Math.sin(elapsed * 18 + actor.phase)) * 0.22;
      } else {
        actor.mesh.position.z = THREE.MathUtils.lerp(actor.mesh.position.z, actor.baseZ + Math.sin(elapsed * 2.8 + actor.phase) * 0.16, Math.min(1, dt * 6));
        actor.mesh.position.y = 0.22;
      }
    }

    // Update Giant Live Crowd Jumbotron Screens at ~6 Hz!
    this._jumbotronTimer += dt;
    if (this._jumbotronTimer >= 0.16) {
      this._jumbotronTimer = 0;
      this._drawJumbotronScreen(playerSpeedKmh, elapsed);
    }

    let event = null;
    const sample = playerPos ? this.getClosestRoadSample(playerPos) : null;

    // 1. Official 5-Red-Light F1 Start Sequence!
    if (this.raceState === 'lights') {
      this.lightsTimer += dt;
      for (let i = 0; i < this.startLightMats.length; i++) {
        this.startLightMats[i].emissiveIntensity = this.lightsTimer >= (i + 1) * 0.55 ? 5.2 : 0.12;
      }
      if (this.lightsTimer >= 3.35 || (sample && sample.t > 0.03 && sample.t < 0.45)) {
        this.raceState = 'racing';
        this.lapTimer = 0;
        for (const m of this.startLightMats) m.emissiveIntensity = 0.08; // LIGHTS OUT AND AWAY WE GO!
        event = { type: 'lights_out' };
      }
    } else {
      this.lapTimer += dt;
      // 10 AI F1 Rival Race Cars race cleanly around the circuit
      for (const rv of this.rivals) {
        rv.speed = Math.min(rv.maxSpd, rv.speed + rv.accel * dt);
        rv.t = (rv.t + (rv.speed * dt) / this.totalLength) % 1;
        rv.lane = rv.baseLane + Math.sin(elapsed * 0.65 + rv.weavePhase) * 2.2;
        this._placeRivalF1(rv);
      }

      if (sample) {
        if (sample.t > 0.45 && sample.t < 0.65) this._passedHalfway = true;
        if (this._passedHalfway && sample.t < 0.06) {
          this._passedHalfway = false;
          this.lapsCompleted += 1;
          const lapTime = this.lapTimer;
          if (this.bestLapTime === null || lapTime < this.bestLapTime) this.bestLapTime = lapTime;
          this.lapTimer = 0;
          event = { type: 'lap', lap: this.lapsCompleted, time: lapTime, speedKmh: Math.round(playerSpeedKmh) };
        }
      }
    }

    // 2. Foolproof Auto-Catching 2.0-Second F1 Pit Stop Detection in ANY Pit Box!
    if (this.pitStopCooldown > 0) this.pitStopCooldown -= dt;
    if (playerPos) {
      if (this.pitStopActive && this.activePitBox) {
        this.pitStopTimer += dt;
        if (this.pitStopTimer >= 1.95) {
          this.lastPitStopTime = 1.92 + Math.random() * 0.24;
          const teamName = this.activePitBox.team;
          this.pitStopActive = false;
          this.activePitBox = null;
          this.pitStopTimer = 0;
          this.pitStopCooldown = 7.0;
          event = { type: 'pitstop', team: teamName, duration: this.lastPitStopTime };
        }
      } else if (this.pitStopCooldown <= 0 && playerPos.z > 198 && playerPos.z < 223) {
        let insideBox = null;
        for (const box of this.pitBoxes) {
          if (Math.abs(playerPos.x - box.x) < 12.5) {
            insideBox = box;
            break;
          }
        }
        if (insideBox) {
          this.pitStopActive = true;
          this.activePitBox = insideBox;
          this.pitStopTimer = 0;
          event = { type: 'pitstop_start', team: insideBox.team };
        }
      }
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
    return event;
  }

  _drawJumbotronScreen(speedKmh = 0, elapsed = 0) {
    if (!this.jumbotronCtx || !this.jumbotronTex) return;
    const ctx = this.jumbotronCtx;
    const W = 1024;
    const H = 512;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#020617');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, W, 86);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 54px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('F1 GRAND PRIX LIVE', 34, 44);

    const blink = Math.floor(elapsed * 3) % 2 === 0;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(W - 220, 18, 186, 50);
    ctx.fillStyle = blink ? '#ef4444' : '#991b1b';
    ctx.beginPath();
    ctx.arc(W - 188, 43, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px sans-serif';
    ctx.fillText('LIVE', W - 160, 44);

    const rows = [
      { p: '1', name: 'YOU ★', col: '#22c55e', gap: 'LEADER' },
      { p: '2', name: 'VER', col: '#1d4ed8', gap: '+1.24s' },
      { p: '3', name: 'LEC', col: '#dc2626', gap: '+2.81s' },
      { p: '4', name: 'NOR', col: '#f97316', gap: '+4.05s' },
      { p: '5', name: 'HAM', col: '#14b8a6', gap: '+5.42s' },
    ];
    rows.forEach((r, idx) => {
      const ry = 114 + idx * 66;
      ctx.fillStyle = idx === 0 ? 'rgba(34, 197, 94, 0.24)' : 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(28, ry, 340, 54);
      ctx.fillStyle = r.col;
      ctx.fillRect(28, ry, 14, 54);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '900 32px sans-serif';
      ctx.fillText(`${r.p}  ${r.name}`, 56, ry + 28);
      ctx.fillStyle = '#facc15';
      ctx.font = '700 24px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(r.gap, 354, ry + 28);
      ctx.textAlign = 'left';
    });

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = this.pitStopActive ? '#4ade80' : '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(398, 114, 596, 362);

    if (this.pitStopActive) {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(404, 120, 584, 350);
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ F1 PIT STOP ⚡', 696, 225);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 84px monospace';
      ctx.fillText(`${this.pitStopTimer.toFixed(2)}s`, 696, 330);
      ctx.fillStyle = '#facc15';
      ctx.font = '800 30px sans-serif';
      ctx.fillText('CHANGING SOFT SLICK TIRES!', 696, 415);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.font = '800 32px sans-serif';
      ctx.fillText(`LAP ${this.lapsCompleted + 1}   •   TIME ${this.lapTimer.toFixed(2)}s`, 696, 174);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 900 138px monospace';
      ctx.fillText(`${Math.round(speedKmh)}`, 696, 305);

      ctx.fillStyle = '#facc15';
      ctx.font = '900 38px sans-serif';
      ctx.fillText('KM / H   •   DRS READY', 696, 405);
    }
    ctx.textAlign = 'left';
    this.jumbotronTex.needsUpdate = true;
  }

  getBannerText() {
    if (this.pitStopActive) {
      const pct = Math.min(100, Math.round((this.pitStopTimer / 1.95) * 100));
      return `🔧⚡ F1 PIT STOP IN PROGRESS... ${pct}% — CHANGING SOFT SLICK TIRES & REFUELING!`;
    }
    if (this.raceState === 'lights') {
      const lit = Math.min(5, Math.floor(this.lightsTimer / 0.55));
      return `🔴 F1 START LIGHTS [${'●'.repeat(lit)}${'○'.repeat(5 - lit)}] — WAIT FOR LIGHTS OUT!!`;
    }
    const bestStr = this.bestLapTime !== null ? ` · BEST ${this.bestLapTime.toFixed(2)}s` : '';
    return `🏎️🏁 F1 GRAND PRIX · LAP ${this.lapsCompleted + 1} · ${this.lapTimer.toFixed(2)}s${bestStr} · PIT LANE ON RIGHT →`;
  }
}

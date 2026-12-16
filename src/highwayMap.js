import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const HIGHWAY_WIDTH = 28;
export const HALF_HIGHWAY = HIGHWAY_WIDTH / 2;

const CHUNK_LEN = 160;
const NUM_CHUNKS = 10; // 1,600m seamless infinite looping corridor!

// 6 lanes across 28m width:
// Left 2 lanes (-11.0, -6.5): Oncoming traffic (-Z)
// Center-right 4 lanes (-2.0, +2.5, +7.0, +11.2): Same-direction highway traffic (+Z)
const LANES = [
  { x: -11.0, dir: -1, minSpd: 26, maxSpd: 38 },
  { x: -6.5,  dir: -1, minSpd: 30, maxSpd: 44 },
  { x: -2.0,  dir:  1, minSpd: 28, maxSpd: 42 },
  { x:  2.5,  dir:  1, minSpd: 32, maxSpd: 48 },
  { x:  7.0,  dir:  1, minSpd: 25, maxSpd: 38 },
  { x: 11.2,  dir:  1, minSpd: 22, maxSpd: 32 },
];

function createHighwayAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#22262e';
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const v = 28 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const lanePx = [110, 275, 440, 605, 770, 920];
  ctx.fillStyle = 'rgba(10, 12, 16, 0.24)';
  lanePx.forEach((lx) => {
    ctx.fillRect(lx - 32, 0, 64, 512);
  });

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(22, 0, 12, 512);
  ctx.fillRect(990, 0, 12, 512);

  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? '#dc2626' : '#f8fafc';
    ctx.fillRect(4, y, 12, 32);
    ctx.fillRect(1008, y, 12, 32);
  }

  // Double yellow divider separating 2 oncoming lanes (left) from 4 forward lanes (right)
  ctx.fillStyle = '#facc15';
  ctx.fillRect(348, 0, 7, 512);
  ctx.fillRect(361, 0, 7, 512);

  const dashCols = [190, 520, 686, 850];
  ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  dashCols.forEach((dx) => {
    for (let y = 18; y < 512; y += 84) {
      ctx.fillRect(dx, y, 8, 44);
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function createSignBoardTexture(badgeText, mainText, subText, bg = '#006341', accent = '#facc15', arrowRight = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 1000, 232);

  // Badge box on left
  ctx.fillStyle = '#002868';
  ctx.fillRect(42, 54, 134, 148);
  ctx.fillStyle = '#bf0a30';
  ctx.fillRect(42, 54, 134, 38);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 54, 134, 148);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(arrowRight ? 'EXIT' : 'INTERSTATE', 109, 74);

  ctx.font = '900 50px sans-serif';
  ctx.fillText(badgeText, 109, 148);

  ctx.textAlign = 'left';
  ctx.font = '900 60px sans-serif';
  ctx.fillText(mainText, 206, 102);

  ctx.fillStyle = accent;
  ctx.font = '700 34px sans-serif';
  ctx.fillText(subText, 208, 174);

  // Exit diagonal right arrow or straight arrow
  ctx.fillStyle = '#ffffff';
  ctx.save();
  if (arrowRight) {
    ctx.translate(910, 128);
    ctx.rotate(Math.PI * 0.25);
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(36, -12);
    ctx.lineTo(14, -12);
    ctx.lineTo(14, 56);
    ctx.lineTo(-14, 56);
    ctx.lineTo(-14, -12);
    ctx.lineTo(-36, -12);
    ctx.closePath();
    ctx.fill();
  } else {
    [845, 935].forEach((ax) => {
      ctx.beginPath();
      ctx.moveTo(ax, 198);
      ctx.lineTo(ax - 22, 152);
      ctx.lineTo(ax - 8, 152);
      ctx.lineTo(ax - 8, 72);
      ctx.lineTo(ax + 8, 72);
      ctx.lineTo(ax + 8, 152);
      ctx.lineTo(ax + 22, 152);
      ctx.closePath();
      ctx.fill();
    });
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createJumpRampTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 512);

  // Bold glowing orange & yellow stunt jump chevrons
  for (let y = 40; y < 490; y += 78) {
    ctx.strokeStyle = y % 156 === 40 ? '#f97316' : '#facc15';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(26, y + 48);
    ctx.lineTo(128, y);
    ctx.lineTo(230, y + 48);
    ctx.stroke();
  }

  // Edge stripes
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(242, 0, 14, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createDesertGroundTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9a6842';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#b38352' : '#7c5333';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(30, 30);
  return tex;
}

export class HighwayMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isEndlessHighway = true;
    this.halfRoad = HALF_HIGHWAY;
    this.totalLength = CHUNK_LEN * NUM_CHUNKS;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.2, 0),
        tangent: new THREE.Vector3(0, 0, 1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '텍사스 I-35 직선 고속도로',
        zoneSub: 'TEXAS INTERSTATE 35 • EXIT RAMPS ACTIVE',
        routeNo: 'I-35',
      },
    ];

    this.chunks = [];
    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.streetLightBulbs = [];
    this.exitZones = []; // Tracks live Z ranges of Race Track Exits, Seoul Portals, Rest Stops & Jump Ramps!
    this.jumpRamps = []; // Live 3D Stunt Jump Ramp collision boxes!
    this.portalGates = []; // Animated 3D swirling portal gates!

    this.skyDome = null;
    this.groundMesh = null;
    this.horizonGroup = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildEndlessGroundAndHorizon();
    this._buildHighwayChunks();
    this._buildHighwayTraffic();

    this.setTimeOfDay('sunset');
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  getClosestRoadSample(worldPos) {
    const km = Math.max(0, worldPos.z / 1000);
    let zoneName = '텍사스 I-35 하이웨이 · 우측 출구(서킷/휴게소/점프대)';
    let zoneSub = `INTERSTATE 35 NORTH • ${km.toFixed(1)} KM`;
    let routeNo = 'I-35';

    // Default highway right barrier limit
    let rightLimit = HALF_HIGHWAY - 1.35;
    let leftLimit = -(HALF_HIGHWAY - 1.35);
    let activeExit = null;

    // Check if player is currently alongside an open right-hand Exit Ramp!
    for (const ez of this.exitZones) {
      if (worldPos.z >= ez.zStart && worldPos.z <= ez.zEnd) {
        rightLimit = ez.rightLimit;
        activeExit = ez;
        if (ez.type === 'racetrack') {
          zoneName = '🌀 나가는 포털 35A · 텍사스 GP 레이스 트랙 ↗';
          zoneSub = 'EXIT PORTAL 35A • STEER RIGHT FOR TEXAS GP';
          routeNo = '35A';
        } else if (ez.type === 'seoul') {
          zoneName = '🌀 나가는 포털 35D · 서울 한강도로 서킷 ↗';
          zoneSub = 'EXIT PORTAL 35D • STEER RIGHT FOR SEOUL HAN RIVER';
          routeNo = '35D';
        } else if (ez.type === 'widehighway') {
          zoneName = '🌀 나가는 포털 35W · 초광폭 무인 고속도로 (차 없음!) ↗';
          zoneSub = 'EXIT PORTAL 35W • ULTRA-WIDE EMPTY SUPER-HIGHWAY';
          routeNo = '35W';
        } else if (ez.type === 'driftpark') {
          zoneName = '🌀 나가는 포털 35P · 드리프트 공원 & 주차장 ↗';
          zoneSub = 'EXIT PORTAL 35P • DRIFT PARK & PARKING LOT';
          routeNo = '35P';
        } else if (ez.type === 'reststop') {
          zoneName = '⛽ 출구 35B · 텍사스 고속도로 휴게소 (자동수리/니트로) ↗';
          zoneSub = 'EXIT 35B • TEXAS REST STOP & AUTO REPAIR';
          routeNo = '35B';
        } else if (ez.type === 'jump') {
          zoneName = '🚀 출구 35C · 메가 스턴트 점프대 램프 ↗';
          zoneSub = 'EXIT 35C • MEGA STUNT JUMP RAMP';
          routeNo = '35C';
        }
        break;
      }
    }

    return {
      index: 0,
      t: (worldPos.z % 1000) / 1000,
      center: new THREE.Vector3(0, 0.2, worldPos.z),
      tangent: new THREE.Vector3(0, 0, 1),
      right: new THREE.Vector3(1, 0, 0),
      height: 0.2,
      lateral: worldPos.x,
      leftLimit,
      rightLimit,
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
          vec3 col;
          if (h < 0.2) {
            col = mix(horizonColor, midColor, clamp(h / 0.2, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.2) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fed7aa', '#5c3a21', 0.92);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#fff7ed', 0.36);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#ffb36b', 2.45);
    this.sunLight.position.set(-220, 140, 260);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 900;
    const d = 145;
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
      u.horizonColor.value.set('#fed7aa');
      this.scene.fog = new THREE.FogExp2('#6e3525', 0.00072);
      this.sunLight.color.set('#ffb067');
      this.sunLight.intensity = 2.4;
      this.hemiLight.color.set('#fde68a');
      this.hemiLight.groundColor.set('#6b3e26');
      this.hemiLight.intensity = 0.9;
      this.ambientLight.intensity = 0.35;
      this.streetLightBulbs.forEach((m) => (m.emissiveIntensity = 2.6));
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#070d1f', 0.00095);
      this.sunLight.color.set('#bfdbfe');
      this.sunLight.intensity = 1.05;
      this.hemiLight.color.set('#60a5fa');
      this.hemiLight.groundColor.set('#0f172a');
      this.hemiLight.intensity = 0.68;
      this.ambientLight.intensity = 0.36;
      this.streetLightBulbs.forEach((m) => (m.emissiveIntensity = 4.5));
    } else {
      u.topColor.value.set('#0369a1');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#fef3c7');
      this.scene.fog = new THREE.FogExp2('#fde8c8', 0.00042);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.75;
      this.hemiLight.color.set('#e0f2fe');
      this.hemiLight.groundColor.set('#92623a');
      this.hemiLight.intensity = 1.1;
      this.ambientLight.intensity = 0.45;
      this.streetLightBulbs.forEach((m) => (m.emissiveIntensity = 0.25));
    }
  }

  _buildEndlessGroundAndHorizon() {
    this.desertTex = createDesertGroundTexture();
    this.groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3600, 3600),
      new THREE.MeshStandardMaterial({ map: this.desertTex, roughness: 0.96 })
    );
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.y = -0.05;
    this.groundMesh.receiveShadow = true;
    this.group.add(this.groundMesh);

    this.horizonGroup = new THREE.Group();
    const mesaMat1 = new THREE.MeshStandardMaterial({ color: '#9a4a2e', roughness: 0.94 });
    const mesaMat2 = new THREE.MeshStandardMaterial({ color: '#7c3a24', roughness: 0.95 });

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dist = 950 + (i % 3) * 180;
      const topR = 65 + (i % 4) * 32;
      const botR = topR + 75;
      const h = 65 + (i % 4) * 35;
      const mesa = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, h, 8),
        i % 2 === 0 ? mesaMat1 : mesaMat2
      );
      mesa.position.set(Math.cos(ang) * dist, h * 0.45 - 4, Math.sin(ang) * dist);
      this.horizonGroup.add(mesa);
    }
    this.group.add(this.horizonGroup);
  }

  _createStuntRampMesh(width, length, height, rampTex) {
    // True right-triangle wedge geometry sloping up along +Z!
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, height);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    // Rotate so slope climbs along +Z and spans [-width/2 .. +width/2] along X
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(width / 2, 0, -length / 2);

    const sideMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5, roughness: 0.45 });
    const g = new THREE.Group();
    const wedge = new THREE.Mesh(extrudeGeo, sideMat);
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    g.add(wedge);

    // Glowing chevron deck surface sitting cleanly on top of the sloped face
    const hyp = Math.hypot(length, height);
    const slopeAngle = Math.atan2(height, length);
    const deck = new THREE.Mesh(
      new THREE.PlaneGeometry(width, hyp),
      new THREE.MeshStandardMaterial({
        map: rampTex,
        emissiveMap: rampTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.65,
        roughness: 0.4,
      })
    );
    deck.rotation.x = -Math.PI / 2 + slopeAngle;
    deck.position.set(0, height / 2 + 0.04, 0);
    g.add(deck);

    // Side glowing neon guard strips
    const neonBarGeo = new THREE.BoxGeometry(0.22, 0.25, hyp);
    const neonMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    [-width / 2, width / 2].forEach((sx) => {
      const bar = new THREE.Mesh(neonBarGeo, neonMat);
      bar.position.set(sx, height / 2 + 0.14, 0);
      bar.rotation.x = -slopeAngle;
      g.add(bar);
    });

    return g;
  }

  _buildHighwayChunks() {
    const roadTex = createHighwayAsphaltTexture();
    roadTex.repeat.set(1, 8);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.68,
      metalness: 0.08,
    });
    const roadGeo = new THREE.PlaneGeometry(HIGHWAY_WIDTH, CHUNK_LEN);
    roadGeo.rotateX(-Math.PI / 2);

    const exitAsphaltMat = new THREE.MeshStandardMaterial({ color: '#262b34', roughness: 0.72 });
    const railMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.68,
      roughness: 0.32,
    });
    const railGeoFull = new THREE.BoxGeometry(0.45, 1.15, CHUNK_LEN);

    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65, roughness: 0.35 });
    const poleGeo = new THREE.CylinderGeometry(0.16, 0.24, 11, 6);
    const armGeo = new THREE.BoxGeometry(3.8, 0.2, 0.2);
    const bulbGeo = new THREE.BoxGeometry(1.3, 0.24, 0.5);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#fde047',
      emissiveIntensity: 2.8,
    });
    this.streetLightBulbs.push(bulbMat);

    // Boost Pad Texture
    const bc = document.createElement('canvas');
    bc.width = 256;
    bc.height = 512;
    const bctx = bc.getContext('2d');
    bctx.fillStyle = 'rgba(14, 165, 233, 0.24)';
    bctx.fillRect(0, 0, 256, 512);
    bctx.strokeStyle = '#38bdf8';
    bctx.lineWidth = 20;
    for (let y = 70; y < 480; y += 110) {
      bctx.beginPath();
      bctx.moveTo(30, y + 62);
      bctx.lineTo(128, y);
      bctx.lineTo(226, y + 62);
      bctx.stroke();
    }
    this.boostPadTexture = new THREE.CanvasTexture(bc);
    this.boostPadTexture.wrapT = THREE.RepeatWrapping;
    const boostPadMat = new THREE.MeshBasicMaterial({
      map: this.boostPadTexture,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });

    const rampTex = createJumpRampTexture();

    const mainSignMat = new THREE.MeshStandardMaterial({
      map: createSignBoardTexture('35', 'AUSTIN • TEXAS', 'INTERSTATE 35 SUPERHIGHWAY', '#006341', '#d1fae5', false),
      emissive: '#ffffff',
      emissiveMap: createSignBoardTexture('35', 'AUSTIN • TEXAS', 'INTERSTATE 35 SUPERHIGHWAY', '#006341', '#d1fae5', false),
      emissiveIntensity: 0.45,
    });

    const raceExitTex = createSignBoardTexture('35A', 'TEXAS GP RACE TRACK ↗', '우측 출구 — 텍사스 레이스 트랙 진입', '#002868', '#facc15', true);
    const raceExitSignMat = new THREE.MeshStandardMaterial({
      map: raceExitTex,
      emissiveMap: raceExitTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.65,
    });

    const restExitTex = createSignBoardTexture('35B', 'TEXAS REST STOP ↗', '우측 출구 — 고속도로 휴게소 (수리+니트로)', '#006341', '#fde047', true);
    const restExitSignMat = new THREE.MeshStandardMaterial({
      map: restExitTex,
      emissiveMap: restExitTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.65,
    });

    const jumpExitTex = createSignBoardTexture('35C', 'MEGA JUMP RAMP ↗', '우측 출구 — 대형 스턴트 점프대', '#7c2d12', '#38bdf8', true);
    const jumpExitSignMat = new THREE.MeshStandardMaterial({
      map: jumpExitTex,
      emissiveMap: jumpExitTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.65,
    });

    const restCanopyTex = createSignBoardTexture('PIT', 'TEXAS REST STOP · 휴게소', 'AUTO REPAIR 100% + NITRO FULL', '#0f172a', '#22c55e', false);
    const restCanopyMat = new THREE.MeshStandardMaterial({
      map: restCanopyTex,
      emissiveMap: restCanopyTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.85,
    });

    const racePortalTex = createSignBoardTexture('GP', '★ ENTER TEXAS CIRCUIT ★', '텍사스 GP 레이스 트랙 입구', '#bf0a30', '#fef08a', false);
    const racePortalMat = new THREE.MeshStandardMaterial({
      map: racePortalTex,
      emissiveMap: racePortalTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.9,
    });

    const seoulExitTex = createSignBoardTexture('35D', 'SEOUL HAN RIVER ↗', '우측 나가는 포털 — 서울 한강도로 서킷', '#0c4a6e', '#38bdf8', true);
    const seoulExitSignMat = new THREE.MeshStandardMaterial({
      map: seoulExitTex,
      emissiveMap: seoulExitTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.72,
    });

    const driftParkExitTex = createSignBoardTexture('35P', 'DRIFT PARK & PARKING ↗', '우측 나가는 포털 — 드리프트 공원 & 주차장', '#581c87', '#f472b6', true);
    const driftParkExitSignMat = new THREE.MeshStandardMaterial({
      map: driftParkExitTex,
      emissiveMap: driftParkExitTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.78,
    });

    const wideHighwayExitTex = createSignBoardTexture('35W', '초광폭 무인 고속도로 ↗', '우측 포털 — 차 없는 14차선 무한 고속도로!', '#0e7490', '#facc15', true);
    const wideHighwayExitSignMat = new THREE.MeshStandardMaterial({
      map: wideHighwayExitTex,
      emissiveMap: wideHighwayExitTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.85,
    });

    const cactusMat = new THREE.MeshStandardMaterial({ color: '#3b6e3f', roughness: 0.85 });
    const rockMat = new THREE.MeshStandardMaterial({ color: '#8f4d32', roughness: 0.92 });
    const mesaSideMat = new THREE.MeshStandardMaterial({ color: '#8c442a', roughness: 0.94 });

    // Assign signature Highway Exits & Portals so player encounters them quickly & repeatedly!
    // Chunk 0 & 5 -> Ultra-Wide Empty Highway Portal (EXIT 35W — NO TRAFFIC!)
    // Chunk 1 -> Seoul Han River Exit Portal (EXIT 35D)
    // Chunk 2 & 7 -> Texas GP Race Track Exit Portal (EXIT 35A)
    // Chunk 3 -> Drift Park & Parking Lot Portal (EXIT 35P)
    // Chunk 4 & 8 -> Highway Rest Stop with [Y] Car Swap (EXIT 35B)
    // Chunk 6 & 9 -> Mega Stunt Jump Ramp Exit (EXIT 35C)
    const getChunkExitType = (idx) => {
      if (idx === 0 || idx === 5) return 'widehighway';
      if (idx === 1) return 'seoul';
      if (idx === 2 || idx === 7) return 'racetrack';
      if (idx === 3) return 'driftpark';
      if (idx === 4 || idx === 8) return 'reststop';
      if (idx === 6 || idx === 9) return 'jump';
      return null;
    };

    for (let i = 0; i < NUM_CHUNKS; i++) {
      const chunk = new THREE.Group();
      const zCenter = (i - 1) * CHUNK_LEN;
      chunk.position.set(0, 0, zCenter);

      const exitType = getChunkExitType(i);

      // Main 6-Lane Asphalt
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.position.y = 0.2;
      road.receiveShadow = true;
      chunk.add(road);

      // Left Guardrail (always solid)
      const railL = new THREE.Mesh(railGeoFull, railMat);
      railL.position.set(-HALF_HIGHWAY - 0.55, 0.72, 0);
      chunk.add(railL);

      let exitZoneObj = null;
      let jumpRampObj = null;

      if (!exitType) {
        // Solid Right Guardrail on regular chunks
        const railR = new THREE.Mesh(railGeoFull, railMat);
        railR.position.set(HALF_HIGHWAY + 0.55, 0.72, 0);
        chunk.add(railR);
      } else {
        // OPEN RIGHT GUARDRAIL FOR EXIT RAMP! (leaves localZ -55 .. +55 wide open!)
        const stubLen = 25;
        const stubGeo = new THREE.BoxGeometry(0.45, 1.15, stubLen);
        const rStart = new THREE.Mesh(stubGeo, railMat);
        rStart.position.set(HALF_HIGHWAY + 0.55, 0.72, -CHUNK_LEN / 2 + stubLen / 2);
        const rEnd = new THREE.Mesh(stubGeo, railMat);
        rEnd.position.set(HALF_HIGHWAY + 0.55, 0.72, CHUNK_LEN / 2 - stubLen / 2);
        chunk.add(rStart, rEnd);

        // Wide paved right-side Exit Apron / Slip Road
        const apronW = 24;
        const apronLen = 112;
        const apron = new THREE.Mesh(new THREE.PlaneGeometry(apronW, apronLen), exitAsphaltMat);
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(HALF_HIGHWAY + apronW / 2 - 0.4, 0.19, 0);
        apron.receiveShadow = true;
        chunk.add(apron);

        // Outer barrier enclosing the right edge of the exit bay
        const outerRail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, apronLen), railMat);
        outerRail.position.set(HALF_HIGHWAY + apronW - 0.5, 0.72, 0);
        chunk.add(outerRail);

        // Overhead Exit Gantry Sign at entrance of chunk (localZ = -58)
        const gPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 11, 8), poleMat);
        gPostL.position.set(-HALF_HIGHWAY - 2.0, 5.5, -58);
        const gPostR = gPostL.clone();
        gPostR.position.x = HALF_HIGHWAY + 2.0;
        const gBeam = new THREE.Mesh(new THREE.BoxGeometry(HIGHWAY_WIDTH + 4.8, 0.65, 0.65), poleMat);
        gBeam.position.set(0, 10.4, -58);
        const signMat =
          exitType === 'widehighway'
            ? wideHighwayExitSignMat
            : exitType === 'racetrack'
              ? raceExitSignMat
              : exitType === 'seoul'
                ? seoulExitSignMat
                : exitType === 'driftpark'
                  ? driftParkExitSignMat
                  : exitType === 'reststop'
                    ? restExitSignMat
                    : jumpExitSignMat;
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(19.5, 4.4, 0.4), signMat);
        signBoard.position.set(3.5, 10.2, -58.35);
        chunk.add(gPostL, gPostR, gBeam, signBoard);

        exitZoneObj = {
          type: exitType,
          localZStart: -54,
          localZEnd: 54,
          zStart: zCenter - 54,
          zEnd: zCenter + 54,
          rightLimit: HALF_HIGHWAY + apronW - 2.2,
          triggerX: HALF_HIGHWAY + 6.5,
          cooldown: 0,
        };
        this.exitZones.push(exitZoneObj);

        if (exitType === 'widehighway' || exitType === 'racetrack' || exitType === 'seoul' || exitType === 'driftpark') {
          const isWide = exitType === 'widehighway';
          const isSeoul = exitType === 'seoul';
          const isPark = exitType === 'driftpark';
          const portal = createPortalGate({
            titleKr: isWide
              ? '🌀 초광폭 무인 고속도로 (차 없음!)'
              : isPark
                ? '🌀 나가는 포털 → 드리프트 공원 & 주차장'
                : isSeoul
                  ? '🌀 나가는 포털 → 서울 한강도로'
                  : '🌀 나가는 포털 → 텍사스 GP 서킷',
            subtitleEn: isWide
              ? 'PORTAL TO ULTRA-WIDE EMPTY HIGHWAY ↗'
              : isPark
                ? 'PORTAL TO DRIFT PARK & PARKING ↗'
                : isSeoul
                  ? 'PORTAL TO SEOUL HAN RIVER ↗'
                  : 'PORTAL TO TEXAS GP CIRCUIT ↗',
            primaryColor: isWide ? '#06b6d4' : isPark ? '#ec4899' : isSeoul ? '#38bdf8' : '#facc15',
            secondaryColor: isWide ? '#facc15' : isPark ? '#38bdf8' : isSeoul ? '#a855f7' : '#ec4899',
            radius: 4.8,
          });
          portal.group.position.set(HALF_HIGHWAY + 11.5, 0.2, 14);
          chunk.add(portal.group);
          this.portalGates.push(portal);
        } else if (exitType === 'reststop') {
          // EXIT 35B: TEXAS HIGHWAY REST STOP (휴게소) — Service Canopy + Rest Building + Auto Repair Pad!
          const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(15, 1.6, 36), restCanopyMat);
          canopyRoof.position.set(HALF_HIGHWAY + 11.5, 7.6, 0);

          const pillarGeo = new THREE.BoxGeometry(0.8, 7.6, 0.8);
          [
            [HALF_HIGHWAY + 5, -14],
            [HALF_HIGHWAY + 18, -14],
            [HALF_HIGHWAY + 5, 14],
            [HALF_HIGHWAY + 18, 14],
          ].forEach(([px, pz]) => {
            const pil = new THREE.Mesh(pillarGeo, poleMat);
            pil.position.set(px, 3.8, pz);
            chunk.add(pil);
          });

          // Glowing Green Repair + Refuel Pad right under the Rest Stop Canopy!
          const healPad = new THREE.Mesh(
            new THREE.PlaneGeometry(11.5, 30),
            new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.32 })
          );
          healPad.rotation.x = -Math.PI / 2;
          healPad.position.set(HALF_HIGHWAY + 11.5, 0.25, 0);

          // Rest Stop Main 3D 24시 편의점 (Centered cleanly directly behind the gas pumps!)
          const convStore = createConvenienceStoreMesh('🏪 휴게소 24시 편의점');
          convStore.group.position.set(HALF_HIGHWAY + 29.5, 0.2, 0);
          convStore.group.rotation.y = -Math.PI / 2;
          chunk.add(convStore.group);
          const store = new THREE.Group();
          const storeRoof = new THREE.Group();
          const storeWindow = new THREE.Group();

          // Fuel pump islands + 3D Overhead Retractable Fuel Wires (휴게소 5분 주유 와이어!)
          const pumpMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.35, metalness: 0.3 });
          const screenMat = new THREE.MeshStandardMaterial({
            color: '#22c55e',
            emissive: '#22c55e',
            emissiveIntensity: 1.8,
          });
          const wireMat = new THREE.MeshStandardMaterial({
            color: '#111827',
            roughness: 0.45,
            metalness: 0.4,
          });
          const neonWireStripeMat = new THREE.MeshStandardMaterial({
            color: '#facc15',
            emissive: '#eab308',
            emissiveIntensity: 1.6,
          });
          const reelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 });
          const nozzleMat = new THREE.MeshStandardMaterial({
            color: '#22c55e',
            emissive: '#16a34a',
            emissiveIntensity: 1.2,
            metalness: 0.6,
          });

          [-6, 6].forEach((pz) => {
            const pumpX = HALF_HIGHWAY + 17.5;
            const pump = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 1.7), pumpMat);
            pump.position.set(pumpX, 1.25, pz);
            const screen = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 1.0), screenMat);
            screen.position.set(pumpX - 0.58, 1.75, pz);

            // Overhead Fuel Wire Reel mounted under the Rest Stop Canopy!
            const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.6, 12), reelMat);
            reel.rotation.z = Math.PI / 2;
            reel.position.set(pumpX - 1.6, 6.55, pz);

            // Curved 3D Fuel Hose / Wire hanging from overhead canopy reel down to pump nozzle!
            const wireCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(pumpX - 1.6, 6.45, pz),
              new THREE.Vector3(pumpX - 2.3, 4.4, pz + 0.25),
              new THREE.Vector3(pumpX - 1.4, 2.45, pz + 0.15),
              new THREE.Vector3(pumpX - 0.85, 1.55, pz),
            ]);
            const wireTube = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 18, 0.085, 8, false), wireMat);

            // Glowing Yellow Fuel Wire Collar & Nozzle Handle!
            const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 14), neonWireStripeMat);
            collar.position.set(pumpX - 2.0, 3.6, pz + 0.22);
            const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.16), nozzleMat);
            nozzle.position.set(pumpX - 0.85, 1.52, pz);

            chunk.add(pump, screen, reel, wireTube, collar, nozzle);
          });

          // Overhead Fuel Wire Bay Arch Light Bar
          const fuelBannerBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.45, 22),
            new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 2.2 })
          );
          fuelBannerBar.position.set(HALF_HIGHWAY + 15.8, 6.72, 0);
          chunk.add(fuelBannerBar);

          chunk.add(canopyRoof, healPad, store, storeRoof, storeWindow);
        } else if (exitType === 'jump') {
          // EXIT 35C: MEGA STUNT JUMP RAMP (대형 점프대)!
          const rampW = 10.5;
          const rampLen = 28;
          const rampH = 5.6;
          const rampX = HALF_HIGHWAY + 11.2;
          const rampLocalZ = -6;

          const rampMesh = this._createStuntRampMesh(rampW, rampLen, rampH, rampTex);
          rampMesh.position.set(rampX, 0.2, rampLocalZ);
          chunk.add(rampMesh);

          // Glowing Stunt Ring Hoop suspended in midair ahead of the jump ramp!
          const ringMesh = new THREE.Mesh(
            new THREE.TorusGeometry(6.8, 0.45, 10, 28),
            new THREE.MeshStandardMaterial({
              color: '#f97316',
              emissive: '#fb923c',
              emissiveIntensity: 2.2,
            })
          );
          ringMesh.position.set(rampX, 11.2, rampLocalZ + 28);
          chunk.add(ringMesh);

          jumpRampObj = {
            localX: rampX,
            localZ: rampLocalZ,
            x: rampX,
            zStart: zCenter + rampLocalZ - rampLen / 2,
            zEnd: zCenter + rampLocalZ + rampLen / 2,
            halfW: rampW / 2 + 0.6,
            length: rampLen,
            height: rampH,
          };
          this.jumpRamps.push(jumpRampObj);
        }
      }

      // Streetlights every 40m (skip right-side poles inside open exit zone!)
      for (let lz = -CHUNK_LEN / 2 + 20; lz < CHUNK_LEN / 2; lz += 40) {
        [-1, 1].forEach((side) => {
          if (side === 1 && exitType && lz > -56 && lz < 56) return;
          const pole = new THREE.Mesh(poleGeo, poleMat);
          pole.position.set(side * (HALF_HIGHWAY + 1.5), 5.5, lz);
          const arm = new THREE.Mesh(armGeo, poleMat);
          arm.position.set(side * (HALF_HIGHWAY - 0.2), 10.8, lz);
          const bulb = new THREE.Mesh(bulbGeo, bulbMat);
          bulb.position.set(side * (HALF_HIGHWAY - 1.8), 10.65, lz);
          chunk.add(pole, arm, bulb);
        });
      }

      // Regular Overhead Highway Sign on non-exit even chunks
      if (!exitType && i % 2 === 0) {
        const gPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 11, 8), poleMat);
        gPostL.position.set(-HALF_HIGHWAY - 2.0, 5.5, 0);
        const gPostR = gPostL.clone();
        gPostR.position.x = HALF_HIGHWAY + 2.0;
        const gBeam = new THREE.Mesh(new THREE.BoxGeometry(HIGHWAY_WIDTH + 4.8, 0.65, 0.65), poleMat);
        gBeam.position.set(0, 10.4, 0);
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 4.1, 0.4), mainSignMat);
        signBoard.position.set(0, 10.2, -0.35);
        chunk.add(gPostL, gPostR, gBeam, signBoard);
      }

      // Roadside Texas Desert Scenery (pushed further out on right side if chunk has an exit!)
      for (let s = 0; s < 6; s++) {
        const side = s % 2 === 0 ? -1 : 1;
        const rightClear = side === 1 && exitType ? 46 : 16;
        const sx = side * (HALF_HIGHWAY + rightClear + Math.random() * 64);
        const sz = (Math.random() - 0.5) * CHUNK_LEN;
        if (s % 3 === 0) {
          const cg = new THREE.Group();
          cg.position.set(sx, 0, sz);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 5.4, 7), cactusMat);
          stem.position.y = 2.7;
          const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 2.2, 6), cactusMat);
          armL.position.set(-0.95, 3.2, 0);
          armL.rotation.z = 0.35;
          const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 2.2, 6), cactusMat);
          armR.position.set(0.95, 2.5, 0);
          armR.rotation.z = -0.35;
          cg.add(stem, armL, armR);
          chunk.add(cg);
        } else if (s % 3 === 1) {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 0), rockMat);
          rock.position.set(sx, 1.3, sz);
          rock.scale.set(1.4, 0.85, 1.3);
          chunk.add(rock);
        } else {
          const butte = new THREE.Mesh(new THREE.CylinderGeometry(10, 22, 18, 7), mesaSideMat);
          butte.position.set(side * (HALF_HIGHWAY + 82 + Math.random() * 60), 8, sz);
          chunk.add(butte);
        }
      }

      // Ground nitro boost pads removed per user request
      let padObj = null;

      this.group.add(chunk);
      this.chunks.push({ group: chunk, zCenter, padObj, exitZoneObj, jumpRampObj });
    }
  }

  _createTrafficVehicleMesh(type, colorHex) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.45,
      roughness: 0.32,
      clearcoat: 0.65,
    });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.14 });
    const hlMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    const tlMat = new THREE.MeshBasicMaterial({ color: '#ff1e42' });
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });

    if (type === 'truck') {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.3, 2.8), bodyMat);
      cab.position.set(0, 1.55, 3.1);
      cab.castShadow = true;
      const ws = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 0.15), glassMat);
      ws.position.set(0, 2.0, 4.48);

      const trailer = new THREE.Mesh(
        new THREE.BoxGeometry(2.45, 2.85, 7.2),
        new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.5, metalness: 0.2 })
      );
      trailer.position.set(0, 1.95, -2.0);
      trailer.castShadow = true;

      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.45, 7.22),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 })
      );
      stripe.position.set(0, 1.95, -2.0);

      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 0.1), hlMat);
      hlL.position.set(-0.82, 0.9, 4.52);
      const hlR = hlL.clone();
      hlR.position.x = 0.82;

      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.1), tlMat);
      tlL.position.set(-0.85, 0.95, -5.62);
      const tlR = tlL.clone();
      tlR.position.x = 0.85;

      g.add(cab, ws, trailer, stripe, hlL, hlR, tlL, tlR);
      [3.4, 0.8, -3.5, -4.6].forEach((wz) => {
        [-1.18, 1.18].forEach((wx) => {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.position.set(wx, 0.44, wz);
          g.add(w);
        });
      });

      return { mesh: g, radius: 2.55, halfLen: 5.0 };
    }

    if (type === 'suv') {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.82, 4.7), bodyMat);
      lower.position.y = 0.72;
      lower.castShadow = true;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 3.1), glassMat);
      upper.position.set(0, 1.44, -0.25);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.1, 2.9), bodyMat);
      roof.position.set(0, 1.82, -0.25);

      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.1), hlMat);
      hlL.position.set(-0.7, 0.78, 2.36);
      const hlR = hlL.clone();
      hlR.position.x = 0.7;

      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.1), tlMat);
      tlL.position.set(-0.68, 0.82, -2.36);
      const tlR = tlL.clone();
      tlR.position.x = 0.68;

      g.add(lower, upper, roof, hlL, hlR, tlL, tlR);
      [1.45, -1.45].forEach((wz) => {
        [-1.04, 1.04].forEach((wx) => {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.position.set(wx, 0.42, wz);
          g.add(w);
        });
      });
      return { mesh: g, radius: 2.15, halfLen: 2.35 };
    }

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.66, 4.45), bodyMat);
    chassis.position.y = 0.6;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.56, 2.15), glassMat);
    cabin.position.set(0, 1.18, -0.15);

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.1), hlMat);
    hlL.position.set(-0.68, 0.64, 2.24);
    const hlR = hlL.clone();
    hlR.position.x = 0.68;

    const tlBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 0.1), tlMat);
    tlBar.position.set(0, 0.68, -2.24);

    g.add(chassis, cabin, hlL, hlR, tlBar);
    [1.36, -1.36].forEach((wz) => {
      [-0.98, 0.98].forEach((wx) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, 0.39, wz);
        g.add(w);
      });
    });
    return { mesh: g, radius: 2.0, halfLen: 2.2 };
  }

  _buildHighwayTraffic() {
    // 🌈 Bright colorful cars only (virtually zero black cars!)
    const colors = [
      '#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f97316',
      '#a855f7', '#ec4899', '#14b8a6', '#3b82f6', '#84cc16',
      '#f43f5e', '#06b6d4', '#fb923c', '#f8fafc', '#fde047',
    ];

    const totalCars = 22;
    for (let i = 0; i < totalCars; i++) {
      const laneIdx = i % LANES.length;
      const lane = LANES[laneIdx];
      const type = i % 6 === 0 && lane.dir === 1 ? 'truck' : i % 3 === 0 ? 'suv' : 'sedan';
      const built = this._createTrafficVehicleMesh(type, colors[i % colors.length]);

      const startZ = 95 + i * 36 + Math.random() * 14;
      built.mesh.position.set(lane.x, 0.2, startZ);
      built.mesh.rotation.y = lane.dir > 0 ? 0 : Math.PI;
      this.group.add(built.mesh);

      const speed = lane.minSpd + Math.random() * (lane.maxSpd - lane.minSpd);
      this.trafficCars.push({
        mesh: built.mesh,
        type,
        laneIdx,
        laneX: lane.x,
        dir: lane.dir,
        speed,
        baseSpeed: speed,
        radius: built.radius,
        halfLen: built.halfLen,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        nearMissAwarded: false,
        pos: built.mesh.position.clone(),
      });
    }
  }

  _respawnTrafficCarAhead(tc, playerZ) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const laneIdx = Math.floor(Math.random() * LANES.length);
      const lane = LANES[laneIdx];
      if (tc.type === 'truck' && lane.dir < 0) continue;

      const candidateZ = playerZ + 280 + Math.random() * 440;
      let clear = true;
      for (const other of this.trafficCars) {
        if (other === tc) continue;
        if (Math.abs(other.laneX - lane.x) < 2.2 && Math.abs(other.pos.z - candidateZ) < 42) {
          clear = false;
          break;
        }
      }
      if (clear || attempt === 11) {
        tc.laneIdx = laneIdx;
        tc.laneX = lane.x;
        tc.dir = lane.dir;
        tc.speed = lane.minSpd + Math.random() * (lane.maxSpd - lane.minSpd);
        tc.baseSpeed = tc.speed;
        tc.knockTimer = 0;
        tc.knockVel.set(0, 0, 0);
        tc.knockSpin = 0;
        tc.nearMissAwarded = false;
        tc.mesh.position.set(lane.x, 0.2, candidateZ);
        tc.mesh.rotation.set(0, lane.dir > 0 ? 0 : Math.PI, 0);
        tc.pos.copy(tc.mesh.position);
        return;
      }
    }
  }

  update(dt, elapsed, playerPos) {
    const pz = playerPos ? playerPos.z : 0;

    if (playerPos) {
      this.skyDome.position.set(0, 0, pz);
      this.groundMesh.position.z = pz;
      if (this.desertTex) {
        this.desertTex.offset.y = -(pz / 120) % 1;
      }
      this.horizonGroup.position.z = pz;

      if (this.sunLight) {
        const sunOffset =
          this.timeMode === 'sunset'
            ? new THREE.Vector3(-165, 85, 110)
            : this.timeMode === 'night'
              ? new THREE.Vector3(105, 160, 80)
              : new THREE.Vector3(135, 195, 100);
        this.sunLight.position.copy(playerPos).add(sunOffset);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }
    }

    if (this.boostPadTexture) {
      this.boostPadTexture.offset.y = -(elapsed * 2.2) % 1;
    }

    for (const pg of this.portalGates) {
      pg.update(elapsed);
    }

    // Recycle highway chunks AND their Exit Zones & Jump Ramps seamlessly!
    const totalSpan = CHUNK_LEN * NUM_CHUNKS;
    const syncChunkSubObjects = (c) => {
      if (c.padObj) {
        c.padObj.pos.z = c.zCenter + c.padObj.localZ;
        c.padObj.cooldown = 0;
      }
      if (c.exitZoneObj) {
        c.exitZoneObj.zStart = c.zCenter + c.exitZoneObj.localZStart;
        c.exitZoneObj.zEnd = c.zCenter + c.exitZoneObj.localZEnd;
        c.exitZoneObj.cooldown = 0;
      }
      if (c.jumpRampObj) {
        c.jumpRampObj.zStart = c.zCenter + c.jumpRampObj.localZ - c.jumpRampObj.length / 2;
        c.jumpRampObj.zEnd = c.zCenter + c.jumpRampObj.localZ + c.jumpRampObj.length / 2;
      }
    };

    for (const c of this.chunks) {
      while (c.zCenter < pz - CHUNK_LEN * 1.8) {
        c.zCenter += totalSpan;
        c.group.position.z = c.zCenter;
        syncChunkSubObjects(c);
      }
      while (c.zCenter > pz + CHUNK_LEN * (NUM_CHUNKS - 1.5)) {
        c.zCenter -= totalSpan;
        c.group.position.z = c.zCenter;
        syncChunkSubObjects(c);
      }
    }

    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
    }
    for (const ez of this.exitZones) {
      if (ez.cooldown > 0) ez.cooldown -= dt;
    }

    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.26, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.knockSpin *= Math.pow(0.2, dt);
        tc.pos.copy(tc.mesh.position);
      } else {
        tc.mesh.position.z += tc.dir * tc.speed * dt;
        tc.pos.copy(tc.mesh.position);
      }

      if (tc.pos.z < pz - 110 || tc.pos.z > pz + 780) {
        this._respawnTrafficCarAhead(tc, pz);
      }
    }
  }
}

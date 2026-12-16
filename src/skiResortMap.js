import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

function createSkiSignTex(text, bg = '#0f172a', fg = '#38bdf8') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fg;
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  return new THREE.CanvasTexture(c);
}

/**
 * ⛷️❄️ ALPINE SKI RESORT MAP (알파인 스키장!)
 * - Drive your car to the Summit Lodge, hop out with [F] and SKI downhill on real 3D skis!
 * - 760m downhill mountain slope dropping 148m with 18 Slalom Gates (+80 🪙), 4 Giant Ski Jump Ramps (+150 🪙),
 *   a moving Alpine Chairlift cableway, Summit Chalet, Base Lift Teleporter back to the top, 10 NPC skiers & falling snow!
 */
export class SkiResortMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);

    this.isOpenArena = true;
    this.isSkiResort = true;
    this.isSnowMountain = true;
    this.arenaHalf = 820;
    this.halfRoad = 72;

    this.slalomGates = [];
    this.jumpRamps = [];
    this.ramps = [];
    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.npcSkiers = [];
    this.injuredSkiers = [];
    this.carryingPatient = null;
    this.hospitalPos = new THREE.Vector3(28, 2.0, 738);
    this.liftChairs = [];
    this.seats = [];
    this.samples = [];
    this.snowParticles = null;
    this.snowPositions = null;

    this.summitSpawnPos = new THREE.Vector3(0, 148.2, 6);
    this.baseLiftPos = new THREE.Vector3(0, 2.2, 742);
    this.portalPos = new THREE.Vector3(-28, 148.2, -16);
    this._liftCooldown = 0;

    this._buildLightsAndSky();
    this._buildSlopeTerrain();
    this._buildSummitLodgeAndBase();
    this._buildSlalomAndJumps();
    this._buildChairlift();
    this._buildNpcSkiersAndTrees();
    this._buildSnowfall();
    this._buildPortal();
    this._buildSamples();
    this.setTimeOfDay('day');
  }

  getTerrainHeightAt(x, z) {
    // Summit flat lodge plateau: z <= 22 -> y = 148.0
    // Smooth downhill ski run: z in [22 .. 722] -> drops from 148m down to 2.0m with fun undulating rollers!
    // Base chalet plateau: z >= 722 -> y = 2.0
    const sideBank = Math.max(0, Math.abs(x) - 56) * 0.42;
    if (z <= 22) return 148.0 + sideBank;
    if (z >= 722) return 2.0 + sideBank;
    const t = (z - 22) / 700;
    const baseSlope = 148.0 * (1 - t) + 2.0 * t;
    const roller = Math.sin(t * Math.PI * 10) * 1.45;
    let h = baseSlope + roller + sideBank;

    // 4 Giant Snowy Ski Jump Ramps along the right-side Pro Jump Park (x around +28)!
    for (const jr of this.jumpRamps) {
      if (Math.abs(x - jr.x) < jr.halfW && z >= jr.zStart && z <= jr.zEnd) {
        const u = (z - jr.zStart) / (jr.zEnd - jr.zStart);
        h += Math.pow(u, 1.35) * jr.height;
      }
    }
    return h;
  }

  getHeightAt(x, z) {
    return this.getTerrainHeightAt(x, z);
  }

  getSlopeGradientAt(x, z) {
    const h0 = this.getTerrainHeightAt(x, z);
    const hZ = this.getTerrainHeightAt(x, z + 1.0);
    const hX = this.getTerrainHeightAt(x + 1.0, z);
    return { dx: hX - h0, dz: hZ - h0 };
  }

  getSurfaceTypeAt() {
    return 'snow';
  }

  findNearestChair(pos, maxDist = 1.15) {
    let best = null;
    let bestD = maxDist;
    for (const s of this.seats) {
      const d = Math.hypot(pos.x - s.pos.x, pos.z - s.pos.z);
      if (d < bestD && Math.abs(pos.y - s.pos.y) < 3.0) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  _buildLightsAndSky() {
    this.ambientLight = new THREE.AmbientLight('#e0f2fe', 0.9);
    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#cbd5e1', 0.85);
    this.sunLight = new THREE.DirectionalLight('#fffbeb', 1.45);
    this.sunLight.position.set(160, 260, 120);
    this.group.add(this.ambientLight, this.hemiLight, this.sunLight);

    const skyGeo = new THREE.SphereGeometry(1450, 20, 14);
    this.skyMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc', side: THREE.BackSide, fog: false });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    this.group.add(this.skyDome);
  }

  _buildSlopeTerrain() {
    // Define 4 Pro Jump Ramps first so terrain mesh bakes them smoothly!
    const jumpZs = [160, 310, 460, 610];
    jumpZs.forEach((jz, idx) => {
      this.jumpRamps.push({
        idx,
        x: 28,
        halfW: 7.5,
        zStart: jz - 14,
        zEnd: jz + 10,
        height: 4.8,
        cooldown: 0,
      });
    });

    const segX = 56;
    const segZ = 140;
    const width = 240;
    const length = 860;
    const geo = new THREE.PlaneGeometry(width, length, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    const cSnow = new THREE.Color('#f8fafc');
    const cIce = new THREE.Color('#e0f2fe');
    const cGroomed = new THREE.Color('#dbeafe');
    const cRock = new THREE.Color('#94a3b8');

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i) + 370; // spans z = -60 .. +800!
      pos.setZ(i, vz);
      const vy = this.getTerrainHeightAt(vx, vz);
      pos.setY(i, vy);
      let col = cSnow;
      if (Math.abs(vx) > 64) col = cRock;
      else if (Math.abs(vx) < 18 && vz > 22 && vz < 722) col = cGroomed;
      else if (Math.abs(vx - 28) < 8 && vz > 120 && vz < 650) col = cIce;
      colors.push(col.r, col.g, col.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.04 });
    const terrain = new THREE.Mesh(geo, mat);
    terrain.receiveShadow = true;
    this.group.add(terrain);

    // Orange safety snow-net fences running along both edges of the wide alpine ski piste!
    const fenceMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.65 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 });
    [-55, 55].forEach((fx) => {
      for (let fz = 30; fz <= 715; fz += 22) {
        const fy = this.getTerrainHeightAt(fx, fz);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 6), postMat);
        post.position.set(fx, fy + 1.1, fz);
        const net = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 22), fenceMat);
        net.position.set(fx, fy + 1.05, fz + 11);
        net.rotation.x = 0.2;
        this.group.add(post, net);
      }
    });
  }

  _buildSummitLodgeAndBase() {
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 });
    const snowRoof = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });
    const warmGlow = new THREE.MeshBasicMaterial({ color: '#fef08a' });
    const greenPadMat = new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.65, side: THREE.DoubleSide });

    // 🏔️ SUMMIT SKI LODGE (Top of Mountain, z = -22, y = 148m)
    const lodge = new THREE.Group();
    lodge.position.set(0, 148.0, -24);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(24, 7.5, 14), woodMat);
    cabin.position.y = 3.75;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(18.5, 6.2, 4), snowRoof);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 10.6;
    const win = new THREE.Mesh(new THREE.BoxGeometry(16, 2.8, 0.3), warmGlow);
    win.position.set(0, 3.8, 7.1);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(15, 3.0, 0.35),
      new THREE.MeshBasicMaterial({ map: createSkiSignTex('⛷️❄️ ALPINE SKI RESORT · 스키장', '#0c4a6e', '#fef08a') })
    );
    sign.position.set(0, 8.8, 7.4);
    lodge.add(cabin, roof, win, sign);
    this.group.add(lodge);

    // Cozy Summit Cocoa Bench Seats (table-specific cake/chocolate!)
    const benchMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.75 });
    [-16, 16].forEach((bx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 1.2), benchMat);
      b.position.set(bx, 148.35, -10);
      this.group.add(b);
      this.seats.push({
        pos: new THREE.Vector3(bx, 148.0, -10),
        yaw: 0,
        label: '디저트 카페 스키 벤치',
        preferredFood: 'cake',
      });
    });

    // 🚡 BASE SKI-LIFT EXPRESS TELEPORTER BACK TO SUMMIT (z = 742, y = 2m)!
    const baseGroup = new THREE.Group();
    baseGroup.position.set(0, 2.0, 742);
    const ring = new THREE.Mesh(new THREE.RingGeometry(6.5, 8.5, 28), greenPadMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.25;
    const baseSign = new THREE.Mesh(
      new THREE.BoxGeometry(14, 2.8, 0.3),
      new THREE.MeshBasicMaterial({ map: createSkiSignTex('🚡⬆️ LIFT TO SUMMIT · 정상 리프트', '#052e16', '#4ade80') })
    );
    baseSign.position.set(0, 5.4, 8);
    baseGroup.add(ring, baseSign);
    this.group.add(baseGroup);

    // 🏥 SKI RESORT EMERGENCY HOSPITAL (Right at the Base Village so Rail Cube brings injured skiers here!)
    const hosp = new THREE.Group();
    hosp.position.copy(this.hospitalPos);
    const hWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
    const hRed = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35 });
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(18, 9.5, 14), hWhite);
    hBody.position.y = 4.75;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 0.35), hRed);
    crossH.position.set(0, 6.2, -7.1);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.2, 0.35), hRed);
    crossV.position.set(0, 6.2, -7.1);
    const hSign = new THREE.Mesh(
      new THREE.BoxGeometry(14, 2.8, 0.35),
      new THREE.MeshBasicMaterial({ map: createSkiSignTex('🏥🚑 SKI HOSPITAL · 스키장 병원', '#991b1b', '#ffffff') })
    );
    hSign.position.set(0, 11.2, -7.0);
    const dropRing = new THREE.Mesh(new THREE.RingGeometry(5.5, 7.2, 26), greenPadMat);
    dropRing.rotation.x = -Math.PI / 2;
    dropRing.position.set(0, 0.28, -11.5);
    hosp.add(hBody, crossH, crossV, hSign, dropRing);
    this.group.add(hosp);

    // 🆘 3 Visible Injured Skiers with Tall Pulsing Red Rescue Beacons on the Ski Slopes!
    const helpSignMat = new THREE.MeshBasicMaterial({ map: createSkiSignTex('🆘🚑 HELP! INJURED SKIER!', '#7f1d1d', '#fef08a') });
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const injuredSpots = [
      { x: -16, z: 185 },
      { x: 14, z: 390 },
      { x: -12, z: 585 },
    ];
    injuredSpots.forEach((sp, idx) => {
      const ig = new THREE.Group();
      const sy = this.getTerrainHeightAt(sp.x, sp.z);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 1.55), new THREE.MeshStandardMaterial({ color: '#f97316' }));
      body.position.y = 0.35;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshStandardMaterial({ color: '#fde68a' }));
      head.position.set(0, 0.55, 0.85);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.2, 0.18), helpSignMat);
      sign.position.set(0, 3.1, 0);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.35, 38, 10, 1, true), beaconMat);
      beacon.position.y = 19;
      ig.add(body, head, sign, beacon);
      ig.position.set(sp.x, sy, sp.z);
      this.group.add(ig);
      this.injuredSkiers.push({ idx, group: ig, pos: new THREE.Vector3(sp.x, sy, sp.z), active: true, respawnTimer: 0 });
    });
  }

  _buildSlalomAndJumps() {
    const redMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 });
    const blueMat = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4 });
    const flagYellow = new THREE.MeshBasicMaterial({ color: '#facc15' });

    // 18 Slalom Racing Gates zigzagging cleanly down the center alpine run!
    for (let i = 0; i < 18; i++) {
      const gz = 55 + i * 36;
      const gx = Math.sin(i * 0.85) * 16;
      const gy = this.getTerrainHeightAt(gx, gz);
      const isRed = i % 2 === 0;
      const mat = isRed ? redMat : blueMat;
      const g = new THREE.Group();
      [-5.2, 5.2].forEach((ox) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.8, 8), mat);
        pole.position.set(ox, 1.9, 0);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.12), mat);
        flag.position.set(ox + (ox < 0 ? 0.55 : -0.55), 3.3, 0);
        g.add(pole, flag);
      });
      const banner = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.32, 0.16), flagYellow);
      banner.position.set(0, 3.85, 0);
      g.add(banner);
      g.position.set(gx, gy, gz);
      this.group.add(g);
      this.slalomGates.push({ x: gx, y: gy, z: gz, cooldown: 0 });
    }

    // Highlight markers on the 4 Pro Ski Jump Ramps!
    const jumpSignMat = new THREE.MeshBasicMaterial({ map: createSkiSignTex('⛷️🚀 SKI JUMP! +150 🪙', '#7c2d12', '#fde047') });
    for (const jr of this.jumpRamps) {
      const topY = this.getTerrainHeightAt(jr.x, jr.zEnd);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(jr.halfW * 2, 0.35, 1.2), flagYellow);
      lip.position.set(jr.x, topY + 0.1, jr.zEnd);
      const jSign = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.6, 0.2), jumpSignMat);
      jSign.position.set(jr.x + 10.5, topY + 2.8, jr.zEnd);
      this.group.add(lip, jSign);
    }
  }

  _buildChairlift() {
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.35 });
    const chairRed = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 });
    const chairBlue = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4 });
    const liftX = -44;

    // Steel Pylons running the entire 700m mountain length
    for (let z = 25; z <= 725; z += 70) {
      const y = this.getTerrainHeightAt(liftX, z);
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 13, 8), steelMat);
      pylon.position.set(liftX, y + 6.5, z);
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 0.55), steelMat);
      crossbar.position.set(liftX, y + 12.6, z);
      this.group.add(pylon, crossbar);
    }

    // 14 Animated Moving Chairlift Seats gliding continuously up & down!
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), steelMat);
      hanger.position.y = -1.2;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 1.1), i % 2 === 0 ? chairRed : chairBlue);
      seat.position.y = -2.4;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 0.18), i % 2 === 0 ? chairRed : chairBlue);
      back.position.set(0, -1.9, -0.5);
      cg.add(hanger, seat, back);
      this.group.add(cg);
      this.liftChairs.push({
        group: cg,
        t: i / 14,
        side: i % 2 === 0 ? -2.6 : 2.6,
        dir: i % 2 === 0 ? -1 : 1,
      });
    }
  }

  _buildNpcSkiersAndTrees() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 });
    const pineMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });

    // Dense Alpine Pine Trees lining both flanks of the ski run!
    for (let i = 0; i < 110; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tx = side * (62 + ((i * 19) % 45));
      const tz = -10 + (i / 110) * 780;
      const ty = this.getTerrainHeightAt(tx, tz);
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 3.2, 6), trunkMat);
      trunk.position.y = 1.6;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 6.2, 7), pineMat);
      c1.position.y = 5.4;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.0, 7), snowCapMat);
      c2.position.y = 8.4;
      tree.add(trunk, c1, c2);
      tree.position.set(tx, ty, tz);
      this.group.add(tree);
    }

    // 10 Lively NPC Skiers carving down the mountain slopes alongside Sans!
    const jacketColors = ['#ef4444', '#3b82f6', '#facc15', '#10b981', '#ec4899', '#a855f7', '#f97316', '#06b6d4'];
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 });
    const skiMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35 });
    for (let i = 0; i < 10; i++) {
      const sg = new THREE.Group();
      sg.scale.setScalar(1.3);
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.68, 0.3),
        new THREE.MeshStandardMaterial({ color: jacketColors[i % jacketColors.length], roughness: 0.55 })
      );
      torso.position.y = 1.05;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat);
      head.position.y = 1.6;
      const skiL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.95), skiMat);
      skiL.position.set(-0.2, 0.06, 0.15);
      const skiR = skiL.clone();
      skiR.position.x = 0.2;
      sg.add(torso, head, skiL, skiR);
      this.group.add(sg);
      this.npcSkiers.push({
        group: sg,
        baseX: -26 + (i % 5) * 14,
        z: 40 + i * 68,
        speed: 14 + (i % 4) * 3.5,
        phase: i * 1.1,
      });
    }
  }

  _buildSnowfall() {
    const count = 420;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 140;
      pos[i * 3 + 1] = Math.random() * 55;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.55, transparent: true, opacity: 0.85 });
    this.snowParticles = new THREE.Points(geo, mat);
    this.snowPositions = pos;
    this.group.add(this.snowParticles);
  }

  _buildPortal() {
    const portal = createPortalGate({
      color: '#38bdf8',
      labelKr: '🏘️ 마을/서울 복귀 포털',
      labelEn: 'RETURN PORTAL',
    });
    const pg = portal.group || portal;
    pg.position.copy(this.portalPos);
    this.group.add(pg);
    this.portalGate = portal;
  }

  _buildSamples() {
    this.samples = [
      {
        t: 0,
        pos: this.summitSpawnPos.clone(),
        point: this.summitSpawnPos.clone(),
        tangent: new THREE.Vector3(0, 0, 1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        height: 148.2,
        arenaHalf: this.arenaHalf,
        dist: 0,
      },
    ];
  }

  getClosestRoadSample(worldPos) {
    const x = worldPos ? worldPos.x : 0;
    const z = worldPos ? worldPos.z : 6;
    const y = this.getTerrainHeightAt(x, z);
    return {
      t: 0,
      pos: new THREE.Vector3(x, y, z),
      point: new THREE.Vector3(x, y, z),
      tangent: new THREE.Vector3(0, 0, 1),
      right: new THREE.Vector3(1, 0, 0),
      normal: new THREE.Vector3(0, 1, 0),
      height: y,
      arenaHalf: this.arenaHalf,
      dist: 0,
    };
  }

  setVisible(vis) {
    this.group.visible = !!vis;
  }

  setTimeOfDay(mode) {
    if (mode === 'night') {
      this.skyMat.color.set('#0b1120');
      this.ambientLight.intensity = 0.55;
      this.sunLight.intensity = 0.7;
    } else if (mode === 'sunset') {
      this.skyMat.color.set('#fb923c');
      this.ambientLight.intensity = 0.78;
      this.sunLight.intensity = 1.25;
    } else {
      this.skyMat.color.set('#7dd3fc');
      this.ambientLight.intensity = 0.92;
      this.sunLight.intensity = 1.48;
    }
  }

  checkSkiEvents(playerPos, isSkiingOnFoot = false) {
    if (!playerPos) return null;
    if (this._liftCooldown <= 0 && Math.hypot(playerPos.x - this.baseLiftPos.x, playerPos.z - this.baseLiftPos.z) < 10.5) {
      this._liftCooldown = 5.0;
      return {
        type: 'lift_top',
        targetPos: this.summitSpawnPos.clone(),
        reward: 120,
        msg: '🚡⬆️ 스키 리프트를 타고 정상 스키장으로 단숨에 올라왔습니다!! +120 🪙',
      };
    }

    for (const g of this.slalomGates) {
      if (g.cooldown > 0) continue;
      if (Math.abs(playerPos.z - g.z) < 4.5 && Math.abs(playerPos.x - g.x) < 6.2) {
        g.cooldown = 8.0;
        return {
          type: 'gate',
          reward: 80,
          msg: isSkiingOnFoot
            ? '⛷️🚩 스키 슬라롬 게이트 통과!! 멋진 카빙!! +80 🪙'
            : '🚩 스키 슬라롬 게이트 통과!! +80 🪙',
        };
      }
    }

    for (const jr of this.jumpRamps) {
      if (jr.cooldown > 0) continue;
      if (Math.abs(playerPos.x - jr.x) < jr.halfW && Math.abs(playerPos.z - jr.zEnd) < 4.5) {
        jr.cooldown = 7.0;
        return {
          type: 'jump',
          reward: 150,
          launchVy: isSkiingOnFoot ? 19.5 : 14.0,
          msg: '⛷️🚀 스키 점프대 대도약!! 하늘을 날아오릅니다!! +150 🪙',
        };
      }
    }

    return null;
  }

  checkSkiRescue(playerPos, isDrivingVehicle = true) {
    if (!playerPos) return null;
    // Pick up an injured skier on the ski slope (especially with Off-Road Rail Cube Car!)
    if (!this.carryingPatient && isDrivingVehicle) {
      for (const inj of this.injuredSkiers) {
        if (!inj.active) continue;
        if (Math.hypot(playerPos.x - inj.pos.x, playerPos.z - inj.pos.z) < 8.5) {
          inj.active = false;
          inj.group.visible = false;
          this.carryingPatient = inj;
          return {
            type: 'pickup',
            reward: 0,
            msg: '🚑🆘 부상당한 스키어를 레일 큐브카에 태웠습니다!! 아래쪽 스키장 병원(🏥 초록 링)으로 이송하세요!',
          };
        }
      }
    }
    // Deliver injured skier to the Ski Resort Hospital drop-off bay!
    if (this.carryingPatient) {
      const dropX = this.hospitalPos.x;
      const dropZ = this.hospitalPos.z - 11.5;
      if (Math.hypot(playerPos.x - dropX, playerPos.z - dropZ) < 11.5) {
        const done = this.carryingPatient;
        this.carryingPatient = null;
        done.respawnTimer = 10.0;
        return {
          type: 'dropoff',
          reward: 250,
          msg: '🏥🎉 부상당한 스키어를 스키장 병원에 안전하게 이송했습니다!! +250 🪙',
        };
      }
    }
    return null;
  }

  update(dt, elapsed, playerPos) {
    if (!this.group.visible) return;
    if (this._liftCooldown > 0) this._liftCooldown = Math.max(0, this._liftCooldown - dt);
    for (const g of this.slalomGates) if (g.cooldown > 0) g.cooldown = Math.max(0, g.cooldown - dt);
    for (const jr of this.jumpRamps) if (jr.cooldown > 0) jr.cooldown = Math.max(0, jr.cooldown - dt);
    for (const inj of this.injuredSkiers) {
      if (!inj.active && inj !== this.carryingPatient && inj.respawnTimer > 0) {
        inj.respawnTimer -= dt;
        if (inj.respawnTimer <= 0) {
          inj.active = true;
          inj.group.visible = true;
        }
      }
    }

    if (this.skyDome && playerPos) {
      this.skyDome.position.set(playerPos.x, playerPos.y, playerPos.z);
    }

    // Animate Chairlift seats gliding along the cable!
    for (const lc of this.liftChairs) {
      lc.t = (lc.t + lc.dir * dt * 0.032 + 1) % 1;
      const z = 25 + lc.t * 700;
      const x = -44 + lc.side;
      const y = this.getTerrainHeightAt(-44, z) + 12.2;
      lc.group.position.set(x, y, z);
    }

    // Animate 10 NPC Skiers carving smoothly down the slope!
    for (const sk of this.npcSkiers) {
      sk.z += sk.speed * dt;
      if (sk.z > 725) sk.z = 35;
      const carveX = sk.baseX + Math.sin(elapsed * 2.1 + sk.phase) * 7.5;
      const y = this.getTerrainHeightAt(carveX, sk.z);
      sk.group.position.set(carveX, y, sk.z);
      const lean = Math.cos(elapsed * 2.1 + sk.phase) * 0.32;
      sk.group.rotation.set(0.18, lean * 0.85, -lean);
    }

    // Animate gentle 3D Snowfall around the player!
    if (this.snowParticles && this.snowPositions && playerPos) {
      this.snowParticles.position.set(playerPos.x, playerPos.y - 12, playerPos.z);
      const attr = this.snowParticles.geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        let sy = attr.getY(i) - dt * 5.2;
        if (sy < 0) sy = 55;
        attr.setY(i, sy);
      }
      attr.needsUpdate = true;
    }
  }
}

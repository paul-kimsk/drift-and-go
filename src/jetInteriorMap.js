import * as THREE from 'three';

/**
 * Walkable 3D Luxury VIP Private Jet Interior Map (👑 나만의 개인 전용기 실내!)
 * Includes:
 * - 🧑‍✈️ Panoramic Cockpit (조종석)
 * - 🍸 Marble Mini-Bar & Espresso Galley (미니바)
 * - 🛋️ VIP Lounge Sofas, Walnut Dining Table & 65" Wall TV (라운지 — 100% 나만의 프라이빗 공간!)
 * - 🛏️ Cozy Private Master Bedroom with King Bed & Bedside Lamps (침실 — [6]+[7] 잠자기!)
 * - 🛁 Luxury Marble Vanity Lavatory (화장실)
 */
export class JetInteriorMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isJetInterior = true;
    this.halfW = 2.6;
    this.halfL = 9.0;
    this.arenaHalfSize = 9.0;
    this.halfRoad = 2.6;
    this.totalLength = 18;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.15, 2.0),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '👑 내 전용기 VIP 실내 라운지',
        zoneSub: 'PRIVATE JET CABIN • [I] 또는 [F] 조종석 복귀',
        routeNo: 'VIP',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.tvMat = null;
    this.cloudMeshes = [];
    this.exitDoorPos = new THREE.Vector3(-2.1, 0.15, 4.4);
    this.bedPos = new THREE.Vector3(0, 0.15, -6.5);

    this.ambientLight = null;
    this.interiorLight1 = null;
    this.interiorLight2 = null;
    this.interiorLight3 = null;

    this._buildCabin();
    this.setVisible(false);
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
    if (this.interiorLight1) this.interiorLight1.visible = visible;
    if (this.interiorLight2) this.interiorLight2.visible = visible;
    if (this.interiorLight3) this.interiorLight3.visible = visible;
  }

  setTimeOfDay() {
    this.scene.fog = new THREE.FogExp2('#0f172a', 0.006);
  }

  getClosestRoadSample(worldPos) {
    let zoneName = '🛋️ 전용기 VIP 라운지 · 다이닝 & 시네마';
    let zoneSub = 'VIP LOUNGE • [I] / [F] 조종석으로 돌아가기';
    if (worldPos.z < -3.4) {
      zoneName = '🛏️ 전용기 프라이빗 침실 · [6+7] 침대에서 잠자기!';
      zoneSub = 'MASTER BEDROOM • COZY LUXURY SUITE';
    } else if (worldPos.z > 5.8) {
      zoneName = '🧑‍✈️ 전용기 조종석 콕핏';
      zoneSub = 'JET COCKPIT • [I] / [F] 직접 조종하기';
    } else if (worldPos.z > 3.2) {
      zoneName = '🍸 전용기 럭셔리 미니바 & 출입문';
      zoneSub = 'MINI BAR & GALLEY • [I] 밖으로 나가기';
    }

    worldPos.x = THREE.MathUtils.clamp(worldPos.x, -this.halfW + 0.35, this.halfW - 0.35);
    worldPos.z = THREE.MathUtils.clamp(worldPos.z, -this.halfL + 0.55, this.halfL - 0.55);

    return {
      t: 0,
      center: new THREE.Vector3(worldPos.x, 0, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: 0.15,
      lateral: 0,
      zoneName,
      zoneSub,
      routeNo: 'VIP',
      activeExit: null,
      arenaHalf: 9.0,
    };
  }

  _buildCabin() {
    // Warm Royal Luxury Aviation Cabin Lighting!
    this.ambientLight = new THREE.AmbientLight('#fef9c3', 0.95);
    this.scene.add(this.ambientLight);
    this.interiorLight1 = new THREE.PointLight('#fde68a', 2.4, 18);
    this.interiorLight1.position.set(0, 3.0, 5.2);
    this.scene.add(this.interiorLight1);
    this.interiorLight2 = new THREE.PointLight('#fffbeb', 2.6, 20);
    this.interiorLight2.position.set(0, 3.0, 0.0);
    this.scene.add(this.interiorLight2);
    this.interiorLight3 = new THREE.PointLight('#fed7aa', 2.4, 18);
    this.interiorLight3.position.set(0, 2.8, -6.2);
    this.scene.add(this.interiorLight3);

    const carpetMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.88 });
    const runnerGold = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.45, metalness: 0.35 });
    const wallCream = new THREE.MeshStandardMaterial({ color: '#f8f5ef', roughness: 0.55 });
    const walnutWood = new THREE.MeshStandardMaterial({ color: '#5c2d16', roughness: 0.45, metalness: 0.15 });
    const leatherCream = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.6 });
    const navySilk = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.72 });
    const pillowWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.25, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.2 });
    const skyGlassMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const ledStripMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    // Plush Royal Carpet Floor + Golden Center Aisle Runner
    const floor = new THREE.Mesh(new THREE.BoxGeometry(this.halfW * 2, 0.3, this.halfL * 2), carpetMat);
    floor.position.set(0, 0, 0);
    this.group.add(floor);
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(1.1, this.halfL * 1.85), runnerGold);
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.set(0, 0.16, 0);
    this.group.add(aisle);

    // Cream Luxury Cabin Walls, Curved Upper Trim & Ceiling with Gold LED Strips!
    const wallH = 3.2;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallH, this.halfL * 2), wallCream);
    leftWall.position.set(-this.halfW, wallH / 2 + 0.15, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallH, this.halfL * 2), wallCream);
    rightWall.position.set(this.halfW, wallH / 2 + 0.15, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(this.halfW * 2, wallH, 0.18), walnutWood);
    backWall.position.set(0, wallH / 2 + 0.15, -this.halfL);
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(this.halfW * 2, wallH, 0.18), walnutWood);
    frontWall.position.set(0, wallH / 2 + 0.15, this.halfL);
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(this.halfW * 2, 0.2, this.halfL * 2), wallCream);
    ceiling.position.set(0, wallH + 0.15, 0);
    this.group.add(leftWall, rightWall, backWall, frontWall, ceiling);

    // Warm Golden LED Ceiling Cove Strips & Walnut Side Wainscoting!
    [-1.4, 1.4].forEach((lx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, this.halfL * 1.85), ledStripMat);
      strip.position.set(lx, wallH + 0.02, 0);
      this.group.add(strip);
    });
    [-this.halfW + 0.12, this.halfW - 0.12].forEach((wx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, this.halfL * 1.95), walnutWood);
      panel.position.set(wx, 0.62, 0);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, this.halfL * 1.95), goldMat);
      goldTrim.position.set(wx, 1.12, 0);
      this.group.add(panel, goldTrim);
    });

    // 7 Panoramic Glowing Oval Aviation Sky Windows on BOTH sides (looking out at sky & drifting clouds!)
    for (let wz = -7.2; wz <= 5.4; wz += 2.1) {
      [-1, 1].forEach((side) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 1.15), goldMat);
        frame.position.set(side * (this.halfW - 0.11), 1.85, wz);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.98), skyGlassMat);
        glass.position.set(side * (this.halfW - 0.12), 1.85, wz);
        // Fluffy cloud puff inside window view!
        const cloud = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.42), pillowWhite);
        cloud.position.set(side * (this.halfW - 0.13), 1.72 + (wz % 2) * 0.08, wz);
        this.cloudMeshes.push({ mesh: cloud, baseZ: wz, phase: wz * 0.7 + side });
        this.group.add(frame, glass, cloud);
      });
    }

    // ==================== 1. 🧑‍✈️ FRONT COCKPIT (z: +6.2 .. +8.8) ====================
    const dash = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 }));
    dash.position.set(0, 0.65, 8.3);
    const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.35, 0.12), skyGlassMat);
    cockpitGlass.position.set(0, 1.85, 8.84);
    const radarScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.48), new THREE.MeshBasicMaterial({ color: '#22c55e' }));
    radarScreen.position.set(0, 1.15, 7.82);
    radarScreen.rotation.y = Math.PI;
    this.group.add(dash, cockpitGlass, radarScreen);
    [-1.05, 1.05].forEach((px) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 0.8), leatherCream);
      seat.position.set(px, 0.55, 7.25);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.1, 0.22), leatherCream);
      back.position.set(px, 1.05, 6.88);
      const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 14), goldMat);
      yoke.position.set(px, 1.08, 7.75);
      this.group.add(seat, back, yoke);
    });

    // ==================== 2. 🍸 MARBLE MINI-BAR & EXIT DOOR (z: +3.5 .. +5.8) ====================
    const barCounter = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 2.3), marbleMat);
    barCounter.position.set(1.85, 0.62, 4.6);
    const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.48, 0.42), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7 }));
    espresso.position.set(1.9, 1.34, 4.2);
    const drinkFridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 1.1, 0.7),
      new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.5 })
    );
    drinkFridge.position.set(2.05, 1.65, 5.2);
    this.group.add(barCounter, espresso, drinkFridge);

    // Glowing Cabin Exit Door (Left Forward)
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 1.1), goldMat);
    exitDoor.position.set(-this.halfW + 0.12, 1.3, 4.4);
    const exitRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 20),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    exitRing.rotation.x = -Math.PI / 2;
    exitRing.position.set(-1.95, 0.17, 4.4);
    this.group.add(exitDoor, exitRing);

    // ==================== 3. 🛋️ VIP LUXURY LOUNGE, DINING & 65" TV (z: -2.4 .. +3.2) ====================
    const addClubChair = (cx, cz, faceDir) => {
      const g = new THREE.Group();
      g.position.set(cx, 0.15, cz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35, 0.95), leatherCream);
      base.position.y = 0.25;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.24), leatherCream);
      back.position.set(0, 0.75, -0.38 * faceDir);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.92), walnutWood);
      armL.position.set(-0.46, 0.45, 0);
      const armR = armL.clone();
      armR.position.x = 0.46;
      g.add(base, back, armL, armR);
      this.group.add(g);
    };
    // 4 Executive Club Chairs + Dining Tables on Left & Right!
    addClubChair(-1.65, 2.1, -1);
    addClubChair(-1.65, -0.5, 1);
    addClubChair(1.65, 2.1, -1);
    addClubChair(1.65, -0.5, 1);

    [-1.65, 1.65].forEach((tx) => {
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 1.35), walnutWood);
      tbl.position.set(tx, 0.78, 0.8);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.62, 10), goldMat);
      leg.position.set(tx, 0.46, 0.8);
      const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.18, 8), goldMat);
      cup1.position.set(tx - 0.2, 0.9, 0.6);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.04, 12), pillowWhite);
      plate.position.set(tx + 0.15, 0.84, 0.95);
      this.group.add(tbl, leg, cup1, plate);
    });

    // 100% Private VIP Cabin — zero strangers/passengers inside your own plane!

    // Partial Luxury Walnut Bulkhead Archway separating Lounge & Private Bedroom + 65" Wall TV!
    [-1.85, 1.85].forEach((bx) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(1.5, wallH, 0.18), walnutWood);
      divider.position.set(bx, wallH / 2 + 0.15, -3.1);
      this.group.add(divider);
    });
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.1), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
    tvFrame.position.set(-1.85, 1.85, -2.96);
    this.tvMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.72), this.tvMat);
    tvScreen.position.set(-1.85, 1.85, -2.9);
    this.group.add(tvFrame, tvScreen);

    // ==================== 4. 🛏️ COZY PRIVATE MASTER BEDROOM (z: -8.8 .. -3.4) ====================
    // Plush Bedroom Rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.4), new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.92 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.17, -6.2);
    this.group.add(rug);

    // King-Size VIP Bed with Gold Headboard, Navy Silk Duvet & Fluffy Pillows!
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 2.8), walnutWood);
    bedFrame.position.set(0, 0.38, -7.25);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.32, 2.65), pillowWhite);
    mattress.position.set(0, 0.72, -7.25);
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.22, 1.85), navySilk);
    duvet.position.set(0, 0.84, -6.85);
    const goldThrow = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 0.42), goldMat);
    goldThrow.position.set(0, 0.96, -6.25);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.45, 0.16), goldMat);
    headboard.position.set(0, 1.25, -8.65);
    [-0.58, 0.58].forEach((px) => {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.48), pillowWhite);
      pillow.position.set(px, 0.96, -8.15);
      this.group.add(pillow);
    });
    // Warm Gold Bedside Nightstands + Lamps on BOTH sides!
    [-1.85, 1.85].forEach((nx) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.65), walnutWood);
      stand.position.set(nx, 0.48, -8.2);
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.26, 8), goldMat);
      lampBase.position.set(nx, 0.94, -8.2);
      const lampShade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.22, 0.28, 10),
        new THREE.MeshBasicMaterial({ color: '#fef08a' })
      );
      lampShade.position.set(nx, 1.18, -8.2);
      this.group.add(stand, lampBase, lampShade);
    });
    // Glowing Bed Rest Ring right at foot of the bed ([6+7] Sleep!)
    const bedRing = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.66, 20),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
    );
    bedRing.rotation.x = -Math.PI / 2;
    bedRing.position.set(0, 0.18, -5.2);
    this.group.add(bedFrame, mattress, duvet, goldThrow, headboard, bedRing);

    // ==================== 5. 🛁 PRIVATE MARBLE VANITY CORNER (x: +1.8, z: -4.2) ====================
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 1.25), marbleMat);
    vanity.position.set(2.05, 0.6, -4.3);
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.95, 0.95),
      new THREE.MeshStandardMaterial({ color: '#e0f2fe', metalness: 0.95, roughness: 0.05 })
    );
    mirror.position.set(2.44, 1.65, -4.3);
    this.group.add(vanity, mirror);
  }

  update(dt, elapsed) {
    if (this.tvMat) {
      const hue = (elapsed * 0.08) % 1;
      this.tvMat.color.setHSL(hue, 0.72, 0.62);
    }
    for (const c of this.cloudMeshes) {
      c.mesh.position.z = c.baseZ + Math.sin(elapsed * 1.4 + c.phase) * 0.16;
    }
  }
}

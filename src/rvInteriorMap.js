import * as THREE from 'three';

/**
 * Walkable 3D Camping RV Interior Map (🚐 캠핑카 RV 내부 실내 맵!)
 * Walk inside as Sans: Cockpit, Lounge Sofa & Table, 55" Wall TV,
 * Kitchenette, Cozy Master Bed in the rear, and Glowing Exit Door!
 */
export class RVInteriorMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isRVInterior = true;
    this.halfW = 2.45;  // Spacious 4.9m wide walkable RV interior
    this.halfL = 6.2;   // 12.4m long luxury motorhome cabin!
    this.arenaHalfSize = 6.0;
    this.halfRoad = 2.45;
    this.totalLength = 12;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.15, 2.2),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🚐 럭셔리 캠핑카 RV 실내',
        zoneSub: 'RV INTERIOR • WALK AROUND • [I] EXIT OUTSIDE',
        routeNo: 'RV',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.tvMat = null;
    this.exitDoorPos = new THREE.Vector3(-1.95, 0.15, 2.3);
    this.bedPos = new THREE.Vector3(0, 0.15, -4.4);

    this.ambientLight = null;
    this.interiorLight1 = null;
    this.interiorLight2 = null;

    this._buildInteriorRoom();
    this.setVisible(false);
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
    if (this.interiorLight1) this.interiorLight1.visible = visible;
    if (this.interiorLight2) this.interiorLight2.visible = visible;
  }

  setTimeOfDay() {
    this.scene.fog = new THREE.FogExp2('#1e1b2e', 0.008);
  }

  getClosestRoadSample(worldPos) {
    let zoneName = '🚐 캠핑카 RV 실내 · 거실 라운지';
    let zoneSub = 'RV INTERIOR • [I] 밖으로 나가기';
    if (worldPos.z < -2.6) {
      zoneName = '🛏️ 캠핑카 침실 · 침대에서 휴식 가능!';
      zoneSub = 'MASTER BED • FULL REST & RELAX';
    } else if (worldPos.z > 3.2) {
      zoneName = '🛞 캠핑카 운전석 콕핏';
      zoneSub = 'RV COCKPIT • PANORAMIC VIEW';
    } else if (Math.hypot(worldPos.x - this.exitDoorPos.x, worldPos.z - this.exitDoorPos.z) < 1.8) {
      zoneName = '🚪 캠핑카 출입문 · [I] 밖으로 나가기';
      zoneSub = 'EXIT DOOR • PRESS [I] TO LEAVE RV';
    }

    // Clamp cleanly inside the RV walls!
    worldPos.x = THREE.MathUtils.clamp(worldPos.x, -this.halfW + 0.45, this.halfW - 0.45);
    worldPos.z = THREE.MathUtils.clamp(worldPos.z, -this.halfL + 0.6, this.halfL - 0.6);

    return {
      t: 0,
      center: new THREE.Vector3(worldPos.x, 0, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: 0.15,
      lateral: 0,
      zoneName,
      zoneSub,
      routeNo: 'RV',
      activeExit: null,
      arenaHalf: 6.0,
    };
  }

  _buildInteriorRoom() {
    // Warm Cozy Cabin Lighting!
    this.ambientLight = new THREE.AmbientLight('#fef3c7', 0.9);
    this.scene.add(this.ambientLight);
    this.interiorLight1 = new THREE.PointLight('#fde68a', 2.6, 18);
    this.interiorLight1.position.set(0, 3.0, 2.2);
    this.scene.add(this.interiorLight1);
    this.interiorLight2 = new THREE.PointLight('#fed7aa', 2.4, 18);
    this.interiorLight2.position.set(0, 3.0, -3.2);
    this.scene.add(this.interiorLight2);

    const woodFloorMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.65 });
    const wallMat = new THREE.MeshStandardMaterial({ color: '#f5f0e6', roughness: 0.72 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.8 });
    const woodCabMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.55 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.75 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.8 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.75,
    });

    const W = this.halfW * 2;
    const L = this.halfL * 2;
    const H = 3.4;

    // Warm Hardwood Floor + Ceiling Strip Lights + Walls
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.3, L), woodFloorMat);
    floor.position.set(0, 0, 0);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.25, L), ceilMat);
    ceil.position.set(0, H, 0);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.22, H, L), wallMat);
    wallL.position.set(-this.halfW, H / 2, 0);
    const wallR = wallL.clone();
    wallR.position.x = this.halfW;
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.22), wallMat);
    wallBack.position.set(0, H / 2, -this.halfL);
    const wallFront = new THREE.Mesh(new THREE.BoxGeometry(W, 1.2, 0.22), wallMat);
    wallFront.position.set(0, 0.6, this.halfL);
    const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(W - 0.5, 2.0, 0.14), glassMat);
    frontWindshield.position.set(0, 2.2, this.halfL);

    // Side Panoramic Cabin Windows
    [-1, 1].forEach((s) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 4.2), glassMat);
      win.position.set(s * (this.halfW - 0.1), 2.0, -0.4);
      this.group.add(win);
    });

    // Ceiling LED Accent Light Strips
    [-0.9, 0.9].forEach((lx) => {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.08, L - 2),
        new THREE.MeshBasicMaterial({ color: '#fef08a' })
      );
      strip.position.set(lx, H - 0.16, 0);
      this.group.add(strip);
    });

    // 1. FRONT DRIVER COCKPIT (Captain Chairs + Glowing Steering Dashboard!)
    const dash = new THREE.Mesh(new THREE.BoxGeometry(W - 0.8, 0.85, 0.75), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
    dash.position.set(0, 0.75, this.halfL - 0.6);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 16), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
    wheel.position.set(-0.9, 1.2, this.halfL - 1.0);
    wheel.rotation.x = 0.4;
    [-0.9, 0.9].forEach((cx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.2, 0.85), sofaMat);
      seat.position.set(cx, 0.75, this.halfL - 1.65);
      this.group.add(seat);
    });

    // 2. COZY LIVING LOUNGE (Plush Sofa + Wooden Dinette Table + Glowing 55" Wall TV!)
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 3.2), sofaMat);
    sofaBase.position.set(this.halfW - 0.68, 0.44, 0.6);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 3.2), cushionMat);
    sofaBack.position.set(this.halfW - 0.24, 0.96, 0.6);
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.12, 1.5), woodCabMat);
    table.position.set(this.halfW - 1.55, 0.82, 0.6);
    const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.7, 8), new THREE.MeshStandardMaterial({ color: '#cbd5e1' }));
    tableLeg.position.set(this.halfW - 1.55, 0.45, 0.6);

    // Glowing Wall TV opposite the Sofa!
    this.tvMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.5,
    });
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 1.95), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
    tvFrame.position.set(-this.halfW + 0.18, 2.05, 0.1);
    const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.98, 1.78), this.tvMat);
    tvScreen.position.set(-this.halfW + 0.2, 2.05, 0.1);

    // 3. COMPACT RV KITCHENETTE (Counter, Sink, Glowing Stove & Fridge!)
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.95, 2.6), woodCabMat);
    counter.position.set(-this.halfW + 0.6, 0.62, -1.6);
    const stove = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.85), new THREE.MeshStandardMaterial({ color: '#111827', emissive: '#ef4444', emissiveIntensity: 0.7 }));
    stove.position.set(-this.halfW + 0.6, 1.12, -1.1);
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.95), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.6, roughness: 0.25 }));
    fridge.position.set(-this.halfW + 0.6, 1.22, -3.2);

    // 4. COZY MASTER QUEEN BED IN THE BACK!
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 2.45), woodCabMat);
    bedFrame.position.set(0.35, 0.42, -4.7);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.34, 2.3), pillowMat);
    mattress.position.set(0.35, 0.85, -4.7);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.38, 1.55), blanketMat);
    blanket.position.set(0.35, 0.88, -4.35);
    [-0.45, 1.15].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.52), pillowMat);
      pil.position.set(px, 1.12, -5.42);
      this.group.add(pil);
    });

    // 5. GLOWING EXIT DOOR (🚪 밖으로 나가기) on Left Front Wall!
    const exitDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.25, 1.25),
      new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 1.5 })
    );
    exitDoor.position.set(-this.halfW + 0.14, 1.28, 2.3);

    this.group.add(
      floor,
      ceil,
      wallL,
      wallR,
      wallBack,
      wallFront,
      frontWindshield,
      dash,
      wheel,
      sofaBase,
      sofaBack,
      table,
      tableLeg,
      tvFrame,
      tvScreen,
      counter,
      stove,
      fridge,
      bedFrame,
      mattress,
      blanket,
      exitDoor
    );
  }

  update(dt, elapsed) {
    if (this.tvMat) {
      const hue = (elapsed * 0.08) % 1;
      this.tvMat.emissive.setHSL(hue, 0.7, 0.45);
    }
  }
}

import * as THREE from 'three';

/**
 * 🤖 3D Tactical EOD Bomb Disposal Robot (폭탄 제거 로봇)
 * Deployed from the Pickup Truck via [8]+[9]+[0] simultaneously!
 * - Controlled with Arrow Keys (↑ ↓ ← →) when Robot Screen ([S]) is active
 * - 5 Articulated Robotic Arm Joints:
 *   [B] Turret Base Rotation (베이스 회전)
 *   [V] Lower Shoulder Boom (하부 붐)
 *   [C] Upper Elbow Forearm (팔꿈치 관절)
 *   [X] Wrist Pitch & Inspection Cam (손목 관절)
 *   [G] Twin Mechanical Claw Gripper + Bomb Defusal (집게 클로 & 폭탄 해체!)
 */
export class BombDisposalRobot {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.visible = false;
    scene.add(this.root);

    this.deployed = false;
    this.pos = new THREE.Vector3();
    this.yaw = 0;

    // 5 Joint angles + ping-pong sweep directions for intuitive 1-key articulation
    this.turretYaw = 0;
    this.shoulderPitch = -0.35;
    this.shoulderDir = -1;
    this.elbowPitch = 0.65;
    this.elbowDir = 1;
    this.wristPitch = 0.25;
    this.wristDir = 1;
    this.clawOpen = 0.35; // 0.05 (closed grip) .. 0.45 (wide open)
    this.clawDir = -1;

    this.wheels = [];
    this.beaconLight = null;
    this.beaconMesh = null;
    this.defuseLaser = null;

    // Ticking 3D Practice Bomb Target spawned nearby on deployment!
    this.bombGroup = new THREE.Group();
    this.bombGroup.visible = false;
    scene.add(this.bombGroup);
    this.bombPos = new THREE.Vector3();
    this.bombActive = false;
    this.bombDefused = false;
    this.bombGrabbed = false;
    this.bombLoadedInTruck = false;
    this.missionComplete = false;
    this._prevKeyG = false;
    this.bombLedMat = null;
    this.defuseProgress = 0;

    // Glowing green drop-off target beacon around the Pickup Truck bed when carrying the bomb!
    this.truckDropRing = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.95, 28),
      new THREE.MeshBasicMaterial({ color: '#22c55e', side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    this.truckDropRing.rotation.x = -Math.PI / 2;
    this.truckDropRing.visible = false;
    scene.add(this.truckDropRing);

    this._buildRobotMesh();
    this._buildBombMesh();
  }

  _buildRobotMesh() {
    const darkMetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.32 });
    const tacticalGray = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.65, roughness: 0.38 });
    const hazardYellow = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#a16207',
      emissiveIntensity: 0.25,
      metalness: 0.35,
      roughness: 0.4,
    });
    const rubberMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.22 });
    const ledWhite = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
    const ledGreen = new THREE.MeshBasicMaterial({ color: '#22c55e' });
    const ledAmber = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#f59e0b',
      emissiveIntensity: 2.2,
    });

    // 1. Armored Lower Chassis & Dual Rugged Caterpillar Track Pods
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 1.55), darkMetal);
    chassis.position.set(0, 0.44, 0);
    chassis.castShadow = true;
    this.root.add(chassis);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 1.38), hazardYellow);
    topPlate.position.set(0, 0.65, -0.02);
    this.root.add(topPlate);

    // Front Floodlights + Rear Radio Antenna + Warning Beacon
    [-0.36, 0.36].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), ledWhite);
      hl.position.set(lx, 0.48, 0.79);
      this.root.add(hl);
    });
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.95, 6), steelMat);
    antenna.position.set(-0.42, 1.12, -0.62);
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), ledGreen);
    antTip.position.set(-0.42, 1.62, -0.62);
    this.beaconMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 10), ledAmber);
    this.beaconMesh.position.set(0.38, 0.78, -0.55);
    this.beaconLight = new THREE.PointLight('#f59e0b', 3.5, 9);
    this.beaconLight.position.set(0.38, 0.98, -0.55);
    this.root.add(antenna, antTip, this.beaconMesh, this.beaconLight);

    // Dual Side Caterpillar Tracks + 6 Spinning Drive Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.24, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    [-0.68, 0.68].forEach((sx) => {
      const trackShell = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 1.68), rubberMat);
      trackShell.position.set(sx, 0.25, 0);
      trackShell.castShadow = true;
      this.root.add(trackShell);
      [-0.58, 0, 0.58].forEach((wz) => {
        const w = new THREE.Mesh(wheelGeo, tacticalGray);
        w.position.set(sx, 0.24, wz);
        this.root.add(w);
        this.wheels.push(w);
      });
    });

    // 2. JOINT 1 [B]: Rotating Armored Base Turret
    this.turretPivot = new THREE.Group();
    this.turretPivot.position.set(0, 0.72, 0.12);
    const turretDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.28, 14), tacticalGray);
    turretDrum.position.y = 0.14;
    this.turretPivot.add(turretDrum);
    this.root.add(this.turretPivot);

    // 3. JOINT 2 [V]: Lower Shoulder Boom Arm
    this.shoulderPivot = new THREE.Group();
    this.shoulderPivot.position.set(0, 0.26, 0.04);
    const boomBar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 0.22), hazardYellow);
    boomBar.position.set(0, 0.56, 0);
    boomBar.castShadow = true;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), steelMat);
    piston.position.set(0, 0.48, 0.16);
    const sJointCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), darkMetal);
    sJointCap.rotation.z = Math.PI / 2;
    this.shoulderPivot.add(boomBar, piston, sJointCap);
    this.turretPivot.add(this.shoulderPivot);

    // 4. JOINT 3 [C]: Upper Elbow Forearm
    this.elbowPivot = new THREE.Group();
    this.elbowPivot.position.set(0, 1.12, 0);
    const eJointCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 12), darkMetal);
    eJointCap.rotation.z = Math.PI / 2;
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 1.08), tacticalGray);
    forearm.position.set(0, 0, 0.52);
    forearm.castShadow = true;
    const forearmStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.55), hazardYellow);
    forearmStripe.position.set(0, 0.08, 0.52);
    this.elbowPivot.add(eJointCap, forearm, forearmStripe);
    this.shoulderPivot.add(this.elbowPivot);

    // 5. JOINT 4 [X]: Wrist Pitch + EOD Inspection Camera Head
    this.wristPivot = new THREE.Group();
    this.wristPivot.position.set(0, 0, 1.06);
    const wristBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.24), darkMetal);
    const camHead = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), steelMat);
    camHead.rotation.x = Math.PI / 2;
    camHead.position.set(0, 0.18, 0.06);
    const camLens = new THREE.Mesh(new THREE.CircleGeometry(0.065, 10), ledGreen);
    camLens.position.set(0, 0.18, 0.145);
    this.wristPivot.add(wristBox, camHead, camLens);
    this.elbowPivot.add(this.wristPivot);

    // 6. JOINT 5 [G]: Twin Articulated Steel Pincer Claws + Defusal Laser
    this.clawPivotL = new THREE.Group();
    this.clawPivotL.position.set(-0.1, 0, 0.12);
    const jawL1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.34), steelMat);
    jawL1.position.set(-0.04, 0, 0.16);
    const jawL2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.22), hazardYellow);
    jawL2.position.set(0.03, 0, 0.37);
    jawL2.rotation.y = 0.45;
    this.clawPivotL.add(jawL1, jawL2);

    this.clawPivotR = new THREE.Group();
    this.clawPivotR.position.set(0.1, 0, 0.12);
    const jawR1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.34), steelMat);
    jawR1.position.set(0.04, 0, 0.16);
    const jawR2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.22), hazardYellow);
    jawR2.position.set(-0.03, 0, 0.37);
    jawR2.rotation.y = -0.45;
    this.clawPivotR.add(jawR1, jawR2);

    this.defuseLaser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.85 })
    );
    this.defuseLaser.rotation.x = Math.PI / 2;
    this.defuseLaser.position.set(0, 0, 0.78);
    this.defuseLaser.visible = false;

    this.clawTipNode = new THREE.Object3D();
    this.clawTipNode.position.set(0, 0, 0.42);
    this.wristPivot.add(this.clawPivotL, this.clawPivotR, this.defuseLaser, this.clawTipNode);

    this._syncJointTransforms();
  }

  _buildBombMesh() {
    const crateMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 });
    const c4Mat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.55 });
    const wireBlue = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.6 });
    const wireYellow = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.6 });
    this.bombLedMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.5 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.52, 0.76), crateMat);
    base.position.y = 0.26;
    base.castShadow = true;
    for (let i = -1; i <= 1; i++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.68, 10), c4Mat);
      stick.rotation.z = Math.PI / 2;
      stick.position.set(0, 0.6, i * 0.21);
      this.bombGroup.add(stick);
    }
    const wire1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 14, Math.PI), wireBlue);
    wire1.position.set(-0.18, 0.68, 0);
    const wire2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 14, Math.PI), wireYellow);
    wire2.position.set(0.18, 0.68, 0);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), this.bombLedMat);
    led.position.set(0, 0.85, 0);
    this.bombLight = new THREE.PointLight('#ef4444', 6, 14);
    this.bombLight.position.set(0, 1.1, 0);

    // Floating holographic warning ring around active bomb
    this.bombRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.45, 24),
      new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    this.bombRing.rotation.x = -Math.PI / 2;
    this.bombRing.position.y = 0.08;

    this.bombGroup.add(base, wire1, wire2, led, this.bombLight, this.bombRing);

    // 📦🛢️🚧🥇 4 Grabbable 3D World Objects deployed nearby so the EOD Robot can pick up other objects right away too!
    this.grabbableProps = [];
    this.grabbedObject = null;

    const crateGrp = new THREE.Group();
    const crateBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.95, 0.95),
      new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.55, metalness: 0.2 })
    );
    crateBox.position.y = 0.48;
    const crateTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.16, 1.0),
      new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.7, roughness: 0.25 })
    );
    crateTrim.position.y = 0.48;
    crateGrp.add(crateBox, crateTrim);
    crateGrp.visible = false;
    this.scene.add(crateGrp);
    this.grabbableProps.push({ mesh: crateGrp, label: '📦 황금 보급 상자', offset: { f: 7.5, r: -3.2 }, yOffset: 0.0 });

    const barrelGrp = new THREE.Group();
    const barrelBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.15, 14),
      new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.5, roughness: 0.35 })
    );
    barrelBody.position.y = 0.58;
    const barrelBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.44, 0.16, 14),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
    );
    barrelBand.position.y = 0.58;
    barrelGrp.add(barrelBody, barrelBand);
    barrelGrp.visible = false;
    this.scene.add(barrelGrp);
    this.grabbableProps.push({ mesh: barrelGrp, label: '🛢️ 빨간 드럼통', offset: { f: 5.2, r: 4.5 }, yOffset: 0.0 });

    const coneGrp = new THREE.Group();
    const coneBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.08, 0.68),
      new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.8 })
    );
    coneBase.position.y = 0.04;
    const coneTop = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.92, 12),
      new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.4 })
    );
    coneTop.position.y = 0.5;
    coneGrp.add(coneBase, coneTop);
    coneGrp.visible = false;
    this.scene.add(coneGrp);
    this.grabbableProps.push({ mesh: coneGrp, label: '🚧 안전 라바콘', offset: { f: 9.2, r: -1.8 }, yOffset: 0.0 });

    const goldGrp = new THREE.Group();
    const goldBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.34, 1.08),
      new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, metalness: 0.92, roughness: 0.15 })
    );
    goldBar.position.y = 0.17;
    goldGrp.add(goldBar);
    goldGrp.visible = false;
    this.scene.add(goldGrp);
    this.grabbableProps.push({ mesh: goldGrp, label: '🥇 황금 괴', offset: { f: 4.0, r: -4.2 }, yOffset: 0.0 });
  }

  deployFromTruck(truckPos, truckYaw, currentMap, truckType = 'pickup') {
    const fwd = new THREE.Vector3(Math.sin(truckYaw), 0, Math.cos(truckYaw));
    const right = new THREE.Vector3(Math.cos(truckYaw), 0, -Math.sin(truckYaw));

    // Spawn the EOD Robot cleanly behind the Cube Shotgun internal bay ramp OR beside the Pickup Truck bed!
    const sideOff = truckType === 'customcube' ? 0.0 : 3.2;
    const rearOff = truckType === 'customcube' ? -5.0 : -1.6;
    this.pos.copy(truckPos).addScaledVector(right, sideOff).addScaledVector(fwd, rearOff);
    const sample = currentMap ? currentMap.getClosestRoadSample(this.pos) : null;
    this.pos.y = sample ? sample.height : truckPos.y;
    this.yaw = truckYaw;

    this.deployed = true;
    this.root.visible = true;
    this.root.position.copy(this.pos);
    this.root.rotation.set(0, this.yaw, 0);

    // Also place an active 3D Ticking Bomb ~10m ahead for the robot to approach & defuse!
    this.bombPos.copy(truckPos).addScaledVector(fwd, 11.5).addScaledVector(right, 2.2);
    const bSample = currentMap ? currentMap.getClosestRoadSample(this.bombPos) : null;
    this.bombPos.y = bSample ? bSample.height : truckPos.y;
    this.bombGroup.position.copy(this.bombPos);
    this.bombGroup.visible = true;
    this.bombActive = true;
    this.bombDefused = false;
    this.bombGrabbed = false;
    this.bombLoadedInTruck = false;
    this.missionComplete = false;
    this.defuseProgress = 0;
    this.bombRing.visible = true;
    this.truckDropRing.visible = false;
    this.bombLedMat.color.set('#ef4444');
    this.bombLedMat.emissive.set('#ff1e42');
    this.bombRing.material.color.set('#ef4444');
    this.bombLight.color.set('#ef4444');
    this.grabbedObject = null;

    // Position the 4 nearby grabbable objects cleanly on the ground around the mission zone!
    if (this.grabbableProps) {
      for (const prop of this.grabbableProps) {
        const pPos = truckPos.clone().addScaledVector(fwd, prop.offset.f).addScaledVector(right, prop.offset.r);
        const ps = currentMap ? currentMap.getClosestRoadSample(pPos) : null;
        pPos.y = ps ? ps.height : truckPos.y;
        prop.mesh.position.copy(pPos);
        prop.mesh.rotation.set(0, truckYaw, 0);
        prop.mesh.visible = true;
      }
    }

    this._syncJointTransforms();
  }

  recall() {
    this.deployed = false;
    this.root.visible = false;
    this.bombGroup.visible = false;
    this.truckDropRing.visible = false;
    this.bombActive = false;
    this.bombGrabbed = false;
    this.bombLoadedInTruck = false;
    this.grabbedObject = null;
    if (this.grabbableProps) {
      for (const prop of this.grabbableProps) prop.mesh.visible = false;
    }
  }

  _syncJointTransforms() {
    if (this.turretPivot) this.turretPivot.rotation.y = this.turretYaw;
    if (this.shoulderPivot) this.shoulderPivot.rotation.x = this.shoulderPitch;
    if (this.elbowPivot) this.elbowPivot.rotation.x = this.elbowPitch;
    if (this.wristPivot) this.wristPivot.rotation.x = this.wristPitch;
    if (this.clawPivotL) this.clawPivotL.rotation.y = -this.clawOpen;
    if (this.clawPivotR) this.clawPivotR.rotation.y = this.clawOpen;
  }

  getClawWorldPos() {
    this.root.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    if (this.clawTipNode) this.clawTipNode.getWorldPosition(v);
    else v.copy(this.pos);
    return v;
  }

  /**
   * Step robot tracked driving (Arrow keys) & 5-joint manipulation (B, V, C, X, G)!
   */
  update(dt, elapsed, robotInput, isControlled, currentMap, truckPos = null, truckYaw = 0, truckType = 'pickup') {
    const res = {
      bombDefusedNow: false,
      bombGrabbedNow: false,
      bombReleasedNow: false,
      missionCompletedNow: false,
      bombDist: 999,
      truckDist: 999,
    };
    if (!this.deployed) return res;

    // Blinking warning beacon on robot + ticking bomb red LED
    const pulse = Math.sin(elapsed * 9) > 0 ? 1 : 0.2;
    if (this.beaconLight) this.beaconLight.intensity = 1.5 + pulse * 3.5;

    if (this.bombActive) {
      if (this.bombDefused) {
        this.bombLight.intensity = 3.0;
      } else {
        const fastPulse = Math.sin(elapsed * 14) > 0 ? 1 : 0.05;
        this.bombLight.intensity = fastPulse * 8;
        this.bombLedMat.emissiveIntensity = 0.5 + fastPulse * 3.5;
        this.bombRing.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.12);
      }
    }

    if (isControlled && robotInput) {
      // 1. Tracked Driving with Arrow Keys (↑ ↓ ← →)
      const move = (robotInput.arrowUp ? 1 : 0) - (robotInput.arrowDown ? 1 : 0);
      const turn = (robotInput.arrowLeft ? 1 : 0) - (robotInput.arrowRight ? 1 : 0);

      this.yaw += turn * 2.15 * dt;
      if (Math.abs(move) > 0.01) {
        const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        this.pos.addScaledVector(fwd, move * 7.8 * dt);
      }

      // Spin caterpillar road wheels realistically!
      const wheelSpin = (move * 9 + turn * 4) * dt;
      for (const w of this.wheels) {
        w.rotation.x += wheelSpin;
      }

      // Keep robot grounded on current map terrain
      if (currentMap) {
        const sample = currentMap.getClosestRoadSample(this.pos);
        if (sample) this.pos.y = sample.height;
      }

      // 2. 5 Articulated Robotic Joints via [B], [V], [C], [X], [G]!
      // [B]: Turret Base Rotation (360° continuous)
      if (robotInput.keyB) {
        this.turretYaw += 1.65 * dt;
      }
      // [V]: Lower Shoulder Boom Pitch (sweeps smoothly between -0.95 and +0.65)
      if (robotInput.keyV) {
        this.shoulderPitch += this.shoulderDir * 1.25 * dt;
        if (this.shoulderPitch <= -0.95) {
          this.shoulderPitch = -0.95;
          this.shoulderDir = 1;
        } else if (this.shoulderPitch >= 0.65) {
          this.shoulderPitch = 0.65;
          this.shoulderDir = -1;
        }
      }
      // [C]: Upper Elbow Forearm Pitch (sweeps smoothly between -0.35 and +1.55)
      if (robotInput.keyC) {
        this.elbowPitch += this.elbowDir * 1.45 * dt;
        if (this.elbowPitch <= -0.35) {
          this.elbowPitch = -0.35;
          this.elbowDir = 1;
        } else if (this.elbowPitch >= 1.55) {
          this.elbowPitch = 1.55;
          this.elbowDir = -1;
        }
      }
      // [X]: Wrist Pitch & Camera Tilt (sweeps smoothly between -0.85 and +0.95)
      if (robotInput.keyX) {
        this.wristPitch += this.wristDir * 1.55 * dt;
        if (this.wristPitch <= -0.85) {
          this.wristPitch = -0.85;
          this.wristDir = 1;
        } else if (this.wristPitch >= 0.95) {
          this.wristPitch = 0.95;
          this.wristDir = -1;
        }
      }
      // [G]: Grab / Release Bomb OR ANY Nearby Object (Crates, Barrels, Cones, Gold Bars, Map Props, Cars!)
      const keyGNow = !!robotInput.keyG;
      const gJustPressed = keyGNow && !this._prevKeyG;
      this._prevKeyG = keyGNow;

      const clawNow = this.getClawWorldPos();
      const clawDist = this.bombActive ? clawNow.distanceTo(this.bombPos) : 999;
      const bodyDist = this.bombActive ? Math.hypot(this.pos.x - this.bombPos.x, this.pos.z - this.bombPos.z) : 999;
      const touchDist = Math.min(clawDist, bodyDist);

      if (gJustPressed) {
        if (this.grabbedObject) {
          // Release carried world object gently onto the ground!
          const obj = this.grabbedObject;
          const dropSample = currentMap ? currentMap.getClosestRoadSample(clawNow) : null;
          const dropY = dropSample ? dropSample.height : this.pos.y;
          if (obj.mesh) {
            obj.mesh.position.set(clawNow.x, dropY + (obj.yOffset || 0), clawNow.z);
          }
          if (obj.sourceRef && obj.sourceRef.pos) {
            obj.sourceRef.pos.set(clawNow.x, dropY, clawNow.z);
          }
          this.grabbedObject = null;
          this.clawOpen = 0.42;
          res.objectReleasedNow = obj.label;
        } else if (this.bombGrabbed && this.bombActive && !this.bombLoadedInTruck) {
          // Release bomb gently onto the ground at the claw's location!
          this.bombGrabbed = false;
          this.clawOpen = 0.42;
          const dropSample = currentMap ? currentMap.getClosestRoadSample(clawNow) : null;
          this.bombPos.set(clawNow.x, dropSample ? dropSample.height : this.pos.y, clawNow.z);
          this.bombGroup.position.copy(this.bombPos);
          this.bombRing.visible = true;
          res.bombReleasedNow = true;
        } else if (this.bombActive && !this.bombLoadedInTruck && touchDist < 3.8) {
          // INSTANT GRAB ticking bomb right into the robot's steel pincer claws!
          this.bombGrabbed = true;
          this.clawOpen = 0.04;
          this.bombRing.visible = false;
          res.bombGrabbedNow = true;
          if (!this.bombDefused) {
            this.bombDefused = true;
            this.defuseProgress = 1.0;
            this.bombLedMat.color.set('#22c55e');
            this.bombLedMat.emissive.set('#22c55e');
            this.bombRing.material.color.set('#22c55e');
            this.bombLight.color.set('#22c55e');
            res.bombDefusedNow = true;
          }
        } else {
          // Search for ANY nearby grabbable object (Extra Props, Map Destructibles, House Treasures, or Traffic Cars!)
          let best = null;
          let bestDist = 5.0;
          const tryCandidate = (mesh, label, sourceRef = null, yOffset = 0) => {
            if (!mesh || !mesh.visible) return;
            const wp = new THREE.Vector3();
            mesh.getWorldPosition(wp);
            const dClaw = wp.distanceTo(clawNow);
            const dBody = Math.hypot(wp.x - this.pos.x, wp.z - this.pos.z);
            const d = Math.min(dClaw, dBody);
            if (d < bestDist) {
              bestDist = d;
              best = { mesh, label, sourceRef, yOffset };
            }
          };

          if (this.grabbableProps) {
            for (const prop of this.grabbableProps) {
              tryCandidate(prop.mesh, prop.label, null, prop.yOffset || 0);
            }
          }
          if (currentMap && currentMap.destructibles) {
            for (const d of currentMap.destructibles) {
              if (!d.hit && d.mesh) tryCandidate(d.mesh, '🚧 도로 오브젝트', d, 0);
            }
          }
          if (currentMap && currentMap.pushables) {
            for (const p of currentMap.pushables) {
              if (p.mesh) tryCandidate(p.mesh, '💰 보물 뭉치', p, 0);
            }
          }
          if (currentMap && currentMap._overflowPieces) {
            for (const op of currentMap._overflowPieces) {
              if (op.mesh) tryCandidate(op.mesh, '💎 금괴·보석', op, 0);
            }
          }
          if (currentMap && currentMap.trafficCars) {
            for (const tc of currentMap.trafficCars) {
              if (tc.mesh && tc.type !== 'boat') tryCandidate(tc.mesh, '🚗 자동차', tc, 0.2);
            }
          }

          if (best) {
            this.grabbedObject = best;
            this.clawOpen = 0.06;
            res.objectGrabbedNow = best.label;
          }
        }
      }

      if (this.bombGrabbed || this.grabbedObject) {
        // Keep steel claws locked tightly around the carried bomb or grabbed object!
        this.clawOpen = 0.05;
        if (this.defuseLaser) this.defuseLaser.visible = false;
      } else if (keyGNow) {
        this.clawOpen += this.clawDir * 1.4 * dt;
        if (this.clawOpen <= 0.04) {
          this.clawOpen = 0.04;
          this.clawDir = 1;
        } else if (this.clawOpen >= 0.48) {
          this.clawOpen = 0.48;
          this.clawDir = -1;
        }
        if (this.defuseLaser) this.defuseLaser.visible = true;
      } else {
        if (this.defuseLaser) this.defuseLaser.visible = false;
      }

      this._syncJointTransforms();
    } else {
      this._prevKeyG = false;
      if (this.defuseLaser) this.defuseLaser.visible = false;
    }

    this.root.position.copy(this.pos);
    this.root.rotation.set(0, this.yaw, 0);

    // Sync any grabbed non-bomb world object directly inside the robot's steel pincer claws!
    if (this.grabbedObject && this.grabbedObject.mesh) {
      const tip = this.getClawWorldPos();
      const gy = Math.max(this.pos.y + 0.18, tip.y - 0.16);
      this.grabbedObject.mesh.position.set(tip.x, gy, tip.z);
      this.grabbedObject.mesh.rotation.y = this.yaw + this.turretYaw;
      if (this.grabbedObject.sourceRef) {
        const sr = this.grabbedObject.sourceRef;
        if (sr.pos) sr.pos.set(tip.x, gy, tip.z);
        if (sr.knockTimer !== undefined) {
          sr.knockTimer = 0.4;
          if (sr.knockVel) sr.knockVel.set(0, 0, 0);
        }
      }
    }

    // Sync carried bomb directly inside the robot's steel pincer claw OR inside the Pickup Truck Bed!
    if (this.bombActive) {
      if (truckPos) {
        res.truckDist = Math.hypot(this.pos.x - truckPos.x, this.pos.z - truckPos.z);
        this.truckDropRing.visible = this.bombGrabbed && !this.bombLoadedInTruck;
        if (this.truckDropRing.visible) {
          this.truckDropRing.position.set(truckPos.x, truckPos.y + 0.14, truckPos.z);
          this.truckDropRing.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.1);
        }
      }

      // Check delivery into the Truck Bed / Rear EOD Carrier (auto on arrival OR press [1] nearby!)
      const autoLoadDist = truckType === 'customcube' ? 5.6 : 4.6;
      const keyLoadDist = truckType === 'customcube' ? 8.6 : 7.8;
      if (
        this.bombGrabbed &&
        !this.bombLoadedInTruck &&
        truckPos &&
        (res.truckDist < autoLoadDist || (isControlled && robotInput && robotInput.key1 && res.truckDist < keyLoadDist))
      ) {
        this.bombGrabbed = false;
        this.bombLoadedInTruck = true;
        this.missionComplete = true;
        this.clawOpen = 0.42;
        this.bombRing.visible = false;
        this.truckDropRing.visible = false;
        this.bombLedMat.color.set('#22c55e');
        this.bombLedMat.emissive.set('#22c55e');
        this.bombLight.color.set('#22c55e');
        res.missionCompletedNow = true;
      }

      if (this.bombLoadedInTruck && truckPos) {
        // Ride securely inside the Pickup Truck bed OR RIGHT INSIDE the Cube Shotgun's internal EOD bay!
        const tFwd = new THREE.Vector3(Math.sin(truckYaw), 0, Math.cos(truckYaw));
        const bedRear = truckType === 'customcube' ? -1.55 : -1.55;
        const bedY = truckType === 'customcube' ? 1.38 : 1.18;
        this.bombPos.copy(truckPos).addScaledVector(tFwd, bedRear);
        this.bombPos.y = truckPos.y + bedY;
        this.bombGroup.position.copy(this.bombPos);
        this.bombGroup.rotation.y = truckYaw;
        res.bombDist = 0;
      } else if (this.bombGrabbed) {
        const tip = this.getClawWorldPos();
        this.bombPos.set(tip.x, Math.max(this.pos.y + 0.15, tip.y - 0.28), tip.z);
        this.bombGroup.position.copy(this.bombPos);
        this.bombGroup.rotation.y = this.yaw + this.turretYaw;
        res.bombDist = 0;
      } else {
        const tip = this.getClawWorldPos();
        const clawD = tip.distanceTo(this.bombPos);
        const bodyD = Math.hypot(this.pos.x - this.bombPos.x, this.pos.z - this.bombPos.z);
        res.bombDist = Math.min(clawD, bodyD);
      }
    }

    return res;
  }
}

import * as THREE from 'three';

function createThiefSignTex(text, bg = '#0f172a', fg = '#ef4444') {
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
 * 🦹‍♂️🖤 HYPER-REALISTIC TACTICAL POLICE PURSUIT & MULTI-THIEF SYSTEM
 * - Village-only Jet-Black Thief Cars (5 at NIGHT, 1 rare during DAY/SUNSET) that steal ONLY from NPCs (never the player!)
 * - Harder, faster evasive high-speed pursuits (28–36 m/s bursts, sharp jukes, brake lights, realistic 5s close-pursuit arrest)
 * - 2 Flashing Patrol Police Cars + 2 Animated Police Motorcycle Officers leaning into corners!
 * - Jet-Black Thief Getaway Airplane overhead & Jet-Black Thief Getaway Speedboat on river/ocean!
 * - 8-Wheel Cube Shotgun Monster Truck Surrender: shooting a thief makes them raise hands, run straight to the police & get arrested!
 */
export class ThiefChaseSystem {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);

    this.active = false;
    this.carsAllowed = false;
    this.boatAllowed = false;
    this.maxThieves = 5;
    this.activeCount = 5; // 5 at night, 1 in day/sunset
    this.caughtCount = 0;
    this.thieves = [];
    this.footThieves = [];
    this.museumThieves = [];
    this.museumGroup = null;
    this.museumExhibits = [];
    this.museumAlarms = [];
    this.bankGroup = null;
    this.bankVaultGold = [];
    this.bankAlarms = [];
    this.bankRobbers = [];
    this.policeStationGroup = null;
    this.policeStationPos = new THREE.Vector3();
    this.stationOfficers = [];
    this.playerHeistTimer = 0; // Police rush to crime scene & actively arrest player when caught!
    this.playerHeistOrigin = new THREE.Vector3();
    this.playerHeistNotified = false;
    this.playerArrestProgress = 0;
    this.playerWantedCooldown = 0;
    this.thiefCarArrestTimer = 0;
    this.mayorClearedTimer = 0;
    this.patrolCars = [];
    this.policeBikes = [];
    this.thiefPlane = null;
    this.thiefBoat = null;

    this._initSharedAssets();
    for (let i = 0; i < this.maxThieves; i++) {
      this.thieves.push(this._createThiefUnit(i));
    }
    this._buildFootPickpockets();
    this._buildGemMuseum();
    this._buildBankBuilding();
    this._buildPoliceStation();
    this._buildPatrolPoliceCars();
    this._buildPoliceMotorcycles();
    this._buildThiefAirplane();
    this._buildThiefSpeedboat();
    this._buildSkySmooshPress();
    this.setVisible(false);
  }

  _initSharedAssets() {
    this._mats = {
      jetBlack: new THREE.MeshPhysicalMaterial({ color: '#07090d', metalness: 0.65, roughness: 0.2, clearcoat: 0.95 }),
      darkTint: new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.9, roughness: 0.08 }),
      tireMat: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.88 }),
      redGlow: new THREE.MeshBasicMaterial({ color: '#ef4444' }),
      brakeBright: new THREE.MeshBasicMaterial({ color: '#ff2222' }),
      headWhite: new THREE.MeshBasicMaterial({ color: '#fef08a' }),
      skinMat: new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.7 }),
      whiteMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }),
      policeBlue: new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.55 }),
      chromeMat: new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.18 }),
      goldLootMat: new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.4, roughness: 0.35 }),
      victimShirt: new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.65 }),
      thiefSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('🦹‍♂️🚨 THIEF CAR! · 도둑!', '#090d16', '#ef4444') }),
      surrenderSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('🙌🚔 SURRENDER! · 자수!', '#052e16', '#4ade80') }),
      planeSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('✈️🚨 THIEF PLANE! · 도둑비행기', '#090d16', '#f97316') }),
      boatSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('🚤🚨 THIEF BOAT! · 도둑보트', '#090d16', '#38bdf8') }),
      footThiefSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('🦹‍♂️💰 STREET THIEF! · 소매치기', '#090d16', '#facc15') }),
      museumSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('💎🏛️ GEM MUSEUM · 보석 박물관', '#1e1b4b', '#38bdf8') }),
      gemHeistSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('💎🚨 GEM THIEF! · 보석 도둑!', '#090d16', '#f43f5e') }),
      bankSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('🏦💰 GRAND BANK · 은행', '#052e16', '#facc15') }),
      bankRobberSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('💰🚨 BANK ROBBER! · 은행 강도!', '#090d16', '#facc15') }),
      policeStationSignMat: new THREE.MeshBasicMaterial({ map: createThiefSignTex('🚓🏛️ POLICE STATION · 경찰서', '#0f172a', '#38bdf8') }),
    };
  }

  _createWalkingOfficerMesh() {
    const m = this._mats;
    const og = new THREE.Group();
    og.scale.setScalar(1.38);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), m.darkTint);
    legL.position.set(-0.12, 0.36, 0);
    const legR = legL.clone();
    legR.position.x = 0.12;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.28), m.policeBlue);
    torso.position.y = 1.06;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.05), m.goldLootMat);
    badge.position.set(0.12, 1.18, 0.16);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.14), m.policeBlue);
    armL.position.set(-0.33, 1.08, 0);
    const armR = armL.clone();
    armR.position.x = 0.33;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 8), m.skinMat);
    head.position.y = 1.6;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.14, 10), m.darkTint);
    cap.position.y = 1.79;
    const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.2), m.darkTint);
    capBrim.position.set(0, 1.74, 0.16);
    og.add(legL, legR, torso, badge, armL, armR, head, cap, capBrim);
    return { group: og, legL, legR, armL, armR };
  }

  _buildPoliceStation() {
    const m = this._mats;
    const sg = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 });
    const blueRoof = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.35 });
    const doorGlass = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.12 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(22, 9.0, 16), wallMat);
    base.position.set(0, 4.5, 0);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(23.5, 1.0, 17.5), blueRoof);
    roof.position.set(0, 9.5, 0);
    const doorOpening = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.2, 0.4), doorGlass);
    doorOpening.position.set(0, 2.1, 8.05);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(15.5, 2.8, 0.4), m.policeStationSignMat);
    sign.position.set(0, 11.4, 8.2);
    const beaconRed = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), m.redGlow);
    beaconRed.position.set(-7.5, 10.6, 8.0);
    const beaconBlue = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
    beaconBlue.position.set(7.5, 10.6, 8.0);
    sg.add(base, roof, doorOpening, sign, beaconRed, beaconBlue);

    this.policeStationGroup = sg;
    this.policeStationPos = new THREE.Vector3(0, 0.22, -78);
    sg.position.copy(this.policeStationPos);
    this.root.add(sg);

    // 3 Uniformed Police Officers walking right OUT of the Police Station doors & patrolling outside!
    for (let i = 0; i < 3; i++) {
      const off = this._createWalkingOfficerMesh();
      this.root.add(off.group);
      this.stationOfficers.push({
        idx: i,
        ...off,
        pos: new THREE.Vector3(),
        yaw: 0,
        phase: i * 2.2,
      });
    }
  }

  _buildBankBuilding() {
    const m = this._mats;
    const bg = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45, metalness: 0.1 });
    const greenMarble = new THREE.MeshStandardMaterial({ color: '#064e3b', roughness: 0.35, metalness: 0.2 });
    const vaultSteel = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.82, roughness: 0.24 });
    const goldBarMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.45, metalness: 0.78, roughness: 0.2 });
    const cashMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65 });

    // Mega Open-Front Grand Bank Palace (44m x 34m, 14m tall!) + Colossal Open Steel Vault!
    const floor = new THREE.Mesh(new THREE.BoxGeometry(44, 0.6, 34), stoneMat);
    floor.position.set(0, 0.3, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(44, 13.5, 1.2), stoneMat);
    backWall.position.set(0, 7.0, -16.4);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 13.5, 33), stoneMat);
    sideL.position.set(-21.4, 7.0, 0);
    const sideR = sideL.clone();
    sideR.position.x = 21.4;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(46.5, 1.6, 36.5), greenMarble);
    roof.position.set(0, 14.3, 0);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(47, 0.55, 37), goldBarMat);
    trim.position.set(0, 13.45, 0);

    [-19, -12, -5.5, 5.5, 12, 19].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.96, 13.2, 12), stoneMat);
      col.position.set(cx, 6.9, 16.0);
      bg.add(col);
    });

    // Colossal Swung-Open Circular Steel Bank Vault Door!
    const vaultFrame = new THREE.Mesh(new THREE.BoxGeometry(14.5, 8.2, 1.1), vaultSteel);
    vaultFrame.position.set(0, 4.6, -6.5);
    const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.72, 20), vaultSteel);
    vaultDoor.rotation.x = Math.PI / 2;
    vaultDoor.position.set(-7.6, 4.4, -3.4);
    vaultDoor.rotation.y = 0.88;
    const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.16, 8, 18), goldBarMat);
    vaultWheel.position.set(-7.2, 4.4, -2.95);
    vaultWheel.rotation.y = 0.88;

    // 18 Towering Piles of Shiny Gold Bars & Overflowing Green Cash Bundles all across the Mega Bank!
    for (let i = 0; i < 18; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const gx = -15.0 + col * 6.0;
      const gz = -12.5 + row * 7.8;
      const stack = new THREE.Group();
      // 3-tier pyramid of shiny Gold Bars!
      for (let tier = 0; tier < 3; tier++) {
        const count = 3 - tier;
        for (let b = 0; b < count; b++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.5, 0.75), goldBarMat);
          bar.position.set((b - (count - 1) * 0.5) * 1.15, 0.85 + tier * 0.52, -0.35);
          stack.add(bar);
        }
      }
      // Thick Green Cash Bundles stacked right beside the gold!
      for (let c = 0; c < 4; c++) {
        const cash = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 0.88), cashMat);
        cash.position.set((c % 2 === 0 ? -0.8 : 0.8), 0.78 + Math.floor(c / 2) * 0.38, 0.95);
        cash.rotation.y = (c - 1.5) * 0.14;
        stack.add(cash);
      }
      stack.position.set(gx, 0, gz);
      bg.add(stack);
      this.bankVaultGold.push({ localPos: new THREE.Vector3(gx, 0.6, gz), mesh: stack });
    }

    const sign = new THREE.Mesh(new THREE.BoxGeometry(24.0, 4.0, 0.5), m.bankSignMat);
    sign.position.set(0, 17.2, 16.2);
    bg.add(floor, backWall, sideL, sideR, roof, trim, vaultFrame, vaultDoor, vaultWheel, sign);

    [-18, 18].forEach((ax) => {
      const aMat = new THREE.MeshBasicMaterial({ color: '#450a0a' });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), aMat);
      bulb.position.set(ax, 15.8, 16.0);
      bg.add(bulb);
      this.bankAlarms.push(aMat);
    });

    // 3 Live Bank Robbers visibly rushing into the Mega Bank Vault & snatching huge Gold & Money Bags!
    for (let i = 0; i < 3; i++) {
      const br = new THREE.Group();
      br.scale.setScalar(1.45);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.74, 0.18), m.jetBlack);
      legL.position.set(-0.12, 0.37, 0);
      const legR = legL.clone();
      legR.position.x = 0.12;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.28), m.jetBlack);
      torso.position.y = 1.08;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.3), m.whiteMat);
      stripe.position.y = 1.15;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.14), m.jetBlack);
      armL.position.set(-0.33, 1.14, 0);
      const armR = armL.clone();
      armR.position.x = 0.33;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), m.skinMat);
      head.position.y = 1.62;
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.25), m.jetBlack);
      mask.position.set(0, 1.65, 0.08);
      const goldBag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), m.goldLootMat);
      goldBag.position.set(0, 2.08, 0.22);
      goldBag.visible = false;
      const badge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.12), m.bankRobberSignMat);
      badge.position.set(0, 2.7, 0);
      br.add(legL, legR, torso, stripe, armL, armR, head, mask, goldBag, badge);
      this.root.add(br);

      this.bankRobbers.push({
        idx: i,
        group: br,
        legL,
        legR,
        armL,
        armR,
        goldBag,
        pos: new THREE.Vector3(),
        yaw: 0,
        targetStackIdx: i * 3,
        blindTimer: 0,
        state: 'entering', // 'entering' | 'snatching' | 'escaping' | 'surrendering' | 'caught'
        stateTimer: 1.5,
      });
    }

    this.bankGroup = bg;
    this.bankPos = new THREE.Vector3(48, 0.22, -46);
    bg.position.copy(this.bankPos);
    this.root.add(bg);
  }

  _buildGemMuseum() {
    const m = this._mats;
    const mg = new THREE.Group();
    const marbleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.1 });
    const goldTrim = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.75, roughness: 0.22 });
    const carpetMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.15 });
    const pedMat = new THREE.MeshStandardMaterial({ color: '#1e1b4b', roughness: 0.45 });
    const laserMat = new THREE.MeshBasicMaterial({ color: '#ff1e42', transparent: true, opacity: 0.72 });

    // Grand Marble Floor & Red VIP Carpet Steps (Open-Front Walk-In / Drive-Up Pavilion so you can watch thieves stealing gems!)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.5, 22), marbleMat);
    floor.position.set(0, 0.25, 0);
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(8, 0.56, 23.5), carpetMat);
    carpet.position.set(0, 0.26, 1.5);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 9.5, 1.0), marbleMat);
    backWall.position.set(0, 5.0, -10.5);
    const sideWallL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 9.5, 21), marbleMat);
    sideWallL.position.set(-13.5, 5.0, 0);
    const sideWallR = sideWallL.clone();
    sideWallR.position.x = 13.5;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(30, 1.1, 24), marbleMat);
    roof.position.set(0, 10.2, 0);
    const goldCornice = new THREE.Mesh(new THREE.BoxGeometry(30.4, 0.45, 24.4), goldTrim);
    goldCornice.position.set(0, 9.55, 0);

    // Classical Front Marble Columns
    [-12, -6.5, 6.5, 12].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 9.3, 12), marbleMat);
      col.position.set(cx, 5.0, 10.2);
      mg.add(col);
    });

    // Huge Glowing GEM MUSEUM Marquee Sign
    const sign = new THREE.Mesh(new THREE.BoxGeometry(16, 3.0, 0.4), m.museumSignMat);
    sign.position.set(0, 12.2, 10.4);
    mg.add(floor, carpet, backWall, sideWallL, sideWallR, roof, goldCornice, sign);

    // Rooftop Red Alarm Beacons (flash intensely whenever a thief grabs a gem!)
    [-11, 11].forEach((ax) => {
      const aMat = new THREE.MeshBasicMaterial({ color: '#450a0a' });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 10), aMat);
      bulb.position.set(ax, 11.4, 10.2);
      mg.add(bulb);
      this.museumAlarms.push(aMat);
    });

    // 6 Giant Sparkling Gem Display Cases (Diamond, Ruby, Emerald, Sapphire, Amethyst & Golden Crown!)
    const gemConfigs = [
      { x: -8.5, z: -5.5, color: '#38bdf8', emissive: '#0284c7', name: 'Giant Blue Diamond' },
      { x: 0, z: -6.2, color: '#f43f5e', emissive: '#be123c', name: 'Royal Crimson Ruby' },
      { x: 8.5, z: -5.5, color: '#10b981', emissive: '#047857', name: 'Imperial Emerald' },
      { x: -8.5, z: 2.2, color: '#6366f1', emissive: '#4338ca', name: 'Star Sapphire' },
      { x: 8.5, z: 2.2, color: '#c084fc', emissive: '#7e22ce', name: 'Mystic Amethyst' },
      { x: 0, z: 0.8, color: '#facc15', emissive: '#ca8a04', name: 'Golden Crown Jewel' },
    ];
    gemConfigs.forEach((gc, idx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 2.4), pedMat);
      ped.position.set(gc.x, 1.25, gc.z);
      const pedGold = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.18, 2.55), goldTrim);
      pedGold.position.set(gc.x, 2.04, gc.z);
      const glassCase = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.4, 2.15), glassMat);
      glassCase.position.set(gc.x, 3.28, gc.z);
      const gemMat = new THREE.MeshStandardMaterial({
        color: gc.color,
        emissive: gc.emissive,
        emissiveIntensity: 0.75,
        metalness: 0.35,
        roughness: 0.12,
      });
      const gemMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.82, 0), gemMat);
      gemMesh.position.set(gc.x, 3.25, gc.z);
      mg.add(ped, pedGold, glassCase, gemMesh);
      this.museumExhibits.push({
        idx,
        localPos: new THREE.Vector3(gc.x, 0.5, gc.z),
        gemMesh,
        color: gc.color,
        name: gc.name,
        stolen: false,
      });
    });

    // Red Security Laser Beams crisscrossing above the gem cases!
    [-2.5, 4.8].forEach((lz) => {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 24, 6), laserMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, 3.6, lz);
      mg.add(beam);
    });

    // 2 Live Museum Gem Thieves visibly sneaking inside, grabbing sparkling gems & sprinting outside!
    for (let i = 0; i < 2; i++) {
      const mt = new THREE.Group();
      mt.scale.setScalar(1.45);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.74, 0.18), m.jetBlack);
      legL.position.set(-0.12, 0.37, 0);
      const legR = legL.clone();
      legR.position.x = 0.12;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.28), m.jetBlack);
      torso.position.y = 1.08;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.3), m.whiteMat);
      stripe.position.y = 1.15;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.14), m.jetBlack);
      armL.position.set(-0.33, 1.14, 0);
      const armR = armL.clone();
      armR.position.x = 0.33;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), m.skinMat);
      head.position.y = 1.62;
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.25), m.jetBlack);
      mask.position.set(0, 1.65, 0.08);
      const heldGemMat = new THREE.MeshStandardMaterial({
        color: i === 0 ? '#38bdf8' : '#f43f5e',
        emissive: i === 0 ? '#0284c7' : '#be123c',
        emissiveIntensity: 0.9,
        roughness: 0.1,
      });
      const heldGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), heldGemMat);
      heldGem.position.set(0, 2.08, 0.22);
      heldGem.visible = false;
      const badge = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.65, 0.12), m.gemHeistSignMat);
      badge.position.set(0, 2.7, 0);
      mt.add(legL, legR, torso, stripe, armL, armR, head, mask, heldGem, badge);
      this.root.add(mt);

      this.museumThieves.push({
        idx: i,
        group: mt,
        legL,
        legR,
        armL,
        armR,
        heldGem,
        heldGemMat,
        pos: new THREE.Vector3(),
        yaw: 0,
        targetExhibitIdx: i * 2,
        blindTimer: 0,
        state: 'sneaking', // 'sneaking' | 'grabbing' | 'escaping' | 'surrendering' | 'caught'
        stateTimer: 1.5,
      });
    }

    this.museumGroup = mg;
    this.museumPos = new THREE.Vector3(-48, 0.22, -46);
    mg.position.copy(this.museumPos);
    this.root.add(mg);
  }

  _buildFootPickpockets() {
    const m = this._mats;
    const shirtColors = ['#f43f5e', '#10b981', '#a855f7', '#f59e0b'];
    for (let i = 0; i < 4; i++) {
      const pairGroup = new THREE.Group();

      // Sneaky On-Foot Bandit Character (Steals ONLY from other NPCs — NEVER from the player!)
      const bandit = new THREE.Group();
      bandit.scale.setScalar(1.38);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), m.jetBlack);
      legL.position.set(-0.12, 0.36, 0);
      const legR = legL.clone();
      legR.position.x = 0.12;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.26), m.jetBlack);
      torso.position.y = 1.06;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.28), m.whiteMat);
      stripe.position.y = 1.12;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.52, 0.13), m.jetBlack);
      armL.position.set(-0.32, 1.1, 0);
      const armR = armL.clone();
      armR.position.x = 0.32;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 8), m.skinMat);
      head.position.y = 1.6;
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.11, 0.24), m.jetBlack);
      mask.position.set(0, 1.63, 0.08);
      const loot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), m.goldLootMat);
      loot.position.set(0.34, 1.1, -0.2);
      loot.visible = false;
      const badge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 0.12), m.footThiefSignMat);
      badge.position.set(0, 2.45, 0);
      bandit.add(legL, legR, torso, stripe, armL, armR, head, mask, loot, badge);

      // Innocent Strolling NPC Citizen Target
      const citizen = new THREE.Group();
      citizen.scale.setScalar(1.32);
      const cLegs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.22), m.darkTint);
      cLegs.position.y = 0.36;
      const cShirt = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.64, 0.25),
        new THREE.MeshStandardMaterial({ color: shirtColors[i % shirtColors.length], roughness: 0.65 })
      );
      cShirt.position.y = 1.05;
      const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 8), m.skinMat);
      cHead.position.y = 1.58;
      citizen.add(cLegs, cShirt, cHead);

      pairGroup.add(bandit, citizen);
      this.root.add(pairGroup);

      this.footThieves.push({
        idx: i,
        pairGroup,
        bandit,
        citizen,
        legL,
        legR,
        armL,
        armR,
        loot,
        pos: new THREE.Vector3(20 + i * 26, 0.22, 22 - i * 18),
        citPos: new THREE.Vector3(28 + i * 26, 0.22, 22 - i * 18),
        yaw: 0,
        blindTimer: 0,
        state: 'stalking', // 'stalking' | 'fleeing' | 'surrendering' | 'caught'
        stateTimer: 2.0 + i * 1.1,
      });
    }
  }

  _createThiefUnit(idx) {
    const m = this._mats;
    const unitGroup = new THREE.Group();

    // 1. Sleek Jet-BLACK High-Speed Getaway Car!
    const carGroup = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.76, 4.82), m.jetBlack);
    chassis.position.y = 0.72;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.64, 2.32), m.darkTint);
    cabin.position.set(0, 1.36, -0.25);
    const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.22, 1.58), m.jetBlack);
    hoodSlope.position.set(0, 1.11, 1.48);
    hoodSlope.rotation.x = 0.11;
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.1, 0.44), m.jetBlack);
    spoiler.position.set(0, 1.34, -2.24);
    const tailMat = new THREE.MeshBasicMaterial({ color: '#dc2626' });
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.18, 0.08), tailMat);
    tailBar.position.set(0, 0.82, -2.43);
    [-0.74, 0.74].forEach((hx) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.08), m.headWhite);
      h.position.set(hx, 0.8, 2.43);
      carGroup.add(h);
    });
    const wheels = [];
    [[-1.08, 1.44], [1.08, 1.44], [-1.08, -1.44], [1.08, -1.44]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 10), m.tireMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.42, wz);
      carGroup.add(w);
      wheels.push(w);
    });
    const thiefSign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 0.18), m.thiefSignMat);
    thiefSign.position.set(0, 3.35, 0);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide });
    // Wider visible arrest circle around each thief car!
    const catchRing = new THREE.Mesh(new THREE.RingGeometry(4.8, 5.7, 28), ringMat);
    catchRing.rotation.x = -Math.PI / 2;
    catchRing.position.y = 0.14;
    carGroup.add(chassis, cabin, hoodSlope, spoiler, tailBar, thiefSign, catchRing);
    unitGroup.add(carGroup);

    // 2. Masked Black-and-White Striped Thief NPC + Arms (for raising hands in surrender!) + Gold Loot Bag
    const thiefGroup = new THREE.Group();
    thiefGroup.scale.setScalar(1.42);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.75, 0.18), m.jetBlack);
    legL.position.set(-0.12, 0.38, 0);
    const legR = legL.clone();
    legR.position.x = 0.12;
    const torsoBlk = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), m.jetBlack);
    torsoBlk.position.y = 1.1;
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), m.whiteMat);
    stripe1.position.y = 1.22;
    const stripe2 = stripe1.clone();
    stripe2.position.y = 0.96;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), m.jetBlack);
    armL.position.set(-0.34, 1.16, 0);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), m.jetBlack);
    armR.position.set(0.34, 1.16, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), m.skinMat);
    head.position.y = 1.66;
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.26), m.jetBlack);
    mask.position.set(0, 1.69, 0.08);
    const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), m.jetBlack);
    beanie.position.y = 1.72;
    const lootBag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), m.goldLootMat);
    lootBag.position.set(0.36, 1.15, -0.22);
    lootBag.visible = false;
    const surrenderSign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.12), m.surrenderSignMat);
    surrenderSign.position.set(0, 2.55, 0);
    surrenderSign.visible = false;
    thiefGroup.add(legL, legR, torsoBlk, stripe1, stripe2, armL, armR, head, mask, beanie, lootBag, surrenderSign);
    thiefGroup.visible = false;
    unitGroup.add(thiefGroup);

    // 3. Innocent NPC Citizen Target (Thief ONLY steals from NPC citizens — NEVER from the player!)
    const victimGroup = new THREE.Group();
    victimGroup.scale.setScalar(1.3);
    const vLegs = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.74, 0.22), m.darkTint);
    vLegs.position.y = 0.37;
    const vTorso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.26), m.victimShirt);
    vTorso.position.y = 1.08;
    const vHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), m.skinMat);
    vHead.position.y = 1.62;
    victimGroup.add(vLegs, vTorso, vHead);
    victimGroup.visible = false;
    unitGroup.add(victimGroup);

    this.root.add(unitGroup);
    return {
      idx,
      unitGroup,
      carGroup,
      thiefGroup,
      victimGroup,
      lootBag,
      surrenderSign,
      thiefSign,
      tailMat,
      legL,
      legR,
      armL,
      armR,
      wheels,
      catchRing,
      ringMat,
      carPos: new THREE.Vector3(30 + idx * 24, 0.22, -40 - idx * 16),
      thiefPos: new THREE.Vector3(),
      victimPos: new THREE.Vector3(),
      carYaw: idx * 1.2,
      carSpeed: 24,
      jukePhase: idx * 1.7 + 0.5,
      smooshed: false,
      lootStolenByPlayer: false,
      blindTimer: 0,
      state: 'driving', // 'driving' | 'fleeing' | 'robbing' | 'surrendering' | 'caught'
      stateTimer: 2.2 + idx * 1.3,
      catchProgress: 0,
      lastCatchWholeSec: 0,
    };
  }

  _buildPatrolPoliceCars() {
    const bodyWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.35, roughness: 0.25 });
    const bodyBlack = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.45, roughness: 0.28 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.88 });
    const headWhite = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const tailRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });

    for (let i = 0; i < 2; i++) {
      const pg = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.72, 4.65), bodyBlack);
      base.position.y = 0.68;
      const doors = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.66, 2.05), bodyWhite);
      doors.position.set(0, 0.7, 0);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.64, 2.2), bodyWhite);
      cabin.position.set(0, 1.32, -0.2);
      const redMat = new THREE.MeshBasicMaterial({ color: '#ff1e1e' });
      const blueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });
      const barR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.32), redMat);
      barR.position.set(-0.34, 1.76, -0.15);
      const barB = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.32), blueMat);
      barB.position.set(0.34, 1.76, -0.15);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.08), tailRed);
      tail.position.set(0, 0.78, -2.34);
      [-0.7, 0.7].forEach((hx) => {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), headWhite);
        h.position.set(hx, 0.78, 2.34);
        pg.add(h);
      });
      const wheels = [];
      [[-1.06, 1.38], [1.06, 1.38], [-1.06, -1.38], [1.06, -1.38]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10), tireMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.4, wz);
        pg.add(w);
        wheels.push(w);
      });
      pg.add(base, doors, cabin, barR, barB, tail);
      this.root.add(pg);
      const carOfficer = this._createWalkingOfficerMesh();
      carOfficer.group.visible = false;
      this.root.add(carOfficer.group);
      this.patrolCars.push({
        group: pg,
        officer: carOfficer,
        officerOutTimer: 0,
        pos: new THREE.Vector3(-25 + i * 50, 0.22, -55 - i * 18),
        yaw: 0,
        redMat,
        blueMat,
        wheels,
        offsetAngle: i === 0 ? -0.55 : 0.55,
      });
    }
  }

  _buildPoliceMotorcycles() {
    const m = this._mats;
    const bodyWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.4, roughness: 0.22 });
    const bodyBlack = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.25 });

    for (let i = 0; i < 2; i++) {
      const outer = new THREE.Group();
      const leanGroup = new THREE.Group();
      outer.add(leanGroup);

      // Sleek Police Cruiser Motorcycle Frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 1.75), bodyBlack);
      frame.position.set(0, 0.64, 0);
      const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.65), bodyWhite);
      fairing.position.set(0, 0.96, 0.68);
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.45, 0.08), m.darkTint);
      windshield.position.set(0, 1.34, 0.78);
      windshield.rotation.x = -0.35;
      const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 6), m.chromeMat);
      handlebar.rotation.z = Math.PI / 2;
      handlebar.position.set(0, 1.12, 0.52);
      const sideBoxL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.58), bodyWhite);
      sideBoxL.position.set(-0.36, 0.68, -0.58);
      const sideBoxR = sideBoxL.clone();
      sideBoxR.position.x = 0.36;

      // Wheels
      const wheels = [];
      [0.82, -0.82].forEach((wz) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 12), m.tireMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(0, 0.36, wz);
        leanGroup.add(w);
        wheels.push(w);
      });

      // Flashing Red/Blue Front Lights + Rear Strobe Mast
      const redMat = new THREE.MeshBasicMaterial({ color: '#ff1e1e' });
      const blueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });
      const fRed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), redMat);
      fRed.position.set(-0.22, 1.0, 1.04);
      const fBlue = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), blueMat);
      fBlue.position.set(0.22, 1.0, 1.04);
      const strobePole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 6), m.chromeMat);
      strobePole.position.set(0, 1.25, -0.92);
      const strobeTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), blueMat);
      strobeTop.position.set(0, 1.72, -0.92);

      // Uniformed Police Officer Rider (Blue uniform + White Motorcycle Helmet + Black Visor!)
      const riderTorso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.28), m.policeBlue);
      riderTorso.position.set(0, 1.28, -0.14);
      riderTorso.rotation.x = 0.28;
      const riderArmL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.52, 0.13), m.policeBlue);
      riderArmL.position.set(-0.28, 1.24, 0.22);
      riderArmL.rotation.x = -1.1;
      const riderArmR = riderArmL.clone();
      riderArmR.position.x = 0.28;
      const riderLegL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.18), bodyBlack);
      riderLegL.position.set(-0.22, 0.72, -0.05);
      riderLegL.rotation.x = -0.35;
      const riderLegR = riderLegL.clone();
      riderLegR.position.x = 0.22;
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bodyWhite);
      helmet.position.set(0, 1.78, -0.04);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.22), m.darkTint);
      visor.position.set(0, 1.78, 0.12);

      leanGroup.add(
        frame, fairing, windshield, handlebar, sideBoxL, sideBoxR,
        fRed, fBlue, strobePole, strobeTop,
        riderTorso, riderArmL, riderArmR, riderLegL, riderLegR, helmet, visor
      );
      this.root.add(outer);

      this.policeBikes.push({
        group: outer,
        leanGroup,
        pos: new THREE.Vector3(i === 0 ? -14 : 14, 0.22, -48),
        yaw: 0,
        lean: 0,
        redMat,
        blueMat,
        wheels,
        offsetAngle: i === 0 ? -0.92 : 0.92,
      });
    }
  }

  _buildThiefAirplane() {
    const m = this._mats;
    const pg = new THREE.Group();

    // Sleek Jet-Black Bandit Escape Airplane!
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.42, 7.6, 10), m.jetBlack);
    fuselage.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.6, 10), m.jetBlack);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 4.55;
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 2.2), m.darkTint);
    cockpit.position.set(0, 0.65, 0.8);
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.16, 1.9), m.jetBlack);
    mainWing.position.set(0, 0.1, 0.4);
    const wingStripeL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 1.94), m.redGlow);
    wingStripeL.position.set(-4.3, 0.1, 0.4);
    const wingStripeR = wingStripeL.clone();
    wingStripeR.position.x = 4.3;
    const tailWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 1.1), m.jetBlack);
    tailWing.position.set(0, 0.2, -3.35);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 1.35), m.jetBlack);
    tailFin.position.set(0, 1.05, -3.3);
    const propGroup = new THREE.Group();
    propGroup.position.set(0, 0, 5.4);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 0.08), m.chromeMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.08), m.chromeMat);
    propGroup.add(blade1, blade2);

    const sign = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.45, 0.2), m.planeSignMat);
    sign.position.set(0, 3.0, 0);

    pg.add(fuselage, nose, cockpit, mainWing, wingStripeL, wingStripeR, tailWing, tailFin, propGroup, sign);
    this.root.add(pg);

    this.thiefPlane = {
      group: pg,
      propGroup,
      sign,
      pos: new THREE.Vector3(60, 30, -40),
      angle: 0,
      yaw: 0,
      catchProgress: 0,
      lastCatchWholeSec: 0,
      state: 'flying', // 'flying' | 'surrendering' | 'caught'
      stateTimer: 0,
    };
  }

  _buildThiefSpeedboat() {
    const m = this._mats;
    const bg = new THREE.Group();

    // Sleek Jet-Black Robber Getaway Speedboat + Masked Bandit Captain!
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.85, 6.2), m.jetBlack);
    hull.position.y = 0.42;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.4, 4), m.jetBlack);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.scale.set(1.28, 0.55, 1.0);
    bow.position.set(0, 0.45, 4.2);
    const redTrim = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.14, 5.8), m.redGlow);
    redTrim.position.set(0, 0.84, 0);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 1.2), m.darkTint);
    glass.position.set(0, 1.15, 0.9);
    glass.rotation.x = -0.35;
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5.2), new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.08, -5.4);

    // Masked Bandit Pilot standing at helm
    const captainTorso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.34), m.jetBlack);
    captainTorso.position.set(0, 1.38, -0.4);
    const captainStripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.15, 0.36), m.whiteMat);
    captainStripe.position.set(0, 1.46, -0.4);
    const captainHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), m.skinMat);
    captainHead.position.set(0, 1.98, -0.4);
    const captainMask = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.28), m.jetBlack);
    captainMask.position.set(0, 2.02, -0.28);

    const sign = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.2, 0.18), m.boatSignMat);
    sign.position.set(0, 3.6, 0);

    bg.add(hull, bow, redTrim, glass, wake, captainTorso, captainStripe, captainHead, captainMask, sign);
    this.root.add(bg);

    this.thiefBoat = {
      group: bg,
      sign,
      pos: new THREE.Vector3(0, -1.6, 40),
      yaw: 0,
      phase: 0,
      catchProgress: 0,
      lastCatchWholeSec: 0,
      state: 'boating', // 'boating' | 'surrendering' | 'caught'
      stateTimer: 0,
    };
  }

  _buildSkySmooshPress() {
    const pressGroup = new THREE.Group();
    const plateMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.45, roughness: 0.3 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.25 });
    const chromeMat = this._mats.chromeMat;
    const redGlow = this._mats.redGlow;

    // Massive Heavy Hydraulic Crushing Slab + Steel Piston!
    const plate = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 6.2), plateMat);
    plate.position.y = 0.58;
    const bottomPad = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.35, 6.35), darkSteel);
    bottomPad.position.y = 0.18;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 12.0, 12), chromeMat);
    piston.position.y = 7.1;
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 2.8), darkSteel);
    topCap.position.y = 13.0;
    [-1.95, 1.95].forEach((sx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.35, 6.1), redGlow);
      strip.position.set(sx, 0.72, 0);
      pressGroup.add(strip);
    });
    pressGroup.add(plate, bottomPad, piston, topCap);
    pressGroup.visible = false;
    this.root.add(pressGroup);

    this.smooshPress = {
      group: pressGroup,
      active: false,
      phase: 'idle', // 'drop' | 'hold' | 'lift'
      timer: 0,
      targetThief: null,
      pos: new THREE.Vector3(),
      groundY: 0.22,
    };
  }

  _forceThiefSurrender(th, smoosh = false) {
    if (!th || th.state === 'caught' || th.state === 'surrendering') return false;
    th.state = 'surrendering';
    th.stateTimer = 5.5;
    th.carSpeed = 0;
    th.catchProgress = 0;
    if (smoosh) {
      th.smooshed = true;
      th.carGroup.scale.set(1.26, 0.22, 1.14);
    }
    th.thiefPos.set(th.carPos.x + Math.cos(th.carYaw) * 2.5, th.carPos.y, th.carPos.z - Math.sin(th.carYaw) * 2.5);
    th.thiefGroup.position.copy(th.thiefPos);
    th.thiefGroup.visible = true;
    th.victimGroup.visible = false;
    th.lootBag.visible = false;
    th.surrenderSign.visible = true;
    th.armL.rotation.z = 2.75; // Both hands raised high!
    th.armR.rotation.z = -2.75;
    th.ringMat.color.set('#22c55e');
    return true;
  }

  /**
   * 🔨💥 [4] Drop the Giant Hydraulic Smoosh Press straight onto the nearest Black Thief Car to SMOOSH it flat!
   */
  triggerSkySmoosh(playerPos) {
    if (!this.active || !this.carsAllowed || !playerPos || !this.smooshPress) return null;
    let best = null;
    let bestD = 150;
    for (let ti = 0; ti < this.activeCount; ti++) {
      const th = this.thieves[ti];
      if (!th.unitGroup.visible || th.state === 'caught' || th.smooshed) continue;
      const d = Math.hypot(playerPos.x - th.carPos.x, playerPos.z - th.carPos.z);
      if (d < bestD) {
        bestD = d;
        best = th;
      }
    }
    if (!best) return null;

    this.smooshPress.active = true;
    this.smooshPress.phase = 'drop';
    this.smooshPress.timer = 0;
    this.smooshPress.targetThief = best;
    this.smooshPress.pos.copy(best.carPos);
    this.smooshPress.groundY = best.carPos.y;
    this.smooshPress.group.visible = true;
    this.smooshPress.group.position.set(best.carPos.x, best.carPos.y + 24, best.carPos.z);
    this.smooshPress.group.rotation.y = best.carYaw;
    return {
      type: 'smoosh_drop',
      pos: best.carPos.clone(),
      msg: '🔨💥 [4] 초대형 유압 스무시 프레스 투하!! 도둑 차를 납작하게 찌그러뜨립니다!!',
    };
  }

  /**
   * ⛓️🪚🔥 Slice / Crush Thief Cars, Thief Airplane & Thief Boats when touched by Synthwave or Flat Rail Synthwave!
   */
  sliceBySynthwave(sawPos, isChainsaw = false) {
    if (!this.active || !sawPos) return null;
    const carRad = isChainsaw ? 6.6 : 4.8;
    for (let ti = 0; ti < this.activeCount; ti++) {
      const th = this.thieves[ti];
      if (!th || !th.unitGroup.visible || th.state === 'caught') continue;
      const d = Math.hypot(sawPos.x - th.carPos.x, sawPos.z - th.carPos.z);
      if (d < carRad) {
        const hitPos = th.carPos.clone();
        th.state = 'caught';
        th.stateTimer = 8.5;
        th.smooshed = true;
        th.carGroup.visible = false;
        this.caughtCount += 1;
        return {
          type: 'thief_car_cut',
          pos: hitPos,
          color: '#111827',
          reward: 500,
          isPlane: false,
          msg: isChainsaw
            ? '⛓️🪚🔥 도둑 블랙 스포츠카를 은색 전기톱으로 두 동강 냈습니다!! (+500 🪙)'
            : '🪚🔥 도둑 블랙 스포츠카를 신스웨이브 톱날로 완파!! (+500 🪙)',
        };
      }
    }
    if (this.thiefPlane && this.thiefPlane.state === 'flying') {
      const dP = this.thiefPlane.pos.distanceTo(sawPos);
      if (dP < (isChainsaw ? 14.5 : 11.5)) {
        const hitPos = this.thiefPlane.pos.clone();
        this.thiefPlane.state = 'caught';
        this.thiefPlane.stateTimer = 9.0;
        if (this.thiefPlane.mesh) this.thiefPlane.mesh.visible = false;
        this.caughtCount += 1;
        return {
          type: 'thief_plane_cut',
          pos: hitPos,
          color: '#1e293b',
          reward: 800,
          isPlane: true,
          msg: '⛓️🪚✈️🔥 도둑 비행기까지 공중에서 두 동강 절단!! (+800 🪙)',
        };
      }
    }
    return null;
  }

  /**
   * ☢️🚔 Called when a Nuclear Missile from your Jet (or vehicle!) detonates!
   * Any thief hit by the nuke immediately surrenders and runs to the police to get arrested!
   */
  hitByNuke(impactPos, isMega = false) {
    if (!this.active || !impactPos) return null;
    const rad = isMega ? 78 : 58;
    let count = 0;
    let firstPos = null;

    if (this.carsAllowed) {
      for (let ti = 0; ti < this.activeCount; ti++) {
        const th = this.thieves[ti];
        if (!th.unitGroup.visible || th.state === 'caught' || th.state === 'surrendering') continue;
        const d = Math.hypot(impactPos.x - th.carPos.x, impactPos.z - th.carPos.z);
        if (d <= rad) {
          if (this._forceThiefSurrender(th, true)) {
            count++;
            if (!firstPos) firstPos = th.carPos.clone();
          }
        }
      }
      for (const ft of this.footThieves) {
        if (ft.state === 'caught' || ft.state === 'surrendering') continue;
        if (Math.hypot(impactPos.x - ft.pos.x, impactPos.z - ft.pos.z) <= rad) {
          ft.state = 'surrendering';
          ft.stateTimer = 4.5;
          ft.loot.visible = false;
          ft.armL.rotation.z = 2.75;
          ft.armR.rotation.z = -2.75;
          count++;
          if (!firstPos) firstPos = ft.pos.clone();
        }
      }
      for (const mt of this.museumThieves) {
        if (mt.state === 'caught' || mt.state === 'surrendering') continue;
        if (Math.hypot(impactPos.x - mt.pos.x, impactPos.z - mt.pos.z) <= rad) {
          mt.state = 'surrendering';
          mt.stateTimer = 4.5;
          mt.heldGem.visible = false;
          mt.armL.rotation.z = 2.75;
          mt.armR.rotation.z = -2.75;
          count++;
          if (!firstPos) firstPos = mt.pos.clone();
        }
      }
      for (const br of this.bankRobbers) {
        if (br.state === 'caught' || br.state === 'surrendering') continue;
        if (Math.hypot(impactPos.x - br.pos.x, impactPos.z - br.pos.z) <= rad) {
          br.state = 'surrendering';
          br.stateTimer = 4.5;
          br.goldBag.visible = false;
          br.armL.rotation.z = 2.75;
          br.armR.rotation.z = -2.75;
          count++;
          if (!firstPos) firstPos = br.pos.clone();
        }
      }

      if (this.thiefPlane && this.thiefPlane.state === 'flying') {
        const dP = Math.hypot(impactPos.x - this.thiefPlane.pos.x, impactPos.z - this.thiefPlane.pos.z);
        if (dP <= rad + 18) {
          this.thiefPlane.state = 'surrendering';
          this.thiefPlane.stateTimer = 3.0;
          count++;
          if (!firstPos) firstPos = this.thiefPlane.pos.clone();
        }
      }
    }

    if (this.boatAllowed && this.thiefBoat && this.thiefBoat.group.visible && this.thiefBoat.state === 'boating') {
      const dB = Math.hypot(impactPos.x - this.thiefBoat.pos.x, impactPos.z - this.thiefBoat.pos.z);
      if (dB <= rad) {
        this.thiefBoat.state = 'surrendering';
        this.thiefBoat.stateTimer = 2.6;
        count++;
        if (!firstPos) firstPos = this.thiefBoat.pos.clone();
      }
    }

    if (count > 0) {
      return {
        type: 'surrender',
        pos: firstPos || impactPos.clone(),
        msg: `☢️🙌🚓 핵미사일에 놀란 도둑 ${count}명이 차가 납작해진 채 스스로 경찰에게 달려가 자수합니다!!`,
      };
    }
    return null;
  }

  get carPos() {
    return this.thieves[0] ? this.thieves[0].carPos : new THREE.Vector3();
  }

  setVisible(vis, boatOnly = false) {
    this.active = !!vis;
    this.carsAllowed = !!vis && !boatOnly;
    this.boatAllowed = !!vis;
    this.root.visible = this.active;
  }

  _getNearestPolicePos(fromPos) {
    let best = null;
    let bestD = Infinity;
    for (const pc of this.patrolCars) {
      const d = pc.pos.distanceTo(fromPos);
      if (d < bestD) {
        bestD = d;
        best = pc.pos;
      }
    }
    for (const pb of this.policeBikes) {
      const d = pb.pos.distanceTo(fromPos);
      if (d < bestD) {
        bestD = d;
        best = pb.pos;
      }
    }
    return best || fromPos.clone().add(new THREE.Vector3(10, 0, 10));
  }

  /**
   * 🔫🚔 Called when the 8-Wheel Cube Shotgun Monster Truck shoots near a thief!
   * Forces the thief to immediately stop, raise their hands in surrender, run to the police & get arrested!
   */
  hitByShotgun(hitPos) {
    if (!this.active || !hitPos) return null;

    if (this.carsAllowed) {
      for (let ti = 0; ti < this.activeCount; ti++) {
        const th = this.thieves[ti];
        if (th.state === 'caught' || th.state === 'surrendering') continue;
        const dCar = Math.hypot(hitPos.x - th.carPos.x, hitPos.z - th.carPos.z);
        if (dCar <= 11.5) {
          this._forceThiefSurrender(th, false);
          return {
            type: 'surrender',
            pos: th.carPos.clone(),
            msg: '🔫🙌🚓 8륜 샷건 명중!! 도둑이 두 손을 들고 경찰에게 자수하러 뛰어갑니다!!',
          };
        }
      }

      for (const ft of this.footThieves) {
        if (ft.state === 'caught' || ft.state === 'surrendering') continue;
        if (Math.hypot(impactPos.x - ft.pos.x, impactPos.z - ft.pos.z) <= rad) {
          ft.state = 'surrendering';
          ft.stateTimer = 4.5;
          ft.loot.visible = false;
          ft.armL.rotation.z = 2.75;
          ft.armR.rotation.z = -2.75;
          count++;
          if (!firstPos) firstPos = ft.pos.clone();
        }
      }
      for (const mt of this.museumThieves) {
        if (mt.state === 'caught' || mt.state === 'surrendering') continue;
        if (Math.hypot(impactPos.x - mt.pos.x, impactPos.z - mt.pos.z) <= rad) {
          mt.state = 'surrendering';
          mt.stateTimer = 4.5;
          mt.heldGem.visible = false;
          mt.armL.rotation.z = 2.75;
          mt.armR.rotation.z = -2.75;
          count++;
          if (!firstPos) firstPos = mt.pos.clone();
        }
      }
      for (const br of this.bankRobbers) {
        if (br.state === 'caught' || br.state === 'surrendering') continue;
        if (Math.hypot(impactPos.x - br.pos.x, impactPos.z - br.pos.z) <= rad) {
          br.state = 'surrendering';
          br.stateTimer = 4.5;
          br.goldBag.visible = false;
          br.armL.rotation.z = 2.75;
          br.armR.rotation.z = -2.75;
          count++;
          if (!firstPos) firstPos = br.pos.clone();
        }
      }

      if (this.thiefPlane && this.thiefPlane.state === 'flying') {
        const dPlane = this.thiefPlane.pos.distanceTo(hitPos);
        if (dPlane <= 18.0) {
          this.thiefPlane.state = 'surrendering';
          this.thiefPlane.stateTimer = 3.2;
          return {
            type: 'surrender',
            pos: this.thiefPlane.pos.clone(),
            msg: '🔫✈️🚓 8륜 샷건 명중!! 도둑 비행기가 항복하고 경찰 쪽으로 착륙해 체포됩니다!!',
          };
        }
      }
    }

    if (this.boatAllowed && this.thiefBoat && this.thiefBoat.group.visible && this.thiefBoat.state === 'boating') {
      const dBoat = Math.hypot(hitPos.x - this.thiefBoat.pos.x, hitPos.z - this.thiefBoat.pos.z);
      if (dBoat <= 13.0) {
        this.thiefBoat.state = 'surrendering';
        this.thiefBoat.stateTimer = 2.6;
        return {
          type: 'surrender',
          pos: this.thiefBoat.pos.clone(),
          msg: '🔫🚤🚓 8륜 샷건 명중!! 도둑 보트가 멈추고 경찰에게 자수합니다!!',
        };
      }
    }

    return null;
  }

  /**
   * 💨😵‍💫 EXHAUST BLIND & FREEZE (10 SECONDS!):
   * Blasting exhaust smoke onto any thief blinds them so they CANNOT see or move for 10 full seconds!
   */
  blindByExhaust(originPos, radius = 24) {
    if (!this.active || !originPos) return null;
    let newlyBlinded = 0;
    let firstPos = null;

    if (this.carsAllowed) {
      for (let ti = 0; ti < this.activeCount; ti++) {
        const th = this.thieves[ti];
        if (!th.unitGroup.visible || th.state === 'caught' || th.state === 'surrendering') continue;
        if (Math.hypot(originPos.x - th.carPos.x, originPos.z - th.carPos.z) <= radius) {
          if (th.blindTimer <= 0.5) newlyBlinded++;
          th.blindTimer = 10.0;
          th.carSpeed = 0;
          if (!firstPos) firstPos = th.carPos.clone();
        }
      }
      for (const ft of this.footThieves) {
        if (ft.state === 'caught' || ft.state === 'surrendering') continue;
        if (Math.hypot(originPos.x - ft.pos.x, originPos.z - ft.pos.z) <= radius) {
          if (ft.blindTimer <= 0.5) newlyBlinded++;
          ft.blindTimer = 10.0;
          if (!firstPos) firstPos = ft.pos.clone();
        }
      }
      for (const mt of this.museumThieves) {
        if (mt.state === 'caught' || mt.state === 'surrendering') continue;
        if (Math.hypot(originPos.x - mt.pos.x, originPos.z - mt.pos.z) <= radius) {
          if (mt.blindTimer <= 0.5) newlyBlinded++;
          mt.blindTimer = 10.0;
          if (!firstPos) firstPos = mt.pos.clone();
        }
      }
      for (const br of this.bankRobbers) {
        if (br.state === 'caught' || br.state === 'surrendering') continue;
        if (Math.hypot(originPos.x - br.pos.x, originPos.z - br.pos.z) <= radius) {
          if (br.blindTimer <= 0.5) newlyBlinded++;
          br.blindTimer = 10.0;
          if (!firstPos) firstPos = br.pos.clone();
        }
      }
    }

    if (newlyBlinded > 0) {
      return {
        type: 'blinded',
        pos: firstPos || originPos.clone(),
        msg: '💨😵‍💫 매연 직격!! 도둑이 10초 동안 앞이 안 보여 꼼짝도 못 합니다!! 지금 잡거나 스무시하세요!',
      };
    }
    return null;
  }

  /**
   * 🤏💎 [B] ON-FOOT SNATCH: When walking outside the car, press [B] to snatch gems/loot from thieves or museum cases!
   */
  playerSnatchOnFoot(playerPos) {
    if (!this.active || !playerPos) return null;

    // 1. Snatch sparkling gem right out of a Museum Gem Thief's hands!
    for (const mt of this.museumThieves) {
      if (mt.state === 'caught' || mt.state === 'surrendering') continue;
      if (Math.hypot(playerPos.x - mt.pos.x, playerPos.z - mt.pos.z) <= 10.0) {
        const ex = this.museumExhibits[mt.targetExhibitIdx] || this.museumExhibits[0];
        mt.state = 'surrendering';
        mt.stateTimer = 3.5;
        mt.heldGem.visible = false;
        if (ex) ex.gemMesh.visible = true;
        mt.armL.rotation.z = 2.75;
        mt.armR.rotation.z = -2.75;
        return {
          type: 'loot_steal',
          reward: 350,
          pos: mt.pos.clone(),
          msg: `🤏💎 [B] 스내치 성공!! 박물관 도둑에게서 ${ex ? ex.name : '보석'}을 낚아챘습니다! +350 🪙 (경찰이 체포하러 갑니다!)`,
        };
      }
    }

    // 1B. Snatch Gold Bag right out of a Bank Robber's hands!
    for (const br of this.bankRobbers) {
      if (br.state === 'caught' || br.state === 'surrendering') continue;
      if (Math.hypot(playerPos.x - br.pos.x, playerPos.z - br.pos.z) <= 10.0) {
        br.state = 'surrendering';
        br.stateTimer = 3.5;
        br.goldBag.visible = false;
        br.armL.rotation.z = 2.75;
        br.armR.rotation.z = -2.75;
        return {
          type: 'loot_steal',
          reward: 350,
          pos: br.pos.clone(),
          msg: '🤏🏦 [B] 스내치 성공!! 은행 강도의 황금 금괴 가방을 낚아챘습니다!! +350 🪙 (경찰이 체포하러 갑니다!)',
        };
      }
    }

    // 2. Snatch gold loot right from an On-Foot Street Pickpocket!
    for (const ft of this.footThieves) {
      if (ft.state === 'caught' || ft.state === 'surrendering') continue;
      if (Math.hypot(playerPos.x - ft.pos.x, playerPos.z - ft.pos.z) <= 10.0) {
        ft.state = 'surrendering';
        ft.stateTimer = 3.5;
        ft.loot.visible = false;
        ft.armL.rotation.z = 2.75;
        ft.armR.rotation.z = -2.75;
        return {
          type: 'loot_steal',
          reward: 250,
          pos: ft.pos.clone(),
          msg: '🤏💰 [B] 스내치 성공!! 길거리 도둑의 황금 주머니를 낚아챘습니다! +250 🪙 (경찰이 체포합니다!)',
        };
      }
    }

    // 3. Snatch stolen loot from a nearby Black Thief Car!
    for (let ti = 0; ti < this.activeCount; ti++) {
      const th = this.thieves[ti];
      if (!th.unitGroup.visible || th.state === 'caught') continue;
      if (Math.hypot(playerPos.x - th.carPos.x, playerPos.z - th.carPos.z) <= 11.0) {
        th.lootStolenByPlayer = true;
        th.lootBag.visible = false;
        return {
          type: 'loot_steal',
          reward: 250,
          pos: th.carPos.clone(),
          msg: '🤏💰 [B] 스내치 성공!! 도둑 차 창문으로 황금 전리품을 낚아챘습니다! +250 🪙',
        };
      }
    }

    // 4. Snatch a sparkling Gem right off a Gem Museum Display Case! (Police rush over, but NEVER capture you!)
    if (this.museumGroup && this.museumGroup.visible) {
      for (const ex of this.museumExhibits) {
        if (!ex.gemMesh.visible) continue;
        const gx = this.museumPos.x + ex.localPos.x;
        const gz = this.museumPos.z + ex.localPos.z;
        if (Math.hypot(playerPos.x - gx, playerPos.z - gz) <= 6.0) {
          ex.gemMesh.visible = false;
          this.playerHeistTimer = 14.0;
          this.playerHeistOrigin.copy(this.museumPos);
          this.playerHeistNotified = false;
          setTimeout(() => {
            ex.gemMesh.visible = true;
          }, 8000);
          return {
            type: 'loot_steal',
            reward: 300,
            pos: new THREE.Vector3(gx, this.museumPos.y + 3.0, gz),
            msg: `🤏💎 [B] 스내치!! 보석 박물관의 ${ex.name}을 낚아챘습니다! +300 🪙 🚨 경찰이 출동하지만 경찰차 보유자라 체포하지 않습니다!`,
          };
        }
      }
    }

    // 5. Snatch Shiny Gold Bars & Cash right out of the Mega Grand Bank Vault (+500 🪙)! (Police rush over, NEVER capture you!)
    if (this.bankGroup && this.bankGroup.visible) {
      for (const st of this.bankVaultGold) {
        if (!st.mesh.visible) continue;
        const gx = this.bankPos.x + st.localPos.x;
        const gz = this.bankPos.z + st.localPos.z;
        if (Math.hypot(playerPos.x - gx, playerPos.z - gz) <= 7.5) {
          st.mesh.visible = false;
          this.playerHeistTimer = 14.0;
          this.playerHeistOrigin.copy(this.bankPos);
          this.playerHeistNotified = false;
          setTimeout(() => {
            st.mesh.visible = true;
          }, 8000);
          return {
            type: 'loot_steal',
            reward: 500,
            pos: new THREE.Vector3(gx, this.bankPos.y + 1.8, gz),
            msg: '🤏🏦💰 [B] 스내치!! 초대형 은행 금고의 황금 금괴 & 현금 다발을 낚아챘습니다! +500 🪙 🚨 경찰이 달려오지만 경찰차 보유자라 체포하지 않습니다!',
          };
        }
      }
    }

    // 6. 🚓🤏 Snatch Golden Police Badge & Radio right from ANY Police Officer or Patrol Unit (+220 🪙)!
    // Snatching from a Police Officer immediately triggers Police Chase & Arrest!
    for (const so of this.stationOfficers) {
      if (!so.group.visible) continue;
      if (Math.hypot(playerPos.x - so.pos.x, playerPos.z - so.pos.z) <= 8.0) {
        this.playerHeistTimer = 18.0;
        this.playerHeistOrigin.copy(playerPos);
        this.playerHeistNotified = false;
        return {
          type: 'loot_steal',
          reward: 220,
          pos: so.pos.clone(),
          msg: '🤏🚓 [B] 스내치!! 경찰관의 배지를 낚아챘습니다! +220 🪙 🚨 경찰관들이 당신을 체포하러 추격합니다!!',
        };
      }
    }
    for (const pc of this.patrolCars) {
      if (!pc.group.visible) continue;
      const targetPos = pc.officer && pc.officer.group.visible ? pc.officer.group.position : pc.pos;
      if (Math.hypot(playerPos.x - targetPos.x, playerPos.z - targetPos.z) <= 9.0) {
        this.playerHeistTimer = 18.0;
        this.playerHeistOrigin.copy(playerPos);
        this.playerHeistNotified = false;
        return {
          type: 'loot_steal',
          reward: 220,
          pos: targetPos.clone(),
          msg: '🤏🚓 [B] 스내치!! 순찰 경찰관의 무전기를 낚아챘습니다! +220 🪙 🚨 경찰이 체포하러 달려옵니다!!',
        };
      }
    }
    for (const pb of this.policeBikes) {
      if (!pb.group.visible) continue;
      if (Math.hypot(playerPos.x - pb.pos.x, playerPos.z - pb.pos.z) <= 8.5) {
        this.playerHeistTimer = 18.0;
        this.playerHeistOrigin.copy(playerPos);
        this.playerHeistNotified = false;
        return {
          type: 'loot_steal',
          reward: 220,
          pos: pb.pos.clone(),
          msg: '🤏🏍️ [B] 스내치!! 경찰 오토바이 무전기를 낚아챘습니다! +220 🪙 🚨 경찰이 추격합니다!!',
        };
      }
    }

    return null;
  }

  /**
   * 💥🧱 SOLID PHYSICAL COLLISIONS (NO HOLOGRAMS!):
   * Makes the Police Station, Gem Museum walls, Mega Bank walls, Patrol Police Cars & Police Bikes 100% solid so you genuinely crash into them!
   */
  resolveSolidCollisions(pos, vel = null, radius = 1.75) {
    if (!this.active || !this.carsAllowed || !pos) return null;
    if (pos.y > 14.5) return null;

    let hitImpact = 0;
    let hitPos = null;

    const pushBox = (cx, cz, halfW, halfD) => {
      const minX = cx - halfW - radius;
      const maxX = cx + halfW + radius;
      const minZ = cz - halfD - radius;
      const maxZ = cz + halfD + radius;
      if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
        const penL = pos.x - minX;
        const penR = maxX - pos.x;
        const penT = pos.z - minZ;
        const penB = maxZ - pos.z;
        const m = Math.min(penL, penR, penT, penB);
        let nx = 0, nz = 0;
        if (m === penL) { pos.x = minX; nx = -1; }
        else if (m === penR) { pos.x = maxX; nx = 1; }
        else if (m === penT) { pos.z = minZ; nz = -1; }
        else { pos.z = maxZ; nz = 1; }
        if (vel) {
          const vn = vel.x * nx + vel.z * nz;
          if (vn < 0) {
            hitImpact = Math.max(hitImpact, -vn);
            hitPos = pos.clone();
            vel.x -= 1.38 * vn * nx;
            vel.z -= 1.38 * vn * nz;
          }
        }
      }
    };

    const pushCircle = (cx, cz, cr) => {
      const dx = pos.x - cx;
      const dz = pos.z - cz;
      const dist = Math.hypot(dx, dz);
      const minD = cr + radius;
      if (dist > 0.001 && dist < minD) {
        const nx = dx / dist;
        const nz = dz / dist;
        pos.x = cx + nx * minD;
        pos.z = cz + nz * minD;
        if (vel) {
          const vn = vel.x * nx + vel.z * nz;
          if (vn < 0) {
            hitImpact = Math.max(hitImpact, -vn);
            hitPos = pos.clone();
            vel.x -= 1.45 * vn * nx;
            vel.z -= 1.45 * vn * nz;
          }
        }
      }
    };

    // 1. Solid Police Station Building (Village maps only — NEVER on Highway!)
    if (this.policeStationGroup && this.policeStationGroup.visible) {
      pushBox(this.policeStationPos.x, this.policeStationPos.z, 11.0, 8.0);
    }

    // 2. Solid Gem Museum Back & Side Walls (Open Front Lobby stays accessible!)
    if (this.museumGroup && this.museumGroup.visible) {
      pushBox(this.museumPos.x, this.museumPos.z - 10.5, 14.0, 0.7);
      pushBox(this.museumPos.x - 13.5, this.museumPos.z, 0.7, 10.5);
      pushBox(this.museumPos.x + 13.5, this.museumPos.z, 0.7, 10.5);
    }

    // 3. Solid Mega Grand Bank Back & Side Walls (Open Front Vault stays accessible!)
    if (this.bankGroup && this.bankGroup.visible) {
      pushBox(this.bankPos.x, this.bankPos.z - 16.4, 22.0, 0.8);
      pushBox(this.bankPos.x - 21.4, this.bankPos.z, 0.8, 16.5);
      pushBox(this.bankPos.x + 21.4, this.bankPos.z, 0.8, 16.5);
    }

    // 4. Solid Patrol Police Cars & Police Motorcycles (Crashable, NOT holograms!)
    for (const pc of this.patrolCars) {
      if (pc.group.visible) pushCircle(pc.pos.x, pc.pos.z, 2.35);
    }
    for (const pb of this.policeBikes) {
      if (pb.group.visible) pushCircle(pb.pos.x, pb.pos.z, 1.35);
    }

    return hitImpact > 4.5 ? { impact: hitImpact, pos: hitPos || pos.clone() } : null;
  }

  _respawnUnitNear(th, playerPos, currentMap) {
    const px = playerPos ? playerPos.x : 0;
    const pz = playerPos ? playerPos.z : 0;
    let tx, tz, yaw;
    if (currentMap && currentMap.isEndlessHighway) {
      // 🛣️ Spawn neatly on the Highway lanes right ahead of the player facing +Z!
      const laneHalf = Math.max(8, (currentMap.halfRoad || 14) - 3.2);
      tx = ((th.idx % 4) - 1.5) * (laneHalf * 0.52);
      tx = THREE.MathUtils.clamp(tx, -laneHalf, laneHalf);
      tz = pz + 36 + th.idx * 28 + Math.random() * 14;
      yaw = 0; // Highway runs along +Z!
    } else {
      const ang = (th.idx / this.maxThieves) * Math.PI * 2 + Math.random() * 0.9;
      const dist = 48 + Math.random() * 76; // Wider circling patrol radius!
      tx = px + Math.cos(ang) * dist;
      tz = pz + Math.sin(ang) * dist;
      yaw = ang + Math.PI * 0.5;
      if (currentMap && currentMap.isHouseVillage) {
        tx = Math.max(78, Math.min(265, tx < 78 ? 110 + Math.random() * 140 : tx));
        tz = Math.max(-140, Math.min(140, tz));
      }
    }
    const ty = currentMap && typeof currentMap.getTerrainHeightAt === 'function' ? currentMap.getTerrainHeightAt(tx, tz) : 0.22;
    th.carPos.set(tx, ty, tz);
    th.carYaw = yaw;
    th.carSpeed = 24;
    th.smooshed = false;
    th.lootStolenByPlayer = false;
    th.blindTimer = 0;
    th.carGroup.scale.set(1, 1, 1);
    th.state = 'driving';
    th.stateTimer = 1.8 + Math.random() * 2.8; // Frequent robberies!
    th.catchProgress = 0;
    th.lastCatchWholeSec = 0;
    th.thiefGroup.visible = false;
    th.victimGroup.visible = false;
    th.lootBag.visible = false;
    th.surrenderSign.visible = false;
    th.armL.rotation.z = 0;
    th.armR.rotation.z = 0;
    th.carGroup.position.copy(th.carPos);
    th.carGroup.rotation.set(0, th.carYaw, 0);
  }

  respawnNear(playerPos, currentMap) {
    for (const th of this.thieves) {
      this._respawnUnitNear(th, playerPos, currentMap);
    }
    const px0 = playerPos ? playerPos.x : 0;
    const pz0 = playerPos ? playerPos.z : 0;
    if (this.museumGroup) {
      if (currentMap && currentMap.isHouseVillage) {
        this.museumPos.set(152, 0.22, -48);
      } else {
        this.museumPos.set(-54, 0.22, -52);
      }
      this.museumGroup.position.copy(this.museumPos);
      this.museumThieves.forEach((mt, i) => {
        mt.pos.set(this.museumPos.x + (i === 0 ? -5 : 5), this.museumPos.y + 0.5, this.museumPos.z + 13);
        mt.state = 'sneaking';
        mt.stateTimer = 1.5;
        mt.targetExhibitIdx = (i * 2) % this.museumExhibits.length;
        mt.heldGem.visible = false;
        mt.armL.rotation.z = 0;
        mt.armR.rotation.z = 0;
        mt.group.position.copy(mt.pos);
      });
    }
    if (this.bankGroup) {
      if (currentMap && currentMap.isHouseVillage) {
        this.bankPos.set(234, 0.22, -54);
      } else {
        this.bankPos.set(58, 0.22, -54);
      }
      this.bankGroup.position.copy(this.bankPos);
      this.bankRobbers.forEach((br, i) => {
        br.pos.set(this.bankPos.x + (i - 1) * 8, this.bankPos.y + 0.6, this.bankPos.z + 18);
        br.state = 'entering';
        br.stateTimer = 1.4;
        br.targetStackIdx = (i * 5) % this.bankVaultGold.length;
        br.goldBag.visible = false;
        br.armL.rotation.z = 0;
        br.armR.rotation.z = 0;
        br.group.position.copy(br.pos);
      });
    }
    if (this.policeStationGroup) {
      // Strictly OFF the road on a dedicated grassy city-block lot (NEVER in the middle of x=0 road!)
      if (currentMap && currentMap.isHouseVillage) {
        this.policeStationPos.set(152, 0.22, 54);
      } else {
        this.policeStationPos.set(-54, 0.22, 54);
      }
      this.policeStationGroup.position.copy(this.policeStationPos);
      this.policeStationGroup.rotation.y = Math.PI; // Front doors face cleanly North toward the avenue!
    }
    this.footThieves.forEach((ft, i) => {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      let fx = px0 + Math.cos(ang) * (24 + i * 10);
      let fz = pz0 + Math.sin(ang) * (24 + i * 10);
      if (currentMap && currentMap.isHouseVillage) {
        fx = Math.max(84, Math.min(255, fx < 84 ? 120 + i * 25 : fx));
        fz = Math.max(-125, Math.min(125, fz));
      }
      const fy = currentMap && typeof currentMap.getTerrainHeightAt === 'function' ? currentMap.getTerrainHeightAt(fx, fz) : 0.22;
      ft.pos.set(fx, fy, fz);
      ft.citPos.set(fx + 9, fy, fz + 4);
      ft.state = 'stalking';
      ft.stateTimer = 2.0 + i * 1.2;
      ft.loot.visible = false;
      ft.armL.rotation.z = 0;
      ft.armR.rotation.z = 0;
      ft.bandit.position.copy(ft.pos);
      ft.citizen.position.copy(ft.citPos);
    });
    const lead = this.thieves[0];
    this.patrolCars.forEach((pc, idx) => {
      const ox = lead.carPos.x + (idx === 0 ? -18 : 18);
      const oz = lead.carPos.z - 22;
      const oy = currentMap && typeof currentMap.getTerrainHeightAt === 'function' ? currentMap.getTerrainHeightAt(ox, oz) : 0.22;
      pc.pos.set(ox, oy, oz);
      pc.yaw = lead.carYaw;
      pc.group.position.copy(pc.pos);
      pc.group.rotation.set(0, pc.yaw, 0);
    });
    this.policeBikes.forEach((pb, idx) => {
      const ox = lead.carPos.x + (idx === 0 ? -11 : 11);
      const oz = lead.carPos.z - 14;
      const oy = currentMap && typeof currentMap.getTerrainHeightAt === 'function' ? currentMap.getTerrainHeightAt(ox, oz) : 0.22;
      pb.pos.set(ox, oy, oz);
      pb.yaw = lead.carYaw;
      pb.group.position.copy(pb.pos);
      pb.group.rotation.set(0, pb.yaw, 0);
    });
    if (this.thiefPlane) {
      this.thiefPlane.state = 'flying';
      this.thiefPlane.catchProgress = 0;
      this.thiefPlane.lastCatchWholeSec = 0;
      this.thiefPlane.pos.set((playerPos ? playerPos.x : 0) + 55, 30, (playerPos ? playerPos.z : 0) - 45);
    }
    if (this.thiefBoat) {
      this.thiefBoat.state = 'boating';
      this.thiefBoat.catchProgress = 0;
      this.thiefBoat.lastCatchWholeSec = 0;
      if (currentMap && currentMap.isOcean) {
        this.thiefBoat.pos.set((playerPos ? playerPos.x : 0) + 45, 0.15, (playerPos ? playerPos.z : 0) + 35);
      } else {
        this.thiefBoat.pos.set(0, -1.65, 35);
      }
    }
  }

  update(dt, elapsed, playerPos, currentMap, policeSirenOn, isNight = true, playerCarType = '') {
    if (!this.active || !playerPos || !currentMap) return null;
    if (currentMap.isRVInterior || currentMap.isJetInterior) {
      this.root.visible = false;
      return null;
    }
    this.root.visible = true;

    const isHighway = !!currentMap.isEndlessHighway;
    const allowVillageProps = this.carsAllowed && !isHighway;

    // 🌙 MOSTLY AT NIGHT: 5 simultaneous Black Thief Cars at Night, 2 on Highway in Day / 1 in Village Day!
    this.activeCount = isNight ? 5 : isHighway ? 2 : 1;

    const getY = (x, z) =>
      typeof currentMap.getTerrainHeightAt === 'function' ? currentMap.getTerrainHeightAt(x, z) : 0.22;

    let eventMsg = null;

    // ==================== 1. JET-BLACK THIEF CARS (VILLAGE MAPS ONLY!) ====================
    for (let ti = 0; ti < this.thieves.length; ti++) {
      const th = this.thieves[ti];
      const enabled = this.carsAllowed && ti < this.activeCount;
      th.unitGroup.visible = enabled;
      if (!enabled) {
        th.catchProgress = 0;
        continue;
      }

      const distToPlayer = Math.hypot(playerPos.x - th.carPos.x, playerPos.z - th.carPos.z);
      if (distToPlayer > 240 && th.state !== 'caught' && th.state !== 'surrendering') {
        this._respawnUnitNear(th, playerPos, currentMap);
        continue;
      }

      // 🚓🙌 SURRENDERING STATE: Thief hopped out of their car & runs straight to the Police Station (or nearest Police Car on Highway) to get arrested!
      if (th.state === 'surrendering') {
        th.stateTimer -= dt;
        const targetArrestPos =
          allowVillageProps && this.policeStationGroup && this.policeStationGroup.visible
            ? new THREE.Vector3(this.policeStationPos.x, this.policeStationPos.y, this.policeStationPos.z - 9.5)
            : this._getNearestPolicePos(th.thiefPos);
        const dx = targetArrestPos.x - th.thiefPos.x;
        const dz = targetArrestPos.z - th.thiefPos.z;
        const dCop = Math.hypot(dx, dz);
        if (dCop > 3.2) {
          const runYaw = Math.atan2(dx, dz);
          const runSpd = 14.0;
          th.thiefPos.x += Math.sin(runYaw) * runSpd * dt;
          th.thiefPos.z += Math.cos(runYaw) * runSpd * dt;
          th.thiefPos.y = getY(th.thiefPos.x, th.thiefPos.z);
          th.thiefGroup.position.copy(th.thiefPos);
          th.thiefGroup.rotation.y = runYaw;
          const sw = Math.sin(elapsed * 18) * 0.72;
          th.legL.rotation.x = sw;
          th.legR.rotation.x = -sw;
          th.armL.rotation.z = 2.75 + Math.sin(elapsed * 10) * 0.14;
          th.armR.rotation.z = -2.75 - Math.sin(elapsed * 10) * 0.14;
        }
        if (dCop <= 4.0 || th.stateTimer <= 0) {
          th.state = 'caught';
          th.stateTimer = 1.6;
          this.caughtCount += 1;
          th.surrenderSign.visible = false;
          th.armL.rotation.z = 0;
          th.armR.rotation.z = 0;
          eventMsg = {
            type: 'caught',
            reward: 500,
            pos: th.thiefPos.clone(),
            msg: `🚓🏛️⛓️ 도둑이 경찰서로 걸어가 체포되었습니다!! +500 🪙 (총 ${this.caughtCount}명 검거!)`,
          };
        }
        continue;
      }

      // 💰 YOU CAN STEAL LOOT BACK FROM THIEVES! Pull close (< 8.5m) to snatch their stolen gold bag (+200 🪙)!
      if (!th.lootStolenByPlayer && th.state !== 'caught' && distToPlayer <= 8.5) {
        th.lootStolenByPlayer = true;
        th.lootBag.visible = false;
        eventMsg = {
          type: 'loot_steal',
          reward: 200,
          pos: th.carPos.clone(),
          msg: '💰😎 도둑 차에서 황금 전리품을 역으로 훔쳐냈습니다!! +200 🪙 3초 동안 가까이 붙으면 경찰서로 자수합니다!',
        };
      }

      // 🚓 3-SECOND CLOSE-PURSUIT ARREST: Stay close to the thief's car for 3 seconds -> thief hops OUT & goes straight to the Police Station!
      if (th.state !== 'caught') {
        if (distToPlayer <= 18.5) {
          th.catchProgress = Math.min(3.0, th.catchProgress + dt);
          const whole = Math.floor(th.catchProgress);
          th.ringMat.color.set(Math.floor(elapsed * 10) % 2 === 0 ? '#22c55e' : '#38bdf8');
          if (whole >= 1 && whole < 3 && whole > th.lastCatchWholeSec) {
            th.lastCatchWholeSec = whole;
            eventMsg = {
              type: 'progress',
              pos: th.carPos.clone(),
              msg: `🚓💨 도둑 차 추격 중!! ${whole}초 / 3초 — 가까이 유지하세요!`,
            };
          }
          if (th.catchProgress >= 3.0) {
            th.catchProgress = 0;
            th.lastCatchWholeSec = 0;
            this._forceThiefSurrender(th, false);
            th.stateTimer = 8.5; // Plenty of time to visibly walk/run all the way to the Police Station!
            eventMsg = {
              type: 'surrender',
              pos: th.carPos.clone(),
              msg: '🚓🙌 3초 추격 완료!! 도둑이 차에서 내려 두 손을 들고 경찰서로 걸어갑니다!!',
            };
            continue;
          }
        } else {
          // Realistic pursuit pressure: falling behind loses lock faster!
          th.catchProgress = Math.max(0, th.catchProgress - dt * 0.85);
          if (th.catchProgress < 0.2) th.lastCatchWholeSec = 0;
          th.ringMat.color.set('#ef4444');
        }
      }

      if (th.state === 'caught') {
        th.stateTimer -= dt;
        if (th.stateTimer <= 0) this._respawnUnitNear(th, playerPos, currentMap);
        continue;
      }

      // 💨😵‍💫 BLINDED BY EXHAUST (10 SECONDS): Thief cannot see or move at all!
      if (th.blindTimer > 0) {
        th.blindTimer = Math.max(0, th.blindTimer - dt);
        th.carSpeed = 0;
        th.ringMat.color.set(Math.floor(elapsed * 8) % 2 === 0 ? '#facc15' : '#475569');
        th.carGroup.position.copy(th.carPos);
        th.carGroup.rotation.set(0, th.carYaw, Math.sin(elapsed * 18) * 0.03);
        continue;
      }

      if (th.state === 'driving' || th.state === 'fleeing') {
        th.stateTimer -= dt;
        let hardTurn = false;
        if (isHighway) {
          // 🛣️ HIGH-SPEED INTERSTATE HIGHWAY PURSUIT: Smooth lane-weaving forward along +Z inside highway guardrails!
          const laneLim = Math.max(7, (currentMap.halfRoad || 14) - 3.2);
          const targetLaneX = Math.sin(elapsed * 0.72 + th.jukePhase) * (laneLim * 0.85);
          const steerDiffX = targetLaneX - th.carPos.x;
          const desiredYaw = THREE.MathUtils.clamp(steerDiffX * 0.09, -0.42, 0.42);
          let diff = desiredYaw - th.carYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          hardTurn = Math.abs(diff) > 0.22;
          th.carYaw += Math.max(-2.4 * dt, Math.min(2.4 * dt, diff * 4.5 * dt));
          const targetSpd = distToPlayer < 45 || policeSirenOn ? 25.5 : 21.5;
          th.carSpeed = THREE.MathUtils.lerp(th.carSpeed, targetSpd, Math.min(1, dt * 3.5));
        } else if (distToPlayer < 58 || policeSirenOn) {
          // 🔥 HARDER EVASIVE PURSUIT AI: Fast getaway bursts + tactical swerve jukes!
          const jukeOffset = distToPlayer < 26 ? Math.sin(elapsed * 2.4 + th.jukePhase) * 0.68 : Math.sin(elapsed * 1.1 + th.jukePhase) * 0.28;
          const awayYaw = Math.atan2(th.carPos.x - playerPos.x, th.carPos.z - playerPos.z) + jukeOffset;
          let diff = awayYaw - th.carYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          hardTurn = Math.abs(diff) > 0.52;
          th.carYaw += Math.max(-2.3 * dt, Math.min(2.3 * dt, diff * 3.0 * dt));
          // Slightly gentler top speed so tactical chases feel exciting yet very catchable!
          const targetSpd = hardTurn ? 17.5 : (distToPlayer < 24 ? 24.5 : 21.0);
          th.carSpeed = THREE.MathUtils.lerp(th.carSpeed, targetSpd, Math.min(1, dt * 3.5));
        } else {
          // Wider smooth roaming circle!
          th.carYaw += Math.sin(elapsed * 0.42 + th.idx * 1.9) * 0.38 * dt;
          th.carSpeed = THREE.MathUtils.lerp(th.carSpeed, 17.0, Math.min(1, dt * 2.5));
        }
        th.tailMat.color.set(hardTurn ? '#ff4444' : '#991b1b');

        let nx = th.carPos.x + Math.sin(th.carYaw) * th.carSpeed * dt;
        let nz = th.carPos.z + Math.cos(th.carYaw) * th.carSpeed * dt;
        if (isHighway) {
          const laneLim = Math.max(7, (currentMap.halfRoad || 14) - 2.6);
          th.carPos.x = THREE.MathUtils.clamp(nx, -laneLim, laneLim);
          th.carPos.z = nz;
        } else if (currentMap.isHouseVillage && (nx < 74 || nx > 280 || Math.abs(nz) > 155)) {
          th.carYaw += Math.PI * 0.75;
        } else {
          th.carPos.x = nx;
          th.carPos.z = nz;
        }
        th.carPos.y = getY(th.carPos.x, th.carPos.z);
        th.carGroup.position.copy(th.carPos);
        th.carGroup.rotation.set(0, th.carYaw, 0);
        for (const w of th.wheels) w.rotation.x += th.carSpeed * dt * 2.2;

        // Frequent NPC robberies in Village (skipped on Highway so thieves stay racing on the road!)
        if (!isHighway && th.stateTimer <= 0 && distToPlayer > 22) {
          th.state = 'robbing';
          th.stateTimer = 3.8;
          const vx = th.carPos.x + Math.cos(th.carYaw) * 6.5;
          const vz = th.carPos.z - Math.sin(th.carYaw) * 6.5;
          th.victimPos.set(vx, getY(vx, vz), vz);
          th.victimGroup.position.copy(th.victimPos);
          th.victimGroup.visible = true;
          th.thiefGroup.visible = true;
          th.surrenderSign.visible = false;
          th.lootBag.visible = false;
          if (!eventMsg && distToPlayer < 135) {
            eventMsg = {
              type: 'robbery',
              pos: th.carPos.clone(),
              msg: '🚨🦹‍♂️ 검은색 도둑 차가 시민의 물건을 훔치고 있습니다!! 5초 추격하거나 8륜 샷건으로 체포하세요!',
            };
          }
        }
      } else if (th.state === 'robbing') {
        th.stateTimer -= dt;
        const p = 1 - Math.max(0, th.stateTimer) / 3.8;
        const doorX = th.carPos.x + Math.cos(th.carYaw) * 1.8;
        const doorZ = th.carPos.z - Math.sin(th.carYaw) * 1.8;
        let tx = doorX;
        let tz = doorZ;
        if (p < 0.45) {
          const u = p / 0.45;
          tx = THREE.MathUtils.lerp(doorX, th.victimPos.x, u);
          tz = THREE.MathUtils.lerp(doorZ, th.victimPos.z, u);
          th.lootBag.visible = false;
        } else {
          const u = (p - 0.45) / 0.55;
          tx = THREE.MathUtils.lerp(th.victimPos.x, doorX, u);
          tz = THREE.MathUtils.lerp(th.victimPos.z, doorZ, u);
          th.lootBag.visible = true;
        }
        th.thiefGroup.position.set(tx, getY(tx, tz), tz);
        th.thiefGroup.rotation.y = Math.atan2(th.victimPos.x - doorX, th.victimPos.z - doorZ) + (p >= 0.45 ? Math.PI : 0);
        const sw = Math.sin(elapsed * 14) * 0.65;
        th.legL.rotation.x = sw;
        th.legR.rotation.x = -sw;

        if (th.stateTimer <= 0) {
          th.thiefGroup.visible = false;
          th.victimGroup.visible = false;
          th.state = 'fleeing';
          th.stateTimer = isNight ? 3.8 + Math.random() * 2.2 : 8.0;
        }
      }
    }

    // ==================== 1B. ON-FOOT STREET PICKPOCKET CHARACTERS (VILLAGE ONLY, HIDDEN ON HIGHWAY!) ====================
    for (const ft of this.footThieves) {
      ft.pairGroup.visible = allowVillageProps;
      if (!allowVillageProps) continue;

      if (ft.state === 'surrendering') {
        ft.stateTimer -= dt;
        const copPos = this._getNearestPolicePos(ft.pos);
        const dx = copPos.x - ft.pos.x;
        const dz = copPos.z - ft.pos.z;
        const dCop = Math.hypot(dx, dz);
        if (dCop > 3.0) {
          ft.yaw = Math.atan2(dx, dz);
          ft.pos.x += Math.sin(ft.yaw) * 11.5 * dt;
          ft.pos.z += Math.cos(ft.yaw) * 11.5 * dt;
        }
        ft.pos.y = getY(ft.pos.x, ft.pos.z);
        ft.bandit.position.copy(ft.pos);
        ft.bandit.rotation.y = ft.yaw;
        const sw = Math.sin(elapsed * 16) * 0.65;
        ft.legL.rotation.x = sw;
        ft.legR.rotation.x = -sw;
        if (dCop <= 3.4 || ft.stateTimer <= 0) {
          ft.state = 'caught';
          ft.stateTimer = 2.0;
          this.caughtCount += 1;
          ft.armL.rotation.z = 0;
          ft.armR.rotation.z = 0;
          eventMsg = {
            type: 'caught',
            reward: 350,
            pos: ft.pos.clone(),
            msg: `🚓⛓️ 소매치기 도둑이 경찰에게 자수해 체포되었습니다!! +350 🪙`,
          };
        }
        continue;
      }

      if (ft.state === 'caught') {
        ft.stateTimer -= dt;
        if (ft.stateTimer <= 0) {
          const ang = Math.random() * Math.PI * 2;
          let nx = playerPos.x + Math.cos(ang) * (28 + Math.random() * 35);
          let nz = playerPos.z + Math.sin(ang) * (28 + Math.random() * 35);
          if (currentMap.isHouseVillage) {
            nx = Math.max(84, Math.min(255, nx < 84 ? 130 + Math.random() * 90 : nx));
            nz = Math.max(-125, Math.min(125, nz));
          }
          ft.pos.set(nx, getY(nx, nz), nz);
          ft.citPos.set(nx + 10, getY(nx + 10, nz + 4), nz + 4);
          ft.state = 'stalking';
          ft.stateTimer = 3.0;
          ft.blindTimer = 0;
          ft.loot.visible = false;
        }
        continue;
      }

      if (ft.blindTimer > 0) {
        ft.blindTimer = Math.max(0, ft.blindTimer - dt);
        ft.armL.rotation.x = -2.1; // Covering eyes from exhaust smoke!
        ft.armR.rotation.x = -2.1;
        ft.legL.rotation.x = 0;
        ft.legR.rotation.x = 0;
        ft.bandit.position.copy(ft.pos);
        continue;
      } else {
        ft.armL.rotation.x = 0;
        ft.armR.rotation.x = 0;
      }

      // Citizen strolls peacefully (thief ONLY steals from this NPC citizen, NEVER from the player!)
      const cAng = elapsed * 0.45 + ft.idx * 1.6;
      ft.citPos.x += Math.cos(cAng) * 2.4 * dt;
      ft.citPos.z += Math.sin(cAng) * 2.4 * dt;
      if (currentMap.isHouseVillage) {
        ft.citPos.x = Math.max(82, Math.min(258, ft.citPos.x));
        ft.citPos.z = Math.max(-130, Math.min(130, ft.citPos.z));
      }
      ft.citPos.y = getY(ft.citPos.x, ft.citPos.z);
      ft.citizen.position.copy(ft.citPos);
      ft.citizen.rotation.y = Math.atan2(Math.cos(cAng), Math.sin(cAng));

      const distP = Math.hypot(playerPos.x - ft.pos.x, playerPos.z - ft.pos.z);
      if (distP < 5.5) {
        // 💰 Steal gold loot right back from the street thief (+200 🪙) & send them straight into Police custody!
        ft.state = 'surrendering';
        ft.stateTimer = 3.2;
        const hadLoot = ft.loot.visible;
        ft.loot.visible = false;
        ft.armL.rotation.z = 2.75;
        ft.armR.rotation.z = -2.75;
        if (!eventMsg) {
          eventMsg = {
            type: 'loot_steal',
            reward: hadLoot ? 250 : 150,
            pos: ft.pos.clone(),
            msg: hadLoot
              ? '💰😎 소매치기 도둑에게서 황금 보따리를 되찾아 훔쳤습니다!! +250 🪙 경찰이 체포하러 갑니다!'
              : '💰😎 길거리 도둑의 주머니를 털어냈습니다!! +150 🪙 경찰이 바로 체포합니다!',
          };
        }
        continue;
      }

      if (ft.state === 'stalking') {
        // Half of street thieves even target Police Officers (Thief Options: steal from citizens OR police, NEVER player!)
        const targetCop = ft.idx % 2 === 1 && this.stationOfficers.length > 0 ? this.stationOfficers[ft.idx % this.stationOfficers.length] : null;
        const tx = targetCop ? targetCop.pos.x : ft.citPos.x;
        const tz = targetCop ? targetCop.pos.z : ft.citPos.z;
        const dx = tx - ft.pos.x;
        const dz = tz - ft.pos.z;
        const dC = Math.hypot(dx, dz);
        ft.yaw = Math.atan2(dx, dz);
        ft.pos.x += Math.sin(ft.yaw) * 7.2 * dt;
        ft.pos.z += Math.cos(ft.yaw) * 7.2 * dt;
        if (dC < 1.9) {
          // Snatched gold loot from the NPC citizen or Police Officer (NEVER the player!)
          ft.state = 'fleeing';
          ft.stateTimer = 5.5;
          ft.loot.visible = true;
        }
      } else if (ft.state === 'fleeing') {
        ft.stateTimer -= dt;
        const awayX = ft.pos.x - ft.citPos.x;
        const awayZ = ft.pos.z - ft.citPos.z;
        ft.yaw = Math.atan2(awayX, awayZ) + Math.sin(elapsed * 2 + ft.idx) * 0.4;
        ft.pos.x += Math.sin(ft.yaw) * 9.5 * dt;
        ft.pos.z += Math.cos(ft.yaw) * 9.5 * dt;
        if (ft.stateTimer <= 0) {
          ft.state = 'stalking';
          ft.loot.visible = false;
        }
      }
      if (currentMap.isHouseVillage) {
        ft.pos.x = Math.max(80, Math.min(262, ft.pos.x));
        ft.pos.z = Math.max(-135, Math.min(135, ft.pos.z));
      }
      ft.pos.y = getY(ft.pos.x, ft.pos.z);
      ft.bandit.position.copy(ft.pos);
      ft.bandit.rotation.y = ft.yaw;
      const sw = Math.sin(elapsed * 14) * 0.65;
      ft.legL.rotation.x = sw;
      ft.legR.rotation.x = -sw;
    }

    // ==================== 1C. GRAND GEM MUSEUM EXHIBITS & LIVE GEM-STEALING THIEVES (VILLAGE ONLY!) ====================
    if (this.museumGroup) {
      this.museumGroup.visible = allowVillageProps;
      let alarmActive = false;
      for (const ex of this.museumExhibits) {
        ex.gemMesh.rotation.y = elapsed * 1.6 + ex.idx;
        ex.gemMesh.position.y = 3.25 + Math.sin(elapsed * 2.6 + ex.idx) * 0.14;
      }
      for (const mt of this.museumThieves) {
        mt.group.visible = allowVillageProps;
        if (!allowVillageProps) continue;

        const ex = this.museumExhibits[mt.targetExhibitIdx] || this.museumExhibits[0];
        const exWorldX = this.museumPos.x + ex.localPos.x;
        const exWorldZ = this.museumPos.z + ex.localPos.z + 1.6;
        const exitX = this.museumPos.x + (mt.idx === 0 ? -9 : 9);
        const exitZ = this.museumPos.z + 22;

        if (mt.state === 'surrendering') {
          mt.stateTimer -= dt;
          const copPos = this._getNearestPolicePos(mt.pos);
          const dx = copPos.x - mt.pos.x;
          const dz = copPos.z - mt.pos.z;
          const dCop = Math.hypot(dx, dz);
          if (dCop > 3.0) {
            mt.yaw = Math.atan2(dx, dz);
            mt.pos.x += Math.sin(mt.yaw) * 11.0 * dt;
            mt.pos.z += Math.cos(mt.yaw) * 11.0 * dt;
          }
          mt.pos.y = getY(mt.pos.x, mt.pos.z);
          mt.group.position.copy(mt.pos);
          mt.group.rotation.y = mt.yaw;
          const sw = Math.sin(elapsed * 16) * 0.65;
          mt.legL.rotation.x = sw;
          mt.legR.rotation.x = -sw;
          if (dCop <= 3.5 || mt.stateTimer <= 0) {
            mt.state = 'caught';
            mt.stateTimer = 2.5;
            this.caughtCount += 1;
            mt.armL.rotation.z = 0;
            mt.armR.rotation.z = 0;
            ex.gemMesh.visible = true;
            eventMsg = {
              type: 'caught',
              reward: 450,
              pos: mt.pos.clone(),
              msg: `💎🚓⛓️ 보석 박물관 도둑이 경찰에게 체포되었습니다!! +450 🪙`,
            };
          }
          continue;
        }

        if (mt.state === 'caught') {
          mt.stateTimer -= dt;
          if (mt.stateTimer <= 0) {
            mt.targetExhibitIdx = (mt.targetExhibitIdx + 1) % this.museumExhibits.length;
            mt.pos.set(exitX, this.museumPos.y + 0.5, exitZ);
            mt.state = 'sneaking';
            mt.blindTimer = 0;
            mt.heldGem.visible = false;
          }
          continue;
        }

        if (mt.blindTimer > 0) {
          mt.blindTimer = Math.max(0, mt.blindTimer - dt);
          mt.armL.rotation.x = -2.1;
          mt.armR.rotation.x = -2.1;
          mt.legL.rotation.x = 0;
          mt.legR.rotation.x = 0;
          mt.group.position.copy(mt.pos);
          continue;
        }

        // Player steals the sparkling gem right back from the Museum Thief (+300 🪙)!
        const dPlayerM = Math.hypot(playerPos.x - mt.pos.x, playerPos.z - mt.pos.z);
        if (dPlayerM < 6.0 && (mt.state === 'escaping' || mt.state === 'grabbing')) {
          mt.state = 'surrendering';
          mt.stateTimer = 3.5;
          mt.heldGem.visible = false;
          ex.gemMesh.visible = true;
          mt.armL.rotation.z = 2.75;
          mt.armR.rotation.z = -2.75;
          eventMsg = {
            type: 'loot_steal',
            reward: 300,
            pos: mt.pos.clone(),
            msg: `💎😎 박물관 도둑에게서 ${ex.name} 보석을 되찾아 훔쳤습니다!! +300 🪙 경찰이 체포하러 갑니다!`,
          };
          continue;
        }

        if (mt.state === 'sneaking') {
          const dx = exWorldX - mt.pos.x;
          const dz = exWorldZ - mt.pos.z;
          const d = Math.hypot(dx, dz);
          mt.yaw = Math.atan2(dx, dz);
          mt.pos.x += Math.sin(mt.yaw) * 6.0 * dt;
          mt.pos.z += Math.cos(mt.yaw) * 6.0 * dt;
          if (d < 1.3) {
            mt.state = 'grabbing';
            mt.stateTimer = 1.6;
          }
        } else if (mt.state === 'grabbing') {
          alarmActive = true;
          mt.stateTimer -= dt;
          mt.armL.rotation.x = -1.2 + Math.sin(elapsed * 14) * 0.35;
          mt.armR.rotation.x = -1.2 - Math.sin(elapsed * 14) * 0.35;
          if (mt.stateTimer <= 0) {
            mt.state = 'escaping';
            mt.heldGemMat.color.set(ex.color);
            mt.heldGem.visible = true;
            ex.gemMesh.visible = false;
            mt.armL.rotation.x = -2.4;
            mt.armR.rotation.x = -2.4;
            if (!eventMsg && Math.hypot(playerPos.x - this.museumPos.x, playerPos.z - this.museumPos.z) < 95) {
              eventMsg = {
                type: 'robbery',
                pos: mt.pos.clone(),
                msg: `💎🚨 경보!! 도둑이 보석 박물관에서 ${ex.name}을(를) 훔쳐 달아나고 있습니다!!`,
              };
            }
          }
        } else if (mt.state === 'escaping') {
          alarmActive = true;
          const dx = exitX - mt.pos.x;
          const dz = exitZ - mt.pos.z;
          const d = Math.hypot(dx, dz);
          mt.yaw = Math.atan2(dx, dz);
          mt.pos.x += Math.sin(mt.yaw) * 8.2 * dt;
          mt.pos.z += Math.cos(mt.yaw) * 8.2 * dt;
          if (d < 1.8) {
            // Loops right back to steal another sparkling gem so you can always watch live museum heists!
            ex.gemMesh.visible = true;
            mt.heldGem.visible = false;
            mt.armL.rotation.x = 0;
            mt.armR.rotation.x = 0;
            mt.targetExhibitIdx = (mt.targetExhibitIdx + 1) % this.museumExhibits.length;
            mt.state = 'sneaking';
          }
        }

        const inMuseum =
          Math.abs(mt.pos.x - this.museumPos.x) < 14 &&
          Math.abs(mt.pos.z - this.museumPos.z) < 11;
        mt.pos.y = inMuseum ? this.museumPos.y + 0.5 : getY(mt.pos.x, mt.pos.z);
        mt.group.position.copy(mt.pos);
        mt.group.rotation.y = mt.yaw;
        const sw = mt.state === 'grabbing' ? 0 : Math.sin(elapsed * 15) * 0.65;
        mt.legL.rotation.x = sw;
        mt.legR.rotation.x = -sw;
      }

      const alarmFlash = alarmActive && Math.floor(elapsed * 10) % 2 === 0;
      for (const aMat of this.museumAlarms) {
        aMat.color.set(alarmFlash ? '#ff1122' : '#450a0a');
      }
    }

    // ==================== 1D. GRAND BANK VAULT & LIVE BANK ROBBERS SNATCHING GOLD (VILLAGE ONLY!) ====================
    if (this.bankGroup) {
      this.bankGroup.visible = allowVillageProps;
      let bankAlarmOn = false;
      for (const br of this.bankRobbers) {
        br.group.visible = allowVillageProps;
        if (!allowVillageProps) continue;

        const st = this.bankVaultGold[br.targetStackIdx] || this.bankVaultGold[0];
        const stX = this.bankPos.x + st.localPos.x;
        const stZ = this.bankPos.z + st.localPos.z + 1.4;
        const exitX = this.bankPos.x + (br.idx === 0 ? -8 : 8);
        const exitZ = this.bankPos.z + 20;

        if (br.state === 'surrendering') {
          br.stateTimer -= dt;
          const copPos = this._getNearestPolicePos(br.pos);
          const dx = copPos.x - br.pos.x;
          const dz = copPos.z - br.pos.z;
          const dCop = Math.hypot(dx, dz);
          if (dCop > 3.0) {
            br.yaw = Math.atan2(dx, dz);
            br.pos.x += Math.sin(br.yaw) * 11.0 * dt;
            br.pos.z += Math.cos(br.yaw) * 11.0 * dt;
          }
          br.pos.y = getY(br.pos.x, br.pos.z);
          br.group.position.copy(br.pos);
          br.group.rotation.y = br.yaw;
          const sw = Math.sin(elapsed * 16) * 0.65;
          br.legL.rotation.x = sw;
          br.legR.rotation.x = -sw;
          if (dCop <= 3.5 || br.stateTimer <= 0) {
            br.state = 'caught';
            br.stateTimer = 2.5;
            this.caughtCount += 1;
            br.armL.rotation.z = 0;
            br.armR.rotation.z = 0;
            eventMsg = {
              type: 'caught',
              reward: 450,
              pos: br.pos.clone(),
              msg: `🏦🚓⛓️ 은행 강도가 경찰에게 체포되었습니다!! +450 🪙`,
            };
          }
          continue;
        }

        if (br.state === 'caught') {
          br.stateTimer -= dt;
          if (br.stateTimer <= 0) {
            br.targetStackIdx = (br.targetStackIdx + 1) % this.bankVaultGold.length;
            br.pos.set(exitX, this.bankPos.y + 0.5, exitZ);
            br.state = 'entering';
            br.blindTimer = 0;
            br.goldBag.visible = false;
          }
          continue;
        }

        if (br.blindTimer > 0) {
          br.blindTimer = Math.max(0, br.blindTimer - dt);
          br.armL.rotation.x = -2.1;
          br.armR.rotation.x = -2.1;
          br.legL.rotation.x = 0;
          br.legR.rotation.x = 0;
          br.group.position.copy(br.pos);
          continue;
        }

        const dPlayerB = Math.hypot(playerPos.x - br.pos.x, playerPos.z - br.pos.z);
        if (dPlayerB < 6.0 && (br.state === 'escaping' || br.state === 'snatching')) {
          br.state = 'surrendering';
          br.stateTimer = 3.5;
          br.goldBag.visible = false;
          br.armL.rotation.z = 2.75;
          br.armR.rotation.z = -2.75;
          eventMsg = {
            type: 'loot_steal',
            reward: 350,
            pos: br.pos.clone(),
            msg: '🏦💰😎 은행 강도에게서 황금 가방을 되찾아 훔쳤습니다!! +350 🪙 경찰이 체포하러 갑니다!',
          };
          continue;
        }

        if (br.state === 'entering') {
          const dx = stX - br.pos.x;
          const dz = stZ - br.pos.z;
          const d = Math.hypot(dx, dz);
          br.yaw = Math.atan2(dx, dz);
          br.pos.x += Math.sin(br.yaw) * 6.5 * dt;
          br.pos.z += Math.cos(br.yaw) * 6.5 * dt;
          if (d < 1.35) {
            br.state = 'snatching';
            br.stateTimer = 1.5;
          }
        } else if (br.state === 'snatching') {
          bankAlarmOn = true;
          br.stateTimer -= dt;
          br.armL.rotation.x = -1.25 + Math.sin(elapsed * 14) * 0.35;
          br.armR.rotation.x = -1.25 - Math.sin(elapsed * 14) * 0.35;
          if (br.stateTimer <= 0) {
            br.state = 'escaping';
            br.goldBag.visible = true;
            br.armL.rotation.x = -2.4;
            br.armR.rotation.x = -2.4;
            if (!eventMsg && Math.hypot(playerPos.x - this.bankPos.x, playerPos.z - this.bankPos.z) < 95) {
              eventMsg = {
                type: 'robbery',
                pos: br.pos.clone(),
                msg: '🏦🚨 은행 경보!! 강도가 금고에서 황금 금괴를 훔쳐 달아나고 있습니다!!',
              };
            }
          }
        } else if (br.state === 'escaping') {
          bankAlarmOn = true;
          const dx = exitX - br.pos.x;
          const dz = exitZ - br.pos.z;
          const d = Math.hypot(dx, dz);
          br.yaw = Math.atan2(dx, dz);
          br.pos.x += Math.sin(br.yaw) * 8.4 * dt;
          br.pos.z += Math.cos(br.yaw) * 8.4 * dt;
          if (d < 1.8) {
            br.goldBag.visible = false;
            br.armL.rotation.x = 0;
            br.armR.rotation.x = 0;
            br.targetStackIdx = (br.targetStackIdx + 1) % this.bankVaultGold.length;
            br.state = 'entering';
          }
        }

        const inBank =
          Math.abs(br.pos.x - this.bankPos.x) < 22 &&
          Math.abs(br.pos.z - this.bankPos.z) < 17;
        br.pos.y = inBank ? this.bankPos.y + 0.6 : getY(br.pos.x, br.pos.z);
        br.group.position.copy(br.pos);
        br.group.rotation.y = br.yaw;
        const sw = br.state === 'snatching' ? 0 : Math.sin(elapsed * 15) * 0.65;
        br.legL.rotation.x = sw;
        br.legR.rotation.x = -sw;
      }

      const bFlash = bankAlarmOn && Math.floor(elapsed * 10) % 2 === 0;
      for (const aMat of this.bankAlarms) {
        aMat.color.set(bFlash ? '#facc15' : '#450a0a');
      }
    }

    // ==================== 2. FLASHING PATROL POLICE CARS & MOTORCYCLE OFFICERS ====================
    if (this.playerHeistTimer > 0) this.playerHeistTimer = Math.max(0, this.playerHeistTimer - dt);
    if (this.playerWantedCooldown > 0) this.playerWantedCooldown = Math.max(0, this.playerWantedCooldown - dt);
    if (this.mayorClearedTimer > 0) this.mayorClearedTimer = Math.max(0, this.mayorClearedTimer - dt);
    const mistakenThiefCarChase = playerCarType === 'thiefcar' && this.mayorClearedTimer <= 0;
    const activelyChasingPlayer = this.playerHeistTimer > 0 && this.playerWantedCooldown <= 0;
    let copCloseToPlayerCar = false;
    let copArrestingPlayer = false;
    const flashP = Math.floor(elapsed * 10) % 2 === 0;
    this.patrolCars.forEach((pc, idx) => {
      pc.group.visible = this.carsAllowed;
      if (!this.carsAllowed) return;
      pc.redMat.color.set(flashP ? '#ff1122' : '#450a0a');
      pc.blueMat.color.set(flashP ? '#0c1e4a' : '#00b4ff');
      const targetThief = this.thieves[idx % this.activeCount] || this.thieves[0];
      const respondingToHeist = activelyChasingPlayer;
      const playerLeftCrimeScene =
        respondingToHeist &&
        Math.hypot(playerPos.x - this.playerHeistOrigin.x, playerPos.z - this.playerHeistOrigin.z) > 42;
      const targetX = mistakenThiefCarChase
        ? playerPos.x + (idx === 0 ? -5.5 : 5.5)
        : respondingToHeist
          ? (playerLeftCrimeScene ? this.playerHeistOrigin.x : playerPos.x) + (idx === 0 ? -4.5 : 4.5)
          : targetThief.carPos.x - Math.sin(targetThief.carYaw + pc.offsetAngle) * 14;
      const targetZ = mistakenThiefCarChase
        ? playerPos.z + (idx === 0 ? 5.5 : -5.5)
        : respondingToHeist
          ? (playerLeftCrimeScene ? this.playerHeistOrigin.z : playerPos.z) + (idx === 0 ? 4.5 : -4.5)
          : targetThief.carPos.z - Math.cos(targetThief.carYaw + pc.offsetAngle) * 14;
      const dx = targetX - pc.pos.x;
      const dz = targetZ - pc.pos.z;
      const d = Math.hypot(dx, dz);
      const distCopToPlayer = Math.hypot(playerPos.x - pc.pos.x, playerPos.z - pc.pos.z);
      if (mistakenThiefCarChase && distCopToPlayer < 11.5) {
        copCloseToPlayerCar = true;
      }
      if (respondingToHeist && !playerLeftCrimeScene && distCopToPlayer < 10.5) {
        copArrestingPlayer = true;
      }
      if (respondingToHeist && !mistakenThiefCarChase && d < 18 && !this.playerHeistNotified) {
        this.playerHeistNotified = true;
        if (!eventMsg) {
          eventMsg = {
            type: 'progress',
            pos: pc.pos.clone(),
            msg: playerLeftCrimeScene
              ? '🚓🔍 경찰이 현장에 도착했지만 당신이 멀리 벗어나 체포를 피했습니다!'
              : '🚓🚨 경찰관이 당신을 추격해 체포하려고 합니다!! 잡히면 경찰서로 연행됩니다!',
          };
        }
      }
      if (d > (mistakenThiefCarChase || respondingToHeist ? 3.8 : 2.4) && (mistakenThiefCarChase || respondingToHeist || targetThief.state !== 'surrendering')) {
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - pc.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pc.yaw += Math.max(-3.1 * dt, Math.min(3.1 * dt, diff * 4.0 * dt));
        const spd = Math.min(34, Math.max(10, d * 1.15));
        pc.pos.x += Math.sin(pc.yaw) * spd * dt;
        pc.pos.z += Math.cos(pc.yaw) * spd * dt;
        for (const w of pc.wheels) w.rotation.x += spd * dt * 2.2;
      }
      if (isHighway) {
        const laneLim = Math.max(7, (currentMap.halfRoad || 14) - 2.6);
        pc.pos.x = THREE.MathUtils.clamp(pc.pos.x, -laneLim, laneLim);
      }
      pc.pos.y = getY(pc.pos.x, pc.pos.z);
      pc.group.position.copy(pc.pos);
      pc.group.rotation.set(0, pc.yaw, 0);

      // 👮‍♂️ Police Officers periodically step RIGHT OUT of their patrol cars to inspect crime scenes & arrest thieves (Village only)!
      if (pc.officer) {
        const shouldExit =
          allowVillageProps &&
          ((respondingToHeist && d < 16) ||
            targetThief.state === 'surrendering' ||
            targetThief.state === 'caught' ||
            Math.sin(elapsed * 0.45 + idx * 2.1) > 0.72);
        pc.officer.group.visible = this.carsAllowed && shouldExit;
        if (shouldExit) {
          const walkOut = 2.6 + Math.sin(elapsed * 2.2 + idx) * 1.6;
          const sideX = Math.cos(pc.yaw) * walkOut;
          const sideZ = -Math.sin(pc.yaw) * walkOut;
          const ox = pc.pos.x + sideX;
          const oz = pc.pos.z + sideZ;
          pc.officer.group.position.set(ox, getY(ox, oz), oz);
          pc.officer.group.rotation.y = pc.yaw + Math.sin(elapsed * 1.5 + idx) * 0.8;
          const sw = Math.sin(elapsed * 10 + idx) * 0.55;
          pc.officer.legL.rotation.x = sw;
          pc.officer.legR.rotation.x = -sw;
          pc.officer.armL.rotation.x = -sw * 0.7;
          pc.officer.armR.rotation.x = sw * 0.7;
        }
      }
    });

    // Also check if walking Police Station Officers catch a wanted player on foot!
    if (activelyChasingPlayer) {
      for (const so of this.stationOfficers) {
        if (!so.group.visible) continue;
        const dx = playerPos.x - so.pos.x;
        const dz = playerPos.z - so.pos.z;
        const dS = Math.hypot(dx, dz);
        if (dS < 26) {
          // Officer runs straight toward the player to arrest them!
          const yaw = Math.atan2(dx, dz);
          so.pos.x += Math.sin(yaw) * 8.5 * dt;
          so.pos.z += Math.cos(yaw) * 8.5 * dt;
          so.group.position.copy(so.pos);
          so.group.rotation.y = yaw;
          if (dS < 4.5) copArrestingPlayer = true;
        }
      }
    }

    // 🚓⛓️ ACTIVE PLAYER ARREST BY POLICE OFFICERS — STRICTLY ONLY WHEN RIDING THE BLACK THIEF CAR (`thiefcar`)!
    if (copArrestingPlayer && playerCarType === 'thiefcar' && this.mayorClearedTimer <= 0) {
      this.playerArrestProgress += dt;
      if (this.playerArrestProgress >= 2.0) {
        this.playerArrestProgress = 0;
        this.playerHeistTimer = 0;
        this.mayorClearedTimer = 35.0;
        const stationDoorPos = new THREE.Vector3(this.policeStationPos.x, this.policeStationPos.y, this.policeStationPos.z - 15);
        eventMsg = {
          type: 'player_station_talk',
          stationPos: stationDoorPos,
          pos: stationDoorPos.clone(),
          msg: '🚓⛓️🚨 검은색 도둑 차를 타고 있어 경찰관에게 체포되었습니다! 경찰서로 이동해 시장님이라고 설명하세요!',
        };
      }
    } else {
      this.playerArrestProgress = Math.max(0, this.playerArrestProgress - dt * 0.5);
    }

    // 🚓🎩 Mistaken-Identity Arrest when driving the Thief Black Sports Car -> Escorted to Police Station to talk to the Officers!
    if (mistakenThiefCarChase && copCloseToPlayerCar) {
      this.thiefCarArrestTimer += dt;
      if (this.thiefCarArrestTimer >= 2.6) {
        this.thiefCarArrestTimer = 0;
        this.mayorClearedTimer = 35.0; // Officers apologize & let Mayor go freely!
        const stationDoorPos = new THREE.Vector3(this.policeStationPos.x, this.policeStationPos.y, this.policeStationPos.z - 16);
        eventMsg = {
          type: 'player_station_talk',
          stationPos: stationDoorPos,
          pos: stationDoorPos.clone(),
          msg: '🚓🚨 도둑 차로 오해받아 경찰서로 연행되었습니다! → 🎩🗣️ 나: "전 도둑이 아니라 시장님이에요!" → 👮‍♂️😅 경찰: "죄송합니다 시장님! 자유롭게 가세요!"',
        };
      }
    } else {
      this.thiefCarArrestTimer = Math.max(0, this.thiefCarArrestTimer - dt * 0.6);
    }

    // 🚓🏛️ Police Station & Officers Walking Right Out of Their Station Doors (Village only, hidden on Highway!)
    if (this.policeStationGroup) {
      this.policeStationGroup.visible = allowVillageProps;
      this.stationOfficers.forEach((so, i) => {
        so.group.visible = allowVillageProps;
        if (!allowVillageProps) return;
        // Station faces North (rotation.y = PI), so officers walk OUT North (z - 6.5 -> z - 19.5) onto the sidewalk!
        const t = ((elapsed * 0.22 + i * 0.33) % 1.0);
        let lx, lz, lyaw;
        if (t < 0.35) {
          const u = t / 0.35;
          lx = (i - 1) * 1.6;
          lz = THREE.MathUtils.lerp(-6.5, -19.5, u);
          lyaw = Math.PI;
        } else if (t < 0.7) {
          const u = (t - 0.35) / 0.35;
          lx = (i - 1) * 1.6 + Math.sin(u * Math.PI * 2) * 8.5;
          lz = -19.5 + Math.cos(u * Math.PI * 2) * 2.2;
          lyaw = Math.atan2(Math.cos(u * Math.PI * 2) * 8.5, -Math.sin(u * Math.PI * 2) * 2.2);
        } else {
          const u = (t - 0.7) / 0.3;
          lx = THREE.MathUtils.lerp((i - 1) * 1.6, 0, u);
          lz = THREE.MathUtils.lerp(-19.5, -6.5, u);
          lyaw = 0;
        }
        const wx = this.policeStationPos.x + lx;
        const wz = this.policeStationPos.z + lz;
        so.pos.set(wx, getY(wx, wz), wz);
        so.group.position.copy(so.pos);
        so.group.rotation.y = lyaw;
        const sw = Math.sin(elapsed * 10 + i * 2) * 0.55;
        so.legL.rotation.x = sw;
        so.legR.rotation.x = -sw;
        so.armL.rotation.x = -sw * 0.7;
        so.armR.rotation.x = sw * 0.7;
      });
    }

    this.policeBikes.forEach((pb, idx) => {
      pb.group.visible = this.carsAllowed;
      if (!this.carsAllowed) return;
      pb.redMat.color.set(flashP ? '#ff1122' : '#450a0a');
      pb.blueMat.color.set(flashP ? '#0c1e4a' : '#00b4ff');
      const targetThief = this.thieves[(idx + 2) % this.activeCount] || this.thieves[0];
      const targetX = targetThief.carPos.x - Math.sin(targetThief.carYaw + pb.offsetAngle) * 11;
      const targetZ = targetThief.carPos.z - Math.cos(targetThief.carYaw + pb.offsetAngle) * 11;
      const dx = targetX - pb.pos.x;
      const dz = targetZ - pb.pos.z;
      const d = Math.hypot(dx, dz);
      let turnRate = 0;
      if (d > 2.2 && targetThief.state !== 'surrendering') {
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - pb.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        turnRate = Math.max(-3.6, Math.min(3.6, diff * 4.2));
        pb.yaw += turnRate * dt;
        const spd = Math.min(37, Math.max(11, d * 1.25));
        pb.pos.x += Math.sin(pb.yaw) * spd * dt;
        pb.pos.z += Math.cos(pb.yaw) * spd * dt;
        for (const w of pb.wheels) w.rotation.x += spd * dt * 2.5;
      }
      if (isHighway) {
        const laneLim = Math.max(7, (currentMap.halfRoad || 14) - 2.4);
        pb.pos.x = THREE.MathUtils.clamp(pb.pos.x, -laneLim, laneLim);
      }
      pb.lean = THREE.MathUtils.lerp(pb.lean, THREE.MathUtils.clamp(-turnRate * 0.18, -0.45, 0.45), Math.min(1, dt * 8));
      pb.pos.y = getY(pb.pos.x, pb.pos.z);
      pb.group.position.copy(pb.pos);
      pb.group.rotation.set(0, pb.yaw, 0);
      pb.leanGroup.rotation.z = pb.lean;
    });

    // ==================== 3. JET-BLACK THIEF GETAWAY AIRPLANE (OVERHEAD VILLAGE!) ====================
    if (this.thiefPlane) {
      const tp = this.thiefPlane;
      tp.group.visible = this.carsAllowed;
      if (this.carsAllowed) {
        tp.propGroup.rotation.z += dt * 36;
        if (tp.state === 'surrendering') {
          tp.stateTimer -= dt;
          const copPos = this._getNearestPolicePos(tp.pos);
          tp.pos.lerp(new THREE.Vector3(copPos.x, copPos.y + 1.8, copPos.z), Math.min(1, dt * 1.8));
          tp.group.position.copy(tp.pos);
          if (tp.stateTimer <= 0) {
            tp.state = 'caught';
            tp.stateTimer = 4.0;
            this.caughtCount += 1;
            eventMsg = {
              type: 'caught',
              reward: 750,
              pos: tp.pos.clone(),
              msg: `✈️⛓️🚓 도둑 비행기 조종사가 경찰에게 착륙 자수하여 체포되었습니다!! +750 🪙`,
            };
          }
        } else if (tp.state === 'caught') {
          tp.stateTimer -= dt;
          if (tp.stateTimer <= 0) {
            tp.state = 'flying';
            tp.pos.set(playerPos.x + 85, 32, playerPos.z - 65);
          }
        } else {
          tp.angle += dt * (isNight ? 0.52 : 0.36);
          const cx = currentMap.isHouseVillage ? 155 : playerPos.x;
          const cz = currentMap.isHouseVillage ? 0 : playerPos.z;
          const radX = 95;
          const radZ = 75;
          const nx = cx + Math.cos(tp.angle) * radX;
          const nz = cz + Math.sin(tp.angle * 1.35) * radZ;
          const ny = 28 + Math.sin(tp.angle * 2.1) * 7;
          tp.yaw = Math.atan2(nx - tp.pos.x, nz - tp.pos.z);
          tp.pos.set(nx, ny, nz);
          tp.group.position.copy(tp.pos);
          tp.group.rotation.set(Math.sin(tp.angle * 2.1) * 0.08, tp.yaw, -0.32);

          const horizD = Math.hypot(playerPos.x - tp.pos.x, playerPos.z - tp.pos.z);
          const d3 = playerPos.distanceTo(tp.pos);
          if (d3 <= 36 || horizD <= 22) {
            tp.catchProgress = Math.min(5.0, tp.catchProgress + dt);
            const whole = Math.floor(tp.catchProgress);
            if (whole >= 1 && whole < 5 && whole > tp.lastCatchWholeSec) {
              tp.lastCatchWholeSec = whole;
              eventMsg = {
                type: 'progress',
                pos: tp.pos.clone(),
                msg: `✈️🚨 도둑 비행기 추적 중!! ${whole}초 / 5초!`,
              };
            }
            if (tp.catchProgress >= 5.0) {
              tp.state = 'caught';
              tp.stateTimer = 4.0;
              tp.catchProgress = 0;
              tp.lastCatchWholeSec = 0;
              this.caughtCount += 1;
              eventMsg = {
                type: 'caught',
                reward: 750,
                pos: tp.pos.clone(),
                msg: `✈️⛓️🎉 하늘의 도둑 비행기 검거 완료!! +750 🪙`,
              };
            }
          } else {
            tp.catchProgress = Math.max(0, tp.catchProgress - dt * 0.7);
            if (tp.catchProgress < 0.2) tp.lastCatchWholeSec = 0;
          }
        }
      }
    }

    // ==================== 4. JET-BLACK THIEF GETAWAY SPEEDBOAT (RIVER IN HOUSE-VILLAGE & OCEAN!) ====================
    if (this.thiefBoat) {
      const tb = this.thiefBoat;
      const showBoat = this.boatAllowed && (currentMap.isHouseVillage || currentMap.isOcean);
      tb.group.visible = showBoat;
      if (showBoat) {
        if (tb.state === 'surrendering') {
          tb.stateTimer -= dt;
          if (tb.stateTimer <= 0) {
            tb.state = 'caught';
            tb.stateTimer = 4.0;
            this.caughtCount += 1;
            eventMsg = {
              type: 'caught',
              reward: 600,
              pos: tb.pos.clone(),
              msg: `🚤⛓️🚓 도둑 보트가 경찰에게 자수하여 체포되었습니다!! +600 🪙`,
            };
          }
        } else if (tb.state === 'caught') {
          tb.stateTimer -= dt;
          if (tb.stateTimer <= 0) {
            tb.state = 'boating';
          }
        } else {
          tb.phase += dt * 0.42;
          let bx, by, bz;
          if (currentMap.isHouseVillage) {
            // Races along the wide river right underneath the Red/Gold Suspension Bridge!
            bx = Math.sin(tb.phase * 1.7) * 20;
            bz = Math.cos(tb.phase * 0.85) * 165;
            by = -1.68 + Math.sin(elapsed * 4.2) * 0.1;
          } else {
            // Endless Ocean Thief Speedboat weaving around the player!
            bx = playerPos.x + Math.cos(tb.phase) * 78;
            bz = playerPos.z + Math.sin(tb.phase * 1.25) * 78;
            by = 0.18 + Math.sin(elapsed * 4.2) * 0.14;
          }
          tb.yaw = Math.atan2(bx - tb.pos.x, bz - tb.pos.z);
          tb.pos.set(bx, by, bz);
          tb.group.position.copy(tb.pos);
          tb.group.rotation.set(Math.sin(elapsed * 4.5) * 0.05, tb.yaw, Math.cos(tb.phase * 1.7) * 0.12);

          const dBoat = Math.hypot(playerPos.x - tb.pos.x, playerPos.z - tb.pos.z);
          if (dBoat <= 22.0) {
            tb.catchProgress = Math.min(5.0, tb.catchProgress + dt);
            const whole = Math.floor(tb.catchProgress);
            if (whole >= 1 && whole < 5 && whole > tb.lastCatchWholeSec) {
              tb.lastCatchWholeSec = whole;
              eventMsg = {
                type: 'progress',
                pos: tb.pos.clone(),
                msg: `🚤🚨 해상 도둑 보트 추격 중!! ${whole}초 / 5초!`,
              };
            }
            if (tb.catchProgress >= 5.0) {
              tb.state = 'caught';
              tb.stateTimer = 4.0;
              tb.catchProgress = 0;
              tb.lastCatchWholeSec = 0;
              this.caughtCount += 1;
              eventMsg = {
                type: 'caught',
                reward: 600,
                pos: tb.pos.clone(),
                msg: `🚤⛓️🎉 도둑 보트 해상 검거 완료!! +600 🪙`,
              };
            }
          } else {
            tb.catchProgress = Math.max(0, tb.catchProgress - dt * 0.7);
            if (tb.catchProgress < 0.2) tb.lastCatchWholeSec = 0;
          }
        }
      }
    }

    // ==================== 5. GIANT HYDRAULIC SKY-DROP SMOOSH PRESS ([4]) ====================
    if (this.smooshPress && this.smooshPress.active) {
      const sp = this.smooshPress;
      sp.timer += dt;
      if (sp.phase === 'drop') {
        const u = Math.min(1, sp.timer / 0.26);
        const eased = u * u;
        if (sp.targetThief && !sp.targetThief.smooshed) {
          sp.pos.copy(sp.targetThief.carPos);
          sp.groundY = sp.targetThief.carPos.y;
          sp.group.rotation.y = sp.targetThief.carYaw;
        }
        sp.group.position.set(sp.pos.x, THREE.MathUtils.lerp(sp.groundY + 24, sp.groundY + 0.35, eased), sp.pos.z);
        if (u >= 1) {
          sp.phase = 'hold';
          sp.timer = 0;
          if (sp.targetThief) {
            this._forceThiefSurrender(sp.targetThief, true);
            eventMsg = {
              type: 'smoosh',
              pos: sp.targetThief.carPos.clone(),
              msg: '🔨🥞💥 콰광!! 유압 스무시 프레스가 도둑 차를 완전 납작하게 눌렀습니다!! 도둑이 경찰에게 달려갑니다!',
            };
          }
        }
      } else if (sp.phase === 'hold') {
        if (sp.timer >= 0.65) {
          sp.phase = 'lift';
          sp.timer = 0;
        }
      } else if (sp.phase === 'lift') {
        const u = Math.min(1, sp.timer / 0.45);
        sp.group.position.y = THREE.MathUtils.lerp(sp.groundY + 0.35, sp.groundY + 28, u);
        if (u >= 1) {
          sp.active = false;
          sp.phase = 'idle';
          sp.group.visible = false;
          sp.targetThief = null;
        }
      }
    }

    return eventMsg;
  }
}

import * as THREE from 'three';

function createSansSkullFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Crisp Bone-White Sans Skull Face (NOT pink!) with Kirby's cute eyes, blush cheeks & happy smile!
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 512);

  // Iconic Rosy Hot-Pink Oval Kirby Blush Cheeks positioned right under the outer eyes!
  ctx.fillStyle = '#ff5c93';
  ctx.beginPath();
  ctx.ellipse(98, 300, 48, 24, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(414, 300, 48, 24, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Iconic Tall Glossy Oval Kirby Eyes (deep black outline -> vivid royal blue lower crescent -> crisp bright white upper highlight!)
  [184, 328].forEach((ex) => {
    // Tall black oval eye
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(ex, 212, 34, 86, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vivid sky-to-royal blue lower Kirby iris glow!
    const irisGrad = ctx.createLinearGradient(ex, 225, ex, 294);
    irisGrad.addColorStop(0, '#1d4ed8');
    irisGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(ex, 254, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Black pupil cap overlapping top of blue iris
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(ex, 228, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big bright glossy white upper catchlight oval (classic Kirby sparkle!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 162, 18, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Classic Adorable Open Happy Kirby "D"-Smile Mouth with Pink Tongue!
  ctx.fillStyle = '#9f1239';
  ctx.beginPath();
  ctx.moveTo(212, 324);
  ctx.quadraticCurveTo(256, 336, 300, 324);
  ctx.quadraticCurveTo(298, 404, 256, 404);
  ctx.quadraticCurveTo(214, 404, 212, 324);
  ctx.closePath();
  ctx.fill();

  // Cute rosy pink tongue inside Kirby's happy open mouth
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.ellipse(256, 382, 28, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp dark mouth outline
  ctx.strokeStyle = '#4c0519';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(212, 324);
  ctx.quadraticCurveTo(256, 336, 300, 324);
  ctx.quadraticCurveTo(298, 404, 256, 404);
  ctx.quadraticCurveTo(214, 404, 212, 324);
  ctx.closePath();
  ctx.stroke();

  return new THREE.CanvasTexture(c);
}

export class PlayerCharacter {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.visible = false;
    scene.add(this.root);

    this.active = false;
    this.pos = new THREE.Vector3();
    this.yaw = 0;
    this.vy = 0;
    this.grounded = true;
    this.walkCycle = 0;
    this.isMoving = false;
    this.isSprinting = false;
    this.isSitting = false;
    this.skiMode = false;
    this.skiSpeed = 0;
    this.skiGearGroup = null;
    this.seatedChair = null;
    this.sitStandPos = null;
    this.eatTimer = 0;
    this.snackIndex = -1;
    this.snackVariants = [];

    // 3D Fireable Pistol State!
    this.bullets = [];
    this.fireCooldown = 0;
    this.recoil = 0;
    this.katanaSlashTimer = 0;
    this.katanaSlashDir = 1;
    this.muzzleFlashTimer = 0;
    this.muzzleFlashMesh = null;
    this.muzzleLight = null;
    this.pistolMuzzleNode = null;

    this._buildSansModel();
  }

  _buildSansModel() {
    const boneMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 });
    const hoodieBlue = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.72 });
    const hoodFluffMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 });
    const whiteTeeMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.8 });
    const shortsBlack = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });
    const pinkSlipper = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.75 });

    // Body rig container (allows lively walk bob & jump squash)
    this.rig = new THREE.Group();
    this.root.add(this.rig);

    // 1. CLASSIC SANS WHITE SKULL HEAD (WITH ONLY THE FRONT FACE MAPPED TO KIRBY'S CUTE FACE!) + MAYOR TOP HAT!
    const faceTex = createSansSkullFaceTexture();
    const skullMats = [
      boneMat, // +x
      boneMat, // -x
      boneMat, // +y
      boneMat, // -y
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.4 }), // +z (Kirby face on Sans's skull!)
      boneMat, // -z
    ];
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.48, 0);

    const skullMain = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.5), skullMats);
    skullMain.castShadow = true;
    const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), boneMat);
    cheekL.position.set(-0.24, -0.08, 0.04);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.24;

    // Keep invisible placeholder ref so animations never cover Kirby's sparkling eyes!
    this.cyanEyeGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.01, 6, 6),
      new THREE.MeshBasicMaterial({ color: '#ffb3d9', transparent: true, opacity: 0 })
    );
    this.cyanEyeGlow.visible = false;
    this.eyeLight = new THREE.PointLight('#f472b6', 0.9, 3.5);
    this.eyeLight.position.set(0, 0.05, 0.48);
    this.headGroup.add(skullMain, cheekL, cheekR, this.cyanEyeGlow, this.eyeLight);

    // 🎩👑 Mayor's Top Hat + Red Ceremonial Sash!
    const mayorHatMat = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', roughness: 0.25, metalness: 0.35, clearcoat: 0.8 });
    const mayorGoldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 });
    const mayorSashMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.5 });
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), mayorHatMat);
    hatBrim.position.set(0, 0.27, 0);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.38, 16), mayorHatMat);
    hatCrown.position.set(0, 0.47, 0);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.08, 16), mayorGoldMat);
    hatBand.position.set(0, 0.33, 0);
    this.headGroup.add(hatBrim, hatCrown, hatBand);
    this.rig.add(this.headGroup);

    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.39), mayorSashMat);
    sash.position.set(0, 0.9, 0.04);
    sash.rotation.z = 0.58;
    const sashMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), mayorGoldMat);
    sashMedallion.rotation.x = Math.PI / 2;
    sashMedallion.position.set(0.15, 0.98, 0.24);
    this.rig.add(sash, sashMedallion);

    // 2. CLASSIC SANS BODY: FLUFFY GREY HOOD COLLAR + BLUE OPEN ZIP-UP HOODIE + WHITE TEE!
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.09, 8, 16), hoodFluffMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.18, -0.02);
    this.rig.add(collar);

    const backHood = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), hoodFluffMat);
    backHood.scale.set(1.1, 0.75, 0.8);
    backHood.position.set(0, 1.16, -0.22);
    this.rig.add(backHood);

    const innerTee = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.34), whiteTeeMat);
    innerTee.position.set(0, 0.88, 0.03);
    innerTee.castShadow = true;
    this.rig.add(innerTee);

    const jacketBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.22), hoodieBlue);
    jacketBack.position.set(0, 0.88, -0.1);
    jacketBack.castShadow = true;
    const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.62, 0.26), hoodieBlue);
    flapL.position.set(-0.22, 0.88, 0.08);
    flapL.castShadow = true;
    const flapR = flapL.clone();
    flapR.position.x = 0.22;
    this.rig.add(jacketBack, flapL, flapR);

    // 3. CLASSIC SANS BLUE HOODIE ARMS + SKELETON HANDS
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.39, 1.12, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.22), hoodieBlue);
      sleeve.position.set(0, -0.21, 0);
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), boneMat);
      hand.position.set(0, -0.47, 0.03);
      pivot.add(sleeve, hand);
      this.rig.add(pivot);
      return pivot;
    };
    this.armL = makeArm(-1);
    this.armR = makeArm(1);

    // 🍣🍫🍬🍔🍕🍰 6 DELICIOUS 3D HANDHELD FOODS mounted in Sans's Left Hand for [3] Eat Animation!
    const snackGroup = new THREE.Group();
    snackGroup.position.set(0.02, -0.49, 0.14);

    // 1) 🍣 Salmon Sushi Nigiri + Wooden Chopsticks!
    const foodSushi = new THREE.Group();
    const suRice = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }));
    const suFish = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.34), new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.3 }));
    suFish.position.y = 0.065;
    const suNori = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.07), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 }));
    suNori.position.y = 0.03;
    const chopMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.6 });
    const chop1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.44, 6), chopMat);
    chop1.rotation.x = Math.PI / 2;
    chop1.position.set(0.09, 0.02, -0.06);
    const chop2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.44, 6), chopMat);
    chop2.rotation.x = Math.PI / 2;
    chop2.position.set(-0.09, 0.02, -0.06);
    foodSushi.add(suRice, suFish, suNori, chop1, chop2);

    // 2) 🍫 Foil-Wrapped Chocolate Bar
    const foodChoco = new THREE.Group();
    const chBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.42), new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.45 }));
    const chFoil = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.09, 0.24), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.85, roughness: 0.2 }));
    chFoil.position.z = -0.1;
    foodChoco.add(chBar, chFoil);

    // 3) 🍬 Bright Rainbow Wrapped Candy
    const foodCandy = new THREE.Group();
    const caMat = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 0.4, roughness: 0.2 });
    const caBody = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), caMat);
    caBody.scale.set(1.25, 0.85, 0.9);
    const caTwL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 6), caMat);
    caTwL.rotation.z = Math.PI / 2;
    caTwL.position.x = 0.17;
    const caTwR = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 6), caMat);
    caTwR.rotation.z = -Math.PI / 2;
    caTwR.position.x = -0.17;
    foodCandy.add(caBody, caTwL, caTwR);

    // 4) 🍔 Cheeseburger
    const foodBurger = new THREE.Group();
    const sBunMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 });
    const sPattyMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.8 });
    const sCheeseMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.45 });
    const sBot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.05, 12), sBunMat);
    const sPatty = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.045, 12), sPattyMat);
    sPatty.position.y = 0.045;
    const sCheese = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.02, 0.23), sCheeseMat);
    sCheese.position.y = 0.075;
    const sTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), sBunMat);
    sTop.scale.set(1, 0.55, 1);
    sTop.position.y = 0.11;
    foodBurger.add(sBot, sPatty, sCheese, sTop);

    // 5) 🍕 Pepperoni Pizza Slice
    const foodPizza = new THREE.Group();
    const pzSlice = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 3), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.55 }));
    pzSlice.rotation.x = Math.PI / 2;
    pzSlice.scale.set(1.0, 1.0, 0.22);
    const pzCrust = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.08), sBunMat);
    pzCrust.position.z = -0.18;
    const pzPep1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 8), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
    pzPep1.position.set(0.04, 0.04, 0.02);
    const pzPep2 = pzPep1.clone();
    pzPep2.position.set(-0.05, 0.04, -0.05);
    foodPizza.add(pzSlice, pzCrust, pzPep1, pzPep2);

    // 6) 🍰 Strawberry Cream Cake Slice
    const foodCake = new THREE.Group();
    const ckBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.3), new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.4 }));
    ckBase.position.y = 0.06;
    const ckIcing = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.31), new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.3 }));
    ckIcing.position.y = 0.17;
    const ckBerry = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 8), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    ckBerry.position.y = 0.24;
    foodCake.add(ckBase, ckIcing, ckBerry);

    // Extra Sushi Varieties for the Infinite Sushi Bar (Salmon, Tuna, Tamago Egg, Shrimp Ebi!)
    const makeSushiVariant = (topHex, hasNoriBand = true) => {
      const g = new THREE.Group();
      const rice = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }));
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.34), new THREE.MeshStandardMaterial({ color: topHex, roughness: 0.3 }));
      top.position.y = 0.065;
      g.add(rice, top);
      if (hasNoriBand) {
        const nori = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.07), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 }));
        nori.position.y = 0.03;
        g.add(nori);
      }
      return g;
    };
    const foodSushiTuna = makeSushiVariant('#dc2626', false);
    const foodSushiEgg = makeSushiVariant('#facc15', true);
    const foodSushiShrimp = makeSushiVariant('#fb923c', false);

    this.snackVariants = [
      { id: 'sushi', group: 'sushi', label: '🍣 Salmon Sushi (연어 초밥)', mesh: foodSushi },
      { id: 'sushi_tuna', group: 'sushi', label: '🍣 Tuna Sushi (참치 초밥)', mesh: foodSushiTuna },
      { id: 'sushi_egg', group: 'sushi', label: '🍣 Tamago Egg Sushi (계란 초밥)', mesh: foodSushiEgg },
      { id: 'sushi_shrimp', group: 'sushi', label: '🍤 Shrimp Ebi Sushi (새우 초밥)', mesh: foodSushiShrimp },
      { id: 'chocolate', group: 'sweet', label: '🍫 Chocolate Bar', mesh: foodChoco },
      { id: 'candy', group: 'sweet', label: '🍬 Candy', mesh: foodCandy },
      { id: 'burger', group: 'burger', label: '🍔 Burger', mesh: foodBurger },
      { id: 'pizza', group: 'pizza', label: '🍕 Pizza', mesh: foodPizza },
      { id: 'cake', group: 'cake', label: '🍰 Strawberry Cake', mesh: foodCake },
    ];
    this.snackVariants.forEach((sv) => {
      sv.mesh.visible = false;
      snackGroup.add(sv.mesh);
    });
    snackGroup.visible = false;
    this.armL.add(snackGroup);
    this.snackMesh = snackGroup;

    // 3.5. ARSENAL OF KATANA + 5 AWESOME 3D GUNS MOUNTED IN SANS'S RIGHT HAND! ([N] Katana / [M] Cycle!)
    const pistolGroup = new THREE.Group();
    // Oriented so when armR aims forward (-PI/2 around X), blade/barrel points straight forward (+Z)!
    pistolGroup.position.set(0.03, -0.49, 0.08);
    pistolGroup.rotation.x = Math.PI / 2;

    const slideMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.2 });
    this.pistolSlideMat = slideMat;
    this.goldenPistol = false;
    this.speedBuffTimer = 0;
    const gripMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.7 });
    const rifleWoodMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.65 });
    const gunDarkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.28 });
    const goldAccentMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.5, metalness: 0.9, roughness: 0.2 });
    const sightMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const plasmaMat = new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#c084fc', emissiveIntensity: 1.5, metalness: 0.7 });

    // WEAPON 1: 🔫 Tactical Pistol (scaled clearly visible from 3rd person!)
    const wPistol = new THREE.Group();
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.52), slideMat);
    slide.position.set(0, 0.1, 0.18);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.13), gripMat);
    grip.position.set(0, -0.04, -0.02);
    grip.rotation.x = 0.22;
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.08), sightMat);
    sight.position.set(0, 0.19, 0.36);
    wPistol.add(slide, grip, sight);

    // WEAPON 2: 🔥 Assault Rifle (AK-47 / Tactical Carbine!)
    const wRifle = new THREE.Group();
    const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.78), gunDarkMat);
    rBody.position.set(0, 0.11, 0.26);
    const rStock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.36), rifleWoodMat);
    rStock.position.set(0, 0.08, -0.26);
    const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.58, 8), slideMat);
    rBarrel.rotation.x = Math.PI / 2;
    rBarrel.position.set(0, 0.13, 0.86);
    const rMag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.12), goldAccentMat);
    rMag.position.set(0, -0.09, 0.36);
    rMag.rotation.x = 0.28;
    const rScope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 8), sightMat);
    rScope.rotation.x = Math.PI / 2;
    rScope.position.set(0, 0.23, 0.24);
    wRifle.add(rBody, rStock, rBarrel, rMag, rScope);

    // WEAPON 3: 💥 Heavy Pump Shotgun!
    const wShotgun = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.62), gunDarkMat);
    sBody.position.set(0, 0.1, 0.2);
    const sBarrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.85, 10), slideMat);
    sBarrelTop.rotation.x = Math.PI / 2;
    sBarrelTop.position.set(0, 0.15, 0.66);
    const sPump = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.34), new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.5 }));
    sPump.position.set(0, 0.06, 0.68);
    const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.32), rifleWoodMat);
    sStock.position.set(0, 0.05, -0.2);
    wShotgun.add(sBody, sBarrelTop, sPump, sStock);

    // WEAPON 4: 🎯 Long-Range Rail Sniper Rifle!
    const wSniper = new THREE.Group();
    const snBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.88), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.2 }));
    snBody.position.set(0, 0.1, 0.28);
    const snBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.15, 10), slideMat);
    snBarrel.rotation.x = Math.PI / 2;
    snBarrel.position.set(0, 0.14, 1.12);
    const snScope = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.46, 10), gunDarkMat);
    snScope.rotation.x = Math.PI / 2;
    snScope.position.set(0, 0.26, 0.28);
    const snLens = new THREE.Mesh(new THREE.CircleGeometry(0.055, 10), new THREE.MeshBasicMaterial({ color: '#22c55e' }));
    snLens.position.set(0, 0.26, 0.52);
    const snLaser = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 1.8), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.65 }));
    snLaser.position.set(0, 0.14, 2.2);
    wSniper.add(snBody, snBarrel, snScope, snLens, snLaser);

    // WEAPON 5: ⚡ Sci-Fi Plasma Minigun (Spinning 3-Barrel Gatling!)
    const wMinigun = new THREE.Group();
    const mgCore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.56, 12), gunDarkMat);
    mgCore.rotation.x = Math.PI / 2;
    mgCore.position.set(0, 0.1, 0.22);
    const mgGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.18, 12), plasmaMat);
    mgGlow.rotation.x = Math.PI / 2;
    mgGlow.position.set(0, 0.1, 0.26);
    this.minigunBarrels = new THREE.Group();
    this.minigunBarrels.position.set(0, 0.1, 0.8);
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.78, 8), slideMat);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(ang) * 0.085, Math.sin(ang) * 0.085, 0);
      this.minigunBarrels.add(b);
    }
    wMinigun.add(mgCore, mgGlow, this.minigunBarrels);

    // WEAPON 0: ⚔️🌊 BLACK NICHIRIN KATANA (Vertical Upright "I" Grip — Drawn & Used with [N]!)
    const wKatana = new THREE.Group();
    const hiltMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.7 });
    const hiltWrapMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.55 });
    const bladeBlackMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.92, roughness: 0.14 });
    const bladeEdgeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', emissive: '#38bdf8', emissiveIntensity: 0.5, metalness: 0.96, roughness: 0.08 });
    const tsubaMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.88, roughness: 0.2 });

    // Built straight upright along +Y so Sans holds the katana vertically like the alphabet letter "I"!
    const kHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.34, 8), hiltMat);
    kHilt.position.set(0, -0.02, 0.04);
    const kPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 10), tsubaMat);
    kPommel.position.set(0, -0.19, 0.04);
    for (let d = 0; d < 4; d++) {
      const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.046, 0.048), hiltWrapMat);
      wrap.position.set(0, -0.13 + d * 0.072, 0.04);
      wKatana.add(wrap);
    }
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.03, 12), tsubaMat);
    tsuba.position.set(0, 0.16, 0.04);
    const tsubaRim = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.014, 8, 16), goldAccentMat);
    tsubaRim.rotation.x = Math.PI / 2;
    tsubaRim.position.set(0, 0.16, 0.04);
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.96, 0.064), bladeBlackMat);
    kBlade.position.set(0, 0.65, 0.04);
    const kEdge = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.98, 0.018), bladeEdgeMat);
    kEdge.position.set(0, 0.66, 0.076);
    const kTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 4), bladeEdgeMat);
    kTip.scale.set(0.38, 1.0, 0.9);
    kTip.position.set(0, 1.21, 0.04);
    const slashArcMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.katanaSlashArc = new THREE.Mesh(new THREE.RingGeometry(0.58, 1.38, 22, 1, -Math.PI * 0.45, Math.PI * 0.9), slashArcMat);
    this.katanaSlashArc.rotation.x = Math.PI / 2;
    this.katanaSlashArc.position.set(0, 0.42, 0.15);
    this.katanaSlashArcMat = slashArcMat;
    wKatana.add(kHilt, kPommel, tsuba, tsubaRim, kBlade, kEdge, kTip, this.katanaSlashArc);
    this.katanaMesh = wKatana;

    this.weaponList = [
      { id: 'katana', name: '⚔️🌊 블랙 카타나 (BLACK KATANA)', mesh: wKatana, isKatana: true, cooldown: 0.24, pellets: 1, spread: 0, speed: 68, color: '#38bdf8', len: 1.8, rad: 0.14, recoil: 0, muzzleZ: 1.25 },
      { id: 'pistol', name: '🔫 택티컬 권총 (PISTOL)', mesh: wPistol, cooldown: 0.20, pellets: 1, spread: 0, speed: 120, color: '#38bdf8', len: 1.0, rad: 0.05, recoil: 0.36, muzzleZ: 0.52 },
      { id: 'rifle', name: '🔥 돌격 소총 AK (ASSAULT RIFLE)', mesh: wRifle, cooldown: 0.10, pellets: 1, spread: 0.03, speed: 138, color: '#fb923c', len: 1.2, rad: 0.05, recoil: 0.28, muzzleZ: 1.15 },
      { id: 'shotgun', name: '💥 펌프 샷건 (PUMP SHOTGUN)', mesh: wShotgun, cooldown: 0.42, pellets: 5, spread: 0.18, speed: 112, color: '#facc15', len: 0.85, rad: 0.055, recoil: 0.62, muzzleZ: 1.08 },
      { id: 'sniper', name: '🎯 레일 저격총 (RAIL SNIPER)', mesh: wSniper, cooldown: 0.48, pellets: 1, spread: 0, speed: 210, color: '#22d3ee', len: 2.6, rad: 0.075, recoil: 0.58, muzzleZ: 1.65 },
      { id: 'minigun', name: '⚡ 플라즈마 미니건 (MINIGUN)', mesh: wMinigun, cooldown: 0.06, pellets: 1, spread: 0.06, speed: 145, color: '#e879f9', len: 1.1, rad: 0.06, recoil: 0.18, muzzleZ: 1.22 },
    ];
    this.weaponIdx = -1; // -1 = Holstered (맨손), 0..4 = 5 distinct 3D Guns!
    this.weaponList.forEach((w) => {
      w.mesh.visible = false;
      pistolGroup.add(w.mesh);
    });

    // Muzzle flash star & point light
    const flashGeo = new THREE.ConeGeometry(0.18, 0.55, 7);
    flashGeo.rotateX(Math.PI / 2);
    this.muzzleFlashMesh = new THREE.Mesh(
      flashGeo,
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.muzzleFlashMesh.position.set(0, 0.11, 0.68);
    this.muzzleFlashMesh.visible = false;

    this.muzzleLight = new THREE.PointLight('#fb923c', 0, 14);
    this.muzzleLight.position.set(0, 0.11, 0.72);

    this.pistolMuzzleNode = new THREE.Object3D();
    this.pistolMuzzleNode.position.set(0, 0.11, 0.55);

    pistolGroup.add(this.muzzleFlashMesh, this.muzzleLight, this.pistolMuzzleNode);
    this.pistolGroup = pistolGroup;
    this.gunEquipped = false; // Press [N] anytime to draw & cycle 5 3D Guns!
    this.pistolGroup.visible = false;
    this.armR.add(pistolGroup);
    this._escDir = 0;

    // 4. BLACK BASKETBALL SHORTS WITH WHITE SIDE STRIPES + SKELETON SHINS + PINK SLIPPERS!
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.34), shortsBlack);
    // 4. CLASSIC SANS BLACK SHORTS + PINK SLIPPERS!
    const makeLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.16, 0.52, 0);

      const shortLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.28), shortsBlack);
      shortLeg.position.set(0, -0.13, 0);
      shortLeg.castShadow = true;

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.07), whiteTeeMat);
      stripe.position.set(side * 0.125, -0.13, 0);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.22, 8), boneMat);
      shin.position.set(0, -0.34, 0);

      const slipper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.34), pinkSlipper);
      slipper.position.set(0, -0.46, 0.06);
      slipper.castShadow = true;

      pivot.add(shortLeg, stripe, shin, slipper);
      this.rig.add(pivot);
      return pivot;
    };
    this.legL = makeLeg(-1);
    this.legR = makeLeg(1);

    // ⛷️ 3D RACING SKIS + SKI POLES (Toggleable on snow with [4] while on foot!)
    const skiGroup = new THREE.Group();
    const skiMat = new THREE.MeshPhysicalMaterial({ color: '#0ea5e9', metalness: 0.45, roughness: 0.2, clearcoat: 0.9 });
    const tipMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const poleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.2 });
    [-0.2, 0.2].forEach((sx) => {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 1.9), skiMat);
      board.position.set(sx, 0.03, 0.14);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.28), tipMat);
      tip.position.set(sx, 0.1, 1.15);
      tip.rotation.x = -0.45;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.15, 6), poleMat);
      pole.position.set(sx * 2.4, 0.56, -0.05);
      pole.rotation.x = 0.28;
      skiGroup.add(board, tip, pole);
    });
    skiGroup.visible = false;
    this.rig.add(skiGroup);
    this.skiGearGroup = skiGroup;
  }

  toggleSkiMode(forceState = null) {
    this.skiMode = typeof forceState === 'boolean' ? forceState : !this.skiMode;
    if (this.skiGearGroup) this.skiGearGroup.visible = this.skiMode;
    if (!this.skiMode) this.skiSpeed = 0;
    return this.skiMode;
  }

  /**
   * Spawn Sans right next to the driver's door of the Bugatti Chiron!
   */
  spawnBesideCar(carPos, carYaw) {
    const leftSide = new THREE.Vector3(-Math.cos(carYaw), 0, Math.sin(carYaw));
    this.pos.copy(carPos).addScaledVector(leftSide, 2.55);
    this.yaw = carYaw;
    this.vy = 0;
    this.grounded = true;
    this.active = true;
    this.root.visible = true;
    this.root.position.copy(this.pos);
    this.root.rotation.set(0, this.yaw, 0);
  }

  hide() {
    this.active = false;
    this.root.visible = false;
  }

  /**
   * Upgrade Sans's 3D Pistol to the Convenience Store Golden Rapid-Fire Pistol!
   */
  upgradeGoldenPistol() {
    this.goldenPistol = true;
    if (this.pistolSlideMat) {
      this.pistolSlideMat.color.set('#facc15');
      this.pistolSlideMat.emissive.set('#ca8a04');
      this.pistolSlideMat.emissiveIntensity = 0.65;
    }
  }

  equipWeapon(idx) {
    this.weaponIdx = idx;
    this.gunEquipped = idx >= 0 && idx < this.weaponList.length;
    if (this.pistolGroup) this.pistolGroup.visible = this.gunEquipped;
    this.weaponList.forEach((w, i) => {
      w.mesh.visible = i === idx;
    });
    if (this.gunEquipped) {
      const w = this.weaponList[idx];
      if (this.pistolMuzzleNode) this.pistolMuzzleNode.position.z = w.muzzleZ;
      if (this.muzzleFlashMesh) this.muzzleFlashMesh.position.z = w.muzzleZ + 0.16;
      if (this.muzzleLight) this.muzzleLight.position.z = w.muzzleZ + 0.2;
      return w;
    }
    return null;
  }

  cycleGun() {
    const nextIdx = this.weaponIdx >= this.weaponList.length - 1 ? -1 : this.weaponIdx + 1;
    return this.equipWeapon(nextIdx);
  }

  toggleGun() {
    if (this.gunEquipped) {
      this.equipWeapon(-1);
      return false;
    }
    this.equipWeapon(0);
    return true;
  }

  isKatanaEquipped() {
    const w = this.weaponList[this.weaponIdx];
    return !!(this.gunEquipped && w && w.isKatana);
  }

  /**
   * Fire Tanjiro's equipped weapon — swings the Black Nichirin Katana with a glowing Water Breathing Slash Wave,
   * OR fires any of the 5 3D Guns!
   */
  shoot() {
    if (!this.active || !this.gunEquipped || this.fireCooldown > 0) return false;
    const w = this.weaponList[this.weaponIdx] || this.weaponList[0];

    if (w.isKatana) {
      // ⚔️🌊 WATER BREATHING NICHIRIN KATANA SLASH!
      this.fireCooldown = w.cooldown;
      this.katanaSlashTimer = 0.26;
      this.katanaSlashDir = -(this.katanaSlashDir || 1);
      this.root.updateMatrixWorld(true);
      const dir = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)).normalize();
      const slashOrigin = this.pos.clone().add(new THREE.Vector3(0, 1.15, 0)).addScaledVector(dir, 1.35);

      const waveGeo = new THREE.TorusGeometry(0.95, 0.11, 8, 18, Math.PI * 0.82);
      const waveMat = new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const waveMesh = new THREE.Mesh(waveGeo, waveMat);
      waveMesh.position.copy(slashOrigin);
      waveMesh.rotation.set(Math.PI / 2, this.yaw, this.katanaSlashDir * 0.35);
      this.scene.add(waveMesh);
      this.bullets.push({
        mesh: waveMesh,
        pos: slashOrigin.clone(),
        vel: dir.multiplyScalar(w.speed),
        age: 0,
        maxLife: 0.38,
      });
      return true;
    }

    const isGold = this.goldenPistol && w.id === 'pistol';
    this.fireCooldown = isGold ? 0.085 : w.cooldown;
    this.recoil = isGold ? 0.24 : w.recoil;
    this.muzzleFlashTimer = 0.06;

    this.root.updateMatrixWorld(true);
    const muzzleWorld = new THREE.Vector3();
    if (this.pistolMuzzleNode) {
      this.pistolMuzzleNode.getWorldPosition(muzzleWorld);
    } else {
      muzzleWorld.copy(this.pos).add(new THREE.Vector3(0, 1.15, 0));
    }

    const pellets = w.pellets || 1;
    const bColor = isGold ? '#facc15' : w.color;
    const bRad = isGold ? 0.068 : w.rad;
    const bLen = isGold ? 1.25 : w.len;

    for (let p = 0; p < pellets; p++) {
      const yawOffset = pellets > 1
        ? ((p / (pellets - 1)) - 0.5) * w.spread + (Math.random() - 0.5) * 0.03
        : (Math.random() - 0.5) * (w.spread || 0);
      const shotYaw = this.yaw + yawOffset;
      const dir = new THREE.Vector3(Math.sin(shotYaw), 0, Math.cos(shotYaw)).normalize();

      const bGeo = new THREE.CylinderGeometry(bRad, bRad, bLen, 6);
      bGeo.rotateX(Math.PI / 2);
      const bMat = new THREE.MeshBasicMaterial({ color: bColor });
      const mesh = new THREE.Mesh(bGeo, bMat);
      mesh.position.copy(muzzleWorld);
      mesh.rotation.y = shotYaw;
      this.scene.add(mesh);

      this.bullets.push({
        mesh,
        pos: muzzleWorld.clone(),
        vel: dir.multiplyScalar(w.speed),
        age: 0,
        maxLife: 1.45,
      });
    }
    return true;
  }

  updateBullets(dt, currentMap, playerCarModel, playerCarPos, particles) {
    const hits = [];
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.age += dt;
      b.pos.addScaledVector(b.vel, dt);
      b.mesh.position.copy(b.pos);

      let hitPos = null;
      let hitTarget = null;

      // Check hit against AI traffic cars / parked cars / sinkable boats & warships!
      if (currentMap && currentMap.trafficCars) {
        for (const tc of currentMap.trafficCars) {
          if (Math.hypot(b.pos.x - tc.pos.x, b.pos.z - tc.pos.z) < (tc.radius || 2.1) + 0.85) {
            hitPos = b.pos.clone();
            if (tc.type === 'boat') {
              if (!tc.sinking) {
                tc.boatHits = (tc.boatHits || 0) + 1;
                if (tc.boatHits >= 10) {
                  tc.sinking = true;
                  tc.sinkTimer = 0;
                  hitTarget = 'boatSunk';
                } else {
                  hitTarget = `boatHit:${tc.boatHits}`;
                }
              } else {
                hitTarget = 'boatSunk';
              }
            } else {
              hitTarget = 'traffic';
              const pushDir = b.vel.clone().setY(0);
              if (pushDir.lengthSq() < 0.01) pushDir.set(1, 0, 0);
              pushDir.normalize();
              // Strictly grounded crash & explosion (knockVel.y = 0 -> never floats into the air!)
              tc.knockTimer = 3.2;
              tc.knockVel.copy(pushDir).multiplyScalar(15);
              tc.knockVel.y = 0;
              tc.knockSpin = (Math.random() > 0.5 ? 1 : -1) * 6.5;
              if (!tc.charred && tc.mesh) {
                tc.charred = true;
                tc.mesh.scale.y *= 0.82;
                tc.mesh.traverse((ch) => {
                  if (ch.isMesh && ch.material && ch.material.color) {
                    ch.material = ch.material.clone();
                    ch.material.color.set('#141418');
                  }
                });
              }
            }
            break;
          }
        }
      }

      // Check hit against destructible cones!
      if (!hitPos && currentMap && currentMap.destructibles) {
        for (const d of currentMap.destructibles) {
          if (!d.hit && Math.hypot(b.pos.x - d.mesh.position.x, b.pos.z - d.mesh.position.z) < 1.3) {
            hitPos = b.pos.clone();
            hitTarget = 'cone';
            d.hit = true;
            d.respawnTimer = 14;
            d.vel.copy(b.vel).normalize().multiplyScalar(18);
            d.vel.y = 7;
            d.angVel.set(10, 10, 10);
            break;
          }
        }
      }

      // Check hit against player's own parked car (leaves realistic bullet spark & dent!)
      if (!hitPos && playerCarPos && playerCarModel && Math.hypot(b.pos.x - playerCarPos.x, b.pos.z - playerCarPos.z) < 2.2) {
        hitPos = b.pos.clone();
        hitTarget = 'playerCar';
        const normal = b.vel.clone().normalize();
        playerCarModel.applyImpactDamage(hitPos, normal, 7.5, new THREE.Vector3());
      }

      if (hitPos || b.age >= b.maxLife) {
        if (hitPos && particles) {
          particles.emitCrashBurst(hitPos, new THREE.Vector3(0, 1, 0), 0.35, false);
          hits.push({ pos: hitPos, target: hitTarget });
        }
        this.scene.remove(b.mesh);
        this.bullets.splice(i, 1);
      }
    }
    return hits;
  }

  toggleSit(chair = null) {
    if (this.isSitting) {
      this.isSitting = false;
      if (this.seatedChair && this.sitStandPos) {
        this.pos.copy(this.sitStandPos);
      }
      this.seatedChair = null;
      this.sitStandPos = null;
      return { sitting: false, chair: null };
    }
    // Strictly require standing right next to a chair — NEVER sit in empty air away from a chair!
    if (!chair) {
      return { sitting: false, chair: null, tooFar: true };
    }
    this.isSitting = true;
    this.sitStandPos = this.pos.clone();
    this.seatedChair = chair;
    this.pos.copy(chair.pos);
    this.yaw = chair.yaw;
    this.vy = 0;
    this.grounded = true;
    return { sitting: true, chair };
  }

  _resolveTableAllowedSnacks(preferredFoodId = null) {
    const chair = this.isSitting ? this.seatedChair : null;
    const rawPref = preferredFoodId || (chair && chair.preferredFood) || null;
    const chairAct = chair && chair.activity ? String(chair.activity).toLowerCase() : '';
    const chairLbl = chair && chair.label ? String(chair.label).toLowerCase() : '';

    // 🍣 Infinite Sushi Seat -> STRICTLY ONLY Sushi varieties (Salmon, Tuna, Tamago, Shrimp)!
    if (chairAct === 'sushi' || rawPref === 'sushi' || chairLbl.includes('sushi') || chairLbl.includes('초밥')) {
      return this.snackVariants.map((v, i) => (v.group === 'sushi' ? i : -1)).filter((i) => i >= 0);
    }
    // 🍔🍕🍰🍫 Table-specific dining: matches whatever table the player is seated at!
    let targetId = rawPref;
    if (!targetId && chair) {
      if (chairLbl.includes('버거') || chairLbl.includes('burger')) targetId = 'burger';
      else if (chairLbl.includes('피자') || chairLbl.includes('pizza')) targetId = 'pizza';
      else if (chairLbl.includes('디저트') || chairLbl.includes('케이크') || chairLbl.includes('카페') || chairLbl.includes('cake') || chairLbl.includes('dessert')) targetId = 'cake';
      else if (chairLbl.includes('사탕') || chairLbl.includes('초콜릿') || chairLbl.includes('candy') || chairLbl.includes('sweet')) targetId = 'sweet';
    }
    if (targetId === 'sweet') {
      return this.snackVariants.map((v, i) => (v.group === 'sweet' ? i : -1)).filter((i) => i >= 0);
    }
    if (targetId) {
      const match = this.snackVariants.map((v, i) => (v.id === targetId || v.group === targetId ? i : -1)).filter((i) => i >= 0);
      if (match.length > 0) return match;
    }
    return this.snackVariants.map((_, i) => i);
  }

  triggerEat(preferredFoodId = null) {
    this.eatTimer = 3.0;
    if (this.snackVariants && this.snackVariants.length > 0) {
      const allowed = this._resolveTableAllowedSnacks(preferredFoodId);
      const curPos = allowed.indexOf(this.snackIndex);
      this.snackIndex = curPos >= 0 ? allowed[(curPos + 1) % allowed.length] : allowed[0];
      this.snackVariants.forEach((v, idx) => {
        v.mesh.visible = idx === this.snackIndex;
      });
      if (this.snackMesh) this.snackMesh.visible = true;
      return this.snackVariants[this.snackIndex].label;
    }
    if (this.snackMesh) this.snackMesh.visible = true;
    return '🍔 Burger';
  }

  /**
   * Update walkable character movement, jump, portal triggers, and Sans animations!
   */
  update(dt, elapsed, input, currentMap, carPos, nukeSystem = null) {
    const events = {
      enterRaceTrack: false,
      enterHighway: false,
      enterWideHighway: false,
      enterHouse: false,
      enterSeoul: false,
      enterVillage: false,
      enterBusMinigame: false,
      enterMoon: false,
      enterDriftPark: false,
    };
    if (!this.active) return events;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 2.4);
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      if (this.muzzleFlashMesh) this.muzzleFlashMesh.visible = true;
      if (this.muzzleLight) this.muzzleLight.intensity = 10;
    } else {
      if (this.muzzleFlashMesh) this.muzzleFlashMesh.visible = false;
      if (this.muzzleLight) this.muzzleLight.intensity = 0;
    }

    // Turning with A/D (Left/Right) + Walking/Skiing Forward/Backward with W/S (Up/Down)
    const turnIn = (input.left ? 1 : 0) - (input.right ? 1 : 0);
    const moveIn = (input.up ? 1 : 0) - (input.down ? 1 : 0);
    this.isSprinting = !!input.boost;

    const onSnowSlope = Boolean(currentMap && (currentMap.isSkiResort || currentMap.isSnowMountain));
    if (this.skiGearGroup) this.skiGearGroup.visible = this.skiMode;

    if (this.skiMode) {
      // ⛷️❄️ AUTHENTIC DOWNHILL CARVING SKI PHYSICS FOR SANS (ONLY slides on Snow/Ice — NO sliding on roads/grass, NO W/S!)
      this.yaw += turnIn * 2.15 * dt;
      if (onSnowSlope) {
        const fwdSki = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        const rightSki = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        let slopeBoost = 4.5;
        if (currentMap && typeof currentMap.getSlopeGradientAt === 'function') {
          const grad = currentMap.getSlopeGradientAt(this.pos.x, this.pos.z);
          const downhill = -(grad.dx * fwdSki.x + grad.dz * fwdSki.z);
          slopeBoost = Math.max(2.5, downhill * 52);
        }
        const targetSkiSpd = Math.min(34, Math.max(10, this.skiSpeed + slopeBoost * dt));
        this.skiSpeed = THREE.MathUtils.lerp(this.skiSpeed, targetSkiSpd, Math.min(1, dt * 2.4));
        this.isMoving = true;
        this.pos.addScaledVector(fwdSki, this.skiSpeed * dt);
        if (Math.abs(turnIn) > 0.05) {
          this.pos.addScaledVector(rightSki, -turnIn * 6.5 * dt);
        }
        this.rig.rotation.z = THREE.MathUtils.lerp(this.rig.rotation.z, -turnIn * 0.36, Math.min(1, dt * 8));
      } else {
        this.skiSpeed = 0;
        this.isMoving = false;
        this.rig.rotation.z = THREE.MathUtils.lerp(this.rig.rotation.z, 0, Math.min(1, dt * 10));
      }
    } else {
      this.rig.rotation.z = THREE.MathUtils.lerp(this.rig.rotation.z, 0, Math.min(1, dt * 10));
      this.yaw += turnIn * 2.65 * dt;
      if (this.speedBuffTimer > 0) this.speedBuffTimer = Math.max(0, this.speedBuffTimer - dt);
      const buffMult = this.speedBuffTimer > 0 ? 1.65 : 1.0;
      const moveSpeed = (this.isSprinting ? 14.5 : 7.4) * buffMult;
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      this.isMoving = Math.abs(moveIn) > 0.05;
      if (this.isMoving) {
        this.pos.addScaledVector(fwd, moveIn * moveSpeed * dt);
      }
    }

    // Automatic Moving Escalator Ride on the 100-Story House Map (1F->2F, 2F->3F, 3F->4F hands-free glide!)
    if (currentMap && typeof currentMap.getEscalatorInfo === 'function') {
      const esc = currentMap.getEscalatorInfo(this.pos.x, this.pos.z, this.pos.y);
      if (esc) {
        if (this._escDir === 0) {
          this._escDir = esc.defaultDir;
        }
        // Automatically carry Sans smoothly along the moving escalator steps!
        this.pos.z += this._escDir * 5.2 * dt;
      } else {
        this._escDir = 0;
      }
    }

    // Spin Plasma Minigun barrels when equipped!
    if (this.minigunBarrels && this.gunEquipped && this.weaponIdx === 4) {
      this.minigunBarrels.rotation.z += dt * (this.recoil > 0.02 ? 26 : 5);
    }

    // Jump with SPACE (giant astronaut moon-jump in Zero-Gravity Moon map!)
    const isMoonMap = !!(currentMap && currentMap.isMoon);
    if (input.handbrake && (this.grounded || isMoonMap)) {
      this.vy = isMoonMap ? 12.5 : this.speedBuffTimer > 0 ? 13.5 : 9.2;
      this.grounded = false;
    }

    // Ground height (including balconies, sand dunes & carved nuclear craters!) & Swimming Detection!
    const sample = currentMap.getClosestRoadSample(this.pos);
    let groundY = sample ? sample.height : 0.2;
    if (nukeSystem) {
      groundY += nukeSystem.getGroundOffsetAt(this.pos.x, this.pos.z);
    }

    const isSwimming = !!(typeof currentMap.isInWater === 'function' && currentMap.isInWater(this.pos.x, this.pos.z, this.pos.y));
    if (isSwimming) {
      this.pos.y = groundY + 0.28 + Math.sin(elapsed * 4.5) * 0.08;
      this.vy = 0;
      this.grounded = true;
    } else if (!this.grounded || this.pos.y > groundY + 0.02) {
      const grav = currentMap && currentMap.isMoon ? 2.4 : 24;
      this.vy -= grav * dt;
      this.pos.y += this.vy * dt;
      if (this.pos.y <= groundY) {
        this.pos.y = groundY;
        this.vy = 0;
        this.grounded = true;
      }
    } else {
      this.pos.y = groundY;
    }

    // Keep character inside map walls (Infinite Village has NO walls in any direction!)
    if (currentMap.isInfiniteVillage) {
      // Infinite open village — walk endlessly north, south, east, or west!
    } else if (currentMap.isOpenArena && sample.arenaHalf) {
      const lim = sample.arenaHalf;
      this.pos.x = THREE.MathUtils.clamp(this.pos.x, -lim, lim);
      this.pos.z = THREE.MathUtils.clamp(this.pos.z, -lim, lim);
    } else if (sample) {
      const leftLim = sample.leftLimit !== undefined ? sample.leftLimit : -(currentMap.halfRoad || 12);
      const rightLim = sample.rightLimit !== undefined ? sample.rightLimit : (currentMap.halfRoad || 12);
      if (sample.lateral < leftLim) {
        this.pos.addScaledVector(sample.right, leftLim - sample.lateral);
      } else if (sample.lateral > rightLim) {
        this.pos.addScaledVector(sample.right, rightLim - sample.lateral);
      }
    }

    // Soft collision bump against player's own parked Bugatti Chiron so Sans doesn't walk inside the car mesh
    if (carPos) {
      const dx = this.pos.x - carPos.x;
      const dz = this.pos.z - carPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.9 && dist > 0.001) {
        this.pos.x = carPos.x + (dx / dist) * 1.9;
        this.pos.z = carPos.z + (dz / dist) * 1.9;
      }
    }

    // Check if Sans walked right into any glowing Exit Portal on foot!
    if (sample && sample.activeExit && sample.activeExit.cooldown <= 0) {
      const ez = sample.activeExit;
      const inTrigger = currentMap.isOpenArena
        ? Math.hypot(this.pos.x - ez.pos.x, this.pos.z - ez.pos.z) < 5.5
        : sample.lateral >= (ez.triggerX || 12);
      if (inTrigger) {
        ez.cooldown = 4.0;
        if (ez.type === 'racetrack') events.enterRaceTrack = true;
        else if (ez.type === 'highway') events.enterHighway = true;
        else if (ez.type === 'widehighway') events.enterWideHighway = true;
        else if (ez.type === 'house') events.enterHouse = true;
        else if (ez.type === 'seoul') events.enterSeoul = true;
        else if (ez.type === 'village') events.enterVillage = true;
        else if (ez.type === 'busminigame') events.enterBusMinigame = true;
        else if (ez.type === 'moon') events.enterMoon = true;
        else if (ez.type === 'driftpark') events.enterDriftPark = true;
      }
    }

    // Stand back up automatically if player walks or jumps while sitting!
    if (this.isSitting && (this.isMoving || !this.grounded || isSwimming)) {
      this.isSitting = false;
      if (this.seatedChair && this.sitStandPos && !isSwimming) {
        this.pos.x = this.sitStandPos.x;
        this.pos.z = this.sitStandPos.z;
      }
      this.seatedChair = null;
      this.sitStandPos = null;
    }
    // Keep Sans locked cleanly on top of the chair seat while sitting on a chair!
    if (this.isSitting && this.seatedChair) {
      this.pos.copy(this.seatedChair.pos);
      this.yaw = this.seatedChair.yaw;
      this.vy = 0;
      this.grounded = true;
    }
    if (this.eatTimer > 0) {
      this.eatTimer = Math.max(0, this.eatTimer - dt);
    }
    const chairActivity = this.isSitting && this.seatedChair ? this.seatedChair.activity || null : null;
    const autoEatingSushi = chairActivity === 'sushi';
    const autoEatingDessert = chairActivity === 'dessert';
    const autoWorkingComputer = chairActivity === 'computer';
    const isEating = this.eatTimer > 0 || autoEatingSushi || autoEatingDessert;

    // Automatically select the right 3D food mesh in Sans's hand when seated at the Infinite Sushi Table or Dessert Bar!
    if (this.snackVariants && this.snackVariants.length > 0 && this.eatTimer <= 0) {
      if (autoEatingSushi) {
        const sIdx = this.snackVariants.findIndex((v) => v.id === 'sushi');
        if (sIdx >= 0) {
          this.snackIndex = sIdx;
          this.snackVariants.forEach((v, idx) => { v.mesh.visible = idx === sIdx; });
        }
      } else if (autoEatingDessert) {
        // Alternate smoothly between hot Pepperoni Pizza and Strawberry Birthday Cake every bite cycle!
        const targetId = Math.floor(elapsed / 2.8) % 2 === 0 ? 'pizza' : 'cake';
        const dIdx = this.snackVariants.findIndex((v) => v.id === targetId);
        if (dIdx >= 0) {
          this.snackIndex = dIdx;
          this.snackVariants.forEach((v, idx) => { v.mesh.visible = idx === dIdx; });
        }
      }
    }
    if (this.snackMesh) this.snackMesh.visible = isEating;

    // Procedural Sans Swim / Sit / Walk / Sprint / Idle / Eat Animation!
    if (isSwimming) {
      // Realistic horizontal freestyle Swimming Pose in blue water (Pool, Oasis, Ocean)!
      this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, Math.PI / 2 - 0.14, Math.min(1, dt * 10));
      const stroke = elapsed * (this.isMoving ? 9.5 : 4.2);
      this.armL.rotation.x = -Math.PI + Math.sin(stroke) * 1.1;
      this.armR.rotation.x = -Math.PI - Math.sin(stroke) * 1.1;
      this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, 0, Math.min(1, dt * 12));
      this.legL.rotation.x = Math.sin(stroke * 1.6) * 0.52;
      this.legR.rotation.x = -Math.sin(stroke * 1.6) * 0.52;
      this.rig.position.y = 0.28;
      this.headGroup.rotation.z = Math.sin(stroke) * 0.14;
      this.headGroup.rotation.x = 0;
      this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, Math.min(1, dt * 10));
    } else if (this.isSitting) {
      // 🪑 [2] Cozy Sitting Pose + Dedicated Computer Working / Infinite Sushi / Dessert Bar Pizza & Cake Motions!
      this.legL.rotation.x = THREE.MathUtils.lerp(this.legL.rotation.x, -1.45, Math.min(1, dt * 12));
      this.legR.rotation.x = THREE.MathUtils.lerp(this.legR.rotation.x, -1.45, Math.min(1, dt * 12));
      this.rig.position.y = THREE.MathUtils.lerp(this.rig.position.y, -0.34, Math.min(1, dt * 12));

      if (autoWorkingComputer && this.eatTimer <= 0) {
        // 💻 Working on the Computer: lean forward, rapidly type on keyboard with both hands & scan monitors!
        this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, 0.16, Math.min(1, dt * 10));
        const typeL = -1.16 + Math.sin(elapsed * 22) * 0.14;
        const typeR = -1.14 + Math.cos(elapsed * 24 + 0.6) * 0.14;
        this.armL.rotation.x = THREE.MathUtils.lerp(this.armL.rotation.x, typeL, Math.min(1, dt * 18));
        this.armR.rotation.x = THREE.MathUtils.lerp(this.armR.rotation.x, typeR, Math.min(1, dt * 18));
        this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, -0.22 + Math.sin(elapsed * 7) * 0.08, Math.min(1, dt * 14));
        this.armR.rotation.z = THREE.MathUtils.lerp(this.armR.rotation.z, 0.22 + Math.cos(elapsed * 5.5) * 0.1, Math.min(1, dt * 14));
        this.headGroup.rotation.x = -0.05 + Math.sin(elapsed * 5.5) * 0.05;
        this.headGroup.rotation.y = Math.sin(elapsed * 2.1) * 0.18;
        this.headGroup.rotation.z = Math.sin(elapsed * 3.1) * 0.04;
      } else if (autoEatingSushi || autoEatingDessert) {
        // 🍣 / 🍕🍰 Continuous Reach-to-Table -> Lift-to-Mouth -> Happy Chomp Eating Cycle!
        this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, 0.06, Math.min(1, dt * 10));
        const phase = (elapsed % 2.8) / 2.8;
        let armTarget = -1.05;
        let chewing = false;
        if (phase < 0.26) {
          armTarget = -0.82;
        } else if (phase < 0.8) {
          armTarget = -2.08 + Math.sin(elapsed * 16) * 0.24;
          chewing = true;
        } else {
          armTarget = -1.15;
        }
        this.armL.rotation.x = THREE.MathUtils.lerp(this.armL.rotation.x, armTarget, Math.min(1, dt * 14));
        this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, chewing ? -0.26 : -0.06, Math.min(1, dt * 12));
        const sitArmR = this.gunEquipped ? (this.isKatanaEquipped() ? -Math.PI * 0.5 : -Math.PI * 0.46 - this.recoil) : -0.78 + Math.sin(elapsed * 4.2) * 0.08;
        this.armR.rotation.x = THREE.MathUtils.lerp(this.armR.rotation.x, sitArmR, Math.min(1, dt * 12));
        this.headGroup.rotation.x = chewing ? Math.sin(elapsed * 16) * 0.16 : 0.08;
        this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, Math.min(1, dt * 10));
        this.headGroup.rotation.z = Math.sin(elapsed * 3.2) * 0.05;
      } else {
        this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, 0, Math.min(1, dt * 12));
        const sitArmL = isEating ? -2.05 + Math.sin(elapsed * 16) * 0.28 : -0.62;
        this.armL.rotation.x = THREE.MathUtils.lerp(this.armL.rotation.x, sitArmL, Math.min(1, dt * 14));
        this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, 0, Math.min(1, dt * 12));
        const sitArmR = this.gunEquipped ? (this.isKatanaEquipped() ? -Math.PI * 0.5 : -Math.PI * 0.46 - this.recoil) : -0.62;
        this.armR.rotation.x = THREE.MathUtils.lerp(this.armR.rotation.x, sitArmR, Math.min(1, dt * 12));
        this.headGroup.rotation.x = isEating ? Math.sin(elapsed * 16) * 0.15 : 0;
        this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, Math.min(1, dt * 10));
        this.headGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.04;
      }
    } else if (this.isMoving && this.grounded) {
      this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, 0, Math.min(1, dt * 12));
      this.walkCycle += dt * (this.isSprinting ? 14 : 9);
      const swing = Math.sin(this.walkCycle) * (this.isSprinting ? 0.72 : 0.48);
      this.legL.rotation.x = swing;
      this.legR.rotation.x = -swing;
      this.armL.rotation.x = isEating ? -2.05 + Math.sin(elapsed * 16) * 0.28 : -swing * 0.65;
      this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, 0, Math.min(1, dt * 12));
      this.armR.rotation.x = this.gunEquipped ? (this.isKatanaEquipped() ? -Math.PI * 0.5 : -Math.PI * 0.44 - this.recoil) : swing * 0.65;
      this.rig.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.09;
      this.headGroup.rotation.z = Math.sin(this.walkCycle) * 0.06;
      this.headGroup.rotation.x = isEating ? Math.sin(elapsed * 16) * 0.14 : 0;
      this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, Math.min(1, dt * 10));
    } else if (!this.grounded) {
      this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, 0, Math.min(1, dt * 12));
      this.legL.rotation.x = 0.45;
      this.legR.rotation.x = -0.35;
      this.armL.rotation.x = isEating ? -2.05 : -0.8;
      this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, 0, Math.min(1, dt * 12));
      this.armR.rotation.x = this.gunEquipped ? (this.isKatanaEquipped() ? -Math.PI * 0.5 : -Math.PI * 0.48 - this.recoil) : -0.8;
      this.rig.position.y = 0;
      this.headGroup.rotation.x = 0;
      this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, Math.min(1, dt * 10));
    } else {
      this.rig.rotation.x = THREE.MathUtils.lerp(this.rig.rotation.x, 0, Math.min(1, dt * 12));
      this.legL.rotation.x = THREE.MathUtils.lerp(this.legL.rotation.x, 0, dt * 10);
      this.legR.rotation.x = THREE.MathUtils.lerp(this.legR.rotation.x, 0, dt * 10);
      const idleLeft = isEating ? -2.05 + Math.sin(elapsed * 16) * 0.28 : -0.24;
      this.armL.rotation.x = THREE.MathUtils.lerp(this.armL.rotation.x, idleLeft, dt * 14);
      this.armL.rotation.z = THREE.MathUtils.lerp(this.armL.rotation.z, 0, dt * 12);
      const idleRight = this.gunEquipped ? (this.isKatanaEquipped() ? -Math.PI * 0.5 : -Math.PI * 0.46 - this.recoil) : -0.24;
      this.armR.rotation.x = THREE.MathUtils.lerp(this.armR.rotation.x, idleRight, dt * 14);
      this.rig.position.y = Math.sin(elapsed * 2.6) * 0.025;
      this.headGroup.rotation.x = isEating ? Math.sin(elapsed * 16) * 0.15 : 0;
      this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, dt * 10);
      this.headGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.04;
    }

    // ⚔️🌊 Animate Horizontal Side-to-Side Samurai Katana Slash (returns cleanly to upright "I" stance!)
    if (this.katanaSlashTimer > 0) {
      this.katanaSlashTimer = Math.max(0, this.katanaSlashTimer - dt);
      const t = 1 - this.katanaSlashTimer / 0.26;
      const dirSign = this.katanaSlashDir || 1;
      const arcPower = Math.sin(t * Math.PI);
      // Sweep arm horizontally side-to-side across the front of Sans!
      this.armR.rotation.x = -Math.PI * 0.5;
      this.armR.rotation.z = dirSign * THREE.MathUtils.lerp(-1.35, 1.35, t);
      // Lay blade out horizontally during the cut so it slices wide side-to-side, then snaps back to upright "I"!
      if (this.katanaMesh) {
        this.katanaMesh.rotation.x = arcPower * (Math.PI * 0.48);
        this.katanaMesh.rotation.z = dirSign * arcPower * (Math.PI * 0.42);
      }
      if (this.katanaSlashArcMat) {
        this.katanaSlashArcMat.opacity = arcPower * 0.92;
      }
      if (this.katanaSlashArc) {
        this.katanaSlashArc.rotation.z = dirSign * (t - 0.5) * 1.4;
      }
    } else {
      if (!autoWorkingComputer) {
        this.armR.rotation.z = THREE.MathUtils.lerp(this.armR.rotation.z, 0, Math.min(1, dt * 14));
      }
      if (this.katanaMesh) {
        this.katanaMesh.rotation.x = THREE.MathUtils.lerp(this.katanaMesh.rotation.x, 0, Math.min(1, dt * 18));
        this.katanaMesh.rotation.z = THREE.MathUtils.lerp(this.katanaMesh.rotation.z, 0, Math.min(1, dt * 18));
      }
      if (this.katanaSlashArcMat) this.katanaSlashArcMat.opacity = 0;
    }

    // Pulse Water Breathing subtle aura light
    const flare = this.isSprinting || !this.grounded ? 1.55 : 1.0 + Math.sin(elapsed * 6.0) * 0.22;
    this.cyanEyeGlow.scale.set(flare, flare, flare);
    this.eyeLight.intensity = this.katanaSlashTimer > 0 ? 6.5 : this.isSprinting || !this.grounded ? 3.2 : 1.2;

    this.root.position.copy(this.pos);
    this.root.rotation.set(0, this.yaw, 0);

    return events;
  }
}

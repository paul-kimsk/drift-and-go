import * as THREE from 'three';

function createCraterScorchTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;

  // Deep charred crater center fading outward to torn earth & scorched asphalt
  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 245);
  grad.addColorStop(0.0, 'rgba(18, 12, 10, 0.98)');
  grad.addColorStop(0.32, 'rgba(34, 24, 18, 0.96)');
  grad.addColorStop(0.62, 'rgba(62, 46, 34, 0.92)');
  grad.addColorStop(0.84, 'rgba(30, 26, 24, 0.72)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 245, 0, Math.PI * 2);
  ctx.fill();

  // Glowing molten ground cracks radiating from blast center!
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
    const len = 70 + Math.random() * 145;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(249, 115, 22, 0.85)' : 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = i % 3 === 0 ? 4.5 : 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 1; s <= 5; s++) {
      const f = s / 5;
      const jit = (Math.random() - 0.5) * 18;
      ctx.lineTo(cx + Math.cos(ang) * len * f + jit, cy + Math.sin(ang) * len * f + jit);
    }
    ctx.stroke();
  }

  // Glowing hot magma core
  const hot = ctx.createRadialGradient(cx, cy, 2, cx, cy, 58);
  hot.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
  hot.addColorStop(0.45, 'rgba(234, 88, 12, 0.55)');
  hot.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = hot;
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fill();

  return new THREE.CanvasTexture(c);
}

export class NukeSystem {
  constructor(scene, particles) {
    this.scene = scene;
    this.particles = particles;
    this.missiles = [];
    this.explosions = [];
    this.craters = [];
    this.maxCraters = 14;
    this.craterTex = createCraterScorchTexture();
    this.smokeAccum = 0;
  }

  /**
   * Compute physical vertical terrain offset (negative = recessed pit, positive = raised dirt lip!)
   */
  getGroundOffsetAt(x, z) {
    let offset = 0;
    for (const cr of this.craters) {
      const dist = Math.hypot(x - cr.pos.x, z - cr.pos.z);
      const outerR = cr.radius * 1.28;
      if (dist < outerR) {
        if (dist < cr.radius) {
          // Smooth deep parabolic carved crater pit!
          const u = dist / cr.radius;
          const bowl = -cr.depth * Math.pow(1 - u * u, 1.35);
          offset += bowl;
        } else {
          // Slight raised rubble rim around the crater perimeter!
          const rimU = (dist - cr.radius) / (outerR - cr.radius);
          const rimBump = Math.sin(rimU * Math.PI) * cr.rimHeight;
          offset += rimBump;
        }
      }
    }
    return offset;
  }

  clearCraters() {
    for (const cr of this.craters) {
      this.scene.remove(cr.group);
    }
    this.craters.length = 0;
    for (const m of this.missiles) {
      this.scene.remove(m.mesh);
    }
    this.missiles.length = 0;
  }

  /**
   * Physically carve a true 3D blast crater into the ground + deform subdivided meshes!
   */
  _spawnGroundCrater(centerPos, isMega, currentMap) {
    const radius = isMega ? 24 : 15;
    const depth = isMega ? 5.2 : 3.3;
    const rimHeight = isMega ? 1.15 : 0.72;

    const group = new THREE.Group();
    group.position.set(centerPos.x, centerPos.y, centerPos.z);

    // 1. True 3D Sculpted Recessed Crater Bowl Geometry (vertices physically pushed down into pit + raised jagged rim!)
    const segs = 30;
    const bowlGeo = new THREE.PlaneGeometry(radius * 2.55, radius * 2.55, segs, segs);
    bowlGeo.rotateX(-Math.PI / 2);
    const posAttr = bowlGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const dist = Math.hypot(vx, vz);
      const noise = (Math.sin(vx * 0.7 + vz * 0.5) * 0.16 + Math.cos(vx * 1.3 - vz * 0.9) * 0.12);

      let vy = 0.03;
      if (dist < radius) {
        const u = dist / radius;
        vy = -depth * Math.pow(1 - u * u, 1.35) + noise * (1 - u * 0.5);
      } else if (dist < radius * 1.28) {
        const rimU = (dist - radius) / (radius * 0.28);
        vy = Math.sin(rimU * Math.PI) * rimHeight + Math.abs(noise) * 0.55;
      }
      posAttr.setY(i, vy);
    }
    posAttr.needsUpdate = true;
    bowlGeo.computeVertexNormals();

    const bowlMat = new THREE.MeshStandardMaterial({
      map: this.craterTex,
      emissiveMap: this.craterTex,
      emissive: '#f97316',
      emissiveIntensity: 0.75,
      roughness: 0.94,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    const bowlMesh = new THREE.Mesh(bowlGeo, bowlMat);
    bowlMesh.receiveShadow = true;
    group.add(bowlMesh);

    // 2. Jagged Shattered Concrete & Torn Asphalt Rubble Chunks ringed around the crater rim!
    const rubbleMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.92 });
    const dirtMat = new THREE.MeshStandardMaterial({ color: '#452b1f', roughness: 0.96 });
    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const chunkCount = isMega ? 24 : 16;

    for (let k = 0; k < chunkCount; k++) {
      const a = (k / chunkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const rr = radius * (0.92 + Math.random() * 0.34);
      const chunk = new THREE.Mesh(rockGeo, k % 2 === 0 ? rubbleMat : dirtMat);
      const s = (isMega ? 1.1 : 0.75) * (0.65 + Math.random() * 1.15);
      chunk.scale.set(s * 1.3, s * 0.65, s * 1.1);
      chunk.position.set(Math.cos(a) * rr, rimHeight * 0.5 + s * 0.15, Math.sin(a) * rr);
      chunk.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      chunk.castShadow = true;
      group.add(chunk);
    }

    // Glowing molten magma ember light at bottom of fresh crater
    const emberLight = new THREE.PointLight('#ea580c', isMega ? 16 : 10, radius * 2.1);
    emberLight.position.y = -depth * 0.35 + 1.0;
    group.add(emberLight);

    this.scene.add(group);

    // 3. Physically deform actual ground mesh vertices if map has a subdivided plaza/terrain (Drift Park)!
    if (currentMap && currentMap.plazaMesh) {
      const geo = currentMap.plazaMesh.geometry;
      const pAttr = geo.attributes.position;
      const worldOffset = currentMap.plazaMesh.position;
      for (let i = 0; i < pAttr.count; i++) {
        // PlaneGeometry rotated -PI/2 around X: local X = world X, local Y = -world Z, local Z = world Y offset!
        const wx = pAttr.getX(i) + worldOffset.x;
        const wz = -pAttr.getY(i) + worldOffset.z;
        const dist = Math.hypot(wx - centerPos.x, wz - centerPos.z);
        if (dist < radius * 1.28) {
          let deltaY = 0;
          if (dist < radius) {
            const u = dist / radius;
            deltaY = -depth * Math.pow(1 - u * u, 1.35);
          } else {
            const rimU = (dist - radius) / (radius * 0.28);
            deltaY = Math.sin(rimU * Math.PI) * rimHeight;
          }
          pAttr.setZ(i, pAttr.getZ(i) + deltaY);
        }
      }
      pAttr.needsUpdate = true;
      geo.computeVertexNormals();
    }

    this.craters.push({
      group,
      bowlMat,
      emberLight,
      pos: centerPos.clone(),
      radius,
      depth,
      rimHeight,
      age: 0,
    });

    // Recycle oldest crater if over cap
    if (this.craters.length > this.maxCraters) {
      const old = this.craters.shift();
      this.scene.remove(old.group);
    }
  }

  /**
   * Launch a 3D Nuclear Missile!
   * @param {THREE.Vector3} originPos
   * @param {number} yaw
   * @param {number} pitch
   * @param {boolean} isMega (0 key = Mega Nuke, 1 key = Tactical Nuke)
   * @param {number} sideOffset (-1 left wing, +1 right wing)
   */
  launch(originPos, yaw, pitch, isMega = false, sideOffset = -1, verticalDrop = false) {
    const g = new THREE.Group();

    const bodyLen = isMega ? 3.4 : 2.6;
    const bodyRad = isMega ? 0.28 : 0.21;

    const bodyMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.65, roughness: 0.25 });
    const hazardMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.6,
      roughness: 0.35,
    });
    const tipMat = new THREE.MeshStandardMaterial({
      color: isMega ? '#ef4444' : '#f97316',
      emissive: isMega ? '#dc2626' : '#ea580c',
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const finMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(bodyRad, bodyRad, bodyLen, 10), bodyMat);
    body.rotation.x = Math.PI / 2;

    const band = new THREE.Mesh(new THREE.CylinderGeometry(bodyRad * 1.04, bodyRad * 1.04, bodyLen * 0.25, 10), hazardMat);
    band.rotation.x = Math.PI / 2;
    band.position.z = bodyLen * 0.12;

    const nose = new THREE.Mesh(new THREE.ConeGeometry(bodyRad, bodyLen * 0.38, 10), tipMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = bodyLen * 0.69;

    // 4 Tail Fins
    for (let k = 0; k < 4; k++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, bodyRad * 2.4, 0.55), finMat);
      fin.position.z = -bodyLen * 0.42;
      fin.rotation.z = (k * Math.PI) / 2;
      g.add(fin);
    }

    // Glowing Rocket Thruster Flame Cone
    const flameGeo = new THREE.ConeGeometry(bodyRad * 1.1, 2.2, 8, 1, true);
    flameGeo.rotateX(-Math.PI / 2);
    flameGeo.translate(0, 0, -1.1);
    const flame = new THREE.Mesh(
      flameGeo,
      new THREE.MeshBasicMaterial({
        color: isMega ? '#38bdf8' : '#fb923c',
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    flame.position.z = -bodyLen * 0.5;

    const light = new THREE.PointLight(isMega ? '#38bdf8' : '#f97316', 10, 22);
    light.position.z = -bodyLen * 0.65;

    g.add(body, band, nose, flame, light);

    let startPos;
    let vel;
    if (verticalDrop) {
      // ☢️⬇️ B-52 Strategic Bomber: Drops nuclear bomb STRAIGHT DOWN vertically beneath the fuselage!
      startPos = originPos.clone();
      startPos.y -= 1.5;
      vel = new THREE.Vector3(0, isMega ? -48 : -38, 0);
    } else {
      // Standard Wing-Mounted Forward Launch
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      startPos = originPos
        .clone()
        .addScaledVector(right, sideOffset * 2.6)
        .addScaledVector(fwd, 3.2);
      startPos.y += 0.85;

      const launchSpeed = isMega ? 155 : 180;
      const pitchAngle = Math.max(0.06, pitch + (originPos.y > 4 ? 0.22 : 0.03));
      vel = new THREE.Vector3(
        Math.sin(yaw) * Math.cos(pitchAngle) * launchSpeed,
        -Math.sin(pitchAngle) * launchSpeed + (originPos.y <= 3 ? 5.5 : 0),
        Math.cos(yaw) * Math.cos(pitchAngle) * launchSpeed
      );
    }

    g.position.copy(startPos);
    this.scene.add(g);

    this.missiles.push({
      mesh: g,
      flame,
      pos: startPos,
      vel,
      isMega,
      verticalDrop,
      age: 0,
      maxLife: 6.5,
    });
  }

  _spawnMushroomCloud(centerPos, isMega) {
    const scaleMult = isMega ? 1.55 : 1.0;
    const group = new THREE.Group();
    group.position.copy(centerPos);
    this.scene.add(group);

    // 1. Expanding Incandescent Plasma Fireball Core
    const coreMat = new THREE.MeshBasicMaterial({
      color: '#fffbeb',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(5.5 * scaleMult, 20, 16), coreMat);
    coreSphere.position.y = 4 * scaleMult;
    group.add(coreSphere);

    // 2. Ground Shockwave Pressure Ring expanding rapidly outward!
    const shockMat = new THREE.MeshBasicMaterial({
      color: isMega ? '#38bdf8' : '#fde047',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(4.5, 8.5, 42), shockMat);
    shockRing.rotation.x = -Math.PI / 2;
    shockRing.position.y = 0.6;
    group.add(shockRing);

    // 3. Secondary Expanding Shockwave Dome
    const domeMat = new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shockDome = new THREE.Mesh(new THREE.SphereGeometry(6 * scaleMult, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    group.add(shockDome);

    // 4. Rising Glowing Nuclear Mushroom Stem Column
    const stemMat = new THREE.MeshStandardMaterial({
      color: '#ea580c',
      emissive: '#f97316',
      emissiveIntensity: 2.2,
      transparent: true,
      opacity: 0.92,
      roughness: 0.9,
    });
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4 * scaleMult, 6.2 * scaleMult, 24 * scaleMult, 16),
      stemMat
    );
    stem.position.y = 12 * scaleMult;
    group.add(stem);

    // 5. Iconic Swirling Toroidal Nuclear Mushroom Cap!
    const capGroup = new THREE.Group();
    capGroup.position.y = 22 * scaleMult;

    const capMat = new THREE.MeshStandardMaterial({
      color: '#fb923c',
      emissive: '#f97316',
      emissiveIntensity: 2.4,
      transparent: true,
      opacity: 0.95,
      roughness: 0.85,
    });
    const capTorus = new THREE.Mesh(new THREE.TorusGeometry(9.5 * scaleMult, 5.2 * scaleMult, 14, 24), capMat);
    capTorus.rotation.x = Math.PI / 2;

    const capCrown = new THREE.Mesh(new THREE.SphereGeometry(10.8 * scaleMult, 18, 14), capMat);
    capCrown.scale.set(1.25, 0.72, 1.25);
    capCrown.position.y = 3.2 * scaleMult;

    // Condensation Wilson Cloud Ring encircling the stem!
    const condMat = new THREE.MeshBasicMaterial({
      color: '#f8fafc',
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const wilsonRing = new THREE.Mesh(new THREE.TorusGeometry(13.5 * scaleMult, 1.3 * scaleMult, 10, 28), condMat);
    wilsonRing.rotation.x = Math.PI / 2;
    wilsonRing.position.y = -7 * scaleMult;

    capGroup.add(capTorus, capCrown, wilsonRing);
    group.add(capGroup);

    // Intense blinding explosion point light illuminating the whole city/highway!
    const light = new THREE.PointLight('#fde68a', isMega ? 160 : 100, isMega ? 320 : 220);
    light.position.y = 18 * scaleMult;
    group.add(light);

    this.explosions.push({
      group,
      coreSphere,
      coreMat,
      shockRing,
      shockMat,
      shockDome,
      domeMat,
      stem,
      stemMat,
      capGroup,
      capMat,
      condMat,
      light,
      scaleMult,
      age: 0,
      duration: isMega ? 6.5 : 5.0,
    });
  }

  /**
   * Update active missiles & nuclear mushroom clouds, returning detonation events!
   */
  update(dt, currentMap) {
    const detonations = [];

    // 1. Step in-flight nuclear missiles
    for (let i = this.missiles.length - 1; i >= 0; i--) {
      const m = this.missiles[i];
      m.age += dt;
      m.vel.y -= (m.verticalDrop ? 32.0 : 9.5) * dt; // Steep free-fall drop for vertical bombers!
      m.pos.addScaledVector(m.vel, dt);
      m.mesh.position.copy(m.pos);

      // Align missile nose along velocity vector (safe vertical pitch for straight-down bombs!)
      if (m.verticalDrop) {
        m.mesh.rotation.set(Math.PI / 2, 0, 0);
      } else {
        const lookTarget = m.pos.clone().add(m.vel);
        m.mesh.lookAt(lookTarget);
      }

      // Flicker rocket flame
      const fl = 0.8 + Math.random() * 0.5;
      m.flame.scale.set(1, 1, fl);

      // Emit thick white rocket exhaust trail!
      if (this.particles && Math.random() < 0.85) {
        this.particles._spawnSprite({
          pos: m.pos.clone(),
          vel: new THREE.Vector3((Math.random() - 0.5) * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2),
          color: '#f1f5f9',
          startSize: 0.7,
          endSize: 3.4,
          life: 0.75,
          startOpacity: 0.65,
          gravity: -0.4,
          drag: 0.94,
        });
      }

      // Check impact against ground OR any traffic/parked vehicle!
      const sample = currentMap.getClosestRoadSample(m.pos);
      const groundY = sample ? sample.height : 0.2;
      let hit = m.pos.y <= groundY + 0.5 || m.age >= m.maxLife;

      if (!hit && currentMap.trafficCars) {
        for (const tc of currentMap.trafficCars) {
          if (m.pos.distanceTo(tc.pos) < (tc.radius || 2.2) + 2.2) {
            hit = true;
            break;
          }
        }
      }

      if (hit) {
        const blastPos = m.pos.clone();
        blastPos.y = Math.max(groundY, blastPos.y);
        this.scene.remove(m.mesh);
        this.missiles.splice(i, 1);

        // Spawn massive 3D Nuclear Mushroom Cloud (House map is protected: NO craters and NO flying rocks/debris!)
        this._spawnMushroomCloud(blastPos, m.isMega);
        const isHouseProtected = !!(currentMap && currentMap.isHouse);
        if (!isHouseProtected) {
          this._spawnGroundCrater(blastPos, m.isMega, currentMap);
        }

        // Blast nearby AI traffic cars, parked cars & cones skyward!
        const blastRadius = m.isMega ? 115 : 75;
        let carsBlasted = 0;

        if (!isHouseProtected && currentMap.trafficCars) {
          for (const tc of currentMap.trafficCars) {
            const diff = tc.pos.clone().sub(blastPos);
            const dist = diff.length();
            if (dist < blastRadius && dist > 0.01) {
              const force = (1 - dist / blastRadius) * (m.isMega ? 68 : 46);
              tc.knockTimer = 4.5;
              tc.knockVel.copy(diff.normalize()).multiplyScalar(Math.max(16, force));
              tc.knockVel.y = 0;
              tc.knockSpin = (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 10);
              carsBlasted++;
            }
          }
        }

        if (!isHouseProtected && currentMap.destructibles) {
          for (const d of currentMap.destructibles) {
            const diff = d.mesh.position.clone().sub(blastPos);
            const dist = diff.length();
            if (dist < blastRadius) {
              d.hit = true;
              d.respawnTimer = 14;
              d.vel.copy(diff.normalize()).multiplyScalar(32);
              d.vel.y = 18 + Math.random() * 14;
              d.angVel.set(12, 12, 12);
            }
          }
        }

        detonations.push({
          pos: blastPos,
          isMega: m.isMega,
          carsBlasted,
        });
      }
    }

    // 2. Animate active 3D Nuclear Mushroom Clouds!
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.age += dt;
      const t = ex.age / ex.duration; // 0..1

      if (t >= 1) {
        this.scene.remove(ex.group);
        this.explosions.splice(i, 1);
        continue;
      }

      // Rapid initial fireball & shockwave expansion
      const fastT = Math.min(1, ex.age / 0.85);
      const shockScale = 1 + ex.age * (ex.scaleMult * 15);
      ex.shockRing.scale.set(shockScale, shockScale, 1);
      ex.shockMat.opacity = Math.max(0, 0.9 * (1 - ex.age / 1.8));

      const domeScale = 1 + ex.age * (ex.scaleMult * 9);
      ex.shockDome.scale.set(domeScale, domeScale * 0.72, domeScale);
      ex.domeMat.opacity = Math.max(0, 0.5 * (1 - ex.age / 1.4));

      const coreScale = 0.6 + fastT * 2.4;
      ex.coreSphere.scale.set(coreScale, coreScale, coreScale);
      ex.coreMat.opacity = Math.max(0, 0.95 * (1 - ex.age / 2.2));

      // Towering Mushroom Stem & Swirling Cap rise majestically!
      const riseFactor = 0.25 + Math.pow(t, 0.45) * 1.45;
      ex.stem.scale.set(0.5 + t * 0.7, riseFactor, 0.5 + t * 0.7);
      ex.stem.position.y = 12 * ex.scaleMult * riseFactor;

      ex.capGroup.position.y = (10 + Math.pow(t, 0.42) * 34) * ex.scaleMult;
      const capSpread = 0.45 + Math.pow(t, 0.4) * 1.55;
      ex.capGroup.scale.set(capSpread, capSpread * 0.88, capSpread);
      ex.capGroup.rotation.y += dt * 0.55;

      // Cool color smoothly from blinding orange-fire -> crimson -> dark ash smoke -> fade!
      if (t > 0.28) {
        const cool = Math.min(1, (t - 0.28) / 0.42);
        ex.capMat.color.set('#fb923c').lerp(new THREE.Color('#475569'), cool);
        ex.capMat.emissiveIntensity = Math.max(0.15, 2.4 * (1 - cool));
        ex.stemMat.color.set('#ea580c').lerp(new THREE.Color('#334155'), cool);
        ex.stemMat.emissiveIntensity = Math.max(0.1, 2.2 * (1 - cool));
      }

      const fade = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
      ex.capMat.opacity = 0.94 * fade;
      ex.stemMat.opacity = 0.9 * fade;
      ex.condMat.opacity = Math.max(0, 0.65 * (1 - t * 1.4));
      ex.light.intensity = Math.max(0, (ex.scaleMult > 1.2 ? 160 : 100) * Math.pow(1 - t, 2.2));
    }

    // 3. Emit residual heat smoke & slowly cool molten glow inside carved craters!
    this.smokeAccum += dt * 10;
    const emitNow = this.smokeAccum >= 1;
    if (emitNow) this.smokeAccum -= 1;

    for (const cr of this.craters) {
      cr.age += dt;
      // Cool molten fissures gradually over 25 seconds while keeping dark blasted crater forever!
      const heat = Math.max(0.12, 1 - cr.age / 25);
      cr.bowlMat.emissiveIntensity = 0.85 * heat;
      cr.emberLight.intensity = 14 * heat;

      if (emitNow && this.particles && cr.age < 35 && Math.random() < 0.45) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * cr.radius * 0.65;
        this.particles._spawnSprite({
          pos: new THREE.Vector3(
            cr.pos.x + Math.cos(ang) * r,
            cr.pos.y - cr.depth * 0.4,
            cr.pos.z + Math.sin(ang) * r
          ),
          vel: new THREE.Vector3((Math.random() - 0.5) * 1.6, 2.4 + Math.random() * 2.2, (Math.random() - 0.5) * 1.6),
          color: Math.random() < 0.25 && heat > 0.35 ? '#f97316' : '#334155',
          startSize: 1.4,
          endSize: 5.2,
          life: 1.6 + Math.random() * 0.8,
          startOpacity: 0.42 * heat + 0.14,
          gravity: -0.7,
          drag: 0.96,
        });
      }
    }

    return detonations;
  }
}

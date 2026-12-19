import * as THREE from 'three';

function createSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  // Soft multi-lobe volumetric cloud puff
  const puffs = [
    [64, 64, 52, 0.55],
    [48, 56, 36, 0.35],
    [80, 60, 34, 0.35],
    [62, 78, 36, 0.3],
    [64, 48, 32, 0.3],
  ];
  puffs.forEach(([x, y, r, a]) => {
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, `rgba(255,255,255,${a})`);
    grad.addColorStop(0.5, `rgba(235,240,248,${a * 0.55})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  return new THREE.CanvasTexture(c);
}

function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,220,160,0.8)');
  g.addColorStop(1, 'rgba(255,100,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.smokeTex = createSmokeTexture();
    this.glowTex = createGlowTexture();

    this.particles = [];
    this.maxParticles = 960;

    // Skid mark ribbon pool
    this.skidMarks = [];
    this.maxSkidMarks = 520;
    this.skidIndex = 0;
    this.skidGeo = new THREE.PlaneGeometry(0.42, 1.0);
    this.skidGeo.rotateX(-Math.PI / 2);
    this.skidMat = new THREE.MeshBasicMaterial({
      color: '#090b0f',
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.prevRearWheels = [null, null];

    this.smokeEmitAccum = 0;
    this.tireSmokeAccum = 0;
    this.engineEmitAccum = 0;
    this.nitroEmitAccum = 0;
    this.exhaustEmitAccum = 0;
  }

  _spawnSprite({
    pos,
    vel,
    color = '#e2e8f0',
    startSize = 0.9,
    endSize = 3.5,
    life = 1.2,
    startOpacity = 0.65,
    gravity = 0,
    drag = 0.96,
    additive = false,
    useGlow = false,
  }) {
    // Recycle oldest if over budget
    let p;
    if (this.particles.length >= this.maxParticles) {
      p = this.particles.shift();
      p.sprite.material.map = useGlow ? this.glowTex : this.smokeTex;
      p.sprite.material.color.set(color);
      p.sprite.material.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
      p.sprite.material.opacity = startOpacity;
      p.sprite.visible = true;
    } else {
      const mat = new THREE.SpriteMaterial({
        map: useGlow ? this.glowTex : this.smokeTex,
        color,
        transparent: true,
        opacity: startOpacity,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
      const sprite = new THREE.Sprite(mat);
      this.scene.add(sprite);
      p = { sprite, vel: new THREE.Vector3() };
    }

    p.sprite.position.copy(pos);
    p.sprite.scale.set(startSize, startSize, 1);
    p.sprite.material.rotation = Math.random() * Math.PI * 2;
    p.vel.copy(vel);
    p.age = 0;
    p.life = life;
    p.startSize = startSize;
    p.endSize = endSize;
    p.startOpacity = startOpacity;
    p.gravity = gravity;
    p.drag = drag;
    p.rotSpeed = (Math.random() - 0.5) * 2.2;

    this.particles.push(p);
  }

  /**
   * Emit volumetric tire smoke & persistent black skid marks during drifting, burnouts,
   * hard braking, sharp cornering & wheelspin launches (supports 2-, 4-, 6- & 8-wheelers!).
   */
  emitDriftEffects(
    dt,
    wheelPositions,
    carVel,
    driftIntensity,
    isDrifting,
    {
      tireSmokeIntensity = 0,
      laySkidMarks = false,
      groundY = null,
      sizeScale = 1.0,
      dustTint = false,
    } = {}
  ) {
    if (!wheelPositions || wheelPositions.length < 2) return;
    // Use actual rear axle wheels (works on 4-wheel cars AND 6-/8-wheel monster trucks & buses!)
    const n = wheelPositions.length;
    const rearSkidWheels = n >= 4 ? [wheelPositions[n - 2], wheelPositions[n - 1]] : [wheelPositions[0], wheelPositions[1]];
    const smokeWheels = n >= 6 ? wheelPositions.slice(n - 4) : rearSkidWheels;

    const shouldSkid = isDrifting || laySkidMarks;
    if (!shouldSkid) {
      this.prevRearWheels[0] = null;
      this.prevRearWheels[1] = null;
    } else {
      // 1. Lay black rubber skid marks on road under rear tires
      rearSkidWheels.forEach((wPos, idx) => {
        const contactPos = wPos.clone();
        if (groundY !== null) contactPos.y = groundY;
        const prev = this.prevRearWheels[idx];
        if (prev) {
          const dist = prev.distanceTo(contactPos);
          if (dist > 0.35 && dist < 8.0) {
            this._placeSkidSegment(prev, contactPos, dist);
            this.prevRearWheels[idx] = contactPos.clone();
          } else if (dist >= 8.0) {
            this.prevRearWheels[idx] = contactPos.clone();
          }
        } else {
          this.prevRearWheels[idx] = contactPos.clone();
        }
      });
    }

    const totalIntensity = Math.max(isDrifting ? Math.max(0.45, driftIntensity) : 0, tireSmokeIntensity);
    if (totalIntensity <= 0.04) return;

    // 2. Emit light, subtle, wispy tire smoke right behind the tires (never blocking your view!)
    const emitRate = 6 + totalIntensity * 10; // light puffs per second
    this.tireSmokeAccum += dt * emitRate;

    while (this.tireSmokeAccum >= 1) {
      this.tireSmokeAccum -= 1;
      for (const wPos of smokeWheels) {
        const spawnPos = wPos.clone();
        spawnPos.y = (groundY !== null ? groundY : spawnPos.y) + 0.16 * sizeScale;
        spawnPos.x += (Math.random() - 0.5) * 0.24 * sizeScale;
        spawnPos.z += (Math.random() - 0.5) * 0.24 * sizeScale;

        const puffVel = new THREE.Vector3(
          carVel.x * 0.12 + (Math.random() - 0.5) * (1.1 + totalIntensity * 1.1),
          0.75 + Math.random() * (0.9 + totalIntensity * 0.8),
          carVel.z * 0.12 + (Math.random() - 0.5) * (1.1 + totalIntensity * 1.1)
        );

        const shade = 228 + Math.floor(Math.random() * 26);
        const col = dustTint
          ? `rgb(${Math.min(255, shade)},${Math.max(195, shade - 14)},${Math.max(165, shade - 36)})`
          : `rgb(${shade},${shade},${Math.min(255, shade + 5)})`;

        this._spawnSprite({
          pos: spawnPos,
          vel: puffVel,
          color: col,
          startSize: (0.42 + totalIntensity * 0.28) * sizeScale,
          endSize: (1.55 + totalIntensity * 1.15) * sizeScale,
          life: 0.85 + totalIntensity * 0.55,
          startOpacity: Math.min(0.42, 0.22 + totalIntensity * 0.2),
          gravity: -0.45,
          drag: 0.94,
        });
      }
    }
  }

  _placeSkidSegment(a, b, dist) {
    let mesh;
    if (this.skidMarks.length < this.maxSkidMarks) {
      mesh = new THREE.Mesh(this.skidGeo, this.skidMat);
      this.scene.add(mesh);
      this.skidMarks.push(mesh);
    } else {
      mesh = this.skidMarks[this.skidIndex];
      this.skidIndex = (this.skidIndex + 1) % this.maxSkidMarks;
    }

    mesh.position.set((a.x + b.x) * 0.5, Math.max(a.y, b.y) + 0.045, (a.z + b.z) * 0.5);
    const angle = Math.atan2(b.x - a.x, b.z - a.z);
    mesh.rotation.set(0, angle, 0);
    mesh.scale.set(1, 1, dist + 0.15);
  }

  clearSkidMarks() {
    for (const m of this.skidMarks) {
      this.scene.remove(m);
    }
    this.skidMarks.length = 0;
    this.skidIndex = 0;
    this.prevRearWheels = [null, null];
  }

  /**
   * Emit bright metallic sparks & shattered glass shards on impact!
   */
  emitCrashBurst(point, normal, intensity, isFrontImpact = false) {
    const sparkCount = Math.floor(14 + intensity * 26);
    for (let i = 0; i < sparkCount; i++) {
      const spread = new THREE.Vector3(
        (Math.random() - 0.5) * 16,
        3.5 + Math.random() * 11,
        (Math.random() - 0.5) * 16
      );
      spread.addScaledVector(normal, 4 + Math.random() * 8);

      const isHot = Math.random() > 0.35;
      this._spawnSprite({
        pos: point.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.5)),
        vel: spread,
        color: isHot ? '#fef08a' : '#f97316',
        startSize: 0.38 + Math.random() * 0.32,
        endSize: 0.05,
        life: 0.32 + Math.random() * 0.35,
        startOpacity: 1.0,
        gravity: 22,
        drag: 0.98,
        additive: true,
        useGlow: true,
      });
    }

    // Impact dust puff
    for (let i = 0; i < 6; i++) {
      this._spawnSprite({
        pos: point.clone(),
        vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.5 + Math.random() * 3, (Math.random() - 0.5) * 5),
        color: '#94a3b8',
        startSize: 0.8,
        endSize: 3.4,
        life: 0.75,
        startOpacity: 0.48,
        gravity: -0.4,
        drag: 0.93,
      });
    }

    // Shattered glass shards on hard frontal impacts
    if (isFrontImpact && intensity > 0.35) {
      for (let i = 0; i < 12; i++) {
        this._spawnSprite({
          pos: point.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.9, 0.4, (Math.random() - 0.5) * 0.6)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 11, 3 + Math.random() * 7, (Math.random() - 0.5) * 11),
          color: '#e0f2fe',
          startSize: 0.28,
          endSize: 0.12,
          life: 0.55 + Math.random() * 0.3,
          startOpacity: 0.95,
          gravity: 20,
          drag: 0.98,
          additive: true,
          useGlow: true,
        });
      }
    }
  }

  /**
   * Emit dark hood smoke & flickering engine fire when car is heavily damaged
   */
  emitEngineDamage(dt, enginePos, carVel, engineHealth) {
    if (engineHealth >= 68) return;
    const damageFactor = (68 - engineHealth) / 68; // 0..1
    this.engineEmitAccum += dt * (8 + damageFactor * 22);

    while (this.engineEmitAccum >= 1) {
      this.engineEmitAccum -= 1;

      const isDark = engineHealth < 40;
      this._spawnSprite({
        pos: enginePos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.55, 0.1, (Math.random() - 0.5) * 0.55)),
        vel: new THREE.Vector3(
          carVel.x * 0.25 + (Math.random() - 0.5) * 1.6,
          2.2 + Math.random() * 1.8,
          carVel.z * 0.25 + (Math.random() - 0.5) * 1.6
        ),
        color: isDark ? '#1e293b' : '#64748b',
        startSize: 0.55,
        endSize: 2.6 + damageFactor * 1.4,
        life: 0.9 + Math.random() * 0.45,
        startOpacity: 0.42 + damageFactor * 0.3,
        gravity: -1.1,
        drag: 0.95,
      });

      // Flickering engine fire when critically damaged (< 30% HP)
      if (engineHealth < 30 && Math.random() < 0.65) {
        this._spawnSprite({
          pos: enginePos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.45, 0.05, (Math.random() - 0.5) * 0.45)),
          vel: new THREE.Vector3(carVel.x * 0.35, 2.8 + Math.random() * 2.2, carVel.z * 0.35),
          color: Math.random() > 0.4 ? '#f97316' : '#facc15',
          startSize: 0.65,
          endSize: 0.15,
          life: 0.28 + Math.random() * 0.16,
          startOpacity: 0.95,
          gravity: -2.0,
          drag: 0.96,
          additive: true,
          useGlow: true,
        });
      }
    }
  }

  /**
   * Emit plasma booster trail behind dual exhausts
   */
  emitNitroTrail(dt, exhaustPositions, carVel, forwardDir, boosting) {
    if (!boosting) return;
    this.nitroEmitAccum += dt * 48;
    while (this.nitroEmitAccum >= 1) {
      this.nitroEmitAccum -= 1;
      exhaustPositions.forEach((ep) => {
        const backVel = carVel
          .clone()
          .multiplyScalar(0.25)
          .addScaledVector(forwardDir, -14 - Math.random() * 6);
        backVel.x += (Math.random() - 0.5) * 1.6;
        backVel.y += (Math.random() - 0.5) * 1.0;
        backVel.z += (Math.random() - 0.5) * 1.6;

        this._spawnSprite({
          pos: ep.clone(),
          vel: backVel,
          color: Math.random() > 0.35 ? '#38bdf8' : '#e879f9',
          startSize: 0.52,
          endSize: 0.08,
          life: 0.22 + Math.random() * 0.1,
          startOpacity: 0.92,
          gravity: 0,
          drag: 0.93,
          additive: true,
          useGlow: true,
        });
      });
    }
  }

  /**
   * 🌊 Dramatic Rear Rooster-Tail Water Spray shooting straight behind the 8-wheel Cube Shotgun Monster on water!
   */
  emitRearWaterJetSpray(dt, rearPositions, carVel, fwdDir, speed) {
    if (speed < 1.5 || !rearPositions || !rearPositions.length) return;
    const rate = 28 + Math.min(75, speed * 1.9);
    this._rearWaterAccum = (this._rearWaterAccum || 0) + dt * rate;
    const back = fwdDir.clone().negate();
    while (this._rearWaterAccum >= 1) {
      this._rearWaterAccum -= 1;
      rearPositions.forEach((rp) => {
        const pushBack = 14 + Math.min(28, speed * 0.65) + Math.random() * 8;
        this._spawnSprite({
          pos: new THREE.Vector3(
            rp.x + (Math.random() - 0.5) * 1.6,
            Math.max(0.35, rp.y - 0.8) + Math.random() * 0.8,
            rp.z + (Math.random() - 0.5) * 1.6
          ),
          vel: new THREE.Vector3(
            back.x * pushBack + (Math.random() - 0.5) * 5.2,
            2.4 + Math.min(5.5, speed * 0.1) + Math.random() * 2.8,
            back.z * pushBack + (Math.random() - 0.5) * 5.2
          ),
          life: 0.48 + Math.random() * 0.35,
          startScale: 1.05 + Math.random() * 0.65,
          endScale: 3.4 + Math.random() * 1.6,
          startOpacity: 0.82,
          color: Math.random() > 0.35 ? '#e0f2fe' : '#38bdf8',
          gravity: -12,
          drag: 0.94,
          additive: false,
          useGlow: false,
        });
      });
    }
  }

  /**
   * Emit foaming white-cyan ocean water wake spray behind Yacht / Amphibious / Giant-Wheel Cyber Monster Truck!
   */
  emitWaterWake(dt, wheelPositions, carVel, speed, active, isMonsterTruck = false) {
    if (!active || speed < (isMonsterTruck ? 1.5 : 4)) return;
    const rate = isMonsterTruck ? 32 + Math.min(72, speed * 1.6) : 18 + Math.min(48, speed * 1.1);
    this.smokeEmitAccum += dt * rate;
    const activeWheels = isMonsterTruck ? wheelPositions : [wheelPositions[2], wheelPositions[3]];
    while (this.smokeEmitAccum >= 1) {
      this.smokeEmitAccum -= 1;
      activeWheels.forEach((wp) => {
        if (!wp) return;
        const splashUp = isMonsterTruck ? 3.8 + Math.min(6.5, speed * 0.14) + Math.random() * 3.2 : 1.6 + Math.random() * 2.4;
        const spread = isMonsterTruck ? 7.5 : 4.2;
        this._spawnSprite({
          pos: new THREE.Vector3(
            wp.x + (Math.random() - 0.5) * (isMonsterTruck ? 1.1 : 0.6),
            wp.y + (isMonsterTruck ? 0.55 : 0.35),
            wp.z + (Math.random() - 0.5) * (isMonsterTruck ? 1.1 : 0.6)
          ),
          vel: new THREE.Vector3(
            carVel.x * 0.14 + (Math.random() - 0.5) * spread,
            splashUp,
            carVel.z * 0.14 + (Math.random() - 0.5) * spread
          ),
          color: Math.random() > 0.35 ? '#f0f9ff' : '#38bdf8',
          startSize: isMonsterTruck ? (Math.random() > 0.4 ? 1.15 : 0.45) : 0.9,
          endSize: isMonsterTruck ? (Math.random() > 0.4 ? 4.4 : 0.25) : 3.6,
          life: isMonsterTruck ? 0.85 : 0.72,
          startOpacity: isMonsterTruck ? 0.78 : 0.62,
          gravity: isMonsterTruck ? 12.5 : 5.5,
          drag: 0.94,
        });
      });
    }
  }

  /**
   * Emit golden Sahara desert sand & dust rooster-tails kicking up behind the tires!
   */
  emitSandRoosterTail(dt, wheelPositions, carVel, speed, active) {
    if (!active || speed < 4 || !wheelPositions || wheelPositions.length < 4) return;
    const rate = 22 + Math.min(54, speed * 1.3);
    this.smokeEmitAccum += dt * rate;
    const rearL = wheelPositions[2];
    const rearR = wheelPositions[3];
    while (this.smokeEmitAccum >= 1) {
      this.smokeEmitAccum -= 1;
      [rearL, rearR].forEach((wp) => {
        // Kicked-up sand grains + warm desert dust plume
        this._spawnSprite({
          pos: new THREE.Vector3(wp.x + (Math.random() - 0.5) * 0.65, wp.y + 0.25, wp.z + (Math.random() - 0.5) * 0.65),
          vel: new THREE.Vector3(
            -carVel.x * 0.15 + (Math.random() - 0.5) * 4.5,
            2.4 + Math.random() * 3.4,
            -carVel.z * 0.15 + (Math.random() - 0.5) * 4.5
          ),
          color: Math.random() > 0.35 ? '#e6b16a' : '#b45309',
          startSize: Math.random() > 0.45 ? 0.38 : 1.05,
          endSize: Math.random() > 0.45 ? 0.12 : 3.8,
          life: 0.65 + Math.random() * 0.3,
          startOpacity: 0.72,
          gravity: 11.5,
          drag: 0.94,
        });
      });
    }
  }

  /**
   * Emit realistic gray/diesel exhaust fumes — OR BLINDING PITCH-BLACK COAL SMOKE for the 8-Wheel Blue City Bus Monster Truck!
   */
  emitExhaustFumes(dt, exhaustPositions, carVel, fwdDir, throttle, isHeavyDiesel = false, isBlackCoal = false) {
    const rate = isBlackCoal
      ? 58 + throttle * 64
      : (isHeavyDiesel ? 14 : 9) + throttle * (isHeavyDiesel ? 22 : 14);
    this.exhaustEmitAccum += dt * rate;
    while (this.exhaustEmitAccum >= 1) {
      this.exhaustEmitAccum -= 1;
      exhaustPositions.forEach((ep) => {
        const backVel = fwdDir.clone().multiplyScalar(-(isBlackCoal ? 13.5 + throttle * 11.5 : 4.5 + throttle * 5.5));
        this._spawnSprite({
          pos: ep.clone().add(
            new THREE.Vector3(
              (Math.random() - 0.5) * (isBlackCoal ? 1.1 : 0.14),
              isBlackCoal ? (Math.random() - 0.3) * 0.65 : 0.04,
              (Math.random() - 0.5) * (isBlackCoal ? 1.1 : 0.14)
            )
          ),
          vel: new THREE.Vector3(
            carVel.x * 0.12 + backVel.x + (Math.random() - 0.5) * (isBlackCoal ? 5.2 : 1.1),
            isBlackCoal ? 0.5 + Math.random() * 1.6 : 0.75 + Math.random() * 0.9,
            carVel.z * 0.12 + backVel.z + (Math.random() - 0.5) * (isBlackCoal ? 5.2 : 1.1)
          ),
          color: isBlackCoal ? (Math.random() > 0.35 ? '#030508' : '#0b0d13') : isHeavyDiesel ? '#475569' : '#94a3b8',
          startSize: isBlackCoal ? 2.1 : isHeavyDiesel ? 0.36 : 0.22,
          endSize: isBlackCoal ? 12.8 : isHeavyDiesel ? 1.85 : 1.15,
          life: isBlackCoal ? 5.6 : isHeavyDiesel ? 0.82 : 0.58,
          startOpacity: isBlackCoal ? 0.99 : isHeavyDiesel ? 0.44 : 0.26,
          gravity: isBlackCoal ? -0.28 : -1.1,
          drag: isBlackCoal ? 0.975 : 0.94,
        });
      });
    }
  }

  /**
   * 🔥💙 Emit roaring REAR FLAMETHROWER JETS shooting powerfully OUT THE BACK of the Monster Bus ([7] Orange / [6] Blue)!
   */
  emitUnderbodyFlames(dt, exhaustPositions, carVel, fwdDir, isBlue = false) {
    this.nitroEmitAccum += dt * 105;
    while (this.nitroEmitAccum >= 1) {
      this.nitroEmitAccum -= 1;
      exhaustPositions.forEach((ep) => {
        const backVel = fwdDir.clone().multiplyScalar(-(24 + Math.random() * 22));
        const roll = Math.random();
        const color = isBlue
          ? roll > 0.65
            ? '#e0f2fe'
            : roll > 0.22
              ? '#38bdf8'
              : '#1d4ed8'
          : roll > 0.65
            ? '#fef08a'
            : roll > 0.22
              ? '#f97316'
              : '#dc2626';
        this._spawnSprite({
          pos: ep.clone().add(
            new THREE.Vector3((Math.random() - 0.5) * 0.95, (Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.95)
          ),
          vel: new THREE.Vector3(
            carVel.x * 0.15 + backVel.x + (Math.random() - 0.5) * 4.5,
            0.4 + Math.random() * 2.2,
            carVel.z * 0.15 + backVel.z + (Math.random() - 0.5) * 4.5
          ),
          color,
          startSize: 1.55 + Math.random() * 0.75,
          endSize: 4.2 + Math.random() * 1.8,
          life: 0.45 + Math.random() * 0.3,
          startOpacity: 0.98,
          gravity: -2.2,
          drag: 0.93,
        });
      });
    }
  }

  /**
   * 🖤📥 Visual intake pulling pure black smoke INTO the Monster Bus interior/underbody chassis ([9] key)!
   */
  emitSmokeCollectSwirl(dt, intakePositions, carVel) {
    this.exhaustEmitAccum += dt * 42;
    while (this.exhaustEmitAccum >= 1) {
      this.exhaustEmitAccum -= 1;
      intakePositions.forEach((ep) => {
        const ang = Math.random() * Math.PI * 2;
        const rad = 2.4 + Math.random() * 3.6;
        const ox = Math.cos(ang) * rad;
        const oy = (Math.random() - 0.5) * 1.1;
        const oz = Math.sin(ang) * rad;
        this._spawnSprite({
          pos: new THREE.Vector3(ep.x + ox, Math.max(0.25, ep.y + oy), ep.z + oz),
          vel: new THREE.Vector3(carVel.x * 0.9 - ox * 3.4, -oy * 2.5 + 0.35, carVel.z * 0.9 - oz * 3.4),
          color: Math.random() > 0.35 ? '#030508' : '#0b0d13',
          startSize: 1.55,
          endSize: 0.25,
          life: 0.32 + Math.random() * 0.12,
          startOpacity: 0.92,
          gravity: 0,
          drag: 0.96,
        });
      });
    }
  }

  /**
   * 🖤💥 MASSIVE RELEASE of all collected pitch-black coal smoke ([8] key)!
   */
  emitMegaSmokeBlast(dt, exhaustPositions, carVel, fwdDir, power = 1.4) {
    this.exhaustEmitAccum += dt * (115 * power);
    while (this.exhaustEmitAccum >= 1) {
      this.exhaustEmitAccum -= 1;
      exhaustPositions.forEach((ep) => {
        const backVel = fwdDir.clone().multiplyScalar(-(18 + Math.random() * 16) * Math.min(1.6, power));
        this._spawnSprite({
          pos: ep.clone().add(
            new THREE.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.2) * 1.4, (Math.random() - 0.5) * 2.4)
          ),
          vel: new THREE.Vector3(
            carVel.x * 0.1 + backVel.x + (Math.random() - 0.5) * 9.5,
            1.2 + Math.random() * 3.4,
            carVel.z * 0.1 + backVel.z + (Math.random() - 0.5) * 9.5
          ),
          color: Math.random() > 0.3 ? '#020408' : '#090b12',
          startSize: 3.1 * Math.min(1.35, power),
          endSize: 17.5 * Math.min(1.35, power),
          life: 6.8 + Math.random() * 1.6,
          startOpacity: 1.0,
          gravity: -0.35,
          drag: 0.978,
        });
      });
    }
  }

  /**
   * 🧼✨ Emit sparkling white & cyan SOAP BUBBLES & water spray when driving through a Village Automatic Car Wash!
   */
  emitCarWashBubbles(carPos) {
    for (let i = 0; i < 42; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.2 + Math.random() * 4.2;
      this._spawnSprite({
        pos: new THREE.Vector3(
          carPos.x + Math.cos(ang) * rad,
          carPos.y + 0.6 + Math.random() * 3.4,
          carPos.z + Math.sin(ang) * rad
        ),
        vel: new THREE.Vector3((Math.random() - 0.5) * 4.5, 2.2 + Math.random() * 4.0, (Math.random() - 0.5) * 4.5),
        color: i % 3 === 0 ? '#bae6fd' : i % 3 === 1 ? '#ffffff' : '#38bdf8',
        startSize: 0.65 + Math.random() * 0.7,
        endSize: 1.9 + Math.random() * 1.1,
        life: 0.95 + Math.random() * 0.55,
        startOpacity: 0.88,
        gravity: -1.4,
        drag: 0.94,
      });
    }
  }

  /**
   * Emit billowing white STEAM plumes when falling rain hits hot jet engines / booster nozzles!
   */
  emitRainSteam(dt, exhaustPositions, carVel) {
    this.smokeEmitAccum += dt * 36;
    while (this.smokeEmitAccum >= 1) {
      this.smokeEmitAccum -= 1;
      exhaustPositions.forEach((ep) => {
        this._spawnSprite({
          pos: ep.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.3, (Math.random() - 0.5) * 0.7)),
          vel: new THREE.Vector3(
            carVel.x * 0.18 + (Math.random() - 0.5) * 2.2,
            2.8 + Math.random() * 2.6,
            carVel.z * 0.18 + (Math.random() - 0.5) * 2.2
          ),
          color: '#f8fafc',
          startSize: 0.75,
          endSize: 3.6,
          life: 1.05 + Math.random() * 0.35,
          startOpacity: 0.58,
          gravity: -1.8,
          drag: 0.94,
        });
      });
    }
  }

  /**
   * 🔥🛞 Emit thick billowing WHITE + BLACK burning-rubber smoke during a Standing Burnout (Brake + Accel)!
   */
  emitBurnoutSmoke(dt, rearWheelPositions) {
    if (!rearWheelPositions || rearWheelPositions.length === 0) return;
    this.burnoutSmokeAccum = (this.burnoutSmokeAccum || 0) + dt * 12;
    while (this.burnoutSmokeAccum >= 1) {
      this.burnoutSmokeAccum -= 1;
      rearWheelPositions.forEach((wp) => {
        const isBlack = Math.random() < 0.35;
        this._spawnSprite({
          pos: wp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.28, 0.12, (Math.random() - 0.5) * 0.28)),
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * 1.4,
            0.8 + Math.random() * 1.0,
            (Math.random() - 0.5) * 1.4
          ),
          color: isBlack ? (Math.random() > 0.5 ? '#111827' : '#1f2937') : (Math.random() > 0.5 ? '#f8fafc' : '#e2e8f0'),
          startSize: 0.4 + Math.random() * 0.22,
          endSize: 1.55 + Math.random() * 0.65,
          life: 0.7 + Math.random() * 0.3,
          startOpacity: isBlack ? 0.34 : 0.38,
          gravity: -0.45,
          drag: 0.93,
        });
      });
    }
  }

  /**
   * 💨 Emit clearly visible, realistic exhaust smoke puffs ("매연") from vehicle tailpipes & vertical chrome exhaust stacks!
   */
  emitLightExhaustSmoke(dt, exhaustPositions, carVel, fwdDir, throttle = 0.4) {
    if (!exhaustPositions || exhaustPositions.length === 0) return;
    this.lightExhaustAccum = (this.lightExhaustAccum || 0) + dt * (18 + throttle * 26);
    while (this.lightExhaustAccum >= 1) {
      this.lightExhaustAccum -= 1;
      exhaustPositions.forEach((ep) => {
        this._spawnSprite({
          pos: ep.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.24, 0.14, (Math.random() - 0.5) * 0.24)),
          vel: new THREE.Vector3(
            carVel.x * 0.22 - fwdDir.x * (3.2 + throttle * 4.8) + (Math.random() - 0.5) * 1.3,
            2.4 + Math.random() * 2.0 + throttle * 1.6,
            carVel.z * 0.22 - fwdDir.z * (3.2 + throttle * 4.8) + (Math.random() - 0.5) * 1.3
          ),
          color: Math.random() > 0.4 ? '#1e293b' : '#334155',
          startSize: 0.9 + throttle * 0.45,
          endSize: 3.4 + throttle * 1.85,
          life: 1.45 + Math.random() * 0.55,
          startOpacity: Math.min(0.92, 0.72 + throttle * 0.22),
          gravity: -1.25,
          drag: 0.955,
        });
      });
    }
  }

  /**
   * 🌿 Emit bright fresh green grass clippings spraying out of the Riding Lawnmower's side discharge chute!
   */
  emitGrassClippings(dt, chutePos, rightDir, carVel, speed) {
    if (!chutePos) return;
    this.grassClipAccum = (this.grassClipAccum || 0) + dt * (18 + Math.min(34, speed * 1.4));
    while (this.grassClipAccum >= 1) {
      this.grassClipAccum -= 1;
      const shade = Math.random();
      const col = shade < 0.35 ? '#22c55e' : shade < 0.7 ? '#4ade80' : '#16a34a';
      this._spawnSprite({
        pos: chutePos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.25, 0.08 + Math.random() * 0.14, (Math.random() - 0.5) * 0.25)),
        vel: new THREE.Vector3(
          carVel.x * 0.25 + rightDir.x * (3.8 + Math.random() * 4.2) + (Math.random() - 0.5) * 1.6,
          1.4 + Math.random() * 2.4,
          carVel.z * 0.25 + rightDir.z * (3.8 + Math.random() * 4.2) + (Math.random() - 0.5) * 1.6
        ),
        color: col,
        startSize: 0.22 + Math.random() * 0.16,
        endSize: 0.34 + Math.random() * 0.18,
        life: 0.65 + Math.random() * 0.35,
        startOpacity: 0.92,
        gravity: 9.5,
        drag: 0.95,
      });
    }
  }

  /**
   * Emit warm rising smoke plumes above Campfires & Indoor Fireplaces!
   */
  emitCampfireSmoke(dt, firePos) {
    this.exhaustEmitAccum += dt * 7.5;
    while (this.exhaustEmitAccum >= 1) {
      this.exhaustEmitAccum -= 1;
      this._spawnSprite({
        pos: new THREE.Vector3(firePos.x + (Math.random() - 0.5) * 0.8, firePos.y + 1.8, firePos.z + (Math.random() - 0.5) * 0.8),
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.7, 2.2 + Math.random() * 1.4, (Math.random() - 0.5) * 0.7),
        color: '#cbd5e1',
        startSize: 0.65,
        endSize: 2.9,
        life: 1.9 + Math.random() * 0.6,
        startOpacity: 0.42,
        gravity: -0.6,
        drag: 0.97,
      });
    }
  }

  /**
   * ❄️🪨🏜️ Surface-Aware Off-Road Track Particle Spray (Snow powder on Snow, Granite chips on Rock, Golden plumes on Sand!)
   */
  emitTerrainTrackSpray(dt, wheelPositions, carVel, speed, surface, active = true) {
    if (!active || !wheelPositions || wheelPositions.length === 0) return;
    const isSnow = surface === 'snow';
    const intensity = Math.min(2.4, Math.max(0.65, speed * 0.07));
    const rate = isSnow ? 92 * intensity : 32 * intensity;
    this._terrainSprayAccum = (this._terrainSprayAccum || 0) + dt * rate;
    if (!this._snowChunkGeo) {
      this._snowChunkGeo = new THREE.DodecahedronGeometry(0.36, 0);
      this._snowChunkMats = [
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.65 }),
      ];
      this.snowChunks = [];
    }
    while (this._terrainSprayAccum >= 1) {
      this._terrainSprayAccum -= 1;
      const wp = wheelPositions[Math.floor(Math.random() * wheelPositions.length)];
      if (!wp) continue;
      const backVel = carVel
        ? new THREE.Vector3(-carVel.x * 0.34, 0, -carVel.z * 0.34)
        : new THREE.Vector3();

      if (isSnow) {
        const cols = ['#ffffff', '#f8fafc', '#e0f2fe', '#bae6fd'];
        // 1. Thick billowing white snow powder rooster-tail cloud!
        this._spawnSprite({
          pos: wp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.1, 0.35, (Math.random() - 0.5) * 1.1)),
          vel: backVel.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6.8, 4.8 + Math.random() * 6.2, (Math.random() - 0.5) * 6.8)),
          color: cols[Math.floor(Math.random() * cols.length)],
          startSize: 0.85 + Math.random() * 0.6,
          endSize: 2.6 + Math.random() * 1.45,
          life: 0.72 + Math.random() * 0.4,
          startOpacity: 0.94,
          gravity: 7.5,
          drag: 0.94,
        });
        // 2. REAL 3D PILES & CLUMPS OF SNOW launching high behind the caterpillar tracks and landing into snow drifts!
        if (Math.random() < 0.58) {
          if (this.snowChunks.length >= 90) {
            const old = this.snowChunks.shift();
            this.scene.remove(old.mesh);
          }
          const chunk = new THREE.Mesh(
            this._snowChunkGeo,
            this._snowChunkMats[Math.random() < 0.72 ? 0 : 1]
          );
          const sc = 0.7 + Math.random() * 1.15;
          chunk.scale.set(sc * 1.25, sc * 0.78, sc * 1.1);
          chunk.position.copy(wp).add(new THREE.Vector3((Math.random() - 0.5) * 0.85, 0.3, (Math.random() - 0.5) * 0.85));
          this.scene.add(chunk);
          this.snowChunks.push({
            mesh: chunk,
            vel: backVel.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6.2, 5.8 + Math.random() * 6.8, (Math.random() - 0.5) * 6.2)),
            spin: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9),
            floorY: wp.y - 0.12,
            landed: false,
            life: 2.6 + Math.random() * 1.2,
            maxLife: 3.4,
            baseScale: sc,
          });
        }
      } else if (surface === 'rock') {
        const cols = ['#475569', '#64748b', '#334155', '#94a3b8'];
        this._spawnSprite({
          pos: wp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.65, 0.2, (Math.random() - 0.5) * 0.65)),
          vel: backVel.add(new THREE.Vector3((Math.random() - 0.5) * 6.0, 4.2 + Math.random() * 5.2, (Math.random() - 0.5) * 6.0)),
          color: cols[Math.floor(Math.random() * cols.length)],
          startSize: 0.28 + Math.random() * 0.24,
          endSize: 0.32 + Math.random() * 0.2,
          life: 0.48 + Math.random() * 0.28,
          startOpacity: 0.95,
          gravity: 17.5,
          drag: 0.97,
        });
      } else if (surface === 'sand') {
        const cols = ['#f59e0b', '#fbbf24', '#fde68a', '#d97706'];
        this._spawnSprite({
          pos: wp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.25, (Math.random() - 0.5) * 0.7)),
          vel: backVel.add(new THREE.Vector3((Math.random() - 0.5) * 4.5, 2.2 + Math.random() * 3.6, (Math.random() - 0.5) * 4.5)),
          color: cols[Math.floor(Math.random() * cols.length)],
          startSize: 0.48 + Math.random() * 0.35,
          endSize: 1.75 + Math.random() * 0.85,
          life: 0.6 + Math.random() * 0.35,
          startOpacity: 0.78,
          gravity: 7.2,
          drag: 0.94,
        });
      }
    }
  }

  emitJetContrails(dt, wingtipPositions, jetMode, speed) {
    if (!jetMode || speed < 22) return;
    this.nitroEmitAccum += dt * 50;
    while (this.nitroEmitAccum >= 1) {
      this.nitroEmitAccum -= 1;
      wingtipPositions.forEach((wp) => {
        this._spawnSprite({
          pos: wp.clone(),
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6),
          color: '#f8fafc',
          startSize: 0.45,
          endSize: 1.9,
          life: 0.55,
          startOpacity: 0.42,
          gravity: 0,
          drag: 0.96,
        });
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        p.sprite.visible = false;
        this.scene.remove(p.sprite);
        p.sprite.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      const t = p.age / p.life;
      p.vel.y -= p.gravity * dt;
      const damp = Math.pow(p.drag, dt * 60);
      p.vel.multiplyScalar(damp);
      p.sprite.position.addScaledVector(p.vel, dt);

      const sz = THREE.MathUtils.lerp(p.startSize, p.endSize, t);
      p.sprite.scale.set(sz, sz, 1);
      p.sprite.material.opacity = p.startOpacity * (1 - t);
      p.sprite.material.rotation += p.rotSpeed * dt;
    }
    // Update 3D snow clumps kicking up & settling into snow piles behind caterpillar tracks!
    if (this.snowChunks && this.snowChunks.length > 0) {
      for (let i = this.snowChunks.length - 1; i >= 0; i--) {
        const sc = this.snowChunks[i];
        sc.life -= dt;
        if (sc.life <= 0) {
          this.scene.remove(sc.mesh);
          this.snowChunks.splice(i, 1);
          continue;
        }
        if (!sc.landed) {
          sc.vel.y -= 19.5 * dt;
          sc.mesh.position.addScaledVector(sc.vel, dt);
          sc.mesh.rotation.x += sc.spin.x * dt;
          sc.mesh.rotation.y += sc.spin.y * dt;
          if (sc.mesh.position.y <= sc.floorY) {
            sc.mesh.position.y = sc.floorY;
            sc.landed = true;
            // Flatten slightly into a real snow pile mound where it lands!
            sc.mesh.scale.set(sc.baseScale * 1.65, sc.baseScale * 0.52, sc.baseScale * 1.55);
          }
        } else if (sc.life < 0.7) {
          // Gently melt snow pile away cleanly
          const shrink = Math.max(0.05, sc.life / 0.7);
          sc.mesh.scale.set(sc.baseScale * 1.65 * shrink, sc.baseScale * 0.52 * shrink, sc.baseScale * 1.55 * shrink);
        }
      }
    }
  }
}

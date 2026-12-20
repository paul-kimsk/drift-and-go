import * as THREE from 'three';

// Bugatti Chiron 7-Speed Dual-Clutch Hypercar Gear Ratios (up to ~425 km/h w/ Nitro!)
const GEAR_MAX_SPEEDS = [0, 22, 36, 52, 68, 84, 100, 118]; // m/s (118 m/s ~ 425 km/h)

export class CarPhysics {
  constructor(trackMap, carModel) {
    this.map = trackMap;
    this.carModel = carModel;

    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.vy = 0;
    this.airborne = false;
    this.flying = false;
    this.jetMode = false;
    this.inRestStop = false;
    this.airTime = 0;
    this.backflipTimer = 0;
    this.backflipDuration = 1.15;
    this.freeFallMode = false;
    this.parachuteOpen = false;
    this.pitch = 0;
    this.yaw = 0;
    this.yawRate = 0;
    this._stuntSpinRemaining = 0;
    this._stuntSpinDir = 1;
    this._stuntSpinTargetDeg = 0;
    this._driftSpinAccum = 0;
    this._drift180Done = false;
    this._drift360Done = false;
    this.steerAngle = 0;
    this.crabSteerAngle = 0;

    // Telemetry
    this.speed = 0;          // m/s magnitude
    this.speedKmh = 0;
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.slipAngleDeg = 0;
    this.isDrifting = false;
    this.driftIntensity = 0; // 0..1
    this.onKerb = false;

    // Engine & Transmission
    this.gear = 1;
    this.prevGear = 1;
    this.rpm = 950;
    this.throttle = 0;
    this.braking = false;
    this.handbrake = false;

    // Booster & Free On-Demand Fuel Tank System (휴게소 주유 와이어 + 언제든 자유 주유!)
    this.nitro = 100;
    this.boosting = false;
    this.padBoostTimer = 0;
    this.fuel = 100;              // 0..100% remaining fuel
    this.fuelCooldown = 0;        // No forced lockout — refuel anytime!
    this.busDriveMode = 'normal'; // Monster Bus 4 drive modes: 'normal' | 'sport' | 'eco' | 'climb' | 'amphibious'
    this.offroadMode = false;     // [7] Universal Off-Road Mode: lifted suspension, chunky tires & high-torque mountain climb!
    this.unlimitedTopSpeed = false; // [5] Toggle OFF top-speed limiter on ground vehicles (Rail Cube true NO-LIMIT!)
    this.crawl10Mode = false;     // [4] Off-Road Rail Cube 30 km/h precision speed mode!
    this.railCubeSkiMode = false; // [3] Off-Road Rail Cube Skiing Mode — glides smoothly across BOTH ice & snow!
    this.isOnWaterNow = false;
    this.refuelWireActiveTimer = 0;
    this.refuelAnchorPos = null;  // World position of the overhead Rest Stop fuel wire reel
    this.energyDrinkTimer = 0;    // Convenience Store Energy Drink buff!
    this.sinkingTimer = 0;        // Sinking timer when non-yacht/non-amphibious car enters water!

    // Suspension telemetry
    this.lateralAccel = 0;
    this.longitudinalAccel = 0;
    this._prevForwardSpeed = 0;
    this._prevLateralSpeed = 0;

    // Track progress / lap tracking
    this.currentSample = null;
    this.lastTrackT = 0;
    this.lap = 1;
    this.lapTime = 0;
    this.bestLapTime = null;
    this.passedHalfway = false;

    // Cooldown for repeated scrapes
    this.crashCooldown = 0;
    this.nukeSystem = null;

    this.resetOnTrack(true);
  }

  setNukeSystem(nukeSystem) {
    this.nukeSystem = nukeSystem;
  }

  _getBarrierLimit() {
    const half = this.map.halfRoad || 12;
    return this.map.isEndlessHighway ? half - 1.35 : half + 1.5;
  }

  setMap(newMap, preserveSpeed = true) {
    const prevSpeed = preserveSpeed ? Math.min(55, Math.max(24, this.speed)) : 0;
    this.map = newMap;
    this.resetOnTrack(false);
    if (preserveSpeed && prevSpeed > 0) {
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      this.vel.copy(fwd).multiplyScalar(prevSpeed);
    }
  }

  resetOnTrack(fullRepair = true) {
    if (this.carModel && this.carModel.carType === 'railcar') {
      const rz = typeof this.map.getRailZ === 'function' ? this.map.getRailZ(24) : 148.0;
      const ryaw = typeof this.map.getRailYaw === 'function' ? this.map.getRailYaw(24) : Math.PI / 2;
      this.pos.set(24, 14.66, rz);
      this.vy = 0;
      this.airborne = false;
      this.flying = false;
      this.jetMode = false;
      this.pitch = 0;
      this.yaw = ryaw;
      this.vel.set(0, 0, 0);
      this.forwardSpeed = 0;
      this.lateralSpeed = 0;
      this.yawRate = 0;
      this.steerAngle = 0;
      this.gear = 1;
      this.rpm = 950;
      this.nitro = 100;
      this.currentSample = this.map.getClosestRoadSample(this.pos);
      if (fullRepair) this.carModel.repairAll();
      this._syncTransform();
      return;
    }
    const startSample = this.map.samples[0];
    const startLane = this.map.isEndlessHighway ? 2.5 : -4.2;
    this.pos.copy(startSample.pos).addScaledVector(startSample.right, startLane);
    this.pos.y = startSample.pos.y;
    this.vy = 0;
    this.airborne = false;
    this.flying = false;
    this.jetMode = false;
    this.inRestStop = false;
    this.airTime = 0;
    this.backflipTimer = 0;
    this.backflipDuration = 1.15;
    this.freeFallMode = false;
    this.parachuteOpen = false;
    this.pitch = 0;
    this.yaw = Math.atan2(startSample.tangent.x, startSample.tangent.z);
    this.vel.set(0, 0, 0);
    this.yawRate = 0;
    this._stuntSpinRemaining = 0;
    this._stuntSpinDir = 1;
    this._stuntSpinTargetDeg = 0;
    this._driftSpinAccum = 0;
    this._drift180Done = false;
    this._drift360Done = false;
    this.steerAngle = 0;
    this.crabSteerAngle = 0;
    this.gear = 1;
    this.rpm = 950;
    this.nitro = 100;
    this.padBoostTimer = 0;
    this.lap = 1;
    this.lapTime = 0;
    this.passedHalfway = false;
    this.currentSample = this.map.getClosestRoadSample(this.pos);
    this.lastTrackT = this.currentSample.t;

    if (fullRepair) {
      this.carModel.repairAll();
    }
    this._syncTransform();
  }

  setBusDriveMode(mode) {
    this.busDriveMode = this.busDriveMode === mode ? 'normal' : mode;
    return this.busDriveMode;
  }

  triggerSpinDrift(degrees = 360, dir = 1) {
    if (this.flying || this.jetMode || this.engineOff) return false;
    this._stuntSpinRemaining = THREE.MathUtils.degToRad(degrees);
    this._stuntSpinDir = dir >= 0 ? 1 : -1;
    this._stuntSpinTargetDeg = degrees;
    if (this.speed < 14) {
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      this.vel.copy(fwd.multiplyScalar(18));
      this.forwardSpeed = 18;
      this.speed = 18;
    }
    return true;
  }

  toggleFreeFall() {
    if (this.carModel && this.carModel.carType === 'railcar') {
      this.freeFallMode = false;
      return false;
    }
    this.freeFallMode = !this.freeFallMode;
    if (this.freeFallMode) {
      this.flying = false;
      this.parachuteOpen = false;
      this.airborne = true;
      // If on the ground, pop up high enough to feel the vertical drop!
      const sample = this.map.getClosestRoadSample(this.pos);
      const groundH = sample ? sample.height : 0.2;
      if (this.pos.y < groundH + 15) {
        this.pos.y = groundH + 95;
      }
      this.vy = -10;
    }
    return this.freeFallMode;
  }

  toggleParachute() {
    if (this.carModel && this.carModel.carType === 'railcar') {
      this.parachuteOpen = false;
      return false;
    }
    this.parachuteOpen = !this.parachuteOpen;
    if (this.parachuteOpen) {
      this.freeFallMode = false;
      this.flying = false;
      this.airborne = true;
      if (this.vy < -7.5) this.vy = -7.5;
    }
    return this.parachuteOpen;
  }

  toggleJetMode() {
    if (this.carModel && this.carModel.carType === 'railcar') {
      this.jetMode = false;
      this.flying = false;
      return false;
    }
    this.jetMode = !this.jetMode;
    if (this.jetMode) {
      this.flying = true;
      this.airborne = true;
      this.vy = Math.max(this.vy, 16);
      // Launch forward into fighter jet cruise immediately!
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      const minJetSpd = Math.max(this.speed, 48);
      this.vel.copy(fwd).multiplyScalar(minJetSpd);
    } else {
      this.flying = false;
      // Gently snap back over road centerline if transforming back into car far off-road
      const sample = this.map.getClosestRoadSample(this.pos);
      if (!this.map.isOpenArena && Math.abs(sample.lateral) > (this.map.halfRoad || 12)) {
        this.pos.x = sample.center.x;
        this.pos.z = sample.center.z;
      }
      this.vel.multiplyScalar(0.6);
    }
    return this.jetMode;
  }

  repairInPlace() {
    this.carModel.repairAll();
    const sample = this.map.getClosestRoadSample(this.pos);
    const maxLat = this._getBarrierLimit() - 2.0;
    if (Math.abs(sample.lateral) > maxLat) {
      this.pos.copy(sample.center).addScaledVector(sample.right, Math.sign(sample.lateral) * (maxLat - 1.2));
      this.pos.y = sample.height;
    }
    this.vel.multiplyScalar(0.5);
    this._syncTransform();
  }

  /**
   * Step simulation and return events (collisions, gear shifts, boost pads, etc.)
   */
  update(dt, input) {
    const events = {
      collisions: [],
      upshift: false,
      boostPadHit: false,
      coneHit: false,
      lapCompleted: false,
      nearMiss: false,
      enterRaceTrack: false,
      enterF1Circuit: false,
      enterDragStrip: false,
      enterHighway: false,
      enterWideHighway: false,
      enterHouse: false,
      enterSeoul: false,
      enterVillage: false,
      enterBusMinigame: false,
      enterMoon: false,
      enterDriftPark: false,
      restStopRepair: false,
      restStopRefuel: false,
      restStopRefuelWait: 0,
      waterSinking: false,
      islandRespawn: false,
      monsterCrush: false,
      monsterCrushPos: null,
      synthLaunch: false,
      synthLaunchPos: null,
      synthCut: false,
      synthCutPos: null,
      jumpLaunch: false,
      backflipLaunch: false,
      jumpLandAirTime: 0,
    };

    if (this.crashCooldown > 0) this.crashCooldown -= dt;
    if (this.padBoostTimer > 0) this.padBoostTimer -= dt;
    if (this.energyDrinkTimer > 0) this.energyDrinkTimer = Math.max(0, this.energyDrinkTimer - dt);
    if (this.refuelWireActiveTimer > 0) {
      this.refuelWireActiveTimer = Math.max(0, this.refuelWireActiveTimer - dt);
      this.fuel = Math.min(100, this.fuel + 65 * dt);
    }

    const forward = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    this.forwardSpeed = this.vel.dot(forward);
    this.lateralSpeed = this.vel.dot(right);
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    const spec = this.carModel.spec || { topSpeedNormal: 95, topSpeedBoost: 118, accelPower: 42, canFly: false };
    const dispScale = spec.speedDisplayScale || 1.0;
    this.speedKmh = this.speed * 3.6 * dispScale;

    // Input extraction ([Q] dedicated strong Brake + [S/Down] brake/reverse; Engine OFF [M] locks all; Rail Cube [3] Ski Mode disables W/S front/back so you only slide left/right!)
    const isRailCubeSkiActive = this.railCubeSkiMode && this.carModel.carType === 'railcube' && !this.flying && !this.jetMode;
    const throttleIn = this.engineOff || isRailCubeSkiActive ? 0 : (input.up ? 1 : 0);
    const brakeIn = this.engineOff || isRailCubeSkiActive ? 0 : (input.down ? 1 : 0);
    const brakeQ = !!input.brakeQ || (this.engineOff && !!input.down);
    const steerIn = this.engineOff ? 0 : (input.left ? 1 : 0) - (input.right ? 1 : 0);
    this.handbrake = !!input.handbrake || !!this.engineOff;
    this._wheelieHeld = !!input.key2;
    this.throttle = brakeQ || this.engineOff ? 0 : throttleIn;
    this.braking = brakeQ || (brakeIn > 0 && this.forwardSpeed > 1.5);

    // Booster activation (disabled when engine is turned OFF with [M]!)
    const hasFuel = this.fuel > 0.05 && !this.engineOff;
    const allowsNitro = true;
    const wantsBoost = allowsNitro && hasFuel && !!input.boost && this.nitro > 1.0 && (throttleIn > 0 || this.forwardSpeed > 5);
    this.boosting = allowsNitro && (wantsBoost || this.padBoostTimer > 0);
    if (wantsBoost) {
      // 1 full minute (60s) of continuous Nitro from 100% -> 0%!
      const nitroDrain = this.energyDrinkTimer > 0 ? 1.0 : 100 / 60;
      this.nitro = Math.max(0, this.nitro - nitroDrain * dt);
    }

    // 🚄⚡ JAPAN L0 SERIES SCMAGLEV JET TRAIN: Strictly locked onto the Curving Endless Maglev Railway (NEVER flies off rails!)
    if (this.carModel.carType === 'railcar') {
      this.jetMode = false;
      this.flying = false;
      this.freeFallMode = false;
      this.parachuteOpen = false;
      const topSpd = this.boosting ? (spec.topSpeedBoost || 345) : (spec.topSpeedNormal || 245);
      let railAccel = 0;
      if (brakeQ || this.handbrake) {
        if (Math.abs(this.forwardSpeed) > 1.2) {
          railAccel = -Math.sign(this.forwardSpeed) * 280;
        } else {
          this.forwardSpeed = 0;
        }
      } else if (throttleIn > 0) {
        railAccel = (spec.accelPower || 225) + (this.boosting ? 195 : 0);
      } else if (brakeIn > 0) {
        railAccel = this.forwardSpeed > 1.0 ? -210 : -110;
      } else {
        railAccel = -this.forwardSpeed * 0.32;
      }
      this.forwardSpeed = THREE.MathUtils.clamp(this.forwardSpeed + railAccel * dt, -110, topSpd);
      if (!throttleIn && !brakeIn && Math.abs(this.forwardSpeed) < 0.2) this.forwardSpeed = 0;

      // Follow the smooth endless S-curving Maglev guideway using exact arc-length advancement!
      const slopeNow = typeof this.map.getRailSlope === 'function' ? this.map.getRailSlope(this.pos.x) : 0;
      const dsScale = Math.hypot(1, slopeNow);
      const prevYaw = this.yaw;
      this.pos.x += (this.forwardSpeed * dt) / dsScale;
      this.pos.z = typeof this.map.getRailZ === 'function' ? this.map.getRailZ(this.pos.x) : 148.0;
      this.pos.y = 14.66;
      const newYaw = typeof this.map.getRailYaw === 'function' ? this.map.getRailYaw(this.pos.x) : Math.PI / 2;
      this.yaw = newYaw;
      this.yawRate = dt > 0.0001 ? (newYaw - prevYaw) / dt : 0;
      this.steerAngle = 0;
      const curv = typeof this.map.getRailCurvature === 'function' ? this.map.getRailCurvature(this.pos.x) : 0;
      this.lateralAccel = curv * this.forwardSpeed * this.forwardSpeed * 0.45;
      this.lateralSpeed = 0;
      this.pitch = 0;
      this.vy = 0;
      this.airborne = false;
      this.flying = false;
      this.isDrifting = false;
      this.driftIntensity = 0;
      this.slipAngleDeg = 0;
      this.vel.set(Math.sin(this.yaw) * this.forwardSpeed, 0, Math.cos(this.yaw) * this.forwardSpeed);
      this.speed = Math.abs(this.forwardSpeed);
      this.speedKmh = this.speed * 3.6 * dispScale;

      if (!wantsBoost) this.nitro = Math.min(100, this.nitro + 10 * dt);
      const gm = spec.gearMaxSpeeds || [0, 32, 62, 92, 122, 148, 175];
      let gNow = 1;
      for (let i = 1; i < gm.length; i++) {
        if (this.speed > gm[i - 1]) gNow = i;
      }
      this.gear = this.forwardSpeed < -0.5 ? -1 : gNow;
      this.rpm = THREE.MathUtils.clamp(1100 + (this.speed / Math.max(1, topSpd)) * 6800, 950, 8200);
      this.currentSample = this.map.getClosestRoadSample(this.pos);
      this._syncTransform();
      return events;
    }

    // Detect Monster Bus 4 Drive Modes ([5] Sport, [4] Eco, [3] Climb, [2] Amphibious)
    const isMonsterBus = this.carModel.carType === 'monsterbus';
    const busMode = isMonsterBus ? this.busDriveMode : 'normal';
    const isOnWaterPre =
      !this.flying &&
      !this.jetMode &&
      typeof this.map.isInWater === 'function' &&
      this.map.isInWater(this.pos.x, this.pos.z);
    this.isOnWaterNow = isOnWaterPre;

    let modeSpeedMult = 1.0;
    let modeAccelMult = 1.0;
    let modeFuelMult = 1.0;
    let modeYawMult = 1.0;
    let modeGripMult = 1.0;
    if (busMode === 'sport') {
      modeSpeedMult = 1.35;
      modeAccelMult = 1.45;
      modeFuelMult = 1.35;
      modeYawMult = 1.18;
      modeGripMult = 1.05;
    } else if (busMode === 'eco') {
      modeSpeedMult = 0.65;
      modeAccelMult = 0.72;
      modeFuelMult = 0.2;
      modeYawMult = 0.92;
      modeGripMult = 1.25;
    } else if (busMode === 'climb') {
      // ⛰️ Real Low-Gear Crawler Climbing Mode: exact ~100 km/h controlled max speed + massive uphill torque & grip!
      modeSpeedMult = 0.2;
      modeAccelMult = 1.45;
      modeFuelMult = 1.1;
      modeYawMult = 1.08;
      modeGripMult = 1.8;
    } else if (busMode === 'amphibious') {
      modeSpeedMult = isOnWaterPre ? 1.28 : 0.95;
      modeAccelMult = isOnWaterPre ? 1.35 : 1.0;
      modeFuelMult = 1.0;
      modeYawMult = isOnWaterPre ? 1.25 : 1.0;
      modeGripMult = isOnWaterPre ? 1.45 : 1.0;
    }

    if (this.offroadMode && !this.jetMode && !this.flying) {
      // ⛰️🛞 [7] OFF-ROAD MODE: Massive AWD mountain-climbing torque, ultra-high rock/slope grip & agile steering!
      modeAccelMult *= 1.38;
      modeGripMult *= 1.85;
      modeYawMult *= 1.15;
    }

    // Ultra-slow fuel consumption (and continuous self-charging solar battery on the 6-Wheeled Solar Car!)
    if (this.carModel.carType === 'solarcar') {
      this.fuel = Math.min(100, this.fuel + 12 * dt);
      if (!wantsBoost) this.nitro = Math.min(100, this.nitro + 14 * dt);
    } else if (this.refuelWireActiveTimer <= 0) {
      const rawBurnMult = (this.carModel.spec && this.carModel.spec.fuelBurnMult) || 1.0;
      const burnMult = Math.min(1.15, rawBurnMult) * modeFuelMult;
      const baseRate = this.boosting
        ? 0.03
        : throttleIn > 0 || this.speed > 2.5
          ? 0.014
          : 0.0005;
      this.fuel = Math.max(0, this.fuel - baseRate * burnMult * dt);
    }

    // Smooth steering angle with speed-sensitive response
    const maxSteer = THREE.MathUtils.lerp(0.82, 0.4, THREE.MathUtils.clamp(this.speed / 95, 0, 1));
    const targetSteer = steerIn * maxSteer;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, Math.min(1, dt * 11));

    // Engine performance factor (damaged engine slightly reduces peak power; 0% fuel enters limp mode)
    const engineFactor = (0.72 + 0.28 * (this.carModel.health.engine / 100)) * (hasFuel ? 1.0 : 0.26);

    // Dynamic Car Specs OR Controlled-Velocity Fighter Jet Specs!
    const globalSpeedMult = this.unlimitedTopSpeed && !this.jetMode && this.carModel.carType !== 'customjet' ? 2.55 : 1.95;
    const globalAccelMult = this.unlimitedTopSpeed && !this.jetMode && this.carModel.carType !== 'customjet' ? 2.75 : 2.35;
    const jetSpec = this.carModel.jetSpec || { cruiseSpeed: 132, afterburnerSpeed: 200, turnRate: 1.05 };
    // ✈️ Boosted Aircraft Speeds across all Fighter Jets, Private Jet & Police Airplane (~245–331 km/h!)
    const isJetVehicle = this.jetMode || this.carModel.carType === 'policeplane';
    const isRailCubeNoLimit = !isJetVehicle && this.unlimitedTopSpeed && !this.crawl10Mode && this.carModel.carType === 'railcube';
    const maxNormalSpeed = isJetVehicle
      ? 68.0
      : isRailCubeNoLimit
        ? Infinity
        : spec.topSpeedNormal * globalSpeedMult * engineFactor * modeSpeedMult;
    const maxBoostSpeed = isJetVehicle
      ? 92.0
      : isRailCubeNoLimit
        ? Infinity
        : spec.topSpeedBoost * globalSpeedMult * engineFactor * modeSpeedMult;
    const currentTopSpeed = this.boosting ? maxBoostSpeed : maxNormalSpeed;

    let accel = 0;
    if (this.jetMode) {
      // Fighter Jet maintains faster smooth airborne cruise thrust automatically + surges up to afterburner top speed!
      const cruiseTarget = throttleIn > 0 ? currentTopSpeed : 58;
      if (brakeQ || brakeIn > 0) {
        accel = -64;
      } else if (this.forwardSpeed < cruiseTarget) {
        accel = (this.boosting ? 96 : 64);
      }
    } else if (brakeQ) {
      // Dedicated [Q] Full-Power Brake: smoothly and rapidly brings ultra-fast vehicles to a crisp 0 km/h stop!
      if (Math.abs(this.forwardSpeed) > 1.2) {
        accel = -Math.sign(this.forwardSpeed) * 145;
      } else {
        this.forwardSpeed *= Math.max(0, 1 - dt * 18);
        this.lateralSpeed *= Math.max(0, 1 - dt * 16);
        if (Math.abs(this.forwardSpeed) < 0.25) this.forwardSpeed = 0;
      }
    } else if (throttleIn > 0) {
      if (isRailCubeNoLimit) {
        // 🚀♾️ [5] TRUE ZERO-LIMIT ACCELERATION ON OFF-ROAD RAIL CUBE CAR (climbs infinitely with NO top speed cap!)
        accel = (this.boosting ? 135 : 68) * engineFactor * modeAccelMult;
      } else {
        const speedRatio = THREE.MathUtils.clamp(this.forwardSpeed / currentTopSpeed, 0, 1);
        accel = spec.accelPower * globalAccelMult * engineFactor * modeAccelMult * (1.12 - 0.52 * speedRatio);
        if ((busMode === 'climb' || this.offroadMode) && this._lastRampSlope > 0.025) {
          // Extra low-gear mountain climbing torque on steep hills!
          accel += (this.offroadMode ? 58 : 42) * engineFactor;
        }
        if (this.boosting) {
          const boostAdd = spec.speedDisplayScale ? 210 : 78;
          accel += boostAdd * engineFactor * modeAccelMult;
        }
      }
    } else if (brakeIn > 0) {
      if (this.forwardSpeed > 1.0) {
        accel = -105;
      } else {
        accel = -34;
      }
    }

    // Store flight inputs (UNLIMITED ALTITUDE for Fighter Jets, Tesla Roadster, Jet Cyber i8, Hovercar, Drone, Go-Kart Mecha & [7] Gold Cube Jet Mode!)
    const canFlyNow = !!(
      spec.canFly ||
      (this.carModel.carType === 'gokart' && this.carModel.mechMode) ||
      (this.carModel.carType === 'onewheelcube' && this.carModel.cubeJetMode)
    );
    this._flyUp = this.jetMode
      ? !!(input.flyUp || input.handbrake)
      : !!(canFlyNow && (input.flyUp || input.handbrake));
    this._flyDown = this.jetMode
      ? !!(input.flyDown || input.down)
      : !!(canFlyNow && input.flyDown);
    if (!canFlyNow && !this.jetMode) this.flying = false;

    // 🔥 STANDING BURNOUT: Holding Accelerator ([W]/[↑]) + Brake ([Space] or [S]/[↓]) stops the car in place while spinning rear wheels & roaring engine!
    const isBurnout = !this.flying && !this.jetMode && !canFlyNow && throttleIn > 0 && (brakeIn > 0 || this.handbrake);
    this.burnoutActive = isBurnout;
    if (isBurnout) {
      this.braking = true;
      this.throttle = 1.0;
      accel = 0;
      this.forwardSpeed *= Math.max(0, 1 - dt * 16);
      this.lateralSpeed *= Math.max(0, 1 - dt * 16);
      if (Math.abs(this.forwardSpeed) < 0.35) this.forwardSpeed = 0;
      if (Math.abs(this.lateralSpeed) < 0.25) this.lateralSpeed = 0;
    } else if (this.handbrake && !this.flying && !canFlyNow) {
      if (Math.abs(steerIn) < 0.16 || this.carModel.carType === 'f1car' || this.carModel.carType === 'onewheelcube') {
        if (Math.abs(this.forwardSpeed) > 1.2) {
          accel = -Math.sign(this.forwardSpeed) * 145;
        } else {
          this.forwardSpeed *= Math.max(0, 1 - dt * 18);
          this.lateralSpeed *= Math.max(0, 1 - dt * 16);
          if (Math.abs(this.forwardSpeed) < 0.25) this.forwardSpeed = 0;
        }
      } else if (this.forwardSpeed > 4) {
        accel -= 38;
      }
    }

    // ⛷️❄️ [3] RAIL CUBE SKIING MODE: Glides smoothly ONLY on Snow or Ice (NO sliding on concrete/road/grass, NO W/S throttle, NO drift!)
    const surfNow =
      typeof this.map.getSurfaceTypeAt === 'function' ? this.map.getSurfaceTypeAt(this.pos.x, this.pos.z) : null;
    const isOnSnowOrIce =
      surfNow === 'snow' ||
      surfNow === 'ice' ||
      (surfNow === null && (this.map.isSnowMountain || this.map.isSkiResort));
    const isSkiGlidingOnIceSnow = isRailCubeSkiActive && isOnSnowOrIce;

    // Aerodynamic drag & rolling resistance
    const aeroCoeff = spec.speedDisplayScale ? 0.00022 : isSkiGlidingOnIceSnow ? 0.00035 : 0.0014;
    const rollCoeff = isSkiGlidingOnIceSnow ? 0.035 : isRailCubeSkiActive ? 6.5 : 0.22;
    if (isSkiGlidingOnIceSnow) {
      if (typeof this.map.getSlopeGradientAt === 'function') {
        const g = this.map.getSlopeGradientAt(this.pos.x, this.pos.z);
        const downhill = -(g.dx * forward.x + g.dz * forward.z);
        accel += downhill * 54;
      }
      if (this.forwardSpeed < 10.5) accel += 9.5;
    }
    const drag =
      isRailCubeNoLimit && throttleIn > 0
        ? 0
        : aeroCoeff * this.forwardSpeed * Math.abs(this.forwardSpeed) + rollCoeff * this.forwardSpeed;
    this.forwardSpeed += (accel - drag) * dt;
    if (isRailCubeSkiActive && !isOnSnowOrIce) {
      // Strictly NO sliding when NOT on snow or ice!
      this.forwardSpeed *= Math.pow(0.01, dt);
      if (Math.abs(this.forwardSpeed) < 0.4) this.forwardSpeed = 0;
    }
    this.forwardSpeed = isRailCubeNoLimit
      ? Math.max(-22, this.forwardSpeed)
      : THREE.MathUtils.clamp(this.forwardSpeed, -22, currentTopSpeed);

    // Detect whether vehicle is currently floating/driving on water (Ocean / Egypt Oasis / etc.)
    const isOnWater =
      !this.flying &&
      !this.jetMode &&
      typeof this.map.isInWater === 'function' &&
      this.map.isInWater(this.pos.x, this.pos.z);

    // Drift state detection & Lateral Grip Physics (ZERO drifting & ZERO tire marks on Rail Cube even while skiing!)
    const absLat = Math.abs(this.lateralSpeed);
    const absFwd = Math.abs(this.forwardSpeed);
    this.slipAngleDeg = absFwd > 2.5 ? THREE.MathUtils.radToDeg(Math.atan2(absLat, Math.max(2.5, absFwd))) : 0;

    // Entering / maintaining drift: PC keeps full drifting like before; mobile phone (touch) disables drifting for smooth grip!
    const isMobileNoDrift =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)) &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    const isF1NoDrift =
      isMobileNoDrift ||
      this.carModel.carType === 'f1car' ||
      this.carModel.carType === 'thrustssc' ||
      this.carModel.carType === 'railcube' ||
      this.carModel.carType === 'onewheelcube';
    const isDragRacer = this.carModel.carType === 'dragracer';
    const initiatingDrift =
      !isOnWater &&
      !isF1NoDrift &&
      ((this.handbrake && absFwd > 4.5) ||
        (Math.abs(this.steerAngle) > 0.22 && absFwd > 11 && throttleIn > 0) ||
        (this.slipAngleDeg > 11 && absFwd > 8));

    // ☀️📐 Flat 6-Wheeled Solar Car Diagonal Crab-Walk Mode:
    // Forward + Left/Right OR Backward + Left/Right glides cleanly at 45° diagonally with all 6 wheels turning!
    const isFlatSolar = this.carModel.carType === 'flatsolar' && !this.flying && !this.jetMode && !this.engineOff;
    const isFlatSolarCrab =
      isFlatSolar &&
      !isBurnout &&
      !brakeQ &&
      Math.abs(steerIn) > 0.05 &&
      (throttleIn > 0 || brakeIn > 0);
    const crabTargetAngle = isFlatSolarCrab
      ? (throttleIn > 0 ? 1 : -1) * steerIn * (Math.PI / 4)
      : 0;
    this.crabSteerAngle = THREE.MathUtils.lerp(this.crabSteerAngle || 0, crabTargetAngle, Math.min(1, dt * 13));

    // Yaw turning mechanics (360° in-place pivot spin on RailCube/RailSynth tracks AND on the 2m Gold 1-Wheel Cube when stopped!)
    const isRailCubePivot =
      (this.carModel.carType === 'railcube' && !this.railCubeSkiMode) ||
      this.carModel.carType === 'railsynth' ||
      this.carModel.carType === 'railsynthpure' ||
      this.carModel.carType === 'onewheelcube';
    const railCubeFreeSpin = isRailCubePivot && !this.engineOff && (throttleIn === 0 || absFwd < 2.2);
    const flatSolarTurnInPlace = isFlatSolar && throttleIn === 0 && brakeIn === 0 && Math.abs(steerIn) > 0.05;
    const speedTurnFactor = isRailCubePivot ? 1.0 : THREE.MathUtils.clamp(absFwd / 5.2, 0, 1);
    const dirSign = railCubeFreeSpin ? 1 : this.forwardSpeed >= -0.5 ? 1 : -1;
    const jetTurnMult = this.jetMode && this.carModel.jetSpec ? this.carModel.jetSpec.turnRate : 1.0;
    const highSpeedControl = isDragRacer
      ? THREE.MathUtils.clamp(0.76 - absFwd * 0.0042, 0.36, 0.74)
      : isF1NoDrift
        ? THREE.MathUtils.clamp(0.92 - absFwd * 0.0032, 0.62, 0.92)
        : 1.0;
    let targetYawRate = isFlatSolarCrab
      ? 0
      : flatSolarTurnInPlace
        ? steerIn * 2.35
        : railCubeFreeSpin
          ? steerIn * 2.75
          : this.steerAngle * (isOnWater ? 2.15 : isF1NoDrift ? 2.85 : 2.95) * highSpeedControl * speedTurnFactor * dirSign * jetTurnMult * modeYawMult;

    if (this._stuntSpinRemaining > 0.001) {
      // 🌀 Instant 180° / 360° Stunt Drift Spin (smooth high-rate spin preserving forward slide momentum!)
      const spinRate = this._stuntSpinTargetDeg >= 300 ? 7.6 : 6.4;
      const stepAng = Math.min(this._stuntSpinRemaining, spinRate * dt);
      this._stuntSpinRemaining -= stepAng;
      this.yawRate = this._stuntSpinDir * (stepAng / Math.max(dt, 0.001));
      this.yaw += this._stuntSpinDir * stepAng;
      if (this._stuntSpinRemaining <= 0.001) {
        this._stuntSpinRemaining = 0;
        if (this._stuntSpinTargetDeg >= 300) events.drift360 = true;
        else events.drift180 = true;
      }
    } else {
      if (!isOnWater && !isF1NoDrift && this.handbrake && absFwd > 4.5) {
        targetYawRate *= isDragRacer ? 1.55 : 2.65;
      } else if (initiatingDrift && absFwd > 9) {
        targetYawRate *= isDragRacer ? 1.08 : 1.58;
      }

      // Counter-steer stability assist so player can hold tight narrow drifts OR whip full 180°/360° spins!
      const driftAlignRate = isOnWater ? 8.0 : isF1NoDrift ? 12.0 : isDragRacer ? 6.8 : this.handbrake ? 9.5 : 9.0;
      this.yawRate = THREE.MathUtils.lerp(this.yawRate, targetYawRate, Math.min(1, dt * driftAlignRate));
      this.yaw += this.yawRate * dt;
    }

    // Recompute basis after yaw update
    const newForward = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const newRight = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    // Preserve world velocity into new local basis (this naturally creates realistic slip!)
    // First apply forward speed update to old world velocity
    const updatedVel = forward
      .clone()
      .multiplyScalar(this.forwardSpeed)
      .addScaledVector(right, this.lateralSpeed);

    let newFwdSpd = updatedVel.dot(newForward);
    let newLatSpd = updatedVel.dot(newRight);

    // Lateral tire grip: F1 car gets extreme aerodynamic downforce rail grip (NO sideways drifting!)
    let lateralGrip = (isOnWater ? 11.5 : isF1NoDrift ? 26.0 : 7.8) * modeGripMult;
    if (!isOnWater && !isF1NoDrift) {
      if (this._stuntSpinRemaining > 0.001) {
        lateralGrip = 1.15;
      } else if (this.handbrake) {
        lateralGrip = 1.55;
      } else if (initiatingDrift && this.slipAngleDeg > 9) {
        lateralGrip = 2.85;
      } else if (Math.abs(steerIn) > 0.5 && absFwd > 15) {
        lateralGrip = 4.6;
      }
    }

    if (isFlatSolarCrab) {
      // ☀️📐 45° Diagonal Crab-Walk: match lateral speed to forward/reverse speed along the steering direction!
      const crabMag = Math.abs(newFwdSpd);
      const targetCrabLat = steerIn * Math.max(crabMag, 2.5);
      newLatSpd = THREE.MathUtils.lerp(newLatSpd, targetCrabLat, Math.min(1, dt * 14));
    } else {
      // Apply lateral tire friction
      newLatSpd *= Math.exp(-lateralGrip * dt);
      if (isF1NoDrift) newLatSpd *= 0.25; // Zero sideways drift slip on F1 Formula car!
    }

    // Slight forward drift thrust when holding throttle through a land drift
    if (!isOnWater && !isF1NoDrift && !isFlatSolarCrab && this.slipAngleDeg > 13 && throttleIn > 0 && absFwd > 12) {
      newFwdSpd += 3.5 * dt;
    }

    // Clamp crazy lateral speed (allow full diagonal speed during Flat Solar crab-walk!)
    const maxLatCap = isFlatSolarCrab ? Math.max(34, Math.abs(newFwdSpd) + 2) : 34;
    newLatSpd = THREE.MathUtils.clamp(newLatSpd, -maxLatCap, maxLatCap);

    // Reconstruct world velocity
    this.vel
      .copy(newForward)
      .multiplyScalar(newFwdSpd)
      .addScaledVector(newRight, newLatSpd);

    // Strict Speed Caps:
    // - Jet Mode / Custom Jet ALWAYS capped at controlled max speed (~240 km/h) so it never exceeds the jet speed limit while airborne
    // - Ground vehicles: [5] Unlimited Top Speed disables the 200 km/h Rail Cube & 50 km/h Hiking Mode speed limiters!
    const isJetCapped = this.jetMode || this.carModel.carType === 'policeplane';
    const isSynth400 = !this.unlimitedTopSpeed && (this.carModel.carType === 'synthwave' || this.carModel.carType === 'railsynth' || this.carModel.carType === 'railsynthpure' || this.carModel.carType === 'synthcreative');
    const maxCapSpd = isJetCapped
      ? 92.0 // Faster ~331 km/h jet max velocity while airborne!
      : this.crawl10Mode && this.carModel.carType === 'railcube'
        ? 8.333 // [4] Exact 30.0 km/h precision speed mode on Off-Road Rail Cube Car!
        : this.unlimitedTopSpeed
          ? null // [5] Top-speed limiter REMOVED (true NO LIMIT!)
          : this.hikingMode
            ? 13.889 // Exact 50.0 km/h mountain-climbing hiking mode!
            : isSynth400
              ? 111.111 // Exact 400.0 km/h top speed on Synthwave & Flat Rail Synthwave!
              : this.carModel.carType === 'railcube'
                ? 27.778 // Exact 100.0 km/h full top speed for Off-Road Rail Cube Car!
                : null;
    if (maxCapSpd !== null) {
      const spdNow = Math.hypot(this.vel.x, this.vel.z);
      if (spdNow > maxCapSpd) {
        const s = maxCapSpd / spdNow;
        this.vel.x *= s;
        this.vel.z *= s;
        this.forwardSpeed = Math.min(this.forwardSpeed, maxCapSpd);
        this.speed = maxCapSpd;
        this.speedKmh = isJetCapped
          ? 331
          : this.crawl10Mode && this.carModel.carType === 'railcube'
            ? 30
            : this.hikingMode
              ? 50
              : isSynth400
                ? 400
                : 100;
      }
    }

    // When Engine is OFF ([M]), keep the vehicle completely parked (never moves forward or backward!)
    if (this.engineOff) {
      this.vel.multiplyScalar(Math.pow(0.02, dt));
      if (this.vel.lengthSq() < 0.04) this.vel.set(0, 0, 0);
      this.forwardSpeed = 0;
      this.lateralSpeed = 0;
      this.speed = 0;
      this.speedKmh = 0;
    }

    // Integrate position
    this.pos.addScaledVector(this.vel, dt);

    // Compute final slip & drift intensity
    this.forwardSpeed = newFwdSpd;
    this.lateralSpeed = newLatSpd;
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.speedKmh = this.speed * 3.6 * dispScale;
    this.slipAngleDeg =
      !isOnWater && !isF1NoDrift && !isFlatSolarCrab && this.speed > 4.5
        ? THREE.MathUtils.radToDeg(Math.atan2(Math.abs(this.lateralSpeed), Math.max(3, Math.abs(this.forwardSpeed))))
        : 0;

    this.isDrifting = !isOnWater && !isF1NoDrift && !isFlatSolarCrab && (this._stuntSpinRemaining > 0.001 || (this.speedKmh > 24 && (this.slipAngleDeg > 12 || (this.handbrake && this.speedKmh > 30))));
    this.driftIntensity = this.isDrifting
      ? THREE.MathUtils.clamp((this.slipAngleDeg - 8) / 38 + (this.handbrake || this._stuntSpinRemaining > 0.001 ? 0.45 : 0), 0.25, 1.0)
      : 0;
    // Track manual 180° & 360° drift spins (left OR right!)
    if (this.isDrifting && this._stuntSpinRemaining <= 0.001) {
      this._driftSpinAccum += this.yawRate * dt;
      const absSpin = Math.abs(this._driftSpinAccum);
      if (!this._drift180Done && absSpin >= Math.PI * 0.92) {
        this._drift180Done = true;
        events.drift180 = true;
      }
      if (!this._drift360Done && absSpin >= Math.PI * 1.9) {
        this._drift360Done = true;
        events.drift360 = true;
      }
    } else if (!this.isDrifting) {
      this._driftSpinAccum = 0;
      this._drift180Done = false;
      this._drift360Done = false;
    }

    // Faster Nitro Recharge from clean drifting + steady passive recovery
    if (!wantsBoost) {
      if (this.isDrifting) {
        this.nitro = Math.min(100, this.nitro + (16 + this.driftIntensity * 22) * dt);
      } else {
        this.nitro = Math.min(100, this.nitro + 4.5 * dt);
      }
    }

    // Suspension G-force telemetry
    this.longitudinalAccel = (this.forwardSpeed - this._prevForwardSpeed) / Math.max(dt, 0.001);
    this.lateralAccel = (this.lateralSpeed - this._prevLateralSpeed) / Math.max(dt, 0.001) + this.yawRate * this.forwardSpeed * 0.6;
    this._prevForwardSpeed = this.forwardSpeed;
    this._prevLateralSpeed = this.lateralSpeed;

    // 6-Speed Gear & RPM simulation
    this._updateEngineRpmAndGear(dt, events);

    // Road Elevation, Jump Ramps, Exits & Guardrail Collisions
    this._resolveRoadAndGuardrails(dt, events);

    // Traffic Cars, Destructibles, & Boost Pads
    this._resolveWorldObjects(events);

    // Lap timer
    this.lapTime += dt;

    // Lap counting
    this._updateLapProgress(events);

    // Apply transform to 3D car model
    this._syncTransform();

    return events;
  }

  _updateEngineRpmAndGear(dt, events) {
    this.prevGear = this.gear;
    // 🔥 Standing Burnout (Brake + Accel): roar straight up to 7,600–8,150 RPM with rev-limiter bounce!
    if (this.burnoutActive) {
      this.gear = 1;
      const bounce = Math.sin(performance.now() * 0.042) * 320;
      const burnoutRpm = 7750 + bounce;
      this.rpm = THREE.MathUtils.lerp(this.rpm, burnoutRpm, Math.min(1, dt * 16));
      return;
    }
    if (this.forwardSpeed < -0.6) {
      this.gear = 'R';
      const targetRpm = 1200 + Math.abs(this.forwardSpeed) * 210;
      this.rpm = THREE.MathUtils.lerp(this.rpm, Math.min(6200, targetRpm), dt * 10);
      return;
    }

    if (this.engineOff) {
      this.gear = 'OFF';
      this.rpm = THREE.MathUtils.lerp(this.rpm, 0, Math.min(1, dt * 10));
      return;
    }
    const spec = this.carModel.spec || { gears: 7, gearMaxSpeeds: GEAR_MAX_SPEEDS };
    const gearTable = spec.gearMaxSpeeds || GEAR_MAX_SPEEDS;
    const maxGears = spec.gears || 7;

    const absFwd = Math.max(0, this.forwardSpeed);
    let g = 1;
    for (let i = 1; i <= maxGears; i++) {
      if (absFwd <= gearTable[i]) {
        g = i;
        break;
      }
      g = maxGears;
    }
    this.gear = this.jetMode ? 'JET' : this.flying ? 'FLY' : g;
    if (typeof this.prevGear === 'number' && typeof this.gear === 'number' && this.gear > this.prevGear) {
      events.upshift = true;
    }

    const low = gearTable[g - 1] * 0.72;
    const high = gearTable[g];
    const ratio = THREE.MathUtils.clamp((absFwd - low) / Math.max(4, high - low), 0, 1);

    // Extra wheelspin RPM surge when drifting or boosting
    const wheelspinRpm = (this.isDrifting && this.throttle > 0 ? 1350 * this.driftIntensity : 0) + (this.boosting ? 900 : 0);
    const idleRpm = 920 + (this.throttle > 0 ? 750 : 0);
    let targetRpm = idleRpm + ratio * 6600 + wheelspinRpm;
    targetRpm = THREE.MathUtils.clamp(targetRpm, 880, 8400);

    // Rev-limiter bounce near 8200 RPM
    if (targetRpm > 8150) {
      targetRpm -= (Math.sin(performance.now() * 0.05) * 0.5 + 0.5) * 320;
    }
    this.rpm = THREE.MathUtils.lerp(this.rpm, targetRpm, Math.min(1, dt * 14));
  }

  _resolveRoadAndGuardrails(dt, events) {
    const sample = this.map.getClosestRoadSample(this.pos);
    this.currentSample = sample;

    // 1. Base ground height (ocean wave buoyancy OR Egypt sand dunes!) + Carved Nuclear Crater Depression!
    let groundHeight = sample.height;
    let onRampSlope = 0;
    if (this.map.isOcean && this.map.getWaveHeightAt) {
      groundHeight = this.map.getWaveHeightAt(this.pos.x, this.pos.z, performance.now() * 0.001);
    } else if (this.map.getTerrainHeightAt) {
      groundHeight = this.map.getTerrainHeightAt(this.pos.x, this.pos.z, this.pos.y);
      const fx = Math.sin(this.yaw) * 2.2;
      const fz = Math.cos(this.yaw) * 2.2;
      const hAhead = this.map.getTerrainHeightAt(this.pos.x + fx, this.pos.z + fz, this.pos.y);
      const hBehind = this.map.getTerrainHeightAt(this.pos.x - fx, this.pos.z - fz, this.pos.y);
      onRampSlope = Math.atan2(hAhead - hBehind, 4.4);
    }
    // 🛤️🚙 RailCube climbs & drives smoothly RIGHT ON TOP OF ANY traffic car across ALL maps (not just Junkyard!)
    if (this.carModel.carType === 'railcube' && !this.flying && !this.jetMode && this.map.trafficCars) {
      for (const tc of this.map.trafficCars) {
        if (!tc || !tc.pos || tc.type === 'boat' || tc.melted) continue;
        const halfW = (tc.type === 'truck' ? 1.65 : 1.45) + 1.15;
        const halfL = (tc.halfLen || 2.35) + 1.85;
        const dx = Math.abs(this.pos.x - tc.pos.x);
        const dz = Math.abs(this.pos.z - tc.pos.z);
        if (dx < halfW && dz < halfL) {
          const edgeX = Math.max(0, Math.min(1, (halfW - dx) / 1.1));
          const edgeZ = Math.max(0, Math.min(1, (halfL - dz) / 1.4));
          const roofH = tc.crushed ? 0.68 : 1.82;
          const climbY = tc.pos.y + roofH * edgeX * edgeZ;
          if (climbY > groundHeight) {
            groundHeight = climbY;
          }
        }
      }
    }
    if (this.nukeSystem) {
      const craterOff = this.nukeSystem.getGroundOffsetAt(this.pos.x, this.pos.z);
      if (Math.abs(craterOff) > 0.005) {
        groundHeight += craterOff;
        // Sample ahead & behind along car heading to tilt car realistically down/up crater walls!
        const fx = Math.sin(this.yaw) * 1.8;
        const fz = Math.cos(this.yaw) * 1.8;
        const hAhead = this.nukeSystem.getGroundOffsetAt(this.pos.x + fx, this.pos.z + fz);
        const hBehind = this.nukeSystem.getGroundOffsetAt(this.pos.x - fx, this.pos.z - fz);
        onRampSlope = Math.atan2(hAhead - hBehind, 3.6);
      }
    }
    if (this.map.jumpRamps && this.map.jumpRamps.length > 0) {
      for (const r of this.map.jumpRamps) {
        if (
          Math.abs(this.pos.x - r.x) <= r.halfW &&
          this.pos.z >= r.zStart &&
          this.pos.z <= r.zEnd + 2.0
        ) {
          const prog = THREE.MathUtils.clamp((this.pos.z - r.zStart) / r.length, 0, 1);
          const rampY = sample.height + prog * r.height;
          if (rampY > groundHeight) {
            groundHeight = rampY;
            onRampSlope = Math.atan2(r.height, r.length);
          }
          // Launch airborne near the ramp lip (Backflip Ramps trigger a full 360° Monster Truck Backflip!)
          if (prog > 0.72 && !this.airborne && Math.abs(this.forwardSpeed) > 10) {
            if (r.isBackflip) {
              this.vy = 26.5;
              this.backflipTimer = this.backflipDuration;
              events.backflipLaunch = true;
            } else {
              this.vy = THREE.MathUtils.clamp(Math.abs(this.forwardSpeed) * 0.36, 13, 28);
            }
            this.airborne = true;
            this.airTime = 0;
            this.nitro = Math.min(100, this.nitro + 25);
            events.jumpLaunch = true;
          }
        }
      }
    }

    this._lastRampSlope = onRampSlope;
    if (this.carModel.carType === 'monsterbus' && this.busDriveMode === 'climb') {
      groundHeight += 0.26; // Lifted mountain-climbing suspension clearance!
    }

    // 1.5. UNIVERSAL BLUE-WATER SINKING MECHANIC (Ocean + Egypt Oasis + Military Harbor + Pool!):
    // Yacht, Amphibious vehicles, Blue Monster Bus in [2] Amphibious Mode, AND 5x Giant-Wheel Black Flame Monster ('megamonster') stay above water!
    // Regular Monster Trucks & Blue Bus outside Amphibious Mode CANNOT enter water and will sink!
    const spec = this.carModel.spec || {};
    const isBusAmphibious = this.carModel.carType === 'monsterbus' && this.busDriveMode === 'amphibious';
    const isMegaMonster =
      this.carModel.carType === 'megamonster' ||
      this.carModel.carType === 'customcube' ||
      this.carModel.carType === 'militarycube';
    const canFloatOnWater = !!(spec.isYacht || spec.isAmphibious || isBusAmphibious || isMegaMonster);
    const mapHasWaterCheck = typeof this.map.isInWater === 'function';
    const isShallowOffroadLake = !!(this.map.isMountain || this.map.isSnowMountain);
    if (mapHasWaterCheck && !this.flying && !this.jetMode) {
      const inWater = this.map.isInWater(this.pos.x, this.pos.z);
      if (inWater && !canFloatOnWater && !isShallowOffroadLake) {
        if (this.sinkingTimer === 0) {
          events.waterSinking = true;
        }
        this.sinkingTimer += dt;
        this.vel.multiplyScalar(Math.pow(0.1, dt));
        this.pos.y -= 5.0 * dt;
        this.pitch = THREE.MathUtils.lerp(this.pitch, 0.44, Math.min(1, dt * 4.5));
        if (this.sinkingTimer >= 1.35) {
          const spawn = this.map.getWaterRespawnPos
            ? this.map.getWaterRespawnPos(this.pos)
            : new THREE.Vector3(145, 2.2, -92);
          this.pos.copy(spawn);
          this.vel.set(0, 0, 0);
          this.vy = 0;
          this.pitch = 0;
          this.sinkingTimer = 0;
          events.islandRespawn = true;
        }
        return;
      } else {
        this.sinkingTimer = 0;
        if (inWater && !spec.isYacht) {
          // 🌊 Realistic Amphibious Waterline: almost the ENTIRE wheels submerge under water while the hull floats smoothly!
          if (isBusAmphibious) {
            groundHeight -= 1.85;
          } else if (this.carModel.carType === 'apc') {
            groundHeight -= 0.96;
          } else if (this.carModel.carType === 'amphibious') {
            groundHeight -= 0.68;
          } else if (isMegaMonster) {
            groundHeight -= 1.5;
          } else if (spec.isAmphibious) {
            groundHeight -= 0.65;
          }
        } else if (this.map.isOcean && !inWater) {
          groundHeight = Math.max(groundHeight, 1.85);
        }
      }
    } else {
      this.sinkingTimer = 0;
    }

    // 1.8. 🌙 ZERO-GRAVITY MOON SURFACE FLIGHT / FLOAT THRUSTERS!
    if (this.map && this.map.isMoon && !this.jetMode) {
      if (this._flyUp || this.handbrake) {
        this.airborne = true;
        this.vy = THREE.MathUtils.lerp(this.vy, 16, Math.min(1, dt * 4.5));
      } else if (this._flyDown) {
        this.vy = THREE.MathUtils.lerp(this.vy, -14, Math.min(1, dt * 4.5));
      } else if (this.airborne || this.pos.y > groundHeight + 0.12) {
        // Near-zero lunar gravity — float weightlessly across the craters!
        this.vy -= 1.8 * dt;
      }
      if (this.airborne || this.pos.y > groundHeight + 0.12 || this.vy > 0.2) {
        this.airborne = true;
        this.airTime += dt;
        this.pos.y += this.vy * dt;
        if (this.pos.y > 145) {
          this.pos.y = 145;
          this.vy = Math.min(0, this.vy);
        }
        const targetPitch = THREE.MathUtils.clamp(-this.vy * 0.018, -0.35, 0.28);
        this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, Math.min(1, dt * 5));
        if (this.pos.y <= groundHeight) {
          this.pos.y = groundHeight;
          this.vy = 0;
          this.airborne = false;
          this.airTime = 0;
        }
      } else {
        this.pos.y = groundHeight;
        this.vy = 0;
        this.airborne = false;
      }
    } else
    // 2. Fighter Jet Mode OR Parachute Glide OR Vertical Free-Fall Dive OR Unlimited Hover Flight!
    if (this.jetMode) {
      this.flying = true;
      this.airborne = true;
      this.freeFallMode = false;
      this.parachuteOpen = false;
      const climbRate = this._flyUp ? 36 : this._flyDown ? -34 : 0;
      this.vy = THREE.MathUtils.lerp(this.vy, climbRate, Math.min(1, dt * 6));
      this.pos.y = Math.max(groundHeight + 2.6, this.pos.y + this.vy * dt);
      const targetPitch = this._flyUp ? -0.34 : this._flyDown ? 0.28 : 0;
      this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, Math.min(1, dt * 7));
    } else if (this._flyUp) {
      this.flying = true;
      this.airborne = true;
      this.freeFallMode = false;
      this.parachuteOpen = false;
      const climbSpd = this.carModel.carType === 'customjet' ? 36.0 : 28.0;
      this.vy = THREE.MathUtils.lerp(this.vy, climbSpd, Math.min(1, dt * 8));
      this.pos.y = this.pos.y + this.vy * dt;
      this.pitch = THREE.MathUtils.lerp(this.pitch, -0.26, Math.min(1, dt * 7));
    } else if (this.parachuteOpen) {
      // 🪂 Gentle safe Parachute Glide Descent!
      this.airborne = true;
      this.vy = THREE.MathUtils.lerp(this.vy, -7.2, Math.min(1, dt * 5));
      this.pos.y += this.vy * dt;
      this.vel.multiplyScalar(Math.pow(0.7, dt));
      this.pitch = THREE.MathUtils.lerp(this.pitch, 0.04, Math.min(1, dt * 6));
      if (this.pos.y <= groundHeight + 0.08) {
        this.pos.y = groundHeight;
        this.vy = 0;
        this.airborne = false;
        this.parachuteOpen = false;
        this.airTime = 0;
      }
    } else if (this.freeFallMode) {
      // ⬇️ Vertical Nose-Down Free-Fall Drop Mode ([U] key on Jet Cyber i8 -> press [8] for Parachute!)
      this.airborne = true;
      this.vy = Math.max(-78, this.vy - 34.0 * dt);
      this.pos.y += this.vy * dt;
      this.vel.multiplyScalar(Math.pow(0.4, dt));
      this.pitch = THREE.MathUtils.lerp(this.pitch, Math.PI / 2 - 0.06, Math.min(1, dt * 9));
      if (this.pos.y <= groundHeight + 0.08) {
        this.pos.y = groundHeight;
        this.vy = 0;
        this.airborne = false;
        this.freeFallMode = false;
        this.pitch = 0;
      }
    } else if (this.flying) {
      // Hovering smoothly in mid-air! On Gold Cube [7] Jet Mode, releasing SPACE stops climbing immediately (zero upward drift!).
      if (this._flyDown) {
        this.vy = THREE.MathUtils.lerp(this.vy, -19, Math.min(1, dt * 7));
        this.pitch = THREE.MathUtils.lerp(this.pitch, 0.16, Math.min(1, dt * 7));
      } else if (this.carModel.carType === 'onewheelcube') {
        this.vy = 0;
        this.pitch = THREE.MathUtils.lerp(this.pitch, 0, Math.min(1, dt * 10));
      } else {
        // Stable zero-G sky hover!
        this.vy = THREE.MathUtils.lerp(this.vy, 0, Math.min(1, dt * 6));
        this.pitch = THREE.MathUtils.lerp(this.pitch, 0, Math.min(1, dt * 6));
      }
      this.pos.y += this.vy * dt;
      if (this.pos.y <= groundHeight + 0.08) {
        this.pos.y = groundHeight;
        this.vy = 0;
        this.flying = false;
        this.airborne = false;
        this.airTime = 0;
      }
    } else if (this.airborne || this.pos.y > groundHeight + 2.8) {
      this.airborne = true;
      this.airTime += dt;
      this.vy -= 28.0 * dt;
      this.pos.y += this.vy * dt;
      if (this.backflipTimer > 0) {
        this.backflipTimer = Math.max(0, this.backflipTimer - dt);
        const flipProg = 1 - this.backflipTimer / this.backflipDuration;
        // Full 360° backwards pitch somersault!
        this.pitch = -flipProg * Math.PI * 2;
      } else {
        const targetPitch = THREE.MathUtils.clamp(-this.vy * 0.022, -0.42, 0.25);
        this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, Math.min(1, dt * 8));
      }

      if (this.pos.y <= groundHeight) {
        this.pos.y = groundHeight;
        this.backflipTimer = 0;
        if (this.airTime > 0.45) {
          events.jumpLandAirTime = this.airTime;
          this.nitro = Math.min(100, this.nitro + Math.min(35, Math.round(this.airTime * 15)));
        }
        this.vy = 0;
        this.airborne = false;
        this.airTime = 0;
      }
    } else {
      // Smooth ZERO-BOUNCE terrain-hugging suspension on steep hills, crests & bumpy off-road terrain!
      this.pos.y = THREE.MathUtils.lerp(this.pos.y, groundHeight, Math.min(1, dt * 24));
      if (Math.abs(this.pos.y - groundHeight) < 0.06) this.pos.y = groundHeight;
      this.vy = 0;
      this.airborne = false;
      const isWheelie = !!(spec.isBike && this._wheelieHeld && this.forwardSpeed > 2.5);
      const targetGroundPitch = isWheelie ? -0.58 : THREE.MathUtils.clamp(-onRampSlope, -1.05, 1.05);
      if (isWheelie) {
        this.pos.y = groundHeight + 0.42;
      }
      this.pitch = THREE.MathUtils.lerp(this.pitch, targetGroundPitch, Math.min(1, dt * 11));
    }

    // Track Rest Stop / Parking Garage proximity for [Y] Car Swap & Fuel Wire prompt!
    this.inRestStop =
      (sample.activeExit && sample.activeExit.type === 'reststop' && sample.lateral > 12) ||
      (!this.map.isOcean && this.map.isOpenArena && this.pos.x > 26);

    // 3. Exit Portal & Rest Stop Triggers (supports Open Arena & Circuit spherical portals + Road Exit bays!)
    if (sample.activeExit && sample.activeExit.cooldown <= 0 && !this.flying) {
      const ez = sample.activeExit;
      const triggered =
        this.map.isOpenArena || this.map.isF1Circuit || this.map.isDragStrip
          ? Math.hypot(this.pos.x - ez.pos.x, this.pos.z - ez.pos.z) < 6.8
          : sample.lateral >= (ez.triggerX || 14);

      if (ez.type === 'racetrack' && triggered) {
        ez.cooldown = 4.0;
        events.enterRaceTrack = true;
      } else if (ez.type === 'f1circuit' && triggered) {
        ez.cooldown = 4.0;
        events.enterF1Circuit = true;
      } else if (ez.type === 'dragstrip' && triggered) {
        ez.cooldown = 4.0;
        events.enterDragStrip = true;
      } else if (ez.type === 'seoul' && triggered) {
        ez.cooldown = 4.0;
        events.enterSeoul = true;
      } else if (ez.type === 'driftpark' && triggered) {
        ez.cooldown = 4.0;
        events.enterDriftPark = true;
      } else if (ez.type === 'reststop' && sample.lateral >= ez.triggerX - 2.5) {
        ez.cooldown = 4.0;
        this.carModel.repairAll();
        this.nitro = 100;
        // Manual refueling ONLY (no auto-refuel!) — save pump anchor so [2]+[3] grabs the 3D nozzle!
        const zMid = (ez.zStart + ez.zEnd) * 0.5;
        const nearestPumpZ = this.pos.z >= zMid ? zMid + 6 : zMid - 6;
        const anchorX = (this.map.halfRoad || 14.5) + 15.9;
        this.refuelAnchorPos = new THREE.Vector3(anchorX, 6.45, nearestPumpZ);
        events.restStopRepair = true;
      } else if (ez.type === 'highway' && triggered) {
        ez.cooldown = 4.0;
        events.enterHighway = true;
      } else if (ez.type === 'widehighway' && triggered) {
        ez.cooldown = 4.0;
        events.enterWideHighway = true;
      } else if (ez.type === 'house' && triggered) {
        ez.cooldown = 4.0;
        events.enterHouse = true;
      } else if (ez.type === 'village' && triggered) {
        ez.cooldown = 4.0;
        events.enterVillage = true;
      } else if (ez.type === 'busminigame' && triggered) {
        ez.cooldown = 4.0;
        events.enterBusMinigame = true;
      } else if (ez.type === 'moon' && triggered) {
        ez.cooldown = 4.0;
        events.enterMoon = true;
      }
    }

    // 4. Infinite Open Village & Infinite Off-Road Mountains/Lakes (NO boundary walls in ANY direction!)
    if (this.map.isInfiniteVillage || this.map.isInfiniteOffroad) {
      this.onKerb = false;
      return;
    }

    // 4b. Open Arena Square Wall Collisions (for Drift Park & Parking Lot!)
    if (this.map.isOpenArena && sample.arenaHalf) {
      this.onKerb = false;
      const lim = this.flying ? sample.arenaHalf + 180 : sample.arenaHalf;
      let hitNormal = null;
      if (this.pos.x < -lim) {
        this.pos.x = -lim;
        hitNormal = new THREE.Vector3(1, 0, 0);
      } else if (this.pos.x > lim) {
        this.pos.x = lim;
        hitNormal = new THREE.Vector3(-1, 0, 0);
      }
      if (this.pos.z < -lim) {
        this.pos.z = -lim;
        hitNormal = new THREE.Vector3(0, 0, 1);
      } else if (this.pos.z > lim) {
        this.pos.z = lim;
        hitNormal = new THREE.Vector3(0, 0, -1);
      }
      if (hitNormal) {
        const imp = -this.vel.dot(hitNormal);
        if (imp > 0.5) {
          this.vel.addScaledVector(hitNormal, 1.35 * imp);
          this.vel.multiplyScalar(0.84);
          const impactPoint = this.pos.clone().addScaledVector(hitNormal, -1.05);
          impactPoint.y += 0.7;
          if (imp > 3.8 && this.crashCooldown <= 0) {
            this.crashCooldown = 0.22;
            const dmgRes = this.carModel.applyImpactDamage(impactPoint, hitNormal, imp, this.vel);
            events.collisions.push({
              point: impactPoint,
              normal: hitNormal,
              intensity: THREE.MathUtils.clamp(imp / 25, 0.16, 1.0),
              speed: imp,
              type: 'barrier',
              ...dmgRes,
            });
          }
        }
      }
      return;
    }

    // While flying high above ground in Tesla Roadster, soar freely right over guardrails!
    if (this.flying && this.pos.y > groundHeight + 3.2) {
      this.onKerb = false;
      return;
    }

    const half = this.map.halfRoad || 12;
    const absLat = Math.abs(sample.lateral);
    this.onKerb = !this.airborne && !sample.activeExit && absLat > half - 1.5 && absLat <= half + 1.0 && this.speed > 10;

    // Free Off-Track Driving on F1 Circuit (or anytime driving the F1 car on a circuit): NO narrow guardrail walls!
    if (this.map.isF1Circuit || (this.carModel.carType === 'f1car' && !this.map.isEndlessHighway)) {
      const bound = 760;
      if (this.pos.x < -bound) {
        this.pos.x = -bound;
        this.vel.x = Math.abs(this.vel.x) * 0.4;
      } else if (this.pos.x > bound) {
        this.pos.x = bound;
        this.vel.x = -Math.abs(this.vel.x) * 0.4;
      }
      if (this.pos.z < -bound) {
        this.pos.z = -bound;
        this.vel.z = Math.abs(this.vel.z) * 0.4;
      } else if (this.pos.z > bound) {
        this.pos.z = bound;
        this.vel.z = -Math.abs(this.vel.z) * 0.4;
      }
      this.onKerb = !this.airborne && absLat > half - 1.5 && absLat <= half + 1.0 && this.speed > 10;
      return;
    }

    // Mild runoff drag on race circuit (not inside open highway exit bays or paved F1 Pit Lane)
    if (!this.map.isEndlessHighway && !sample.activeExit && !(this.map.isF1Circuit && sample.routeNo === 'PIT') && absLat > half + 0.3) {
      this.vel.multiplyScalar(0.992);
    }

    // 4. Asymmetric Left/Right Guardrail Limits (lets car enter right-hand exit ramps freely!)
    const defaultLim = this._getBarrierLimit();
    const leftLim = sample.leftLimit !== undefined ? sample.leftLimit : -defaultLim;
    const rightLim = sample.rightLimit !== undefined ? sample.rightLimit : defaultLim;

    let penetration = 0;
    let side = 0;
    if (sample.lateral < leftLim) {
      penetration = leftLim - sample.lateral;
      side = -1;
    } else if (sample.lateral > rightLim) {
      penetration = sample.lateral - rightLim;
      side = 1;
    }

    if (side !== 0) {
      const wallNormal = sample.right.clone().multiplyScalar(-side);
      this.pos.addScaledVector(wallNormal, penetration + 0.05);

      const impactSpeed = -this.vel.dot(wallNormal);
      if (impactSpeed > 0.5) {
        const restitution = impactSpeed > 14 ? 0.42 : 0.25;
        this.vel.addScaledVector(wallNormal, (1 + restitution) * impactSpeed);
        this.vel.multiplyScalar(0.85);

        const impactPoint = this.pos.clone().addScaledVector(wallNormal, -1.05);
        impactPoint.y += 0.7;

        if (impactSpeed > 3.8 && this.crashCooldown <= 0) {
          this.crashCooldown = 0.22;
          const dmgRes = this.carModel.applyImpactDamage(impactPoint, wallNormal, impactSpeed, this.vel);
          events.collisions.push({
            point: impactPoint,
            normal: wallNormal,
            intensity: THREE.MathUtils.clamp(impactSpeed / 25, 0.16, 1.0),
            speed: impactSpeed,
            type: 'barrier',
            ...dmgRes,
          });
        }
      }
    }
  }

  _resolveWorldObjects(events) {
    // 1. Boost Pads
    for (const pad of this.map.boostPads) {
      if (pad.cooldown > 0) continue;
      const dx = this.pos.x - pad.pos.x;
      const dz = this.pos.z - pad.pos.z;
      if (dx * dx + dz * dz < pad.radius * pad.radius) {
        pad.cooldown = 4.0;
        this.nitro = Math.min(100, this.nitro + 50);
        this.padBoostTimer = 3.2;
        const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        this.vel.addScaledVector(fwd, 18);
        events.boostPadHit = true;
      }
    }

    // 2. Destructible Traffic Cones & Barrels
    for (const d of this.map.destructibles) {
      if (d.hit) continue;
      const dx = this.pos.x - d.mesh.position.x;
      const dz = this.pos.z - d.mesh.position.z;
      if (dx * dx + dz * dz < 2.2 * 2.2) {
        d.hit = true;
        d.respawnTimer = 14.0;
        d.vel.copy(this.vel).multiplyScalar(1.35);
        d.vel.y = 6.5 + Math.min(9, this.speed * 0.25);
        d.vel.x += (Math.random() - 0.5) * 6;
        d.vel.z += (Math.random() - 0.5) * 6;
        d.angVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
        events.coneHit = true;
      }
    }

    // 3. AI Highway Traffic Cars, Parked Cars & Semi-Trucks (skip if flying high above them!)
    if (this.flying && this.pos.y > 4.2) return;
    const isMegaWheel = this.carModel.carType === 'megamonster';
    const playerHalfW = isMegaWheel ? 6.0 : 1.1;
    const playerHalfL = isMegaWheel ? 9.5 : 2.25;
    for (const tc of this.map.trafficCars) {
      const dx = this.pos.x - tc.pos.x;
      const dz = this.pos.z - tc.pos.z;
      const tcHalfW = tc.type === 'truck' ? 1.25 : 1.05;
      const tcHalfL = tc.halfLen || 2.2;

      const sumW = playerHalfW + tcHalfW;
      const sumL = playerHalfL + tcHalfL;

      if (Math.abs(dx) < sumW && Math.abs(dz) < sumL) {
        // ⛓️🪚 FLAT RAIL SYNTHWAVE EXTRA-LONG SILVER WRIST CHAINSAW: Literally SLICES cars cleanly IN HALF when [4] Chainsaw is ON!
        if (this.carModel.carType === 'railsynth' && this.carModel.railChainsawActive) {
          if (!tc._synthCut && !tc.crushed) {
            tc._synthCut = true;
            tc.crushed = true;
            tc.mesh.visible = false;
            tc.knockTimer = 8.5;
            tc.knockVel.set(0, 0, 0);
            tc.knockSpin = 0;
            tc.nearMissAwarded = true;
            this.vel.multiplyScalar(0.92);
            events.synthCut = true;
            events.synthCutPos = tc.pos.clone().add(new THREE.Vector3(0, 0.85, 0));
          }
          continue;
        }
        // 🤖⚡ SYNTHWAVE BATTLEBOT & CREATIVE FLIPPER-HAMMER LAUNCH: Catapults hit cars HIGH into the air to tumble & CRASH!
        if (this.carModel.carType === 'synthwave' || this.carModel.carType === 'railsynthpure' || this.carModel.carType === 'synthcreative') {
          if (this.carModel.carType === 'synthcreative' && typeof this.carModel.triggerSynthFlipper === 'function') {
            this.carModel.triggerSynthFlipper();
          }
          if (!tc._synthLaunch && !tc.crushed) {
            const launchDir = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
            if (launchDir.lengthSq() < 0.01) launchDir.set(0, 0, 1);
            launchDir.normalize();
            const spdBonus = Math.min(20, this.speed * 0.36);
            tc._synthLaunch = {
              vx: launchDir.x * (16 + spdBonus) + (Math.random() - 0.5) * 6,
              vy: 29 + Math.min(18, this.speed * 0.3) + Math.random() * 6,
              vz: launchDir.z * (16 + spdBonus) + (Math.random() - 0.5) * 6,
              pitchVel: (Math.random() > 0.5 ? 1 : -1) * (9.5 + Math.random() * 5),
              rollVel: (Math.random() > 0.5 ? 1 : -1) * (8.5 + Math.random() * 5),
              yawVel: (Math.random() - 0.5) * 10,
              floorY: tc.pos.y,
              lastX: tc.pos.x,
              lastZ: tc.pos.z,
              crashed: false,
            };
            tc.knockTimer = 7.5;
            tc.knockVel.set(0, 0, 0);
            tc.knockSpin = 0;
            tc.nearMissAwarded = true;
            this.vel.multiplyScalar(0.88);
            events.synthLaunch = true;
            events.synthLaunchPos = tc.pos.clone().add(new THREE.Vector3(0, 0.9, 0));
          }
          continue;
        }

        // 5x TITAN BLACK FLAME MONSTER CRUSHES EVEN OTHER MONSTER TRUCKS FLAT!
        // Regular monster trucks crush normal cars, buses & tanks (not other rival monster trucks).
        const isFiveXMega =
          this.carModel.carType === 'megamonster' ||
          this.carModel.carType === 'customcube' ||
          this.carModel.carType === 'militarycube';
        const canCrushThis = tc.isRivalMonsterTruck
          ? isFiveXMega
          : this.carModel.carType === 'cybermonster' ||
            this.carModel.carType === 'rectmonster' ||
            this.carModel.carType === 'rainbowmonster' ||
            this.carModel.carType === 'rainbowtruck' ||
            this.carModel.carType === 'monsterbike' ||
            this.carModel.carType === 'railcube' ||
            isFiveXMega ||
            this.carModel.carType === 'monsterbus' ||
            this.carModel.carType === 'trackedbus';
        if (canCrushThis) {
          if (!tc.crushed) {
            tc.crushed = true;
            const isRailCubeClimb = this.carModel.carType === 'railcube';
            tc.mesh.scale.set(
              tc.isRivalMonsterTruck ? 1.32 : isRailCubeClimb ? 1.16 : 1.26,
              tc.isRivalMonsterTruck ? 0.16 : isRailCubeClimb ? 0.36 : 0.22,
              tc.isRivalMonsterTruck ? 1.24 : isRailCubeClimb ? 1.12 : 1.18
            );
            tc.mesh.position.y = Math.max(0.18, tc.mesh.position.y - 0.12);
            tc.knockTimer = 14.0;
            tc.knockVel.set(0, 0, 0);
            tc.knockSpin = isRailCubeClimb ? 0 : (Math.random() - 0.5) * 0.4;
            if (!isRailCubeClimb) {
              // Monster Truck climbs right over the flattened car with a satisfying suspension bounce!
              this.vy = Math.max(this.vy, 7.2);
              this.airborne = true;
            }
            events.monsterCrush = true;
            events.monsterCrushPos = tc.pos.clone().add(new THREE.Vector3(0, 0.6, 0));
          }
          continue;
        }

        // Compute minimum penetration axis for crisp realistic side-swipe or rear-end crash
        const penX = sumW - Math.abs(dx);
        const penZ = sumL - Math.abs(dz);
        const normal = new THREE.Vector3();
        if (penX < penZ) {
          normal.set(dx >= 0 ? 1 : -1, 0, 0);
          this.pos.x += normal.x * (penX + 0.08);
        } else {
          normal.set(0, 0, dz >= 0 ? 1 : -1);
          this.pos.z += normal.z * (penZ + 0.08);
        }

        const trafficVel = new THREE.Vector3(0, 0, tc.dir * tc.speed);
        const relVel = this.vel.clone().sub(trafficVel);
        const approachSpeed = Math.max(4, -relVel.dot(normal));

        // Dampened realistic impact (ZERO wild bouncing off other cars!)
        this.vel.addScaledVector(normal, approachSpeed * 0.28);
        this.vel.multiplyScalar(0.55);
        this.yawRate += (Math.random() > 0.5 ? 1 : -1) * Math.min(0.9, approachSpeed * 0.03);

        // Knock the traffic car flying/spinning!
        tc.knockTimer = 3.2;
        tc.knockVel.copy(normal).multiplyScalar(-Math.max(12, approachSpeed * 0.9));
        tc.knockSpin = (Math.random() > 0.5 ? 1 : -1) * Math.min(7.5, approachSpeed * 0.24);
        tc.nearMissAwarded = true;

        const impactPoint = this.pos.clone().addScaledVector(normal, -1.25);
        impactPoint.y += 0.72;

        if (this.crashCooldown <= 0) {
          this.crashCooldown = 0.26;
          const dmgRes = this.carModel.applyImpactDamage(
            impactPoint,
            normal,
            Math.max(approachSpeed * 1.15, 11),
            this.vel
          );
          events.collisions.push({
            point: impactPoint,
            normal,
            intensity: THREE.MathUtils.clamp(approachSpeed / 24, 0.32, 1.0),
            speed: approachSpeed,
            type: 'traffic',
            ...dmgRes,
          });
        }
      } else if (
        this.map.isEndlessHighway &&
        !tc.nearMissAwarded &&
        tc.knockTimer <= 0 &&
        this.speedKmh > 125 &&
        Math.abs(dx) < sumW + 1.8 &&
        Math.abs(dz) < sumL + 1.6
      ) {
        // Exciting high-speed highway near-miss overtake!
        tc.nearMissAwarded = true;
        this.nitro = Math.min(100, this.nitro + 10);
        events.nearMiss = true;
      }
    }
  }

  _updateLapProgress(events) {
    if (this.map.isEndlessHighway || !this.currentSample) return;
    const t = this.currentSample.t;
    if (t > 0.42 && t < 0.62) {
      this.passedHalfway = true;
    }
    if (this.passedHalfway && this.lastTrackT > 0.85 && t < 0.15) {
      if (this.bestLapTime === null || this.lapTime < this.bestLapTime) {
        this.bestLapTime = this.lapTime;
      }
      events.completedLapTime = this.lapTime;
      this.lapTime = 0;
      this.lap += 1;
      this.passedHalfway = false;
      events.lapCompleted = true;
    }
    this.lastTrackT = t;
  }

  _syncTransform() {
    this.carModel.root.position.copy(this.pos);
    this.carModel.root.rotation.order = 'YXZ';
    this.carModel.root.rotation.set(this.pitch, this.yaw, 0);
  }
}

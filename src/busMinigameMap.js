import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const BUS_MINIGAME_HALF = 210;

function createStationSignTex(title, subtitle, bg = '#0f172a', accent = '#38bdf8') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 148);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 132);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 56);
  ctx.fillStyle = accent;
  ctx.font = '700 24px sans-serif';
  ctx.fillText(subtitle, 256, 108);
  return new THREE.CanvasTexture(c);
}

/**
 * 🚌 BLUE BUS PASSENGER TRANSPORT MINI-GAME ARENA!
 * - Strictly Blue Monster Bus ONLY!
 * - Pick up waiting 3D passengers at glowing Cyan Bus Stations & drop them off at glowing Gold Destinations!
 * - Features a Blue Lagoon Water Crossing ([2] Amphibious Mode), Mountain Ramp ([3] Climb Mode),
 *   Sunny School, Mini-Game Airport Terminal, and Exit Portals back to Seoul & Village!
 */
export class BusMinigameMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isBusMinigame = true;
    this.arenaHalfSize = BUS_MINIGAME_HALF - 10;
    this.halfRoad = BUS_MINIGAME_HALF;
    this.totalLength = 1200;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 130),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🚌 BLUE BUS MINI-GAME · PASSENGER TRANSPORT',
        zoneSub: 'BLUE BUS ONLY • PICK UP & DROP OFF PASSENGERS!',
        routeNo: 'BUS',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.stations = [];
    this.beaconBeam = null;
    this.beaconRing = null;
    this.beaconLight = null;

    // Live Mission State
    this.phase = 'pickup'; // 'pickup' | 'dropoff'
    this.pickupIdx = 0;
    this.dropoffIdx = 1;
    this.onboardCount = 0;
    this.tripsCompleted = 0;
    this.totalTransported = 0;
    this.stopHoldTimer = 0;
    this.walkingNpcs = [];

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;

    this._setupLightingAndSky();
    this._buildTerrainAndRoads();
    this._buildStationsAndBeacon();
    this._buildPortals();
    this._refreshBeacon();
    this.setTimeOfDay('day');
    this.setVisible(false);
  }

  _setupLightingAndSky() {
    this.ambientLight = new THREE.AmbientLight('#e0f2fe', 0.85);
    this.hemiLight = new THREE.HemisphereLight('#7dd3fc', '#15803d', 0.9);
    this.sunLight = new THREE.DirectionalLight('#fffbeb', 1.8);
    this.sunLight.position.set(120, 180, 100);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.left = -220;
    this.sunLight.shadow.camera.right = 220;
    this.sunLight.shadow.camera.top = 220;
    this.sunLight.shadow.camera.bottom = -220;
    this.group.add(this.ambientLight, this.hemiLight, this.sunLight);

    const skyGeo = new THREE.SphereGeometry(1600, 24, 16);
    const skyMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.BackSide });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyDome);
  }

  setVisible(visible) {
    this.group.visible = visible;
  }

  setTimeOfDay(mode) {
    const isNight = mode === 'night';
    const isSunset = mode === 'sunset';
    if (this.skyDome) {
      this.skyDome.material.color.set(isNight ? '#0f172a' : isSunset ? '#fb923c' : '#38bdf8');
    }
    this.scene.fog = new THREE.FogExp2(isNight ? '#0f172a' : isSunset ? '#fdba74' : '#bae6fd', 0.0012);
    if (this.sunLight) this.sunLight.intensity = isNight ? 0.55 : isSunset ? 1.45 : 1.9;
    if (this.ambientLight) this.ambientLight.intensity = isNight ? 0.55 : 0.9;
  }

  isInWater(x, z) {
    // Sparkling Blue Lagoon Water Channel on the East Road (use [2] Amphibious Mode to cross!)
    return x > 26 && x < 78 && z > 35 && z < 145;
  }

  getWaterRespawnPos() {
    return new THREE.Vector3(10, 0.5, 95);
  }

  getHeightAt(x, z) {
    // Gentle scenic mountain hill at the Northeast Mountain Peak Station (x: 70..160, z: -155..-65)
    const dHill = Math.hypot(x - 115, z - -105);
    if (dHill < 58) {
      const t = 1 - dHill / 58;
      return 0.22 + Math.sin(t * Math.PI * 0.5) * 9.5;
    }
    return 0.22;
  }

  getClosestRoadSample(worldPos) {
    const h = this.getHeightAt(worldPos.x, worldPos.z);
    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 9.0) {
        activeExit = p;
        break;
      }
    }
    const targetSt = this.stations[this.phase === 'pickup' ? this.pickupIdx : this.dropoffIdx];
    const zoneName =
      this.phase === 'pickup'
        ? `🚌 PICK UP PASSENGERS → ${targetSt.name}`
        : `🚌 DROP OFF (${this.onboardCount} ON BOARD) → ${targetSt.name}`;
    const zoneSub = `BLUE BUS MINI-GAME • TRIPS: ${this.tripsCompleted} • TRANSPORTED: ${this.totalTransported}`;

    return {
      t: 0,
      center: new THREE.Vector3(worldPos.x, h, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: h,
      lateral: 0,
      zoneName,
      zoneSub,
      routeNo: 'BUS',
      activeExit,
      arenaHalf: this.arenaHalfSize,
    };
  }

  _buildTerrainAndRoads() {
    // Lush Green Mini-Game Island Lawn
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(BUS_MINIGAME_HALF * 2.4, BUS_MINIGAME_HALF * 2.4),
      new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.92 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = 0;
    grass.receiveShadow = true;
    this.group.add(grass);

    // Wide Clean Asphalt Bus Loop Roads connecting all 4 Stations!
    const roadMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.82 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const addRoadStrip = (x, z, w, l) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), roadMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.14, z);
      m.receiveShadow = true;
      this.group.add(m);
    };
    // South, North, West, East Boulevards + Center Cross!
    addRoadStrip(0, 95, 280, 26);
    addRoadStrip(0, -105, 280, 26);
    addRoadStrip(-115, -5, 26, 230);
    addRoadStrip(115, -5, 26, 230);
    addRoadStrip(0, 10, 24, 240);
    addRoadStrip(0, 145, 75, 42);

    // Yellow Center Dashes along West & South Roads
    for (let x = -110; x <= 110; x += 18) {
      if (x > 24 && x < 80) continue; // Skip lagoon water
      const d = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.7), stripeMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(x, 0.17, 95);
      this.group.add(d);
    }

    // 🌊 Sparkling Blue Lagoon Water Channel (x: 26..78, z: 35..145) — Blue Bus [2] Amphibious Crossing!
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: '#0284c7',
      emissive: '#0369a1',
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.86,
    });
    const lagoon = new THREE.Mesh(new THREE.PlaneGeometry(52, 110), waterMat);
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.set(52, 0.26, 90);
    this.group.add(lagoon);
    const lagoonSign = new THREE.Mesh(
      new THREE.BoxGeometry(18, 3.2, 0.5),
      new THREE.MeshBasicMaterial({ map: createStationSignTex('🌊 WATER CROSSING · [2] AMPHIBIOUS!', 'PRESS [2] FOR WATER MODE', '#0369a1', '#fef08a') })
    );
    lagoonSign.position.set(20, 6.2, 78);
    lagoonSign.rotation.y = Math.PI / 2;
    this.group.add(lagoonSign);

    // ⛰️ Scenic Mountain Hill Dome at Northeast Station (115, -105)
    const hillGeo = new THREE.ConeGeometry(58, 9.6, 28);
    const hillMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.9 });
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(115, 4.8, -105);
    this.group.add(hill);

    // ✈️ Mini-Game Airport Decor next to Northwest Station (-115, -105)
    const termMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.5, roughness: 0.15 });
    const miniTerm = new THREE.Mesh(new THREE.BoxGeometry(34, 9, 14), termMat);
    miniTerm.position.set(-148, 4.5, -135);
    const miniTower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.4, 22, 12), termMat);
    miniTower.position.set(-124, 11, -142);
    const miniCab = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 3.4, 4.5, 12), glassMat);
    miniCab.position.set(-124, 23, -142);
    this.group.add(miniTerm, miniTower, miniCab);

    // 🏫 Sunny School Building next to Southwest Station (-115, 95)
    const school = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 16), new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.6 }));
    school.position.set(-148, 5, 118);
    const schoolRoof = new THREE.Mesh(new THREE.BoxGeometry(30, 2, 18), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.5 }));
    schoolRoof.position.set(-148, 11, 118);
    this.group.add(school, schoolRoof);

    // 🏖️ Palm Trees & Beach Umbrellas at Southeast Beach Station (115, 95)
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.75 });
    [[142, 82], [148, 105], [135, 122]].forEach(([px, pz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.65, 9, 8), trunkMat);
      trunk.position.set(px, 4.5, pz);
      const top = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.4, 7), leafMat);
      top.position.set(px, 9.8, pz);
      this.group.add(trunk, top);
    });

    // Colorful Boundary Fence around Arena
    const wallMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.5 });
    const span = BUS_MINIGAME_HALF * 2;
    [
      [0, -BUS_MINIGAME_HALF, span, 3.5, 2],
      [0, BUS_MINIGAME_HALF, span, 3.5, 2],
      [-BUS_MINIGAME_HALF, 0, 2, 3.5, span],
      [BUS_MINIGAME_HALF, 0, 2, 3.5, span],
    ].forEach(([x, z, w, h, d]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      wall.position.set(x, h / 2, z);
      this.group.add(wall);
    });
  }

  _buildStationsAndBeacon() {
    const configs = [
      { id: 'school', name: '🏫 SUNNY SCHOOL', sub: 'BUS STOP 1 • SCHOOL', x: -115, z: 95, color: '#f59e0b' },
      { id: 'beach', name: '🏖️ BLUE LAGOON BEACH', sub: 'BUS STOP 2 • BEACH', x: 115, z: 95, color: '#06b6d4' },
      { id: 'mountain', name: '⛰️ MOUNTAIN PEAK', sub: 'BUS STOP 3 • HILLTOP', x: 115, z: -105, color: '#22c55e' },
      { id: 'airport', name: '✈️ MINI-GAME AIRPORT', sub: 'BUS STOP 4 • AIRPORT', x: -115, z: -105, color: '#3b82f6' },
    ];

    const shelterRoofMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.35 });
    const shelterGlass = new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fed7aa' });
    const shirtCols = ['#ef4444', '#facc15', '#38bdf8', '#a855f7', '#22c55e', '#f97316'];

    configs.forEach((cfg, idx) => {
      const y = this.getHeightAt(cfg.x, cfg.z);
      const stGroup = new THREE.Group();
      stGroup.position.set(cfg.x, y, cfg.z);

      // Bus Shelter + Illuminated Station Sign!
      const roof = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 4.5), shelterRoofMat);
      roof.position.set(0, 4.6, -12);
      const back = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.2, 0.35), shelterGlass);
      back.position.set(0, 2.3, -14);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(14, 3.4, 0.45),
        new THREE.MeshBasicMaterial({ map: createStationSignTex(cfg.name, cfg.sub, '#0f172a', cfg.color) })
      );
      sign.position.set(0, 6.8, -12);

      // Painted Yellow Bus Bay Box on Road
      const bay = new THREE.Mesh(
        new THREE.RingGeometry(7.2, 8.4, 28),
        new THREE.MeshBasicMaterial({ color: cfg.color, side: THREE.DoubleSide })
      );
      bay.rotation.x = -Math.PI / 2;
      bay.position.set(0, 0.12, 0);

      // 4 Animated 3D Waiting Passengers standing at the Bus Shelter!
      const waiters = [];
      for (let p = 0; p < 4; p++) {
        const npc = new THREE.Group();
        const shirt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.34, 1.15, 8),
          new THREE.MeshStandardMaterial({ color: shirtCols[(idx * 3 + p) % shirtCols.length] })
        );
        shirt.position.y = 0.72;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), skinMat);
        head.position.y = 1.52;
        npc.add(shirt, head);
        npc.position.set(-4.2 + p * 2.8, 0.05, -9.2);
        stGroup.add(npc);
        waiters.push(npc);
      }

      stGroup.add(roof, back, sign, bay);
      this.group.add(stGroup);

      this.stations.push({
        id: cfg.id,
        name: cfg.name,
        pos: new THREE.Vector3(cfg.x, y, cfg.z),
        waiters,
      });
    });

    // Tall Glowing Sky Beacon Pillar & Pulsing Ground Ring for Active Pickup / Drop-Off Station!
    this.beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 3.2, 95, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(8.5, 10.6, 32),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
    );
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.group.add(this.beaconBeam, this.beaconRing);
  }

  _buildPortals() {
    const configs = [
      {
        x: -22,
        z: 162,
        type: 'seoul',
        titleKr: '🌀 EXIT → 🌉 SEOUL',
        subtitleEn: 'LEAVE MINI-GAME • BACK TO SEOUL',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: 22,
        z: 162,
        type: 'village',
        titleKr: '🌀 EXIT → 🏘️ VILLAGE',
        subtitleEn: 'LEAVE MINI-GAME • BACK TO VILLAGE',
        primaryColor: '#22c55e',
        secondaryColor: '#facc15',
      },
    ];
    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.0,
      });
      portal.group.position.set(cfg.x, 0.25, cfg.z);
      this.group.add(portal.group);
      this.portals.push({
        type: cfg.type,
        pos: new THREE.Vector3(cfg.x, 0.25, cfg.z),
        portal,
        primaryColor: cfg.primaryColor,
        cooldown: 0,
      });
    });
  }

  _refreshBeacon() {
    const idx = this.phase === 'pickup' ? this.pickupIdx : this.dropoffIdx;
    const st = this.stations[idx];
    if (!st || !this.beaconBeam || !this.beaconRing) return;
    const col = this.phase === 'pickup' ? '#38bdf8' : '#facc15';
    this.beaconBeam.material.color.set(col);
    this.beaconRing.material.color.set(col);
    this.beaconBeam.position.set(st.pos.x, st.pos.y + 47.5, st.pos.z);
    this.beaconRing.position.set(st.pos.x, st.pos.y + 0.25, st.pos.z);

    // Show waiting passengers at ALL 4 stations during pickup phase so players can pick up at ANY station!
    this.stations.forEach((s) => {
      const showWaiters = this.phase === 'pickup';
      s.waiters.forEach((w) => {
        w.visible = showWaiters;
      });
    });
  }

  resetMission() {
    this.phase = 'pickup';
    this.pickupIdx = 0;
    this.dropoffIdx = 1;
    this.onboardCount = 0;
    this.stopHoldTimer = 0;
    this._refreshBeacon();
  }

  getActivePromptText(playerPos) {
    const idx = this.phase === 'pickup' ? this.pickupIdx : this.dropoffIdx;
    const st = this.stations[idx];
    if (!st) return '';
    const dist = Math.round(Math.hypot(playerPos.x - st.pos.x, playerPos.z - st.pos.z));
    if (this.phase === 'pickup') {
      return `🚌 BLUE BUS MINI-GAME: Pick up passengers at ${st.name} (${dist}m away — follow the CYAN light beam & stop in the circle!)`;
    }
    return `🚌 ${this.onboardCount} PASSENGERS ON BOARD! Drop them off at ${st.name} (${dist}m away — follow the GOLD light beam!)`;
  }

  _spawnWalkingGroup(fromPos, toPos, count) {
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fed7aa' });
    const cols = ['#ef4444', '#facc15', '#38bdf8', '#22c55e'];
    for (let i = 0; i < count; i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 1.15, 8),
        new THREE.MeshStandardMaterial({ color: cols[i % cols.length] })
      );
      b.position.y = 0.72;
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), skinMat);
      h.position.y = 1.5;
      g.add(b, h);
      const start = fromPos.clone().add(new THREE.Vector3((i - 1.5) * 1.4, 0, (i % 2) * 1.1));
      const end = toPos.clone().add(new THREE.Vector3((i - 1.5) * 1.1, 0, 0));
      g.position.copy(start);
      this.group.add(g);
      this.walkingNpcs.push({ mesh: g, start, end, t: 0 });
    }
  }

  updateMission(dt, playerPos, playerSpeed) {
    if (!playerPos || !this.stations.length) return null;

    if (this.phase === 'pickup') {
      // Allow picking up waiting passengers at ANY of the 4 stations (highlighted or whichever stop you drive to!)
      let nearIdx = -1;
      for (let i = 0; i < this.stations.length; i++) {
        const d = Math.hypot(playerPos.x - this.stations[i].pos.x, playerPos.z - this.stations[i].pos.z);
        if (d < 22) {
          nearIdx = i;
          break;
        }
      }
      if (nearIdx >= 0 && playerSpeed < 10.5) {
        this.stopHoldTimer += dt;
        if (this.stopHoldTimer >= 0.25) {
          this.stopHoldTimer = 0;
          const st = this.stations[nearIdx];
          this.pickupIdx = nearIdx;
          this.onboardCount = 4;
          this.phase = 'dropoff';
          this.dropoffIdx = (nearIdx + 1 + Math.floor(Math.random() * (this.stations.length - 1))) % this.stations.length;
          this._spawnWalkingGroup(st.pos.clone().add(new THREE.Vector3(0, 0, -9)), playerPos.clone(), 4);
          this._refreshBeacon();
          return {
            type: 'pickup',
            count: 4,
            fromName: st.name,
            toName: this.stations[this.dropoffIdx].name,
          };
        }
      } else {
        this.stopHoldTimer = 0;
      }
      return null;
    }

    const st = this.stations[this.dropoffIdx];
    if (!st) return null;
    const dist = Math.hypot(playerPos.x - st.pos.x, playerPos.z - st.pos.z);
    if (dist < 22 && playerSpeed < 10.5) {
      this.stopHoldTimer += dt;
      if (this.stopHoldTimer >= 0.25) {
        this.stopHoldTimer = 0;
        const delivered = this.onboardCount || 4;
        this.onboardCount = 0;
        this.tripsCompleted += 1;
        this.totalTransported += delivered;
        this.phase = 'pickup';
        this.pickupIdx = (this.dropoffIdx + 1 + Math.floor(Math.random() * (this.stations.length - 1))) % this.stations.length;
        this._spawnWalkingGroup(playerPos.clone(), st.pos.clone().add(new THREE.Vector3(0, 0, -9)), delivered);
        this._refreshBeacon();
        return {
          type: 'dropoff',
          count: delivered,
          reward: 300,
          trips: this.tripsCompleted,
          totalTransported: this.totalTransported,
          nextName: this.stations[this.pickupIdx].name,
        };
      }
    } else {
      this.stopHoldTimer = 0;
    }
    return null;
  }

  update(dt, elapsed) {
    if (this.beaconRing) {
      const s = 1 + Math.sin(elapsed * 4.5) * 0.1;
      this.beaconRing.scale.set(s, s, 1);
    }
    // Hop/wave waiting passengers!
    for (const st of this.stations) {
      st.waiters.forEach((w, i) => {
        if (w.visible) {
          w.position.y = 0.05 + Math.abs(Math.sin(elapsed * 5 + i)) * 0.25;
        }
      });
    }
    // Animate walking passengers boarding or exiting the Blue Bus!
    for (let i = this.walkingNpcs.length - 1; i >= 0; i--) {
      const wn = this.walkingNpcs[i];
      wn.t += dt * 0.9;
      if (wn.t >= 1) {
        this.group.remove(wn.mesh);
        this.walkingNpcs.splice(i, 1);
      } else {
        wn.mesh.position.lerpVectors(wn.start, wn.end, wn.t);
        wn.mesh.position.y = Math.max(wn.start.y, wn.end.y) + Math.abs(Math.sin(wn.t * Math.PI * 6)) * 0.18;
      }
    }
    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

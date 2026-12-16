import * as THREE from 'three';
import { createPortalGate } from './portalGate.js';

export const MOUNTAIN_WAR_HALF = 440; // 880m x 880m Alpine Mountain Warfare Battlefield!

function createAlpineRockTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4b5542';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.3 ? '#3b4235' : r < 0.65 ? '#57604c' : r < 0.88 ? '#6b7260' : '#94a3b8';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

/**
 * ⛰️⚔️ ALPINE MOUNTAIN WARFARE MAP (산악 대규모 전쟁터!)
 * - 880m x 880m towering drivable mountain peaks, rocky passes, snow summits & alpine pine forests!
 * - Mountain ridge bunkers, radar outposts, trenches, burning craters & live arcing artillery fire!
 * - 12 Enemy Red Tanks & APCs + 4 Allied Mountain Tanks + Overhead Fighter Jets swooping through the peaks!
 */
export class MountainWarMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isMountain = true;
    this.isMilitaryBase = true;
    this.arenaHalfSize = MOUNTAIN_WAR_HALF - 12;
    this.halfRoad = MOUNTAIN_WAR_HALF;
    this.totalLength = 1800;

    this.peaks = [
      { x: -185, z: -175, r: 155, h: 52, name: 'NORTH-WEST SUMMIT BUNKER' },
      { x: 195, z: -185, r: 165, h: 58, name: 'EAGLE RIDGE FORTRESS' },
      { x: -210, z: 145, r: 145, h: 46, name: 'WEST ARTILLERY PEAK' },
      { x: 205, z: 155, r: 150, h: 49, name: 'EAST RADAR MOUNTAIN' },
      { x: 0, z: -265, r: 170, h: 64, name: 'COMMAND MOUNTAIN PEAK' },
      { x: 0, z: 225, r: 130, h: 36, name: 'SOUTH OVERLOOK RIDGE' },
    ];

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, this.getHeightAt(0, 60) + 0.3, 60),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '⛰️⚔️ 산악 전쟁터 · ALPINE MOUNTAIN WARFARE',
        zoneSub: 'MOUNTAIN WARZONE • TANKS, APCs, RIDGE BUNKERS & FIGHTER JETS!',
        routeNo: 'MWAR',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.storeZones = [];
    this.patrolUnits = [];
    this.flyingJets = [];
    this.battleShells = [];
    this.fireNodes = [];
    this.radarDishes = [];

    this.supplyZone = { pos: new THREE.Vector3(0, 0, 20), radius: 14 };
    this._supplyCooldown = 0;
    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;

    this._setupLightingAndSky();
    this._buildMountainTerrainAndForest();
    this._buildBunkersAndBattleFx();
    this._buildArmoredUnitsAndJets();
    this._buildPortals();

    this.setTimeOfDay('sunset');
    this.setVisible(false);
  }

  getHeightAt(x, z) {
    let h = 0.25 + Math.sin(x * 0.015) * Math.cos(z * 0.015) * 3.8;
    for (const pk of this.peaks) {
      const d = Math.hypot(x - pk.x, z - pk.z);
      if (d < pk.r) {
        const u = 1 - d / pk.r;
        h += Math.pow(u, 1.55) * pk.h;
      }
    }
    // Keep central supply valley pass gently flatter around (0, 35)
    const dCenter = Math.hypot(x, z - 35);
    if (dCenter < 55) {
      const blend = dCenter / 55;
      h = THREE.MathUtils.lerp(1.2, h, blend * blend);
    }
    return Math.max(0.25, h);
  }

  getClosestRoadSample(worldPos) {
    const h = this.getHeightAt(worldPos.x, worldPos.z);
    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 9.5) {
        activeExit = p;
        break;
      }
    }
    return {
      t: 0,
      center: new THREE.Vector3(worldPos.x, h, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: h,
      lateral: 0,
      zoneName: h > 30 ? '⛰️⚔️ 산악 고지 격전지 · SUMMIT BATTLE!' : '⛰️⚔️ 산악 전쟁터 · ALPINE MOUNTAIN WARZONE',
      zoneSub: 'MOUNTAIN WARFARE • CLIMB PEAKS & DESTROY ENEMY TANKS!',
      routeNo: 'MWAR',
      activeExit,
      arenaHalf: this.arenaHalfSize,
    };
  }

  checkSupplyBay(pos) {
    if (this._supplyCooldown > 0 || !pos) return false;
    if (Math.hypot(pos.x - this.supplyZone.pos.x, pos.z - this.supplyZone.pos.z) < this.supplyZone.radius) {
      this._supplyCooldown = 8.0;
      return true;
    }
    return false;
  }

  _setupLightingAndSky() {
    this.ambientLight = new THREE.AmbientLight('#e2e8f0', 0.65);
    this.hemiLight = new THREE.HemisphereLight('#fde68a', '#334155', 0.9);
    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.2);
    this.sunLight.position.set(180, 240, 120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.left = -240;
    this.sunLight.shadow.camera.right = 240;
    this.sunLight.shadow.camera.top = 240;
    this.sunLight.shadow.camera.bottom = -240;
    this.group.add(this.ambientLight, this.hemiLight, this.sunLight, this.sunLight.target);

    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(2000, 24, 16),
      new THREE.MeshBasicMaterial({ color: '#475569', side: THREE.BackSide })
    );
    this.group.add(this.skyDome);
  }

  setVisible(visible) {
    this.group.visible = visible;
  }

  setTimeOfDay(mode) {
    const isNight = mode === 'night';
    const isDay = mode === 'day';
    if (this.skyDome) {
      this.skyDome.material.color.set(isNight ? '#0f172a' : isDay ? '#38bdf8' : '#7c2d12');
    }
    this.scene.fog = new THREE.FogExp2(isNight ? '#0f172a' : isDay ? '#bae6fd' : '#78350f', 0.00095);
    if (this.sunLight) this.sunLight.intensity = isNight ? 0.8 : isDay ? 2.4 : 2.1;
  }

  _buildMountainTerrainAndForest() {
    // High-resolution sculpted 3D Mountain Terrain Mesh with Snow-Dusted High Peaks!
    const segs = 88;
    const geo = new THREE.PlaneGeometry(MOUNTAIN_WAR_HALF * 2.1, MOUNTAIN_WAR_HALF * 2.1, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position;
    const colors = [];
    const cValley = new THREE.Color('#4a543f');
    const cRock = new THREE.Color('#57534e');
    const cSnow = new THREE.Color('#e2e8f0');
    const tmp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = this.getHeightAt(vx, vz);
      posAttr.setY(i, vy);
      if (vy > 36) {
        tmp.copy(cRock).lerp(cSnow, Math.min(1, (vy - 36) / 18));
      } else if (vy > 14) {
        tmp.copy(cValley).lerp(cRock, (vy - 14) / 22);
      } else {
        tmp.copy(cValley);
      }
      colors.push(tmp.r, tmp.g, tmp.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrain = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: createAlpineRockTex(),
        vertexColors: true,
        roughness: 0.92,
      })
    );
    terrain.receiveShadow = true;
    this.group.add(terrain);

    // Alpine Pine Trees scattered strictly across lower valleys & gentle mid-slopes (mountain peaks stay 100% clear!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 });
    const trunkGeo = new THREE.CylinderGeometry(0.42, 0.6, 4.2, 6);
    const coneGeo = new THREE.ConeGeometry(3.4, 9.5, 7);
    for (let i = 0; i < 85; i++) {
      const ang = i * 2.39996;
      const dist = 58 + ((i * 37) % 340);
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * dist;
      const ty = this.getHeightAt(tx, tz);
      if (ty > 22) continue; // Keep all upper slopes & mountain tops completely clear!
      let nearPeak = false;
      for (const pk of this.peaks) {
        if (Math.hypot(tx - pk.x, tz - pk.z) < 55) { nearPeak = true; break; }
      }
      if (nearPeak) continue;
      const tree = new THREE.Group();
      tree.position.set(tx, ty, tz);
      const tr = new THREE.Mesh(trunkGeo, trunkMat);
      tr.position.y = 2.1;
      const cn = new THREE.Mesh(coneGeo, leafMat);
      cn.position.y = 7.5;
      tree.add(tr, cn);
      this.group.add(tree);
    }
  }

  _buildBunkersAndBattleFx() {
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88 });
    const sandbagMat = new THREE.MeshStandardMaterial({ color: '#a89060', roughness: 0.92 });
    const radarMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.25 });
    const flagRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const flagBlue = new THREE.MeshBasicMaterial({ color: '#38bdf8' });

    // Mountain Peaks are 100% OPEN & CLEAR — place concrete bunkers & radars strictly down in the lower valleys!
    const valleyOutposts = [
      { x: -105, z: -55 },
      { x: 105, z: -55 },
      { x: -115, z: 80 },
      { x: 115, z: 80 },
    ];
    valleyOutposts.forEach((op, idx) => {
      const py = this.getHeightAt(op.x, op.z);
      const bunker = new THREE.Group();
      bunker.position.set(op.x, py, op.z);
      const base = new THREE.Mesh(new THREE.BoxGeometry(16, 6.5, 14), concreteMat);
      base.position.y = 2.6;
      const slit = new THREE.Mesh(new THREE.BoxGeometry(11, 1.3, 14.3), new THREE.MeshBasicMaterial({ color: '#090d16' }));
      slit.position.y = 4.2;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 12, 8), concreteMat);
      tower.position.set(5.5, 8.5, -4);
      const dish = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.4, 14, 1, true), radarMat);
      dish.position.set(5.5, 15.2, -4);
      dish.rotation.x = 0.5;
      this.radarDishes.push(dish);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12, 6), radarMat);
      pole.position.set(-5.5, 8.5, 4);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.8, 0.25), idx % 2 === 0 ? flagRed : flagBlue);
      flag.position.set(-2.8, 13.0, 4);
      bunker.add(base, slit, tower, dish, pole, flag);
      this.group.add(bunker);
    });

    // Central Valley Allied Supply & Repair Outpost (x = 0, z = 20)
    const sy = this.getHeightAt(0, 20);
    this.supplyZone.pos.set(0, sy, 20);
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(9.5, 11.5, 28),
      new THREE.MeshBasicMaterial({ color: '#22c55e', side: THREE.DoubleSide })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, sy + 0.18, 20);
    const bagWallL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 16), sandbagMat);
    bagWallL.position.set(-14, sy + 0.9, 20);
    const bagWallR = bagWallL.clone();
    bagWallR.position.x = 14;
    this.group.add(pad, bagWallL, bagWallR);

    // 10 Roaring Battlefield Flames & Smoke Plumes across Mountain Ridges!
    const fMat = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    const sMat = new THREE.MeshBasicMaterial({ color: '#1e293b', transparent: true, opacity: 0.55 });
    [
      [-95, -80], [95, -85], [-130, 50], [135, 45], [0, -145],
      [-55, -190], [65, -185], [-160, -25], [160, -20], [0, 130],
    ].forEach(([fx, fz], idx) => {
      const fy = this.getHeightAt(fx, fz);
      const fg = new THREE.Group();
      fg.position.set(fx, fy, fz);
      const crater = new THREE.Mesh(new THREE.CircleGeometry(6.5, 14), new THREE.MeshBasicMaterial({ color: '#111827' }));
      crater.rotation.x = -Math.PI / 2;
      crater.position.y = 0.14;
      const flame = new THREE.Mesh(new THREE.ConeGeometry(2.6, 8.2, 8), fMat);
      flame.position.y = 4.1;
      const smoke = new THREE.Mesh(new THREE.SphereGeometry(3.8, 8, 8), sMat);
      smoke.position.y = 10;
      fg.add(crater, flame, smoke);
      this.group.add(fg);
      this.fireNodes.push({ flame, smoke, phase: idx * 1.1 });
    });

    // 12 Live Arcing Mountain Artillery Tracer Shells & Valley Explosions (keeping mountain peaks completely clear!)
    const shellGeo = new THREE.CylinderGeometry(0.18, 0.18, 4.5, 6);
    shellGeo.rotateX(Math.PI / 2);
    const expGeo = new THREE.SphereGeometry(4.2, 10, 8);
    const valleyCoords = [
      [-105, -55], [105, -55], [-115, 80], [115, 80],
      [-75, 15], [75, 15], [-60, -110], [60, -110],
    ];
    for (let i = 0; i < 12; i++) {
      const [fx, fz] = valleyCoords[i % valleyCoords.length];
      const [tx, tz] = valleyCoords[(i + 3) % valleyCoords.length];
      const isEnemy = i % 2 === 0;
      const from = new THREE.Vector3(fx, this.getHeightAt(fx, fz) + 4, fz);
      const to = new THREE.Vector3(tx + (Math.random() - 0.5) * 40, this.getHeightAt(tx, tz) + 2, tz + (Math.random() - 0.5) * 40);
      const sh = new THREE.Mesh(shellGeo, new THREE.MeshBasicMaterial({ color: isEnemy ? '#ef4444' : '#38bdf8' }));
      const expMat = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
      const exp = new THREE.Mesh(expGeo, expMat);
      exp.position.copy(to);
      this.group.add(sh, exp);
      this.battleShells.push({ shell: sh, exp, expMat, from, to, speed: 0.24 + (i % 4) * 0.05, phase: i * 0.29 });
    }
  }

  _makeArmoredUnit(isEnemy, isTank) {
    const g = new THREE.Group();
    const bodyCol = isEnemy ? '#7f1d1d' : '#4b5b3a';
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.7, metalness: 0.3 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
    const badgeMat = new THREE.MeshBasicMaterial({ color: isEnemy ? '#ef4444' : '#38bdf8' });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(isTank ? 3.5 : 2.9, isTank ? 1.2 : 1.4, isTank ? 6.6 : 6.2), bodyMat);
    hull.position.y = 1.15;
    const trackL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 6.4), darkMat);
    trackL.position.set(-1.65, 0.55, 0);
    const trackR = trackL.clone();
    trackR.position.x = 1.65;
    const turret = new THREE.Group();
    turret.position.set(0, 1.95, 0);
    const tBox = new THREE.Mesh(new THREE.BoxGeometry(isTank ? 2.3 : 1.5, 0.85, isTank ? 2.8 : 1.8), bodyMat);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(isTank ? 0.14 : 0.09, isTank ? 0.17 : 0.11, isTank ? 4.8 : 2.8, 8), darkMat);
    gun.rotation.x = Math.PI / 2;
    gun.position.set(0, 0.1, isTank ? 3.2 : 2.1);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 0.6), badgeMat);
    badge.position.set(0, 0.5, -0.5);
    turret.add(tBox, gun, badge);
    g.add(hull, trackL, trackR, turret);
    return { group: g, turret };
  }

  _buildArmoredUnitsAndJets() {
    // 12 Enemy Red Tanks & APCs + 4 Allied Mountain Tanks patrolling the slopes & passes (ALL crushable & shootable!)
    for (let i = 0; i < 16; i++) {
      const isEnemy = i < 12;
      const isTank = i % 3 !== 2;
      const unit = this._makeArmoredUnit(isEnemy, isTank);
      const cx = (i % 4 - 1.5) * 145;
      const cz = (Math.floor(i / 4) - 1.5) * 145;
      const rx = 55 + (i % 3) * 28;
      const rz = 48 + (i % 4) * 22;
      this.group.add(unit.group);
      const tc = {
        mesh: unit.group,
        pos: new THREE.Vector3(cx, this.getHeightAt(cx, cz), cz),
        radius: 3.3,
        knockVel: new THREE.Vector3(),
        knockSpin: 0,
        knockTimer: 0,
        crushed: false,
        dir: 1,
        speed: 0,
      };
      this.trafficCars.push(tc);
      this.patrolUnits.push({
        group: unit.group,
        turret: unit.turret,
        trafficRef: tc,
        cx,
        cz,
        rx,
        rz,
        speed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.03),
        phase: i * 0.9,
      });
    }

    // 4 Live Dogfighting Fighter Jets swooping right between the Alpine Peaks!
    const jetMatAllied = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.25 });
    const jetMatEnemy = new THREE.MeshStandardMaterial({ color: '#7f1d1d', metalness: 0.65, roughness: 0.28 });
    for (let i = 0; i < 4; i++) {
      const jg = new THREE.Group();
      const jm = i < 2 ? jetMatAllied : jetMatEnemy;
      const f = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 12), jm);
      const w = new THREE.Mesh(new THREE.BoxGeometry(13, 0.3, 4.2), jm);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 2.8), jm);
      t.position.set(0, 1.7, -4.5);
      const ab = new THREE.Mesh(new THREE.ConeGeometry(0.6, 4.2, 8), new THREE.MeshBasicMaterial({ color: i < 2 ? '#38bdf8' : '#ef4444' }));
      ab.rotation.x = -Math.PI / 2;
      ab.position.z = -8.0;
      jg.add(f, w, t, ab);
      this.group.add(jg);
      this.flyingJets.push({
        mesh: jg,
        radius: 175 + i * 52,
        alt: 78 + i * 16,
        speed: (i % 2 === 0 ? 0.34 : -0.3),
        phase: i * 1.6,
      });
    }
  }

  _buildPortals() {
    [
      { x: -34, z: 88, type: 'seoul', titleKr: '🌀 포털 → 🌉 서울 한강도로', subtitleEn: 'PORTAL • SEOUL', primaryColor: '#38bdf8', secondaryColor: '#facc15' },
      { x: 0, z: 95, type: 'village', titleKr: '🌀 포털 → 🏘️ 초대형 마을', subtitleEn: 'PORTAL • VILLAGE', primaryColor: '#22c55e', secondaryColor: '#facc15' },
      { x: 34, z: 88, type: 'military', titleKr: '🌀 포털 → ⚔️ 리얼 전쟁터', subtitleEn: 'PORTAL • WAR MAP', primaryColor: '#ef4444', secondaryColor: '#f97316' },
    ].forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 5.2,
      });
      const py = this.getHeightAt(cfg.x, cfg.z);
      portal.group.position.set(cfg.x, py, cfg.z);
      this.group.add(portal.group);
      this.portals.push({
        type: cfg.type,
        pos: new THREE.Vector3(cfg.x, py, cfg.z),
        portal,
        primaryColor: cfg.primaryColor,
        cooldown: 0,
      });
    });
  }

  update(dt, elapsed, playerPos) {
    if (this._supplyCooldown > 0) this._supplyCooldown = Math.max(0, this._supplyCooldown - dt);
    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x + 180, 240, playerPos.z + 120);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }
    for (const r of this.radarDishes) r.rotation.y += dt * 1.8;

    for (const u of this.patrolUnits) {
      if (u.trafficRef && (u.trafficRef.crushed || u.trafficRef.knockTimer > 0)) continue;
      const a = elapsed * u.speed + u.phase;
      const x = u.cx + Math.cos(a) * u.rx;
      const z = u.cz + Math.sin(a) * u.rz;
      const y = this.getHeightAt(x, z);
      const dx = -Math.sin(a) * u.rx * u.speed;
      const dz = Math.cos(a) * u.rz * u.speed;
      u.group.position.set(x, y, z);
      u.group.rotation.y = Math.atan2(dx, dz);
      if (u.trafficRef) u.trafficRef.pos.set(x, y, z);
      if (u.turret) u.turret.rotation.y = Math.sin(elapsed * 1.1 + u.phase) * 0.65;
    }
    for (const tc of this.trafficCars) {
      if (tc.knockTimer > 0 && !tc.crushed) {
        tc.knockTimer -= dt;
        tc.mesh.position.addScaledVector(tc.knockVel, dt);
        tc.knockVel.multiplyScalar(Math.pow(0.22, dt));
        tc.mesh.rotation.y += tc.knockSpin * dt;
        tc.pos.copy(tc.mesh.position);
      }
    }
    for (const fj of this.flyingJets) {
      const a = elapsed * fj.speed + fj.phase;
      const x = Math.cos(a) * fj.radius;
      const z = Math.sin(a) * fj.radius;
      const dx = -Math.sin(a) * fj.radius * fj.speed;
      const dz = Math.cos(a) * fj.radius * fj.speed;
      fj.mesh.position.set(x, fj.alt, z);
      fj.mesh.rotation.y = Math.atan2(dx, dz);
      fj.mesh.rotation.z = fj.speed > 0 ? 0.35 : -0.35;
    }
    for (const fn of this.fireNodes) {
      const f = 0.8 + Math.sin(elapsed * 13 + fn.phase) * 0.25;
      fn.flame.scale.set(f, 0.85 + Math.cos(elapsed * 11 + fn.phase) * 0.3, f);
      fn.smoke.position.y = 9 + ((elapsed * 3.2 + fn.phase) % 7);
    }
    for (const bs of this.battleShells) {
      const u = (elapsed * bs.speed + bs.phase) % 1;
      if (u < 0.78) {
        const p = u / 0.78;
        const pos = new THREE.Vector3().lerpVectors(bs.from, bs.to, p);
        pos.y += Math.sin(p * Math.PI) * 32;
        bs.shell.visible = true;
        bs.shell.position.copy(pos);
        bs.shell.lookAt(bs.to);
        bs.expMat.opacity = 0;
        bs.exp.scale.setScalar(0.1);
      } else {
        bs.shell.visible = false;
        const ep = (u - 0.78) / 0.22;
        bs.expMat.opacity = Math.max(0, 1 - ep);
        bs.exp.scale.setScalar(0.5 + ep * 3.0);
      }
    }
    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

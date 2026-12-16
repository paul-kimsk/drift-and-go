import * as THREE from 'three';

function createSidewalkTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 256);

  // Clean urban paving block grid
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  // Yellow tactile pedestrian safety strip along the edge!
  ctx.fillStyle = '#facc15';
  ctx.fillRect(16, 0, 18, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 24);
  return tex;
}

/**
 * Builds an articulated 3D NPC pedestrian with colorful clothes, head/hair,
 * and swinging arms & legs!
 */
function createNpcPersonMesh(shirtHex, pantsHex, hairHex, hasHardHat = false) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#fde6c4', roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });

  // Head & Hair (or Yellow Construction Hard Hat!)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), skinMat);
  head.position.set(0, 1.56, 0);
  head.castShadow = true;
  root.add(head);

  if (hasHardHat) {
    const hat = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 })
    );
    hat.position.set(0, 1.6, 0);
    root.add(hat);
  } else {
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.38), hairMat);
    hair.position.set(0, 1.72, -0.02);
    root.add(hair);
  }

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.26), shirtMat);
  torso.position.set(0, 1.05, 0);
  torso.castShadow = true;
  root.add(torso);

  // Articulated Arms
  const makeArm = (sx) => {
    const p = new THREE.Group();
    p.position.set(sx * 0.31, 1.28, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.14), shirtMat);
    arm.position.y = -0.22;
    p.add(arm);
    root.add(p);
    return p;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // 🛍️💰 EVERY Pedestrian carries a visible 3D item in their hand so the player can snatch from anyone with [B]!
  const itemCatalog = [
    { name: '황금 명품 가방', reward: 140, color: '#facc15', w: 0.34, h: 0.28, d: 0.16 },
    { name: '백화점 쇼핑백', reward: 100, color: '#ec4899', w: 0.3, h: 0.38, d: 0.18 },
    { name: '현금 서류가방', reward: 160, color: '#334155', w: 0.38, h: 0.28, d: 0.12 },
    { name: '최신 스마트폰', reward: 120, color: '#38bdf8', w: 0.14, h: 0.24, d: 0.05 },
    { name: '보석 선물상자', reward: 180, color: '#a855f7', w: 0.28, h: 0.26, d: 0.28 },
    { name: '아이스 커피컵', reward: 90, color: '#fb923c', w: 0.16, h: 0.26, d: 0.16 },
  ];
  const pick = itemCatalog[Math.floor(Math.random() * itemCatalog.length)];
  const heldItem = new THREE.Mesh(
    new THREE.BoxGeometry(pick.w, pick.h, pick.d),
    new THREE.MeshStandardMaterial({ color: pick.color, roughness: 0.35, metalness: 0.25 })
  );
  heldItem.position.set(0.06, -0.46, 0.1);
  armR.add(heldItem);

  // Articulated Legs
  const makeLeg = (sx) => {
    const p = new THREE.Group();
    p.position.set(sx * 0.13, 0.74, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.18), pantsMat);
    leg.position.y = -0.31;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.28), shoeMat);
    shoe.position.set(0, -0.66, 0.04);
    p.add(leg, shoe);
    root.add(p);
    return p;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  return { root, armL, armR, legL, legR, heldItem, itemName: pick.name, itemReward: pick.reward, itemRespawnTimer: 0 };
}

/**
 * Manages Raised 3D Pedestrian Sidewalks (보행자 전용 인도) +
 * Lively Animated 3D NPC Citizens strolling around Seoul, Drift Park,
 * Egypt Oasis, Construction Site, and Highway Rest Stop!
 */
export class PedestrianSystem {
  constructor(scene, maps) {
    this.scene = scene;
    this.maps = maps;
    this.groups = {};
    this.npcsByWorld = {};
    this.sidewalkTex = createSidewalkTileTexture();

    this._buildSeoulSidewalkAndCrowd(maps.seoul);
    this._buildDriftParkSidewalkAndCrowd(maps.driftpark);
    this._buildEgyptCrowd(maps.egypt);
    this._buildConstructionCrowd(maps.construction);
    if (maps.village) this._buildVillageCrowd(maps.village);

    this.setActiveWorld('seoul');
  }

  _buildSeoulSidewalkAndCrowd(seoulMap) {
    const group = new THREE.Group();
    this.scene.add(group);
    this.groups.seoul = group;
    const npcs = [];
    this.npcsByWorld.seoul = npcs;

    const swMat = new THREE.MeshStandardMaterial({ map: this.sidewalkTex, roughness: 0.85 });
    const benchMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.75 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.35 });

    // Raised Pedestrian Sidewalk running right alongside Seoul start straight & Convenience Store!
    const count = seoulMap.sampleCount;
    for (let i = 0; i < 42; i++) {
      const idx = (i * 2) % count;
      const nextIdx = (idx + 2) % count;
      const s0 = seoulMap.samples[idx];
      const s1 = seoulMap.samples[nextIdx];
      const p0 = s0.pos.clone().addScaledVector(s0.right, seoulMap.halfRoad + 4.2);
      const p1 = s1.pos.clone().addScaledVector(s1.right, seoulMap.halfRoad + 4.2);
      const mid = p0.clone().lerp(p1, 0.5);
      const segLen = p0.distanceTo(p1) + 0.6;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.36, segLen), swMat);
      seg.position.set(mid.x, mid.y + 0.14, mid.z);
      seg.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      seg.receiveShadow = true;
      group.add(seg);

      // Street benches & safety bollards every few segments!
      if (i % 6 === 2) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 2.2), benchMat);
        bench.position.set(mid.x + s0.right.x * 1.4, mid.y + 0.55, mid.z + s0.right.z * 1.4);
        bench.rotation.y = seg.rotation.y;
        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8), postMat);
        bollard.position.set(mid.x - s0.right.x * 1.85, mid.y + 0.65, mid.z - s0.right.z * 1.85);
        group.add(bench, bollard);
      }
    }

    // 42 Lively Seoul Citizens strolling along the Han River Pedestrian Sidewalk!
    const shirts = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f8fafc', '#fb923c', '#38bdf8'];
    const pants = ['#1e293b', '#334155', '#1d4ed8', '#3f3f46'];
    const hairs = ['#0f172a', '#451a03', '#78350f', '#1e293b'];
    for (let i = 0; i < 42; i++) {
      const npc = createNpcPersonMesh(shirts[i % shirts.length], pants[i % pants.length], hairs[i % hairs.length]);
      group.add(npc.root);
      npcs.push({
        ...npc,
        mode: 'seoulCurve',
        t: (0.001 + i * 0.0038) % 0.165,
        dir: i % 2 === 0 ? 1 : -1,
        laneOff: seoulMap.halfRoad + 2.6 + (i % 4) * 0.95,
        speed: 1.8 + (i % 5) * 0.42,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildDriftParkSidewalkAndCrowd(parkMap) {
    const group = new THREE.Group();
    this.scene.add(group);
    this.groups.driftpark = group;
    const npcs = [];
    this.npcsByWorld.driftpark = npcs;

    // Raised Pedestrian Sidewalk Promenade wrapping around the Park Plaza & 24H Convenience Store!
    const swMat = new THREE.MeshStandardMaterial({ map: this.sidewalkTex, roughness: 0.85 });
    const walkway1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.32, 130), swMat);
    walkway1.position.set(22, 0.16, 0);
    const walkway2 = new THREE.Mesh(new THREE.BoxGeometry(110, 0.32, 5.5), swMat);
    walkway2.position.set(-28, 0.16, 72);
    group.add(walkway1, walkway2);

    const shirts = ['#f97316', '#38bdf8', '#ec4899', '#22c55e', '#facc15', '#8b5cf6', '#ef4444', '#14b8a6'];
    const pants = ['#1e293b', '#334155', '#0f172a'];
    for (let i = 0; i < 30; i++) {
      const npc = createNpcPersonMesh(shirts[i % shirts.length], pants[i % pants.length], '#1e293b');
      group.add(npc.root);
      const onWalk1 = i < 16;
      npcs.push({
        ...npc,
        mode: 'line',
        x0: onWalk1 ? 20.4 + (i % 4) * 1.0 : -72,
        z0: onWalk1 ? -58 : 70.4 + (i % 4) * 0.95,
        x1: onWalk1 ? 20.4 + (i % 4) * 1.0 : 18,
        z1: onWalk1 ? 64 : 70.4 + (i % 4) * 0.95,
        prog: (i * 0.085) % 1,
        dir: i % 2 === 0 ? 1 : -1,
        yBase: 0.32,
        speed: 0.022 + (i % 4) * 0.007,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildEgyptCrowd(egyptMap) {
    const group = new THREE.Group();
    this.scene.add(group);
    this.groups.egypt = group;
    const npcs = [];
    this.npcsByWorld.egypt = npcs;

    // 22 Oasis Explorers & Tourists strolling around the Desert Oasis & Convenience Store!
    const shirts = ['#fef3c7', '#f59e0b', '#38bdf8', '#f8fafc', '#22c55e', '#ec4899'];
    for (let i = 0; i < 22; i++) {
      const npc = createNpcPersonMesh(shirts[i % shirts.length], '#78350f', '#1e293b');
      group.add(npc.root);
      npcs.push({
        ...npc,
        mode: 'circle',
        cx: 85,
        cz: 45,
        radius: 30 + (i % 4) * 3.0,
        angle: (i / 22) * Math.PI * 2,
        dir: i % 2 === 0 ? 1 : -1,
        yBase: 0.3,
        speed: 0.07 + (i % 3) * 0.02,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildConstructionCrowd(constructionMap) {
    const group = new THREE.Group();
    this.scene.add(group);
    this.groups.construction = group;
    const npcs = [];
    this.npcsByWorld.construction = npcs;

    // Raised Site Pedestrian Safety Walkway + 10 Hard-Hat Construction Workers!
    const swMat = new THREE.MeshStandardMaterial({ map: this.sidewalkTex, roughness: 0.85 });
    const siteWalk = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.3, 96), swMat);
    siteWalk.position.set(44, 0.18, 40);
    group.add(siteWalk);

    for (let i = 0; i < 22; i++) {
      const npc = createNpcPersonMesh(i % 2 === 0 ? '#f97316' : '#eab308', '#1e3a8a', '#111827', true);
      group.add(npc.root);
      npcs.push({
        ...npc,
        mode: 'line',
        x0: 42.2 + (i % 4) * 0.95,
        z0: -6,
        x1: 42.2 + (i % 4) * 0.95,
        z1: 86,
        prog: (i * 0.068) % 1,
        dir: i % 2 === 0 ? 1 : -1,
        yBase: 0.32,
        speed: 0.024 + (i % 4) * 0.007,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildVillageCrowd() {
    const group = new THREE.Group();
    this.scene.add(group);
    this.groups.village = group;
    const npcs = [];
    this.npcsByWorld.village = npcs;

    const shirts = ['#ef4444', '#38bdf8', '#22c55e', '#facc15', '#ec4899', '#a855f7', '#f97316', '#f8fafc', '#14b8a6'];
    const pants = ['#1e293b', '#334155', '#1d4ed8', '#475569', '#0f172a'];
    const hairs = ['#111827', '#451a03', '#78350f', '#1e293b'];

    // 96 Lively Animated Villagers strolling around Town Square Plaza & EVERY wide boulevard sidewalk!
    const sidewalks = [
      // Main North-South Boulevard Sidewalks (x = ±16, ±136, ±104, ±256)
      { x0: 15.5, z0: -320, x1: 15.5, z1: 320, count: 14 },
      { x0: -15.5, z0: -320, x1: -15.5, z1: 320, count: 14 },
      { x0: 135.5, z0: -300, x1: 135.5, z1: 300, count: 10 },
      { x0: -135.5, z0: -300, x1: -135.5, z1: 300, count: 10 },
      { x0: 104.5, z0: -260, x1: 104.5, z1: 260, count: 8 },
      { x0: -104.5, z0: -260, x1: -104.5, z1: 260, count: 8 },
      // East-West Boulevard Sidewalks (z = ±16, ±136, ±104)
      { x0: -320, z0: 15.5, x1: 320, z1: 15.5, count: 10 },
      { x0: -320, z0: -15.5, x1: 320, z1: -15.5, count: 10 },
      { x0: -280, z0: 135.5, x1: 280, z1: 135.5, count: 6 },
      { x0: -280, z0: -135.5, x1: 280, z1: -135.5, count: 6 },
    ];

    let idx = 0;
    for (const sw of sidewalks) {
      for (let k = 0; k < sw.count; k++) {
        idx++;
        const npc = createNpcPersonMesh(
          shirts[idx % shirts.length],
          pants[idx % pants.length],
          hairs[idx % hairs.length],
          false
        );
        group.add(npc.root);
        npcs.push({
          ...npc,
          mode: 'line',
          x0: sw.x0 + ((k % 3) - 1) * 0.9,
          z0: sw.z0,
          x1: sw.x1 + ((k % 3) - 1) * 0.9,
          z1: sw.z1,
          prog: (k / sw.count + Math.random() * 0.05) % 1,
          dir: k % 2 === 0 ? 1 : -1,
          yBase: 0.24,
          speed: 0.008 + (k % 4) * 0.003,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  setActiveWorld(worldKey) {
    this.activeWorld = worldKey;
    Object.keys(this.groups).forEach((k) => {
      this.groups[k].visible = k === worldKey;
    });
  }

  update(dt, elapsed, carPos = null, carVel = null, isDriving = false) {
    const list = this.npcsByWorld[this.activeWorld];
    if (!list) return 0;

    let knockedCount = 0;
    const seoulMap = this.maps.seoul;
    for (const p of list) {
      // Check car-to-pedestrian bump -> NPC falls over on the sidewalk, then gets back up!
      if (isDriving && carPos && !p.fallenTimer) {
        const dx = p.root.position.x - carPos.x;
        const dz = p.root.position.z - carPos.z;
        if (dx * dx + dz * dz < 2.25 * 2.25) {
          p.fallenTimer = 4.5;
          const pushX = (carVel ? carVel.x * 0.45 : 0) + (dx === 0 ? 1 : Math.sign(dx)) * 5.5;
          const pushZ = (carVel ? carVel.z * 0.45 : 0) + (dz === 0 ? 1 : Math.sign(dz)) * 5.5;
          p.knockVel = new THREE.Vector3(pushX, 4.2, pushZ);
          p.fallDir = Math.random() > 0.5 ? 1 : -1;
          knockedCount++;
        }
      }

      if (p.fallenTimer > 0) {
        p.fallenTimer -= dt;
        if (p.knockVel) {
          p.root.position.addScaledVector(p.knockVel, dt);
          p.knockVel.y -= 18 * dt;
          p.knockVel.x *= Math.pow(0.12, dt);
          p.knockVel.z *= Math.pow(0.12, dt);
          const floorY = p.yBase || 0.32;
          if (p.root.position.y < floorY) {
            p.root.position.y = floorY;
            p.knockVel.y = 0;
          }
        }
        // Tumble sideways / flat onto the ground!
        p.root.rotation.x = THREE.MathUtils.lerp(p.root.rotation.x, (Math.PI / 2) * (p.fallDir || 1), Math.min(1, dt * 11));
        p.armL.rotation.x = -1.4;
        p.armR.rotation.x = -1.4;
        p.legL.rotation.x = 0.2;
        p.legR.rotation.x = -0.2;
        if (p.fallenTimer <= 0) {
          p.fallenTimer = 0;
          p.root.rotation.x = 0;
        }
        continue;
      }

      p.root.rotation.x = THREE.MathUtils.lerp(p.root.rotation.x, 0, Math.min(1, dt * 10));
      if (p.mode === 'seoulCurve') {
        p.t += (p.dir * p.speed * dt) / seoulMap.totalLength;
        if (p.t > 0.165) {
          p.t = 0.165;
          p.dir = -1;
        } else if (p.t < 0.001) {
          p.t = 0.001;
          p.dir = 1;
        }
        const idx = Math.floor(p.t * seoulMap.sampleCount) % seoulMap.sampleCount;
        const s = seoulMap.samples[idx];
        const pos = s.pos.clone().addScaledVector(s.right, p.laneOff);
        p.root.position.set(pos.x, pos.y + 0.32, pos.z);
        p.root.rotation.y = Math.atan2(s.tangent.x * p.dir, s.tangent.z * p.dir);
      } else if (p.mode === 'line') {
        // 🏘️ In Infinite Village: seamlessly relocate distant villagers onto sidewalks around the player!
        if (this.activeWorld === 'village' && carPos) {
          const midX = (p.x0 + p.x1) * 0.5;
          const midZ = (p.z0 + p.z1) * 0.5;
          if (Math.abs(midX - carPos.x) > 210 || Math.abs(midZ - carPos.z) > 210) {
            const baseCx = Math.round(carPos.x / 120) * 120;
            const baseCz = Math.round(carPos.z / 120) * 120;
            const offC = (Math.floor(Math.random() * 3) - 1) * 120;
            const side = Math.random() > 0.5 ? 15.5 : -15.5;
            if (Math.random() > 0.5) {
              p.x0 = baseCx + offC + side;
              p.x1 = p.x0;
              p.z0 = baseCz - 160;
              p.z1 = baseCz + 160;
            } else {
              p.z0 = baseCz + offC + side;
              p.z1 = p.z0;
              p.x0 = baseCx - 160;
              p.x1 = baseCx + 160;
            }
            p.prog = Math.random();
          }
        }
        p.prog += p.dir * p.speed * dt;
        if (p.prog > 1) {
          p.prog = 1;
          p.dir = -1;
        } else if (p.prog < 0) {
          p.prog = 0;
          p.dir = 1;
        }
        const x = THREE.MathUtils.lerp(p.x0, p.x1, p.prog);
        const z = THREE.MathUtils.lerp(p.z0, p.z1, p.prog);
        p.root.position.set(x, p.yBase, z);
        p.root.rotation.y = Math.atan2((p.x1 - p.x0) * p.dir, (p.z1 - p.z0) * p.dir);
      } else if (p.mode === 'circle') {
        p.angle += p.dir * p.speed * dt;
        const x = p.cx + Math.cos(p.angle) * p.radius;
        const z = p.cz + Math.sin(p.angle) * p.radius;
        const nx = p.cx + Math.cos(p.angle + p.dir * 0.05) * p.radius;
        const nz = p.cz + Math.sin(p.angle + p.dir * 0.05) * p.radius;
        p.root.position.set(x, p.yBase, z);
        p.root.rotation.y = Math.atan2(nx - x, nz - z);
      }

      // Lively walking arm & leg swing cycle!
      const swing = Math.sin(elapsed * 7.2 + p.phase) * 0.55;
      p.armL.rotation.x = swing;
      p.armR.rotation.x = -swing;
      p.legL.rotation.x = -swing;
      p.legR.rotation.x = swing;
      // 🎩🚘 Pedestrians respectfully step aside ("excuse me!") when the Mayor's Limousine passes nearby!
      if (carPos && p.root && p.knockedTimer <= 0) {
        const dxM = p.root.position.x - carPos.x;
        const dzM = p.root.position.z - carPos.z;
        const dM = Math.hypot(dxM, dzM);
        if (dM > 0.5 && dM < 12.0 && this.yieldToMayorLimo) {
          p.root.position.x += (dxM / dM) * 4.5 * dt;
          p.root.position.z += (dzM / dM) * 4.5 * dt;
        }
      }
      if (p.itemRespawnTimer > 0) {
        p.itemRespawnTimer -= dt;
        if (p.itemRespawnTimer <= 0 && p.heldItem) p.heldItem.visible = true;
      }
    }
    return knockedCount;
  }

  /**
   * 🤏💰 [B] ON-FOOT SNATCH FROM ANY PEDESTRIAN: Snatches the visible 3D item right out of the nearest person's hand!
   */
  snatchNearby(playerPos, worldId) {
    const list = this.npcsByWorld[worldId];
    if (!list || !playerPos) return null;
    let best = null;
    let bestD = 7.5;
    for (const p of list) {
      if (!p.heldItem || !p.heldItem.visible) continue;
      const d = Math.hypot(playerPos.x - p.root.position.x, playerPos.z - p.root.position.z);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    if (!best) return null;
    best.heldItem.visible = false;
    best.itemRespawnTimer = 12.0;
    return {
      reward: best.itemReward || 120,
      pos: best.root.position.clone(),
      msg: `🤏💰 [B] 스내치!! 지나가던 시민의 ${best.itemName || '물건'}을 번개처럼 낚아챘습니다!! +${best.itemReward || 120} 🪙`,
    };
  }
}

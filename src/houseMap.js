import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { createPortalGate } from './portalGate.js';
import { createConvenienceStoreMesh } from './convenienceStore.js';

export const HOUSE_HALF_SIZE = 140; // 280m x 280m Full Luxury Villa + Yard + Campfire + Pool + Balcony!

function createLawnTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 197, 94, 0.25)' : 'rgba(20, 83, 45, 0.28)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  return tex;
}

function createTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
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
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * Full Furnished 3D Luxury House & Garden Map (🏠 마이 하우스 맵 — 도보 전용!)
 * Includes:
 * - Solid pitched roof + glass-windowed exterior walls
 * - Clearly partitioned rooms: Living Room, Kitchen, Master Bedroom ([6+7] Sleep!),
 *   Tiled Bathroom (Bathtub, Toilet, Sink), and My Personal Room (Gaming PC,
 *   Animated 3D Printer, Interactive Snack Mini-Fridge!)
 * - Scenic Walkable 2nd-Floor Balcony Terrace overlooking the Swimming Pool
 * - Outdoor Stone Campfire Firepit with Flickering 3D Flames & Benches!
 */
export class HouseMap {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.isOpenArena = true;
    this.isHouse = true;
    this.arenaHalfSize = HOUSE_HALF_SIZE - 6;
    this.halfRoad = HOUSE_HALF_SIZE;
    this.totalLength = 800;

    this.samples = [
      {
        t: 0,
        pos: new THREE.Vector3(0, 0.22, 34),
        tangent: new THREE.Vector3(0, 0, -1),
        right: new THREE.Vector3(1, 0, 0),
        normal: new THREE.Vector3(0, 1, 0),
        zoneName: '🏠 마이 하우스 · 앞마당 & 정원',
        zoneSub: 'MY LUXURY HOUSE • WALK INSIDE TO EXPLORE!',
        routeNo: 'HOME',
      },
    ];

    this.boostPads = [];
    this.destructibles = [];
    this.trafficCars = [];
    this.jumpRamps = [];
    this.portals = [];
    this.chairs = [];
    this.storeZones = [];
    this.storeCoins = [];
    this.tvMat = null;
    this.printerHead = null;
    this.campfireFlames = [];
    this.campfireLight = null;

    // Interactive house spots!
    this.bedPos = new THREE.Vector3(-15, 0.35, -16);
    this.miniFridgePos = new THREE.Vector3(18.5, 0.35, -19.5);
    this.printerPos = new THREE.Vector3(19.6, 0.35, -20.5);
    this.campfirePos = new THREE.Vector3(-34, 0.22, -48);
    this.elevatorPos = new THREE.Vector3(-7.2, 0.22, 6.2);
    this.elevatorFloor = 0; // 0 = 1F (0.22) .. 99 = 100F (594.22)
    this.elevatorY = 0.22;
    this.elevatorCabin = null;
    // ⚡🚀 FASTEST SUPERSONIC 100F ELEVATOR sitting right next to the Normal Elevator!
    this.fastElevatorPos = new THREE.Vector3(-12.4, 0.22, 6.2);
    this.fastElevatorFloor = 0;
    this.fastElevatorY = 0.22;
    this.fastElevatorCabin = null;
    this.printBuildGroup = null;
    this.printProgress = 1.0;

    this.skyDome = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.ambientLight = null;
    this.timeMode = 'sunset';

    this._setupLightingAndSky();
    this._buildYardPoolAndCampfire();
    this._buildFurnishedHouseAndRooms();
    this._buildWalkableBalconyAndRoof();
    this._buildGardenAndPortals();
    this._buildNeighborhoodHousesAndMySign();

    this.setTimeOfDay('sunset');
  }

  _buildNeighborhoodHousesAndMySign() {
    // 1. 🪧 Bright Signpost right in front of MY HOUSE!
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 192;
    const sctx = sc.getContext('2d');
    sctx.fillStyle = '#0f172a';
    sctx.fillRect(0, 0, 512, 192);
    sctx.strokeStyle = '#facc15';
    sctx.lineWidth = 12;
    sctx.strokeRect(8, 8, 496, 176);
    sctx.fillStyle = '#facc15';
    sctx.font = '900 58px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('🏠 내 집 (MY HOUSE)', 256, 76);
    sctx.fillStyle = '#bae6fd';
    sctx.font = '700 24px sans-serif';
    sctx.fillText('[F] 집 입장 · [6+7] 침대 잠자기 · [P] 3D프린터', 256, 138);
    const signTex = new THREE.CanvasTexture(sc);

    const postMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 });
    const signGroup = new THREE.Group();
    signGroup.position.set(-8.5, 0.2, 15.2);
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), postMat);
    pL.position.set(-2.4, 2.1, 0);
    const pR = pL.clone();
    pR.position.x = 2.4;
    const board = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.4, 0.28), new THREE.MeshBasicMaterial({ map: signTex }));
    board.position.set(0, 3.8, 0);
    signGroup.add(pL, pR, board);
    this.group.add(signGroup);

    // 2. 🏘️ Neighboring Houses spaced cleanly 10m apart on both sides of My House!
    // My House spans x: -23..+23; neighbors (22m wide each) spaced with 10m gaps between them:
    const neighborSpecs = [
      { x: -44, z: -6, wall: '#fef3c7', roof: '#b45309' },
      { x: -76, z: -6, wall: '#e0f2fe', roof: '#1e3a8a' },
      { x: -108, z: -6, wall: '#fce7f3', roof: '#9d174d' },
      { x: 44, z: -6, wall: '#dcfce7', roof: '#166534' },
      { x: 76, z: -6, wall: '#ffedd5', roof: '#9a3412' },
      { x: 108, z: -6, wall: '#ede9fe', roof: '#4c1d95' },
    ];
    const winMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.9 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 });

    neighborSpecs.forEach((nh) => {
      const g = new THREE.Group();
      g.position.set(nh.x, 0.2, nh.z);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(22, 6.2, 22),
        new THREE.MeshStandardMaterial({ color: nh.wall, roughness: 0.65 })
      );
      body.position.y = 3.1;
      body.castShadow = true;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(16.8, 5.6, 4),
        new THREE.MeshStandardMaterial({ color: nh.roof, roughness: 0.55 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 9.0;
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 0.3), doorMat);
      door.position.set(0, 1.8, 11.1);
      [-5.5, 5.5].forEach((wx) => {
        const w = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 0.25), winMat);
        w.position.set(wx, 3.4, 11.1);
        g.add(w);
      });
      g.add(body, roof, door);
      this.group.add(g);
    });
  }

  findNearestChair(pos, maxDist = 4.4) {
    if (!this.chairs || !pos) return null;
    let best = null;
    let bestD = maxDist;
    for (const ch of this.chairs) {
      if (Math.abs(ch.pos.y - pos.y) > 2.6) continue;
      const d = Math.hypot(ch.pos.x - pos.x, ch.pos.z - pos.z);
      if (d < bestD) {
        bestD = d;
        best = ch;
      }
    }
    return best;
  }

  setVisible(visible) {
    this.group.visible = visible;
    if (this.skyDome) this.skyDome.visible = visible;
    if (this.sunLight) this.sunLight.visible = visible;
    if (this.hemiLight) this.hemiLight.visible = visible;
    if (this.ambientLight) this.ambientLight.visible = visible;
  }

  isInWater(x, z, y = 0) {
    // Backyard Swimming Pool (1F) OR 101F Rooftop Mini Pool (y > 590)!
    if (y > 590 && x > 5.5 && x < 18.5 && z > -20.5 && z < -9.5) return true;
    return x > -18 && x < 26 && z > -70 && z < -42;
  }

  /**
   * True ONLY inside the enclosed House interior walls (vehicles allowed in the Yard & Go-Kart Track, blocked Indoors!)
   */
  isInsideHouseBuilding(x, z) {
    return Math.abs(x) < 23.2 && z > -24.2 && z < 12.2;
  }

  getWaterRespawnPos() {
    return new THREE.Vector3(0, 0.25, 34);
  }

  /**
   * Detect if a character is standing on any moving 3D Escalator (1F↔2F, 2F↔3F, 3F↔4F!) and return auto-glide Z direction!
   */
  getEscalatorInfo(x, z, currentY = 0) {
    // 3F <-> 4F Right-Side Moving Escalator (z = -15 is 3F bottom, z = -34 is 4F top!)
    if (currentY >= 10.0 && x >= 23.5 && x <= 30.5 && z <= -14.8 && z >= -34.2) {
      return { id: 'esc34', defaultDir: z > -24.5 ? -1 : 1 };
    }
    // 1F <-> 2F Right-Side Moving Escalator (z = -15 is 1F bottom, z = -34 is 2F top)
    if (currentY < 10.0 && x >= 23.5 && x <= 30.5 && z <= -14.8 && z >= -34.2) {
      if (!this.escDoorOpen && z > -18.0) return null; // Wait until [0000] Security Door is unlocked!
      return { id: 'esc12', defaultDir: z > -24.5 ? -1 : 1 };
    }
    // 2F <-> 3F Left-Side Moving Escalator (z = -33 is 2F bottom, z = -14 is 3F top)
    if (x >= -30.5 && x <= -23.5 && z <= -13.8 && z >= -33.2) {
      return { id: 'esc23', defaultDir: z < -23.5 ? 1 : -1 };
    }
    return null;
  }

  /**
   * 100-Story Walkable Skyscraper Treasure Mansion Heightmap (1F ~ 100F, 600m tall!!):
   * - 1F (0.22), 2F (6.22), 3F (12.22 + Climbable Gold/Cash Mounds), 4F (18.22 Factory + Drop Chute)
   * - Escalators: 1F↔2F (Right), 2F↔3F (Left), 3F↔4F (Right!)
   * - Floors 5F..100F (24.22 .. 594.22): Every single floor filled with Gold, Cash & Sparkling Diamonds!
   */
  getTerrainHeightAt(x, z, currentY = 0) {
    // 🛗 100-Story Glass Panorama Normal Elevator Platform (1F <-> 100F!)
    if (this.elevatorPos && Math.hypot(x - this.elevatorPos.x, z - this.elevatorPos.z) < 2.4) {
      return this.elevatorY;
    }
    // ⚡🚀 100-Story FASTEST Supersonic Elevator Platform right next to the Normal Elevator!
    if (this.fastElevatorPos && Math.hypot(x - this.fastElevatorPos.x, z - this.fastElevatorPos.z) < 2.4) {
      return this.fastElevatorY;
    }
    // Right-Side Escalator: 3F -> 4F when above y = 10, else 1F -> 2F!
    if (x >= 23.5 && x <= 30.5 && z <= -15 && z >= -34) {
      const t = THREE.MathUtils.clamp((-15 - z) / 18, 0, 1);
      return (currentY >= 10.0 ? 12.22 : 0.22) + t * 6.0;
    }
    // 3F East Boarding Landing for 3F->4F Escalator (x: 22.5..31.2, z: -15.5..-2.5)
    if (x >= 22.5 && x <= 31.2 && z >= -15.5 && z <= -2.5 && currentY >= 9.5 && currentY < 16.0) {
      return 12.22;
    }
    // 4F North-East Arrival Landing Bridge connecting top of 3F->4F Escalator straight into 4F Factory!
    if (x >= 10.0 && x <= 31.2 && z >= -36.5 && z <= -22.5 && currentY >= 15.5) {
      return 18.22;
    }
    // 2F -> 3F Stair Ramp on Left Side
    if (x >= -30.5 && x <= -23.5 && z <= -14 && z >= -33) {
      const t = THREE.MathUtils.clamp((z - -33) / 18, 0, 1);
      return 6.22 + t * 6.0;
    }
    // 🛡️ 3F Escalator Top Safety Landing Platform (prevents falling off at top of 3F escalator!)
    if (x >= -31.2 && x <= -22.5 && z >= -15.5 && z <= -2.5 && currentY >= 9.0) {
      return 12.22;
    }
    // 2F Balcony Terrace behind the House (always elevated at y = 6.22)
    if (x >= -30.5 && x <= 30.5 && z <= -24 && z >= -37) {
      return 6.22;
    }
    // Inside the 100-Story House Skyscraper + 101F Rooftop Sky Deck footprint (x: -23.5..23.5, z: -24..12): snap to ANY floor 1F..101F Rooftop!
    if (x >= -23.5 && x <= 23.5 && z >= -24 && z <= 12) {
      if (currentY >= 598.0) return 600.22; // 101F Open-Air Luxury Rooftop Sky Deck!
      if (currentY >= 21.5) {
        const flIdx = THREE.MathUtils.clamp(Math.floor((currentY + 2.2) / 6.0), 4, 100);
        return 0.22 + flIdx * 6.0;
      }
      if (currentY >= 16.0) {
        // Open 4F -> 3F Conveyor Drop Chute hole (x: 5.8..11.2, z: -7.2..-0.8) drops right down to 3F!
        if (x > 5.8 && x < 11.2 && z > -7.2 && z < -0.8) {
          return 12.22;
        }
        return 18.22;
      }
      if (currentY >= 9.5) {
        // 🏔️ Climbable Gold & Cash Treasure Mounds on 3F! Walk right up on top of the money & gold hills!
        let h3 = 12.22;
        if (this.treasureMounds) {
          for (const m of this.treasureMounds) {
            const nx = (x - m.x) / m.rx;
            const nz = (z - m.z) / m.rz;
            const r2 = nx * nx + nz * nz;
            if (r2 < 1.0) {
              const mh = 12.15 + Math.sqrt(1 - r2) * m.ry;
              if (mh > h3) h3 = mh;
            }
          }
        }
        return h3;
      }
      if (currentY >= 4.0) return 6.22;
      return 0.22;
    }
    return 0.22;
  }

  getClosestRoadSample(worldPos) {
    let zoneName = '🏠 마이 3층 저택 · 앞마당 고카트장';
    let zoneSub = '3-STORY LUXURY HOUSE • GO-KART TRACK';
    let routeNo = 'HOME';

    const h = this.getTerrainHeightAt(worldPos.x, worldPos.z, worldPos.y);
    if (h >= 10.5) {
      zoneName = '💎 우리 집 3층 · 보물 금고 & 총기 상자 룸!';
      zoneSub = '3F TREASURE VAULT • GOLD · DIAMONDS · CASH · GUN CRATES';
      routeNo = '3F';
    } else if (h >= 4.5) {
      zoneName = worldPos.z < -23.5 ? '🌅 우리 집 2층 · 수영장 뷰 야외 발코니' : '🎬 우리 집 2층 · 홈시어터 & 게임 라운지';
      zoneSub = '2ND FLOOR LOUNGE & BALCONY • LEFT STAIRS TO 3F!';
      routeNo = '2F';
    } else if (Math.hypot(worldPos.x - this.campfirePos.x, worldPos.z - this.campfirePos.z) < 12) {
      zoneName = '🔥 야외 모닥불 캠프파이어 라운지';
      zoneSub = 'COZY OUTDOOR CAMPFIRE • WARM FLAMES';
      routeNo = 'FIRE';
    } else if (worldPos.x > 6 && worldPos.x < 22 && worldPos.z > -24 && worldPos.z < -6) {
      zoneName = '🖥️ 내 전용 방 (컴퓨터 · 3D 프린터 · 간식 미니냉장고)';
      zoneSub = 'MY ROOM • WALK TO MINI-FRIDGE FOR SNACKS!';
      routeNo = 'MYRM';
    } else if (worldPos.x < -7 && worldPos.x > -22 && worldPos.z > -24 && worldPos.z < -6) {
      zoneName = '🛏️ 안방 (마스터 침실) — [6]+[7] 동시에 눌러 잠자기!';
      zoneSub = 'MASTER BEDROOM • PRESS [6]+[7] TO SLEEP';
      routeNo = 'BED';
    } else if (worldPos.x >= -7 && worldPos.x <= 6 && worldPos.z > -24 && worldPos.z < -8) {
      zoneName = '🚿 럭셔리 화장실 (욕조 · 세면대 · 변기)';
      zoneSub = 'TILED BATHROOM • SPA TUB';
      routeNo = 'BATH';
    } else if (Math.abs(worldPos.x) < 22 && worldPos.z >= -8 && worldPos.z < 12) {
      zoneName = '🛋️ 거실 & 주방 · 85인치 TV · 다이닝';
      zoneSub = 'LIVING ROOM & MODERN KITCHEN';
      routeNo = 'HOME';
    } else if (worldPos.z < -38) {
      zoneName = '🏊 뒷마당 수영장 & 캠프파이어 정원';
      zoneSub = 'BACKYARD SWIMMING POOL';
      routeNo = 'POOL';
    }

    let activeExit = null;
    for (const p of this.portals) {
      if (Math.hypot(worldPos.x - p.pos.x, worldPos.z - p.pos.z) < 11) {
        activeExit = p;
        break;
      }
    }

    return {
      t: 0,
      center: new THREE.Vector3(worldPos.x, 0, worldPos.z),
      tangent: new THREE.Vector3(0, 0, -1),
      right: new THREE.Vector3(1, 0, 0),
      height: h,
      lateral: 0,
      zoneName,
      zoneSub,
      routeNo,
      activeExit,
      arenaHalf: this.arenaHalfSize,
    };
  }

  _setupLightingAndSky() {
    const skyGeo = new THREE.SphereGeometry(1600, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0284c7') },
        midColor: { value: new THREE.Color('#38bdf8') },
        horizonColor: { value: new THREE.Color('#fef3c7') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col;
          if (h < 0.22) {
            col = mix(horizonColor, midColor, clamp(h / 0.22, 0.0, 1.0));
          } else {
            col = mix(midColor, topColor, clamp((h - 0.22) / 0.55, 0.0, 1.0));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight('#fef9c3', '#166534', 1.15);
    this.scene.add(this.hemiLight);
    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.52);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 2.45);
    this.sunLight.position.set(110, 140, 95);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 650;
    const d = 120;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  setTimeOfDay(mode) {
    this.timeMode = mode;
    const u = this.skyDome.material.uniforms;
    if (mode === 'sunset') {
      u.topColor.value.set('#1e1b4b');
      u.midColor.value.set('#ea580c');
      u.horizonColor.value.set('#fde68a');
      this.scene.fog = new THREE.FogExp2('#4c2b36', 0.00068);
      this.sunLight.color.set('#fbbf24');
      this.sunLight.intensity = 2.3;
    } else if (mode === 'night') {
      u.topColor.value.set('#020617');
      u.midColor.value.set('#0f172a');
      u.horizonColor.value.set('#1e293b');
      this.scene.fog = new THREE.FogExp2('#070d1f', 0.0009);
      this.sunLight.color.set('#93c5fd');
      this.sunLight.intensity = 1.05;
    } else {
      u.topColor.value.set('#0284c7');
      u.midColor.value.set('#38bdf8');
      u.horizonColor.value.set('#e0f2fe');
      this.scene.fog = new THREE.FogExp2('#bae6fd', 0.00035);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 2.65;
    }
  }

  _buildYardPoolAndCampfire() {
    const lawn = new THREE.Mesh(
      new THREE.PlaneGeometry(HOUSE_HALF_SIZE * 2.2, HOUSE_HALF_SIZE * 2.2),
      new THREE.MeshStandardMaterial({ map: createLawnTexture(), roughness: 0.92 })
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.05;
    lawn.receiveShadow = true;
    this.group.add(lawn);

    const stoneMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 });
    const walkway = new THREE.Mesh(new THREE.PlaneGeometry(10, 16), stoneMat);
    walkway.rotation.x = -Math.PI / 2;
    walkway.position.set(0, 0.14, 19);
    this.group.add(walkway);

    // 🏎️ FRONT YARD GO-KART RACING TRACK (앞마당 고카트장!)
    const kartGroup = new THREE.Group();
    kartGroup.position.set(0, 0.15, 56);
    const asphaltMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 });
    const kerbRed = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.6 });
    const kerbWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 });

    // Wide Go-Kart Track Oval Asphalt Ring!
    const trackRing = new THREE.Mesh(new THREE.RingGeometry(15, 29, 40), asphaltMat);
    trackRing.rotation.x = -Math.PI / 2;
    trackRing.scale.set(1.38, 0.88, 1.0);
    kartGroup.add(trackRing);

    // Red-and-White Racing Kerbs & Tire Barriers lining the Go-Kart Oval!
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const mat = i % 2 === 0 ? kerbRed : kerbWhite;
      const ox = Math.cos(a) * 40.5;
      const oz = Math.sin(a) * 26.0;
      const barrier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.95, 10), mat);
      barrier.position.set(ox, 0.48, oz);
      kartGroup.add(barrier);

      if (i % 2 === 0) {
        const ix = Math.cos(a) * 19.5;
        const iz = Math.sin(a) * 12.2;
        const inTire = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.72, 10), tireMat);
        inTire.position.set(ix, 0.36, iz);
        kartGroup.add(inTire);
      }
    }

    // Checkered Start / Finish Arch Gantry over the Go-Kart Straight!
    const archPostL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.5, 0.6), kerbRed);
    archPostL.position.set(-8, 2.75, -19.5);
    const archPostR = archPostL.clone();
    archPostR.position.x = 8;
    const archTop = new THREE.Mesh(
      new THREE.BoxGeometry(17.5, 1.4, 0.8),
      new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 1.2 })
    );
    archTop.position.set(0, 5.6, -19.5);
    kartGroup.add(archPostL, archPostR, archTop);

    // 3 Colorful Mini Go-Karts lined up on the Starting Grid!
    ['#ef4444', '#38bdf8', '#22c55e'].forEach((kc, idx) => {
      const k = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.45, 2.2), new THREE.MeshStandardMaterial({ color: kc, roughness: 0.35 }));
      body.position.y = 0.42;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 0.55), tireMat);
      seat.position.set(0, 0.78, -0.35);
      k.add(body, seat);
      k.position.set(-4 + idx * 4, 0.1, -21 + (idx % 2) * 2.5);
      k.rotation.y = Math.PI / 2;
      kartGroup.add(k);
    });
    this.group.add(kartGroup);

    // Backyard Turquoise Swimming Pool + Stone Deck + Lounge Chairs!
    const poolDeck = new THREE.Mesh(new THREE.PlaneGeometry(54, 38), stoneMat);
    poolDeck.rotation.x = -Math.PI / 2;
    poolDeck.position.set(4, 0.13, -56);
    const poolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 28),
      new THREE.MeshPhysicalMaterial({
        color: '#0ea5e9',
        emissive: '#0284c7',
        emissiveIntensity: 0.55,
        roughness: 0.1,
        metalness: 0.25,
      })
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(4, 0.18, -56);
    this.group.add(poolDeck, poolWater);

    // 💎💵🪙 SWIMMABLE BILLIONAIRE TREASURE POOL (Swim right on top of floating Diamonds, $100 Bills, Cash Stacks & Gold Coins!)
    const poolTreasureGroup = new THREE.Group();
    const pDollarC = document.createElement('canvas');
    pDollarC.width = 128;
    pDollarC.height = 64;
    const pdCtx = pDollarC.getContext('2d');
    pdCtx.fillStyle = '#22c55e';
    pdCtx.fillRect(0, 0, 128, 64);
    pdCtx.strokeStyle = '#14532d';
    pdCtx.lineWidth = 6;
    pdCtx.strokeRect(4, 4, 120, 56);
    pdCtx.fillStyle = '#dcfce7';
    pdCtx.fillRect(14, 12, 100, 40);
    pdCtx.fillStyle = '#15803d';
    pdCtx.font = 'bold 28px sans-serif';
    pdCtx.textAlign = 'center';
    pdCtx.textBaseline = 'middle';
    pdCtx.fillText('$100', 64, 33);
    const pDollarMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(pDollarC), roughness: 0.45 });
    const pGoldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.55, metalness: 0.92, roughness: 0.15 });
    const pDiaCyanMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.65, metalness: 0.35, roughness: 0.08 });
    const pDiaWhiteMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#7dd3fc', emissiveIntensity: 1.5, metalness: 0.4, roughness: 0.05 });
    const pDiaPinkMat = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 1.4, metalness: 0.35, roughness: 0.08 });

    const pDummy = new THREE.Object3D();
    // 420 Floating $100 Dollar Bills & 140 Cash Bundles carpeting the swimming pool surface!
    const pBillInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.06, 0.48), pDollarMat, 420);
    for (let i = 0; i < 420; i++) {
      const px = -16.8 + ((i * 7.13) % 41.6);
      const pz = -68.8 + ((i * 5.27) % 25.6);
      pDummy.position.set(px, 0.23 + (i % 4) * 0.025, pz);
      pDummy.rotation.set(0, (i * 0.91) % Math.PI, (i % 5 === 0 ? 0.12 : 0));
      pDummy.scale.setScalar(1.0 + (i % 3) * 0.15);
      pDummy.updateMatrix();
      pBillInst.setMatrixAt(i, pDummy.matrix);
    }
    pBillInst.instanceMatrix.needsUpdate = true;

    const pBundleInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.28, 0.52), pDollarMat, 140);
    for (let i = 0; i < 140; i++) {
      const px = -16.2 + ((i * 9.31) % 40.4);
      const pz = -68.2 + ((i * 6.43) % 24.4);
      pDummy.position.set(px, 0.28 + (i % 3) * 0.05, pz);
      pDummy.rotation.set(0, (i * 1.2) % Math.PI, 0);
      pDummy.scale.setScalar(1.05);
      pDummy.updateMatrix();
      pBundleInst.setMatrixAt(i, pDummy.matrix);
    }
    pBundleInst.instanceMatrix.needsUpdate = true;

    // 460 Gleaming Gold Coins & 120 Gold Bars floating across the pool!
    const pCoinInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 12), pGoldMat, 460);
    for (let i = 0; i < 460; i++) {
      const px = -16.8 + ((i * 6.19) % 41.6);
      const pz = -68.8 + ((i * 4.71) % 25.6);
      pDummy.position.set(px, 0.24 + (i % 3) * 0.04, pz);
      pDummy.rotation.set(i % 6 === 0 ? 0.32 : 0, (i * 0.8) % Math.PI, 0);
      pDummy.scale.setScalar(1.0 + (i % 4) * 0.15);
      pDummy.updateMatrix();
      pCoinInst.setMatrixAt(i, pDummy.matrix);
    }
    pCoinInst.instanceMatrix.needsUpdate = true;

    const pBarInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.78, 0.26, 1.38), pGoldMat, 120);
    for (let i = 0; i < 120; i++) {
      const px = -16.0 + ((i * 8.47) % 40.0);
      const pz = -68.0 + ((i * 5.83) % 24.0);
      pDummy.position.set(px, 0.28, pz);
      pDummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
      pDummy.scale.setScalar(1.08);
      pDummy.updateMatrix();
      pBarInst.setMatrixAt(i, pDummy.matrix);
    }
    pBarInst.instanceMatrix.needsUpdate = true;

    // 260 Sparkling Glowing 3D Diamonds (Cyan Ice, Crystal White & Pink Diamonds!) bobbing across the pool!
    const pDiaGeo = new THREE.OctahedronGeometry(0.46, 0);
    const pDiaCInst = new THREE.InstancedMesh(pDiaGeo, pDiaCyanMat, 120);
    const pDiaWInst = new THREE.InstancedMesh(pDiaGeo, pDiaWhiteMat, 85);
    const pDiaPInst = new THREE.InstancedMesh(pDiaGeo, pDiaPinkMat, 55);
    const fillPoolDia = (inst, count, seedOff) => {
      for (let i = 0; i < count; i++) {
        const s = i + seedOff;
        const px = -16.5 + ((s * 11.37) % 41.0);
        const pz = -68.5 + ((s * 7.61) % 25.0);
        const sc = 0.72 + (i % 5) * 0.26;
        pDummy.position.set(px, 0.26 + 0.24 * sc, pz);
        pDummy.rotation.set(s * 0.5, s * 0.9, s * 0.3);
        pDummy.scale.setScalar(sc);
        pDummy.updateMatrix();
        inst.setMatrixAt(i, pDummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    };
    fillPoolDia(pDiaCInst, 120, 1);
    fillPoolDia(pDiaWInst, 85, 200);
    fillPoolDia(pDiaPInst, 55, 400);

    poolTreasureGroup.add(pBillInst, pBundleInst, pCoinInst, pBarInst, pDiaCInst, pDiaWInst, pDiaPInst);
    this.group.add(poolTreasureGroup);
    this.poolTreasureGroup = poolTreasureGroup;

    // 🔥 OUTDOOR CAMPFIRE FIREPIT ZONE (야외 모닥불 캠프파이어 공간!)
    const fireGroup = new THREE.Group();
    fireGroup.position.copy(this.campfirePos);
    const rockMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 });
    const logMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
    const gravelPad = new THREE.Mesh(
      new THREE.CircleGeometry(7.2, 24),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.9 })
    );
    gravelPad.rotation.x = -Math.PI / 2;
    gravelPad.position.y = 0.05;
    fireGroup.add(gravelPad);

    // Stone circle ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), rockMat);
      st.position.set(Math.cos(a) * 1.9, 0.32, Math.sin(a) * 1.9);
      fireGroup.add(st);
    }
    // Crossed Campfire Logs
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.6, 8), logMat);
      log.rotation.z = Math.PI / 2 - 0.32;
      log.rotation.y = (i * Math.PI) / 4;
      log.position.y = 0.42;
      fireGroup.add(log);
    }
    // Animated 3D Campfire Flames + Warm Glow Light!
    const flameColors = ['#ef4444', '#f97316', '#facc15'];
    for (let i = 0; i < 5; i++) {
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.65 - i * 0.08, 2.2 - i * 0.18, 7),
        new THREE.MeshBasicMaterial({
          color: flameColors[i % 3],
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      flame.position.set((Math.random() - 0.5) * 0.6, 1.15, (Math.random() - 0.5) * 0.6);
      fireGroup.add(flame);
      this.campfireFlames.push(flame);
    }
    this.campfireLight = new THREE.PointLight('#fb923c', 5.5, 28);
    this.campfireLight.position.set(0, 2.2, 0);
    fireGroup.add(this.campfireLight);

    // 4 Cozy Wooden Campfire Benches surrounding the fire!
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 1.0), logMat);
      bench.position.set(Math.cos(a) * 5.2, 0.45, Math.sin(a) * 5.2);
      bench.rotation.y = -a + Math.PI / 2;
      fireGroup.add(bench);
    }
    this.group.add(fireGroup);

    // Perimeter Fence
    const fenceMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.6 });
    const len = HOUSE_HALF_SIZE * 2;
    [
      [0, -HOUSE_HALF_SIZE, len, 3.2, 1.2],
      [0, HOUSE_HALF_SIZE, len, 3.2, 1.2],
      [-HOUSE_HALF_SIZE, 0, 1.2, 3.2, len],
      [HOUSE_HALF_SIZE, 0, 1.2, 3.2, len],
    ].forEach(([x, z, w, h, d]) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
      f.position.set(x, h / 2, z);
      this.group.add(f);
    });
  }

  _buildFurnishedHouseAndRooms() {
    const wallMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
    const innerWallMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.65 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.48 });
    const woodFloor = new THREE.MeshStandardMaterial({ color: '#b4742d', roughness: 0.62 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.58 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.78 });
    const rugMat = new THREE.MeshStandardMaterial({ color: '#be123c', roughness: 0.9 });
    const bedMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.78 });
    const plantLeaf = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.8 });
    const rgbMat = new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#ec4899', emissiveIntensity: 2.2 });
    const cyanGlow = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.2 });

    // Main House Hardwood Floor (46m wide x 36m deep, z: -24 to +12)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(46, 0.34, 36), woodFloor);
    floor.position.set(0, 0.18, -6);
    floor.receiveShadow = true;
    this.group.add(floor);

    // Exterior Walls (with wide open front entryway + glass windows!)
    const wallH = 6.0;
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.7, wallH, 36), wallMat);
    wallL.position.set(-22.8, wallH / 2, -6);
    const wallR = wallL.clone();
    wallR.position.x = 22.8;
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(46, wallH, 0.7), wallMat);
    wallBack.position.set(0, wallH / 2, -23.8);
    // Front Left & Right walls leaving a wide 10m open front door!
    [-14, 14].forEach((fx) => {
      const fw = new THREE.Mesh(new THREE.BoxGeometry(18, wallH, 0.7), wallMat);
      fw.position.set(fx, wallH / 2, 11.8);
      this.group.add(fw);
    });
    this.group.add(wallL, wallR, wallBack);

    // CLEARLY PARTITIONED INTERIOR ROOM WALLS (with wide open doorways so Sans walks right into every room!)
    // Rear corridor divider separating front Living/Kitchen from rear 3 rooms (Master Bedroom | Bathroom | My Room)
    const addPartition = (x, z, w, d) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w, wallH - 0.2, d), innerWallMat);
      p.position.set(x, (wallH - 0.2) / 2, z);
      this.group.add(p);
    };
    // Vertical dividers separating: Master Bedroom (x: -22..-7) | Bathroom (x: -7..6) | My Room (x: 6..22)
    addPartition(-7, -15.5, 0.45, 16.5);
    addPartition(6, -15.5, 0.45, 16.5);
    // Front room walls with doorways into each of the 3 rear rooms!
    addPartition(-17.5, -7.2, 10.5, 0.45); // Master Bedroom doorway gap at x: -12..-7
    addPartition(-3.5, -7.2, 6.5, 0.45);   // Bathroom doorway gap at x: 0..6
    addPartition(16.5, -7.2, 12.0, 0.45);  // My Room doorway gap at x: 6..10.5

    // Bright Warm Interior Ceiling Lights (high physically-based intensity so every room shines clearly!)
    [
      [0, 5.4, 3],
      [-15, 5.4, 5],
      [15, 5.4, 4],
      [-14.5, 5.4, -16],
      [-0.5, 5.4, -16],
      [14.5, 5.4, -16],
    ].forEach(([lx, ly, lz]) => {
      const pt = new THREE.PointLight('#fffbeb', 45, 36, 1.2);
      pt.position.set(lx, ly, lz);
      const fixture = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 0.14, 16),
        new THREE.MeshBasicMaterial({ color: '#fef9c3' })
      );
      fixture.position.set(lx, 5.82, lz);
      this.group.add(pt, fixture);
    });

    // Helper for crisp indoor room nameplates & framed wall paintings!
    const makeRoomLabel = (text, bg, x, y, z, ry = 0) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 80;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 256, 80);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 248, 72);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 42);
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.95, 0.14),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })
      );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      this.group.add(m);
    };
    makeRoomLabel('🛏️ 안방 (침실)', '#1d4ed8', -12.5, 4.7, -6.9);
    makeRoomLabel('🚿 화장실', '#0284c7', 0.2, 4.7, -6.9);
    makeRoomLabel('🖥️ 내 전용 방', '#7c3aed', 13.5, 4.7, -6.9);
    makeRoomLabel('🍳 주방 & 바', '#ea580c', -15.5, 4.7, 11.3, Math.PI);

    // Colorful Wall Paintings & Tall Filled Bookshelves for rich home interior!
    [
      { x: 22.3, y: 3.4, z: 3.5, ry: -Math.PI / 2, col: '#f59e0b' },
      { x: -22.3, y: 3.4, z: -16, ry: Math.PI / 2, col: '#38bdf8' },
      { x: 14.2, y: 3.9, z: -23.3, ry: 0, col: '#ec4899' },
    ].forEach((art) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 0.16), woodMat);
      frame.position.set(art.x, art.y, art.z);
      frame.rotation.y = art.ry;
      const canvasMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 1.8, 0.2),
        new THREE.MeshStandardMaterial({ color: art.col, emissive: art.col, emissiveIntensity: 0.35 })
      );
      frame.add(canvasMesh);
      this.group.add(frame);
    });

    // Filled Wooden Bookshelf in Living Room + Kitchen Stove & Barstools!
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.4, 5.2), woodMat);
    shelf.position.set(21.9, 2.5, -2.5);
    this.group.add(shelf);
    ['#ef4444', '#38bdf8', '#22c55e', '#facc15'].forEach((bc, r) => {
      const row = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.55, 4.6),
        new THREE.MeshStandardMaterial({ color: bc, roughness: 0.6 })
      );
      row.position.set(21.85, 1.1 + r * 0.95, -2.5);
      this.group.add(row);
    });
    // 3 Kitchen Island Barstools & Glowing Cooktop!
    [-17.4, -15.2, -13.0].forEach((sx) => {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.05, 10), sofaMat);
      stool.position.set(sx, 0.85, 2.1);
      this.group.add(stool);
      this.chairs.push({ pos: new THREE.Vector3(sx, 1.18, 2.1), yaw: 0, label: '🍽️ Kitchen Barstool' });
    });
    const cooktop = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.1, 1.4),
      new THREE.MeshStandardMaterial({ color: '#111827', emissive: '#ef4444', emissiveIntensity: 0.9 })
    );
    cooktop.position.set(-15.5, 1.56, 9.6);
    this.group.add(cooktop);

    // ==================== ROOM 1: COZY FURNISHED LIVING ROOM & DINING (CENTER FRONT) ====================
    const livingRug = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), rugMat);
    livingRug.rotation.x = -Math.PI / 2;
    livingRug.position.set(2, 0.37, 2);
    const sofaMain = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.15, 2.4), sofaMat);
    sofaMain.position.set(2, 0.85, 5.2);
    const sofaSide = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 5.2), sofaMat);
    sofaSide.position.set(6.8, 0.85, 2.6);
    [-1.0, 2.0, 5.0].forEach((sx) => {
      this.chairs.push({ pos: new THREE.Vector3(sx, 1.15, 5.2), yaw: 0, label: '🛋️ Living Room Sofa' });
    });
    [-1, 2, 5].forEach((cx) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.45), cushionMat);
      pil.position.set(cx, 1.45, 5.8);
      this.group.add(pil);
    });
    const coffeeTbl = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.68, 2.2), woodMat);
    coffeeTbl.position.set(1.8, 0.62, 1.4);

    // 85" Glowing Smart TV on Living Room Wall + Cozy Indoor Stone Fireplace (실내 벽난로!)
    this.tvMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.8 });
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 1.1), darkMat);
    tvStand.position.set(1.8, 0.72, -5.8);
    const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.4, 0.2), this.tvMat);
    tvScreen.position.set(1.8, 3.2, -5.8);

    // 🔥 COZY INDOOR STONE FIREPLACE (거실 실내 모닥불 벽난로!)
    const hearthMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.88 });
    const fpGroup = new THREE.Group();
    fpGroup.position.set(-7.2, 0.35, -5.6);
    const fpMantel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 1.4), hearthMat);
    fpMantel.position.y = 1.6;
    const fpHole = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 1.46), darkMat);
    fpHole.position.set(0, 0.85, 0.05);
    const fpLog = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.5, 8), woodMat);
    fpLog.rotation.z = Math.PI / 2;
    fpLog.position.set(0, 0.35, 0.3);
    fpGroup.add(fpMantel, fpHole, fpLog);
    ['#ef4444', '#f97316', '#facc15'].forEach((fc, idx) => {
      const fl = new THREE.Mesh(
        new THREE.ConeGeometry(0.42 - idx * 0.08, 1.25 - idx * 0.15, 7),
        new THREE.MeshBasicMaterial({
          color: fc,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      fl.position.set((idx - 1) * 0.28, 0.85, 0.38);
      fpGroup.add(fl);
      this.campfireFlames.push(fl);
    });
    const fpLight = new THREE.PointLight('#fb923c', 3.4, 18);
    fpLight.position.set(0, 1.2, 1.1);
    fpGroup.add(fpLight);
    this.group.add(fpGroup);

    // Dining Table + 4 Chairs (Right Front!)
    const diningTbl = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 2.8), woodMat);
    diningTbl.position.set(15.5, 1.2, 4.5);
    const diningLeg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.8), woodMat);
    diningLeg.position.set(15.5, 0.65, 4.5);
    [
      [13.8, 2.6],
      [17.2, 2.6],
      [13.8, 6.4],
      [17.2, 6.4],
    ].forEach(([chx, chz]) => {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.9), sofaMat);
      ch.position.set(chx, 0.85, chz);
      this.group.add(ch);
      this.chairs.push({ pos: new THREE.Vector3(chx, 1.12, chz), yaw: chz > 4.5 ? Math.PI : 0, label: '🍽️ 1F Dining Chair' });
    });

    // Potted Indoor Plants & Bookshelves filling the corners!
    [
      [-5, 9],
      [9.5, 9],
      [20.5, 9.5],
      [-20.5, 9.5],
    ].forEach(([px, pz]) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 10), woodMat);
      pot.position.set(px, 0.75, pz);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), plantLeaf);
      bush.position.set(px, 1.75, pz);
      this.group.add(pot, bush);
    });

    // ==================== ROOM 2: MODERN KITCHEN (LEFT FRONT) ====================
    const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.25, 2.0), wallMat);
    kitchenCounter.position.set(-15.5, 0.9, 9.6);
    const island = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.25, 2.4), woodMat);
    island.position.set(-15.2, 0.9, 3.8);
    const bigFridge = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 3.6, 1.8),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.72, roughness: 0.2 })
    );
    bigFridge.position.set(-20.8, 2.05, 5.2);

    // ==================== ROOM 3: MASTER BEDROOM / 안방 (LEFT REAR, [6]+[7] SLEEP!) ====================
    const bedRug = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 10),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.9 })
    );
    bedRug.rotation.x = -Math.PI / 2;
    bedRug.position.set(-15, 0.37, -16);
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.75, 7.2), woodMat);
    bedFrame.position.set(-15, 0.65, -18.2);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 0.45), woodMat);
    headboard.position.set(-15, 1.45, -21.8);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.58, 5.2), bedMat);
    blanket.position.set(-15, 1.24, -17.3);

    // 🪞✨ REAL-TIME WORKING REFLECTIVE FULL-LENGTH MIRROR RIGHT NEXT TO THE BED!
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(-9.6, 2.35, -21.55);
    const mirrorGoldMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.16,
    });
    const mirrorBack = new THREE.Mesh(new THREE.BoxGeometry(4.45, 4.05, 0.22), mirrorGoldMat);
    mirrorBack.position.z = -0.14;
    // Live Three.js WebGL Reflector Plane — reflects character & bedroom in real time (auto-culled when outside 1F bedroom for 2x FPS!)
    const realMirror = new Reflector(new THREE.PlaneGeometry(4.0, 3.6), {
      clipBias: 0.003,
      textureWidth: 384,
      textureHeight: 384,
      color: 0xdbeafe,
    });
    realMirror.position.z = 0.01;
    // Glowing Vanity LED Strip + Bright Bedroom Mirror Spotlight so reflections look crystal clear!
    const mirrorLedMat = new THREE.MeshBasicMaterial({ color: '#fffbeb' });
    const ledTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.09, 0.08), mirrorLedMat);
    ledTop.position.set(0, 1.92, 0.04);
    const ledBot = ledTop.clone();
    ledBot.position.y = -1.92;
    const ledL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.9, 0.08), mirrorLedMat);
    ledL.position.set(-2.1, 0, 0.04);
    const ledR = ledL.clone();
    ledR.position.x = 2.1;
    const mirrorLight = new THREE.PointLight('#fffbeb', 18, 16, 1.2);
    mirrorLight.position.set(0, 1.4, 2.2);
    mirrorGroup.add(mirrorBack, realMirror, ledTop, ledBot, ledL, ledR, mirrorLight);
    this.group.add(mirrorGroup);
    this.bedroomMirror = realMirror;
    [-16.6, -13.4].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.38, 1.15), wallMat);
      pil.position.set(px, 1.38, -20.6);
      this.group.add(pil);
    });
    // Nightstands + Warm Bedside Lamps + Wardrobe Closet
    [-19.2, -10.8].forEach((nx) => {
      const ns = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.3), woodMat);
      ns.position.set(nx, 0.8, -21.2);
      const lamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.42, 0.65, 10),
        new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 1.8 })
      );
      lamp.position.set(nx, 1.65, -21.2);
      this.group.add(ns, lamp);
    });
    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.2, 6.2), woodMat);
    wardrobe.position.set(-21.6, 2.35, -13.5);

    // ==================== ROOM 4: TILED BATHROOM / 화장실 (CENTER REAR) ====================
    const bathFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 16.2),
      new THREE.MeshStandardMaterial({ map: createTileTexture(), roughness: 0.4 })
    );
    bathFloor.rotation.x = -Math.PI / 2;
    bathFloor.position.set(-0.5, 0.38, -15.6);

    // Porcelain Bathtub filled with glowing Aqua Water!
    const tub = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 2.8), wallMat);
    tub.position.set(-3.4, 0.85, -21.5);
    const tubWater = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 2.2), cyanGlow);
    tubWater.rotation.x = -Math.PI / 2;
    tubWater.position.set(-3.4, 1.44, -21.5);

    // White Toilet + Vanity Sink + Glowing Bathroom Mirror!
    const toiletBase = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.42, 0.85, 12), wallMat);
    toiletBase.position.set(3.8, 0.72, -21.2);
    const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.48), wallMat);
    toiletTank.position.set(3.8, 1.15, -22.0);
    const sinkCabinet = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 1.3), wallMat);
    sinkCabinet.position.set(3.6, 0.95, -15.5);
    sinkCabinet.rotation.y = Math.PI / 2;
    const bathMirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.9, 2.8),
      new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.85, metalness: 0.9, roughness: 0.08 })
    );
    bathMirror.position.set(5.6, 2.75, -15.5);

    // ==================== ROOM 5: MY PERSONAL ROOM / 내 전용 방 (RIGHT REAR!) ====================
    // 1. Wide Gaming Desk + Dual RGB Monitors + Glowing PC Tower + Gaming Chair!
    const myDesk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.18, 2.2), darkMat);
    myDesk.position.set(14.2, 1.35, -21.8);
    [-11.2, -17.2].forEach(() => {});
    const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 2.0), darkMat);
    deskLegL.position.set(11.1, 0.75, -21.8);
    const deskLegR = deskLegL.clone();
    deskLegR.position.x = 17.3;

    // Dual Curved RGB Computer Monitors + Mechanical Keyboard + Glowing RGB PC Tower!
    const mon1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 0.14), rgbMat);
    mon1.position.set(13.0, 2.18, -22.2);
    mon1.rotation.y = 0.12;
    const mon2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 0.14), cyanGlow);
    mon2.position.set(15.2, 2.18, -22.2);
    mon2.rotation.y = -0.12;
    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.45), rgbMat);
    keyboard.position.set(14.1, 1.48, -21.3);
    const pcTower = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.35, 1.3), darkMat);
    pcTower.position.set(16.9, 2.1, -21.8);
    const pcGlow = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.95, 0.14), rgbMat);
    pcGlow.position.set(16.9, 2.1, -21.14);
    const gamingChair = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.1, 1.2), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
    gamingChair.position.set(14.1, 1.35, -19.5);
    this.chairs.push({
      pos: new THREE.Vector3(14.1, 1.18, -19.5),
      yaw: Math.PI / 2,
      label: '💻 Gaming Computer Chair',
      activity: 'computer',
    });

    // 2. 🖨️ 3D PRINTER RIGHT BESIDE THE COMPUTER DESK (with animated print head!)
    const printerGroup = new THREE.Group();
    printerGroup.position.set(19.6, 0.35, -21.6);
    const printerStand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 2.0), woodMat);
    printerStand.position.y = 0.55;
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.6), darkMat);
    pBase.position.y = 1.22;
    const pFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.14), darkMat);
    pFrameL.position.set(-0.72, 2.05, 0);
    const pFrameR = pFrameL.clone();
    pFrameR.position.x = 0.72;
    const pTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.14), darkMat);
    pTopBar.position.set(0, 2.82, 0);
    // Glowing miniature 3D object being printed on the heated bed (selectable via [P] Custom 3D Printer!)
    this.printBuildGroup = new THREE.Group();
    this.printBuildGroup.position.set(0, 1.36, 0);
    printerGroup.add(this.printBuildGroup);
    this.select3DPrintModel('buggy');
    // Animated Moving Extruder Print Head!
    this.printerHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.34, 0.28),
      new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#fb923c', emissiveIntensity: 1.5 })
    );
    this.printerHead.position.set(0, 1.95, 0);
    printerGroup.add(printerStand, pBase, pFrameL, pFrameR, pTopBar, this.printerHead);

    // 3. 🧊 INTERACTIVE SNACK MINI-FRIDGE RIGHT NEXT TO THE 3D PRINTER!
    const miniFridge = new THREE.Group();
    miniFridge.position.set(21.4, 0.35, -18.5);
    const mfBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 1.95, 1.35),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.55, roughness: 0.22 })
    );
    mfBody.position.y = 0.98;
    const mfGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.45, 0.98),
      new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 1.1 })
    );
    mfGlass.position.set(-0.68, 1.0, 0);
    // Colorful Snack Drinks & Treats Glowing Inside the Mini Fridge!
    ['#ef4444', '#22c55e', '#facc15'].forEach((sc, idx) => {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.32, 8),
        new THREE.MeshStandardMaterial({ color: sc, emissive: sc, emissiveIntensity: 0.6 })
      );
      can.position.set(-0.52, 0.55 + idx * 0.42, (idx - 1) * 0.24);
      miniFridge.add(can);
    });
    miniFridge.add(mfBody, mfGlass);

    // Cozy Single Bed inside My Personal Room too!
    const myBed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 5.4), new THREE.MeshStandardMaterial({ color: '#0ea5e9' }));
    myBed.position.set(19.6, 0.72, -12.5);

    this.group.add(
      livingRug,
      sofaMain,
      sofaSide,
      coffeeTbl,
      tvStand,
      tvScreen,
      diningTbl,
      diningLeg,
      kitchenCounter,
      island,
      bigFridge,
      bedRug,
      bedFrame,
      headboard,
      blanket,
      wardrobe,
      bathFloor,
      tub,
      tubWater,
      toiletBase,
      toiletTank,
      sinkCabinet,
      bathMirror,
      myDesk,
      deskLegL,
      deskLegR,
      mon1,
      mon2,
      keyboard,
      pcTower,
      pcGlow,
      gamingChair,
      printerGroup,
      miniFridge,
      myBed
    );
  }

  _buildWalkableBalconyAndRoof() {
    const roofMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.52 });
    const wallMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
    const woodDeck = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.7 });
    const floor2Mat = new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.62 });
    const floor3Mat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 });
    const glassRail = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.42,
      roughness: 0.1,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.48 });

    // ==================== 2ND FLOOR (y = 6.0): HOME THEATER, POOL TABLE & BALCONY ====================
    const floor2 = new THREE.Mesh(new THREE.BoxGeometry(47.2, 0.48, 36.8), floor2Mat);
    floor2.position.set(0, 6.0, -6);
    const w2L = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.8, 36), wallMat);
    w2L.position.set(-22.8, 9.1, -6);
    const w2R = w2L.clone();
    w2R.position.x = 22.8;
    const w2Front = new THREE.Mesh(new THREE.BoxGeometry(46, 5.8, 0.5), glassRail);
    w2Front.position.set(0, 9.1, 11.8);
    // Rear open archway to the 2F Balcony (side wings only!)
    [-16, 16].forEach((bx) => {
      const bw = new THREE.Mesh(new THREE.BoxGeometry(13, 5.8, 0.5), wallMat);
      bw.position.set(bx, 9.1, -23.8);
      this.group.add(bw);
    });
    // 2F Ceiling Lights
    [-10, 10].forEach((lx) => {
      const l2 = new THREE.PointLight('#fffbeb', 42, 36, 1.2);
      l2.position.set(lx, 11.4, -6);
      this.group.add(l2);
    });
    // 2F Giant Home Theater Screen, Plush Cinema Sofas & Billiard Pool Table!
    const cinemaScreen = new THREE.Mesh(
      new THREE.BoxGeometry(14, 4.4, 0.25),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#6366f1', emissiveIntensity: 1.6 })
    );
    cinemaScreen.position.set(-10, 9.2, 10.6);
    const cinemaSofa = new THREE.Mesh(new THREE.BoxGeometry(12, 1.2, 2.8), new THREE.MeshStandardMaterial({ color: '#7c2d12' }));
    cinemaSofa.position.set(-10, 6.85, 2.5);
    [-13.5, -10, -6.5].forEach((sx) => {
      this.chairs.push({ pos: new THREE.Vector3(sx, 7.12, 2.5), yaw: 0, label: '🎬 2F Cinema Sofa' });
    });
    const poolTable = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 3.8), new THREE.MeshStandardMaterial({ color: '#15803d' }));
    poolTable.position.set(11, 6.85, -4);
    const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 4.2), woodDeck);
    poolFrame.position.set(11, 7.3, -4);

    // 🍽️ 2F DINING TABLE & SNACK BAR (2층 밥 · 음식 · 간식 테이블 — 다가가면 맛있게 식사!)
    this.food2FPos = new THREE.Vector3(11.5, 6.24, 5.2);
    const f2Group = new THREE.Group();
    f2Group.position.set(11.5, 6.24, 5.2);

    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 3.6), woodDeck);
    tblTop.position.y = 1.15;
    const tblLegL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, 2.8), darkMat);
    tblLegL.position.set(-2.8, 0.58, 0);
    const tblLegR = tblLegL.clone();
    tblLegR.position.x = 2.8;
    f2Group.add(tblTop, tblLegL, tblLegR);

    // 4 Cozy Dining Chairs around the 2F table
    const chairMat2F = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.6 });
    [
      [-1.8, 2.3],
      [1.8, 2.3],
      [-1.8, -2.3],
      [1.8, -2.3],
    ].forEach(([cx, cz]) => {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 0.95), chairMat2F);
      ch.position.set(cx, 0.44, cz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.16), chairMat2F);
      back.position.set(cx, 1.15, cz + (cz > 0 ? 0.42 : -0.42));
      f2Group.add(ch, back);
      this.chairs.push({
        pos: new THREE.Vector3(11.5 + cx, 6.24 + 0.88, 5.2 + cz),
        yaw: cz > 0 ? Math.PI : 0,
        label: '🍽️ 2F Dining Chair',
      });
    });

    // 🍚 Steaming White Rice Bowl + 🍲 Hot Stew Pot
    const bowlMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });
    const riceBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.24, 14), bowlMat);
    riceBowl.position.set(-2.3, 1.38, 0.55);
    const riceMound = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }));
    riceMound.scale.set(1, 0.55, 1);
    riceMound.position.set(-2.3, 1.5, 0.55);
    const stewPot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.44, 0.28, 14), darkMat);
    stewPot.position.set(-2.3, 1.4, -0.55);
    const stewSoup = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 14), new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#ef4444', emissiveIntensity: 0.5 }));
    stewSoup.position.set(-2.3, 1.54, -0.55);

    // 🍕 Pepperoni Pizza on Tray
    const pizzaCrust = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.09, 16), new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.7 }));
    pizzaCrust.position.set(-0.5, 1.31, 0.2);
    const pizzaSauce = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 16), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.5 }));
    pizzaSauce.position.set(-0.5, 1.37, 0.2);
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2;
      const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), new THREE.MeshStandardMaterial({ color: '#b91c1c' }));
      pep.position.set(-0.5 + Math.cos(ang) * 0.36, 1.4, 0.2 + Math.sin(ang) * 0.36);
      f2Group.add(pep);
    }

    // 🍔 Tall Stacked Cheeseburger + 🍗 Fried Chicken Drumsticks Plate
    const bunMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 });
    const burgerBot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.1, 12), bunMat);
    burgerBot.position.set(1.0, 1.31, 0.65);
    const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.09, 12), new THREE.MeshStandardMaterial({ color: '#451a03' }));
    patty.position.set(1.0, 1.4, 0.65);
    const cheese = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.52), new THREE.MeshStandardMaterial({ color: '#facc15' }));
    cheese.position.set(1.0, 1.47, 0.65);
    const burgerTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), bunMat);
    burgerTop.scale.set(1, 0.55, 1);
    burgerTop.position.set(1.0, 1.54, 0.65);

    // 🍰 Strawberry Cream Cake + 🍩 Pink Frosted Donuts + 🧃 Drinks & Chips Snacks!
    const cakeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 16), new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.4 }));
    cakeBase.position.set(2.35, 1.48, -0.35);
    const cakeIcing = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.1, 16), new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.35 }));
    cakeIcing.position.set(2.35, 1.7, -0.35);
    const strawberry = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 8), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    strawberry.position.set(2.35, 1.84, -0.35);
    const donut = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.09, 10, 16), new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.3 }));
    donut.rotation.x = Math.PI / 2;
    donut.position.set(2.3, 1.35, 0.85);
    const chipsBag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.18), new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.3 }));
    chipsBag.position.set(0.85, 1.49, -0.82);
    ['#38bdf8', '#22c55e', '#ef4444'].forEach((dc, idx) => {
      const drink = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 10), new THREE.MeshStandardMaterial({ color: dc, emissive: dc, emissiveIntensity: 0.4 }));
      drink.position.set(-0.55 + idx * 0.38, 1.44, -1.05);
      f2Group.add(drink);
    });

    // Bright Food & Snack Signboard above the 2F Dining Table!
    const fc = document.createElement('canvas');
    fc.width = 512;
    fc.height = 112;
    const fctx = fc.getContext('2d');
    fctx.fillStyle = '#0f172a';
    fctx.fillRect(0, 0, 512, 112);
    fctx.strokeStyle = '#facc15';
    fctx.lineWidth = 8;
    fctx.strokeRect(5, 5, 502, 102);
    fctx.fillStyle = '#fef08a';
    fctx.font = '900 36px sans-serif';
    fctx.textAlign = 'center';
    fctx.textBaseline = 'middle';
    fctx.fillText('🍚 2층 식사 & 간식 바 🍕🍰', 256, 56);
    const foodSign = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.25, 0.16),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(fc) })
    );
    foodSign.position.set(0, 3.65, 0);

    f2Group.add(
      riceBowl,
      riceMound,
      stewPot,
      stewSoup,
      pizzaCrust,
      pizzaSauce,
      burgerBot,
      patty,
      cheese,
      burgerTop,
      cakeBase,
      cakeIcing,
      strawberry,
      donut,
      chipsBag,
      foodSign
    );
    this.group.add(floor2, w2L, w2R, w2Front, cinemaScreen, cinemaSofa, poolTable, poolFrame, f2Group);

    // ==================== 🍽️🍰 2F GRAND BUFFET AREA, DESSERT TABLE, EXTRA TABLES & FLOOR CANDIES! ====================
    const make2FSign = (text, borderCol, bgCol = '#0f172a', textCol = '#fef08a') => {
      const sc = document.createElement('canvas');
      sc.width = 512;
      sc.height = 112;
      const sctx = sc.getContext('2d');
      sctx.fillStyle = bgCol;
      sctx.fillRect(0, 0, 512, 112);
      sctx.strokeStyle = borderCol;
      sctx.lineWidth = 8;
      sctx.strokeRect(5, 5, 502, 102);
      sctx.fillStyle = textCol;
      sctx.font = '900 36px sans-serif';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText(text, 256, 56);
      return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc) });
    };

    const marbleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2, metalness: 0.08 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
    const chocoMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.45 });
    const milkChocoMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.42 });
    const goldFoilMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.9, roughness: 0.2 });
    const redFoilMat = new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.6, roughness: 0.25 });
    const pinkFrostMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.3 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.35 });
    const steakMat = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.55 });
    const sushiMat = new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.35 });
    const friesMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.6 });
    const saladMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.7 });

    // 1. 🍽️ GRAND BUFFET COUNTER STATION (Back-Left 2F: x = -11.5, z = -15.5)
    const buffetGroup = new THREE.Group();
    buffetGroup.position.set(-11.5, 6.24, -15.5);
    const bufBase = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.18, 2.8), darkMat);
    bufBase.position.y = 0.59;
    const bufTop = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.16, 3.1), marbleMat);
    bufTop.position.y = 1.24;
    const sneezeGlass = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.75, 0.08), glassRail);
    sneezeGlass.position.set(0, 1.85, 0.8);
    sneezeGlass.rotation.x = -0.35;
    [-6.2, 0, 6.2].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), steelMat);
      post.position.set(px, 1.82, 0.5);
      buffetGroup.add(post);
    });
    const bufSign = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.3, 0.16),
      make2FSign('🍽️ 2F GRAND BUFFET 🥩🍣🍕', '#f97316')
    );
    bufSign.position.set(0, 3.55, 0);
    buffetGroup.add(bufBase, bufTop, sneezeGlass, bufSign);

    // 6 Stainless Steel Buffet Chafing Trays overflowing with Steaks, Sushi, Chicken, Fries, Pizza & Salad!
    const buffetDishCols = ['#7c2d12', '#fb7185', '#d97706', '#facc15', '#dc2626', '#22c55e'];
    for (let i = 0; i < 6; i++) {
      const bx = -5.2 + i * 2.08;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 1.35), steelMat);
      tray.position.set(bx, 1.43, -0.15);
      const foodFill = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 0.18, 1.15),
        new THREE.MeshStandardMaterial({ color: buffetDishCols[i], roughness: 0.5 })
      );
      foodFill.position.set(bx, 1.54, -0.15);
      // Open silver chafing lid tilted behind each tray
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 1.2), steelMat);
      lid.position.set(bx, 1.98, -0.85);
      lid.rotation.x = 1.15;
      buffetGroup.add(tray, foodFill, lid);
      // Add 3D food items piled on top of each tray
      for (let k = 0; k < 5; k++) {
        const piece = new THREE.Mesh(
          i === 3 ? new THREE.BoxGeometry(0.14, 0.42, 0.14) : new THREE.SphereGeometry(0.2, 8, 8),
          i === 0 ? steakMat : i === 1 ? sushiMat : i === 3 ? friesMat : i === 5 ? saladMat : bunMat
        );
        piece.position.set(bx - 0.48 + k * 0.24, 1.72, -0.15 + ((k % 2) - 0.5) * 0.32);
        buffetGroup.add(piece);
      }
    }
    // Stacked Buffet Plates at the left end
    for (let p = 0; p < 7; p++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.05, 14), bowlMat);
      plate.position.set(-6.45, 1.36 + p * 0.06, 0.75);
      buffetGroup.add(plate);
    }
    this.group.add(buffetGroup);

    // 2. 🍰🍫 DEDICATED DESSERT TABLE STATION (Back-Right 2F: x = 12.0, z = -15.5)
    const dessertGroup = new THREE.Group();
    dessertGroup.position.set(12.0, 6.24, -15.5);
    const desBase = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.16, 3.0), new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.45 }));
    desBase.position.y = 0.58;
    const desTop = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, 3.3), marbleMat);
    desTop.position.y = 1.24;
    const desSign = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 1.3, 0.16),
      make2FSign('🍰 DESSERT & CANDY TABLE 🍩🍫', '#f472b6', '#4a044e', '#fbcfe8')
    );
    desSign.position.set(0, 3.55, 0);
    dessertGroup.add(desBase, desTop, desSign);

    // Giant 3-Tier Flowing Chocolate Fountain in the center!
    const cfBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.35, 16), steelMat);
    cfBase.position.set(0, 1.49, 0);
    const cfTier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.32, 16), chocoMat);
    cfTier1.position.set(0, 1.82, 0);
    const cfTier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.32, 16), chocoMat);
    cfTier2.position.set(0, 2.14, 0);
    const cfTier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.32, 16), chocoMat);
    cfTier3.position.set(0, 2.46, 0);
    const cfTop = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), chocoMat);
    cfTop.position.set(0, 2.66, 0);
    dessertGroup.add(cfBase, cfTier1, cfTier2, cfTier3, cfTop);

    // 3-Tier Birthday & Strawberry Cream Cake on the left!
    [
      { r: 0.78, h: 0.44, y: 1.54, mat: creamMat },
      { r: 0.58, h: 0.38, y: 1.95, mat: pinkFrostMat },
      { r: 0.38, h: 0.32, y: 2.3, mat: creamMat },
    ].forEach((tier) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(tier.r, tier.r, tier.h, 16), tier.mat);
      m.position.set(-3.8, tier.y, -0.2);
      dessertGroup.add(m);
    });
    for (let c = 0; c < 4; c++) {
      const ang = (c / 4) * Math.PI * 2;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 6), goldFoilMat);
      candle.position.set(-3.8 + Math.cos(ang) * 0.2, 2.6, -0.2 + Math.sin(ang) * 0.2);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: '#facc15' }));
      flame.position.set(candle.position.x, 2.8, candle.position.z);
      dessertGroup.add(candle, flame);
    }

    // Donut Rack, Rainbow Cupcakes, Chocolate Cake & Ice Cream Cones across the Dessert Table!
    const donutCols = ['#ec4899', '#78350f', '#facc15', '#38bdf8', '#a855f7', '#fb7185'];
    for (let d = 0; d < 8; d++) {
      const dn = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.09, 10, 14),
        new THREE.MeshStandardMaterial({ color: donutCols[d % donutCols.length], roughness: 0.28 })
      );
      dn.rotation.x = Math.PI / 2;
      dn.position.set(-2.1 + (d % 4) * 0.52, 1.42 + Math.floor(d / 4) * 0.16, 0.55 - Math.floor(d / 4) * 0.9);
      dessertGroup.add(dn);
    }
    for (let c = 0; c < 8; c++) {
      const cx = 1.8 + (c % 4) * 0.65;
      const cz = -0.6 + Math.floor(c / 4) * 1.1;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.22, 10), bunMat);
      cup.position.set(cx, 1.43, cz);
      const swirl = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.26, 10),
        new THREE.MeshStandardMaterial({ color: donutCols[(c + 2) % donutCols.length], roughness: 0.3 })
      );
      swirl.position.set(cx, 1.66, cz);
      dessertGroup.add(cup, swirl);
    }
    // Giant Chocolate Bar Display Stack on Right of Dessert Table
    for (let b = 0; b < 6; b++) {
      const cb = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.42), b % 2 === 0 ? chocoMat : milkChocoMat);
      cb.position.set(4.55, 1.4 + b * 0.15, (b % 2 === 0 ? -0.35 : 0.45));
      cb.rotation.y = (b * 0.35);
      dessertGroup.add(cb);
    }
    // Hot Pepperoni Pizza Pies right on the Dessert Bar counter alongside the Cakes & Chocolate Fountain!
    [-1.4, 3.2].forEach((px) => {
      const dpCrust = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.08, 16), friesMat);
      dpCrust.position.set(px, 1.36, 0.92);
      const dpSauce = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 16), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 }));
      dpSauce.position.set(px, 1.41, 0.92);
      const dpCheese = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 16), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 }));
      dpCheese.position.set(px, 1.43, 0.92);
      dessertGroup.add(dpCrust, dpSauce, dpCheese);
    });
    // 5 Cozy Pink & Gold Dessert Bar Stools lined up along the front of the Dessert Bar!
    const desStoolMat = new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.38 });
    [-4.0, -2.0, 0.0, 2.0, 4.0].forEach((sx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.72, 10), goldFoilMat);
      leg.position.set(sx, 0.36, 2.35);
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.16, 14), desStoolMat);
      cushion.position.set(sx, 0.78, 2.35);
      dessertGroup.add(leg, cushion);
      this.chairs.push({
        pos: new THREE.Vector3(12.0 + sx, 6.24 + 0.86, -15.5 + 2.35),
        yaw: Math.PI,
        label: '🍕🍰 Dessert Bar Stool',
        activity: 'dessert',
        preferredFood: 'pizza',
      });
    });
    this.group.add(dessertGroup);

    // 3. 🪑🍕 EXTRA FULL DINING TABLES WITH CHAIRS & FEASTS ON THE 2ND FLOOR!
    [
      { x: -11.0, z: -5.5, chairCol: '#38bdf8' },
      { x: 0.5, z: 4.5, chairCol: '#a855f7' },
    ].forEach((cfg, tIdx) => {
      const tg = new THREE.Group();
      tg.position.set(cfg.x, 6.24, cfg.z);
      const top = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 3.2), woodDeck);
      top.position.y = 1.12;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.12, 2.4), darkMat);
      legL.position.set(-2.4, 0.56, 0);
      const legR = legL.clone();
      legR.position.x = 2.4;
      tg.add(top, legL, legR);

      const cMat = new THREE.MeshStandardMaterial({ color: cfg.chairCol, roughness: 0.55 });
      [
        [-1.6, 2.1],
        [1.6, 2.1],
        [-1.6, -2.1],
        [1.6, -2.1],
      ].forEach(([cx, cz]) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 0.9), cMat);
        seat.position.set(cx, 0.43, cz);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.92, 0.16), cMat);
        back.position.set(cx, 1.12, cz + (cz > 0 ? 0.38 : -0.38));
        tg.add(seat, back);
        this.chairs.push({
          pos: new THREE.Vector3(cfg.x + cx, 6.24 + 0.85, cfg.z + cz),
          yaw: cz > 0 ? Math.PI : 0,
          label: '🍽️ 2F Buffet Chair',
          activity: 'dessert',
          preferredFood: 'pizza',
        });
      });

      // Full feast on every table: Pizza + Burgers + Cake + Drinks + Golden Fries!
      const pCrust = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.7, 0.08, 16), friesMat);
      pCrust.position.set(-1.7, 1.27, 0.1);
      const pCheese = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.04, 16), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
      pCheese.position.set(-1.7, 1.32, 0.1);
      const bPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.06, 14), bowlMat);
      bPlate.position.set(0.0, 1.26, -0.2);
      const bSteak = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.55), steakMat);
      bSteak.position.set(0.0, 1.38, -0.2);
      const tCake = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.38, 14), tIdx % 2 === 0 ? pinkFrostMat : chocoMat);
      tCake.position.set(1.85, 1.42, 0.15);
      const tDrink1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 10), new THREE.MeshStandardMaterial({ color: '#38bdf8' }));
      tDrink1.position.set(-0.6, 1.41, 0.85);
      const tDrink2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 10), new THREE.MeshStandardMaterial({ color: '#f97316' }));
      tDrink2.position.set(0.8, 1.41, 0.85);
      tg.add(pCrust, pCheese, bPlate, bSteak, tCake, tDrink1, tDrink2);
      this.group.add(tg);
    });

    // 3B. 🍣🔄 INFINITE RANDOM CONVEYOR-BELT SUSHI TABLE (회전초밥 무한 랜덤 테이블 — Center 2F: x = 0, z = -9.5!)
    this.sushiBeltItems = [];
    this.sushiBeltCenter = { x: 0.0, y: 6.24, z: -9.5, halfStraight: 2.35, radius: 1.45 };
    const sushiBarGroup = new THREE.Group();
    sushiBarGroup.position.set(0.0, 6.24, -9.5);

    // Sleek Wooden & Marble Rounded-Rectangle Sushi Counter Base
    const sbCounterBase = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.06, 4.4), woodDeck);
    sbCounterBase.position.y = 0.53;
    const sbCounterTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 4.8), marbleMat);
    sbCounterTop.position.y = 1.12;
    const sbInnerIsland = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 1.55), darkMat);
    sbInnerIsland.position.y = 1.28;
    // Chef's Wooden Sushi Cutting Board, Soy Sauce, Wasabi & Green Tea on Center Island
    const cutBoard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.85), woodDeck);
    cutBoard.position.set(-0.6, 1.44, 0);
    const soyBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.34, 10), new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.2 }));
    soyBottle.position.set(0.75, 1.57, 0.25);
    const soyCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.09, 10), redFoilMat);
    soyCap.position.set(0.75, 1.76, 0.25);
    const teaPot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.35 }));
    teaPot.position.set(1.45, 1.58, -0.15);
    // Chef Kitchen Hatch Arch on the left end where infinite random sushi plates continuously emerge!
    const hatchArch = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 1.25), darkMat);
    hatchArch.position.set(-3.45, 1.72, 0);
    const hatchGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.14, 1.15),
      new THREE.MeshBasicMaterial({ color: '#facc15' })
    );
    hatchGlow.position.set(-3.45, 2.24, 0);

    // Animated Conveyor Belt Track Texture
    const beltC = document.createElement('canvas');
    beltC.width = 64;
    beltC.height = 128;
    const bCtx = beltC.getContext('2d');
    bCtx.fillStyle = '#1e293b';
    bCtx.fillRect(0, 0, 64, 128);
    for (let by = 0; by < 128; by += 16) {
      bCtx.fillStyle = '#334155';
      bCtx.fillRect(4, by, 56, 7);
      bCtx.fillStyle = '#475569';
      bCtx.fillRect(8, by + 2, 48, 2);
    }
    this.sushiBeltTex = new THREE.CanvasTexture(beltC);
    this.sushiBeltTex.wrapS = THREE.RepeatWrapping;
    this.sushiBeltTex.wrapT = THREE.RepeatWrapping;
    this.sushiBeltTex.repeat.set(1, 10);
    const beltMat = new THREE.MeshStandardMaterial({ map: this.sushiBeltTex, roughness: 0.45, metalness: 0.35 });

    // Conveyor Belt Track Segments (Top straight, Bottom straight, Left & Right curved rails!)
    const beltTop = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.09, 0.68), beltMat);
    beltTop.position.set(0, 1.22, -1.45);
    const beltBot = beltTop.clone();
    beltBot.position.z = 1.45;
    const beltCurveL = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.78, 18, 1, Math.PI / 2, Math.PI), beltMat);
    beltCurveL.rotation.x = -Math.PI / 2;
    beltCurveL.position.set(-2.35, 1.265, 0);
    const beltCurveR = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.78, 18, 1, -Math.PI / 2, Math.PI), beltMat);
    beltCurveR.rotation.x = -Math.PI / 2;
    beltCurveR.position.set(2.35, 1.265, 0);

    // Glowing Overhead Signboard
    const sushiSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.25, 0.16),
      make2FSign('🍣 INFINITE RANDOM SUSHI BELT 🍣', '#fb7185', '#0f172a', '#fef08a')
    );
    sushiSign.position.set(0, 3.65, 0);

    // 10 Cozy Rotating Sushi Bar Stools around the counter!
    const stoolMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });
    [
      [-3.0, 2.95], [-1.5, 2.95], [0, 2.95], [1.5, 2.95], [3.0, 2.95],
      [-3.0, -2.95], [-1.5, -2.95], [0, -2.95], [1.5, -2.95], [3.0, -2.95],
    ].forEach(([sx, sz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.72, 10), steelMat);
      leg.position.set(sx, 0.36, sz);
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.16, 14), stoolMat);
      cushion.position.set(sx, 0.78, sz);
      sushiBarGroup.add(leg, cushion);
      this.chairs.push({
        pos: new THREE.Vector3(sx, 6.24 + 0.86, -9.5 + sz),
        yaw: sz > 0 ? Math.PI : 0,
        label: '🍣 Sushi Belt Stool',
        activity: 'sushi',
        preferredFood: 'sushi',
      });
    });

    sushiBarGroup.add(
      sbCounterBase,
      sbCounterTop,
      sbInnerIsland,
      cutBoard,
      soyBottle,
      soyCap,
      teaPot,
      hatchArch,
      hatchGlow,
      beltTop,
      beltBot,
      beltCurveL,
      beltCurveR,
      sushiSign
    );

    // Shared Materials & Geometries for Infinite Random Sushi Plates!
    const sushiPlateCols = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f472b6', '#a855f7'];
    const sushiPlateMats = sushiPlateCols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.22, metalness: 0.15 }));
    const riceMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
    const noriMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 });
    const salmonMat = new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.3 });
    const tunaMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.28 });
    const tamagoMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4 });
    const shrimpMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.35 });
    const ikuraMat = new THREE.MeshStandardMaterial({ color: '#ff5500', emissive: '#ea580c', emissiveIntensity: 0.55, roughness: 0.2 });
    const avocadoMat = new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.5 });

    const plateGeo = new THREE.CylinderGeometry(0.3, 0.22, 0.055, 16);
    const riceGeo = new THREE.BoxGeometry(0.16, 0.1, 0.28);
    const fishGeo = new THREE.BoxGeometry(0.18, 0.06, 0.34);
    const strapGeo = new THREE.BoxGeometry(0.19, 0.165, 0.07);
    const makiGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.13, 12);
    const roeGeo = new THREE.SphereGeometry(0.045, 6, 6);

    const buildSushiVariant = (variantIdx) => {
      const vg = new THREE.Group();
      if (variantIdx === 0 || variantIdx === 1 || variantIdx === 2 || variantIdx === 3) {
        // Pair of Nigiri Sushi (Salmon / Tuna / Golden Tamago Egg / Shrimp Ebi)
        const topMat = variantIdx === 0 ? salmonMat : variantIdx === 1 ? tunaMat : variantIdx === 2 ? tamagoMat : shrimpMat;
        [-0.12, 0.12].forEach((ox) => {
          const r = new THREE.Mesh(riceGeo, riceMat);
          r.position.set(ox, 0.08, 0);
          const f = new THREE.Mesh(fishGeo, topMat);
          f.position.set(ox, 0.14, 0);
          vg.add(r, f);
          if (variantIdx === 2) {
            const strap = new THREE.Mesh(strapGeo, noriMat);
            strap.position.set(ox, 0.11, 0);
            vg.add(strap);
          }
        });
      } else if (variantIdx === 4) {
        // Pair of Ikura Salmon Roe Gunkan Boats
        [-0.12, 0.12].forEach((ox) => {
          const cup = new THREE.Mesh(makiGeo, noriMat);
          cup.position.set(ox, 0.1, 0);
          vg.add(cup);
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2;
            const roe = new THREE.Mesh(roeGeo, ikuraMat);
            roe.position.set(ox + Math.cos(a) * 0.045, 0.175, Math.sin(a) * 0.045);
            vg.add(roe);
          }
        });
      } else if (variantIdx === 5) {
        // 3-Piece Salmon & Avocado Maki Rolls
        [
          [-0.12, -0.08],
          [0.12, -0.08],
          [0, 0.12],
        ].forEach(([mx, mz]) => {
          const wrap = new THREE.Mesh(makiGeo, noriMat);
          wrap.position.set(mx, 0.095, mz);
          const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.135, 10), riceMat);
          fill.position.set(mx, 0.096, mz);
          const core = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.145, 8), avocadoMat);
          core.position.set(mx, 0.098, mz);
          vg.add(wrap, fill, core);
        });
      } else {
        // VIP Gold-Leaf Deluxe Tuna & Salmon Platter!
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.32), riceMat);
        r.position.set(0, 0.085, 0);
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), salmonMat);
        f.position.set(0, 0.155, 0);
        const goldLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.16), goldFoilMat);
        goldLeaf.position.set(0, 0.2, 0);
        vg.add(r, f, goldLeaf);
      }
      return vg;
    };

    // Spawn 20 Sushi Plates continuously gliding around the Infinite Conveyor Belt!
    // Each plate holds all 7 3D sushi variants pre-built and randomly switches variant & plate color EVERY lap!
    const NUM_BELT_PLATES = 20;
    for (let i = 0; i < NUM_BELT_PLATES; i++) {
      const pg = new THREE.Group();
      const plateMesh = new THREE.Mesh(plateGeo, sushiPlateMats[Math.floor(Math.random() * sushiPlateMats.length)]);
      plateMesh.position.y = 0.028;
      pg.add(plateMesh);
      const variants = [];
      for (let v = 0; v < 7; v++) {
        const vm = buildSushiVariant(v);
        vm.visible = false;
        pg.add(vm);
        variants.push(vm);
      }
      const startVariant = Math.floor(Math.random() * variants.length);
      variants[startVariant].visible = true;
      sushiBarGroup.add(pg);
      this.sushiBeltItems.push({
        group: pg,
        plateMesh,
        plateMats: sushiPlateMats,
        variants,
        activeVariant: startVariant,
        u: i / NUM_BELT_PLATES,
      });
    }
    this.group.add(sushiBarGroup);

    // 4. 🍫🍬🍭 CHOCOLATE BARS & COLORFUL CANDIES SCATTERED ALL OVER THE 2ND FLOOR!
    const chocoBarGeo = new THREE.BoxGeometry(0.72, 0.12, 0.36);
    const wrapperGeo = new THREE.BoxGeometry(0.44, 0.135, 0.38);
    const candyBodyGeo = new THREE.SphereGeometry(0.19, 10, 8);
    const candyTwistGeo = new THREE.ConeGeometry(0.13, 0.22, 6);
    const loliStickGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6);
    const loliHeadGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.09, 14);
    const f2Dummy = new THREE.Object3D();

    // 260 3D Chocolate Bars (chocolate block + shiny gold/red wrapper!) piled & scattered across 2F floor
    const chocoInst = new THREE.InstancedMesh(chocoBarGeo, chocoMat, 260);
    const wrapGoldInst = new THREE.InstancedMesh(wrapperGeo, goldFoilMat, 130);
    const wrapRedInst = new THREE.InstancedMesh(wrapperGeo, redFoilMat, 130);
    let gWrapIdx = 0;
    let rWrapIdx = 0;
    for (let i = 0; i < 260; i++) {
      let cx = Math.sin(i * 13.3 + 0.5) * 20.6;
      let cz = -21.2 + ((i * 6.3) % 30.8);
      // Keep elevator pad (-7.2, 6.2) clear
      if (Math.hypot(cx + 7.2, cz - 6.2) < 3.4) cx += 6.5;
      const rotY = (i * 1.17) % Math.PI;
      const stackY = 6.31 + (i % 4 === 0 ? 0.13 : 0);
      f2Dummy.position.set(cx, stackY, cz);
      f2Dummy.rotation.set(0, rotY, 0);
      f2Dummy.scale.setScalar(0.95 + (i % 3) * 0.18);
      f2Dummy.updateMatrix();
      chocoInst.setMatrixAt(i, f2Dummy.matrix);

      // Offset shiny wrapper on one half of each chocolate bar
      f2Dummy.position.set(cx + Math.cos(rotY) * 0.14, stackY + 0.002, cz - Math.sin(rotY) * 0.14);
      f2Dummy.updateMatrix();
      if (i % 2 === 0 && gWrapIdx < 130) {
        wrapGoldInst.setMatrixAt(gWrapIdx++, f2Dummy.matrix);
      } else if (rWrapIdx < 130) {
        wrapRedInst.setMatrixAt(rWrapIdx++, f2Dummy.matrix);
      }
    }
    chocoInst.instanceMatrix.needsUpdate = true;
    wrapGoldInst.instanceMatrix.needsUpdate = true;
    wrapRedInst.instanceMatrix.needsUpdate = true;
    this.group.add(chocoInst, wrapGoldInst, wrapRedInst);

    // 540 Bright Colorful Wrapped Candies (6 rainbow colors x 90 each!) filling the entire 2F floor!
    const candyPalette = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f472b6', '#a855f7'];
    candyPalette.forEach((hex, cIdx) => {
      const cMat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.36,
        roughness: 0.22,
      });
      const bodyInst = new THREE.InstancedMesh(candyBodyGeo, cMat, 90);
      const twistLInst = new THREE.InstancedMesh(candyTwistGeo, cMat, 90);
      const twistRInst = new THREE.InstancedMesh(candyTwistGeo, cMat, 90);
      for (let i = 0; i < 90; i++) {
        const seed = cIdx * 97 + i;
        let x = Math.cos(seed * 9.7 + 0.8) * 21.0;
        let z = -21.8 + ((seed * 5.3) % 31.8);
        if (Math.hypot(x + 7.2, z - 6.2) < 3.4) x += 6.0;
        const rotY = (seed * 0.85) % Math.PI;
        const sc = 0.88 + (i % 4) * 0.2;
        const cy = 6.34 + (i % 5 === 0 ? 0.18 : 0);
        f2Dummy.position.set(x, cy, z);
        f2Dummy.rotation.set(0, rotY, 0);
        f2Dummy.scale.set(1.25 * sc, 0.85 * sc, 0.9 * sc);
        f2Dummy.updateMatrix();
        bodyInst.setMatrixAt(i, f2Dummy.matrix);

        f2Dummy.position.set(x + Math.cos(rotY) * 0.27 * sc, cy, z - Math.sin(rotY) * 0.27 * sc);
        f2Dummy.rotation.set(0, rotY, Math.PI / 2);
        f2Dummy.scale.setScalar(sc);
        f2Dummy.updateMatrix();
        twistLInst.setMatrixAt(i, f2Dummy.matrix);

        f2Dummy.position.set(x - Math.cos(rotY) * 0.27 * sc, cy, z + Math.sin(rotY) * 0.27 * sc);
        f2Dummy.rotation.set(0, rotY, -Math.PI / 2);
        f2Dummy.updateMatrix();
        twistRInst.setMatrixAt(i, f2Dummy.matrix);
      }
      bodyInst.instanceMatrix.needsUpdate = true;
      twistLInst.instanceMatrix.needsUpdate = true;
      twistRInst.instanceMatrix.needsUpdate = true;
      this.group.add(bodyInst, twistLInst, twistRInst);
    });

    // 140 Giant Colorful Swirl Lollipops + 160 Sparkling Candy Jawbreakers carpeted all across 2F!
    const loliStickInst = new THREE.InstancedMesh(loliStickGeo, bowlMat, 140);
    const loliHeadInst = new THREE.InstancedMesh(loliHeadGeo, pinkFrostMat, 140);
    for (let i = 0; i < 140; i++) {
      let lx = Math.sin(i * 19.3 + 2.1) * 20.6;
      let lz = -21.2 + ((i * 7.1) % 30.8);
      if (Math.hypot(lx + 7.2, lz - 6.2) < 3.4) lx += 5.5;
      const rotY = (i * 1.3) % Math.PI;
      f2Dummy.position.set(lx, 6.28, lz);
      f2Dummy.rotation.set(Math.PI / 2, 0, rotY);
      f2Dummy.scale.setScalar(1.15);
      f2Dummy.updateMatrix();
      loliStickInst.setMatrixAt(i, f2Dummy.matrix);

      f2Dummy.position.set(lx - Math.sin(rotY) * 0.38, 6.31, lz + Math.cos(rotY) * 0.38);
      f2Dummy.rotation.set(0, rotY, 0);
      f2Dummy.scale.setScalar(1.22);
      f2Dummy.updateMatrix();
      loliHeadInst.setMatrixAt(i, f2Dummy.matrix);
    }
    loliStickInst.instanceMatrix.needsUpdate = true;
    loliHeadInst.instanceMatrix.needsUpdate = true;
    this.group.add(loliStickInst, loliHeadInst);

    const jawbreakerGeo = new THREE.SphereGeometry(0.22, 10, 8);
    ['#38bdf8', '#facc15', '#f472b6', '#22c55e'].forEach((jCol, jIdx) => {
      const jMat = new THREE.MeshStandardMaterial({ color: jCol, emissive: jCol, emissiveIntensity: 0.4, roughness: 0.15 });
      const jInst = new THREE.InstancedMesh(jawbreakerGeo, jMat, 40);
      for (let i = 0; i < 40; i++) {
        const s = jIdx * 53 + i;
        let jx = Math.sin(s * 11.1 + 1.4) * 20.8;
        let jz = -21.5 + ((s * 6.7) % 31.2);
        if (Math.hypot(jx + 7.2, jz - 6.2) < 3.4) jx += 5.8;
        const sc = 0.8 + (i % 4) * 0.22;
        f2Dummy.position.set(jx, 6.26 + 0.2 * sc, jz);
        f2Dummy.rotation.set(0, 0, 0);
        f2Dummy.scale.setScalar(sc);
        f2Dummy.updateMatrix();
        jInst.setMatrixAt(i, f2Dummy.matrix);
      }
      jInst.instanceMatrix.needsUpdate = true;
      this.group.add(jInst);
    });

    // 🌅 SCENIC 2ND-FLOOR BALCONY TERRACE OVERLOOKING THE BACKYARD SWIMMING POOL!
    const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(61, 0.55, 13.5), woodDeck);
    balconyFloor.position.set(0, 6.0, -30.5);
    [-29.5, -21, 0, 22, 29.5].forEach((bx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.7, 6.0, 0.7), wallMat);
      col.position.set(bx, 3.0, -36.5);
      this.group.add(col);
    });
    const railBack = new THREE.Mesh(new THREE.BoxGeometry(61, 1.25, 0.14), glassRail);
    railBack.position.set(0, 6.9, -37.1);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 13.2), glassRail);
    railL.position.set(-30.4, 6.9, -30.5);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 13.2), glassRail);
    railR.position.set(30.4, 6.9, -30.5);
    [-12, -4, 4, 12].forEach((cx) => {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 3.6), new THREE.MeshStandardMaterial({ color: '#38bdf8' }));
      chair.position.set(cx, 6.6, -31.5);
      this.group.add(chair);
      this.chairs.push({ pos: new THREE.Vector3(cx, 6.95, -31.5), yaw: Math.PI, label: '🌅 Balcony Lounger' });
    });
    const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 8), wallMat);
    umbPole.position.set(0, 8.0, -31.5);
    const umbTop = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.2, 12), new THREE.MeshStandardMaterial({ color: '#f97316' }));
    umbTop.position.set(0, 9.8, -31.5);

    // Right-Side Moving 3D Escalator (1F -> 2F Balcony) + Left-Side Moving 3D Escalator (2F -> 3F)!
    const escCanvas = document.createElement('canvas');
    escCanvas.width = 256;
    escCanvas.height = 512;
    const ectx2 = escCanvas.getContext('2d');
    ectx2.fillStyle = '#334155';
    ectx2.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 32) {
      ectx2.fillStyle = '#1e293b';
      ectx2.fillRect(14, y, 228, 12);
      ectx2.fillStyle = '#94a3b8';
      ectx2.fillRect(14, y + 12, 228, 14);
      ectx2.fillStyle = '#facc15';
      ectx2.fillRect(6, y, 10, 30);
      ectx2.fillRect(240, y, 10, 30);
    }
    this.escalatorTex = new THREE.CanvasTexture(escCanvas);
    this.escalatorTex.wrapS = THREE.RepeatWrapping;
    this.escalatorTex.wrapT = THREE.RepeatWrapping;
    this.escalatorTex.repeat.set(1, 3);

    const escStepMat = new THREE.MeshStandardMaterial({ map: this.escalatorTex, metalness: 0.65, roughness: 0.35 });
    const handrailMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 });
    const escGlowMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.0 });

    const buildEscalator = (x, y, z, rotX) => {
      const eg = new THREE.Group();
      eg.position.set(x, y, z);
      eg.rotation.x = rotX;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.55, 20.5), escStepMat);
      eg.add(deck);
      [-3.1, 3.1].forEach((sx) => {
        const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 20.5), glassRail);
        glassSide.position.set(sx, 0.9, 0);
        const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 20.8), handrailMat);
        railTop.position.set(sx, 1.62, 0);
        const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 20.4), escGlowMat);
        ledStrip.position.set(sx * 0.94, 0.36, 0);
        eg.add(glassSide, railTop, ledStrip);
      });
      this.group.add(eg);
    };
    buildEscalator(27, 3.18, -24.2, 0.315);   // 1F -> 2F Balcony Escalator!
    buildEscalator(-27, 9.18, -23.5, -0.315); // 2F -> 3F Treasure Room Escalator!
    buildEscalator(27, 15.18, -23.5, 0.315);  // 3F -> 4F Treasure Factory Escalator!

    // 🛡️ 3F East Boarding Landing + 4F North-East Arrival Bridge connecting the 3F -> 4F Escalator straight into the 4F Factory!
    const land3East = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.55, 13.0), floor3Mat);
    land3East.position.set(26.8, 12.0, -9.0);
    const land3EastRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 13.0), glassRail);
    land3EastRail.position.set(31.1, 13.0, -9.0);
    const land4Bridge = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.55, 14.0), floor3Mat);
    land4Bridge.position.set(20.6, 18.0, -29.5);
    const land4BackRail = new THREE.Mesh(new THREE.BoxGeometry(21.2, 1.45, 0.18), glassRail);
    land4BackRail.position.set(20.6, 19.0, -36.4);
    const land4RightRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 14.0), glassRail);
    land4RightRail.position.set(31.1, 19.0, -29.5);
    const esc4Sign = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 1.2, 0.16),
      make2FSign('⬆️ 4F TREASURE FACTORY 🏭', '#10b981', '#0f172a', '#fef08a')
    );
    esc4Sign.position.set(27, 16.4, -14.2);
    this.group.add(land3East, land3EastRail, land4Bridge, land4BackRail, land4RightRail, esc4Sign);

    // 🔐 ESCALATOR SECURITY DOUBLE-DOOR WITH KEYPAD (PASSWORD: 0000, CONTINUOUS BEEP ALARM ON WRONG CODE!)
    this.escDoorPos = new THREE.Vector3(27, 0.22, -13.6);
    this.escDoorOpen = false;
    this.escDoorAlarm = false;
    const escFrameGroup = new THREE.Group();
    escFrameGroup.position.set(27, 0.22, -14.2);

    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.25 });
    const doorGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.68,
      roughness: 0.12,
    });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), frameMat);
    postL.position.set(-3.3, 2.3, 0);
    const postR = postL.clone();
    postR.position.x = 3.3;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.55, 0.55), frameMat);
    topBar.position.set(0, 4.55, 0);

    // Sliding Armored Glass Security Doors!
    this.escDoorL = new THREE.Mesh(new THREE.BoxGeometry(3.15, 4.1, 0.18), doorGlassMat);
    this.escDoorL.position.set(-1.58, 2.1, 0);
    this.escDoorR = new THREE.Mesh(new THREE.BoxGeometry(3.15, 4.1, 0.18), doorGlassMat);
    this.escDoorR.position.set(1.58, 2.1, 0);

    // Keypad Panel + Red/Green Security Alarm Siren Beacon!
    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.16), frameMat);
    keypad.position.set(3.35, 1.55, 0.28);
    this.escAlarmMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.5 });
    const alarmLamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), this.escAlarmMat);
    alarmLamp.position.set(0, 5.05, 0.2);
    this.escAlarmLight = new THREE.PointLight('#ef4444', 6, 16);
    this.escAlarmLight.position.set(0, 5.2, 0.8);

    const esC = document.createElement('canvas');
    esC.width = 512;
    esC.height = 112;
    const esCtx = esC.getContext('2d');
    esCtx.fillStyle = '#0f172a';
    esCtx.fillRect(0, 0, 512, 112);
    esCtx.strokeStyle = '#ef4444';
    esCtx.lineWidth = 8;
    esCtx.strokeRect(5, 5, 502, 102);
    esCtx.fillStyle = '#fef08a';
    esCtx.font = '900 36px sans-serif';
    esCtx.textAlign = 'center';
    esCtx.textBaseline = 'middle';
    esCtx.fillText('🔐 에스컬레이터 보안문', 256, 56);
    const escSign = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.1, 0.16),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(esC) })
    );
    escSign.position.set(0, 4.55, 0.36);

    escFrameGroup.add(postL, postR, topBar, this.escDoorL, this.escDoorR, keypad, alarmLamp, this.escAlarmLight, escSign);
    this.group.add(escFrameGroup);

    this.group.add(balconyFloor, railBack, railL, railR, umbPole, umbTop);

    // ==================== 3RD FLOOR (y = 12.0): PENTHOUSE SKY LOUNGE & ROOF! ====================
    const floor3 = new THREE.Mesh(new THREE.BoxGeometry(47.2, 0.48, 36.8), floor3Mat);
    floor3.position.set(0, 12.0, -6);
    // 3F Right wall leaves an open doorway (z: -15..-2.5) straight onto the 3F -> 4F Moving Escalator!
    const w3R = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.8, 15.0), wallMat);
    w3R.position.set(22.8, 15.1, 4.3);
    const w3RBack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.8, 9.0), wallMat);
    w3RBack.position.set(22.8, 15.1, -19.5);
    this.group.add(w3RBack);
    const w3Front = new THREE.Mesh(new THREE.BoxGeometry(46, 5.8, 0.4), glassRail);
    w3Front.position.set(0, 15.1, 11.8);
    const w3Back = new THREE.Mesh(new THREE.BoxGeometry(46, 5.8, 0.4), glassRail);
    w3Back.position.set(0, 15.1, -23.8);
    // 3F Left wall leaves open entrance from the 2F->3F Escalator Safety Landing Deck (z: -16..-2)!
    const w3LFront = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.8, 15), wallMat);
    w3LFront.position.set(-22.8, 15.1, 4.3);

    // 🛡️ 3F ESCALATOR TOP SAFETY LANDING PLATFORM & GLASS GUARDRAILS (추락 방지 안전판!)
    const landing3F = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.55, 13.0), floor3Mat);
    landing3F.position.set(-26.8, 12.0, -9.0);
    const landTrim = new THREE.Mesh(
      new THREE.BoxGeometry(8.9, 0.14, 13.1),
      new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.45 })
    );
    landTrim.position.set(-26.8, 12.26, -9.0);
    const landRailOuter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 13.0), glassRail);
    landRailOuter.position.set(-31.1, 13.0, -9.0);
    const landRailFront = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.45, 0.18), glassRail);
    landRailFront.position.set(-26.8, 13.0, -2.55);
    // Support pillar down to ground under the 3F safety platform
    const landPillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 12.0, 0.85), wallMat);
    landPillar.position.set(-30.6, 6.0, -3.0);
    this.group.add(landing3F, landTrim, landRailOuter, landRailFront, landPillar);

    // 🔐 3F TREASURE ROOM ENTRANCE SECURITY DOUBLE-DOOR (PASSWORD: 0000 + CONTINUOUS BEEP ALARM!)
    this.door3FPos = new THREE.Vector3(-24.0, 12.22, -9.2);
    this.door3FOpen = false;
    this.door3FAlarm = false;
    const d3Group = new THREE.Group();
    d3Group.position.set(-22.8, 12.22, -9.2);
    d3Group.rotation.y = Math.PI / 2;

    const d3FrameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.25 });
    const d3GlassMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.7,
      roughness: 0.12,
    });
    const d3PostL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.4, 0.5), d3FrameMat);
    d3PostL.position.set(-6.0, 2.7, 0);
    const d3PostR = d3PostL.clone();
    d3PostR.position.x = 6.0;
    const d3TopBar = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.65, 0.6), d3FrameMat);
    d3TopBar.position.set(0, 5.3, 0);

    // Dual Sliding Armored Glass Doors sealing the 3F entrance cleanly!
    this.door3FL = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.9, 0.22), d3GlassMat);
    this.door3FL.position.set(-2.9, 2.45, 0);
    this.door3FR = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.9, 0.22), d3GlassMat);
    this.door3FR.position.set(2.9, 2.45, 0);

    const d3Keypad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.78, 0.18), d3FrameMat);
    d3Keypad.position.set(5.9, 1.65, -0.35);
    this.door3FAlarmMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.5 });
    const d3Lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), this.door3FAlarmMat);
    d3Lamp.position.set(0, 5.8, -0.2);
    this.door3FAlarmLight = new THREE.PointLight('#ef4444', 6, 18);
    this.door3FAlarmLight.position.set(0, 5.8, -0.9);

    const d3c = document.createElement('canvas');
    d3c.width = 512;
    d3c.height = 112;
    const d3ctx = d3c.getContext('2d');
    d3ctx.fillStyle = '#0f172a';
    d3ctx.fillRect(0, 0, 512, 112);
    d3ctx.strokeStyle = '#facc15';
    d3ctx.lineWidth = 8;
    d3ctx.strokeRect(5, 5, 502, 102);
    d3ctx.fillStyle = '#fef08a';
    d3ctx.font = '900 36px sans-serif';
    d3ctx.textAlign = 'center';
    d3ctx.textBaseline = 'middle';
    d3ctx.fillText('🔐 3층 보물실 보안문', 256, 56);
    const d3Sign = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 1.15, 0.18),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(d3c) })
    );
    d3Sign.position.set(0, 5.25, -0.4);
    d3Sign.rotation.y = Math.PI;

    d3Group.add(d3PostL, d3PostR, d3TopBar, this.door3FL, this.door3FR, d3Keypad, d3Lamp, this.door3FAlarmLight, d3Sign);
    this.group.add(d3Group);

    // 3F TREASURE VAULT & TACTICAL GUN CRATE ROOM (금괴 · 다이아몬드 · 보석 · 돈다발 · 대형 금고 · 총기 상자!)
    const l3 = new THREE.PointLight('#fef08a', 68, 48, 1.15);
    l3.position.set(0, 17.2, -6);
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.55,
      metalness: 0.94,
      roughness: 0.14,
    });
    const cashMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.7 });
    const vaultSteel = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.86, roughness: 0.25 });
    const crateWood = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 });
    const gunMetal = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.85, roughness: 0.25 });

    // 1. 🔐 GIANT STEEL BANK SAFE VAULT WITH HINGED SWINGING DOOR (PASSWORD: 9999!)
    this.vaultPos = new THREE.Vector3(0, 12.22, -16.2);
    this.vaultOpen = false;
    const vault = new THREE.Group();
    vault.position.set(0, 12.25, -19.5);
    const vBody = new THREE.Mesh(new THREE.BoxGeometry(6.2, 5.0, 4.4), vaultSteel);
    vBody.position.y = 2.5;
    // Glowing Hidden Jackpot Diamond & Gold Stack inside the openable vault!
    const innerGold = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 2.0), goldMat);
    innerGold.position.set(0, 1.0, 1.1);
    const innerDia = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.2 })
    );
    innerDia.position.set(0, 2.5, 1.1);
    // Hinged Safe Door Pivot on the left edge!
    this.vaultDoorPivot = new THREE.Group();
    this.vaultDoorPivot.position.set(-2.2, 2.3, 2.25);
    const vDoor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.0, 0.4), darkMat);
    vDoor.position.set(2.2, 0, 0);
    const vWheel = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 10, 20), goldMat);
    vWheel.position.set(2.6, 0, 0.3);
    this.vaultDoorPivot.add(vDoor, vWheel);
    vault.add(vBody, innerGold, innerDia, this.vaultDoorPivot);

    // 2. 🏆 GLEAMING PYRAMIDS OF 3D GOLD BARS (Left & Right of the Vault!)
    [-11, 11].forEach((gx) => {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3 - row; col++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 2.2), goldMat);
          bar.position.set(gx + (col - (2 - row) * 0.5) * 1.25, 12.5 + row * 0.5, -16);
          this.group.add(bar);
        }
      }
    });

    // 3. 💎 GIANT GLOWING DIAMONDS, RUBIES, EMERALDS & SAPPHIRES ON DISPLAY PEDESTALS!
    [
      { x: -12, z: -4, col: '#38bdf8' }, // Giant Cyan Diamond!
      { x: -5, z: -8, col: '#ef4444' },  // Ruby!
      { x: 5, z: -8, col: '#22c55e' },   // Emerald!
      { x: 12, z: -4, col: '#a855f7' },  // Amethyst!
    ].forEach((gem) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 1.6, 12), darkMat);
      ped.position.set(gem.x, 13.0, gem.z);
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.95, 0),
        new THREE.MeshStandardMaterial({
          color: gem.col,
          emissive: gem.col,
          emissiveIntensity: 1.15,
          metalness: 0.4,
          roughness: 0.1,
        })
      );
      crystal.position.set(gem.x, 14.7, gem.z);
      this.group.add(ped, crystal);
    });

    // 4. 💵 STACKS OF GREEN CASH BUNDLES ON TREASURE TABLE + MASSIVE SPILLED GOLD & MONEY ALL OVER THE 3F FLOOR!
    const cashTbl = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.2, 3.2), woodDeck);
    cashTbl.position.set(13, 12.85, 3.5);
    for (let i = 0; i < 12; i++) {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35 + (i % 3) * 0.18, 0.55), cashMat);
      stack.position.set(10.2 + (i % 4) * 1.6, 13.62 + Math.floor(i / 4) * 0.22, 2.5 + Math.floor(i / 4) * 0.9);
      this.group.add(stack);
    }

    // 🪙💵💎 MASSIVE BILLIONAIRE TREASURE CARPET: HUNDREDS OF GOLD COINS, $100 DOLLAR BILLS, MONEY STACKS & SPARKLING DIAMONDS ALL OVER THE 3F FLOOR!
    const dollarCanvas = document.createElement('canvas');
    dollarCanvas.width = 128;
    dollarCanvas.height = 64;
    const dCtx = dollarCanvas.getContext('2d');
    dCtx.fillStyle = '#22c55e';
    dCtx.fillRect(0, 0, 128, 64);
    dCtx.strokeStyle = '#14532d';
    dCtx.lineWidth = 6;
    dCtx.strokeRect(4, 4, 120, 56);
    dCtx.fillStyle = '#dcfce7';
    dCtx.fillRect(14, 12, 100, 40);
    dCtx.fillStyle = '#15803d';
    dCtx.font = 'bold 28px sans-serif';
    dCtx.textAlign = 'center';
    dCtx.textBaseline = 'middle';
    dCtx.fillText('$100', 64, 33);
    const dollarTex = new THREE.CanvasTexture(dollarCanvas);
    const dollarBillMat = new THREE.MeshStandardMaterial({ map: dollarTex, roughness: 0.55 });
    const cashBandMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4 });
    const cashLightMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65 });

    const spilledBarGeo = new THREE.BoxGeometry(0.75, 0.26, 1.35);
    const spilledCoinGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.09, 14);
    const spilledBillGeo = new THREE.BoxGeometry(0.84, 0.05, 0.44);
    const spilledBundleGeo = new THREE.BoxGeometry(0.92, 0.28, 0.5);
    const floorDiamondGeo = new THREE.OctahedronGeometry(0.42, 0);
    const dummy = new THREE.Object3D();

    // 0) 🏔️ MASSIVE CLIMBABLE OVERFLOWING TREASURE MOUNDS (Walk right up on top of the gold & cash hills on 3F!)
    const moundGeo = new THREE.SphereGeometry(1, 14, 10);
    this.treasureMounds = [
      { x: 0, z: -15.5, rx: 6.2, ry: 2.3, rz: 4.2, mat: goldMat },
      { x: -13.5, z: -13.0, rx: 5.4, ry: 2.6, rz: 5.0, mat: goldMat },
      { x: 13.5, z: -13.0, rx: 5.6, ry: 2.8, rz: 5.2, mat: goldMat },
      { x: -12.0, z: -1.5, rx: 4.8, ry: 2.0, rz: 4.6, mat: cashLightMat },
      { x: 12.5, z: -1.0, rx: 5.0, ry: 2.2, rz: 4.5, mat: dollarBillMat },
      { x: 0, z: 4.0, rx: 6.4, ry: 1.75, rz: 3.8, mat: goldMat },
    ];
    this.treasureMounds.forEach((m) => {
      const hill = new THREE.Mesh(moundGeo, m.mat);
      hill.scale.set(m.rx, m.ry, m.rz);
      hill.position.set(m.x, 12.15, m.z);
      this.group.add(hill);
    });

    // Save shared treasure geometries & materials for LIVE Door-Triggered Treasure Overflow Avalanches!
    this._overflowAssets = {
      barGeo: spilledBarGeo,
      coinGeo: spilledCoinGeo,
      bundleGeo: spilledBundleGeo,
      billGeo: spilledBillGeo,
      diaGeo: floorDiamondGeo,
      goldMat,
      dollarBillMat,
      cashLightMat,
      diaCyanMat: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 1.55,
        metalness: 0.35,
        roughness: 0.08,
      }),
    };
    this._overflowPieces = [];
    this._door3FOverflowTriggered = false;
    this._vaultOverflowTriggered = false;

    // 1) 540 GROUNDED 3D Gold Bars (strictly resting on the 3F floor or solidly stacked from layer 0 — ZERO floating!)
    const barInst = new THREE.InstancedMesh(spilledBarGeo, goldMat, 540);
    for (let i = 0; i < 540; i++) {
      const isPile = i >= 220;
      const pileIdx = Math.floor((i - 220) / 8);
      const pileLayer = (i - 220) % 8;
      let fx, fz, fy;
      if (isPile) {
        fx = Math.sin(pileIdx * 8.9 + 0.7) * 19.6 + ((pileLayer % 2) - 0.5) * 0.42;
        fz = -16.2 + ((pileIdx * 5.1) % 25.0);
        fy = 12.37 + Math.floor(pileLayer / 2) * 0.26;
      } else {
        fx = Math.sin(i * 11.7 + 0.4) * 20.8;
        fz = -17.0 + ((i * 7.3) % 26.8);
        fy = 12.37; // Flat directly on the 3F floor!
      }
      dummy.position.set(fx, fy, fz);
      dummy.rotation.set(0, (i * 1.3) % Math.PI, 0);
      dummy.scale.setScalar(isPile ? 1.18 : 1.08);
      dummy.updateMatrix();
      barInst.setMatrixAt(i, dummy.matrix);
    }
    barInst.instanceMatrix.needsUpdate = true;
    this.group.add(barInst);

    // 2) 1,350 GROUNDED Gleaming 3D Gold Coins (flat on 3F floor + solid vertical coin stacks — ZERO floating!)
    const coinInst = new THREE.InstancedMesh(spilledCoinGeo, goldMat, 1350);
    for (let i = 0; i < 1350; i++) {
      const isStack = i >= 650;
      const stackIdx = Math.floor((i - 650) / 10);
      const stackLayer = (i - 650) % 10;
      let cx, cz, cy;
      if (isStack) {
        cx = Math.cos(stackIdx * 7.7 + 0.5) * 20.2;
        cz = -16.8 + ((stackIdx * 3.9) % 26.2);
        cy = 12.29 + stackLayer * 0.092;
      } else {
        cx = Math.cos(i * 9.1 + 1.2) * 21.4;
        cz = -17.5 + ((i * 5.3) % 27.8);
        cy = 12.29; // Flat directly on the 3F floor!
      }
      dummy.position.set(cx, cy, cz);
      dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
      dummy.scale.setScalar(isStack ? 1.22 : 1.0 + (i % 4) * 0.14);
      dummy.updateMatrix();
      coinInst.setMatrixAt(i, dummy.matrix);
    }
    coinInst.instanceMatrix.needsUpdate = true;
    this.group.add(coinInst);

    // 3) 880 GROUNDED Crisp $100 Green Dollar Bills resting directly on the 3F floor (ZERO floating!)
    const billInst = new THREE.InstancedMesh(spilledBillGeo, dollarBillMat, 880);
    for (let i = 0; i < 880; i++) {
      const mx = Math.sin(i * 15.3 + 2.1) * 21.4;
      const mz = -17.5 + ((i * 6.1) % 27.8);
      dummy.position.set(mx, 12.272 + (i % 3) * 0.008, mz);
      dummy.rotation.set(0, (i * 0.95) % Math.PI, 0);
      dummy.scale.setScalar(1.06 + (i % 3) * 0.14);
      dummy.updateMatrix();
      billInst.setMatrixAt(i, dummy.matrix);
    }
    billInst.instanceMatrix.needsUpdate = true;
    this.group.add(billInst);

    // 4) 580 GROUNDED Thick Banded Cash Money Bundles & Solid Cash Towers resting directly on the 3F floor (ZERO floating!)
    const bundleInst = new THREE.InstancedMesh(spilledBundleGeo, dollarBillMat, 580);
    const bandInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.3, 0.52), cashBandMat, 580);
    for (let i = 0; i < 580; i++) {
      const isTower = i >= 220;
      const towerIdx = Math.floor((i - 220) / 8);
      const towerLayer = (i - 220) % 8;
      let bx, bz, layerY, rotY;
      if (isTower) {
        bx = Math.cos(towerIdx * 11.3 + 0.4) * 20.0;
        bz = -16.4 + ((towerIdx * 4.1) % 25.8);
        layerY = 12.38 + towerLayer * 0.28;
        rotY = (towerIdx * 0.9 + towerLayer * 0.05) % Math.PI;
      } else {
        bx = Math.cos(i * 13.7 + 0.9) * 21.0;
        bz = -17.0 + ((i * 5.3) % 26.8);
        layerY = 12.38; // Flat directly on the 3F floor!
        rotY = (i * 1.15) % Math.PI;
      }
      dummy.position.set(bx, layerY, bz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1.12, 1.0, 1.12);
      dummy.updateMatrix();
      bundleInst.setMatrixAt(i, dummy.matrix);
      bandInst.setMatrixAt(i, dummy.matrix);
    }
    bundleInst.instanceMatrix.needsUpdate = true;
    bandInst.instanceMatrix.needsUpdate = true;
    this.group.add(bundleInst, bandInst);

    // 5) 280 GROUNDED Sparkling Glowing 3D Diamonds sitting cleanly on the 3F floor (ZERO floating!)
    const diaCyanMat = this._overflowAssets.diaCyanMat;
    const diaWhiteMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#7dd3fc',
      emissiveIntensity: 1.45,
      metalness: 0.4,
      roughness: 0.05,
    });
    const diaPinkMat = new THREE.MeshStandardMaterial({
      color: '#f472b6',
      emissive: '#ec4899',
      emissiveIntensity: 1.35,
      metalness: 0.35,
      roughness: 0.08,
    });
    const diaCyanInst = new THREE.InstancedMesh(floorDiamondGeo, diaCyanMat, 130);
    const diaWhiteInst = new THREE.InstancedMesh(floorDiamondGeo, diaWhiteMat, 90);
    const diaPinkInst = new THREE.InstancedMesh(floorDiamondGeo, diaPinkMat, 60);
    for (let i = 0; i < 130; i++) {
      const dx = Math.sin(i * 17.3 + 0.6) * 20.6;
      const dz = -17.0 + ((i * 6.1) % 26.6);
      const sc = 0.72 + (i % 5) * 0.24;
      dummy.position.set(dx, 12.24 + 0.36 * sc, dz);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      diaCyanInst.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 90; i++) {
      const dx = Math.cos(i * 19.1 + 1.8) * 20.4;
      const dz = -16.6 + ((i * 7.9) % 26.2);
      const sc = 0.76 + (i % 4) * 0.26;
      dummy.position.set(dx, 12.24 + 0.36 * sc, dz);
      dummy.rotation.set(0, i * 1.1, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      diaWhiteInst.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 60; i++) {
      const dx = Math.sin(i * 23.7 + 2.4) * 19.5;
      const dz = -16.0 + ((i * 8.3) % 25.0);
      const sc = 0.85 + (i % 4) * 0.24;
      dummy.position.set(dx, 12.24 + 0.36 * sc, dz);
      dummy.rotation.set(0, i * 0.8, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      diaPinkInst.setMatrixAt(i, dummy.matrix);
    }
    diaCyanInst.instanceMatrix.needsUpdate = true;
    diaWhiteInst.instanceMatrix.needsUpdate = true;
    diaPinkInst.instanceMatrix.needsUpdate = true;
    this.group.add(diaCyanInst, diaWhiteInst, diaPinkInst);

    // 5. 📦 OPEN TACTICAL GUN CRATES WITH 3D RIFLES & GOLDEN PISTOLS INSIDE!
    this.gunCratePos = new THREE.Vector3(-12, 12.22, 4.5);
    [
      { x: -12, z: 4.5 },
      { x: -6.5, z: 4.5 },
    ].forEach((cr) => {
      const cg = new THREE.Group();
      cg.position.set(cr.x, 12.25, cr.z);
      const box = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 2.1), crateWood);
      box.position.y = 0.68;
      // Open Lid propped up at the back!
      const lid = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 2.1), crateWood);
      lid.position.set(0, 1.9, -1.25);
      lid.rotation.x = -1.05;
      // 3D Tactical Rifle & Golden Pistol resting visibly on top of the open crate!
      const rifleBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 0.22), gunMetal);
      rifleBody.position.set(-0.2, 1.5, 0.1);
      const rifleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), goldMat);
      rifleBarrel.rotation.z = Math.PI / 2;
      rifleBarrel.position.set(1.2, 1.52, 0.1);
      const goldPistol = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.16), goldMat);
      goldPistol.position.set(-0.9, 1.48, -0.45);
      cg.add(box, lid, rifleBody, rifleBarrel, goldPistol);
      this.group.add(cg);
    });

    this.group.add(floor3, w3R, w3Front, w3Back, w3LFront, l3, vault, cashTbl);

    // ==================== 🏭💎💰 4TH FLOOR (y = 18.0): GOLD, EMERALD & CASH CONVEYOR FACTORY! ====================
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: '#10b981',
      emissive: '#059669',
      emissiveIntensity: 1.4,
      metalness: 0.35,
      roughness: 0.1,
    });
    const factorySteel = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.32 });
    const hazardMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.45, roughness: 0.4 });
    const floor4Mat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.65, metalness: 0.2 });

    // 4F Floor Slab built in 4 clean pieces leaving a REAL OPEN DROP CHUTE HOLE (x: 5.5..11.5, z: -7.5..-0.5) down to 3F!
    const f4Left = new THREE.Mesh(new THREE.BoxGeometry(29.1, 0.48, 36.8), floor4Mat);
    f4Left.position.set(-9.05, 18.0, -6); // x: -23.6 .. +5.5
    const f4Right = new THREE.Mesh(new THREE.BoxGeometry(12.1, 0.48, 36.8), floor4Mat);
    f4Right.position.set(17.55, 18.0, -6); // x: 11.5 .. 23.6
    const f4Back = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.48, 16.9), floor4Mat);
    f4Back.position.set(8.5, 18.0, -15.95); // x: 5.5..11.5, z: -24.4..-7.5
    const f4Front = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.48, 12.9), floor4Mat);
    f4Front.position.set(8.5, 18.0, 5.95); // x: 5.5..11.5, z: -0.5..12.4
    const w4L = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.8, 36), wallMat);
    w4L.position.set(-22.8, 21.1, -6);
    const w4R = w4L.clone();
    w4R.position.x = 22.8;
    const w4Front = new THREE.Mesh(new THREE.BoxGeometry(46, 5.8, 0.4), glassRail);
    w4Front.position.set(0, 21.1, 11.8);
    // 4F Back glass wall leaves a wide open archway on the right (x: 11..23) for the 3F -> 4F Escalator arrival bridge!
    const w4Back = new THREE.Mesh(new THREE.BoxGeometry(34, 5.8, 0.4), glassRail);
    w4Back.position.set(-6, 21.1, -23.8);
    const l4 = new THREE.PointLight('#dcfce7', 68, 52, 1.1);
    l4.position.set(0, 23.2, -6);
    this.group.add(f4Left, f4Right, f4Back, f4Front, w4L, w4R, w4Front, w4Back, l4);

    // Glowing Yellow Safety Frame around the 4F -> 3F Conveyor Drop Chute!
    [
      { x: 8.5, z: -7.6, w: 6.4, d: 0.25 },
      { x: 8.5, z: -0.4, w: 6.4, d: 0.25 },
      { x: 11.6, z: -4.0, w: 0.25, d: 7.4 },
    ].forEach((r) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(r.w, 1.05, r.d), hazardMat);
      rail.position.set(r.x, 18.78, r.z);
      this.group.add(rail);
    });
    const chuteSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 1.25, 0.16),
      make2FSign('⬇️ DROP CHUTE TO 3F ⬇️', '#facc15', '#0f172a', '#4ade80')
    );
    chuteSign.position.set(8.5, 22.2, -4.0);
    this.group.add(chuteSign);

    // 🏭 3 GIANT FACTORY MACHINES ON 4F (GOLD SMELTER · EMERALD GENERATOR · $100 CASH MINT!)
    const factoryMachines = [
      { z: -12.5, title: '🪙 GOLD FACTORY', col: '#facc15', coreMat: goldMat },
      { z: -4.0, title: '💚 EMERALD FACTORY', col: '#10b981', coreMat: emeraldMat },
      { z: 4.5, title: '💵 CASH MINT FACTORY', col: '#22c55e', coreMat: dollarBillMat },
    ];
    factoryMachines.forEach((fm) => {
      const mg = new THREE.Group();
      mg.position.set(-16.2, 18.24, fm.z);
      const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.4, 5.4), factorySteel);
      body.position.y = 2.2;
      const core = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 5.65), fm.coreMat);
      core.position.set(0.8, 2.4, 0);
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 2.0, 10), darkMat);
      chimney.position.set(-1.5, 5.1, 0);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 1.15, 0.16),
        make2FSign(fm.title, fm.col, '#0f172a', '#fef08a')
      );
      sign.position.set(3.2, 3.6, 0);
      sign.rotation.y = Math.PI / 2;
      mg.add(body, core, chimney, sign);
      this.group.add(mg);
    });

    // 🔄 MAIN ANIMATED 4F CONVEYOR BELT (x = -13.0 -> +7.6, z = -4.0, y = 19.3) FEEDING STRAIGHT INTO THE 3F DROP CHUTE!
    const fBeltC = document.createElement('canvas');
    fBeltC.width = 128;
    fBeltC.height = 64;
    const fbCtx = fBeltC.getContext('2d');
    fbCtx.fillStyle = '#1e293b';
    fbCtx.fillRect(0, 0, 128, 64);
    for (let bx = 0; bx < 128; bx += 24) {
      fbCtx.fillStyle = '#facc15';
      fbCtx.fillRect(bx, 6, 8, 52);
    }
    this.factoryBeltTex = new THREE.CanvasTexture(fBeltC);
    this.factoryBeltTex.wrapS = THREE.RepeatWrapping;
    this.factoryBeltTex.wrapT = THREE.RepeatWrapping;
    this.factoryBeltTex.repeat.set(9, 1);

    const mainBelt = new THREE.Mesh(
      new THREE.BoxGeometry(20.8, 0.24, 3.2),
      new THREE.MeshStandardMaterial({ map: this.factoryBeltTex, roughness: 0.5, metalness: 0.3 })
    );
    mainBelt.position.set(-2.6, 19.25, -4.0);
    // Feeder chutes from Gold & Cash machines into Main Conveyor Belt
    const feederN = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 7.6), factorySteel);
    feederN.position.set(-11.5, 19.2, -8.2);
    const feederS = feederN.clone();
    feederS.position.z = 0.2;
    for (let lx = -12; lx <= 6; lx += 4.5) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.02, 2.8), factorySteel);
      leg.position.set(lx, 18.74, -4.0);
      this.group.add(leg);
    }
    const factoryHeader = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 1.4, 0.18),
      make2FSign('🏭 4F GOLD · EMERALD · CASH FACTORY 💰', '#10b981', '#0f172a', '#fef08a')
    );
    factoryHeader.position.set(-2.0, 22.8, -4.0);
    this.group.add(mainBelt, feederN, feederS, factoryHeader);

    // 💎🪙💵 Extra Stacks of Emeralds, Gold Bars & $100 Cash inside the 4F Factory!
    const emeraldGeo = new THREE.OctahedronGeometry(0.45, 0);
    const emInst4F = new THREE.InstancedMesh(emeraldGeo, emeraldMat, 140);
    const goldInst4F = new THREE.InstancedMesh(spilledBarGeo, goldMat, 120);
    const cashInst4F = new THREE.InstancedMesh(spilledBundleGeo, dollarBillMat, 120);
    for (let i = 0; i < 140; i++) {
      const ex = -12 + ((i * 7.1) % 32);
      const ez = -21 + ((i * 5.9) % 29);
      if (ex > 4.8 && ex < 12.2 && ez > -8.2 && ez < 0.2) continue;
      dummy.position.set(ex, 18.55 + (i % 3) * 0.2, ez);
      dummy.rotation.set(i * 0.4, i * 0.8, 0);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.22);
      dummy.updateMatrix();
      emInst4F.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 120; i++) {
      const gx = -12 + ((i * 8.3) % 32);
      const gz = -21 + ((i * 6.7) % 29);
      if (gx > 4.8 && gx < 12.2 && gz > -8.2 && gz < 0.2) continue;
      dummy.position.set(gx, 18.38 + (i % 4) * 0.24, gz);
      dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
      dummy.scale.setScalar(1.1);
      dummy.updateMatrix();
      goldInst4F.setMatrixAt(i, dummy.matrix);
      dummy.position.set(Math.min(20, gx + 1.1), 18.4 + (i % 4) * 0.26, gz);
      dummy.updateMatrix();
      cashInst4F.setMatrixAt(i, dummy.matrix);
    }
    [emInst4F, goldInst4F, cashInst4F].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      this.group.add(im);
    });

    // 🔄⬇️ 32 LIVE TREASURE ITEMS RIDING THE 4F CONVEYOR BELT & DROPPING STRAIGHT DOWN TO THE 3RD FLOOR FOREVER!
    this.factoryConveyorItems = [];
    for (let i = 0; i < 32; i++) {
      const kind = i % 4; // 0: Gold Bar, 1: Glowing Emerald, 2: $100 Cash Bundle, 3: Sparkling Diamond
      const geo = kind === 0 ? spilledBarGeo : kind === 1 ? emeraldGeo : kind === 2 ? spilledBundleGeo : floorDiamondGeo;
      const mat = kind === 0 ? goldMat : kind === 1 ? emeraldMat : kind === 2 ? dollarBillMat : diaCyanMat;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.setScalar(kind === 1 || kind === 3 ? 1.1 : 1.18);
      this.group.add(mesh);
      this.factoryConveyorItems.push({
        mesh,
        phase: i / 32,
        laneZ: -4.0 + ((i % 3) - 1) * 0.85,
        dropVelY: 0,
        bounceOffset: (i % 5) * 0.14,
      });
    }

    // 👐 85 INTERACTIVE PUSHABLE 3D CASH BUNDLES, GOLD BARS, EMERALDS & COIN STACKS ON 3F & 4F!
    // Walk near ANY of these and Sans physically pushes & slides them across the floor!
    this.pushableTreasures = [];
    for (let i = 0; i < 85; i++) {
      const on4F = i >= 58;
      const kind = i % 4;
      const geo = kind === 0 ? spilledBundleGeo : kind === 1 ? spilledBarGeo : kind === 2 ? emeraldGeo : spilledCoinGeo;
      const mat = kind === 0 ? dollarBillMat : kind === 1 ? goldMat : kind === 2 ? emeraldMat : goldMat;
      const mesh = new THREE.Mesh(geo, mat);
      const px = -14 + ((i * 7.3) % 28);
      const pz = -16 + ((i * 5.9) % 23);
      const floorY = on4F ? 18.42 : 12.42;
      mesh.position.set(px, floorY, pz);
      mesh.scale.setScalar(kind === 3 ? 1.45 : 1.18);
      this.group.add(mesh);
      this.pushableTreasures.push({
        mesh,
        vel: new THREE.Vector3(),
        floorY,
      });
    }

    // ==================== 🏙️👑 100-STORY BILLIONAIRE TREASURE SKYSCRAPER (5F ~ 100F · 600M TALL!!) ====================
    // EVERY SINGLE FLOOR from 5F through 100F (96 floors!) is filled with Gold Bars, Gold Coins, $100 Cash & Sparkling Diamonds!
    const NUM_UPPER_FLOORS = 96; // Floors 5..100 (indices 4..99 -> y = 24.0 .. 594.0!)
    const upperSlabInst = new THREE.InstancedMesh(new THREE.BoxGeometry(47.2, 0.48, 36.8), floor3Mat, NUM_UPPER_FLOORS);
    const upperGoldTrimInst = new THREE.InstancedMesh(new THREE.BoxGeometry(47.8, 0.36, 37.4), goldMat, NUM_UPPER_FLOORS);
    const upperGlassF = new THREE.InstancedMesh(new THREE.BoxGeometry(46.2, 5.4, 0.3), glassRail, NUM_UPPER_FLOORS);
    const upperGlassB = new THREE.InstancedMesh(new THREE.BoxGeometry(46.2, 5.4, 0.3), glassRail, NUM_UPPER_FLOORS);
    const upperGlassL = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 5.4, 36.2), glassRail, NUM_UPPER_FLOORS);
    const upperGlassR = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 5.4, 36.2), glassRail, NUM_UPPER_FLOORS);

    // Instanced Treasure BURSTING FLOOR-TO-CEILING ON EVERY SINGLE FLOOR (5F ~ 100F):
    // 6,720 Gold Bars + 7,680 Gold Coins + 7,680 $100 Cash Bundles + 5,280 Glowing Diamonds + 96 Giant Bursting Treasure Mounds!
    const tGoldPerFloor = 70;
    const tCoinPerFloor = 80;
    const tCashPerFloor = 80;
    const tDiaPerFloor = 55;
    const towerMoundInst = new THREE.InstancedMesh(moundGeo, goldMat, NUM_UPPER_FLOORS);
    const towerGoldInst = new THREE.InstancedMesh(spilledBarGeo, goldMat, NUM_UPPER_FLOORS * tGoldPerFloor);
    const towerCoinInst = new THREE.InstancedMesh(spilledCoinGeo, goldMat, NUM_UPPER_FLOORS * tCoinPerFloor);
    const towerCashInst = new THREE.InstancedMesh(spilledBundleGeo, dollarBillMat, NUM_UPPER_FLOORS * tCashPerFloor);
    const towerDiaInst = new THREE.InstancedMesh(floorDiamondGeo, diaCyanMat, NUM_UPPER_FLOORS * tDiaPerFloor);

    let gi = 0, ci = 0, bi = 0, di = 0;
    for (let f = 0; f < NUM_UPPER_FLOORS; f++) {
      const fy = 24.0 + f * 6.0; // Floor 5 = 24.0 ... Floor 100 = 594.0
      dummy.position.set(0, fy, -6);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      upperSlabInst.setMatrixAt(f, dummy.matrix);

      dummy.position.set(0, fy - 0.15, -6);
      dummy.updateMatrix();
      upperGoldTrimInst.setMatrixAt(f, dummy.matrix);

      dummy.position.set(0, fy + 2.95, 11.8);
      dummy.updateMatrix();
      upperGlassF.setMatrixAt(f, dummy.matrix);

      dummy.position.set(0, fy + 2.95, -23.8);
      dummy.updateMatrix();
      upperGlassB.setMatrixAt(f, dummy.matrix);

      dummy.position.set(-22.8, fy + 2.95, -6);
      dummy.updateMatrix();
      upperGlassL.setMatrixAt(f, dummy.matrix);

      dummy.position.set(22.8, fy + 2.95, -6);
      dummy.updateMatrix();
      upperGlassR.setMatrixAt(f, dummy.matrix);

      // Giant floor-to-ceiling bursting treasure hill inside EVERY floor (leaving elevator shaft clear!)
      dummy.position.set(5.5, fy + 0.1, -8.5);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(14.5, 4.4, 12.5);
      dummy.updateMatrix();
      towerMoundInst.setMatrixAt(f, dummy.matrix);

      const topY = fy + 0.25;
      // GROUNDED Gold Bars (solid 7-layer stacked gold columns + flat bars directly on the floor — ZERO floating!)
      for (let k = 0; k < tGoldPerFloor; k++) {
        const colIdx = Math.floor(k / 7);
        const layer = k % 7;
        const s = f * 73 + colIdx;
        let gx = Math.sin(s * 7.3) * 20.8;
        const gz = -21.8 + ((s * 6.1) % 31.8);
        if (gx < -4.0 && gx > -15.5 && gz > 2.6) gx = Math.abs(gx) + 4.0;
        dummy.position.set(gx, topY + 0.16 + layer * 0.32, gz);
        dummy.rotation.set(0, (s * 1.1) % Math.PI, 0);
        dummy.scale.setScalar(1.32);
        dummy.updateMatrix();
        towerGoldInst.setMatrixAt(gi++, dummy.matrix);
      }
      // GROUNDED Gold Coins (solid 10-layer coin towers directly on the floor — ZERO floating!)
      for (let k = 0; k < tCoinPerFloor; k++) {
        const colIdx = Math.floor(k / 10);
        const layer = k % 10;
        const s = f * 89 + colIdx;
        let cx = Math.cos(s * 8.9) * 21.2;
        const cz = -22.2 + ((s * 5.7) % 32.4);
        if (cx < -4.0 && cx > -15.5 && cz > 2.6) cx = Math.abs(cx) + 4.0;
        dummy.position.set(cx, topY + 0.06 + layer * 0.125, cz);
        dummy.rotation.set(0, (s * 0.8) % Math.PI, 0);
        dummy.scale.setScalar(1.42);
        dummy.updateMatrix();
        towerCoinInst.setMatrixAt(ci++, dummy.matrix);
      }
      // GROUNDED $100 Cash Bundles (solid 8-layer stacked cash brick towers resting directly on the floor — ZERO floating!)
      for (let k = 0; k < tCashPerFloor; k++) {
        const colIdx = Math.floor(k / 8);
        const layer = k % 8;
        const s = f * 97 + colIdx;
        let bx = Math.sin(s * 11.7) * 21.0;
        const bz = -22.0 + ((s * 6.3) % 32.0);
        if (bx < -4.0 && bx > -15.5 && bz > 2.6) bx = Math.abs(bx) + 4.0;
        dummy.position.set(bx, topY + 0.18 + layer * 0.36, bz);
        dummy.rotation.set(0, (s * 0.9) % Math.PI, 0);
        dummy.scale.setScalar(1.36);
        dummy.updateMatrix();
        towerCashInst.setMatrixAt(bi++, dummy.matrix);
      }
      // GROUNDED Sparkling Glowing Diamonds sitting directly on the floor (ZERO floating!)
      for (let k = 0; k < tDiaPerFloor; k++) {
        const s = f * 107 + k;
        let dx = Math.cos(s * 13.1) * 20.8;
        const dz = -21.8 + ((s * 7.1) % 31.8);
        if (dx < -4.0 && dx > -15.5 && dz > 2.6) dx = Math.abs(dx) + 4.0;
        const sc = 1.05 + (k % 5) * 0.34;
        dummy.position.set(dx, topY + 0.38 * sc, dz);
        dummy.rotation.set(0, s * 0.9, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        towerDiaInst.setMatrixAt(di++, dummy.matrix);
      }
    }
    [
      upperSlabInst,
      upperGoldTrimInst,
      upperGlassF,
      upperGlassB,
      upperGlassL,
      upperGlassR,
      towerMoundInst,
      towerGoldInst,
      towerCoinInst,
      towerCashInst,
      towerDiaInst,
    ].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      this.group.add(im);
    });

    // 👑 100TH FLOOR GRAND BILLIONAIRE PENTHOUSE CROWN (y = 594.22m!)
    const f100Y = 594.24;
    const f100Light = new THREE.PointLight('#fef08a', 90, 68, 1.0);
    f100Light.position.set(0, f100Y + 4.8, -6);
    const f100Pyramid = new THREE.Mesh(new THREE.ConeGeometry(5.5, 4.4, 4), goldMat);
    f100Pyramid.rotation.y = Math.PI / 4;
    f100Pyramid.position.set(0, f100Y + 2.2, -9);
    const f100MegaDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), diaCyanMat);
    f100MegaDiamond.position.set(0, f100Y + 6.0, -9);
    this.f100MegaDiamond = f100MegaDiamond;
    const f100Sign = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 1.8, 0.22),
      make2FSign('👑 100F BILLIONAIRE PENTHOUSE 💎🪙💵', '#facc15', '#0f172a', '#38bdf8')
    );
    f100Sign.position.set(0, f100Y + 4.4, -18);
    this.group.add(f100Light, f100Pyramid, f100MegaDiamond, f100Sign);

    // ==================== 👑🌴💎 101F OPEN-AIR LUXURY SKY ROOFTOP DECK (y = 600.22m!!) ====================
    // Mini Pool + Water Fountain + Gold Fountain + Emerald Fountain + Diamond Fountain + Gold/Cash/Diamond Fence + Scattered Floor Cash!
    const roofY = 600.22;
    const rooftopFloor = new THREE.Mesh(
      new THREE.BoxGeometry(49.2, 0.85, 38.8),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45, metalness: 0.1 })
    );
    rooftopFloor.position.set(0, 599.8, -6);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(49.8, 0.42, 39.4), goldMat);
    roofTrim.position.set(0, 599.65, -6);
    const roofLight = new THREE.PointLight('#fffbeb', 95, 72, 1.0);
    roofLight.position.set(0, roofY + 8.5, -6);
    this.group.add(rooftopFloor, roofTrim, roofLight);

    // 1) 🪙💵💎 GOLD, CASH & DIAMOND LUXURY PERIMETER FENCE all around the entire rooftop edge!
    const fencePosts = [];
    for (let fx = -23.4; fx <= 23.4; fx += 3.9) {
      fencePosts.push([fx, 12.6], [fx, -24.6]);
    }
    for (let fz = -21.0; fz <= 9.0; fz += 3.75) {
      fencePosts.push([-23.4, fz], [23.4, fz]);
    }
    fencePosts.forEach(([fx, fz], idx) => {
      const postMat = idx % 3 === 0 ? goldMat : idx % 3 === 1 ? dollarBillMat : diaCyanMat;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.85, 0.65), postMat);
      post.position.set(fx, roofY + 0.92, fz);
      const topGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), idx % 2 === 0 ? diaCyanMat : goldMat);
      topGem.position.set(fx, roofY + 2.15, fz);
      this.group.add(post, topGem);
    });
    // Horizontal Gold + Green Cash + Diamond Fence Rails around all 4 rooftop sides!
    [
      { x: 0, z: 12.6, w: 47.4, d: 0.28 },
      { x: 0, z: -24.6, w: 47.4, d: 0.28 },
      { x: -23.4, z: -6.0, w: 0.28, d: 37.6 },
      { x: 23.4, z: -6.0, w: 0.28, d: 37.6 },
    ].forEach((r) => {
      const barGold = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.24, r.d), goldMat);
      barGold.position.set(r.x, roofY + 1.55, r.z);
      const barCash = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.34, r.d * 0.9), dollarBillMat);
      barCash.position.set(r.x, roofY + 0.9, r.z);
      const barDia = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.2, r.d * 0.8), diaCyanMat);
      barDia.position.set(r.x, roofY + 0.38, r.z);
      this.group.add(barGold, barCash, barDia);
    });

    // 2) 🏊 ROOFTOP MINI SWIMMING POOL (x: 6..18, z: -20..-10) + Cozy Sky Loungers!
    const miniPoolCoping = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.42, 12.4), marbleMat);
    miniPoolCoping.position.set(12.0, roofY + 0.14, -15.0);
    const miniPoolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(13.0, 11.0),
      new THREE.MeshPhysicalMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.7, roughness: 0.08, metalness: 0.25 })
    );
    miniPoolWater.rotation.x = -Math.PI / 2;
    miniPoolWater.position.set(12.0, roofY + 0.36, -15.0);
    this.group.add(miniPoolCoping, miniPoolWater);
    [7.5, 11.5, 15.5].forEach((lx) => {
      const lChair = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 3.0), new THREE.MeshStandardMaterial({ color: '#38bdf8' }));
      lChair.position.set(lx, roofY + 0.33, -6.5);
      this.group.add(lChair);
      this.chairs.push({ pos: new THREE.Vector3(lx, roofY + 0.72, -6.5), yaw: Math.PI, label: '🌴 Rooftop Pool Lounger' });
    });

    // 3) ⛲🪙💚💎 4 LIVE ANIMATED ROOFTOP FOUNTAINS (Mini Water + Gold + Emerald + Diamond Fountains!)
    this.rooftopFountainDrops = [];
    const buildRooftopFountain = (fx, fz, title, basinMat, liquidMat, dropGeo, dropMat, borderCol) => {
      const fg = new THREE.Group();
      fg.position.set(fx, roofY, fz);
      const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.82, 20), basinMat);
      outerRing.position.y = 0.41;
      const poolSurface = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 0.16, 20), liquidMat);
      poolSurface.position.y = 0.78;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.82, 2.4, 14), basinMat);
      pillar.position.y = 1.6;
      const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 0.65, 0.48, 16), basinMat);
      topBowl.position.y = 2.75;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 10), dropMat);
      spire.position.y = 3.45;
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.95, 0.14),
        make2FSign(title, borderCol, '#0f172a', '#fef08a')
      );
      sign.position.set(0, 4.95, 0);
      fg.add(outerRing, poolSurface, pillar, topBowl, spire, sign);
      this.group.add(fg);

      // 14 live arcing fountain treasure/water droplets spouting up & splashing down into each fountain basin!
      for (let d = 0; d < 14; d++) {
        const drop = new THREE.Mesh(dropGeo, dropMat);
        drop.scale.setScalar(0.82);
        this.group.add(drop);
        this.rooftopFountainDrops.push({
          mesh: drop,
          cx: fx,
          cy: roofY + 3.1,
          cz: fz,
          ang: (d / 14) * Math.PI * 2,
          phase: (d / 14) + Math.random() * 0.2,
          radius: 1.45 + (d % 3) * 0.42,
        });
      }
    };

    const waterDropGeo = new THREE.SphereGeometry(0.24, 8, 8);
    const waterDropMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    buildRooftopFountain(-15.5, -16.5, '💧 MINI FOUNTAIN', marbleMat, waterDropMat, waterDropGeo, waterDropMat, '#38bdf8');
    buildRooftopFountain(-4.5, -16.5, '🪙 GOLD FOUNTAIN', goldMat, goldMat, spilledCoinGeo, goldMat, '#facc15');
    buildRooftopFountain(-15.5, -4.5, '💚 EMERALD FOUNTAIN', emeraldMat, emeraldMat, emeraldGeo, emeraldMat, '#10b981');
    buildRooftopFountain(-4.5, -4.5, '💎 DIAMOND FOUNTAIN', diaCyanMat, diaCyanMat, floorDiamondGeo, diaCyanMat, '#38bdf8');

    // 4) 💵 280 SCATTERED $100 CASH BILLS & BUNDLES FLAT ON THE ROOFTOP FLOOR (ZERO floating!)
    const roofBillInst = new THREE.InstancedMesh(spilledBillGeo, dollarBillMat, 200);
    const roofBundleInst = new THREE.InstancedMesh(spilledBundleGeo, dollarBillMat, 80);
    for (let i = 0; i < 200; i++) {
      let rx = Math.sin(i * 13.7 + 0.5) * 21.4;
      let rz = -22.8 + ((i * 6.3) % 33.4);
      if (rx > 5.0 && rx < 19.0 && rz > -21.0 && rz < -9.0) rx -= 18.0; // Keep mini pool clear
      dummy.position.set(rx, roofY + 0.03 + (i % 2) * 0.006, rz);
      dummy.rotation.set(0, (i * 0.95) % Math.PI, 0);
      dummy.scale.setScalar(1.12);
      dummy.updateMatrix();
      roofBillInst.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 80; i++) {
      let rx = Math.cos(i * 11.3 + 1.2) * 20.8;
      let rz = -22.2 + ((i * 5.9) % 32.4);
      if (rx > 5.0 && rx < 19.0 && rz > -21.0 && rz < -9.0) rx -= 18.0;
      dummy.position.set(rx, roofY + 0.14, rz);
      dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
      dummy.scale.setScalar(1.15);
      dummy.updateMatrix();
      roofBundleInst.setMatrixAt(i, dummy.matrix);
    }
    roofBillInst.instanceMatrix.needsUpdate = true;
    roofBundleInst.instanceMatrix.needsUpdate = true;
    const roofBanner = new THREE.Mesh(
      new THREE.BoxGeometry(12.8, 1.9, 0.22),
      make2FSign('👑 101F TREASURE ROOFTOP · POOL & FOUNTAINS 💎🪙💚', '#facc15', '#0f172a', '#38bdf8')
    );
    roofBanner.position.set(0, roofY + 5.8, -23.6);
    this.group.add(roofBillInst, roofBundleInst, roofBanner);

    // ==================== 🛗 100-STORY HYPER GLASS PANORAMA ELEVATOR (1F ↔ 100F!!) ====================
    const elevGroup = new THREE.Group();
    elevGroup.position.set(this.elevatorPos.x, 0, this.elevatorPos.z);
    const shaftGlass = new THREE.Mesh(new THREE.BoxGeometry(4.6, 600.0, 4.6), glassRail);
    shaftGlass.position.y = 300.1;
    // 4 Glowing Neon Elevator Guide Rails running all the way up 600 meters to the 100th Floor!
    const railMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.2 });
    [
      [-2.2, -2.2],
      [2.2, -2.2],
      [-2.2, 2.2],
      [2.2, 2.2],
    ].forEach(([rx, rz]) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 600.0, 8), railMat);
      r.position.set(rx, 300.1, rz);
      elevGroup.add(r);
    });
    // Elevator Signboard
    const ec = document.createElement('canvas');
    ec.width = 256;
    ec.height = 80;
    const ectx = ec.getContext('2d');
    ectx.fillStyle = '#0f172a';
    ectx.fillRect(0, 0, 256, 80);
    ectx.strokeStyle = '#38bdf8';
    ectx.lineWidth = 6;
    ectx.strokeRect(4, 4, 248, 72);
    ectx.fillStyle = '#38bdf8';
    ectx.font = '900 28px sans-serif';
    ectx.textAlign = 'center';
    ectx.textBaseline = 'middle';
    ectx.fillText('🛗 [4]위로 [2]아래로', 128, 42);
    const eSign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.0, 0.18),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ec) })
    );
    eSign.position.set(0, 4.6, 2.4);
    elevGroup.add(shaftGlass, eSign);

    // Moving Elevator Cabin Platform!
    this.elevatorCabin = new THREE.Group();
    this.elevatorCabin.position.set(this.elevatorPos.x, 0.22, this.elevatorPos.z);
    const cabFloor = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.32, 4.2),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 1.2 })
    );
    cabFloor.position.y = -0.14;
    const cabRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.08, 8, 24), railMat);
    cabRing.rotation.x = Math.PI / 2;
    cabRing.position.y = 0.08;
    this.elevatorCabin.add(cabFloor, cabRing);
    this.group.add(elevGroup, this.elevatorCabin);

    // ==================== ⚡🚀 FASTEST SUPERSONIC 100-STORY ELEVATOR (Right beside the Normal Elevator!) ====================
    const fastElevGroup = new THREE.Group();
    fastElevGroup.position.set(this.fastElevatorPos.x, 0, this.fastElevatorPos.z);
    const fastShaftGlass = new THREE.Mesh(new THREE.BoxGeometry(4.6, 600.0, 4.6), glassRail);
    fastShaftGlass.position.y = 300.1;
    const fastRailMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 2.6 });
    const fastMagentaMat = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 2.4 });
    [
      [-2.2, -2.2],
      [2.2, -2.2],
      [-2.2, 2.2],
      [2.2, 2.2],
    ].forEach(([rx, rz], idx) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 600.0, 8), idx % 2 === 0 ? fastRailMat : fastMagentaMat);
      r.position.set(rx, 300.1, rz);
      fastElevGroup.add(r);
    });
    const fastSign = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.1, 0.18),
      make2FSign('⚡ FASTEST 100F ELEVATOR 🚀', '#facc15', '#3b0764', '#fef08a')
    );
    fastSign.position.set(0, 4.6, 2.4);
    fastElevGroup.add(fastShaftGlass, fastSign);

    this.fastElevatorCabin = new THREE.Group();
    this.fastElevatorCabin.position.set(this.fastElevatorPos.x, 0.22, this.fastElevatorPos.z);
    const fCabFloor = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.34, 4.2),
      new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 1.5, metalness: 0.75, roughness: 0.2 })
    );
    fCabFloor.position.y = -0.14;
    const fCabRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.1, 8, 24), fastMagentaMat);
    fCabRing.rotation.x = Math.PI / 2;
    fCabRing.position.y = 0.08;
    this.fastElevatorCabin.add(fCabFloor, fCabRing);
    this.group.add(fastElevGroup, this.fastElevatorCabin);
  }

  moveElevator(delta) {
    this.elevatorFloor = THREE.MathUtils.clamp(this.elevatorFloor + delta, 0, 100);
    return this.elevatorFloor;
  }

  setElevatorFloor(floorIdx) {
    this.elevatorFloor = THREE.MathUtils.clamp(floorIdx, 0, 100);
    return this.elevatorFloor;
  }

  moveFastElevator(delta) {
    this.fastElevatorFloor = THREE.MathUtils.clamp(this.fastElevatorFloor + delta, 0, 100);
    return this.fastElevatorFloor;
  }

  setFastElevatorFloor(floorIdx) {
    this.fastElevatorFloor = THREE.MathUtils.clamp(floorIdx, 0, 100);
    return this.fastElevatorFloor;
  }

  cycleElevatorFloor(dir = 1) {
    this.elevatorFloor = (this.elevatorFloor + dir + 101) % 101;
    return this.elevatorFloor;
  }

  _buildGardenAndPortals() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.8 });
    [
      [-52, 42],
      [-58, -18],
      [-48, -68],
      [52, -62],
      [58, -12],
      [56, 36],
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 5.5, 7), trunkMat);
      trunk.position.set(tx, 2.75, tz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 0), leafMat);
      crown.position.set(tx, 7.2, tz);
      this.group.add(trunk, crown);
    });

    const store = createConvenienceStoreMesh('🏪 집 앞 24시 편의점');
    store.group.position.set(48, 0.2, 68);
    store.group.rotation.y = -Math.PI * 0.45;
    this.group.add(store.group);
    this.storeCoins.push(store.floatingCoin);
    this.storeZones.push({ pos: new THREE.Vector3(41, 0.2, 70), radius: 14, name: '🏪 집 앞 24시 편의점' });

    const configs = [
      {
        x: -42,
        z: 96,
        rotY: 0.35,
        type: 'seoul',
        titleKr: '🌀 우리 집 포털 → 서울 한강도로',
        subtitleEn: 'HOME PORTAL • SEOUL HAN RIVER',
        primaryColor: '#38bdf8',
        secondaryColor: '#facc15',
      },
      {
        x: -14,
        z: 105,
        rotY: 0.1,
        type: 'highway',
        titleKr: '🌀 일반 고속도로 (차량 주행)',
        subtitleEn: 'NORMAL TRAFFIC HIGHWAY',
        primaryColor: '#22c55e',
        secondaryColor: '#38bdf8',
      },
      {
        x: 14,
        z: 105,
        rotY: -0.1,
        type: 'widehighway',
        titleKr: '🌀 초광폭 무인 고속도로 (차 없음!)',
        subtitleEn: 'ULTRA-WIDE EMPTY SUPER-HIGHWAY',
        primaryColor: '#06b6d4',
        secondaryColor: '#facc15',
      },
      {
        x: 42,
        z: 96,
        rotY: -0.35,
        type: 'driftpark',
        titleKr: '🌀 우리 집 포털 → 드리프트 공원',
        subtitleEn: 'HOME PORTAL • DRIFT PARK',
        primaryColor: '#ec4899',
        secondaryColor: '#38bdf8',
      },
    ];
    configs.forEach((cfg) => {
      const portal = createPortalGate({
        titleKr: cfg.titleKr,
        subtitleEn: cfg.subtitleEn,
        primaryColor: cfg.primaryColor,
        secondaryColor: cfg.secondaryColor,
        radius: 4.8,
      });
      portal.group.position.set(cfg.x, 0.25, cfg.z);
      portal.group.rotation.y = cfg.rotY;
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

  /**
   * 3D-prints a custom model designed on the My Room PC (custom shape, size, height, filament color!)
   */
  select3DPrintModel(kind, customScale = 1.1, customHeight = 1.0, customColor = null) {
    if (!this.printBuildGroup) return;
    while (this.printBuildGroup.children.length > 0) {
      this.printBuildGroup.remove(this.printBuildGroup.children[0]);
    }
    const baseHex =
      customColor ||
      (kind === 'crown'
        ? '#facc15'
        : kind === 'diamond'
          ? '#38bdf8'
          : kind === 'robot'
            ? '#a855f7'
            : kind === 'jet'
              ? '#f97316'
              : kind === 'buggy'
                ? '#f97316'
                : '#22c55e');
    const mat = new THREE.MeshStandardMaterial({
      color: baseHex,
      emissive: baseHex,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.5,
    });
    if (kind === 'buggy') {
      const tub = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.82), mat);
      tub.position.y = 0.18;
      const cage = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.44), new THREE.MeshStandardMaterial({ color: '#1e293b', wireframe: true }));
      cage.position.y = 0.34;
      [-0.28, 0.28].forEach((wx) => {
        [-0.28, 0.28].forEach((wz) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 10), new THREE.MeshStandardMaterial({ color: '#111827' }));
          wh.rotation.z = Math.PI / 2;
          wh.position.set(wx, 0.14, wz);
          this.printBuildGroup.add(wh);
        });
      });
      this.printBuildGroup.add(tub, cage);
    } else if (kind === 'jet') {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 8), mat);
      f.rotation.x = Math.PI / 2;
      f.position.y = 0.22;
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.35), mat);
      w.position.y = 0.2;
      this.printBuildGroup.add(f, w);
    } else if (kind === 'robot') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.45, 0.28), mat);
      b.position.y = 0.3;
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.26), mat);
      h.position.y = 0.68;
      this.printBuildGroup.add(b, h);
    } else if (kind === 'crown') {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.26, 8), mat);
      ring.position.y = 0.18;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
      gem.position.y = 0.44;
      this.printBuildGroup.add(ring, gem);
    } else if (kind === 'diamond') {
      const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mat);
      d.position.y = 0.42;
      this.printBuildGroup.add(d);
    } else {
      const carB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.92), mat);
      carB.position.y = 0.14;
      const carTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.48), mat);
      carTop.position.set(0, 0.32, -0.05);
      this.printBuildGroup.add(carB, carTop);
    }
    this.targetPrintScale = customScale;
    this.targetPrintHeight = customHeight;
    this.printProgress = 0.05;
    this.printBuildGroup.scale.set(customScale, 0.05, customScale);
  }

  _spawnTreasureOverflow(origin, dir, count, baseFloorY) {
    if (!this._overflowAssets) return;
    const a = this._overflowAssets;
    const right = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    for (let i = 0; i < count; i++) {
      const kind = i % 5; // 0: Gold Bar, 1/2: Gold Coin, 3: $100 Cash Bundle, 4: Sparkling Diamond
      const geo =
        kind === 0
          ? a.barGeo
          : kind === 3
            ? a.bundleGeo
            : kind === 4
              ? a.diaGeo
              : a.coinGeo;
      const mat =
        kind === 3
          ? a.dollarBillMat
          : kind === 4
            ? a.diaCyanMat
            : a.goldMat;
      const mesh = new THREE.Mesh(geo, mat);
      const lateral = (Math.random() - 0.5) * 5.2;
      const lift = (Math.random() - 0.25) * 2.6;
      mesh.position.copy(origin).addScaledVector(right, lateral);
      mesh.position.y += lift;
      mesh.scale.setScalar(kind === 4 ? 0.85 + Math.random() * 0.45 : 1.05 + Math.random() * 0.35);
      mesh.visible = false;
      this.group.add(mesh);

      const forwardSpd = 3.2 + Math.random() * 7.8;
      const sideSpd = (Math.random() - 0.5) * 5.4;
      const upSpd = 1.2 + Math.random() * 4.8;
      const vel = dir.clone().multiplyScalar(forwardSpd).addScaledVector(right, sideSpd);
      vel.y = upSpd;
      const rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11
      );
      this._overflowPieces.push({
        mesh,
        vel,
        rotVel,
        restY: baseFloorY + Math.random() * 0.55,
        delay: (i / count) * 1.6 + Math.random() * 0.22,
        settled: false,
      });
    }
  }

  update(dt, elapsed, playerPos) {
    // Anti-Lag Optimization: Only render the real-time WebGL Reflector Mirror when near the 1F Master Bedroom!
    if (this.bedroomMirror) {
      this.bedroomMirror.visible = !!(
        playerPos &&
        playerPos.y < 5.5 &&
        Math.hypot(playerPos.x + 9.6, playerPos.z + 21.55) < 24
      );
    }

    // 🐢 Smoothly animate Slow Panorama Elevator Cabin (ultra-slow steady 2.8 m/s scenic crawl!)
    const targetElevY = 0.22 + this.elevatorFloor * 6.0;
    const diffY = targetElevY - this.elevatorY;
    if (Math.abs(diffY) > 0.05) {
      const slowSpeed = Math.min(2.8, Math.max(0.6, Math.abs(diffY) * 1.4));
      this.elevatorY += Math.sign(diffY) * Math.min(Math.abs(diffY), slowSpeed * dt);
    } else {
      this.elevatorY = targetElevY;
    }
    if (this.elevatorCabin) {
      this.elevatorCabin.position.y = this.elevatorY;
    }
    // ⚡🚀 SUPERSONIC FASTEST ELEVATOR right beside it — rockets up 1F -> 100F at 540 m/s!!
    const targetFastY = 0.22 + this.fastElevatorFloor * 6.0;
    const diffFastY = targetFastY - this.fastElevatorY;
    if (Math.abs(diffFastY) > 1.5) {
      this.fastElevatorY += Math.sign(diffFastY) * Math.min(Math.abs(diffFastY), 540 * dt);
    } else {
      this.fastElevatorY = targetFastY;
    }
    if (this.fastElevatorCabin) {
      this.fastElevatorCabin.position.y = this.fastElevatorY;
    }
    if (this.f100MegaDiamond) {
      this.f100MegaDiamond.rotation.y = elapsed * 1.4;
      this.f100MegaDiamond.position.y = 600.24 + Math.sin(elapsed * 2.4) * 0.45;
    }
    // ⛲🪙💚💎 Animate all 4 Rooftop Fountains (Mini Water, Gold, Emerald & Diamond spouting arcs!)
    if (this.rooftopFountainDrops && this.rooftopFountainDrops.length > 0) {
      for (const fd of this.rooftopFountainDrops) {
        const u = (elapsed * 0.85 + fd.phase) % 1;
        const r = u * fd.radius;
        const yArc = fd.cy + Math.sin(u * Math.PI) * 2.45 - u * u * 2.3;
        fd.mesh.position.set(fd.cx + Math.cos(fd.ang) * r, yArc, fd.cz + Math.sin(fd.ang) * r);
        fd.mesh.rotation.y += dt * 4.5;
        fd.mesh.rotation.x += dt * 3.5;
      }
    }
    // Smoothly swing open the 3F Steel Vault Door when unlocked with password 9999 + TRIGGER LIVE VAULT OVERFLOW AVALANCHE!
    if (this.vaultDoorPivot) {
      const targetRot = this.vaultOpen ? -2.05 : 0;
      this.vaultDoorPivot.rotation.y = THREE.MathUtils.lerp(this.vaultDoorPivot.rotation.y, targetRot, Math.min(1, dt * 4.5));
    }
    if (this.vaultOpen && !this._vaultOverflowTriggered) {
      this._vaultOverflowTriggered = true;
      this._spawnTreasureOverflow(new THREE.Vector3(0, 14.3, -17.4), new THREE.Vector3(0, 0, 1), 160, 12.34);
    }
    // Smoothly slide open the 1F Escalator Security Glass Double-Doors when unlocked with password 0000!
    if (this.escDoorL && this.escDoorR) {
      const targetL = this.escDoorOpen ? -4.3 : -1.58;
      const targetR = this.escDoorOpen ? 4.3 : 1.58;
      this.escDoorL.position.x = THREE.MathUtils.lerp(this.escDoorL.position.x, targetL, Math.min(1, dt * 5.0));
      this.escDoorR.position.x = THREE.MathUtils.lerp(this.escDoorR.position.x, targetR, Math.min(1, dt * 5.0));
    }
    // Smoothly slide open the 3F Treasure Room Entrance Security Doors when unlocked with password 0000 + TRIGGER LIVE DOOR OVERFLOW AVALANCHE!
    if (this.door3FL && this.door3FR) {
      const target3L = this.door3FOpen ? -7.8 : -2.9;
      const target3R = this.door3FOpen ? 7.8 : 2.9;
      this.door3FL.position.x = THREE.MathUtils.lerp(this.door3FL.position.x, target3L, Math.min(1, dt * 5.0));
      this.door3FR.position.x = THREE.MathUtils.lerp(this.door3FR.position.x, target3R, Math.min(1, dt * 5.0));
    }
    if (this.door3FOpen && !this._door3FOverflowTriggered) {
      this._door3FOverflowTriggered = true;
      this._spawnTreasureOverflow(new THREE.Vector3(-22.1, 14.8, -9.2), new THREE.Vector3(-1, 0, 0), 190, 12.34);
    }
    // Simulate live 3D tumbling, bouncing & piling of overflowing gold bars, coins, $100 cash bundles & diamonds!
    if (this._overflowPieces && this._overflowPieces.length > 0) {
      for (const p of this._overflowPieces) {
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        if (!p.mesh.visible) p.mesh.visible = true;
        if (p.settled) continue;
        p.vel.y -= 16.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
        p.mesh.rotation.z += p.rotVel.z * dt;
        // Keep ALL overflowing treasure strictly contained on the 3rd floor & 3F landing (NEVER spilling onto 2F!)
        if (p.mesh.position.x < -30.2) {
          p.mesh.position.x = -30.2;
          p.vel.x = Math.abs(p.vel.x) * 0.35;
        } else if (p.mesh.position.x > 21.8) {
          p.mesh.position.x = 21.8;
          p.vel.x = -Math.abs(p.vel.x) * 0.35;
        }
        const minZ = p.mesh.position.x < -22.4 ? -14.8 : -22.6;
        const maxZ = p.mesh.position.x < -22.4 ? -3.2 : 10.8;
        if (p.mesh.position.z < minZ) {
          p.mesh.position.z = minZ;
          p.vel.z = Math.abs(p.vel.z) * 0.35;
        } else if (p.mesh.position.z > maxZ) {
          p.mesh.position.z = maxZ;
          p.vel.z = -Math.abs(p.vel.z) * 0.35;
        }
        const floorY = p.restY;
        if (p.mesh.position.y <= floorY) {
          p.mesh.position.y = floorY;
          if (Math.abs(p.vel.y) > 1.6) {
            p.vel.y = -p.vel.y * 0.34;
            p.vel.x *= 0.62;
            p.vel.z *= 0.62;
            p.rotVel.multiplyScalar(0.55);
          } else {
            p.vel.set(0, 0, 0);
            p.rotVel.set(0, 0, 0);
            p.mesh.rotation.x *= 0.25;
            p.mesh.rotation.z *= 0.25;
            p.settled = true;
          }
        }
      }
    }
    if (this.door3FAlarmMat && this.door3FAlarmLight) {
      if (this.door3FOpen) {
        this.door3FAlarmMat.color.set('#22c55e');
        this.door3FAlarmMat.emissive.set('#22c55e');
        this.door3FAlarmLight.color.set('#22c55e');
        this.door3FAlarmLight.intensity = 4.0;
      } else if (this.door3FAlarm) {
        const flash = Math.sin(elapsed * 22) > 0 ? 1 : 0.1;
        this.door3FAlarmMat.color.set('#ef4444');
        this.door3FAlarmMat.emissive.set('#ff0028');
        this.door3FAlarmLight.color.set('#ef4444');
        this.door3FAlarmLight.intensity = 2.0 + flash * 16.0;
      } else {
        this.door3FAlarmMat.color.set('#ef4444');
        this.door3FAlarmMat.emissive.set('#ef4444');
        this.door3FAlarmLight.color.set('#ef4444');
        this.door3FAlarmLight.intensity = 4.0;
      }
    }
    if (this.escAlarmMat && this.escAlarmLight) {
      if (this.escDoorOpen) {
        this.escAlarmMat.color.set('#22c55e');
        this.escAlarmMat.emissive.set('#22c55e');
        this.escAlarmLight.color.set('#22c55e');
        this.escAlarmLight.intensity = 4.0;
      } else if (this.escDoorAlarm) {
        const flash = Math.sin(elapsed * 22) > 0 ? 1 : 0.1;
        this.escAlarmMat.color.set('#ef4444');
        this.escAlarmMat.emissive.set('#ff0028');
        this.escAlarmLight.color.set('#ef4444');
        this.escAlarmLight.intensity = 2.0 + flash * 16.0;
      } else {
        this.escAlarmMat.color.set('#ef4444');
        this.escAlarmMat.emissive.set('#ef4444');
        this.escAlarmLight.color.set('#ef4444');
        this.escAlarmLight.intensity = 4.0;
      }
    }

    // Continuously scroll the 3D Escalator metallic steps!
    if (this.escalatorTex) {
      this.escalatorTex.offset.y -= dt * 0.85;
    }

    if (playerPos && this.sunLight) {
      this.sunLight.position.set(playerPos.x + 100, 130, playerPos.z + 90);
      this.sunLight.target.position.copy(playerPos);
      this.sunLight.target.updateMatrixWorld();
    }
    if (this.tvMat) {
      this.tvMat.emissive.setHSL((elapsed * 0.08) % 1, 0.72, 0.45);
    }
    // Animate the 3D Printer extruder head + rising 3D printed model!
    if (this.printProgress < 1.0 && this.printBuildGroup) {
      this.printProgress = Math.min(1.0, this.printProgress + dt * 0.42);
      const s = this.targetPrintScale || 1.0;
      const h = this.targetPrintHeight || 1.0;
      this.printBuildGroup.scale.set(s, this.printProgress * h, s);
    }
    if (this.printerHead) {
      const fast = this.printProgress < 1.0 ? 2.4 : 1.0;
      this.printerHead.position.x = Math.sin(elapsed * 4.5 * fast) * 0.45;
      this.printerHead.position.z = Math.cos(elapsed * 2.7 * fast) * 0.35;
      this.printerHead.position.y = 1.65 + this.printProgress * 0.42;
    }
    // Flicker the outdoor Campfire flames & warm light!
    this.campfireFlames.forEach((fl, i) => {
      fl.scale.set(0.85 + Math.sin(elapsed * 11 + i) * 0.2, 0.8 + Math.cos(elapsed * 14 + i * 2) * 0.28, 0.85 + Math.sin(elapsed * 9 + i) * 0.2);
    });
    if (this.campfireLight) {
      this.campfireLight.intensity = 4.8 + Math.sin(elapsed * 15) * 1.4;
    }
    for (const c of this.storeCoins) {
      c.rotation.y = elapsed * 2.6;
      c.position.y = 3.2 + Math.sin(elapsed * 3.4) * 0.35;
    }
    // 🍣🔄 Animate Infinite Random Conveyor-Belt Sushi Table on 2F!
    if (this.sushiBeltTex) {
      this.sushiBeltTex.offset.y = (this.sushiBeltTex.offset.y - dt * 1.15) % 1;
    }
    if (this.sushiBeltItems && this.sushiBeltItems.length > 0) {
      const hs = this.sushiBeltCenter.halfStraight; // 2.35
      const rad = this.sushiBeltCenter.radius;      // 1.45
      const straightLen = hs * 2;
      const arcLen = Math.PI * rad;
      const totalLen = straightLen * 2 + arcLen * 2;
      const beltSpeed = 0.048; // Smooth appetizing conveyor glide speed!

      for (const item of this.sushiBeltItems) {
        const prevU = item.u;
        item.u = (item.u + dt * beltSpeed) % 1;
        // Every time a plate loops through the chef's kitchen hatch (wraps past 0), RANDOMIZE into a brand new sushi & plate color!
        if (item.u < prevU) {
          item.variants[item.activeVariant].visible = false;
          const nextV = Math.floor(Math.random() * item.variants.length);
          item.activeVariant = nextV;
          item.variants[nextV].visible = true;
          item.plateMesh.material = item.plateMats[Math.floor(Math.random() * item.plateMats.length)];
        }
        let d = item.u * totalLen;
        let lx = 0;
        let lz = 0;
        let yaw = 0;
        if (d < straightLen) {
          // Top straight (-hs -> +hs at z = -rad)
          lx = -hs + d;
          lz = -rad;
          yaw = 0;
        } else if (d < straightLen + arcLen) {
          // Right semicircle
          const a = -Math.PI / 2 + ((d - straightLen) / arcLen) * Math.PI;
          lx = hs + Math.cos(a) * rad;
          lz = Math.sin(a) * rad;
          yaw = -a - Math.PI / 2;
        } else if (d < straightLen * 2 + arcLen) {
          // Bottom straight (+hs -> -hs at z = +rad)
          lx = hs - (d - straightLen - arcLen);
          lz = rad;
          yaw = Math.PI;
        } else {
          // Left semicircle (passes through Chef Hatch for fresh random sushi!)
          const a = Math.PI / 2 + ((d - straightLen * 2 - arcLen) / arcLen) * Math.PI;
          lx = -hs + Math.cos(a) * rad;
          lz = Math.sin(a) * rad;
          yaw = -a - Math.PI / 2;
        }
        item.group.position.set(lx, 1.27, lz);
        item.group.rotation.y = yaw;
      }
    }

    if (this.poolTreasureGroup) {
      // Gently bob the floating pool diamonds, gold coins & $100 dollar bills on the water surface!
      this.poolTreasureGroup.position.y = Math.sin(elapsed * 2.2) * 0.055;
    }

    // 🏭🔄⬇️ Animate 4F Gold · Emerald · Cash Conveyor Belt & Drop Chute falling straight onto 3F!
    if (this.factoryBeltTex) {
      this.factoryBeltTex.offset.x = (this.factoryBeltTex.offset.x - dt * 1.45) % 1;
    }
    if (this.factoryConveyorItems && this.factoryConveyorItems.length > 0) {
      for (const item of this.factoryConveyorItems) {
        item.phase = (item.phase + dt * 0.14) % 1;
        if (item.phase < 0.68) {
          // Riding cleanly along the 4F conveyor belt from machines (-13.0) to drop chute edge (+7.4)!
          const t = item.phase / 0.68;
          item.mesh.position.set(-13.0 + t * 20.4, 19.62, item.laneZ);
          item.mesh.rotation.set(0, elapsed * 1.5 + item.bounceOffset, 0);
        } else if (item.phase < 0.88) {
          // Falling straight down through the 4F open drop chute onto the 3rd floor!
          const tf = (item.phase - 0.68) / 0.2;
          const xFall = 7.4 + tf * 1.4;
          const yFall = 19.62 - tf * tf * 7.12;
          item.mesh.position.set(xFall, Math.max(12.5, yFall), item.laneZ);
          item.mesh.rotation.x += dt * 7.5;
          item.mesh.rotation.z += dt * 6.0;
        } else {
          // Landed & bouncing briefly on the 3F treasure pile before cycling back into the 4F factory!
          const tb = (item.phase - 0.88) / 0.12;
          const hop = Math.sin(tb * Math.PI) * 0.65;
          item.mesh.position.set(8.8 + tb * 1.6, 12.5 + hop, item.laneZ + (tb - 0.5) * 0.4);
          item.mesh.rotation.y += dt * 4.0;
        }
      }
    }

    // 👐 Pushable Cash Bundles, Gold Bars, Emeralds & Overflow Treasure! Walk near them to push them around!
    if (playerPos) {
      const pushList = this.pushableTreasures || [];
      for (const pt of pushList) {
        if (Math.abs(playerPos.y - pt.floorY) < 2.2) {
          const dx = pt.mesh.position.x - playerPos.x;
          const dz = pt.mesh.position.z - playerPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.65 && dist > 0.001) {
            const pushStr = (1.65 - dist) * 14.0;
            pt.vel.x += (dx / dist) * pushStr * dt * 10;
            pt.vel.z += (dz / dist) * pushStr * dt * 10;
          }
        }
        if (pt.vel.lengthSq() > 0.001) {
          pt.mesh.position.x = THREE.MathUtils.clamp(pt.mesh.position.x + pt.vel.x * dt, -21.5, 21.5);
          pt.mesh.position.z = THREE.MathUtils.clamp(pt.mesh.position.z + pt.vel.z * dt, -22.5, 10.5);
          pt.mesh.rotation.y += (pt.vel.x - pt.vel.z) * dt * 0.8;
          pt.vel.multiplyScalar(Math.pow(0.08, dt));
        }
      }
      // Also allow pushing settled 3F door-overflow pieces when Sans walks through them!
      if (this._overflowPieces) {
        for (const p of this._overflowPieces) {
          if (!p.settled || Math.abs(playerPos.y - p.mesh.position.y) > 2.2) continue;
          const dx = p.mesh.position.x - playerPos.x;
          const dz = p.mesh.position.z - playerPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.55 && dist > 0.001) {
            p.vel.x = (dx / dist) * 5.8;
            p.vel.z = (dz / dist) * 5.8;
            p.vel.y = 1.4;
            p.settled = false;
          }
        }
      }
    }

    for (const p of this.portals) {
      p.portal.update(elapsed);
      if (p.cooldown > 0) p.cooldown -= dt;
    }
  }
}

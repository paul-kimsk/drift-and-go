import * as THREE from 'three';

function createStoreSignTexture(titleKr = '🏪 24시 편의점', subText = '[B] 드리프트 코인으로 구매!') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');

  // Crisp dark navy base + Korean 24H convenience store neon stripes!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 160);

  // Top & bottom tricolor neon bands (emerald / orange / sky)
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 16, 512, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 144, 512, 16);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleKr, 256, 68);

  ctx.fillStyle = '#fde047';
  ctx.font = '800 24px sans-serif';
  ctx.fillText(subText, 256, 116);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds a recognizable, glowing 3D 24-Hour Korean Convenience Store (24시 편의점)
 * complete with neon fascia bands, transparent glass windows, interior snack shelves,
 * glowing door, and a Drive-Thru / Walk-Up Shopping Pad with a floating spinning coin!
 */
export function createConvenienceStoreMesh(titleKr = '🏪 24시 편의점') {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });
  const greenBandMat = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    emissive: '#16a34a',
    emissiveIntensity: 1.8,
  });
  const orangeBandMat = new THREE.MeshStandardMaterial({
    color: '#f97316',
    emissive: '#ea580c',
    emissiveIntensity: 1.6,
  });
  const cyanBandMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 1.6,
  });

  // Main store shell (back & side walls + roof)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 5.4, 1.2), wallMat);
  backWall.position.set(0, 2.7, -3.4);
  backWall.castShadow = true;
  const sideWallL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.4, 8), wallMat);
  sideWallL.position.set(-6.55, 2.7, 0);
  const sideWallR = sideWallL.clone();
  sideWallR.position.x = 6.55;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.9, 9.6), trimMat);
  roof.position.set(0, 5.75, 0.4);
  roof.castShadow = true;

  // Bright warm interior floor & glowing ceiling inside the store
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(13.2, 7.6),
    new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde68a', emissiveIntensity: 0.4 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.08, 0);

  // Colorful 3D Snack Shelves & Drink Fridges visible through the glass windows!
  const shelfColors = ['#ef4444', '#38bdf8', '#facc15', '#a855f7', '#22c55e'];
  for (let i = 0; i < 4; i++) {
    const sx = -4.2 + i * 2.8;
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.6, 0.8), trimMat);
    rack.position.set(sx, 1.35, -1.9);
    group.add(rack);
    for (let r = 0; r < 3; r++) {
      const itemRow = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.42, 0.9),
        new THREE.MeshStandardMaterial({
          color: shelfColors[(i + r) % shelfColors.length],
          emissive: shelfColors[(i + r) % shelfColors.length],
          emissiveIntensity: 0.45,
        })
      );
      itemRow.position.set(sx, 0.7 + r * 0.75, -1.85);
      group.add(itemRow);
    }
  }

  // Front glass storefront + glowing automatic sliding door
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#bae6fd',
    emissive: '#38bdf8',
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    metalness: 0.15,
  });
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(12.6, 4.4, 0.16), glassMat);
  frontGlass.position.set(0, 2.3, 3.85);

  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 3.3, 0.28),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.4 })
  );
  doorFrame.position.set(0, 1.7, 3.92);
  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.0, 0.32),
    new THREE.MeshBasicMaterial({ color: '#fef9c3', transparent: true, opacity: 0.5 })
  );
  doorGlass.position.set(0, 1.6, 3.94);

  // Iconic Tricolor Neon Roof Fascia Bands wrapping the front awning!
  const bandGreen = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.42, 0.4), greenBandMat);
  bandGreen.position.set(0, 6.2, 5.05);
  const bandOrange = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.24, 0.4), orangeBandMat);
  bandOrange.position.set(0, 5.82, 5.05);
  const bandCyan = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.28, 0.4), cyanBandMat);
  bandCyan.position.set(0, 5.48, 5.05);

  // Big Glowing Signboard above the roof
  const signTex = createStoreSignTexture(titleKr);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 3.2, 0.45),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signBoard.position.set(0, 8.1, 4.8);

  // Glowing Drive-Thru / Walk-Up Shopping Zone Pad right in front of the door!
  const shopPad = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 6.8),
    new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.28 })
  );
  shopPad.rotation.x = -Math.PI / 2;
  shopPad.position.set(0, 0.14, 8.4);

  // Glowing perimeter ring + spinning giant gold Coin hologram over the shopping pad!
  const coinGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.24, 20);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({
    color: '#facc15',
    emissive: '#f59e0b',
    emissiveIntensity: 1.6,
    metalness: 0.85,
    roughness: 0.2,
  });
  const floatingCoin = new THREE.Mesh(coinGeo, coinMat);
  floatingCoin.position.set(0, 3.2, 8.4);

  group.add(
    backWall,
    sideWallL,
    sideWallR,
    roof,
    floor,
    frontGlass,
    doorFrame,
    doorGlass,
    bandGreen,
    bandOrange,
    bandCyan,
    signBoard,
    shopPad,
    floatingCoin
  );

  return { group, floatingCoin };
}

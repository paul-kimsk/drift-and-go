import * as THREE from 'three';

function createVortexTexture(primaryHex, secondaryHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;

  // Glowing radial portal core
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 122);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, primaryHex);
  grad.addColorStop(0.72, secondaryHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  // Swirl energy arms
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  for (let arm = 0; arm < 6; arm++) {
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let step = 0; step <= 26; step++) {
      const t = step / 26;
      const ang = (arm / 6) * Math.PI * 2 + t * 3.4;
      const r = t * 112;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (step === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return new THREE.CanvasTexture(c);
}

function createPortalLabelTexture(titleKr, subtitleEn, accentHex) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#090d1a';
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 752, 176);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleKr, 384, 76);

  ctx.fillStyle = accentHex;
  ctx.font = '800 30px sans-serif';
  ctx.fillText(subtitleEn, 384, 138);

  return new THREE.CanvasTexture(c);
}

/**
 * Creates a glowing, animated 3D Swirling Exit Portal Gate!
 */
export function createPortalGate({
  titleKr = '🌀 나가는 포털',
  subtitleEn = 'EXIT PORTAL',
  primaryColor = '#38bdf8',
  secondaryColor = '#a855f7',
  radius = 4.6,
}) {
  const group = new THREE.Group();

  // Outer glowing energy torus ring
  const outerRingMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    emissive: primaryColor,
    emissiveIntensity: 3.0,
    metalness: 0.4,
    roughness: 0.2,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.36, 12, 36), outerRingMat);
  outerRing.position.y = radius + 0.35;
  group.add(outerRing);

  // Secondary counter-spinning accented energy ring
  const innerRingMat = new THREE.MeshStandardMaterial({
    color: secondaryColor,
    emissive: secondaryColor,
    emissiveIntensity: 2.6,
    roughness: 0.2,
  });
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.55, 0.18, 10, 28), innerRingMat);
  innerRing.position.y = radius + 0.35;
  group.add(innerRing);

  // Swirling translucent portal vortex plane
  const vortexTex = createVortexTexture(primaryColor, secondaryColor);
  const vortexMat = new THREE.MeshBasicMaterial({
    map: vortexTex,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const vortexDisc = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.25, 32), vortexMat);
  vortexDisc.position.y = radius + 0.35;
  group.add(vortexDisc);

  // Glowing floor guide strip leading straight into the portal
  const padMat = new THREE.MeshBasicMaterial({
    color: primaryColor,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.1, 18), padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.08, -3);
  group.add(pad);

  // Floating overhead glowing label sign
  const signTex = createPortalLabelTexture(titleKr, subtitleEn, primaryColor);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 2.9, 0.35),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.95,
    })
  );
  signMesh.position.y = radius * 2 + 2.5;
  group.add(signMesh);

  // Point light illuminating the road around the portal
  const light = new THREE.PointLight(primaryColor, 8, 26);
  light.position.set(0, radius, 0);
  group.add(light);

  return {
    group,
    update(elapsed) {
      vortexDisc.rotation.z = elapsed * 2.4;
      innerRing.rotation.z = -elapsed * 1.6;
      const pulse = 1 + Math.sin(elapsed * 4.2) * 0.04;
      outerRing.scale.set(pulse, pulse, 1);
      vortexMat.opacity = 0.78 + Math.sin(elapsed * 5.0) * 0.14;
    },
  };
}

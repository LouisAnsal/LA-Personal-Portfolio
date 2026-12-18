import * as THREE from 'three';

/**
 * Exact 3D extruded geometric "LA" monogram matching Context/name logo.png.
 * Solid beveled geometry with no line/wireframe overlays.
 */
export function createLALogoGroup(
  bodyMat: THREE.Material,
  _unused?: undefined,
  scale = 1
): THREE.Group {
  const group = new THREE.Group();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.28,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.045,
  };

  // Left + Bottom "L" chevron bar (with uniform parallel gap at bottom-right matching top gap)
  const lShape = new THREE.Shape();
  lShape.moveTo(-2.15, -1.85);
  lShape.lineTo(0.0, 2.05);
  lShape.lineTo(0.31, 1.49);
  lShape.lineTo(-1.2, -1.25);
  lShape.lineTo(0.94, -1.25);
  lShape.lineTo(1.27, -1.85);
  lShape.closePath();

  // Right angled "A" bar + horizontal crossbar (all strokes & gaps strictly parallel)
  const aShape = new THREE.Shape();
  aShape.moveTo(0.42, 1.29);
  aShape.lineTo(0.11, 0.73);
  aShape.lineTo(0.61, -0.18);
  aShape.lineTo(-0.35, -0.18);
  aShape.lineTo(-0.66, -0.74);
  aShape.lineTo(0.92, -0.74);
  aShape.lineTo(1.53, -1.85);
  aShape.lineTo(2.15, -1.85);
  aShape.closePath();

  const lGeo = new THREE.ExtrudeGeometry(lShape, extrudeSettings);
  const aGeo = new THREE.ExtrudeGeometry(aShape, extrudeSettings);
  lGeo.translate(0, 0, -0.14);
  aGeo.translate(0, 0, -0.14);

  group.add(new THREE.Mesh(lGeo, bodyMat), new THREE.Mesh(aGeo, bodyMat));
  group.scale.setScalar(scale);
  return group;
}

/**
 * Soft radial ethereal glow texture.
 */
export function createGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, 'rgba(255,255,255,0.92)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.42)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Faceted floating obsidian monolith rocks.
 */
export function createFloatingRocks(
  count: number,
  spreadX: number,
  spreadY: number,
  spreadZ: number,
  mat: THREE.Material,
  seed = 1
): {
  group: THREE.Group;
  items: Array<{
    mesh: THREE.Mesh;
    baseY: number;
    speed: number;
    phase: number;
    rot: THREE.Vector3;
  }>;
} {
  const group = new THREE.Group();
  const items: Array<{
    mesh: THREE.Mesh;
    baseY: number;
    speed: number;
    phase: number;
    rot: THREE.Vector3;
  }> = [];
  const baseGeo = new THREE.DodecahedronGeometry(1, 0);

  let s = seed * 9973;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(baseGeo, mat);
    const angle = rand() * Math.PI * 2;
    const radius = 3.4 + rand() * spreadX;
    const x = Math.cos(angle) * radius;
    const y = (rand() - 0.5) * spreadY;
    const z = Math.sin(angle) * (2.2 + rand() * spreadZ);
    mesh.position.set(x, y, z);
    mesh.scale.set(0.16 + rand() * 0.52, 0.24 + rand() * 0.85, 0.16 + rand() * 0.48);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    group.add(mesh);
    items.push({
      mesh,
      baseY: y,
      speed: 0.4 + rand() * 0.7,
      phase: rand() * Math.PI * 2,
      rot: new THREE.Vector3(
        (rand() - 0.5) * 0.22,
        (rand() - 0.5) * 0.3,
        (rand() - 0.5) * 0.16
      ),
    });
  }

  return { group, items };
}

/**
 * Iridescent cybercore procedural studio texture for PMREM reflections.
 */
export function createCyberChromeEnvTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#120826');
  bg.addColorStop(0.38, '#2d1054');
  bg.addColorStop(0.5, '#090912');
  bg.addColorStop(0.68, '#0c2742');
  bg.addColorStop(1, '#050508');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const blobs: Array<[number, number, number, string]> = [
    [220, 140, 210, 'rgba(236, 72, 153, 0.92)'],
    [520, 110, 240, 'rgba(255, 255, 255, 0.96)'],
    [820, 155, 220, 'rgba(56, 189, 248, 0.92)'],
    [140, 340, 190, 'rgba(168, 85, 247, 0.85)'],
    [680, 355, 200, 'rgba(245, 158, 11, 0.65)'],
    [920, 320, 180, 'rgba(232, 121, 249, 0.85)'],
  ];
  blobs.forEach(([x, y, r, color]) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color.replace(/[\d.]+\)$/, '0.32)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(0, 210, w, 5);
  ctx.fillStyle = 'rgba(125,211,252,0.75)';
  ctx.fillRect(0, 275, w, 3);
  ctx.fillStyle = 'rgba(244,114,182,0.7)';
  ctx.fillRect(0, 165, w, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

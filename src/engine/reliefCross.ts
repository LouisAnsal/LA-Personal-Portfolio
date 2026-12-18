import * as THREE from 'three';

function boxBlurFloat(
  src: Float32Array,
  w: number,
  h: number,
  passes: number,
  radius = 1
): Float32Array {
  let curr = new Float32Array(src);
  let next = new Float32Array(src.length);

  for (let p = 0; p < passes; p++) {
    // Horizontal pass
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let cnt = 0;
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < w) {
            sum += curr[row + nx];
            cnt++;
          }
        }
        next[row + x] = sum / cnt;
      }
    }
    // Vertical pass
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let cnt = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const ny = y + dy;
          if (ny >= 0 && ny < h) {
            sum += next[ny * w + x];
            cnt++;
          }
        }
        curr[y * w + x] = sum / cnt;
      }
    }
  }

  return curr;
}

/**
 * Builds a smooth, indexed, glitter-free 3D bas-relief Jesus Youth Cross sculpture
 * from public/jy-cross-relief.jpg with satin cybercore metallic reflections.
 */
export function createReliefCrossGroup(
  baseChromeMat: THREE.MeshPhysicalMaterial,
  imageUrl = `${import.meta.env.BASE_URL}jy-cross-relief.jpg`
): THREE.Group {
  const container = new THREE.Group();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = imageUrl;

  img.onload = () => {
    const cw = 768;
    const ch = Math.round((img.height / img.width) * cw);

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, cw, ch);
    const imgData = ctx.getImageData(0, 0, cw, ch);
    const pixels = imgData.data;

    // 1. Compute luminance [0..1]
    const total = cw * ch;
    const lum = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      lum[i] =
        (0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2]) /
        255;
    }

    // 2. Flood-fill exterior dark background from borders so interior shadows stay solid
    const outside = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    const bgThreshold = 0.14;

    const tryEnqueue = (idx: number) => {
      if (!outside[idx] && lum[idx] < bgThreshold) {
        outside[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < cw; x++) {
      tryEnqueue(x);
      tryEnqueue((ch - 1) * cw + x);
    }
    for (let y = 0; y < ch; y++) {
      tryEnqueue(y * cw);
      tryEnqueue(y * cw + (cw - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % cw;
      const y = (idx - x) / cw;
      if (x > 0) tryEnqueue(idx - 1);
      if (x < cw - 1) tryEnqueue(idx + 1);
      if (y > 0) tryEnqueue(idx - cw);
      if (y < ch - 1) tryEnqueue(idx + cw);
    }

    // Smooth mask for anti-aliased alpha silhouette & rounded cast-metal edge profile
    const rawInside = new Float32Array(total);
    const maskedLum = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      rawInside[i] = outside[i] ? 0 : 1;
      maskedLum[i] = outside[i] ? 0 : lum[i];
    }
    const smoothAlpha = boxBlurFloat(rawInside, cw, ch, 2, 2);
    const bevelMask = boxBlurFloat(rawInside, cw, ch, 4, 4);
    // Pre-smooth luminance (3 passes) so reflections glide smoothly across forms with zero glitter
    const smoothLumForNormals = boxBlurFloat(maskedLum, cw, ch, 3, 2);

    // 3. Build high-res Albedo+Alpha texture & smooth Sobel Normal Map
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = cw;
    colorCanvas.height = ch;
    const colorCtx = colorCanvas.getContext('2d')!;
    const colorImg = colorCtx.createImageData(cw, ch);
    const cd = colorImg.data;

    const normCanvas = document.createElement('canvas');
    normCanvas.width = cw;
    normCanvas.height = ch;
    const normCtx = normCanvas.getContext('2d')!;
    const normImg = normCtx.createImageData(cw, ch);
    const nd = normImg.data;

    const sampleN = (x: number, y: number, fallback: number) => {
      const cx = Math.max(0, Math.min(cw - 1, x));
      const cy = Math.max(0, Math.min(ch - 1, y));
      const idx = cy * cw + cx;
      return outside[idx] ? fallback : smoothLumForNormals[idx];
    };

    const normalStrength = 2.0;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = y * cw + x;
        const p = idx * 4;

        // Brighter sculptural silver-chrome shading with crisp crevice contrast
        const lVal = lum[idx];
        const shade = Math.min(1, 0.36 + Math.pow(lVal, 0.8) * 0.72);
        cd[p] = Math.round(shade * 242);
        cd[p + 1] = Math.round(shade * 246);
        cd[p + 2] = Math.round(shade * 255);
        cd[p + 3] = Math.round(Math.max(0, Math.min(1, smoothAlpha[idx])) * 255);

        if (outside[idx]) {
          nd[p] = 128;
          nd[p + 1] = 128;
          nd[p + 2] = 255;
          nd[p + 3] = 255;
          continue;
        }

        const c = smoothLumForNormals[idx];
        const tl = sampleN(x - 1, y - 1, c);
        const t = sampleN(x, y - 1, c);
        const tr = sampleN(x + 1, y - 1, c);
        const l = sampleN(x - 1, y, c);
        const r = sampleN(x + 1, y, c);
        const bl = sampleN(x - 1, y + 1, c);
        const b = sampleN(x, y + 1, c);
        const br = sampleN(x + 1, y + 1, c);

        const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
        const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
        let nx = -dX;
        let ny = dY;
        let nz = 1.0;
        const inv = 1 / Math.hypot(nx, ny, nz);
        nx *= inv;
        ny *= inv;
        nz *= inv;

        nd[p] = Math.round((nx * 0.5 + 0.5) * 255);
        nd[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nd[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nd[p + 3] = 255;
      }
    }
    colorCtx.putImageData(colorImg, 0, 0);
    normCtx.putImageData(normImg, 0, 0);

    const colorMap = new THREE.CanvasTexture(colorCanvas);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.anisotropy = 8;

    const normalMap = new THREE.CanvasTexture(normCanvas);
    normalMap.anisotropy = 8;

    // 4. Build an INDEXED double-sided 3D sculpted mesh (shared vertices -> smooth interpolated normals, zero glitter!)
    const cols = 190;
    const rows = Math.round((ch / cw) * cols);
    const vCols = cols + 1;
    const vRows = rows + 1;
    const vertPerSide = vCols * vRows;

    // Broad smooth heightfield for 3D relief curvature
    const smoothReliefHeight = boxBlurFloat(maskedLum, cw, ch, 4, 3);

    const worldH = 6.5;
    const worldW = worldH * (cw / ch);
    const baseDepth = 0.16;
    const reliefAmp = 0.36;

    // Front vertices [0 .. vertPerSide - 1], Back vertices [vertPerSide .. 2 * vertPerSide - 1]
    const positions = new Float32Array(vertPerSide * 2 * 3);
    const uvs = new Float32Array(vertPerSide * 2 * 2);

    for (let iy = 0; iy < vRows; iy++) {
      const v = 1 - iy / rows;
      const py = Math.min(ch - 1, Math.round((iy / rows) * (ch - 1)));
      const y = (0.5 - iy / rows) * worldH;

      for (let ix = 0; ix < vCols; ix++) {
        const u = ix / cols;
        const px = Math.min(cw - 1, Math.round((ix / cols) * (cw - 1)));
        const x = (u - 0.5) * worldW;

        const pIdx = py * cw + px;
        // Quarter-round elliptical edge curve so front & back meet seamlessly at z = 0 around the silhouette
        const edgeFactor = Math.sqrt(
          Math.max(0, Math.min(1, (bevelMask[pIdx] - 0.28) / 0.72))
        );
        const h = smoothReliefHeight[pIdx];
        const zf = edgeFactor * (baseDepth + h * reliefAmp);
        const zb = -edgeFactor * baseDepth;

        const fVi = iy * vCols + ix;
        const bVi = vertPerSide + fVi;

        positions[fVi * 3] = x;
        positions[fVi * 3 + 1] = y;
        positions[fVi * 3 + 2] = zf;
        uvs[fVi * 2] = u;
        uvs[fVi * 2 + 1] = v;

        positions[bVi * 3] = x;
        positions[bVi * 3 + 1] = y;
        positions[bVi * 3 + 2] = zb;
        uvs[bVi * 2] = u;
        uvs[bVi * 2 + 1] = v;
      }
    }

    const indices: number[] = [];
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const a = gy * vCols + gx;
        const b = a + 1;
        const c = (gy + 1) * vCols + gx;
        const d = c + 1;

        // Cull quads completely outside the cross silhouette for performance
        const py = Math.min(ch - 1, Math.round(((gy + 0.5) / rows) * (ch - 1)));
        const px = Math.min(cw - 1, Math.round(((gx + 0.5) / cols) * (cw - 1)));
        if (bevelMask[py * cw + px] < 0.05) continue;

        // Front quad (CCW +Z)
        indices.push(a, c, d, a, d, b);

        // Back quad (CCW -Z)
        const ba = vertPerSide + a;
        const bb = vertPerSide + b;
        const bc = vertPerSide + c;
        const bd = vertPerSide + d;
        indices.push(ba, bd, bc, ba, bb, bd);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    // Bright polished-satin cybercore chrome: smooth broad light reflections without pinpoint glitter
    const reliefMat = baseChromeMat.clone();
    reliefMat.color = new THREE.Color('#ffffff');
    reliefMat.map = colorMap;
    reliefMat.normalMap = normalMap;
    reliefMat.normalScale = new THREE.Vector2(0.65, 0.65);
    reliefMat.alphaTest = 0.45;
    reliefMat.metalness = 0.7;
    reliefMat.roughness = 0.23;
    reliefMat.clearcoat = 0.5;
    reliefMat.clearcoatRoughness = 0.22;
    reliefMat.clearcoatNormalMap = normalMap;
    reliefMat.clearcoatNormalScale = new THREE.Vector2(0.22, 0.22);
    reliefMat.iridescence = 0.85;
    reliefMat.envMapIntensity = 2.1;

    const mesh = new THREE.Mesh(geometry, reliefMat);
    container.add(mesh);
  };

  return container;
}

import * as THREE from 'three';

/**
 * Dual-sided animated 3D ocean surface at y = 0.
 * - Viewed from above: dark midnight waves with Fresnel cyan/violet reflections & moonlight glints.
 * - Viewed from below: glowing cyan-teal Snell's window & rippling surface caustics.
 */
export function createOceanSurface(): {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
} {
  const geo = new THREE.PlaneGeometry(480, 480, 148, 148);
  geo.rotateX(-Math.PI / 2);

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3() },
      uLogoPos: { value: new THREE.Vector3(2.8, 0.0, 0.0) },
      uAccent: { value: new THREE.Color('#38bdf8') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWaveH;

      float waveHeight(vec2 p, float t) {
        float w = 0.0;
        w += sin(p.x * 0.14 + t * 0.95) * 0.34;
        w += cos(p.y * 0.12 - t * 0.78) * 0.30;
        w += sin((p.x * 0.24 + p.y * 0.19) + t * 1.45) * 0.16;
        w += cos((p.x * 0.42 - p.y * 0.36) - t * 2.05) * 0.08;
        return w;
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float h = waveHeight(wp.xz, uTime);
        wp.y += h;
        vWorldPos = wp.xyz;
        vWaveH = h;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform vec3 uLogoPos;
      uniform vec3 uAccent;
      varying vec3 vWorldPos;
      varying float vWaveH;

      // Analytical micro-ripples for crisp realistic specular water sheen
      vec3 calcNormal(vec2 p, float t) {
        float eps = 0.22;
        float hL = sin((p.x - eps) * 0.14 + t * 0.95) * 0.34
                 + sin(((p.x - eps) * 0.24 + p.y * 0.19) + t * 1.45) * 0.16
                 + sin((p.x - eps) * 0.85 + p.y * 0.6 + t * 2.4) * 0.045;
        float hR = sin((p.x + eps) * 0.14 + t * 0.95) * 0.34
                 + sin(((p.x + eps) * 0.24 + p.y * 0.19) + t * 1.45) * 0.16
                 + sin((p.x + eps) * 0.85 + p.y * 0.6 + t * 2.4) * 0.045;
        float hD = cos((p.y - eps) * 0.12 - t * 0.78) * 0.30
                 + sin((p.x * 0.24 + (p.y - eps) * 0.19) + t * 1.45) * 0.16
                 + cos(p.x * 0.65 - (p.y - eps) * 0.92 - t * 2.2) * 0.045;
        float hU = cos((p.y + eps) * 0.12 - t * 0.78) * 0.30
                 + sin((p.x * 0.24 + (p.y + eps) * 0.19) + t * 1.45) * 0.16
                 + cos(p.x * 0.65 - (p.y + eps) * 0.92 - t * 2.2) * 0.045;
        return normalize(vec3(hL - hR, 2.0 * eps, hD - hU));
      }

      void main() {
        vec3 N = calcNormal(vWorldPos.xz, uTime);
        vec3 V = normalize(uCamPos - vWorldPos);
        float dist = length(uCamPos - vWorldPos);

        if (gl_FrontFacing) {
          // ABOVE SEA VIEW: deep midnight ocean + Fresnel iridescence + logo reflection
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
          vec3 deepWater = vec3(0.012, 0.045, 0.095);
          vec3 crestTint = vec3(0.04, 0.22, 0.34) * smoothstep(-0.35, 0.65, vWaveH);
          vec3 skyReflect = mix(vec3(0.08, 0.14, 0.28), vec3(0.42, 0.24, 0.68), fresnel);

          // Moon / key directional highlight
          vec3 L = normalize(vec3(0.25, 0.55, -0.8));
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 96.0);

          // Luminous shimmering reflection right under the LA monogram
          float logoDist = length(vWorldPos.xz - uLogoPos.xz);
          float logoGlow = exp(-logoDist * 0.16) * (0.55 + 0.45 * sin(logoDist * 1.8 - uTime * 2.6));
          vec3 logoReflect = mix(vec3(0.65, 0.45, 0.95), vec3(0.35, 0.82, 1.0), 0.5) * logoGlow * 0.55;

          vec3 col = mix(deepWater + crestTint * 0.45, skyReflect, fresnel * 0.78);
          col += vec3(0.75, 0.88, 1.0) * spec * 1.15;
          col += logoReflect;

          // Smooth horizon fog blend
          float fogFactor = 1.0 - exp(-dist * dist * 0.000085);
          col = mix(col, vec3(0.018, 0.03, 0.07), clamp(fogFactor, 0.0, 1.0));
          gl_FragColor = vec4(col, 0.94);
        } else {
          // UNDERWATER LOOKING UP: glowing Snell's window fades completely to 0 before Station 01 (-58)
          vec3 Ndown = -N;
          float ndotv = max(dot(Ndown, V), 0.0);
          float snell = smoothstep(0.18, 0.88, ndotv);

          float caustic = 0.5 + 0.5 * sin(vWorldPos.x * 0.55 + uTime * 1.6)
                        * cos(vWorldPos.z * 0.55 - uTime * 1.3);
          vec3 deepUnder = vec3(0.005, 0.03, 0.06);
          vec3 surfaceLight = mix(vec3(0.10, 0.50, 0.68), vec3(0.45, 0.82, 0.96), caustic * 0.65);

          vec3 col = mix(deepUnder, surfaceLight, snell * 0.82);
          float depthVis = smoothstep(-40.0, -4.0, uCamPos.y);
          float distFade = exp(-dist * 0.025);
          float alpha = 0.85 * distFade * depthVis;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(0, 0, -145);
  return { mesh, material };
}

/**
 * Glossy specular underwater air-bubble sprite texture.
 */
export function createBubbleTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const r = size * 0.4;

  ctx.clearRect(0, 0, size, size);

  // Subtle translucent interior + bright rim
  const body = ctx.createRadialGradient(c, c, r * 0.15, c, c, r);
  body.addColorStop(0, 'rgba(186, 230, 253, 0.05)');
  body.addColorStop(0.68, 'rgba(125, 211, 252, 0.16)');
  body.addColorStop(0.92, 'rgba(224, 242, 254, 0.72)');
  body.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp top-left specular catchlight dot
  const spec = ctx.createRadialGradient(c - r * 0.34, c - r * 0.34, 0, c - r * 0.34, c - r * 0.34, r * 0.28);
  spec.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.arc(c - r * 0.34, c - r * 0.34, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Rising underwater bubbles with helical wobble.
 */
export function createBubblesSystem(bubbleTex: THREE.CanvasTexture): {
  points: THREE.Points;
  update: (time: number, dt: number, splashBoost: number) => void;
} {
  const count = 820;
  const positions = new Float32Array(count * 3);
  const baseX = new Float32Array(count);
  const baseZ = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 160;
    const y = -0.6 - Math.random() * 126;
    const z = 14 - Math.random() * 375;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    baseX[i] = x;
    baseZ[i] = z;
    speeds[i] = 0.65 + Math.random() * 1.45;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.42,
    map: bubbleTex,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);

  return {
    points,
    update: (time, dt, splashBoost) => {
      const arr = geo.attributes.position.array as Float32Array;
      const mult = 1 + splashBoost * 3.2;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        arr[idx + 1] += speeds[i] * mult * dt;
        arr[idx] = baseX[i] + Math.sin(time * 1.3 + phases[i]) * 0.42;
        arr[idx + 2] = baseZ[i] + Math.cos(time * 1.1 + phases[i]) * 0.36;
        if (arr[idx + 1] > -0.35) {
          arr[idx + 1] = -126.5;
        }
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = 0.65 + splashBoost * 0.3;
    },
  };
}

/**
 * Volumetric sunlit underwater god-rays descending from y = 0 into the ocean depths.
 */
export function createGodRaysSystem(stationAnchors: Array<[number, number, number]>): {
  group: THREE.Group;
  update: (time: number) => void;
} {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        // Soft horizontal beam profile + vertical depth fade from surface (vUv.y = 1) downward
        float horiz = sin(vUv.x * 3.14159265);
        horiz = pow(max(horiz, 0.0), 2.2);

        float shimmer = 0.62 + 0.38 * sin(vUv.x * 16.0 + uTime * 0.85 + vUv.y * 4.0)
                      * cos(vUv.x * 9.0 - uTime * 0.55);

        float vertFade = smoothstep(0.0, 0.78, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        float alpha = horiz * vertFade * shimmer * 0.085;

        vec3 col = mix(vec3(0.04, 0.28, 0.44), vec3(0.35, 0.72, 0.88), vUv.y);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const geo = new THREE.PlaneGeometry(11.5, 30);

  // Subtle sunlit shafts only in the upper twilight plunge zone (fading away as you dive into the dark abyss)
  const plungeAnchors: Array<[number, number]> = [
    [-8, -16],
    [-16, -28],
    [-22, -42],
    [6, -22],
  ];
  plungeAnchors.forEach(([ax, az], i) => {
    const ray = new THREE.Mesh(geo, mat);
    ray.position.set(ax, -15.2, az);
    ray.rotation.y = i * 0.9;
    ray.rotation.z = 0.14;
    group.add(ray);
  });
  void stationAnchors;

  return {
    group,
    update: (time) => {
      mat.uniforms.uTime.value = time;
    },
  };
}

/**
 * Post-processing Underwater Fluid Refraction, Optical Chromatic Dispersion & Caustic Haze Shader.
 * Smoothly blends in via uUnderwater [0..1] as camera plunges beneath y = 0.
 */
export const UnderwaterRefractionShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uUnderwater: { value: 0 },
    uSplash: { value: 0 },
    uDepth: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uUnderwater;
    uniform float uSplash;
    uniform float uDepth;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      vec2 centered = uv - 0.5;
      float edgeDist = length(centered);

      // Fluid underwater distortion (gentle optical sway + stronger ripple burst during plunge)
      float strength = uUnderwater * 0.0038 + uSplash * 0.016;
      vec2 refractOffset = vec2(
        sin(uv.y * 12.0 + uTime * 1.45) * cos(uv.x * 7.0 - uTime * 0.9),
        cos(uv.x * 11.0 - uTime * 1.25) * sin(uv.y * 8.0 + uTime * 1.05)
      ) * strength * (0.55 + edgeDist * 0.9);

      // Subtle splash shockwave ring when crossing water surface
      float rippleRing = sin(edgeDist * 26.0 - uTime * 10.0) * exp(-edgeDist * 2.5) * uSplash * 0.012;
      vec2 sampleUv = clamp(uv + refractOffset + normalize(centered + 0.0001) * rippleRing, 0.002, 0.998);

      // Optical underwater RGB chromatic dispersion
      float chroma = (0.0016 * uUnderwater + 0.006 * uSplash) * (0.4 + edgeDist);
      float r = texture2D(tDiffuse, clamp(sampleUv + vec2(chroma, 0.0), 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, sampleUv).g;
      float b = texture2D(tDiffuse, clamp(sampleUv - vec2(chroma, chroma * 0.4), 0.001, 0.999)).b;
      vec3 col = vec3(r, g, b);

      // Sunlit caustic shimmer fades out completely as you descend into the dark abyss
      float causticPattern = pow(
        0.5 + 0.5 * sin(uv.x * 22.0 + uTime * 1.2 + sin(uv.y * 14.0 - uTime * 0.9)),
        3.0
      ) * pow(
        0.5 + 0.5 * cos(uv.y * 18.0 - uTime * 1.05 + cos(uv.x * 12.0 + uTime * 0.7)),
        2.0
      );
      float shallowCausticMask = smoothstep(0.28, 1.0, uv.y) * pow(max(1.0 - uDepth, 0.0), 2.4);
      col += vec3(0.06, 0.28, 0.42) * causticPattern * shallowCausticMask * uUnderwater * 0.2;

      // Deep dark abyssal color absorption & subtle vignette
      vec3 waterTint = mix(vec3(0.008, 0.045, 0.08), vec3(0.002, 0.008, 0.018), uDepth);
      float abyssDarken = mix(1.0, 0.88, uDepth * uUnderwater);
      col = mix(col, col * vec3(0.84, 0.94, 1.04) * abyssDarken + waterTint * 0.12, uUnderwater * 0.62);

      // Brief frothy cyan-white plunge flash when breaking the surface
      col += vec3(0.45, 0.85, 1.0) * uSplash * 0.18 * (0.4 + edgeDist);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

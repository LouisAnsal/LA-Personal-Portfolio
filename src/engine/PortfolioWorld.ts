import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { STATIONS } from '../data/portfolio';
import { createCyberChromeEnvTexture, createGlowTexture } from './geometries';
import {
  buildStationArchive,
  buildStationCreatives,
  buildStationDesign,
  buildStationFaith,
  buildStationMusic,
  buildStationOrigin,
  buildStationTech,
  type SharedMaterials,
  type StationBuild,
} from './stations';
import {
  createBubblesSystem,
  createBubbleTexture,
  createGodRaysSystem,
  createOceanSurface,
  UnderwaterRefractionShader,
} from './underwater';

export interface WorldCallbacks {
  onProgress?: (
    currentT: number,
    activeStationIndex: number,
    velocity: number,
    underwater: number,
    isDocked: boolean
  ) => void;
  onSurfaceCross?: (goingUnderwater: boolean) => void;
  onError?: (err: Error) => void;
}

function createCameraTrailMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uColorA: { value: new THREE.Color('#38bdf8') },
      uColorB: { value: new THREE.Color('#c084fc') },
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
      uniform float uProgress;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;

      void main() {
        vec3 baseCol = mix(uColorA, uColorB, 0.5 + 0.5 * sin(vUv.x * 14.0 - uTime * 0.8));

        float flow = 0.5 + 0.5 * sin(vUv.x * 48.0 - uTime * 3.4);
        float flowHighlight = smoothstep(0.6, 1.0, flow);

        // Luminous leading filament right underneath the active station
        float leadDist = abs(vUv.x - clamp(uProgress, 0.0, 1.0));
        float leadGlow = exp(-leadDist * 24.0);

        // Bright emissive core so bloom renders the trail line as a true light source in the dark abyss
        vec3 col = baseCol * (1.05 + 0.65 * flowHighlight) + vec3(0.95, 0.96, 1.0) * leadGlow * 1.25;
        float ends = smoothstep(0.0, 0.035, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
        float alpha = (0.58 + 0.32 * flowHighlight + 0.45 * leadGlow) * ends;

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}

export class PortfolioWorld {
  private container: HTMLElement;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private underwaterPass!: ShaderPass;
  private fog!: THREE.FogExp2;
  private rafId = 0;
  private disposed = false;

  private clock = new THREE.Clock();
  private elapsed = 0;

  private diveCamCurve!: THREE.CatmullRomCurve3;
  private diveLookCurve!: THREE.CatmullRomCurve3;
  private deepCamCurve!: THREE.CatmullRomCurve3;
  private deepLookCurve!: THREE.CatmullRomCurve3;
  private trailCurve!: THREE.CatmullRomCurve3;
  private trailMaterial!: THREE.ShaderMaterial;
  private oceanMaterial!: THREE.ShaderMaterial;
  private bubbles!: { points: THREE.Points; update: (t: number, dt: number, splash: number) => void };
  private godRays!: { group: THREE.Group; update: (t: number) => void };
  private marineSnow!: THREE.Points;
  private skyStars!: THREE.Points;
  private stationBuilds: StationBuild[] = [];

  // Surface-only ambient lights (fade to near-zero in the deep abyss)
  private hemiLight!: THREE.HemisphereLight;
  private surfaceDirLight!: THREE.DirectionalLight;

  // Dynamic lights mounted STRICTLY ON the glowing trail line (sole abyssal light source)
  private trailLightMain!: THREE.PointLight;
  private trailLightAhead!: THREE.PointLight;
  private trailLightBehind!: THREE.PointLight;

  private currentT = 0;
  private targetT = 0;
  private velocityT = 0;
  private pointer = new THREE.Vector2(0, 0);
  private smoothPointer = new THREE.Vector2(0, 0);
  private audioLevel = 0;
  private reducedMotion = false;
  private lastReportedIndex = -1;
  private lastReportedDocked = true;
  private wasUnderwater = false;
  private splashEnergy = 0;
  private callbacks: WorldCallbacks;

  private tmpCamPos = new THREE.Vector3();
  private tmpLookPos = new THREE.Vector3();
  private tmpTrailPt = new THREE.Vector3();
  private tmpColorA = new THREE.Color();
  private tmpColorB = new THREE.Color();
  private aboveFogColor = new THREE.Color('#030711');
  private twilightWaterColor = new THREE.Color('#020d16');
  private abyssWaterColor = new THREE.Color('#010409');
  private tmpFogColor = new THREE.Color();

  constructor(container: HTMLElement, callbacks: WorldCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.init();
  }

  private init(): void {
    try {
      const width = Math.max(1, this.container.clientWidth);
      const height = Math.max(1, this.container.clientHeight);

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.renderer.setClearColor(this.aboveFogColor, 1);
      this.container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.fog = new THREE.FogExp2(this.aboveFogColor.getHex(), 0.0085);
      this.scene.fog = this.fog;

      this.camera = new THREE.PerspectiveCamera(50, width / height, 0.06, 240);

      // Procedural reflections (strong at surface, dialed down deep underwater so trail light dominates)
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envTex = createCyberChromeEnvTexture();
      const envRT = pmrem.fromEquirectangular(envTex);
      this.scene.environment = envRT.texture;
      this.scene.environmentIntensity = 1.0;
      envTex.dispose();
      pmrem.dispose();

      // Surface lights (smoothly fade to near-darkness as the camera dives deep)
      this.hemiLight = new THREE.HemisphereLight('#7dd3fc', '#030a14', 0.85);
      this.scene.add(this.hemiLight);

      this.surfaceDirLight = new THREE.DirectionalLight('#e0f2fe', 1.25);
      this.surfaceDirLight.position.set(12, 26, 16);
      this.scene.add(this.surfaceDirLight);

      // Trail-mounted light sources: sit directly ON the glowing trail line and shed light upward onto each station
      this.trailLightMain = new THREE.PointLight('#38bdf8', 175, 40, 1.55);
      this.trailLightAhead = new THREE.PointLight('#c084fc', 95, 34, 1.6);
      this.trailLightBehind = new THREE.PointLight('#38bdf8', 65, 30, 1.65);
      this.scene.add(this.trailLightMain, this.trailLightAhead, this.trailLightBehind);

      // Shared materials tuned to catch dramatic under-lighting from the trail line in the dark abyss
      const shared: SharedMaterials = {
        chrome: new THREE.MeshPhysicalMaterial({
          color: '#e2e8f0',
          metalness: 0.9,
          roughness: 0.15,
          iridescence: 0.95,
          iridescenceIOR: 1.38,
          iridescenceThicknessRange: [180, 560],
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.35,
        }),
        chromeDark: new THREE.MeshPhysicalMaterial({
          color: '#1b2434',
          metalness: 0.85,
          roughness: 0.24,
          iridescence: 0.65,
          envMapIntensity: 1.0,
        }),
        obsidianRock: new THREE.MeshStandardMaterial({
          color: '#1a2533',
          metalness: 0.35,
          roughness: 0.56,
          flatShading: true,
        }),
        glowTex: createGlowTexture(),
      };

      // Segment 0 -> 1: Camera glides cleanly THROUGH the central triangular gap in the LA logo,
      // then curves smoothly downward into the dark sea toward Station 01.
      // Shifted slightly left (x = 2.64) with a direct z = 0 waypoint to prevent Catmull-Rom overshoot.
      const s0 = STATIONS[0];
      const s1 = STATIONS[1];
      this.diveCamCurve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(...s0.cameraPos), // Resting above the sea
          new THREE.Vector3(2.58, 2.62, 5.8), // Straight approach slightly left of center
          new THREE.Vector3(2.64, 2.62, 0.0), // Exact pass-through at the logo plane (z = 0)
          new THREE.Vector3(2.62, 2.55, -3.8), // Clean straight exit behind the logo
          new THREE.Vector3(0.8, -5.0, -15.0), // Glide smoothly downward through the ocean surface (y = 0)
          new THREE.Vector3(-8.5, -33.0, -28.5), // Sweeping deep-water descent into the dark abyss
          new THREE.Vector3(...s1.cameraPos), // Silky arrival at Station 01 Faith (-56.6)
        ],
        false,
        'centripetal',
        0.5
      );
      this.diveLookCurve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(...s0.lookAt),
          new THREE.Vector3(2.64, 2.62, -4.5), // Gaze straight through the gap
          new THREE.Vector3(2.62, 2.4, -10.0), // Hold steady while passing through the opening
          new THREE.Vector3(1.6, -1.5, -16.5), // Emerge through the gap looking down toward the sea
          new THREE.Vector3(-5.5, -24.5, -28.0), // Pitch smoothly down into the deep
          new THREE.Vector3(-16.5, -47.0, -44.0), // Aim toward the glowing golden Cross
          new THREE.Vector3(...s1.lookAt),
        ],
        false,
        'centripetal',
        0.5
      );

      // Segments 1 -> 6: Deep underwater spline across Stations 01..06
      this.deepCamCurve = new THREE.CatmullRomCurve3(
        STATIONS.slice(1).map((s) => new THREE.Vector3(...s.cameraPos)),
        false,
        'catmullrom',
        0.42
      );
      this.deepLookCurve = new THREE.CatmullRomCurve3(
        STATIONS.slice(1).map((s) => new THREE.Vector3(...s.lookAt)),
        false,
        'catmullrom',
        0.42
      );

      // Animated 3D Ocean Surface at y = 0
      const ocean = createOceanSurface();
      this.oceanMaterial = ocean.material;
      this.scene.add(ocean.mesh);

      // Subtle upper twilight god-rays near the surface plunge only
      this.godRays = createGodRaysSystem(STATIONS.map((s) => s.monumentPos));
      this.scene.add(this.godRays.group);

      // Rising glossy underwater air bubbles across full abyssal depth
      const bubbleTex = createBubbleTexture();
      this.bubbles = createBubblesSystem(bubbleTex);
      this.scene.add(this.bubbles.points);

      // Lowered single glowing camera trail (begins right where the straight dive enters the water)
      const trailPoints: THREE.Vector3[] = [];
      const samples = 52;
      const sampleCam = new THREE.Vector3();
      const sampleLook = new THREE.Vector3();
      for (let i = 0; i <= samples; i++) {
        // Start just after crossing y = 0 on the straight plunge (u = 0.095)
        const u = 0.095 + (i / samples) * (1 - 0.095);
        this.sampleJourney(u, sampleCam, sampleLook);
        const blended = sampleCam.clone().lerp(sampleLook, 0.35);
        blended.y = Math.min(Math.min(sampleCam.y, sampleLook.y) - 4.55, -5.0);
        trailPoints.push(blended);
      }
      const lastStation = STATIONS[STATIONS.length - 1];
      trailPoints.push(
        new THREE.Vector3(
          lastStation.monumentPos[0],
          lastStation.monumentPos[1] - 4.8,
          lastStation.monumentPos[2] - 24
        )
      );

      this.trailCurve = new THREE.CatmullRomCurve3(trailPoints, false, 'catmullrom', 0.45);
      this.trailMaterial = createCameraTrailMaterial();
      const trailMesh = new THREE.Mesh(
        new THREE.TubeGeometry(this.trailCurve, 620, 0.04, 10, false),
        this.trailMaterial
      );
      this.scene.add(trailMesh);

      // Build & position all 7 stations (zero station glow sprites)
      const builders = [
        buildStationOrigin,
        buildStationFaith,
        buildStationMusic,
        buildStationTech,
        buildStationDesign,
        buildStationCreatives,
        buildStationArchive,
      ];
      builders.forEach((buildFn, idx) => {
        const built = buildFn(shared);
        built.group.position.set(...STATIONS[idx].monumentPos);
        this.scene.add(built.group);
        this.stationBuilds.push(built);
      });

      // Sparse abyssal marine snow particulate spanning down to y = -128
      const snowCount = 2400;
      const snowPos = new Float32Array(snowCount * 3);
      const snowCol = new Float32Array(snowCount * 3);
      const snowPalette = [
        new THREE.Color('#7dd3fc'),
        new THREE.Color('#38bdf8'),
        new THREE.Color('#64748b'),
        new THREE.Color('#a78bfa'),
      ];
      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 175;
        snowPos[i * 3 + 1] = -0.8 - Math.random() * 128;
        snowPos[i * 3 + 2] = 16 - Math.random() * 390;
        const c = snowPalette[i % snowPalette.length];
        snowCol[i * 3] = c.r;
        snowCol[i * 3 + 1] = c.g;
        snowCol[i * 3 + 2] = c.b;
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      snowGeo.setAttribute('color', new THREE.BufferAttribute(snowCol, 3));
      const snowMat = new THREE.PointsMaterial({
        size: 0.14,
        map: shared.glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.marineSnow = new THREE.Points(snowGeo, snowMat);
      this.scene.add(this.marineSnow);

      // Night sky stars strictly above the ocean surface (y > 4)
      const starCount = 520;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 220;
        starPos[i * 3 + 1] = 4.0 + Math.random() * 58;
        starPos[i * 3 + 2] = -15 - Math.random() * 190;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        size: 0.25,
        map: shared.glowTex,
        color: '#e0f2fe',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.skyStars = new THREE.Points(starGeo, starMat);
      this.scene.add(this.skyStars);

      // Post-processing: Render -> Bloom -> Fluid Underwater Refraction -> Output
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.52,
        0.58,
        0.78
      );
      this.composer.addPass(this.bloomPass);
      this.underwaterPass = new ShaderPass(UnderwaterRefractionShader);
      this.composer.addPass(this.underwaterPass);
      this.composer.addPass(new OutputPass());

      window.addEventListener('resize', this.handleResize);
      this.handleResize();
      this.animate();
    } catch (err) {
      this.callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
    }
  }

  public setTargetProgress(t: number): void {
    this.targetT = Math.max(0, Math.min(1, t));
  }

  public getTargetProgress(): number {
    return this.targetT;
  }

  public getCurrentProgress(): number {
    return this.currentT;
  }

  public goToStation(index: number): void {
    const clamped = Math.max(0, Math.min(STATIONS.length - 1, index));
    this.targetT = STATIONS[clamped].t;
  }

  /** True only once the camera has physically arrived and settled at its target station */
  public isDocked(): boolean {
    return (
      Math.abs(this.targetT - this.currentT) < 0.005 &&
      Math.abs(this.velocityT) < 0.022
    );
  }

  public setPointer(nx: number, ny: number): void {
    this.pointer.set(nx, ny);
  }

  public setAudioLevel(level: number): void {
    this.audioLevel = level;
  }

  public setReducedMotion(flag: boolean): void {
    this.reducedMotion = flag;
  }

  private sampleJourney(
    t: number,
    outCam: THREE.Vector3,
    outLook: THREE.Vector3
  ): void {
    const split = 1 / (STATIONS.length - 1); // 1/6 = Station 01
    if (t <= split) {
      const localU = THREE.MathUtils.clamp(t / split, 0, 1);
      this.diveCamCurve.getPoint(localU, outCam);
      this.diveLookCurve.getPoint(localU, outLook);
    } else {
      const localV = THREE.MathUtils.clamp((t - split) / (1 - split), 0, 1);
      this.deepCamCurve.getPoint(localV, outCam);
      this.deepLookCurve.getPoint(localV, outLook);
    }
  }

  private handleResize = (): void => {
    if (this.disposed || !this.renderer) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.fov = width < 768 ? 58 : 50;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  };

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const rawDt = Math.min(this.clock.getDelta(), 0.05);
    const dt = this.reducedMotion ? rawDt * 0.2 : rawDt;
    this.elapsed += dt;

    const prevT = this.currentT;
    if (this.reducedMotion) {
      this.currentT += (this.targetT - this.currentT) * 0.22;
      this.velocityT = 0;
    } else {
      // Slower, ultra-smooth cinematic spring during the 00 <-> 01 portal-gap dive
      const inDiveSegment = this.currentT < 0.175 && this.targetT <= 0.18;
      const omega = inDiveSegment ? 2.45 : 3.7;
      const diff = this.targetT - this.currentT;
      const accel = diff * (omega * omega) - 2.0 * omega * this.velocityT;
      this.velocityT += accel * rawDt;
      this.currentT += this.velocityT * rawDt;
    }
    this.currentT = Math.max(0, Math.min(1, this.currentT));
    if (Math.abs(this.targetT - this.currentT) < 0.00004 && Math.abs(this.velocityT) < 0.0002) {
      this.currentT = this.targetT;
      this.velocityT = 0;
    }
    const velocity = (this.currentT - prevT) / Math.max(rawDt, 0.001);

    const pDamp = 1 - Math.exp(-rawDt * 4.0);
    this.smoothPointer.lerp(this.pointer, pDamp);

    this.sampleJourney(this.currentT, this.tmpCamPos, this.tmpLookPos);

    // Smoothly mute mouse parallax & sway across the entire approach and exit through the LA logo gap
    const gapDist = Math.abs(this.currentT - 0.06);
    const gapLock = THREE.MathUtils.smoothstep(gapDist, 0.028, 0.068);

    const parallaxX = this.smoothPointer.x * (this.reducedMotion ? 0.15 : 1.0) * gapLock;
    const parallaxY = -this.smoothPointer.y * (this.reducedMotion ? 0.1 : 0.6) * gapLock;

    const underwaterFactor = THREE.MathUtils.clamp((0.25 - this.tmpCamPos.y) / 2.2, 0, 1);
    // Reaches full abyssal darkness by y = -45 (well before Station 01 at -58)
    const depthFactor = THREE.MathUtils.clamp(-this.tmpCamPos.y / 44.0, 0, 1);
    const swayY = Math.sin(this.elapsed * 0.78) * (0.05 + underwaterFactor * 0.12) * gapLock;
    const swayX = Math.cos(this.elapsed * 0.52) * underwaterFactor * 0.1 * gapLock;

    this.camera.position.set(
      this.tmpCamPos.x + parallaxX + swayX,
      this.tmpCamPos.y + parallaxY + swayY,
      this.tmpCamPos.z
    );
    this.camera.lookAt(
      this.tmpLookPos.x + parallaxX * 0.25,
      this.tmpLookPos.y + parallaxY * 0.2,
      this.tmpLookPos.z
    );

    const isNowUnderwater = this.camera.position.y < 0;
    if (isNowUnderwater !== this.wasUnderwater) {
      this.wasUnderwater = isNowUnderwater;
      this.splashEnergy = 1.0;
      this.callbacks.onSurfaceCross?.(isNowUnderwater);
    }
    this.splashEnergy *= Math.exp(-rawDt * 2.5);
    if (this.splashEnergy < 0.002) this.splashEnergy = 0;

    const baseFov = this.container.clientWidth < 768 ? 58 : 50;
    const targetFov = baseFov + Math.min(Math.abs(velocity) * 30, 8.5);
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      this.camera.fov += (targetFov - this.camera.fov) * 0.08;
      this.camera.updateProjectionMatrix();
    }

    // Deep abyssal darkness: fog darkens into near-black ocean depths and densifies with depth
    const waterColor = this.tmpFogColor
      .copy(this.twilightWaterColor)
      .lerp(this.abyssWaterColor, depthFactor);
    const finalFogColor = this.aboveFogColor.clone().lerp(waterColor, underwaterFactor);
    this.fog.color.copy(finalFogColor);
    this.fog.density = THREE.MathUtils.lerp(0.0085, 0.026 + depthFactor * 0.011, underwaterFactor);
    this.renderer.setClearColor(finalFogColor, 1);

    // Fade surface sunlight & global env reflections down into the dark abyss
    // so the glowing trail line becomes the sole light source illuminating underwater stations!
    const darkAbyss = underwaterFactor * (0.45 + 0.55 * depthFactor);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.04, darkAbyss);
    this.surfaceDirLight.intensity = THREE.MathUtils.lerp(1.25, 0.02, darkAbyss);
    this.scene.environmentIntensity = THREE.MathUtils.lerp(1.0, 0.14, darkAbyss);

    // Uniform cybercore gradient palette across the entire journey (no per-station color shifts)
    const scaled = this.currentT * (STATIONS.length - 1);
    this.tmpColorA.set('#a855f7');
    this.tmpColorB.set('#38bdf8');

    // Map camera progress t onto trailCurve parameter u [0..1] (trail starts at u = 0.095)
    const trailU = THREE.MathUtils.clamp((this.currentT - 0.095) / (1 - 0.095), 0, 0.96);

    // Per-station trail light tuning: brighter illumination on Faith relief cross, toned down on Design
    const faithBoost = Math.exp(-Math.pow((scaled - 1.0) / 0.6, 2));
    const designDim = Math.exp(-Math.pow((scaled - 4.0) / 0.55, 2));
    const stationLightMult = 1.0 + faithBoost * 0.42 - designDim * 0.52;

    // Position the 3 trail lights STRICTLY ON the trail line, radiating light upward onto the station objects
    this.trailCurve.getPoint(trailU, this.tmpTrailPt);
    this.trailLightMain.position.set(this.tmpTrailPt.x, this.tmpTrailPt.y + 0.35, this.tmpTrailPt.z);
    this.trailLightMain.color.copy(this.tmpColorA);
    this.trailLightMain.intensity =
      underwaterFactor * (165 + this.audioLevel * 45) * stationLightMult;

    const aheadU = Math.min(0.99, trailU + 0.042);
    this.trailCurve.getPoint(aheadU, this.tmpTrailPt);
    this.trailLightAhead.position.set(this.tmpTrailPt.x, this.tmpTrailPt.y + 0.35, this.tmpTrailPt.z);
    this.trailLightAhead.color.copy(this.tmpColorB);
    this.trailLightAhead.intensity = underwaterFactor * 95 * stationLightMult;

    const behindU = Math.max(0.0, trailU - 0.038);
    this.trailCurve.getPoint(behindU, this.tmpTrailPt);
    this.trailLightBehind.position.set(this.tmpTrailPt.x, this.tmpTrailPt.y + 0.35, this.tmpTrailPt.z);
    this.trailLightBehind.color.copy(this.tmpColorA);
    this.trailLightBehind.intensity = underwaterFactor * 60 * stationLightMult;

    // Update ocean surface, god rays, bubbles, marine snow, and camera trail
    this.oceanMaterial.uniforms.uTime.value = this.elapsed;
    this.oceanMaterial.uniforms.uCamPos.value.copy(this.camera.position);
    this.oceanMaterial.uniforms.uAccent.value.copy(this.tmpColorA);

    this.godRays.update(this.elapsed);
    this.bubbles.update(this.elapsed, dt, this.splashEnergy);

    this.marineSnow.position.x = Math.sin(this.elapsed * 0.18) * 1.4;
    this.marineSnow.position.y = Math.cos(this.elapsed * 0.15) * 0.6;
    this.skyStars.visible = underwaterFactor < 0.92;

    this.trailMaterial.uniforms.uTime.value = this.elapsed;
    this.trailMaterial.uniforms.uProgress.value = trailU;
    this.trailMaterial.uniforms.uColorA.value.copy(this.tmpColorA);
    this.trailMaterial.uniforms.uColorB.value.copy(this.tmpColorB);

    // Update underwater post-processing fluid refraction shader
    this.underwaterPass.uniforms.uTime.value = this.elapsed;
    this.underwaterPass.uniforms.uUnderwater.value = this.reducedMotion
      ? underwaterFactor * 0.35
      : underwaterFactor;
    this.underwaterPass.uniforms.uSplash.value = this.reducedMotion ? 0 : this.splashEnergy;
    this.underwaterPass.uniforms.uDepth.value = depthFactor;

    this.stationBuilds.forEach((station, idx) => {
      const distT = Math.abs(this.currentT - STATIONS[idx].t);
      if (distT < 0.45) {
        const proximity = Math.max(0, 1 - distT / 0.35);
        station.update(this.elapsed, dt, this.audioLevel, proximity);
      }
    });

    const activeIndex = Math.round(scaled);
    const isDocked = this.isDocked();
    if (
      activeIndex !== this.lastReportedIndex ||
      isDocked !== this.lastReportedDocked ||
      Math.abs(velocity) > 0.0004 ||
      this.elapsed < 0.2
    ) {
      this.lastReportedIndex = activeIndex;
      this.lastReportedDocked = isDocked;
      this.callbacks.onProgress?.(
        this.currentT,
        activeIndex,
        velocity,
        underwaterFactor,
        isDocked
      );
    }

    this.composer.render();
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
    }
    this.composer?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement?.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

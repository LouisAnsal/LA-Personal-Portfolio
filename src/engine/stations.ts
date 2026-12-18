import * as THREE from 'three';
import { createFloatingRocks, createLALogoGroup } from './geometries';
import { createReliefCrossGroup } from './reliefCross';

export interface StationBuild {
  group: THREE.Group;
  update: (time: number, dt: number, audio: number, proximity: number) => void;
}

export interface SharedMaterials {
  chrome: THREE.MeshPhysicalMaterial;
  chromeDark: THREE.MeshPhysicalMaterial;
  obsidianRock: THREE.MeshStandardMaterial;
  glowTex: THREE.CanvasTexture;
}

/**
 * STATION 00 — ORIGIN (ABOVE THE SEA)
 * Pure extruded chrome LA monogram resting above the ocean waves.
 * Smoothly aligns straight when the camera dives through its central triangular gap.
 */
export function buildStationOrigin(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const logo = createLALogoGroup(shared.chrome, undefined, 1.15);
  logo.position.set(0, 0.15, 0);
  group.add(logo);

  return {
    group,
    update: (t, _dt, audio, proximity) => {
      // Gentle sway at rest (proximity === 1), locks dead-straight before camera enters the gap
      const restWeight = Math.max(0, Math.min(1, (proximity - 0.92) / 0.08));
      logo.rotation.y = Math.sin(t * 0.45) * 0.22 * restWeight;
      logo.position.y = 0.15 + Math.sin(t * 1.05) * 0.18 * restWeight;
      logo.scale.setScalar(1.15 * (1 + audio * 0.05 * restWeight));
    },
  };
}

/**
 * STATION 01 — FAITH
 * High-detail 3D sculpted bas-relief Jesus Youth Cross in reflective cybercore chrome + floating abyssal rocks.
 */
export function buildStationFaith(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const cross = createReliefCrossGroup(
    shared.chrome,
    `${import.meta.env.BASE_URL}jy-cross-relief.jpg`
  );
  group.add(cross);

  const rocks = createFloatingRocks(12, 4.8, 5.4, 3.4, shared.obsidianRock, 21);
  group.add(rocks.group);

  return {
    group,
    update: (t, dt, audio) => {
      cross.position.y = 0.35 + Math.sin(t * 0.8) * 0.16;
      cross.rotation.y = Math.sin(t * 0.42) * 0.28;
      cross.rotation.x = -0.1 + Math.cos(t * 0.36) * 0.06;
      cross.scale.setScalar(1 + audio * 0.05);

      rocks.items.forEach((r) => {
        r.mesh.position.y = r.baseY + Math.sin(t * r.speed + r.phase) * 0.22;
        r.mesh.rotation.x += r.rot.x * dt;
        r.mesh.rotation.y += r.rot.y * dt;
      });
    },
  };
}

/**
 * STATION 02 — MUSIC
 * Audio-reactive morphing liquid-chrome acoustic sphere + floating abyssal rocks.
 */
export function buildStationMusic(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const sphereGeo = new THREE.IcosahedronGeometry(1.95, 5);
  const posAttr = sphereGeo.attributes.position;
  const basePositions = new Float32Array(posAttr.array.length);
  basePositions.set(posAttr.array as Float32Array);

  const acousticOrb = new THREE.Mesh(sphereGeo, shared.chrome);
  group.add(acousticOrb);

  const rocks = createFloatingRocks(12, 5.0, 5.2, 3.5, shared.obsidianRock, 32);
  group.add(rocks.group);

  return {
    group,
    update: (t, dt, audio) => {
      const arr = posAttr.array as Float32Array;
      const amp = 0.13 + audio * 0.28;
      for (let i = 0; i < posAttr.count; i++) {
        const idx = i * 3;
        const bx = basePositions[idx];
        const by = basePositions[idx + 1];
        const bz = basePositions[idx + 2];
        const wave =
          Math.sin(bx * 2.1 + t * 2.4) *
          Math.cos(by * 2.1 - t * 1.9) *
          Math.sin(bz * 2.1 + t * 1.6);
        const s = 1 + wave * amp;
        arr[idx] = bx * s;
        arr[idx + 1] = by * s;
        arr[idx + 2] = bz * s;
      }
      posAttr.needsUpdate = true;
      sphereGeo.computeVertexNormals();

      acousticOrb.rotation.y += dt * 0.22;
      acousticOrb.rotation.x = Math.sin(t * 0.4) * 0.18;

      rocks.items.forEach((r) => {
        r.mesh.position.y = r.baseY + Math.sin(t * r.speed + r.phase) * 0.25;
        r.mesh.rotation.x += r.rot.x * dt;
        r.mesh.rotation.y += r.rot.y * dt;
      });
    },
  };
}

/**
 * STATION 03 — TECH
 * Solid faceted liquid-chrome polyhedral core + floating abyssal rocks.
 */
export function buildStationTech(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const chromeFaceted = shared.chrome.clone();
  chromeFaceted.flatShading = true;

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 0), chromeFaceted);
  group.add(core);

  const rocks = createFloatingRocks(12, 5.2, 5.2, 3.6, shared.obsidianRock, 43);
  group.add(rocks.group);

  return {
    group,
    update: (t, dt, audio) => {
      core.rotation.y += dt * 0.28;
      core.rotation.x += dt * 0.16;
      core.position.y = Math.sin(t * 0.85) * 0.16;
      core.scale.setScalar(1 + audio * 0.1);

      rocks.items.forEach((r) => {
        r.mesh.position.y = r.baseY + Math.sin(t * r.speed + r.phase) * 0.22;
        r.mesh.rotation.x += r.rot.x * dt;
        r.mesh.rotation.y += r.rot.y * dt;
      });
    },
  };
}

/**
 * STATION 04 — DESIGN
 * Satin low-glare chrome sculptural Torus Knot (reduced glow) + floating abyssal rocks.
 */
export function buildStationDesign(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const designMat = shared.chrome.clone();
  designMat.color = new THREE.Color('#8e9ab0');
  designMat.roughness = 0.34;
  designMat.metalness = 0.78;
  designMat.clearcoat = 0.18;
  designMat.iridescence = 0.35;
  designMat.envMapIntensity = 0.45;

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.75, 0.46, 200, 32, 2, 3),
    designMat
  );
  group.add(knot);

  const rocks = createFloatingRocks(12, 5.0, 5.0, 3.2, shared.obsidianRock, 54);
  group.add(rocks.group);

  return {
    group,
    update: (t, dt, audio) => {
      knot.rotation.x = t * 0.22;
      knot.rotation.y = t * 0.3;
      knot.scale.setScalar(1 + audio * 0.08);

      rocks.items.forEach((r) => {
        r.mesh.position.y = r.baseY + Math.sin(t * r.speed + r.phase) * 0.22;
        r.mesh.rotation.x += r.rot.x * dt;
        r.mesh.rotation.y += r.rot.y * dt;
      });
    },
  };
}

/**
 * STATION 05 — CREATIVES
 * Solid 3D cinema lens aperture sculpture + floating abyssal rocks (no competing emissive glow).
 */
export function buildStationCreatives(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const aperture = new THREE.Group();

  const housing = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.34, 32, 96),
    shared.chrome
  );
  aperture.add(housing);

  const bladesGroup = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(1.38, 0.32, 0.12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, shared.chromeDark);
    blade.position.set(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0);
    blade.rotation.z = a + 0.65;
    bladesGroup.add(blade);
  }
  aperture.add(bladesGroup);

  // Dark optical glass lens core catching the trail light
  const lensCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 36, 36),
    shared.chrome
  );
  aperture.add(lensCore);

  group.add(aperture);

  const rocks = createFloatingRocks(12, 5.0, 5.0, 3.4, shared.obsidianRock, 65);
  group.add(rocks.group);

  return {
    group,
    update: (t, dt, audio) => {
      aperture.rotation.y = Math.sin(t * 0.42) * 0.28;
      aperture.position.y = Math.sin(t * 0.8) * 0.15;
      bladesGroup.rotation.z = t * 0.28;
      lensCore.scale.setScalar(0.96 + Math.sin(t * 2.0) * 0.05 + audio * 0.1);

      rocks.items.forEach((r) => {
        r.mesh.position.y = r.baseY + Math.sin(t * r.speed + r.phase) * 0.22;
        r.mesh.rotation.x += r.rot.x * dt;
        r.mesh.rotation.y += r.rot.y * dt;
      });
    },
  };
}

/**
 * STATION 06 — ARCHIVE & CV
 * Extruded liquid-chrome LA monogram + floating abyssal rocks.
 */
export function buildStationArchive(shared: SharedMaterials): StationBuild {
  const group = new THREE.Group();

  const logo = createLALogoGroup(shared.chrome, undefined, 1.0);
  logo.position.set(0, 0.2, 0);
  group.add(logo);

  const rocks = createFloatingRocks(14, 5.4, 5.6, 3.8, shared.obsidianRock, 76);
  group.add(rocks.group);

  return {
    group,
    update: (t, dt, audio) => {
      logo.rotation.y = Math.sin(t * 0.45) * 0.36;
      logo.position.y = 0.2 + Math.sin(t * 0.8) * 0.16;
      logo.scale.setScalar(1 + audio * 0.06);

      rocks.items.forEach((r) => {
        r.mesh.position.y = r.baseY + Math.sin(t * r.speed + r.phase) * 0.24;
        r.mesh.rotation.x += r.rot.x * dt;
        r.mesh.rotation.y += r.rot.y * dt;
      });
    },
  };
}

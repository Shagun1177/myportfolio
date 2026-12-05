import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { buildVault, VAULT_R } from './vaultBuild';
import {
  ParticlePool,
  makeBeamMaterial,
  makeGlowMaterial,
  makeParticleMaterial,
  makeVaultEnvironment,
} from './vaultFx';

export type VaultStage = 'locked' | 'opening' | 'revealed';

interface VaultSequenceProps {
  stage: VaultStage;
  anchorRef: RefObject<HTMLElement | null>;
  lite: boolean;
  onUnlock: () => void;
  onReveal: () => void;
  onDone: () => void;
}

/* ---- Timeline (seconds after the click) ---- */
const T_CRACK_START = 0.3; // cracks begin to spread
const T_CRACK_END = 1.3; // cracks reach the outer ring, short anticipation
const T_BURST = 2.0; // fragments are thrown outward
const T_BEAM = 2.25; // energy beam rises from the platform
const T_REVEAL = 3.4; // vault is gone, existing ID card entrance begins
const T_END = 4.3; // beam and rings finish fading

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeOutBack = (t: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const raycaster = new THREE.Raycaster();
const ndcVec = new THREE.Vector2();
const hitVec = new THREE.Vector3();
const unitX = new THREE.Vector3(1, 0, 0);
const vaultPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

export default function VaultSequence({ stage, anchorRef, lite, onUnlock, onReveal, onDone }: VaultSequenceProps) {
  const { gl, camera, size } = useThree();

  const vault = useMemo(() => buildVault(lite), [lite]);
  const pool = useMemo(() => new ParticlePool(lite ? 520 : 1800), [lite]);
  const particleMat = useMemo(() => makeParticleMaterial(), []);
  const backGlow = useMemo(() => makeGlowMaterial('#ff1f8e'), []);
  const flashGlow = useMemo(() => makeGlowMaterial('#ff7cc4'), []);
  const lockGlow = useMemo(() => makeGlowMaterial('#ff5cb4'), []);

  const beam = useMemo(() => {
    const group = new THREE.Group();
    group.position.set(0, -1.98, 0);
    group.visible = false;
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const outerMat = makeBeamMaterial();
    const innerMat = makeBeamMaterial();
    const baseMat = makeGlowMaterial('#ff4eae');
    const outerGeo = new THREE.CylinderGeometry(0.55, 0.88, 6.2, 48, 1, true);
    const innerGeo = new THREE.CylinderGeometry(0.09, 0.2, 6.2, 24, 1, true);
    const baseGeo = new THREE.PlaneGeometry(4.6, 4.6);
    const ringGeo = new THREE.RingGeometry(0.97, 1.0, 96);
    geos.push(outerGeo, innerGeo, baseGeo, ringGeo);
    mats.push(outerMat, innerMat, baseMat);
    const outer = new THREE.Mesh(outerGeo, outerMat);
    const inner = new THREE.Mesh(innerGeo, innerMat);
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.rotation.x = -Math.PI / 2;
    base.position.y = 0.05;
    group.add(outer, inner, base);
    const rings = [0, 1, 2].map((i) => {
      const m = new THREE.MeshBasicMaterial({
        color: new THREE.Color(1.7, 0.55, 1.25), transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      });
      mats.push(m);
      const mesh = new THREE.Mesh(ringGeo, m);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.07 + i * 0.01;
      mesh.visible = false;
      group.add(mesh);
      return { mesh, m };
    });
    return { group, outer, inner, base, outerMat, innerMat, baseMat, rings, geos, mats };
  }, []);

  const halos = useMemo(() => {
    const group = new THREE.Group();
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const rings = [1.6, 1.3, 1.9].map((arc, i) => {
      const g = new THREE.RingGeometry(0.985, 1.0, 128, 1, 0, Math.PI * arc);
      geos.push(g);
      const m = new THREE.MeshBasicMaterial({
        color: new THREE.Color(1.5, 0.45, 1.2), transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      });
      mats.push(m);
      const mesh = new THREE.Mesh(g, m);
      mesh.rotation.z = i * 2.1;
      mesh.visible = false;
      group.add(mesh);
      return { mesh, m, spin: (i % 2 ? -1 : 1) * (0.5 + i * 0.25) };
    });
    return { group, rings, geos, mats };
  }, []);

  const posRef = useRef<THREE.Group>(null);
  const tiltRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const layout = useRef({ x: 0, y: 0, s: 1, ready: false });
  const callbacks = useRef({ onUnlock, onReveal, onDone });
  const stageRef = useRef(stage);
  const sim = useRef({
    started: false, t: 0, burstDone: false, revealed: false, done: false,
    hover: 0, hoverTarget: 0, flowAcc: 0, tipAcc: 0, splitAcc: 0,
  });

  useEffect(() => {
    callbacks.current = { onUnlock, onReveal, onDone };
    stageRef.current = stage;
  });

  /* Anchor the vault to the ID card's exact on-screen box. */
  const measure = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cr = gl.domElement.getBoundingClientRect();
    if (!cr.width || !cr.height || !r.width) return;
    const cam = camera as THREE.PerspectiveCamera;
    cam.updateMatrixWorld();
    const nx = ((r.left + r.width / 2 - cr.left) / cr.width) * 2 - 1;
    const ny = -(((r.top + r.height / 2 - cr.top) / cr.height) * 2 - 1);
    // Exact: cast a ray through the card centre and hit the vault plane (z = 0).
    raycaster.setFromCamera(ndcVec.set(nx, ny), cam);
    if (!raycaster.ray.intersectPlane(vaultPlane, hitVec)) return;
    const p0 = hitVec.clone().project(cam);
    const p1 = hitVec.clone().add(unitX).project(cam);
    const pxPerUnit = (Math.abs(p1.x - p0.x) / 2) * cr.width;
    const cardW = Math.max(120, r.width - 24); // wrapper has px-3 around the card
    // Never wider than the visible viewport on narrow screens.
    const diameter = Math.min(Math.max(cardW, r.height) * 1.02, window.innerWidth * 0.86);
    layout.current = {
      x: hitVec.x,
      y: hitVec.y,
      s: diameter / (2 * VAULT_R * pxPerUnit),
      ready: true,
    };
  }, [anchorRef, camera, gl]);

  useEffect(() => {
    measure();
    const t1 = window.setTimeout(measure, 250);
    const t2 = window.setTimeout(measure, 900);
    const ro = new ResizeObserver(measure);
    if (anchorRef.current) ro.observe(anchorRef.current);
    ro.observe(gl.domElement);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, anchorRef, gl, size.width, size.height]);

  /* Reflections: private environment map applied only to vault materials. */
  useEffect(() => {
    const rt = makeVaultEnvironment(gl);
    const m = vault.mats;
    const lit = [m.plate, m.dark, m.silver, m.lock];
    lit.forEach((x) => { x.envMap = rt.texture; x.needsUpdate = true; });
    return () => {
      lit.forEach((x) => { x.envMap = null; x.needsUpdate = true; });
      rt.dispose();
    };
  }, [gl, vault]);

  /* Resource cleanup. */
  useEffect(() => () => {
    vault.dispose();
    pool.dispose();
    particleMat.dispose();
    backGlow.dispose();
    flashGlow.dispose();
    lockGlow.dispose();
    beam.geos.forEach((g) => g.dispose());
    beam.mats.forEach((m) => m.dispose());
    halos.geos.forEach((g) => g.dispose());
    halos.mats.forEach((m) => m.dispose());
  }, [vault, pool, particleMat, backGlow, flashGlow, lockGlow, beam, halos]);

  useEffect(() => {
    const canvas = gl.domElement;
    return () => { canvas.style.cursor = ''; };
  }, [gl]);

  const tmpQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpQ2 = useMemo(() => new THREE.Quaternion(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const S = sim.current;
    const L = layout.current;
    const pos = posRef.current;
    const tilt = tiltRef.current;
    if (!pos || !tilt) return;
    if (!L.ready) { pos.visible = false; return; }
    if (S.done) return;
    pos.visible = true;

    if (stageRef.current === 'opening' && !S.started) {
      S.started = true;
      S.t = 0;
      gl.domElement.style.cursor = '';
    }
    if (S.started) S.t += dt;
    const t = S.t;
    const started = S.started;
    const clock = state.clock.elapsedTime;
    const { mats, frags, cracks, root } = vault;

    S.hover += (S.hoverTarget - S.hover) * Math.min(1, dt * 8);

    /* ----- Whole-vault transform: float, tilt, parallax, anticipation ----- */
    const act = started ? ss(0, 0.45, t) : 0;
    const floatY = Math.sin(clock * 1.15) * 0.045 * (1 - ss(1.0, 1.4, t));
    let anticip = 0;
    if (started) {
      if (t < 1.28) anticip = -0.05 * ss(0.95, 1.28, t);
      else anticip = 0.065 * Math.exp(-(t - 1.28) * 7);
    }
    pos.position.set(L.x, L.y + floatY * L.s, 0);
    pos.scale.setScalar(L.s * (1 + anticip));
    tilt.rotation.set(
      -0.08 + Math.sin(clock * 0.45) * 0.05 - state.pointer.y * 0.1,
      Math.sin(clock * 0.5) * 0.2 + state.pointer.x * 0.16,
      Math.sin(clock * 0.3) * 0.02,
    );

    /* ----- Energy colour of channels / lock ----- */
    let e = 0.55 + Math.sin(clock * 2.2) * 0.1 + S.hover * 0.35;
    if (started) {
      e = 0.55 + act * 1.45 + (t > 0.45 && t < 2.0 ? Math.sin(t * 34) * 0.25 * act : 0);
      if (t > 2.0) e = Math.max(0.15, 2.0 - (t - 2.0) * 3);
    }
    const k = clamp01((e - 0.5) / 1.5);
    const g = 0.55 + e * 0.5;
    mats.channel.color.setRGB((0.9 + 0.8 * k) * g, (0.12 + 0.75 * k) * g, (0.55 + 0.35 * k) * g);

    const flash = t >= T_BURST ? 3.2 * Math.exp(-(t - T_BURST) * 4.5) : 0;
    mats.lock.emissiveIntensity = 0.55 + Math.sin(clock * 2.2) * 0.12 + S.hover * 0.5 + act * 3.2 + flash;
    mats.keyhole.color.setRGB(0.17 + act * 1.4, 0.04 + act * 1.3, 0.13 + act * 1.4);

    const crackP = started ? ss(T_CRACK_START, T_CRACK_END - 0.05, t) : 0;
    lockGlow.uniforms.uIntensity.value =
      (0.22 + S.hover * 0.35 + act * 1.3 + flash * 0.6) * (1 - ss(1.9, 2.3, t)) + flash * 0.5;
    backGlow.uniforms.uIntensity.value =
      (0.3 + crackP * 0.9 + (t > T_CRACK_END ? 0.4 : 0) + flash * 0.6) * (1 - ss(2.8, 3.4, t));
    flashGlow.uniforms.uIntensity.value = flash * 0.55;
    if (lightRef.current) {
      lightRef.current.intensity = (1.2 + act * 9 + flash * 22) * (1 - ss(3.0, 3.4, t));
    }

    /* ----- Cracks ----- */
    const crackFade = 1 - ss(1.4, 1.75, t);
    const flicker = 0.78 + 0.22 * Math.sin(t * 61);
    mats.crackCore.opacity = started ? crackFade * flicker : 0;
    mats.crackHalo.opacity = started ? crackFade * 0.55 * flicker : 0;
    for (const c of cracks) {
      const p = c.main ? crackP : clamp01((crackP - c.start) * 2.2);
      const n = Math.floor(p * c.segs);
      const cnt = n * 6;
      c.core.geometry.setDrawRange(0, cnt);
      c.halo.geometry.setDrawRange(0, cnt);
    }

    /* ----- Fragments ----- */
    for (const f of frags) {
      const grp = f.group;
      if (f.kind === 'shard') {
        if (!started || t < f.tShow || t > f.tFade + 0.5) { grp.visible = false; continue; }
      }
      let px: number;
      let py: number;
      let pz = f.home.z;
      let phi = 0;
      if (f.ring >= 0) {
        const open = ss(0.1, T_CRACK_END, t);
        const extra = t > T_CRACK_END ? (t - T_CRACK_END) * 0.25 : 0;
        phi = f.rotDir * (Math.sin(clock * 0.35 + f.ring) * 0.018 + (started ? 0.5 * open * open + extra : 0));
      }
      const cs = Math.cos(phi);
      const sn = Math.sin(phi);
      px = f.home.x * cs - f.home.y * sn;
      py = f.home.x * sn + f.home.y * cs;

      let theta = 0;
      let scale = 1;

      if (started) {
        // Vibration while energy builds.
        const vib = ss(0.1, 0.5, t) * (1 - ss(T_CRACK_END, T_CRACK_END + 0.2, t)) * 0.0085;
        px += Math.sin(t * 71 + f.seed * 7) * vib;
        py += Math.sin(t * 83 + f.seed * 5) * vib;
        pz += Math.sin(t * 59 + f.seed * 3) * vib * 0.7;

        if (t > f.tDetach) {
          const kd = easeOutQuad(clamp01((t - f.tDetach) / 0.8));
          px += f.drift.x * kd;
          py += f.drift.y * kd;
          pz += f.drift.z * kd;
          theta += f.spinSlow * kd;
        }
        if (t > f.tBurst) {
          const tau = t - f.tBurst;
          const b = easeOutCubic(clamp01(tau / 1.7));
          px += f.burst.x * b;
          py += f.burst.y * b - 0.3 * tau * tau;
          pz += f.burst.z * b;
          theta += f.spinFast * easeOutCubic(clamp01(tau / 2.0));
        }
        if (t > f.tFade) scale = 1 - clamp01((t - f.tFade) / 0.5) ** 2;
        if (f.kind === 'shard') scale *= f.size * easeOutBack(clamp01((t - f.tShow) / 0.25));
      } else if (f.kind === 'shard') {
        scale = 0;
      }

      grp.visible = scale > 0.01;
      grp.position.set(px, py, pz);
      grp.scale.setScalar(Math.max(0.0001, scale));
      tmpQ.setFromAxisAngle(f.axis, theta);
      tmpQ2.setFromAxisAngle(Z_AXIS, phi);
      grp.quaternion.copy(tmpQ).multiply(tmpQ2);

      if (!started) continue;

      // Glowing trails behind flying fragments.
      if (!lite && f.kind !== 'back' && t > f.tBurst && t < f.tFade) {
        f.trailAcc += dt * 46;
        while (f.trailAcc >= 1) {
          f.trailAcc -= 1;
          pool.emit(
            px + (Math.random() - 0.5) * 0.05, py + (Math.random() - 0.5) * 0.05, pz + (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4,
            0.45 + Math.random() * 0.4, 0.06 + Math.random() * 0.05, Math.random() * 0.4, 2.2,
          );
        }
      }
      // Dissolve into tiny glowing particles.
      if (t > f.tFade && t < f.tFade + 0.5) {
        const n = (lite ? 5 : 10) * (f.kind === 'shard' ? 0.5 : 1);
        for (let i = 0; i < n; i++) {
          pool.emit(
            px + (Math.random() - 0.5) * 0.2, py + (Math.random() - 0.5) * 0.2, pz + (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6,
            0.6 + Math.random() * 0.6, 0.035 + Math.random() * 0.03, 0.4 + Math.random() * 0.6, 1.4,
          );
        }
      }
    }

    /* ----- Particle emitters tied to the timeline ----- */
    if (started) {
      // Energy flowing through the rings.
      if (t < T_CRACK_END + 0.2) {
        S.flowAcc += dt * (lite ? 70 : 150) * act;
        const radii = [1.38, 1.04, 0.79, 0.57];
        while (S.flowAcc >= 1) {
          S.flowAcc -= 1;
          const ri = Math.floor(Math.random() * 4);
          const a = Math.random() * Math.PI * 2;
          const r = radii[ri];
          const spd = (ri % 2 ? -1 : 1) * (1.4 + Math.random() * 1.6);
          pool.emit(
            Math.cos(a) * r, Math.sin(a) * r, 0.2,
            -Math.sin(a) * spd, Math.cos(a) * spd, (Math.random() - 0.5) * 0.3,
            0.3 + Math.random() * 0.3, 0.05 + Math.random() * 0.04, Math.random() * 0.7, 2.2,
          );
        }
      }
      // Sparks racing along crack tips.
      if (t > T_CRACK_START && t < T_CRACK_END + 0.1) {
        S.tipAcc += dt * (lite ? 50 : 110);
        while (S.tipAcc >= 1) {
          S.tipAcc -= 1;
          const main = cracks.filter((c) => c.main);
          const c = main[Math.floor(Math.random() * main.length)];
          const idx = Math.min(c.pts.length - 1, Math.max(1, Math.floor(crackP * c.segs)));
          const pt = c.pts[idx];
          const a = Math.random() * Math.PI * 2;
          pool.emit(
            pt.x, pt.y, 0.3,
            Math.cos(a) * (0.6 + Math.random() * 1.6), Math.sin(a) * (0.6 + Math.random() * 1.6), Math.random() * 1.2,
            0.25 + Math.random() * 0.3, 0.04 + Math.random() * 0.04, 0.5 + Math.random() * 0.5, 2.5,
          );
        }
      }
      // Sparks spitting from the opening seams while plates detach.
      if (t > 1.3 && t < T_BURST) {
        S.splitAcc += dt * (lite ? 80 : 190);
        while (S.splitAcc >= 1) {
          S.splitAcc -= 1;
          const a = Math.random() * Math.PI * 2;
          const r = 0.4 + Math.random() * 1.1;
          const v = 1.2 + Math.random() * 2.8;
          pool.emit(
            Math.cos(a) * r, Math.sin(a) * r, 0.2,
            Math.cos(a) * v, Math.sin(a) * v, Math.random() * 2.5,
            0.3 + Math.random() * 0.5, 0.04 + Math.random() * 0.05, Math.random(), 2.0,
          );
        }
      }
      // Main explosion burst.
      if (!S.burstDone && t >= T_BURST) {
        S.burstDone = true;
        const n = lite ? 90 : 280;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const el = (Math.random() - 0.5) * 1.6;
          const v = 2.5 + Math.random() * 6.5;
          pool.emit(
            (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0.3,
            Math.cos(a) * Math.cos(el) * v, Math.sin(a) * Math.cos(el) * v, Math.sin(el) * v * 0.9 + 1.5,
            0.5 + Math.random() * 0.9, 0.05 + Math.random() * 0.07, Math.random() * 0.9, 1.7,
          );
        }
      }
    }
    if (started) pool.update(dt);
    particleMat.uniforms.uScale.value =
      (size.height * gl.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2))) * L.s;
    root.visible = !(t > T_REVEAL + 0.05);

    /* ----- Energy transition: beam + expanding rings ----- */
    const bp = started ? ss(T_BEAM, T_BEAM + 0.5, t) : 0;
    const fade = 1 - ss(T_REVEAL, T_END, t);
    const ba = bp * fade;
    beam.group.visible = ba > 0.004;
    if (beam.group.visible) {
      const grow = easeOutCubic(bp);
      const pulse = 1 + Math.sin(clock * 11) * 0.04;
      beam.outer.scale.set(pulse, Math.max(0.01, grow), pulse);
      beam.outer.position.y = 3.1 * grow;
      beam.inner.scale.set(1, Math.max(0.01, grow), 1);
      beam.inner.position.y = 3.1 * grow;
      beam.outerMat.uniforms.uAlpha.value = ba * 0.8;
      beam.outerMat.uniforms.uTime.value = clock;
      beam.innerMat.uniforms.uAlpha.value = ba * 1.15;
      beam.innerMat.uniforms.uTime.value = clock + 1.3;
      beam.baseMat.uniforms.uIntensity.value = ba * 1.5;
    }
    beam.rings.forEach((r, i) => {
      const tt = (t - (T_BEAM + 0.1 + i * 0.2)) / 0.95;
      const on = started && tt > 0 && tt < 1;
      r.mesh.visible = on;
      if (on) {
        r.mesh.scale.setScalar(0.35 + easeOutCubic(tt) * 2.1);
        r.m.opacity = Math.pow(1 - tt, 1.4) * 0.9;
      }
    });
    halos.rings.forEach((r, i) => {
      const tt = (t - (T_BURST + 0.05 + i * 0.22)) / 1.25;
      const on = started && tt > 0 && tt < 1;
      r.mesh.visible = on;
      if (on) {
        r.mesh.scale.setScalar(0.7 + easeOutCubic(tt) * 3.4);
        r.mesh.rotation.z += dt * r.spin;
        r.m.opacity = Math.pow(1 - tt, 1.3) * 0.75;
      }
    });

    /* ----- Hand-offs to the page ----- */
    if (!S.revealed && t >= T_REVEAL) {
      S.revealed = true;
      callbacks.current.onReveal();
    }
    if (!S.done && t >= T_END) {
      S.done = true;
      pos.visible = false;
      beam.group.visible = false;
      callbacks.current.onDone();
    }
  });

  const interactive = stage === 'locked';
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!interactive || sim.current.started) return;
    callbacks.current.onUnlock();
  };
  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!interactive) return;
    sim.current.hoverTarget = 1;
    gl.domElement.style.cursor = 'pointer';
  };
  const handleOut = () => {
    sim.current.hoverTarget = 0;
    gl.domElement.style.cursor = '';
  };

  return (
    <>
      <group ref={posRef} visible={false}>
        <group ref={tiltRef}>
          <primitive object={vault.root} />
          <mesh position={[0, 0, -0.42]}>
            <planeGeometry args={[5.6, 5.6]} />
            <primitive object={backGlow} attach="material" />
          </mesh>
          <mesh position={[0, 0, 0.95]}>
            <planeGeometry args={[9, 9]} />
            <primitive object={flashGlow} attach="material" />
          </mesh>
          <mesh position={[0, 0, 0.56]}>
            <planeGeometry args={[2.3, 2.3]} />
            <primitive object={lockGlow} attach="material" />
          </mesh>
          <points geometry={pool.geometry} material={particleMat} frustumCulled={false} />
          <pointLight ref={lightRef} position={[0, 0, 1.4]} color="#ff3fa5" intensity={1.2} distance={7} decay={2} />
          {/* Invisible hit area over the padlock: only a click here starts the sequence. */}
          <mesh
            position={[0, 0, 0.35]}
            onClick={handleClick}
            onPointerOver={handleOver}
            onPointerOut={handleOut}
          >
            <sphereGeometry args={[0.52, 16, 12]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        </group>
        <primitive object={halos.group} />
      </group>
      <primitive object={beam.group} />
    </>
  );
}

import * as THREE from 'three';

/** Outer radius of the vault in its own local units. */
export const VAULT_R = 1.56;
const LOCK_Y = -0.08;
const LOCK_Z = 0.3;

export type FragKind = 'plate' | 'back' | 'lock' | 'shard';

export interface Frag {
  group: THREE.Group;
  kind: FragKind;
  home: THREE.Vector3;
  ring: number;
  rotDir: number;
  tShow: number;
  tDetach: number;
  tBurst: number;
  tFade: number;
  drift: THREE.Vector3;
  burst: THREE.Vector3;
  axis: THREE.Vector3;
  spinSlow: number;
  spinFast: number;
  size: number;
  seed: number;
  trailAcc: number;
}

export interface CrackPart {
  core: THREE.Mesh;
  halo: THREE.Mesh;
  segs: number;
  start: number;
  main: boolean;
  pts: THREE.Vector2[];
}

export interface VaultMaterials {
  plate: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  silver: THREE.MeshStandardMaterial;
  lock: THREE.MeshStandardMaterial;
  keyhole: THREE.MeshBasicMaterial;
  channel: THREE.MeshBasicMaterial;
  crackCore: THREE.MeshBasicMaterial;
  crackHalo: THREE.MeshBasicMaterial;
}

export interface VaultBuild {
  root: THREE.Group;
  frags: Frag[];
  cracks: CrackPart[];
  mats: VaultMaterials;
  lockPos: THREE.Vector3;
  dispose: () => void;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sectorShape(rIn: number, rOut: number, a0: number, a1: number) {
  const s = new THREE.Shape();
  if (rIn > 0.001) {
    s.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    s.lineTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut);
    s.absarc(0, 0, rOut, a0, a1, false);
    s.lineTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
    s.absarc(0, 0, rIn, a1, a0, true);
  } else {
    s.moveTo(0, 0);
    s.lineTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut);
    s.absarc(0, 0, rOut, a0, a1, false);
    s.lineTo(0, 0);
  }
  return s;
}

function extrudeShape(shape: THREE.Shape, depth: number, bevel: number, curve: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: curve,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

function curveCount(a0: number, a1: number) {
  return Math.max(5, Math.ceil((a1 - a0) * 14));
}

function strip(points: THREE.Vector2[], w0: number, w1: number, z: number) {
  const n = points.length;
  const pos = new Float32Array(n * 2 * 3);
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[Math.min(n - 1, i + 1)];
    const tx = p1.x - p0.x;
    const ty = p1.y - p0.y;
    const l = Math.hypot(tx, ty) || 1;
    const nx = -ty / l;
    const ny = tx / l;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    const p = points[i];
    pos.set([p.x + nx * w, p.y + ny * w, z], i * 6);
    pos.set([p.x - nx * w, p.y - ny * w, z], i * 6 + 3);
  }
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

export function buildVault(lite: boolean, envMapTexture: THREE.Texture | null = null): VaultBuild {
  const rand = rng(1177);
  const geos: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T) => {
    geos.push(g);
    return g;
  };

  const mats: VaultMaterials = {
    plate: new THREE.MeshStandardMaterial({ color: '#34294a', metalness: 0.9, roughness: 0.36, envMap: envMapTexture, envMapIntensity: 0.85 }),
    dark: new THREE.MeshStandardMaterial({ color: '#17111f', metalness: 0.85, roughness: 0.45, envMap: envMapTexture, envMapIntensity: 0.8 }),
    silver: new THREE.MeshStandardMaterial({ color: '#8f8aa0', metalness: 1, roughness: 0.3, envMap: envMapTexture, envMapIntensity: 0.9 }),
    lock: new THREE.MeshStandardMaterial({ color: '#ff2a9d', metalness: 0.45, roughness: 0.28, emissive: '#ff168f', emissiveIntensity: 0.6, envMap: envMapTexture, envMapIntensity: 0.9 }),
    keyhole: new THREE.MeshBasicMaterial({ color: '#2b0a21', toneMapped: false }),
    channel: new THREE.MeshBasicMaterial({ color: '#ff2d9b', toneMapped: false }),
    crackCore: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 1.35), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
    crackHalo: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.1, 0.55), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
  };

  const root = new THREE.Group();
  const frags: Frag[] = [];

  const boltGeo = track(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8).rotateX(Math.PI / 2));
  const boltCap = track(new THREE.CylinderGeometry(0.018, 0.018, 0.058, 6).rotateX(Math.PI / 2));

  const addBolt = (parent: THREE.Object3D, x: number, y: number, z: number) => {
    if (lite) return;
    const b = new THREE.Mesh(boltGeo, mats.silver);
    b.position.set(x, y, z);
    parent.add(b);
    const c = new THREE.Mesh(boltCap, mats.dark);
    c.position.set(x, y, z + 0.004);
    parent.add(c);
  };

  interface FragCfg {
    kind: FragKind;
    home: THREE.Vector3;
    ring: number;
    rotDir: number;
    detach: number;
    burstAt: number;
    power: number;
    zBias?: number;
    size?: number;
    driftZ?: number;
    spin?: number;
  }

  const makeFrag = (cfg: FragCfg): Frag => {
    const g = new THREE.Group();
    g.position.copy(cfg.home);
    root.add(g);
    const dir = new THREE.Vector2(cfg.home.x, cfg.home.y);
    if (dir.length() < 0.06) dir.set(Math.cos(rand() * 6.28), Math.sin(rand() * 6.28));
    dir.normalize();
    const tan = new THREE.Vector2(-dir.y, dir.x);
    const mag = cfg.power * (0.75 + rand() * 0.6);
    const swirl = (rand() - 0.5) * 2.2;
    // About 40% of fragments fly toward the camera for depth.
    const z = cfg.zBias !== undefined ? cfg.zBias : rand() < 0.4 ? 1.8 + rand() * 1.7 : (rand() - 0.55) * 3;
    const f: Frag = {
      group: g,
      kind: cfg.kind,
      home: cfg.home.clone(),
      ring: cfg.ring,
      rotDir: cfg.rotDir,
      tShow: 0,
      tDetach: cfg.detach + rand() * 0.22,
      tBurst: cfg.burstAt + rand() * 0.16,
      tFade: 0,
      drift: new THREE.Vector3(dir.x * 0.14, dir.y * 0.14, cfg.driftZ ?? 0.1 + rand() * 0.12),
      burst: new THREE.Vector3(dir.x * mag + tan.x * swirl, dir.y * mag + tan.y * swirl, z),
      axis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      spinSlow: (rand() - 0.5) * 1.2,
      spinFast: (rand() - 0.5) * (cfg.spin ?? 12),
      size: cfg.size ?? 1,
      seed: rand() * 10,
      trailAcc: 0,
    };
    f.tFade = f.tBurst + 0.5 + rand() * 0.5;
    frags.push(f);
    return f;
  };

  /* ---------- Concentric segmented rings ---------- */
  interface RingDef {
    rIn: number; rOut: number; n: number; depth: number; z: number;
    mat: THREE.Material; armor: boolean; channel: boolean; dir: number;
    detach: number; power: number;
  }
  const rings: RingDef[] = [
    { rIn: 1.2, rOut: 1.56, n: lite ? 8 : 10, depth: 0.28, z: 0, mat: mats.plate, armor: true, channel: false, dir: 1, detach: 1.3, power: 4.4 },
    { rIn: 0.94, rOut: 1.14, n: 8, depth: 0.22, z: -0.03, mat: mats.dark, armor: false, channel: true, dir: -1, detach: 1.4, power: 3.7 },
    { rIn: 0.7, rOut: 0.88, n: 6, depth: 0.24, z: 0.0, mat: mats.plate, armor: false, channel: true, dir: 1, detach: 1.48, power: 3.1 },
    { rIn: 0.5, rOut: 0.64, n: 4, depth: 0.2, z: 0.02, mat: mats.dark, armor: false, channel: true, dir: -1, detach: 1.56, power: 2.5 },
  ];

  rings.forEach((rd, ri) => {
    const gap = 0.05;
    const step = (Math.PI * 2) / rd.n;
    const rm = (rd.rIn + rd.rOut) / 2;
    for (let i = 0; i < rd.n; i++) {
      const a0 = i * step + gap / 2;
      const a1 = (i + 1) * step - gap / 2;
      const am = (a0 + a1) / 2;
      const cx = Math.cos(am) * rm;
      const cy = Math.sin(am) * rm;
      const f = makeFrag({
        kind: 'plate', home: new THREE.Vector3(cx, cy, rd.z), ring: ri, rotDir: rd.dir,
        detach: rd.detach, burstAt: 2.0 + ri * 0.04, power: rd.power,
      });
      const shape = sectorShape(rd.rIn, rd.rOut, a0, a1);
      const base = track(extrudeShape(shape, rd.depth, 0.014, curveCount(a0, a1)));
      base.translate(-cx, -cy, 0);
      f.group.add(new THREE.Mesh(base, rd.mat));

      // Raised armour plate + silver rim on the outer ring.
      if (rd.armor) {
        const inset = 0.05;
        const ap = track(extrudeShape(sectorShape(rd.rIn + inset, rd.rOut - inset, a0 + 0.03, a1 - 0.03), 0.1, 0.012, curveCount(a0, a1)));
        ap.translate(-cx, -cy, rd.depth / 2 + 0.04);
        f.group.add(new THREE.Mesh(ap, i % 2 === 0 ? mats.plate : mats.dark));
        const rim = track(extrudeShape(sectorShape(rd.rOut - 0.035, rd.rOut + 0.012, a0 + 0.01, a1 - 0.01), rd.depth + 0.05, 0.008, curveCount(a0, a1)));
        rim.translate(-cx, -cy, 0);
        f.group.add(new THREE.Mesh(rim, mats.silver));
        for (const k of [0.16, 0.84]) {
          const ba = a0 + (a1 - a0) * k;
          addBolt(f.group, Math.cos(ba) * rm - cx, Math.sin(ba) * rm - cy, rd.depth / 2 + 0.11);
        }
      } else {
        for (const k of [0.14, 0.86]) {
          const ba = a0 + (a1 - a0) * k;
          addBolt(f.group, Math.cos(ba) * rm - cx, Math.sin(ba) * rm - cy, rd.depth / 2 + 0.03);
        }
      }

      // Glowing energy channel inlaid in the face.
      if (rd.channel) {
        const cw = 0.026;
        const ch = new THREE.ShapeGeometry(sectorShape(rm - cw, rm + cw, a0 + 0.1, a1 - 0.1), curveCount(a0, a1));
        track(ch);
        ch.translate(-cx, -cy, rd.depth / 2 + 0.022);
        f.group.add(new THREE.Mesh(ch, mats.channel));
      } else {
        const cw = 0.018;
        const ch = new THREE.ShapeGeometry(sectorShape(rd.rIn + 0.09, rd.rIn + 0.09 + cw, a0 + 0.12, a1 - 0.12), curveCount(a0, a1));
        track(ch);
        ch.translate(-cx, -cy, rd.depth / 2 + 0.118);
        f.group.add(new THREE.Mesh(ch, mats.channel));
      }
    }
  });

  /* ---------- Dark back plate in three sectors (fills the gaps) ---------- */
  for (let i = 0; i < 3; i++) {
    const a0 = (i * Math.PI * 2) / 3 + 0.02;
    const a1 = ((i + 1) * Math.PI * 2) / 3 - 0.02;
    const am = (a0 + a1) / 2;
    const cx = Math.cos(am) * 0.8;
    const cy = Math.sin(am) * 0.8;
    const f = makeFrag({
      kind: 'back', home: new THREE.Vector3(cx, cy, -0.17), ring: -1, rotDir: 0,
      detach: 1.62, burstAt: 2.06, power: 2.2, zBias: -1.2, spin: 6,
    });
    const g = track(extrudeShape(sectorShape(0.0, 1.46, a0, a1), 0.1, 0.01, curveCount(a0, a1)));
    g.translate(-cx, -cy, 0);
    f.group.add(new THREE.Mesh(g, mats.dark));
  }

  /* ---------- Central hub (4 quarter plates) ---------- */
  for (let i = 0; i < 4; i++) {
    const a0 = (i * Math.PI) / 2 + 0.03;
    const a1 = ((i + 1) * Math.PI) / 2 - 0.03;
    const am = (a0 + a1) / 2;
    const cx = Math.cos(am) * 0.27;
    const cy = Math.sin(am) * 0.27;
    const f = makeFrag({
      kind: 'plate', home: new THREE.Vector3(cx, cy, 0.04), ring: 3, rotDir: -1,
      detach: 1.5, burstAt: 2.1, power: 2.4, spin: 10,
    });
    const g = track(extrudeShape(sectorShape(0.0, 0.46, a0, a1), 0.2, 0.012, curveCount(a0, a1)));
    g.translate(-cx, -cy, 0);
    f.group.add(new THREE.Mesh(g, mats.plate));
    const rimGeo = new THREE.ShapeGeometry(sectorShape(0.425, 0.452, a0 + 0.05, a1 - 0.05), curveCount(a0, a1));
    track(rimGeo);
    rimGeo.translate(-cx, -cy, 0.125);
    f.group.add(new THREE.Mesh(rimGeo, mats.channel));
  }

  /* ---------- Four cross-braces with clamps ---------- */
  for (let k = 0; k < 4; k++) {
    const ang = (k * Math.PI) / 2;
    const rc = 0.84;
    const home = new THREE.Vector3(Math.cos(ang) * rc, Math.sin(ang) * rc, 0.18);
    const f = makeFrag({
      kind: 'plate', home, ring: -1, rotDir: 0, detach: 1.34, burstAt: 1.98, power: 4.0, spin: 9,
    });
    const inner = new THREE.Group();
    inner.rotation.z = ang;
    f.group.add(inner);
    const bar = track(extrudeShape(roundedRect(-0.37, -0.065, 0.37, 0.065, 0.02), 0.12, 0.012, 6));
    inner.add(new THREE.Mesh(bar, mats.dark));
    const slit = track(new THREE.ShapeGeometry(roundedRect(-0.3, -0.014, 0.28, 0.014, 0.01), 4));
    slit.translate(0, 0, 0.078);
    inner.add(new THREE.Mesh(slit, mats.channel));
    const clamp = track(extrudeShape(roundedRect(-0.1, -0.12, 0.1, 0.12, 0.025), 0.2, 0.015, 6));
    clamp.translate(0.3, 0, 0.03);
    inner.add(new THREE.Mesh(clamp, mats.silver));
    const clampGlow = track(new THREE.ShapeGeometry(roundedRect(-0.05, -0.012, 0.05, 0.012, 0.008), 4));
    clampGlow.translate(0.3, 0, 0.147);
    inner.add(new THREE.Mesh(clampGlow, mats.channel));
    for (const sy of [-0.075, 0.075]) addBolt(inner, 0.3, sy, 0.15);
    const hubClamp = track(extrudeShape(roundedRect(-0.07, -0.1, 0.07, 0.1, 0.02), 0.16, 0.012, 6));
    hubClamp.translate(-0.3, 0, 0.02);
    inner.add(new THREE.Mesh(hubClamp, mats.silver));
  }

  /* ---------- Central padlock (breaks into shackle + two body halves) ---------- */
  {
    const zz: Array<[number, number]> = [[-0.25, 0.06], [-0.14, 0.09], [-0.05, 0.02], [0.04, 0.08], [0.13, 0.01], [0.25, 0.06]];
    const top = new THREE.Shape();
    top.moveTo(zz[0][0], zz[0][1]);
    top.lineTo(-0.25, 0.1);
    top.quadraticCurveTo(-0.25, 0.17, -0.18, 0.17);
    top.lineTo(0.18, 0.17);
    top.quadraticCurveTo(0.25, 0.17, 0.25, 0.1);
    top.lineTo(zz[5][0], zz[5][1]);
    for (let i = 4; i >= 0; i--) top.lineTo(zz[i][0], zz[i][1]);
    const bottom = new THREE.Shape();
    bottom.moveTo(zz[0][0], zz[0][1]);
    for (let i = 1; i < 6; i++) bottom.lineTo(zz[i][0], zz[i][1]);
    bottom.lineTo(0.25, -0.18);
    bottom.quadraticCurveTo(0.25, -0.25, 0.18, -0.25);
    bottom.lineTo(-0.18, -0.25);
    bottom.quadraticCurveTo(-0.25, -0.25, -0.25, -0.18);
    bottom.closePath();

    const pts: THREE.Vector3[] = [];
    pts.push(new THREE.Vector3(-0.14, 0.15, 0));
    pts.push(new THREE.Vector3(-0.14, 0.27, 0));
    for (let i = 1; i < 12; i++) {
      const a = Math.PI - (i / 12) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.14, 0.27 + Math.sin(a) * 0.14, 0));
    }
    pts.push(new THREE.Vector3(0.14, 0.27, 0));
    pts.push(new THREE.Vector3(0.14, 0.15, 0));
    const shackle = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 40, 0.036, 10, false));

    const defs: Array<{ id: string; cx: number; cy: number; make: () => THREE.BufferGeometry; detach: number; power: number; zb: number }> = [
      { id: 'shackle', cx: 0, cy: 0.28, make: () => shackle, detach: 1.42, power: 2.2, zb: 2.8 },
      { id: 'top', cx: 0, cy: 0.1, make: () => extrudeShape(top, 0.2, 0.02, 8), detach: 1.46, power: 2.6, zb: 2.4 },
      { id: 'bottom', cx: 0, cy: -0.1, make: () => extrudeShape(bottom, 0.2, 0.02, 8), detach: 1.5, power: 2.4, zb: 1.8 },
    ];
    for (const d of defs) {
      const f = makeFrag({
        kind: 'lock', home: new THREE.Vector3(d.cx * 1, d.cy + LOCK_Y, LOCK_Z), ring: -1, rotDir: 0,
        detach: d.detach, burstAt: 2.2, power: d.power, zBias: d.zb, driftZ: 0.5, spin: 8,
      });
      f.tFade = 3.0 + rand() * 0.25;
      const g = track(d.make());
      g.translate(-d.cx, -d.cy, 0);
      f.group.add(new THREE.Mesh(g, mats.lock));
      if (d.id === 'bottom') {
        const ring = new THREE.Shape();
        ring.absarc(0, -0.0, 0.05, 0, Math.PI * 2, false);
        const slot = new THREE.Shape();
        slot.moveTo(-0.018, -0.02);
        slot.lineTo(0.018, -0.02);
        slot.lineTo(0.03, -0.15);
        slot.lineTo(-0.03, -0.15);
        slot.closePath();
        const kh = track(new THREE.ShapeGeometry([ring, slot], 16));
        kh.translate(-d.cx, -d.cy, 0.126);
        f.group.add(new THREE.Mesh(kh, mats.keyhole));
      }
    }
  }

  /* ---------- Debris shards that burst out of the cracks ---------- */
  const shardCount = lite ? 10 : 24;
  const shardGeo = track(new THREE.IcosahedronGeometry(1, 0));
  for (let i = 0; i < shardCount; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.35 + rand() * 0.95;
    const early = rand() < 0.45;
    const f = makeFrag({
      kind: 'shard', home: new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.12 + rand() * 0.15),
      ring: -1, rotDir: 0, detach: 99, burstAt: 99, power: 4.6, size: 0.05 + rand() * 0.085, spin: 22,
    });
    f.tShow = 1.0 + rand() * 0.55;
    f.tBurst = early ? f.tShow + 0.3 + rand() * 0.25 : 2.0 + rand() * 0.25;
    f.tDetach = f.tShow;
    f.tFade = f.tBurst + (early ? 0.7 : 0.55) + rand() * 0.6;
    const m = new THREE.Mesh(shardGeo, rand() < 0.5 ? mats.silver : mats.plate);
    m.scale.set(1, 0.55 + rand() * 0.6, 0.6 + rand() * 0.5);
    f.group.add(m);
    f.group.visible = false;
  }

  /* ---------- Cracks of glowing energy ---------- */
  const cracks: CrackPart[] = [];
  const crackCount = lite ? 6 : 9;
  const crackZ = 0.275;
  for (let c = 0; c < crackCount; c++) {
    const theta = (c / crackCount) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const mainPts: THREE.Vector2[] = [];
    const n = 16;
    let off = 0;
    const rEnd = 1.42 + rand() * 0.14;
    for (let i = 0; i < n; i++) {
      const r = 0.36 + ((rEnd - 0.36) * i) / (n - 1);
      off = off * 0.45 + (rand() - 0.5) * 0.17;
      mainPts.push(new THREE.Vector2(Math.cos(theta) * r - Math.sin(theta) * off, Math.sin(theta) * r + Math.cos(theta) * off));
    }
    const addPart = (pts: THREE.Vector2[], w: number, start: number, main: boolean) => {
      const core = new THREE.Mesh(track(strip(pts, w, w * 0.25, crackZ)), mats.crackCore);
      const halo = new THREE.Mesh(track(strip(pts, w * 3.6, w * 1.2, crackZ - 0.002)), mats.crackHalo);
      core.frustumCulled = false;
      halo.frustumCulled = false;
      core.geometry.setDrawRange(0, 0);
      halo.geometry.setDrawRange(0, 0);
      root.add(halo);
      root.add(core);
      cracks.push({ core, halo, segs: pts.length - 1, start, main, pts });
    };
    addPart(mainPts, 0.03, 0, true);
    const branches = lite ? 1 : 2;
    for (let b = 0; b < branches; b++) {
      const k = 4 + Math.floor(rand() * 7);
      const p0 = mainPts[k];
      const dirA = theta + (rand() < 0.5 ? -1 : 1) * (0.45 + rand() * 0.5);
      const len = 0.3 + rand() * 0.35;
      const bp: THREE.Vector2[] = [];
      let bo = 0;
      for (let i = 0; i < 7; i++) {
        const r = (len * i) / 6;
        bo = bo * 0.4 + (rand() - 0.5) * 0.1;
        bp.push(new THREE.Vector2(p0.x + Math.cos(dirA) * r - Math.sin(dirA) * bo, p0.y + Math.sin(dirA) * r + Math.cos(dirA) * bo));
      }
      addPart(bp, 0.018, k / (n - 1), false);
    }
  }

  const lockPos = new THREE.Vector3(0, 0, LOCK_Z + 0.05);

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    Object.values(mats).forEach((m) => m.dispose());
  };

  return { root, frags, cracks, mats, lockPos, dispose };
}

function roundedRect(x0: number, y0: number, x1: number, y1: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

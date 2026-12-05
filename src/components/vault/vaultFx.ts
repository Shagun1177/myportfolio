import * as THREE from 'three';

/**
 * Fixed-size GPU point pool used for sparks, energy flow, fragment trails and
 * the dust that fragments dissolve into. One draw call, no per-frame allocation.
 */
export class ParticlePool {
  readonly max: number;
  readonly geometry = new THREE.BufferGeometry();
  private pos: Float32Array;
  private vel: Float32Array;
  private life: Float32Array;
  private maxLife: Float32Array;
  private baseSize: Float32Array;
  private drag: Float32Array;
  private sizeAttr: Float32Array;
  private alphaAttr: Float32Array;
  private mixAttr: Float32Array;
  private cursor = 0;

  constructor(max: number) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max).fill(1);
    this.baseSize = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.sizeAttr = new Float32Array(max);
    this.alphaAttr = new Float32Array(max);
    this.mixAttr = new Float32Array(max);
    const dyn = (a: Float32Array, n: number) =>
      new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', dyn(this.pos, 3));
    this.geometry.setAttribute('aSize', dyn(this.sizeAttr, 1));
    this.geometry.setAttribute('aAlpha', dyn(this.alphaAttr, 1));
    this.geometry.setAttribute('aMix', dyn(this.mixAttr, 1));
  }

  emit(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    life: number, size: number, mix = 0, drag = 1.6,
  ) {
    const i = this.cursor;
    this.cursor = (i + 1) % this.max;
    const k = i * 3;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z;
    this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz;
    this.life[i] = life;
    this.maxLife[i] = life;
    this.baseSize[i] = size;
    this.mixAttr[i] = mix;
    this.drag[i] = drag;
  }

  update(dt: number) {
    for (let i = 0; i < this.max; i++) {
      const l = this.life[i];
      if (l <= 0) {
        this.alphaAttr[i] = 0;
        continue;
      }
      const nl = l - dt;
      this.life[i] = nl;
      const k = i * 3;
      const damp = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[k] *= damp; this.vel[k + 1] *= damp; this.vel[k + 2] *= damp;
      this.pos[k] += this.vel[k] * dt;
      this.pos[k + 1] += this.vel[k + 1] * dt;
      this.pos[k + 2] += this.vel[k + 2] * dt;
      const f = Math.max(0, nl / this.maxLife[i]);
      this.alphaAttr[i] = f * f * 0.95 + (f > 0 ? 0.05 : 0);
      this.sizeAttr[i] = this.baseSize[i] * (0.45 + 0.55 * f);
    }
    (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.aMix as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
  }
}

export function makeParticleMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 600 } },
    vertexShader: /* glsl */ `
      attribute float aSize; attribute float aAlpha; attribute float aMix;
      uniform float uScale;
      varying float vAlpha; varying float vMix;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, aSize * uScale / max(0.1, -mv.z));
        vAlpha = aAlpha; vMix = aMix;
      }`,
    fragmentShader: /* glsl */ `
      varying float vAlpha; varying float vMix;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        vec3 pink = vec3(1.0, 0.16, 0.56);
        vec3 hot = vec3(1.0, 0.82, 0.94);
        vec3 vio = vec3(0.55, 0.22, 1.0);
        vec3 c = mix(pink, hot, clamp(vMix, 0.0, 1.0));
        c = mix(c, vio, clamp(-vMix, 0.0, 1.0));
        gl_FragColor = vec4(c * (1.0 + a), a * vAlpha);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Soft radial glow for flashes, back-light and the lock halo. */
export function makeGlowMaterial(color: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uIntensity; varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
        gl_FragColor = vec4(uColor * uIntensity, a * clamp(uIntensity, 0.0, 1.0));
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Vertical energy beam: bright core at the platform, fading toward the top. */
export function makeBeamMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vY = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAlpha; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        float f = abs(dot(normalize(vN), normalize(vV)));
        float edge = pow(f, 1.2);
        float h = pow(1.0 - vY, 1.25);
        float flick = 0.86 + 0.14 * sin(uTime * 9.0 + vY * 16.0);
        vec3 c = mix(vec3(0.48, 0.17, 1.0), vec3(1.0, 0.25, 0.66), h);
        c = mix(c, vec3(1.0, 0.86, 0.95), h * h * 0.65);
        gl_FragColor = vec4(c * uAlpha * 1.7, edge * h * uAlpha * flick);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

/** Small procedural studio used only for the vault's metal reflections. */
export function makeVaultEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(20, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#0d0716', side: THREE.BackSide }),
  );
  scene.add(room);
  const panels: Array<[string, number, [number, number, number], [number, number, number]]> = [
    ['#ff2b9c', 6, [-8, 2, 4], [0, Math.PI / 2.4, 0]],
    ['#7b2cff', 5, [8, 3, 3], [0, -Math.PI / 2.4, 0]],
    ['#ffffff', 3.2, [0, 9, 2], [Math.PI / 2, 0, 0]],
    ['#ff4eae', 4, [0, -8, 4], [-Math.PI / 2, 0, 0]],
    ['#d9c8ff', 2.4, [3, 1, 9], [0, Math.PI, 0]],
  ];
  const owned: THREE.Material[] = [];
  const geos: THREE.BufferGeometry[] = [room.geometry];
  owned.push(room.material as THREE.Material);
  for (const [color, intensity, p, r] of panels) {
    const g = new THREE.PlaneGeometry(9, 5);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...p);
    mesh.rotation.set(...r);
    scene.add(mesh);
    geos.push(g);
    owned.push(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  owned.forEach((m) => m.dispose());
  return rt;
}

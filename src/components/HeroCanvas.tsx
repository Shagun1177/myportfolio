import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import VaultSequence from './vault/VaultSequence';
import type { VaultStage } from './vault/VaultSequence';

export interface VaultBindings {
  stage: VaultStage;
  mounted: boolean;
  lite: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onUnlock: () => void;
  onReveal: () => void;
  onDone: () => void;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Holographic Platform (reframed to keep the complete lower pedestal visible)
 */
function HolographicPlatform({
  elapsedRef,
  reducedMotion,
}: {
  elapsedRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const waveRingRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const discRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const intro = reducedMotion ? 10 : elapsedRef.current;
    const p1 = Math.min(1, Math.max(0, intro / 1.0));
    const ease = easeOutCubic(p1);

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.4;
      outerRingRef.current.scale.setScalar(0.5 + 0.5 * ease);
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z = -t * 0.6;
      midRingRef.current.scale.setScalar(0.5 + 0.5 * ease);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = t * 0.9;
      innerRingRef.current.scale.setScalar(0.5 + 0.5 * ease);
    }
    if (waveRingRef.current) {
      const wave = (t * 0.55) % 1;
      waveRingRef.current.scale.setScalar((0.6 + wave * 0.85) * ease);
      const mat = waveRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - wave) * 0.55 * ease;
    }
    if (beamRef.current) {
      beamRef.current.scale.set(1, Math.max(0.01, ease), 1);
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.2 * ease + Math.sin(t * 2.4) * 0.04 * ease;
    }
    if (discRef.current) {
      const mat = discRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.34 * ease;
    }
  });

  return (
    <group position={[0, -1.98, 0]} scale={0.82}>
      {/* Three-tier metallic holographic pedestal: complete lower base, mid step and raised top deck */}
      <mesh position={[0, -0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.12, 2.2, 0.16, 80]} />
        <meshStandardMaterial
          color="#160D29"
          metalness={0.92}
          roughness={0.24}
          emissive="#7B2CFF"
          emissiveIntensity={0.28}
        />
      </mesh>
      <mesh position={[0, -0.205, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.82, 1.98, 0.13, 80]} />
        <meshStandardMaterial
          color="#24103D"
          metalness={0.9}
          roughness={0.2}
          emissive="#FF168F"
          emissiveIntensity={0.22}
        />
      </mesh>
      <mesh position={[0, -0.075, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.48, 1.7, 0.12, 80]} />
        <meshStandardMaterial
          color="#10091D"
          metalness={0.95}
          roughness={0.16}
          emissive="#7B2CFF"
          emissiveIntensity={0.32}
        />
      </mesh>

      {/* Thin illuminated lips make each physical step readable */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.275, 0]}>
        <ringGeometry args={[2.02, 2.105, 80]} />
        <meshBasicMaterial color="#FF168F" transparent opacity={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]}>
        <ringGeometry args={[1.72, 1.81, 80]} />
        <meshBasicMaterial color="#B58AFF" transparent opacity={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}>
        <ringGeometry args={[1.39, 1.47, 80]} />
        <meshBasicMaterial color="#FF4EAE" transparent opacity={0.98} side={THREE.DoubleSide} />
      </mesh>

      {/* Brighter central projection glow disc */}
      <mesh ref={discRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 64]} />
        <meshBasicMaterial color="#7B2CFF" transparent opacity={0} />
      </mesh>

      {/* Outer neon-pink ring */}
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[1.9, 2.04, 64]} />
        <meshBasicMaterial color="#FF168F" side={THREE.DoubleSide} transparent opacity={0.95} />
      </mesh>

      {/* Middle electric-purple ring */}
      <mesh ref={midRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[1.42, 1.54, 48, 1, 0, Math.PI * 1.65]} />
        <meshBasicMaterial color="#7B2CFF" side={THREE.DoubleSide} transparent opacity={0.92} />
      </mesh>

      {/* Inner hot-pink ring */}
      <mesh ref={innerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.92, 1.02, 48, 1, 0, Math.PI * 1.4]} />
        <meshBasicMaterial color="#FF4EAE" side={THREE.DoubleSide} transparent opacity={0.95} />
      </mesh>

      {/* Animated expanding energy wave */}
      <mesh ref={waveRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.45, 1.52, 64]} />
        <meshBasicMaterial color="#B58AFF" side={THREE.DoubleSide} transparent opacity={0} />
      </mesh>

      {/* Volumetric light beam rising toward the floating ID card */}
      <mesh ref={beamRef} position={[0, 1.65, 0]}>
        <cylinderGeometry args={[1.25, 0.95, 3.3, 32, 1, true]} />
        <meshBasicMaterial
          color="#7B2CFF"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * 3D Neural Network Structures on Sides and Behind
 */
function NeuralNetworks({
  elapsedRef,
  reducedMotion,
}: {
  elapsedRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const pulseRef = useRef<THREE.Points>(null);

  const { linesGeo, pulsePositions } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // Left & right side clusters behind the hero
    for (let i = 0; i < 22; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      pts.push(
        new THREE.Vector3(
          side * (3.4 + Math.random() * 2.8),
          -1.4 + Math.random() * 3.8,
          -1.8 - Math.random() * 2.5
        )
      );
    }

    const lineVerts: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 2.2) {
          lineVerts.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));

    const pPos = new Float32Array(pts.length * 3);
    pts.forEach((p, idx) => {
      pPos[idx * 3] = p.x;
      pPos[idx * 3 + 1] = p.y;
      pPos[idx * 3 + 2] = p.z;
    });

    return { nodes: pts, linesGeo: geo, pulsePositions: pPos };
  }, []);

  useFrame((state) => {
    if (!pulseRef.current) return;
    const t = state.clock.getElapsedTime();
    const intro = reducedMotion ? 10 : elapsedRef.current;
    const p4 = Math.min(1, Math.max(0, (intro - 3.2) / 1.2));
    const mat = pulseRef.current.material as THREE.PointsMaterial;
    mat.opacity = 0.2 + 0.65 * p4 * (0.75 + Math.sin(t * 2.2) * 0.25);
  });

  return (
    <group>
      <lineSegments geometry={linesGeo}>
        <lineBasicMaterial color="#7B2CFF" transparent opacity={0.28} />
      </lineSegments>
      <points ref={pulseRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pulsePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#FF4EAE" size={0.11} transparent opacity={0.4} sizeAttenuation />
      </points>
    </group>
  );
}

/**
 * Subtle gravitational particle field. Particles retain a home position, then
 * bend toward the pointer with a tangential component before springing home.
 */
function GravitationalParticleField({
  isMobile,
  reducedMotion,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const linksRef = useRef<THREE.LineSegments>(null);
  const pointerRef = useRef(new THREE.Vector3(100, 100, 0));
  const activeRef = useRef(false);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointerNdc = useMemo(() => new THREE.Vector2(), []);
  // Match the particle layer's average depth so pointer coordinates align with particles.
  const interactionPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.2), []);
  const { gl, camera } = useThree();

  const { home, positions, velocities, sizes, linkPositions } = useMemo(() => {
    const count = isMobile ? 28 : 112;
    const homes = new Float32Array(count * 3);
    const current = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    const pointSizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 11.2;
      const y = (Math.random() - 0.5) * 6.8;
      const z = -1.8 + Math.random() * 1.2;
      homes.set([x, y, z], i * 3);
      current.set([x, y, z], i * 3);
      pointSizes[i] = 0.025 + Math.random() * 0.035;
    }
    // A sparse set of links is updated each frame, keeping the network delicate.
    return {
      home: homes,
      positions: current,
      velocities: velocity,
      sizes: pointSizes,
      linkPositions: new Float32Array(36 * 6),
    };
  }, [isMobile]);

  useEffect(() => {
    if (reducedMotion || isMobile) return;
    const canvas = gl.domElement;

    // Listen on window rather than the canvas: the ID card and other hero
    // content sit above the canvas and otherwise swallow pointer events.
    const onMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const insideCanvas =
        event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;

      if (!insideCanvas) {
        activeRef.current = false;
        return;
      }

      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.ray.intersectPlane(interactionPlane, pointerRef.current);
      activeRef.current = Boolean(hit);
    };

    const onLeaveWindow = () => { activeRef.current = false; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', onLeaveWindow);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', onLeaveWindow);
    };
  }, [camera, gl, interactionPlane, isMobile, pointerNdc, raycaster, reducedMotion]);

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    const dt = Math.min(delta, 0.033);
    const positionAttribute = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const data = positionAttribute.array as Float32Array;
    const count = data.length / 3;
    const radius = isMobile ? 0 : 3.6;
    const radiusSq = radius * radius;

    for (let i = 0; i < count; i++) {
      const k = i * 3;
      let x = data[k], y = data[k + 1], z = data[k + 2];
      let vx = velocities[k], vy = velocities[k + 1], vz = velocities[k + 2];
      const hx = home[k], hy = home[k + 1], hz = home[k + 2];

      // Gentle spring toward the particle's natural position.
      let ax = (hx - x) * 1.05;
      let ay = (hy - y) * 1.05;
      let az = (hz - z) * 1.05;

      if (activeRef.current && radius > 0) {
        const dx = pointerRef.current.x - x;
        const dy = pointerRef.current.y - y;
        const distSq = dx * dx + dy * dy;
        if (distSq < radiusSq && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / radius;
          const force = falloff * falloff * 13.5;
          // Stronger attraction with a restrained sideways pull creates a visible orbit.
          ax += (dx / dist) * force - (dy / dist) * force * 0.48;
          ay += (dy / dist) * force + (dx / dist) * force * 0.48;
        }
      }

      vx = (vx + ax * dt) * Math.pow(0.94, dt * 60);
      vy = (vy + ay * dt) * Math.pow(0.94, dt * 60);
      vz = (vz + az * dt) * Math.pow(0.94, dt * 60);
      const speed = Math.hypot(vx, vy, vz);
      if (speed > 4.2) {
        const limit = 4.2 / speed;
        vx *= limit; vy *= limit; vz *= limit;
      }
      x += vx * dt; y += vy * dt; z += vz * dt;
      data[k] = x; data[k + 1] = y; data[k + 2] = z;
      velocities[k] = vx; velocities[k + 1] = vy; velocities[k + 2] = vz;
    }
    positionAttribute.needsUpdate = true;

    if (linksRef.current) {
      const linkArray = linksRef.current.geometry.attributes.position.array as Float32Array;
      let linkIndex = 0;
      for (let i = 0; i < count && linkIndex < linkArray.length - 6; i += 2) {
        let nearest = -1;
        let nearestDistance = 1.25 * 1.25;
        for (let j = i + 1; j < count; j++) {
          const dx = data[i * 3] - data[j * 3];
          const dy = data[i * 3 + 1] - data[j * 3 + 1];
          const d = dx * dx + dy * dy;
          if (d < nearestDistance) { nearestDistance = d; nearest = j; }
        }
        if (nearest >= 0) {
          const a = i * 3, b = nearest * 3;
          linkArray.set([data[a], data[a + 1], data[a + 2], data[b], data[b + 1], data[b + 2]], linkIndex);
          linkIndex += 6;
        }
      }
      for (let i = linkIndex; i < linkArray.length; i++) linkArray[i] = 0;
      linksRef.current.geometry.attributes.position.needsUpdate = true;
      linksRef.current.geometry.setDrawRange(0, linkIndex / 3);
    }
  });

  if (reducedMotion) return null;
  return (
    <group>
      <lineSegments ref={linksRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linkPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#B58AFF" transparent opacity={0.12} depthWrite={false} />
      </lineSegments>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
        </bufferGeometry>
        <pointsMaterial color="#FF4EAE" size={0.085} transparent opacity={0.9} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}


function OrbitalRings({
  elapsedRef,
  reducedMotion,
}: {
  elapsedRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const ringRef = useRef<THREE.Group>(null);
  const mat1Ref = useRef<THREE.MeshBasicMaterial>(null);
  const mat2Ref = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const intro = reducedMotion ? 10 : elapsedRef.current;
    const p4 = Math.min(1, Math.max(0, (intro - 3.5) / 1.0));
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.getElapsedTime() * 0.04;
    }
    if (mat1Ref.current) mat1Ref.current.opacity = 0.04 + 0.22 * p4;
    if (mat2Ref.current) mat2Ref.current.opacity = 0.03 + 0.16 * p4;
  });

  return (
    <group ref={ringRef} rotation={[0.35, 0.18, 0]}>
      <mesh>
        <torusGeometry args={[2.85, 0.008, 8, 128]} />
        <meshBasicMaterial ref={mat1Ref} color="#FF168F" transparent opacity={0.04} />
      </mesh>
      <mesh rotation={[0.35, 0.45, 0]}>
        <torusGeometry args={[3.3, 0.006, 8, 128]} />
        <meshBasicMaterial ref={mat2Ref} color="#7B2CFF" transparent opacity={0.03} />
      </mesh>
    </group>
  );
}

// The platform finishes its own entrance at 1.0s. While the vault is still
// closed, the intro clock waits here so the rest of the original sequence
// (lights, neural pulses, orbital rings) starts when the ID card is revealed.
const INTRO_HOLD_AT = 1.0;

function SceneController({
  elapsedRef,
  mouse,
  isMobile,
  reducedMotion,
  vault,
}: {
  elapsedRef: React.MutableRefObject<number>;
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
  vault?: VaultBindings;
}) {
  const holdIntro = Boolean(vault && vault.stage !== 'revealed');
  const pinkLightRef = useRef<THREE.PointLight>(null);
  const purpleLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!holdIntro || elapsedRef.current < INTRO_HOLD_AT) elapsedRef.current += delta;
    const intro = reducedMotion ? 10 : elapsedRef.current;
    const p4 = Math.min(1, Math.max(0, (intro - 3.5) / 1.1));

    if (pinkLightRef.current) {
      pinkLightRef.current.intensity = 1.2 + 2.0 * p4;
      pinkLightRef.current.position.x = 2.5 + mouse.current.x * 1.2;
    }
    if (purpleLightRef.current) {
      purpleLightRef.current.intensity = 1.5 + 2.2 * p4;
      purpleLightRef.current.position.y = 2.5 + mouse.current.y * 1.0;
    }
  });

  return (
    <>
      <fog attach="fog" args={['#07050D', 6.5, 18]} />
      <ambientLight intensity={0.4} color="#24103D" />
      <pointLight ref={pinkLightRef} position={[2.5, 2, 4]} intensity={1.2} color="#FF168F" />
      <pointLight ref={purpleLightRef} position={[-3, 2.5, 3]} intensity={1.5} color="#7B2CFF" />
      <pointLight position={[0, -2.0, 2]} intensity={2.6} color="#FF4EAE" />

      <NeuralNetworks elapsedRef={elapsedRef} reducedMotion={reducedMotion} />
      <GravitationalParticleField isMobile={isMobile} reducedMotion={reducedMotion} />
      <HolographicPlatform elapsedRef={elapsedRef} reducedMotion={reducedMotion} />
      <OrbitalRings elapsedRef={elapsedRef} reducedMotion={reducedMotion} />

      <Sparkles
        count={isMobile ? 25 : 55}
        scale={[9, 6, 5]}
        size={2.2}
        speed={0.4}
        color="#FF4EAE"
        opacity={0.65}
      />

      {vault && vault.mounted && (
        <VaultSequence
          stage={vault.stage}
          anchorRef={vault.anchorRef}
          lite={vault.lite}
          onUnlock={vault.onUnlock}
          onReveal={vault.onReveal}
          onDone={vault.onDone}
        />
      )}
    </>
  );
}

export default function HeroCanvas({
  isMobile = false,
  reducedMotion = false,
  vault,
}: {
  isMobile?: boolean;
  reducedMotion?: boolean;
  vault?: VaultBindings;
}) {
  const mouse = useRef({ x: 0, y: 0 });
  const elapsedRef = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0.25, 7.6], fov: 46 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <SceneController
          elapsedRef={elapsedRef}
          mouse={mouse}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          vault={vault}
        />
      </Canvas>
    </div>
  );
}

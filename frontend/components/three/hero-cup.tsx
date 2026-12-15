'use client';

import {useMemo, useRef} from 'react';
import {Canvas, useFrame} from '@react-three/fiber';
import {CanvasTexture, LatheGeometry, MathUtils, Vector2, type Group, type Mesh, type Sprite} from 'three';
import {prefersReducedMotion} from './webgl';

const CREAM = '#f6eedf';
const COCOA = '#8b451e';
const COFFEE = '#4a2716';
const BEAN = '#3b2314';
const PUFFS = 14;

const lathe = (points: [number, number][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 48);

/** Soft round puff: a white radial gradient drawn once on a small canvas. */
function puffTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,250,240,1)');
  gradient.addColorStop(1, 'rgba(255,250,240,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

/** Steam puffs that rise from the cup, grow and fade, then start again. */
function Steam() {
  const puffs = useRef<(Sprite | null)[]>([]);
  const texture = useMemo(() => puffTexture(), []);
  useFrame(({clock}) => {
    puffs.current.forEach((puff, i) => {
      if (!puff) return;
      const t = (clock.elapsedTime * 0.22 + i / PUFFS) % 1;
      puff.position.set(Math.sin(t * 5 + i * 1.7) * 0.18, 1.0 + t * 1.6, 0);
      puff.scale.setScalar(0.35 + t * 0.9);
      puff.material.opacity = Math.sin(t * Math.PI) * 0.5;
    });
  });
  return Array.from({length: PUFFS}, (_, i) => (
    <sprite key={i} ref={el => void (puffs.current[i] = el)}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  ));
}

function Bean({position, speed}: {position: [number, number, number]; speed: number}) {
  const ref = useRef<Mesh>(null);
  useFrame(({clock}) => {
    const t = clock.elapsedTime * speed;
    ref.current!.rotation.set(t, t * 0.7, 0.4);
    ref.current!.position.y = position[1] + Math.sin(t) * 0.08;
  });
  return (
    <mesh ref={ref} position={position} scale={[1, 0.62, 1.4]}>
      <sphereGeometry args={[0.11, 20, 14]} />
      <meshStandardMaterial color={BEAN} roughness={0.45} />
    </mesh>
  );
}

/** Ceramic cup on a saucer, with crema and latte dot, that turns toward the pointer. */
function Cup() {
  const group = useRef<Group>(null);
  const [cup, saucer] = useMemo(
    () => [
      lathe([[0, 0], [0.4, 0], [0.45, 0.05], [0.5, 0.35], [0.56, 0.72], [0.6, 0.98], [0.62, 1.02], [0.58, 1.02], [0.55, 0.96], [0.5, 0.6], [0.43, 0.22], [0, 0.2]]),
      lathe([[0, 0], [0.9, 0.02], [1.02, 0.1], [0.96, 0.12], [0.55, 0.07], [0, 0.07]])
    ],
    []
  );
  useFrame(({pointer, clock}, delta) => {
    const g = group.current!;
    const x = MathUtils.clamp(pointer.x, -1, 1);
    const y = MathUtils.clamp(pointer.y, -1, 1);
    g.rotation.y = MathUtils.damp(g.rotation.y, -0.5 + x * 0.6, 3, delta);
    g.rotation.x = MathUtils.damp(g.rotation.x, 0.22 - y * 0.12, 3, delta);
    g.position.y = -0.75 + Math.sin(clock.elapsedTime * 0.9) * 0.04;
  });
  return (
    <group ref={group}>
      <mesh geometry={saucer} position-y={-0.07}>
        <meshStandardMaterial color={CREAM} roughness={0.35} />
      </mesh>
      <mesh geometry={cup}>
        <meshStandardMaterial color={CREAM} roughness={0.3} />
      </mesh>
      <mesh position-y={0.66}>
        <cylinderGeometry args={[0.578, 0.556, 0.1, 48, 1, true]} />
        <meshStandardMaterial color={COCOA} roughness={0.5} />
      </mesh>
      <mesh position-y={0.93} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.555, 48]} />
        <meshStandardMaterial color={COFFEE} roughness={0.2} />
      </mesh>
      <mesh position-y={0.931} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.2, 32]} />
        <meshStandardMaterial color="#d9b48a" roughness={0.4} />
      </mesh>
      <mesh position={[0.56, 0.55, 0]} rotation-z={-Math.PI * 0.6}>
        <torusGeometry args={[0.24, 0.055, 16, 32, Math.PI * 1.2]} />
        <meshStandardMaterial color={CREAM} roughness={0.3} />
      </mesh>
      <Steam />
    </group>
  );
}

/** Decorative 3D coffee cup for the home hero. Hidden from screen readers. */
export default function HeroCup() {
  return (
    <Canvas
      aria-hidden="true"
      flat
      dpr={[1, 1.5]}
      frameloop={prefersReducedMotion() ? 'demand' : 'always'}
      camera={{position: [0, 1.4, 5.6], fov: 32}}
      eventSource={document.body}
      eventPrefix="client"
    >
      <ambientLight intensity={1.1} color="#ffe9c9" />
      <directionalLight position={[-3, 4, 3]} intensity={2.4} color="#fff3dd" />
      <directionalLight position={[3, 1, -2]} intensity={1.6} color="#e0a64b" />
      <Cup />
      <Bean position={[-1.15, 0.2, 0.3]} speed={0.7} />
      <Bean position={[1.2, -0.25, 0.4]} speed={0.9} />
      <Bean position={[0.95, 0.85, -0.4]} speed={0.6} />
    </Canvas>
  );
}

'use client';

import {useEffect, useRef} from 'react';
import {Canvas, useFrame, useLoader} from '@react-three/fiber';
import {DoubleSide, MathUtils, TextureLoader, type Group, type Texture} from 'three';
import {offsetFrom} from '@/lib/carousel';
import {prefersReducedMotion} from './webgl';

const LOGO = '/brand/logo-girl.png';
const CARD_W = 1.2;
const CARD_H = 1.45;
const PHOTO = 1.04;

export type RingItem = {id: string; imageUrl: string | null};

/** Crop a texture to a centered square, like CSS object-fit: cover. */
function cover(texture: Texture) {
  const {width, height} = texture.image as HTMLImageElement;
  const aspect = width / height;
  texture.repeat.set(Math.min(1, 1 / aspect), Math.min(1, aspect));
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
  return texture;
}

/** One polaroid: ink shadow, ink border, linen frame and the photo (or the logo when there is none). */
function Polaroid({texture, isLogo}: {texture: Texture; isLogo: boolean}) {
  const photoY = (CARD_H - CARD_W) / 2;
  const image = texture.image as HTMLImageElement;
  return (
    <>
      <mesh position={[0.07, -0.07, -0.02]}>
        <planeGeometry args={[CARD_W + 0.06, CARD_H + 0.06]} />
        <meshBasicMaterial color="#2b2420" side={DoubleSide} />
      </mesh>
      <mesh position-z={-0.01}>
        <planeGeometry args={[CARD_W + 0.06, CARD_H + 0.06]} />
        <meshBasicMaterial color="#2b2420" side={DoubleSide} />
      </mesh>
      <mesh>
        <planeGeometry args={[CARD_W, CARD_H]} />
        <meshBasicMaterial color="#f8f4ee" side={DoubleSide} />
      </mesh>
      <mesh position={[0, photoY, 0.005]}>
        <planeGeometry args={[PHOTO, PHOTO]} />
        <meshBasicMaterial color={isLogo ? '#e4dccf' : 'white'} map={isLogo ? null : cover(texture)} />
      </mesh>
      {isLogo && (
        <mesh position={[0, photoY, 0.01]}>
          <planeGeometry args={[PHOTO * 0.4, (PHOTO * 0.4 * image.height) / image.width]} />
          <meshBasicMaterial map={texture} transparent opacity={0.45} />
        </mesh>
      )}
    </>
  );
}

function Ring({items, index, onCard}: {items: RingItem[]; index: number; onCard: (i: number) => void}) {
  const group = useRef<Group>(null);
  const turn = useRef(index);
  const shown = useRef(index);
  const count = items.length;
  const step = (Math.PI * 2) / count;
  const radius = Math.max(1.9, (count * CARD_W * 1.25) / (Math.PI * 2));
  const urls = items.map(item => item.imageUrl ?? LOGO);
  const textures = useLoader(TextureLoader, urls);
  // Leaving the page mid-hover skips onPointerOut, so reset the cursor here.
  useEffect(() => () => void (document.body.style.cursor = ''), []);

  useFrame(({invalidate}, delta) => {
    // Turn the short way round to the new card, however many steps that is.
    if (shown.current !== index) {
      turn.current += offsetFrom(shown.current, index, count);
      shown.current = index;
    }
    const g = group.current!;
    const target = -turn.current * step;
    g.rotation.y = prefersReducedMotion() ? target : MathUtils.damp(g.rotation.y, target, 5, delta);
    if (Math.abs(g.rotation.y - target) > 0.0005) invalidate();
  });

  return (
    <group ref={group} position-z={-radius}>
      {items.map((item, i) => (
        <group
          key={item.id}
          position={[Math.sin(i * step) * radius, 0, Math.cos(i * step) * radius]}
          rotation-y={i * step}
          onClick={event => {
            event.stopPropagation();
            onCard(i);
          }}
          onPointerOver={() => void (document.body.style.cursor = 'pointer')}
          onPointerOut={() => void (document.body.style.cursor = '')}
        >
          <Polaroid texture={textures[i]} isLogo={!item.imageUrl} />
        </group>
      ))}
    </group>
  );
}

/**
 * Favorites as polaroids on a turning ring. The page's own buttons, swipe and
 * arrow keys change `index`; tapping a card calls `onCard`. Decorative for
 * screen readers: the text and buttons under it say the same thing.
 */
export default function FavoritesRing(props: {items: RingItem[]; index: number; onCard: (i: number) => void}) {
  return (
    <Canvas aria-hidden="true" flat dpr={[1, 1.5]} frameloop="demand" camera={{position: [0, 0.1, 3.1], fov: 40}}>
      <fog attach="fog" args={['#efeae2', 3, 6.5]} />
      <Ring {...props} />
    </Canvas>
  );
}

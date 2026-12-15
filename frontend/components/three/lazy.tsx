'use client';

import dynamic from 'next/dynamic';
import {useWebGL} from './webgl';

// three.js is big: load it only in the browser, after the page is up.
const HeroCupScene = dynamic(() => import('./hero-cup'), {ssr: false});
export const FavoritesRing = dynamic(() => import('./favorites-ring'), {ssr: false});

export function HeroCup({className}: {className?: string}) {
  return useWebGL() ? (
    <div className={className}>
      <HeroCupScene />
    </div>
  ) : null;
}

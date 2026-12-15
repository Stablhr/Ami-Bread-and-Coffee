import {useSyncExternalStore} from 'react';

let supported: boolean | undefined;

function hasWebGL() {
  if (supported === undefined) {
    try {
      supported = Boolean(document.createElement('canvas').getContext('webgl2'));
    } catch {
      supported = false;
    }
  }
  return supported;
}

const noop = () => () => {};

/** True in a browser that can draw WebGL; false on the server and in old browsers. */
export function useWebGL() {
  return useSyncExternalStore(noop, hasWebGL, () => false);
}

/** True when the visitor asked their device for less motion. */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

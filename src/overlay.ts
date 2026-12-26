import { useEffect, useRef } from 'react';

/**
 * Internal helpers shared by the overlays (Modal, Drawer, Popover, Dropdown, DatePicker).
 * Not part of the public API.
 */

interface Layer {
  fire: () => void;
}

const layers: Layer[] = [];

function onKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return;
  // Only the topmost open overlay reacts, so one Escape closes one layer.
  layers[layers.length - 1]?.fire();
}

/** Calls `onEscape` when Escape is pressed and this overlay is the topmost open one. */
export function useEscapeLayer(active: boolean, onEscape: () => void) {
  const ref = useRef(onEscape);
  useEffect(() => {
    ref.current = onEscape;
  });
  useEffect(() => {
    if (!active) return;
    const layer: Layer = { fire: () => ref.current() };
    if (layers.length === 0) document.addEventListener('keydown', onKeyDown);
    layers.push(layer);
    return () => {
      const i = layers.indexOf(layer);
      if (i >= 0) layers.splice(i, 1);
      if (layers.length === 0) document.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);
}

let lockCount = 0;
let saved: { overflow: string; paddingRight: string } | null = null;

/** Stops the page behind a modal surface from scrolling. Safe to nest. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const body = document.body;
    if (lockCount === 0) {
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
      const gap = window.innerWidth - document.documentElement.clientWidth;
      if (gap > 0) {
        body.style.paddingRight = `${gap + (parseFloat(getComputedStyle(body).paddingRight) || 0)}px`;
      }
      body.style.overflow = 'hidden';
    }
    lockCount += 1;
    return () => {
      lockCount -= 1;
      if (lockCount === 0 && saved) {
        body.style.overflow = saved.overflow;
        body.style.paddingRight = saved.paddingRight;
        saved = null;
      }
    };
  }, [active]);
}

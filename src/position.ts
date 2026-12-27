export type PopoverPosition = 'top' | 'bottom' | 'left' | 'right';

const GAP = 8;
const EDGE = 8;

/** Viewport coordinates for a fixed panel next to its trigger, flipped and clamped to stay on screen. */
export function place(trigger: DOMRect, panel: { w: number; h: number }, position: PopoverPosition) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let side = position;
  if (side === 'bottom' && trigger.bottom + GAP + panel.h > vh - EDGE && trigger.top - GAP - panel.h >= EDGE) side = 'top';
  else if (side === 'top' && trigger.top - GAP - panel.h < EDGE && trigger.bottom + GAP + panel.h <= vh - EDGE) side = 'bottom';
  let top = trigger.top;
  let left = trigger.left;
  if (side === 'bottom') top = trigger.bottom + GAP;
  else if (side === 'top') top = trigger.top - GAP - panel.h;
  else if (side === 'right') left = trigger.right + GAP;
  else left = trigger.left - GAP - panel.w;
  return {
    top: Math.max(EDGE, Math.min(top, vh - panel.h - EDGE)),
    left: Math.max(EDGE, Math.min(left, vw - panel.w - EDGE)),
  };
}

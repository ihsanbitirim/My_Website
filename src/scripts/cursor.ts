/**
 * "Target lock": when the pointer rests on something interactive, four corner
 * brackets snap to its bounding box — like an object detector locking on.
 * Pointer: fine only; the native cursor is never hidden.
 */
const SELECTOR =
  'a[href], button:not([disabled]), summary, label[for], input:not([type="hidden"]), select, textarea, [data-cursor]';

export function initCursor(): void {
  const lock = document.querySelector<HTMLElement>('[data-cursor-lock]');
  if (!lock) return;

  let target: Element | null = null;
  let raf = 0;
  const cur = { x: 0, y: 0, w: 0, h: 0 };
  let fresh = true;

  const step = () => {
    if (!target || !target.isConnected) {
      lock.classList.remove('is-on');
      raf = 0;
      return;
    }
    const r = target.getBoundingClientRect();
    const pad = 6;
    const tx = r.left - pad;
    const ty = r.top - pad;
    const tw = r.width + pad * 2;
    const th = r.height + pad * 2;
    const k = fresh ? 1 : 0.28;
    fresh = false;
    cur.x += (tx - cur.x) * k;
    cur.y += (ty - cur.y) * k;
    cur.w += (tw - cur.w) * k;
    cur.h += (th - cur.h) * k;
    lock.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
    lock.style.width = `${cur.w}px`;
    lock.style.height = `${cur.h}px`;
    raf = requestAnimationFrame(step);
  };

  document.addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse' || document.documentElement.dataset.effects === 'off') return;
    const t = (e.target as Element).closest(SELECTOR);
    if (t === target) return;
    if (!target) fresh = !lock.classList.contains('is-on');
    target = t;
    if (target) {
      lock.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(step);
    } else {
      lock.classList.remove('is-on');
    }
  });
  document.documentElement.addEventListener('pointerleave', () => {
    target = null;
    lock.classList.remove('is-on');
  });
  window.addEventListener('blur', () => {
    target = null;
    lock.classList.remove('is-on');
  });
}

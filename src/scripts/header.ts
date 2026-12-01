/** Sticky header: off-canvas menu (mobile), hide-on-scroll, active section highlighting. */
export function initHeader(): void {
  const root = document.documentElement;
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const sr = document.querySelector<HTMLElement>('[data-menu-sr]');
  const inertTargets = () => [document.getElementById('main'), document.querySelector('footer')].filter(Boolean) as HTMLElement[];

  const setOpen = (open: boolean, restoreFocus = true) => {
    if (!btn || !nav) return;
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (sr) sr.textContent = open ? sr.dataset.labelClose ?? '' : sr.dataset.labelOpen ?? '';
    inertTargets().forEach((el) => (el.inert = open));
    if (open) nav.querySelector<HTMLElement>('a')?.focus();
    else if (restoreFocus) btn.focus();
  };

  btn?.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a') && root.classList.contains('menu-open')) setOpen(false, false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) setOpen(false);
  });
  const desktop = matchMedia('(min-width: 1100px)');
  desktop.addEventListener('change', () => desktop.matches && root.classList.contains('menu-open') && setOpen(false, false));

  // Hide on scroll down, reveal on scroll up.
  let last = window.scrollY;
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - last;
        if (Math.abs(delta) > 6) {
          const hide = delta > 0 && y > 240 && !root.classList.contains('menu-open');
          root.classList.toggle('header-hidden', hide);
          last = y;
        }
        ticking = false;
      });
    },
    { passive: true },
  );
  // Keyboard users must never lose the header.
  document.querySelector('[data-header]')?.addEventListener('focusin', () => root.classList.remove('header-hidden'));

  // Active section → nav link
  const links = new Map<string, HTMLElement>();
  document.querySelectorAll<HTMLElement>('.nav-link[data-section]').forEach((a) => links.set(a.dataset.section!, a));
  if (!links.size) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const link = links.get(e.target.id);
        if (link) link.classList.toggle('is-active', e.isIntersecting);
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}

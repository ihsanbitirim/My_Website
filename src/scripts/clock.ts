/** Live local time in Pforzheim, formatted for the page language. */
export function initClock(): void {
  const el = document.querySelector<HTMLTimeElement>('[data-clock]');
  if (!el) return;
  const lang = el.dataset.lang || document.documentElement.lang;
  const fmt = new Intl.DateTimeFormat(lang, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Berlin',
    timeZoneName: 'short',
  });
  const tick = () => {
    const now = new Date();
    el.textContent = fmt.format(now);
    el.dateTime = now.toISOString();
  };
  tick();
  setInterval(tick, 30_000);
}

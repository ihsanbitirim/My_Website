/**
 * Filter enhancement. Filtering itself is pure CSS (:has() + radio inputs), so it
 * works without JavaScript. This script adds: URL sync (?cat=apps&status=live),
 * a live result counter, the empty state and a reset button.
 */
export function initFilters(): void {
  document.querySelectorAll<HTMLElement>('[data-filter-scope]').forEach((scope) => {
    const groups = [...scope.querySelectorAll<HTMLFieldSetElement>('[data-filter-group]')];
    const cards = [...scope.querySelectorAll<HTMLElement>('[data-card]')];
    const counter = scope.querySelector<HTMLElement>('[data-filter-count]');
    const empty = scope.querySelector<HTMLElement>('[data-filter-empty]');
    const reset = scope.querySelector<HTMLButtonElement>('[data-filter-reset]');
    const reduce = () => document.documentElement.dataset.effects === 'off';

    const radios = (g: HTMLFieldSetElement) => [...g.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    const param = (g: HTMLFieldSetElement) => g.dataset.filterGroup!;

    // URL → state
    const url = new URL(location.href);
    for (const g of groups) {
      const v = url.searchParams.get(param(g));
      const match = v && radios(g).find((r) => r.value === v);
      if (match) match.checked = true;
    }

    const update = (fromUser: boolean) => {
      const visible = cards.filter((c) => getComputedStyle(c).display !== 'none');
      if (counter) {
        const n = visible.length;
        counter.textContent = n === 1 ? counter.dataset.one! : counter.dataset.many!.replace('{count}', String(n));
      }
      if (empty) empty.hidden = visible.length > 0;
      if (fromUser) {
        const u = new URL(location.href);
        for (const g of groups) {
          const v = radios(g).find((r) => r.checked)?.value ?? 'all';
          if (v === 'all') u.searchParams.delete(param(g));
          else u.searchParams.set(param(g), v);
        }
        history.replaceState(history.state, '', u.toString());
        if (!reduce()) {
          visible.forEach((c, i) => {
            c.animate(
              [
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 420, delay: i * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' },
            );
          });
        }
      }
    };

    groups.forEach((g) => g.addEventListener('change', () => update(true)));
    reset?.addEventListener('click', () => {
      groups.forEach((g) => {
        const all = radios(g).find((r) => r.value === 'all');
        if (all) all.checked = true;
      });
      update(true);
      radios(groups[0])[0]?.focus();
    });
    update(false);
  });
}

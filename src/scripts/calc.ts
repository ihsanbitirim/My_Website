/**
 * Live savings calculator. The visitor invests three inputs, gets a concrete
 * result — and can carry that result straight into the contact form.
 */
import { estimate, type CalcKey } from '../lib/calc';
import { formatEuro } from '../lib/money';

export function initCalc(): void {
  const root = document.querySelector<HTMLElement>('[data-calc]');
  if (!root) return;
  const intl = root.dataset.intl!;
  const price = Number(root.dataset.price);
  const s = JSON.parse(root.dataset.strings || '{}') as Record<string, string>;
  const num = new Intl.NumberFormat(intl);
  const fill = (t: string, vars: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

  const inputs = Object.fromEntries(
    [...root.querySelectorAll<HTMLInputElement>('[data-calc-in]')].map((el) => [el.dataset.calcIn as CalcKey, el]),
  ) as Record<CalcKey, HTMLInputElement>;
  const out = (k: string) => root.querySelector<HTMLElement>(`[data-calc-out="${k}"]`)!;
  const res = (k: string) => root.querySelector<HTMLElement>(`[data-calc-res="${k}"]`)!;
  const live = root.querySelector<HTMLElement>('[data-calc-live]')!;
  const cta = root.querySelector<HTMLAnchorElement>('[data-calc-cta]')!;

  const valueText = (k: CalcKey, v: number) =>
    k === 'hours' ? fill(s.hoursValue, { value: num.format(v) }) : k === 'rate' ? fill(s.rateValue, { value: formatEuro(v, intl) }) : num.format(v);
  const weeks = (n: number) => (n === 1 ? s.weeksOne : fill(s.weeks, { value: num.format(n) }));

  let liveTimer = 0;
  let current = { hours: '', money: '', payback: '' };

  const update = () => {
    const v = { hours: Number(inputs.hours.value), people: Number(inputs.people.value), rate: Number(inputs.rate.value) };
    (Object.keys(v) as CalcKey[]).forEach((k) => {
      const text = valueText(k, v[k]);
      out(k).textContent = text;
      inputs[k].setAttribute('aria-valuetext', text);
    });
    const r = estimate(v.hours, v.people, v.rate, price);
    current = {
      hours: fill(s.hoursValue, { value: num.format(r.yearHours) }),
      money: formatEuro(r.yearMoney, intl),
      payback: weeks(r.paybackWeeks),
    };
    res('hours').textContent = current.hours;
    res('money').textContent = current.money;
    res('payback').textContent = current.payback;
    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => {
      live.textContent = `${s.yearHours}: ${current.hours}. ${s.yearMoney}: ${current.money}. ${s.payback} ${current.payback}.`;
    }, 700);
  };

  Object.values(inputs).forEach((el) => el.addEventListener('input', update));
  update();

  // Carry the result into the form (same page → no reload, smooth scroll handles "#contact").
  const form = document.querySelector<HTMLFormElement>('[data-form]');
  if (!form) return;
  cta.setAttribute('href', '#contact');
  cta.addEventListener('click', () => {
    const msg = form.querySelector<HTMLTextAreaElement>('#f-message');
    const type = form.querySelector<HTMLInputElement>('#type-automation');
    const ref = form.querySelector<HTMLInputElement>('[data-ref]');
    if (type) type.checked = true;
    if (ref) ref.value = 'calculator';
    if (msg && (!msg.value.trim() || msg.dataset.prefilled === 'true')) {
      msg.value = fill(s.prefill, {
        hours: inputs.hours.value,
        people: inputs.people.value,
        rate: valueText('rate', Number(inputs.rate.value)),
        yearHours: current.hours,
        yearMoney: current.money,
      });
      msg.dataset.prefilled = 'true';
    }
  });
}

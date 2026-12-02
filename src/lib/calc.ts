/**
 * Automation savings estimate — shared by the server render (default values,
 * works without JS) and the interactive calculator (src/scripts/calc.ts).
 * Assumptions are stated on the page: ~80 % of a routine task can be automated,
 * 46 working weeks per year.
 */
export const CALC = {
  share: 0.8,
  weeks: 46,
  inputs: {
    hours: { min: 1, max: 40, step: 1, value: 5 },
    people: { min: 1, max: 20, step: 1, value: 2 },
    rate: { min: 20, max: 150, step: 5, value: 45 },
  },
} as const;

export type CalcKey = keyof typeof CALC.inputs;

export function estimate(hours: number, people: number, rate: number, projectPrice: number) {
  const weekly = hours * people * CALC.share;
  const yearHours = Math.round(weekly * CALC.weeks);
  const yearMoney = Math.round(yearHours * rate);
  const paybackWeeks = Math.max(1, Math.ceil(projectPrice / (weekly * rate)));
  return { yearHours, yearMoney, paybackWeeks };
}

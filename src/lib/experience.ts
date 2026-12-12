/** Returns a truthful experience label from a start date, e.g. "1+" years or "8" months. */
export function experienceStat(start: string, now = new Date()) {
  const s = new Date(start + "T00:00:00");
  const months =
    (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth());
  if (months >= 12) {
    const years = Math.floor(months / 12);
    return { value: `${years}+`, label: years === 1 ? "Year Experience" : "Years Experience" };
  }
  const m = Math.max(1, months);
  return { value: `${m}`, label: m === 1 ? "Month Experience" : "Months Experience" };
}

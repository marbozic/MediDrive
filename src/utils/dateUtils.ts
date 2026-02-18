export function formatDateForInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getToday(): string {
  return formatDateForInput(new Date());
}

export function getTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatDateForInput(d);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return formatDateForInput(d);
}

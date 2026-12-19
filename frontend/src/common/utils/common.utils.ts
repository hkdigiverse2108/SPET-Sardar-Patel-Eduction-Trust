export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function generateOtrNumber(categoryCode = 'SPET'): string {
  const year = new Date().getFullYear().toString().slice(-2);
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `OTR-${categoryCode.toUpperCase().slice(0, 4)}-${year}-${randomDigits}`;
}

export function generateHourlySlots(startDateStr: string, count = 12) {
  const baseDate = new Date(startDateStr || Date.now());
  return Array.from({ length: count }, (_, idx) => {
    const startHour = idx;
    const endHour = (idx + 1) % 24;
    const pad = (n: number) => String(n).padStart(2, '0') + ':00';
    return {
      id: `slot-${idx + 1}`,
      label: `${pad(startHour)} – ${pad(endHour)}`,
      startTime: `${baseDate.toISOString().slice(0, 10)}T${pad(startHour)}:00`,
      endTime: `${baseDate.toISOString().slice(0, 10)}T${pad(endHour)}:00`,
      bookedCount: Math.floor(Math.random() * 45) + 5,
      maxCapacity: 100,
    };
  });
}

export const ROLE_TYPES = {
  SUPER_ADMIN: 'super_admin',
  SUB_ADMIN: 'sub_admin',
  STUDENT: 'student',
} as const;

export const Q_A_TYPE = {
  SURE: '100%Sure',
  LOGIC_PLAY: 'logicPlay',
  INTUITION_HIT: 'intuitionHit',
  BLIND_FIRE: 'blindFire',
  SKIP: 'skip',
  FEAR_DRIVER_SKIP: 'fearDriverSkip',
} as const;

export const WHY_FALSE = {
  SILLY_MISTAKE: 'sillyMistake',
  CONCEPT_MISTAKE: 'conceptMistake',
  REVISION_LACKING: 'revisionLacking',
  OUT_OF_MATERIAL: 'outOfMaterial',
  CURRENT_AFFAIR_NOT_READ: 'currentAffairNotRead',
} as const;

export const QUESTION_TYPE = {
  NORMAL: 'normal',
  STATEMENT: 'statement',
  PAIR: 'pair',
  NORMAL_CSAT: 'normal-csat',
  PAIR_CSAT: 'pair-csat',
  STATEMENT_CSAT: 'statement-csat',
} as const;

export const CONTEST_STATUS = {
  UPCOMING: 'upcoming',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
} as const;

export const CONTEST_TYPES = {
  MEGA: 'mega',
  HEAD_TO_HEAD: 'head_to_head',
  QUAD: 'quad',
  GROUP: 'group',
  ON_THE_SPOT: 'on_the_spot',
} as const;

export const ACCURACY_BANDS = [
  { label: '0-20% (Very Weak)', min: 0, max: 20 },
  { label: '20-40% (Weak)', min: 20, max: 40 },
  { label: '40-60% (Average)', min: 40, max: 60 },
  { label: '60-80% (Good)', min: 60, max: 80 },
  { label: '80-100% (Strong)', min: 80, max: 100 },
] as const;

export function generateOtrNumber(categoryCode = 'SPET'): string {
  const year = new Date().getFullYear().toString().slice(-2);
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `OTR-${categoryCode.toUpperCase().slice(0, 4)}-${year}-${rand}`;
}

export function generateHourlySlots(startDate: Date, endDate: Date) {
  const slots: Array<{
    slotId: string;
    label: string;
    startTime: Date;
    endTime: Date;
    bookedCount: number;
    maxCapacity: number;
  }> = [];

  let current = new Date(startDate.getTime());
  let idx = 1;
  while (current < endDate && idx <= 48) {
    const nextHour = new Date(current.getTime() + 60 * 60 * 1000);
    if (nextHour > endDate) break;
    const pad = (n: number) => String(n).padStart(2, '0') + ':00';
    slots.push({
      slotId: `slot-${idx}`,
      label: `${pad(current.getUTCHours())} - ${pad(nextHour.getUTCHours())}`,
      startTime: new Date(current),
      endTime: nextHour,
      bookedCount: 0,
      maxCapacity: 100,
    });
    current = nextHour;
    idx++;
  }
  return slots;
}

/** Students may enter only during the first 10 minutes after a contest (or slot) starts. */
export const JOIN_WINDOW_MS = 10 * 60 * 1000;

export type JoinWindowCode = 'OK' | 'NOT_STARTED' | 'MISSED' | 'ENDED';

export interface JoinWindowDecision {
  ok: boolean;
  code: JoinWindowCode;
  message: string;
  startsAt: Date;
  closesAt: Date;
  endsAt: Date;
}

function formatIst(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function evaluateJoinWindow(params: {
  startDate: Date;
  endDate: Date;
  now?: Date;
}): JoinWindowDecision {
  const startsAt = new Date(params.startDate);
  const endsAt = new Date(params.endDate);
  const closesAt = new Date(startsAt.getTime() + JOIN_WINDOW_MS);
  const now = params.now ?? new Date();

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return {
      ok: false,
      code: 'ENDED',
      message: 'This contest does not have a valid schedule.',
      startsAt,
      closesAt,
      endsAt,
    };
  }

  if (now.getTime() > endsAt.getTime()) {
    return {
      ok: false,
      code: 'ENDED',
      message: 'This contest has ended.',
      startsAt,
      closesAt,
      endsAt,
    };
  }

  if (now.getTime() < startsAt.getTime()) {
    return {
      ok: false,
      code: 'NOT_STARTED',
      message: `This contest has not started yet. You can join only during the first 10 minutes after ${formatIst(startsAt)} IST.`,
      startsAt,
      closesAt,
      endsAt,
    };
  }

  if (now.getTime() > closesAt.getTime()) {
    return {
      ok: false,
      code: 'MISSED',
      message:
        'You missed the contest. Joining is allowed only within the first 10 minutes after it starts.',
      startsAt,
      closesAt,
      endsAt,
    };
  }

  const minutesLeft = Math.max(1, Math.ceil((closesAt.getTime() - now.getTime()) / 60000));
  return {
    ok: true,
    code: 'OK',
    message: `Join window is open for about ${minutesLeft} more minute${minutesLeft === 1 ? '' : 's'}.`,
    startsAt,
    closesAt,
    endsAt,
  };
}

export function joinedDuringWindow(joinedAt: Date | undefined, decision: JoinWindowDecision): boolean {
  if (!joinedAt) return false;
  const at = new Date(joinedAt).getTime();
  return at >= decision.startsAt.getTime() && at <= decision.closesAt.getTime();
}

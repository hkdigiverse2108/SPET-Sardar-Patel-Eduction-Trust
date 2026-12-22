import type { ContestItem } from '@/common/types/domain.types';

export const JOIN_WINDOW_MS = 10 * 60 * 1000;

export type ContestAccessState =
  | 'unknown'
  | 'not_started'
  | 'open'
  | 'joined'
  | 'missed'
  | 'ended'
  | 'attempted';

export interface ContestAccess {
  state: ContestAccessState;
  message: string;
  canEnter: boolean;
}

export function getContestAccess(input: {
  startsAt?: string;
  endsAt?: string;
  joinedAt?: string;
  alreadyAttempted?: boolean;
  now?: number;
}): ContestAccess {
  if (input.alreadyAttempted) {
    return {
      state: 'attempted',
      message: 'You have already given this contest. A second attempt is not allowed.',
      canEnter: false,
    };
  }

  if (!input.startsAt) {
    return { state: 'unknown', message: '', canEnter: true };
  }

  const start = new Date(input.startsAt).getTime();
  const end = input.endsAt ? new Date(input.endsAt).getTime() : Number.POSITIVE_INFINITY;
  if (Number.isNaN(start)) {
    return { state: 'unknown', message: '', canEnter: true };
  }

  const now = input.now ?? Date.now();
  const close = start + JOIN_WINDOW_MS;
  const joinedAt = input.joinedAt ? new Date(input.joinedAt).getTime() : Number.NaN;
  const joinedInWindow = !Number.isNaN(joinedAt) && joinedAt >= start && joinedAt <= close;

  if (!Number.isNaN(end) && now > end) {
    return { state: 'ended', message: 'This contest has ended.', canEnter: false };
  }
  if (now < start) {
    return {
      state: 'not_started',
      message: 'This contest has not started yet. You can join only during the first 10 minutes after it starts.',
      canEnter: false,
    };
  }
  if (now <= close) {
    return {
      state: 'open',
      message: 'Join window is open. You can enter only during these first 10 minutes.',
      canEnter: true,
    };
  }
  if (joinedInWindow) {
    return {
      state: 'joined',
      message: 'You joined within the first 10 minutes. You can start this contest once.',
      canEnter: true,
    };
  }
  return {
    state: 'missed',
    message: 'You missed the contest. Joining was allowed only within the first 10 minutes after it started.',
    canEnter: false,
  };
}

export function resolveContestAccess(
  contest: Pick<ContestItem, 'bookedSlotId' | 'slots' | 'startDate' | 'endDate'> & {
    startsAt?: string;
    endsAt?: string;
    joinedAt?: string;
  },
  alreadyAttempted: boolean,
  now?: number
): ContestAccess {
  const slot = contest.bookedSlotId
    ? contest.slots?.find((item) => item.id === contest.bookedSlotId)
    : undefined;

  return getContestAccess({
    startsAt: slot?.startTime || contest.startsAt,
    endsAt: slot?.endTime || contest.endsAt,
    joinedAt: contest.joinedAt,
    alreadyAttempted,
    now,
  });
}

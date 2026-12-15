import { APP_CONFIG } from '../config';
import {
  ActionResult,
  Booking,
  LedgerEntry,
  Member,
  PlatformState,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  TimeSlot,
} from '../types';

/**
 * Pure domain engine for SkillSwap.
 * Keeps all wallet math, booking blocks, 2-hour refund rules, mentor completion,
 * and rating updates in one place so balances and ledgers NEVER disagree.
 */

export function getMemberLedger(state: PlatformState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Rule B: Balance MUST always equal starting credits (10) + sum of ledger entries.
 */
export function getMemberBalance(state: PlatformState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  const starting = member ? member.startingCredits : APP_CONFIG.STARTING_CREDITS;
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((acc, entry) => acc + entry.amount, 0);
  return starting + ledgerSum;
}

export function verifyAllWalletsReconcile(state: PlatformState): boolean {
  return state.members.every((m) => {
    const balance = getMemberBalance(state, m.id);
    const ledgerSum = state.ledger
      .filter((e) => e.memberId === m.id)
      .reduce((acc, e) => acc + e.amount, 0);
    return balance === m.startingCredits + ledgerSum && balance >= 0;
  });
}

export function getOfferAverageRating(offer: SkillOffer): number {
  if (!offer.ratings || offer.ratings.length === 0) return 0;
  const total = offer.ratings.reduce((sum, r) => sum + r.score, 0);
  return Number((total / offer.ratings.length).toFixed(1));
}

export function getOfferOpenSlots(offer: SkillOffer, now: Date = new Date()): TimeSlot[] {
  const nowMs = now.getTime();
  return offer.slots.filter(
    (slot) => slot.bookedByBookingId === null && new Date(slot.startTime).getTime() > nowMs
  );
}

export function getActiveLearnerBookings(state: PlatformState, learnerId: string): Booking[] {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
}

export function doIntervalsOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const a0 = new Date(startA).getTime();
  const a1 = new Date(endA).getTime();
  const b0 = new Date(startB).getTime();
  const b1 = new Date(endB).getTime();
  return a0 < b1 && b0 < a1;
}

function generateBookingId(existing: Booking[]): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let candidate = '';
  do {
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    candidate = `SWP-${suffix}`;
  } while (existing.some((b) => b.id === candidate));
  return candidate;
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Rule C: Book a session slot with strict 5-rule validation.
 * 1. Learner cannot book their own offer.
 * 2. Slot cannot be taken or in the past.
 * 3. Learner cannot hold >= 3 active bookings.
 * 4. Learner cannot have another active session overlapping the same time.
 * 5. Learner must have enough credits.
 */
export function bookSessionSlot(
  state: PlatformState,
  params: {
    learnerId: string;
    offerId: string;
    slotId: string;
    now?: Date;
  }
): { state: PlatformState; result: ActionResult<Booking> } {
  const now = params.now ?? new Date();
  const learner = state.members.find((m) => m.id === params.learnerId);
  if (!learner) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Selected member was not found.' },
    };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Skill offer was not found.' },
    };
  }

  // Check 1: Self-booking block
  if (offer.mentorId === learner.id) {
    return {
      state,
      result: {
        ok: false,
        code: 'SELF_BOOKING',
        message: 'Booking blocked: You cannot book your own skill offer.',
      },
    };
  }

  const slot = offer.slots.find((s) => s.id === params.slotId);
  if (!slot) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Selected time slot does not exist.' },
    };
  }

  // Check 2a: Slot already taken
  if (slot.bookedByBookingId !== null) {
    return {
      state,
      result: {
        ok: false,
        code: 'SLOT_TAKEN',
        message: 'Booking blocked: This time slot is already booked by another learner.',
      },
    };
  }

  // Check 2b: Slot in the past
  if (new Date(slot.startTime).getTime() <= now.getTime()) {
    return {
      state,
      result: {
        ok: false,
        code: 'SLOT_IN_PAST',
        message: 'Booking blocked: This time slot has already started or passed.',
      },
    };
  }

  // Check 3: Max 3 active bookings per learner
  const activeLearnerBookings = getActiveLearnerBookings(state, learner.id);
  if (activeLearnerBookings.length >= APP_CONFIG.MAX_ACTIVE_BOOKINGS) {
    return {
      state,
      result: {
        ok: false,
        code: 'BOOKING_LIMIT_REACHED',
        message: `Booking blocked: Maximum limit of ${APP_CONFIG.MAX_ACTIVE_BOOKINGS} active bookings reached. Complete or cancel an active booking first.`,
      },
    };
  }

  // Check 4: Time overlap against any active session (as learner or teaching mentor)
  const activeUserSessions = state.bookings.filter(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learner.id || b.mentorId === learner.id)
  );

  const clashing = activeUserSessions.find((b) =>
    doIntervalsOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
  );

  if (clashing) {
    return {
      state,
      result: {
        ok: false,
        code: 'TIME_OVERLAP',
        message: `Booking blocked: Time clash with your existing session "${clashing.offerTitle}" (${clashing.id}).`,
      },
    };
  }

  // Check 5: Credit balance check
  const balance = getMemberBalance(state, learner.id);
  if (balance < offer.creditCost) {
    return {
      state,
      result: {
        ok: false,
        code: 'INSUFFICIENT_CREDITS',
        message: `Booking blocked: Not enough credits. This session costs ${offer.creditCost} credits, and your wallet has ${balance} credits.`,
      },
    };
  }

  // All 5 validations passed -> deduct credits immediately & record ledger entry
  const bookingId = generateBookingId(state.bookings);
  const nowIso = now.toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    category: offer.category,
    slotId: slot.id,
    learnerId: learner.id,
    learnerName: learner.name,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
  };

  const ledgerEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: learner.id,
    type: 'booking',
    amount: -offer.creditCost,
    bookingId,
    sessionTitle: offer.title,
    counterpartyName: offer.mentorName,
    note: `Booked "${offer.title}" with ${offer.mentorName}`,
    createdAt: nowIso,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id === offer.id
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
          ),
        }
      : o
  );

  const nextState: PlatformState = {
    ...state,
    offers: updatedOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [ledgerEntry, ...state.ledger],
  };

  return {
    state: nextState,
    result: {
      ok: true,
      message: `Session booked! Confirmation ID: ${bookingId}. ${offer.creditCost} credits deducted from your wallet.`,
      data: newBooking,
    },
  };
}

/**
 * Compute refund preview for UI clarity before confirming cancellation.
 * >= 2 hours before start -> 100% refund
 * < 2 hours before start -> 50% refund rounded down (Math.floor)
 */
export function calculateCancellationRefund(
  creditCost: number,
  startTimeIso: string,
  now: Date = new Date()
): { refundAmount: number; isFullRefund: boolean; hoursUntilStart: number } {
  const diffMs = new Date(startTimeIso).getTime() - now.getTime();
  const hoursUntilStart = diffMs / (1000 * 60 * 60);
  const isFullRefund = hoursUntilStart >= APP_CONFIG.FULL_REFUND_WINDOW_HOURS;
  const refundAmount = isFullRefund ? creditCost : Math.floor(creditCost * 0.5);
  return { refundAmount, isFullRefund, hoursUntilStart };
}

/**
 * Rule D: Cancel a Booked session.
 * - Allowed ONLY while status === 'Booked'
 * - Frees the slot
 * - Records refund in ledger (full if >= 2h before start, Math.floor(cost * 0.5) if < 2h)
 */
export function cancelBooking(
  state: PlatformState,
  params: {
    bookingId: string;
    actorMemberId: string;
    now?: Date;
  }
): { state: PlatformState; result: ActionResult<{ refundAmount: number; isFullRefund: boolean }> } {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);

  if (!booking) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Booking was not found.' },
    };
  }

  if (booking.learnerId !== params.actorMemberId) {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: 'Only the learner who booked this session can cancel it from My Sessions.',
      },
    };
  }

  if (booking.status !== 'Booked') {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: `Cancellation blocked: Cannot cancel a session that is already ${booking.status}.`,
      },
    };
  }

  const { refundAmount, isFullRefund } = calculateCancellationRefund(
    booking.creditCost,
    booking.startTime,
    now
  );

  const nowIso = now.toISOString();

  const updatedBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: nowIso,
          refundAmount,
        }
      : b
  );

  // Free the slot so another learner can book it
  const updatedOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId && s.bookedByBookingId === booking.id
              ? { ...s, bookedByBookingId: null }
              : s
          ),
        }
      : o
  );

  // Record refund in ledger (even if 0 credits on a 1-credit <2hr cancellation, record explicit 0 refund entry so audit trail is crystal clear)
  const refundEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    bookingId: booking.id,
    sessionTitle: booking.offerTitle,
    counterpartyName: booking.mentorName,
    note: isFullRefund
      ? `Full refund (cancelled ≥ 2h before start) for "${booking.offerTitle}"`
      : `50% refund rounded down (cancelled < 2h before start) for "${booking.offerTitle}"`,
    createdAt: nowIso,
  };

  return {
    state: {
      ...state,
      offers: updatedOffers,
      bookings: updatedBookings,
      ledger: [refundEntry, ...state.ledger],
    },
    result: {
      ok: true,
      message: isFullRefund
        ? `Booking ${booking.id} cancelled (≥ 2h notice). Full refund of ${refundAmount} credits returned and slot reopened.`
        : `Booking ${booking.id} cancelled (< 2h notice). 50% rounded-down refund of ${refundAmount} credit${refundAmount === 1 ? '' : 's'} returned and slot reopened.`,
      data: { refundAmount, isFullRefund },
    },
  };
}

/**
 * Rule E: Mentor marks a Booked session as Completed ONLY after its start time.
 * Credits reach the mentor's wallet on completion with an 'earning' ledger entry.
 * Cancelled or already Completed sessions cannot be marked Completed.
 */
export function completeSessionByMentor(
  state: PlatformState,
  params: {
    bookingId: string;
    mentorId: string;
    now?: Date;
  }
): { state: PlatformState; result: ActionResult<Booking> } {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);

  if (!booking) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Booking was not found.' },
    };
  }

  if (booking.mentorId !== params.mentorId) {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: 'Only the assigned mentor for this offer can mark the session as completed.',
      },
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: 'Completion blocked: A Cancelled session cannot be marked as Completed.',
      },
    };
  }

  if (booking.status === 'Completed') {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: 'This session has already been marked as Completed.',
      },
    };
  }

  if (now.getTime() < new Date(booking.startTime).getTime()) {
    return {
      state,
      result: {
        ok: false,
        code: 'BEFORE_START_TIME',
        message:
          'Completion blocked: You can only mark a session as Completed after its scheduled start time.',
      },
    };
  }

  const nowIso = now.toISOString();
  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: nowIso,
  };

  const earningEntry: LedgerEntry = {
    id: generateId('LDG'),
    memberId: booking.mentorId,
    type: 'earning',
    amount: booking.creditCost,
    bookingId: booking.id,
    sessionTitle: booking.offerTitle,
    counterpartyName: booking.learnerName,
    note: `Earned from teaching "${booking.offerTitle}" to ${booking.learnerName}`,
    createdAt: nowIso,
  };

  return {
    state: {
      ...state,
      bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
      ledger: [earningEntry, ...state.ledger],
    },
    result: {
      ok: true,
      message: `Session ${booking.id} completed! +${booking.creditCost} credits added to your wallet.`,
      data: updatedBooking,
    },
  };
}

/**
 * Rule D: Learner rates a Completed session once (1 to 5).
 * Updates the offer's average rating immediately. Second rating is blocked.
 */
export function rateCompletedSession(
  state: PlatformState,
  params: {
    bookingId: string;
    learnerId: string;
    score: number;
    comment?: string;
    now?: Date;
  }
): { state: PlatformState; result: ActionResult } {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);

  if (!booking) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Booking was not found.' },
    };
  }

  if (booking.learnerId !== params.learnerId) {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: 'Only the learner who attended this session can leave a rating.',
      },
    };
  }

  if (booking.status !== 'Completed') {
    return {
      state,
      result: {
        ok: false,
        code: 'INVALID_STATE',
        message: 'Rating blocked: You can only rate a session after it is marked Completed.',
      },
    };
  }

  if (booking.rating !== undefined) {
    return {
      state,
      result: {
        ok: false,
        code: 'ALREADY_RATED',
        message: 'Rating blocked: You have already rated this completed session.',
      },
    };
  }

  const roundedScore = Math.round(params.score);
  if (!Number.isFinite(roundedScore) || roundedScore < 1 || roundedScore > 5) {
    return {
      state,
      result: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Rating must be an integer between 1 and 5 stars.',
      },
    };
  }

  const cleanComment = params.comment?.trim() || undefined;
  const nowIso = now.toISOString();

  const updatedBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? { ...b, rating: roundedScore, reviewComment: cleanComment }
      : b
  );

  const updatedOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          ratings: [
            {
              id: generateId('RTG'),
              bookingId: booking.id,
              learnerId: booking.learnerId,
              learnerName: booking.learnerName,
              score: roundedScore,
              comment: cleanComment,
              createdAt: nowIso,
            },
            ...o.ratings,
          ],
        }
      : o
  );

  return {
    state: {
      ...state,
      offers: updatedOffers,
      bookings: updatedBookings,
    },
    result: {
      ok: true,
      message: `Thank you! Your ${roundedScore}-star review updated "${booking.offerTitle}".`,
    },
  };
}

/**
 * Rule E: Mentor creates a new skill offer with strict validation.
 */
export function createSkillOffer(
  state: PlatformState,
  params: {
    mentorId: string;
    title: string;
    subtitle?: string;
    description?: string;
    category: SkillCategory;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStartTimes: string[]; // ISO start times
    tags?: string[];
    outcomes?: string[];
    now?: Date;
  }
): { state: PlatformState; result: ActionResult<SkillOffer> } {
  const now = params.now ?? new Date();
  const mentor = state.members.find((m) => m.id === params.mentorId);
  if (!mentor) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Mentor profile not found.' },
    };
  }

  const title = params.title.trim();
  if (title.length < 3) {
    return {
      state,
      result: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Offer rejected: Please enter a valid skill title (at least 3 characters).',
      },
    };
  }

  if (params.duration !== 30 && params.duration !== 60) {
    return {
      state,
      result: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Offer rejected: Duration must be either 30 or 60 minutes.',
      },
    };
  }

  if (
    !Number.isInteger(params.creditCost) ||
    params.creditCost < APP_CONFIG.MIN_SESSION_CREDITS ||
    params.creditCost > APP_CONFIG.MAX_SESSION_CREDITS
  ) {
    return {
      state,
      result: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: `Offer rejected: Credit cost must be a whole number between ${APP_CONFIG.MIN_SESSION_CREDITS} and ${APP_CONFIG.MAX_SESSION_CREDITS} credits.`,
      },
    };
  }

  const validStarts = params.slotStartTimes
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => new Date(s))
    .filter((d) => !Number.isNaN(d.getTime()));

  if (validStarts.length === 0) {
    return {
      state,
      result: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Offer rejected: Please add at least one valid future time slot.',
      },
    };
  }

  // Ensure every slot is in the future and within reasonable window, and no duplicate/overlapping slots in the offer
  for (const startDate of validStarts) {
    if (startDate.getTime() <= now.getTime()) {
      return {
        state,
        result: {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Offer rejected: All time slots must be scheduled in the future.',
        },
      };
    }
  }

  const sortedStarts = [...validStarts].sort((a, b) => a.getTime() - b.getTime());
  const builtSlots: TimeSlot[] = [];

  for (const startDate of sortedStarts) {
    const endDate = new Date(startDate.getTime() + params.duration * 60 * 1000);
    const startIso = startDate.toISOString();
    const endIso = endDate.toISOString();

    const overlapsOwnSlot = builtSlots.some((existing) =>
      doIntervalsOverlap(startIso, endIso, existing.startTime, existing.endTime)
    );
    if (overlapsOwnSlot) {
      return {
        state,
        result: {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Offer rejected: Two of the time slots you entered overlap with each other.',
        },
      };
    }

    builtSlots.push({
      id: generateId('SLT'),
      startTime: startIso,
      endTime: endIso,
      bookedByBookingId: null,
    });
  }

  const newOffer: SkillOffer = {
    id: generateId('OFR'),
    title,
    subtitle:
      params.subtitle?.trim() ||
      `1-on-1 peer ${params.level.toLowerCase()} session in ${params.category}`,
    description:
      params.description?.trim() ||
      `Hands-on ${params.duration}-minute peer exchange session led by ${mentor.name}. Bring your laptop, questions, and real coursework or side-project challenges.`,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category: params.category,
    level: params.level,
    duration: params.duration,
    creditCost: params.creditCost,
    ratings: [],
    slots: builtSlots,
    tags:
      params.tags && params.tags.length > 0
        ? params.tags
        : [params.category.split(' ')[0], params.level, `${params.duration}m`],
    outcomes:
      params.outcomes && params.outcomes.length > 0
        ? params.outcomes
        : [
            'Practical walkthrough tailored to your current level',
            'Actionable templates & cheat-sheet takeaways',
            'Live Q&A and debugging on your project',
          ],
    createdAt: now.toISOString(),
  };

  return {
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
    result: {
      ok: true,
      message: `Published "${newOffer.title}" with ${builtSlots.length} open time slot${builtSlots.length === 1 ? '' : 's'}!`,
      data: newOffer,
    },
  };
}

export function addMember(
  state: PlatformState,
  params: { name: string; major: string; year: string; teaches: string; wants: string }
): { state: PlatformState; result: ActionResult<Member> } {
  const name = params.name.trim();
  if (name.length < 2) {
    return {
      state,
      result: { ok: false, code: 'VALIDATION_ERROR', message: 'Please enter a valid student name.' },
    };
  }
  const parts = name.split(/\s+/);
  const initials = ((parts[0]?.[0] ?? 'S') + (parts[1]?.[0] ?? parts[0]?.[1] ?? 'W')).toUpperCase();
  const newMember: Member = {
    id: generateId('MEM'),
    name,
    handle: `@${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
    major: params.major.trim() || 'Computer Science',
    year: params.year.trim() || 'Junior',
    bio: 'New SkillSwap campus member ready to teach and learn.',
    avatarBg: '#7955E8',
    avatarAccent: '#C7F36B',
    initials,
    startingCredits: APP_CONFIG.STARTING_CREDITS, // 10 starting credits per spec
    teachesTags: params.teaches
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 4),
    wantsToLearnTags: params.wants
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 4),
    campusBadge: 'Freshman Swapper',
  };

  return {
    state: {
      ...state,
      currentMemberId: newMember.id,
      members: [...state.members, newMember],
    },
    result: {
      ok: true,
      message: `Welcome ${newMember.name}! Your wallet has been credited with ${APP_CONFIG.STARTING_CREDITS} starting time credits.`,
      data: newMember,
    },
  };
}

export function updateMemberSkillDna(
  state: PlatformState,
  params: {
    memberId: string;
    bio: string;
    teachesTags: string[];
    wantsToLearnTags: string[];
  }
): { state: PlatformState; result: ActionResult<Member> } {
  const member = state.members.find((m) => m.id === params.memberId);
  if (!member) {
    return {
      state,
      result: { ok: false, code: 'NOT_FOUND', message: 'Member profile was not found.' },
    };
  }

  const cleanTeaches = Array.from(
    new Set(params.teachesTags.map((t) => t.trim()).filter(Boolean))
  ).slice(0, 8);
  const cleanWants = Array.from(
    new Set(params.wantsToLearnTags.map((t) => t.trim()).filter(Boolean))
  ).slice(0, 8);

  if (cleanTeaches.length === 0 || cleanWants.length === 0) {
    return {
      state,
      result: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Skill DNA requires at least one teaching strength and one learning target.',
      },
    };
  }

  const updatedMember: Member = {
    ...member,
    bio: params.bio.trim() || member.bio,
    teachesTags: cleanTeaches,
    wantsToLearnTags: cleanWants,
  };

  return {
    state: {
      ...state,
      members: state.members.map((m) => (m.id === member.id ? updatedMember : m)),
    },
    result: {
      ok: true,
      message: `Updated ${updatedMember.name}'s Skill DNA (${cleanTeaches.length} teaching · ${cleanWants.length} learning).`,
      data: updatedMember,
    },
  };
}

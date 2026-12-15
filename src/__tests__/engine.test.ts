import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '../data/seed';
import {
  bookSessionSlot,
  cancelBooking,
  completeSessionByMentor,
  createSkillOffer,
  getMemberBalance,
  getMemberLedger,
  getOfferAverageRating,
  getOfferOpenSlots,
  rateCompletedSession,
  updateMemberSkillDna,
  verifyAllWalletsReconcile,
} from '../lib/engine';

describe('SkillSwap Complete QA & Lifecycle Verification Suite', () => {
  const fixedNow = new Date('2026-12-15T10:00:00.000Z');

  it('starts with >= 12 offers, no hardcoded balance in campusBadge, 1 Fully Booked offer, and 100% reconciled member wallets', () => {
    const state = createInitialSeedState(fixedNow);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    expect(verifyAllWalletsReconcile(state)).toBe(true);

    // Every member has clean dynamic balances and no hardcoded "Fresh Balance · 10 Cr" badge
    expect(state.members.every((m) => !m.campusBadge.toLowerCase().includes('10 cr'))).toBe(true);
    expect(getMemberBalance(state, 'mem-aarav')).toBe(10);
    expect(getMemberBalance(state, 'mem-maya')).toBe(8);
    expect(getMemberBalance(state, 'mem-rohan')).toBe(4);
    expect(getMemberBalance(state, 'mem-zoya')).toBe(7);
    expect(getMemberBalance(state, 'mem-leo')).toBe(10);

    // Portfolio Tear-Down offer has 0 open slots (Fully Booked)
    const critiqueOffer = state.offers.find((o) => o.id === 'ofr-design-critique')!;
    expect(getOfferOpenSlots(critiqueOffer, fixedNow).length).toBe(0);
  });

  it('Booking 1: Successful booking deducts credits immediately and does NOT credit mentor prematurely', () => {
    const state = createInitialSeedState(fixedNow);
    const figmaOffer = state.offers.find((o) => o.id === 'ofr-figma-systems')!;
    const openSlot = getOfferOpenSlots(figmaOffer, fixedNow)[0];

    const { state: next, result } = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: figmaOffer.id,
      slotId: openSlot.id,
      now: fixedNow,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.id).toMatch(/^SWP-/);
    expect(getMemberBalance(next, 'mem-aarav')).toBe(7);
    expect(getMemberBalance(next, 'mem-maya')).toBe(getMemberBalance(state, 'mem-maya'));

    const ledger = getMemberLedger(next, 'mem-aarav');
    expect(ledger[0].type).toBe('booking');
    expect(ledger[0].amount).toBe(-3);
    expect(verifyAllWalletsReconcile(next)).toBe(true);
  });

  it('Booking 2: Insufficient credits is blocked', () => {
    const state = createInitialSeedState(fixedNow);
    expect(getMemberBalance(state, 'mem-rohan')).toBe(4);

    const dsaOffer = state.offers.find((o) => o.id === 'ofr-dsa-clinic')!; // costs 5 credits
    const slot = getOfferOpenSlots(dsaOffer, fixedNow)[0];

    const { result } = bookSessionSlot(state, {
      learnerId: 'mem-rohan',
      offerId: dsaOffer.id,
      slotId: slot.id,
      now: fixedNow,
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('INSUFFICIENT_CREDITS');
  });

  it('Booking 3: Self-booking own offer is blocked', () => {
    const state = createInitialSeedState(fixedNow);
    const ownOffer = state.offers.find((o) => o.id === 'ofr-java-oop')!;
    const openSlot = getOfferOpenSlots(ownOffer, fixedNow)[0];

    const { result } = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: ownOffer.id,
      slotId: openSlot.id,
      now: fixedNow,
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('SELF_BOOKING');
  });

  it('Booking 4: Occupied / already-taken slot is blocked', () => {
    const state = createInitialSeedState(fixedNow);
    const critiqueOffer = state.offers.find((o) => o.id === 'ofr-design-critique')!;
    const takenSlot = critiqueOffer.slots[0];

    const { result } = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: critiqueOffer.id,
      slotId: takenSlot.id,
      now: fixedNow,
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('SLOT_TAKEN');
  });

  it('Booking 5: Three-booking active limit blocks a fourth booking', () => {
    let state = createInitialSeedState(fixedNow);

    const r1 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-spanish-espresso',
      slotId: 'slt-esp-1',
      now: fixedNow,
    });
    expect(r1.result.ok).toBe(true);
    state = r1.state;

    const r2 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-sql-mastery',
      slotId: 'slt-sql-1',
      now: fixedNow,
    });
    expect(r2.result.ok).toBe(true);
    state = r2.state;

    const r3 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-guitar-fingerstyle',
      slotId: 'slt-gtr-1',
      now: fixedNow,
    });
    expect(r3.result.ok).toBe(true);
    state = r3.state;

    const r4 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-pm-prd',
      slotId: 'slt-prd-2',
      now: fixedNow,
    });
    expect(r4.result.ok).toBe(false);
    expect(r4.result.code).toBe('BOOKING_LIMIT_REACHED');
  });

  it('Booking 6: Overlapping booking time clash is blocked', () => {
    let state = createInitialSeedState(fixedNow);

    const first = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-figma-systems',
      slotId: 'slt-figma-1',
      now: fixedNow,
    });
    expect(first.result.ok).toBe(true);
    state = first.state;

    const second = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-python-data',
      slotId: 'slt-py-1',
      now: fixedNow,
    });
    expect(second.result.ok).toBe(false);
    expect(second.result.code).toBe('TIME_OVERLAP');
  });

  it('Booking 7: Past slot booking is blocked with SLOT_IN_PAST', () => {
    const state = createInitialSeedState(fixedNow);
    const { result } = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-spanish-espresso',
      slotId: 'slt-esp-past',
      now: fixedNow,
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('SLOT_IN_PAST');
  });

  it('Cancellation 1 & 3 & 4: >= 2h full refund, slot reopens & can be rebooked, and duplicate refund is blocked', () => {
    const state = createInitialSeedState(fixedNow);
    const { state: cancelledState, result } = cancelBooking(state, {
      bookingId: 'SWP-FULL03',
      actorMemberId: 'mem-rohan',
      now: fixedNow,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.isFullRefund).toBe(true);
    expect(result.data?.refundAmount).toBe(3);
    expect(getMemberBalance(cancelledState, 'mem-rohan')).toBe(7);

    // Duplicate cancellation / duplicate refund attempt -> Blocked!
    const dupCancel = cancelBooking(cancelledState, {
      bookingId: 'SWP-FULL03',
      actorMemberId: 'mem-rohan',
      now: fixedNow,
    });
    expect(dupCancel.result.ok).toBe(false);
    expect(dupCancel.result.code).toBe('INVALID_STATE');
    expect(getMemberBalance(dupCancel.state, 'mem-rohan')).toBe(7);

    // Cancelled slot becomes available again and another student (Aarav) can book it!
    const rebook = bookSessionSlot(cancelledState, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-davinci-edit',
      slotId: 'slt-davinci-booked',
      now: fixedNow,
    });
    expect(rebook.result.ok).toBe(true);
    expect(verifyAllWalletsReconcile(rebook.state)).toBe(true);
  });

  it('Cancellation 2: < 2h cancellation refunds 50% rounded down, and Completed sessions cannot be cancelled', () => {
    const state = createInitialSeedState(fixedNow);
    const { state: next, result } = cancelBooking(state, {
      bookingId: 'SWP-SOON02', // starts in 75m, cost 3
      actorMemberId: 'mem-rohan',
      now: fixedNow,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.isFullRefund).toBe(false);
    expect(result.data?.refundAmount).toBe(1); // floor(3 * 0.5) = 1
    expect(getMemberBalance(next, 'mem-rohan')).toBe(5);

    const cancelCompleted = cancelBooking(next, {
      bookingId: 'SWP-UNRATED1',
      actorMemberId: 'mem-maya',
      now: fixedNow,
    });
    expect(cancelCompleted.result.ok).toBe(false);
    expect(cancelCompleted.result.code).toBe('INVALID_STATE');
  });

  it('Mentor Completion: blocks before start, credits mentor exactly once after start, and blocks Cancelled sessions', () => {
    const state = createInitialSeedState(fixedNow);

    // 1. Before start time -> Blocked
    const earlyAttempt = completeSessionByMentor(state, {
      bookingId: 'SWP-BOOK04',
      mentorId: 'mem-maya',
      now: fixedNow,
    });
    expect(earlyAttempt.result.ok).toBe(false);
    expect(earlyAttempt.result.code).toBe('BEFORE_START_TIME');

    // 2. After start time -> Allowed, credits mentor +3 Cr (10 -> 13)
    const validAttempt = completeSessionByMentor(state, {
      bookingId: 'SWP-LIVE01',
      mentorId: 'mem-aarav',
      now: fixedNow,
    });
    expect(validAttempt.result.ok).toBe(true);
    expect(getMemberBalance(validAttempt.state, 'mem-aarav')).toBe(13);

    // 3. Duplicate completion attempt -> Blocked, mentor receives credits ONCE only (still 13)
    const duplicateAttempt = completeSessionByMentor(validAttempt.state, {
      bookingId: 'SWP-LIVE01',
      mentorId: 'mem-aarav',
      now: fixedNow,
    });
    expect(duplicateAttempt.result.ok).toBe(false);
    expect(duplicateAttempt.result.code).toBe('INVALID_STATE');
    expect(getMemberBalance(duplicateAttempt.state, 'mem-aarav')).toBe(13);

    // 4. Cancelled session cannot be marked Completed even after its start time passes
    const afterCancel = cancelBooking(validAttempt.state, {
      bookingId: 'SWP-SOON02',
      actorMemberId: 'mem-rohan',
      now: fixedNow,
    }).state;

    const twoHoursLater = new Date(fixedNow.getTime() + 2 * 60 * 60 * 1000);
    const completeCancelled = completeSessionByMentor(afterCancel, {
      bookingId: 'SWP-SOON02',
      mentorId: 'mem-zoya',
      now: twoHoursLater,
    });
    expect(completeCancelled.result.ok).toBe(false);
    expect(completeCancelled.result.code).toBe('INVALID_STATE');
    expect(verifyAllWalletsReconcile(afterCancel)).toBe(true);
  });

  it('Ratings: completed session can only be rated once and offer average rating updates accurately', () => {
    const state = createInitialSeedState(fixedNow);
    const beforeOffer = state.offers.find((o) => o.id === 'ofr-pm-prd')!;
    expect(getOfferAverageRating(beforeOffer)).toBe(4.0);

    const firstRate = rateCompletedSession(state, {
      bookingId: 'SWP-UNRATED1',
      learnerId: 'mem-maya',
      score: 5,
      comment: 'Crystal clear PRD framework!',
      now: fixedNow,
    });
    expect(firstRate.result.ok).toBe(true);

    const updatedOffer = firstRate.state.offers.find((o) => o.id === 'ofr-pm-prd')!;
    expect(getOfferAverageRating(updatedOffer)).toBe(4.5);

    const secondRate = rateCompletedSession(firstRate.state, {
      bookingId: 'SWP-UNRATED1',
      learnerId: 'mem-maya',
      score: 2,
      now: fixedNow,
    });
    expect(secondRate.result.ok).toBe(false);
    expect(secondRate.result.code).toBe('ALREADY_RATED');
  });

  it('Mentor Offer Validation & Skill DNA Editing work and reject empty entries', () => {
    const state = createInitialSeedState(fixedNow);

    // Empty time slots rejected
    const badOffer = createSkillOffer(state, {
      mentorId: 'mem-aarav',
      title: 'Docker & Containers 101',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [],
      now: fixedNow,
    });
    expect(badOffer.result.ok).toBe(false);
    expect(badOffer.result.code).toBe('VALIDATION_ERROR');

    // Skill DNA editing updates bio, teaching strengths & learning goals
    const updatedDna = updateMemberSkillDna(state, {
      memberId: 'mem-aarav',
      bio: 'Updated bio for QA verification.',
      teachesTags: ['Java & Spring', 'System Design', 'Docker'],
      wantsToLearnTags: ['Figma UI/UX', 'Spanish'],
    });
    expect(updatedDna.result.ok).toBe(true);
    const aarav = updatedDna.state.members.find((m) => m.id === 'mem-aarav')!;
    expect(aarav.teachesTags).toContain('Docker');
    expect(aarav.wantsToLearnTags).toContain('Spanish');
    expect(aarav.bio).toBe('Updated bio for QA verification.');

    // Empty tags rejected
    const invalidDna = updateMemberSkillDna(updatedDna.state, {
      memberId: 'mem-aarav',
      bio: 'Bio',
      teachesTags: [],
      wantsToLearnTags: ['Figma'],
    });
    expect(invalidDna.result.ok).toBe(false);
    expect(invalidDna.result.code).toBe('VALIDATION_ERROR');
  });
});

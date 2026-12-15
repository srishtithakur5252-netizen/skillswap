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
  verifyAllWalletsReconcile,
} from '../lib/engine';

describe('SkillSwap Core Engine & 14 Official Evaluation Self-Test Scenarios', () => {
  const fixedNow = new Date('2026-12-15T10:00:00.000Z');

  it('starts with >= 12 offers, at least 1 Fully Booked offer, and 100% reconciled member wallets', () => {
    const state = createInitialSeedState(fixedNow);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    expect(verifyAllWalletsReconcile(state)).toBe(true);

    // Aarav starts with exact 10 credits
    expect(getMemberBalance(state, 'mem-aarav')).toBe(10);

    // Portfolio Tear-Down offer has 0 open slots (Fully Booked)
    const critiqueOffer = state.offers.find((o) => o.id === 'ofr-design-critique')!;
    expect(getOfferOpenSlots(critiqueOffer, fixedNow).length).toBe(0);
  });

  it('Scenario 1: Book a 3-credit session with 10 credits -> Balance becomes 7; ledger shows booking entry', () => {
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

    // Credits do NOT reach mentor yet on booking
    const mayaBefore = getMemberBalance(state, 'mem-maya');
    expect(getMemberBalance(next, 'mem-maya')).toBe(mayaBefore);

    const ledger = getMemberLedger(next, 'mem-aarav');
    expect(ledger[0].type).toBe('booking');
    expect(ledger[0].amount).toBe(-3);
    expect(verifyAllWalletsReconcile(next)).toBe(true);
  });

  it('Scenario 2: Book a 5-credit session with 4 credits -> Blocked: not enough credits', () => {
    const state = createInitialSeedState(fixedNow);
    // Rohan starts with 4 credits (10 - 3 - 3)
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

  it('Scenario 3: Book your own offer -> Blocked with a clear message', () => {
    const state = createInitialSeedState(fixedNow);
    const ownOffer = state.offers.find((o) => o.id === 'ofr-java-oop')!; // Aarav's offer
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

  it('Scenario 4: Book a slot already taken by someone else -> Blocked: slot unavailable', () => {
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

  it('Scenario 5: Hold 3 active bookings and try a fourth -> Blocked: booking limit reached', () => {
    let state = createInitialSeedState(fixedNow);

    // Book 3 non-overlapping low-cost sessions for Aarav (10 credits)
    // 1) slt-esp-1 (+4h, 1 cr)
    const r1 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-spanish-espresso',
      slotId: 'slt-esp-1',
      now: fixedNow,
    });
    expect(r1.result.ok).toBe(true);
    state = r1.state;

    // 2) slt-sql-1 (+6h, 2 cr)
    const r2 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-sql-mastery',
      slotId: 'slt-sql-1',
      now: fixedNow,
    });
    expect(r2.result.ok).toBe(true);
    state = r2.state;

    // 3) slt-gtr-1 (+27h, 2 cr)
    const r3 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-guitar-fingerstyle',
      slotId: 'slt-gtr-1',
      now: fixedNow,
    });
    expect(r3.result.ok).toBe(true);
    state = r3.state;

    // 4th booking attempt -> Blocked (BOOKING_LIMIT_REACHED) even though Aarav still has 5 credits left!
    const r4 = bookSessionSlot(state, {
      learnerId: 'mem-aarav',
      offerId: 'ofr-pm-prd',
      slotId: 'slt-prd-2',
      now: fixedNow,
    });
    expect(r4.result.ok).toBe(false);
    expect(r4.result.code).toBe('BOOKING_LIMIT_REACHED');
  });

  it('Scenario 6: Book two sessions at overlapping times -> Second booking is blocked', () => {
    let state = createInitialSeedState(fixedNow);

    // Both slt-figma-1 and slt-py-1 start at +4h for 60m!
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

  it('Scenario 7: Cancel >= 2 hours before start (cost 3) -> Full refund of 3 credits; slot reopens', () => {
    const state = createInitialSeedState(fixedNow);
    // Rohan has SWP-FULL03 starting 24h from now (cost 3). Balance before = 4
    const { state: next, result } = cancelBooking(state, {
      bookingId: 'SWP-FULL03',
      actorMemberId: 'mem-rohan',
      now: fixedNow,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.isFullRefund).toBe(true);
    expect(result.data?.refundAmount).toBe(3);
    expect(getMemberBalance(next, 'mem-rohan')).toBe(7);

    // Verify slot reopened
    const davinci = next.offers.find((o) => o.id === 'ofr-davinci-edit')!;
    const reopenedSlot = davinci.slots.find((s) => s.id === 'slt-davinci-booked')!;
    expect(reopenedSlot.bookedByBookingId).toBeNull();
    expect(verifyAllWalletsReconcile(next)).toBe(true);
  });

  it('Scenario 8: Cancel < 2 hours before start (cost 3) -> Refund of 1 credit (50% rounded down)', () => {
    const state = createInitialSeedState(fixedNow);
    // Rohan has SWP-SOON02 starting 75m from now (< 2 hours, cost 3). Balance before = 4
    const { state: next, result } = cancelBooking(state, {
      bookingId: 'SWP-SOON02',
      actorMemberId: 'mem-rohan',
      now: fixedNow,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.isFullRefund).toBe(false);
    expect(result.data?.refundAmount).toBe(1); // Math.floor(3 * 0.5) === 1
    expect(getMemberBalance(next, 'mem-rohan')).toBe(5);
    expect(verifyAllWalletsReconcile(next)).toBe(true);
  });

  it('Scenario 9: Try to cancel a Completed session -> Not allowed', () => {
    const state = createInitialSeedState(fixedNow);
    const { result } = cancelBooking(state, {
      bookingId: 'SWP-UNRATED1', // Already Completed
      actorMemberId: 'mem-maya',
      now: fixedNow,
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('INVALID_STATE');
  });

  it('Scenario 10 & 11: Mentor cannot complete before start time, CAN complete after start time & receives credits', () => {
    const state = createInitialSeedState(fixedNow);

    // SWP-BOOK04 (Maya's critique offer) starts in ~27h -> Before start time -> Blocked!
    const earlyAttempt = completeSessionByMentor(state, {
      bookingId: 'SWP-BOOK04',
      mentorId: 'mem-maya',
      now: fixedNow,
    });
    expect(earlyAttempt.result.ok).toBe(false);
    expect(earlyAttempt.result.code).toBe('BEFORE_START_TIME');

    // SWP-LIVE01 (Aarav's Java offer) started 40m ago -> Allowed! Aarav goes from 10 -> 13 credits
    const validAttempt = completeSessionByMentor(state, {
      bookingId: 'SWP-LIVE01',
      mentorId: 'mem-aarav',
      now: fixedNow,
    });
    expect(validAttempt.result.ok).toBe(true);
    expect(getMemberBalance(validAttempt.state, 'mem-aarav')).toBe(13);
    expect(verifyAllWalletsReconcile(validAttempt.state)).toBe(true);
  });

  it('Scenario 12: Rate a completed session once updates average rating; second rating is blocked', () => {
    const state = createInitialSeedState(fixedNow);
    const beforeOffer = state.offers.find((o) => o.id === 'ofr-pm-prd')!;
    expect(getOfferAverageRating(beforeOffer)).toBe(4.0);

    // Maya rates SWP-UNRATED1 with 5 stars
    const firstRate = rateCompletedSession(state, {
      bookingId: 'SWP-UNRATED1',
      learnerId: 'mem-maya',
      score: 5,
      comment: 'Crystal clear PRD framework!',
      now: fixedNow,
    });
    expect(firstRate.result.ok).toBe(true);

    const updatedOffer = firstRate.state.offers.find((o) => o.id === 'ofr-pm-prd')!;
    expect(getOfferAverageRating(updatedOffer)).toBe(4.5); // (4 + 5) / 2 = 4.5

    // Second rating attempt on same booking -> Blocked!
    const secondRate = rateCompletedSession(firstRate.state, {
      bookingId: 'SWP-UNRATED1',
      learnerId: 'mem-maya',
      score: 3,
      now: fixedNow,
    });
    expect(secondRate.result.ok).toBe(false);
    expect(secondRate.result.code).toBe('ALREADY_RATED');
  });

  it('Scenario 13: Create an offer with no time slot -> Rejected with an error', () => {
    const state = createInitialSeedState(fixedNow);
    const { result } = createSkillOffer(state, {
      mentorId: 'mem-aarav',
      title: 'Docker & Containers 101',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [],
      now: fixedNow,
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('VALIDATION_ERROR');
  });
});

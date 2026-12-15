import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '../config';
import { createInitialSeedState } from '../data/seed';
import {
  addMember,
  bookSessionSlot,
  cancelBooking,
  completeSessionByMentor,
  createSkillOffer,
  getActiveLearnerBookings,
  getMemberBalance,
  getMemberLedger,
  rateCompletedSession,
  updateMemberSkillDna,
} from '../lib/engine';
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
} from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface SkillSwapContextValue {
  state: PlatformState;
  currentMember: Member;
  currentBalance: number;
  currentLedger: LedgerEntry[];
  activeBookingsCount: number;
  darkMode: boolean;
  toggleDarkMode: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  switchMember: (memberId: string) => void;
  createNewDemoMember: (params: {
    name: string;
    major: string;
    year: string;
    teaches: string;
    wants: string;
  }) => ActionResult<Member>;
  bookSlot: (offerId: string, slotId: string) => ActionResult<Booking>;
  cancelSession: (bookingId: string) => ActionResult<{ refundAmount: number; isFullRefund: boolean }>;
  completeSession: (bookingId: string) => ActionResult<Booking>;
  rateSession: (bookingId: string, score: number, comment?: string) => ActionResult;
  publishOffer: (params: {
    title: string;
    subtitle?: string;
    description?: string;
    category: SkillCategory;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStartTimes: string[];
    tags?: string[];
  }) => ActionResult<SkillOffer>;
  updateSkillDna: (params: {
    bio: string;
    teachesTags: string[];
    wantsToLearnTags: string[];
  }) => ActionResult<Member>;
  resetDemoData: () => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

function sanitizePersistedState(parsed: PlatformState): PlatformState {
  // Migrate any stale hardcoded "Fresh Balance · 10 Cr" badge in older localStorage snapshots
  const cleanedMembers = parsed.members.map((m) =>
    m.campusBadge && m.campusBadge.toLowerCase().includes('fresh balance')
      ? { ...m, campusBadge: 'Systems & Backend Lead' }
      : m
  );
  return { ...parsed, members: cleanedMembers };
}

function loadPersistedState(): PlatformState {
  try {
    const raw = window.localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlatformState;
      if (
        parsed &&
        Array.isArray(parsed.members) &&
        parsed.members.length > 0 &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.ledger)
      ) {
        return sanitizePersistedState(parsed);
      }
    }
  } catch {
    // Fallback cleanly to fresh seed state
  }
  return createInitialSeedState(new Date());
}

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlatformState>(() => loadPersistedState());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('skillswap_dark_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('skillswap_dark_mode', String(darkMode));
    } catch {
      // Ignore
    }
  }, [darkMode]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        dismissToast(id);
      }, 5200);
    },
    [dismissToast]
  );

  const currentMember = useMemo(() => {
    return state.members.find((m) => m.id === state.currentMemberId) ?? state.members[0];
  }, [state.members, state.currentMemberId]);

  const currentBalance = useMemo(
    () => getMemberBalance(state, currentMember.id),
    [state, currentMember.id]
  );

  const currentLedger = useMemo(
    () => getMemberLedger(state, currentMember.id),
    [state, currentMember.id]
  );

  const activeBookingsCount = useMemo(
    () => getActiveLearnerBookings(state, currentMember.id).length,
    [state, currentMember.id]
  );

  const switchMember = useCallback(
    (memberId: string) => {
      const found = state.members.find((m) => m.id === memberId);
      if (!found) return;
      setState((prev) => ({ ...prev, currentMemberId: memberId }));
      const bal = getMemberBalance(state, memberId);
      pushToast({
        type: 'info',
        title: `Switched to ${found.name}`,
        message: `Active profile updated · Wallet balance: ${bal} time credits.`,
      });
    },
    [state, pushToast]
  );

  const createNewDemoMember = useCallback(
    (params: { name: string; major: string; year: string; teaches: string; wants: string }) => {
      const { state: next, result } = addMember(state, params);
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'success',
          title: 'New Member Created (+10 Credits)',
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Could Not Create Member',
          message: result.message,
        });
      }
      return result;
    },
    [state, pushToast]
  );

  const bookSlot = useCallback(
    (offerId: string, slotId: string) => {
      const { state: next, result } = bookSessionSlot(state, {
        learnerId: currentMember.id,
        offerId,
        slotId,
        now: new Date(),
      });
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'success',
          title: `Booking Confirmed · ${result.data?.id}`,
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Booking Blocked',
          message: result.message,
        });
      }
      return result;
    },
    [state, currentMember.id, pushToast]
  );

  const cancelSession = useCallback(
    (bookingId: string) => {
      const { state: next, result } = cancelBooking(state, {
        bookingId,
        actorMemberId: currentMember.id,
        now: new Date(),
      });
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'info',
          title: result.data?.isFullRefund ? 'Cancelled · 100% Refunded' : 'Cancelled · 50% Refunded',
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Cancellation Blocked',
          message: result.message,
        });
      }
      return result;
    },
    [state, currentMember.id, pushToast]
  );

  const completeSession = useCallback(
    (bookingId: string) => {
      const { state: next, result } = completeSessionByMentor(state, {
        bookingId,
        mentorId: currentMember.id,
        now: new Date(),
      });
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'success',
          title: 'Session Completed & Credited!',
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Cannot Mark Completed Yet',
          message: result.message,
        });
      }
      return result;
    },
    [state, currentMember.id, pushToast]
  );

  const rateSession = useCallback(
    (bookingId: string, score: number, comment?: string) => {
      const { state: next, result } = rateCompletedSession(state, {
        bookingId,
        learnerId: currentMember.id,
        score,
        comment,
        now: new Date(),
      });
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'success',
          title: 'Rating Submitted',
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Rating Blocked',
          message: result.message,
        });
      }
      return result;
    },
    [state, currentMember.id, pushToast]
  );

  const publishOffer = useCallback(
    (params: {
      title: string;
      subtitle?: string;
      description?: string;
      category: SkillCategory;
      level: SkillLevel;
      duration: SessionDuration;
      creditCost: number;
      slotStartTimes: string[];
      tags?: string[];
    }) => {
      const { state: next, result } = createSkillOffer(state, {
        mentorId: currentMember.id,
        ...params,
        now: new Date(),
      });
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'success',
          title: 'Skill Offer Live!',
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Invalid Offer Details',
          message: result.message,
        });
      }
      return result;
    },
    [state, currentMember.id, pushToast]
  );

  const updateSkillDna = useCallback(
    (params: { bio: string; teachesTags: string[]; wantsToLearnTags: string[] }) => {
      const { state: next, result } = updateMemberSkillDna(state, {
        memberId: currentMember.id,
        ...params,
      });
      if (result.ok) {
        setState(next);
        pushToast({
          type: 'success',
          title: 'Skill DNA Updated',
          message: result.message,
        });
      } else {
        pushToast({
          type: 'error',
          title: 'Could Not Update Skill DNA',
          message: result.message,
        });
      }
      return result;
    },
    [state, currentMember.id, pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeedState(new Date());
    setState(fresh);
    try {
      window.localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    pushToast({
      type: 'info',
      title: 'Demo Data Restored',
      message: 'All campus members, 14 offers, slots, and wallets reset to fresh starting state.',
    });
  }, [pushToast]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((d) => !d);
  }, []);

  const value: SkillSwapContextValue = {
    state,
    currentMember,
    currentBalance,
    currentLedger,
    activeBookingsCount,
    darkMode,
    toggleDarkMode,
    toasts,
    pushToast,
    dismissToast,
    switchMember,
    createNewDemoMember,
    bookSlot,
    cancelSession,
    completeSession,
    rateSession,
    publishOffer,
    updateSkillDna,
    resetDemoData,
  };

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
};

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within a SkillSwapProvider');
  }
  return ctx;
}

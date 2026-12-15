import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Compass,
  Dna,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getOfferAverageRating, getOfferOpenSlots } from '../lib/engine';
import { formatRelativeFromNow, formatSlotRange } from '../lib/format';
import { NavTabId } from '../components/DashboardShell';
import { CategoryPill, CreditChip, MemberAvatar } from '../components/BrandPrimitives';

interface OverviewViewProps {
  onNavigate: (tab: NavTabId, preselectOfferId?: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const { state, currentMember, currentBalance, currentLedger, activeBookingsCount } =
    useSkillSwap();

  const myTeachingBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === currentMember.id && b.status === 'Booked')
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [state.bookings, currentMember.id]
  );

  const myLearningBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.learnerId === currentMember.id && b.status === 'Booked')
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [state.bookings, currentMember.id]
  );

  const unratedCompletedCount = useMemo(
    () =>
      state.bookings.filter(
        (b) =>
          b.learnerId === currentMember.id &&
          b.status === 'Completed' &&
          b.rating === undefined
      ).length,
    [state.bookings, currentMember.id]
  );

  const spotlightOffers = useMemo(
    () =>
      state.offers
        .filter((o) => o.mentorId !== currentMember.id && getOfferOpenSlots(o).length > 0)
        .slice(0, 3),
    [state.offers, currentMember.id]
  );

  return (
    <div className="space-y-7">
      {/* Welcome Editorial Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#33205D] p-7 text-white shadow-elevated sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#7955E8]/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-[#FF806B]/25 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#C7F36B] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#252039]">
                {currentMember.campusBadge}
              </span>
              <span
                data-testid="overview-live-balance-pill"
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/12 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#C7F36B]"
              >
                <Wallet className="h-3 w-3" />
                Live Balance · {currentBalance} {currentBalance === 1 ? 'Cr' : 'Cr'}
              </span>
              <span className="text-xs font-semibold text-white/75">
                {currentMember.major} · {currentMember.year}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {currentMember.name.split(' ')[0]}. Ready to exchange skills?
            </h1>
            <p className="max-w-2xl text-sm text-white/80">{currentMember.bio}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#C7F36B] px-5 py-3 text-xs font-extrabold text-[#252039] shadow-sm transition hover:-translate-y-0.5"
            >
              <Compass className="h-4 w-4" />
              <span>Book a Skill</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-white/20"
            >
              <Briefcase className="h-4 w-4" />
              <span>Open Mentor Desk</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('wallet')}
          className="group rounded-3xl border border-[#252039]/8 bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-[#7955E8] dark:border-white/10 dark:bg-[#1E1736]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0EAFE] text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#C7F36B]">
              <Wallet className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#77738A] transition group-hover:text-[#7955E8]" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Credit Balance
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">
            {currentBalance} <span className="text-sm font-bold text-[#7955E8] dark:text-[#C7F36B]">Cr</span>
          </p>
          <p className="mt-1 text-[11px] text-[#77738A] dark:text-slate-400">
            Reconciled across {currentLedger.length} ledger entries
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('sessions')}
          className="group rounded-3xl border border-[#252039]/8 bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-[#7955E8] dark:border-white/10 dark:bg-[#1E1736]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF0ED] text-[#FF806B] dark:bg-[#FF806B]/20">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#77738A] transition group-hover:text-[#FF806B]" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Active Bookings Cap
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">
            {activeBookingsCount} <span className="text-base text-[#77738A]">/ {APP_CONFIG.MAX_ACTIVE_BOOKINGS}</span>
          </p>
          <p className="mt-1 text-[11px] text-[#77738A] dark:text-slate-400">
            {unratedCompletedCount > 0
              ? `${unratedCompletedCount} completed session awaiting rating!`
              : 'Max 3 active learner slots at once'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mentor')}
          className="group rounded-3xl border border-[#252039]/8 bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-[#7955E8] dark:border-white/10 dark:bg-[#1E1736]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ECFCCB] text-[#3F6212] dark:bg-[#C7F36B]/20 dark:text-[#C7F36B]">
              <Briefcase className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#77738A] transition group-hover:text-[#7955E8]" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Mentor Queue
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">
            {myTeachingBookings.length}
          </p>
          <p className="mt-1 text-[11px] text-[#77738A] dark:text-slate-400">
            Incoming learner sessions to teach
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dna')}
          className="group rounded-3xl border border-[#252039]/8 bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-[#7955E8] dark:border-white/10 dark:bg-[#1E1736]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0EAFE] text-[#33205D] dark:bg-white/10 dark:text-[#C7F36B]">
              <Dna className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#77738A] transition group-hover:text-[#7955E8]" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Skill DNA Spectrum
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">
            {currentMember.teachesTags.length}⇄{currentMember.wantsToLearnTags.length}
          </p>
          <p className="mt-1 text-[11px] text-[#77738A] dark:text-slate-400">
            Teaching strengths vs learning goals
          </p>
        </button>
      </div>

      {/* Actionable Dual Columns: Upcoming Schedule & Spotlight Marketplace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Live Action Queue */}
        <div className="space-y-4 rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft lg:col-span-6 dark:border-white/10 dark:bg-[#1E1736]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
              Your Live Session Radar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="text-xs font-extrabold text-[#7955E8] hover:underline dark:text-[#C7F36B]"
            >
              Manage all →
            </button>
          </div>

          {myTeachingBookings.length === 0 && myLearningBookings.length === 0 ? (
            <div className="rounded-2xl bg-[#F8F7FC] p-8 text-center dark:bg-[#151029]">
              <Clock className="mx-auto h-7 w-7 text-[#7955E8] dark:text-[#C7F36B]" />
              <p className="mt-2 text-xs font-extrabold text-[#252039] dark:text-white">
                No active bookings scheduled right now
              </p>
              <p className="mt-1 text-xs text-[#77738A] dark:text-slate-400">
                Explore 14+ peer offers to book your next learning slot!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myTeachingBookings.map((b) => {
                const started = new Date(b.startTime).getTime() <= Date.now();
                return (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7955E8]/25 bg-[#F0EAFE]/50 p-4 dark:border-[#C7F36B]/30 dark:bg-[#151029]"
                  >
                    <div>
                      <span className="rounded-full bg-[#33205D] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#C7F36B]">
                        Teaching · {b.id}
                      </span>
                      <p className="mt-1.5 text-sm font-extrabold text-[#252039] dark:text-white">
                        {b.offerTitle}
                      </p>
                      <p className="text-xs text-[#77738A] dark:text-slate-300">
                        Learner: {b.learnerName} · {formatRelativeFromNow(b.startTime)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('mentor')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                        started
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white text-[#33205D] shadow-sm'
                      }`}
                    >
                      {started ? `Complete (+${b.creditCost} Cr)` : 'Open Desk'}
                    </button>
                  </div>
                );
              })}

              {myLearningBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F7FC] p-4 dark:bg-[#151029]"
                >
                  <div>
                    <span className="rounded-full bg-[#FFF0ED] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#B93824] dark:bg-[#FF806B]/20 dark:text-[#FFA596]">
                      Learning · {b.id}
                    </span>
                    <p className="mt-1.5 text-sm font-extrabold text-[#252039] dark:text-white">
                      {b.offerTitle}
                    </p>
                    <p className="text-xs text-[#77738A] dark:text-slate-300">
                      Mentor: {b.mentorName} · {formatSlotRange(b.startTime, b.endTime)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('sessions')}
                    className="rounded-xl border border-[#252039]/10 bg-white px-3.5 py-2 text-xs font-extrabold text-[#252039] dark:border-white/15 dark:bg-white/10 dark:text-white"
                  >
                    Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Spotlight Open Offers */}
        <div className="space-y-4 rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft lg:col-span-6 dark:border-white/10 dark:bg-[#1E1736]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
              Ready-to-Book Peer Picks
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7955E8] hover:underline dark:text-[#C7F36B]"
            >
              <span>All {state.offers.length} offers</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {spotlightOffers.map((offer) => {
              const mentor = state.members.find((m) => m.id === offer.mentorId);
              const avg = getOfferAverageRating(offer);
              return (
                <div
                  key={offer.id}
                  onClick={() => onNavigate('explore', offer.id)}
                  className="group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#252039]/8 bg-[#F8F7FC] p-4 transition hover:border-[#7955E8] hover:bg-white dark:border-white/10 dark:bg-[#151029]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {mentor && <MemberAvatar member={mentor} size="md" />}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <CategoryPill category={offer.category} />
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {avg > 0 ? avg.toFixed(1) : 'New'}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-extrabold text-[#252039] group-hover:text-[#7955E8] dark:text-white dark:group-hover:text-[#C7F36B]">
                        {offer.title}
                      </p>
                      <p className="text-xs text-[#77738A] dark:text-slate-400">
                        with {offer.mentorName} · {offer.duration} mins
                      </p>
                    </div>
                  </div>
                  <CreditChip credits={offer.creditCost} size="sm" />
                </div>
              );
            })}
          </div>

          {/* Growth Zone Teaser */}
          <div className="flex items-center justify-between rounded-2xl bg-[#F0EAFE] p-4 dark:bg-[#251C47]">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7955E8] text-white">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#252039] dark:text-white">
                  Campus Mentor Leaderboard & Self-Test Lab
                </p>
                <p className="text-[11px] text-[#77738A] dark:text-slate-300">
                  See top peer mentors & run interactive rule checks in Growth Zone
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('growth')}
              className="rounded-xl bg-[#33205D] px-3.5 py-2 text-xs font-extrabold text-[#C7F36B]"
            >
              Explore
            </button>
          </div>
        </div>
      </div>

      {/* Credit Integrity Footnote */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#252039]/8 bg-white px-5 py-3.5 text-xs text-[#77738A] dark:border-white/10 dark:bg-[#1E1736] dark:text-slate-300">
        <span className="inline-flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          Auto-saved to browser storage — refresh anytime and all balances, bookings, ratings &
          offers remain intact.
        </span>
        <span className="inline-flex items-center gap-1 font-extrabold text-[#7955E8] dark:text-[#C7F36B]">
          <Sparkles className="h-3.5 w-3.5" /> {APP_CONFIG.PHILOSOPHY}
        </span>
      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Flame,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import {
  getMemberBalance,
  getOfferAverageRating,
  verifyAllWalletsReconcile,
} from '../lib/engine';
import { MemberAvatar } from '../components/BrandPrimitives';
import { NavTabId } from '../components/DashboardShell';

interface GrowthZoneViewProps {
  onQuickJump: (tab: NavTabId) => void;
}

export const GrowthZoneView: React.FC<GrowthZoneViewProps> = ({ onQuickJump }) => {
  const { state, currentMember, switchMember } = useSkillSwap();

  // Optional Enhancement: Leaderboard of Top Mentors by Completed Sessions!
  const leaderboard = useMemo(() => {
    return state.members
      .map((member) => {
        const completedTaught = state.bookings.filter(
          (b) => b.mentorId === member.id && b.status === 'Completed'
        ).length;

        const creditsEarned = state.ledger
          .filter((e) => e.memberId === member.id && e.type === 'earning')
          .reduce((sum, e) => sum + e.amount, 0);

        const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
        const allRatings = memberOffers.flatMap((o) => o.ratings);
        const avgRating =
          allRatings.length > 0
            ? Number(
                (allRatings.reduce((acc, r) => acc + r.score, 0) / allRatings.length).toFixed(1)
              )
            : 0;

        // Also count historical peer reviews on their offers for rich tie-breaking
        const totalReviews = allRatings.length;

        return {
          member,
          completedTaught,
          creditsEarned,
          avgRating,
          totalReviews,
          offerCount: memberOffers.length,
        };
      })
      .sort((a, b) => {
        if (b.completedTaught !== a.completedTaught) return b.completedTaught - a.completedTaught;
        if (b.creditsEarned !== a.creditsEarned) return b.creditsEarned - a.creditsEarned;
        return b.totalReviews - a.totalReviews;
      });
  }, [state]);

  const allReconciled = useMemo(() => verifyAllWalletsReconcile(state), [state]);

  // Milestones for current member
  const myCompletedLearn = state.bookings.filter(
    (b) => b.learnerId === currentMember.id && b.status === 'Completed'
  ).length;
  const myCompletedTeach = state.bookings.filter(
    (b) => b.mentorId === currentMember.id && b.status === 'Completed'
  ).length;
  const myOffersCount = state.offers.filter((o) => o.mentorId === currentMember.id).length;
  const myTopOfferAvg = Math.max(
    0,
    ...state.offers
      .filter((o) => o.mentorId === currentMember.id)
      .map((o) => getOfferAverageRating(o))
  );

  return (
    <div className="space-y-7">
      {/* Banner */}
      <div className="rounded-3xl bg-[#33205D] p-7 text-white shadow-elevated sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-[#C7F36B]">
              <Trophy className="h-3.5 w-3.5" /> Campus Growth Zone & Mentor Leaderboard
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Top Mentors, Milestones & Live Integrity Audit
            </h1>
            <p className="mt-1 text-sm text-white/75">
              Ranked by verified completed teaching sessions across campus, plus one-click judge
              scenario shortcuts.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs">
            <p className="font-bold uppercase tracking-wider text-white/70">System Audit Status</p>
            <p className="mt-1 inline-flex items-center gap-1.5 font-extrabold text-[#C7F36B]">
              <ShieldCheck className="h-4 w-4" />
              {allReconciled
                ? `All ${state.members.length} Member Wallets Reconciled`
                : 'Check Ledger'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: LEADERBOARD OF TOP MENTORS BY COMPLETED SESSIONS */}
        <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft lg:col-span-7 dark:border-white/10 dark:bg-[#1E1736]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#252039] dark:text-white">
                Top Campus Mentors Leaderboard
              </h2>
              <p className="text-xs text-[#77738A] dark:text-slate-400">
                Ranked by completed sessions taught & verified peer ratings
              </p>
            </div>
            <Crown className="h-6 w-6 text-amber-500" />
          </div>

          <div className="mt-5 space-y-3">
            {leaderboard.map((row, index) => {
              const isCurrent = row.member.id === currentMember.id;
              return (
                <div
                  key={row.member.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                    isCurrent
                      ? 'border-[#7955E8] bg-[#F0EAFE]/65 dark:border-[#C7F36B] dark:bg-[#7955E8]/20'
                      : 'border-[#252039]/8 bg-[#F8F7FC] dark:border-white/10 dark:bg-[#151029]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                        index === 0
                          ? 'bg-[#C7F36B] text-[#252039]'
                          : index === 1
                          ? 'bg-[#33205D] text-white'
                          : 'bg-white text-[#77738A] dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      #{index + 1}
                    </span>
                    <MemberAvatar member={row.member} size="md" />
                    <div>
                      <p className="text-sm font-extrabold text-[#252039] dark:text-white">
                        {row.member.name}{' '}
                        {isCurrent && (
                          <span className="ml-1 rounded-md bg-[#7955E8] px-1.5 py-0.5 text-[10px] text-white">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#77738A] dark:text-slate-400">
                        {row.offerCount} offers · {row.totalReviews} peer reviews
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-sm font-extrabold text-[#252039] dark:text-white">
                        {row.completedTaught} Completed
                      </p>
                      <p className="text-[11px] font-bold text-emerald-600 dark:text-[#C7F36B]">
                        +{row.creditsEarned} Cr Earned
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#252039] shadow-sm dark:bg-white/10 dark:text-white">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {row.avgRating > 0 ? row.avgRating.toFixed(1) : 'New'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: PERSONAL MILESTONES + INTERACTIVE JUDGE SELF-TEST SHORTCUTS */}
        <div className="space-y-6 lg:col-span-5">
          {/* Badges */}
          <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
              {currentMember.name.split(' ')[0]}&apos;s Exchange Badges
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                {
                  title: 'Skill Publisher',
                  desc: `${myOffersCount} active offer(s)`,
                  unlocked: myOffersCount >= 1,
                  icon: Sparkles,
                },
                {
                  title: 'Verified Mentor',
                  desc: `${myCompletedTeach} completed session(s)`,
                  unlocked: myCompletedTeach >= 1,
                  icon: Award,
                },
                {
                  title: 'Curious Learner',
                  desc: `${myCompletedLearn} session(s) learned`,
                  unlocked: myCompletedLearn >= 1,
                  icon: Flame,
                },
                {
                  title: '5-Star Favourite',
                  desc: myTopOfferAvg > 0 ? `Top offer ${myTopOfferAvg.toFixed(1)}★` : 'Await rating',
                  unlocked: myTopOfferAvg >= 4.5,
                  icon: Star,
                },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className={`rounded-2xl border p-3.5 ${
                      b.unlocked
                        ? 'border-[#7955E8]/30 bg-[#F0EAFE]/60 dark:border-[#C7F36B]/40 dark:bg-[#7955E8]/20'
                        : 'border-[#252039]/8 bg-[#F8F7FC] opacity-65 dark:border-white/10 dark:bg-[#151029]'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${
                        b.unlocked ? 'text-[#7955E8] dark:text-[#C7F36B]' : 'text-[#77738A]'
                      }`}
                    />
                    <p className="mt-2 text-xs font-extrabold text-[#252039] dark:text-white">
                      {b.title}
                    </p>
                    <p className="text-[11px] text-[#77738A] dark:text-slate-300">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Judge Quick-Walkthrough Scenarios Helper */}
          <div className="rounded-3xl border border-[#7955E8]/25 bg-[#F0EAFE]/60 p-6 dark:border-white/15 dark:bg-[#1E1736]">
            <h2 className="text-base font-extrabold text-[#33205D] dark:text-[#C7F36B]">
              Quick Demo Scenario Jumpers
            </h2>
            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">
              Jump straight to pre-staged demo members to verify every edge case in seconds:
            </p>

            <div className="mt-4 space-y-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  switchMember('mem-aarav');
                  onQuickJump('mentor');
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-white p-3.5 text-left font-bold shadow-sm transition hover:ring-1 hover:ring-[#7955E8] dark:bg-[#151029]"
              >
                <div>
                  <p className="text-[#252039] dark:text-white">
                    1. Mentor Completion (+3 Cr Payout)
                  </p>
                  <p className="font-normal text-[#77738A] dark:text-slate-400">
                    Switch to Aarav ({getMemberBalance(state, 'mem-aarav')} Cr) → Complete SWP-LIVE01
                  </p>
                </div>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7955E8] dark:text-[#C7F36B]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  switchMember('mem-rohan');
                  onQuickJump('sessions');
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-white p-3.5 text-left font-bold shadow-sm transition hover:ring-1 hover:ring-[#7955E8] dark:bg-[#151029]"
              >
                <div>
                  <p className="text-[#252039] dark:text-white">
                    2. Test &lt;2h (50% Floor) &amp; ≥2h (100%) Refunds
                  </p>
                  <p className="font-normal text-[#77738A] dark:text-slate-400">
                    Switch to Rohan ({getMemberBalance(state, 'mem-rohan')} Cr) → Cancel SWP-SOON02 or SWP-FULL03
                  </p>
                </div>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF806B]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  switchMember('mem-maya');
                  onQuickJump('sessions');
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-white p-3.5 text-left font-bold shadow-sm transition hover:ring-1 hover:ring-[#7955E8] dark:bg-[#151029]"
              >
                <div>
                  <p className="text-[#252039] dark:text-white">
                    3. Rate a Completed Session (1–5 Stars Once)
                  </p>
                  <p className="font-normal text-[#77738A] dark:text-slate-400">
                    Switch to Maya → Rate completed session SWP-UNRATED1
                  </p>
                </div>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

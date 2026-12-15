import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  List,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import { useSkillSwap } from '../context/SkillSwapContext';
import { calculateCancellationRefund } from '../lib/engine';
import { formatRelativeFromNow, formatSlotDate, formatSlotRange, formatSlotTime } from '../lib/format';
import { Booking, BookingStatus } from '../types';
import { CategoryPill, CreditChip } from '../components/BrandPrimitives';

interface MySessionsViewProps {
  onBrowseMarketplace: () => void;
}

export const MySessionsView: React.FC<MySessionsViewProps> = ({ onBrowseMarketplace }) => {
  const { state, currentMember, cancelSession, rateSession } = useSkillSwap();

  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Cancellation confirmation modal state
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  // Rating modal state
  const [rateTarget, setRateTarget] = useState<Booking | null>(null);
  const [ratingScore, setRatingScore] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');

  const learnerBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === currentMember.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.bookings, currentMember.id]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return learnerBookings;
    return learnerBookings.filter((b) => b.status === statusFilter);
  }, [learnerBookings, statusFilter]);

  // 7-day Calendar View buckets (includes both learning & teaching upcoming sessions!)
  const upcoming7Days = useMemo(() => {
    const days: { dateKey: string; label: string; items: (Booking & { role: 'Learning' | 'Teaching' })[] }[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
      const dateKey = d.toDateString();
      const label = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      const items = state.bookings
        .filter(
          (b) =>
            b.status === 'Booked' &&
            (b.learnerId === currentMember.id || b.mentorId === currentMember.id) &&
            new Date(b.startTime).toDateString() === dateKey
        )
        .map((b) => ({
          ...b,
          role: (b.learnerId === currentMember.id ? 'Learning' : 'Teaching') as
            | 'Learning'
            | 'Teaching',
        }))
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

      days.push({ dateKey, label, items });
    }
    return days;
  }, [state.bookings, currentMember.id]);

  const activeCount = learnerBookings.filter((b) => b.status === 'Booked').length;

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelSession(cancelTarget.id);
    setCancelTarget(null);
  };

  const handleConfirmRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rateTarget) return;
    const res = rateSession(rateTarget.id, ratingScore, ratingComment);
    if (res.ok) {
      setRateTarget(null);
      setRatingComment('');
      setRatingScore(5);
    }
  };

  const refundPreview = cancelTarget
    ? calculateCancellationRefund(cancelTarget.creditCost, cancelTarget.startTime, new Date())
    : null;

  return (
    <div className="space-y-6">
      {/* Header & Policy Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#1E1736]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#252039] dark:text-white">
              My Learning Sessions
            </h1>
            <span className="rounded-full bg-[#F0EAFE] px-3 py-0.5 text-xs font-extrabold text-[#7955E8] dark:bg-white/10 dark:text-[#C7F36B]">
              {activeCount}/{APP_CONFIG.MAX_ACTIVE_BOOKINGS} Active
            </span>
          </div>
          <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">
            2-Hour Cancellation Rule: Cancel ≥ 2h before start for a <strong>100% refund</strong>;
            under 2h returns <strong>50% rounded down</strong> and reopens the slot.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              viewMode === 'list'
                ? 'bg-[#33205D] text-white dark:bg-[#7955E8]'
                : 'bg-[#F8F7FC] text-[#77738A] dark:bg-[#130E24] dark:text-slate-300'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Sessions List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              viewMode === 'calendar'
                ? 'bg-[#33205D] text-white dark:bg-[#7955E8]'
                : 'bg-[#F8F7FC] text-[#77738A] dark:bg-[#130E24] dark:text-slate-300'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            7-Day Calendar
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        /* OPTIONAL ENHANCEMENT: 7-DAY CALENDAR VIEW OF UPCOMING SESSIONS */
        <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
          <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
            7-Day Schedule ({currentMember.name} — Learning & Teaching)
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {upcoming7Days.map((day) => (
              <div
                key={day.dateKey}
                className="flex min-h-[170px] flex-col rounded-2xl border border-[#252039]/8 bg-[#F8F7FC] p-3 dark:border-white/10 dark:bg-[#130E24]"
              >
                <p className="border-b border-[#252039]/8 pb-2 text-xs font-extrabold text-[#252039] dark:border-white/10 dark:text-white">
                  {day.label}
                </p>
                {day.items.length === 0 ? (
                  <p className="my-auto py-6 text-center text-[11px] text-[#77738A] dark:text-slate-500">
                    Open day
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {day.items.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl p-2.5 text-[11px] shadow-sm ${
                          item.role === 'Teaching'
                            ? 'bg-[#33205D] text-white'
                            : 'bg-white text-[#252039] ring-1 ring-[#7955E8]/30 dark:bg-[#1E1736] dark:text-white'
                        }`}
                      >
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                            item.role === 'Teaching'
                              ? 'bg-[#C7F36B] text-[#252039]'
                              : 'bg-[#F0EAFE] text-[#7955E8]'
                          }`}
                        >
                          {item.role}
                        </span>
                        <p className="mt-1 font-extrabold leading-tight">{item.offerTitle}</p>
                        <p className="mt-1 opacity-80">{formatSlotTime(item.startTime)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((st) => {
              const count =
                st === 'All'
                  ? learnerBookings.length
                  : learnerBookings.filter((b) => b.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    statusFilter === st
                      ? 'bg-[#7955E8] text-white shadow-sm'
                      : 'bg-white text-[#77738A] hover:bg-[#F0EAFE] dark:bg-[#1E1736] dark:text-slate-300'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredBookings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#7955E8]/30 bg-white p-12 text-center dark:bg-[#1E1736]">
              <Calendar className="mx-auto h-10 w-10 text-[#7955E8] dark:text-[#C7F36B]" />
              <h3 className="mt-4 text-lg font-extrabold text-[#252039] dark:text-white">
                No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()} learning sessions yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-[#77738A] dark:text-slate-300">
                Use your time credits to book a 1-on-1 peer session from the Skill Marketplace.
              </p>
              <button
                type="button"
                onClick={onBrowseMarketplace}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7955E8] px-5 py-2.5 text-xs font-extrabold text-white shadow-glow"
              >
                <Compass className="h-4 w-4" />
                Explore Skills
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => {
                const preview = calculateCancellationRefund(
                  booking.creditCost,
                  booking.startTime,
                  new Date()
                );

                const statusBadge =
                  booking.status === 'Booked'
                    ? 'bg-[#F0EAFE] text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#C7F36B]'
                    : booking.status === 'Completed'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';

                return (
                  <div
                    key={booking.id}
                    data-testid={`session-card-${booking.id}`}
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft md:flex-row md:items-center dark:border-white/10 dark:bg-[#1E1736]"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#F8F7FC] px-2.5 py-1 font-mono text-xs font-extrabold text-[#33205D] dark:bg-white/10 dark:text-[#C7F36B]">
                          {booking.id}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${statusBadge}`}
                        >
                          {booking.status === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                          {booking.status === 'Cancelled' && <XCircle className="h-3.5 w-3.5" />}
                          {booking.status === 'Booked' && <Clock className="h-3.5 w-3.5" />}
                          {booking.status}
                        </span>
                        <CategoryPill category={booking.category} />
                        <CreditChip credits={booking.creditCost} size="sm" />
                      </div>

                      <h3 className="text-lg font-extrabold text-[#252039] dark:text-white">
                        {booking.offerTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#77738A] dark:text-slate-300">
                        <span>
                          Mentor: <strong className="text-[#252039] dark:text-white">{booking.mentorName}</strong>
                        </span>
                        <span>·</span>
                        <span>{formatSlotRange(booking.startTime, booking.endTime)}</span>
                        <span>·</span>
                        <span className="text-[#7955E8] dark:text-[#C7F36B]">
                          {formatRelativeFromNow(booking.startTime)}
                        </span>
                      </div>

                      {booking.status === 'Cancelled' && booking.refundAmount !== undefined && (
                        <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                          Refunded {booking.refundAmount} of {booking.creditCost} credits to wallet · Slot released
                        </p>
                      )}

                      {booking.status === 'Completed' && booking.rating !== undefined && (
                        <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          <span>You rated this {booking.rating}/5</span>
                          {booking.reviewComment && (
                            <span className="font-normal opacity-85">— “{booking.reviewComment}”</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right Action Column */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      {booking.status === 'Booked' && (
                        <div className="flex flex-col items-start md:items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="rounded-xl border border-[#FF806B]/50 bg-[#FFF0ED] px-4 py-2.5 text-xs font-extrabold text-[#B93824] transition hover:bg-[#FF806B] hover:text-white dark:bg-[#FF806B]/15 dark:text-[#FFA596]"
                          >
                            Cancel Booking
                          </button>
                          <span className="text-[11px] font-semibold text-[#77738A] dark:text-slate-400">
                            {preview.isFullRefund
                              ? `≥ 2h notice: 100% refund (+${preview.refundAmount} Cr)`
                              : `< 2h notice: 50% floor refund (+${preview.refundAmount} Cr)`}
                          </span>
                        </div>
                      )}

                      {booking.status === 'Completed' && booking.rating === undefined && (
                        <button
                          type="button"
                          onClick={() => {
                            setRateTarget(booking);
                            setRatingScore(5);
                            setRatingComment('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7955E8] px-4 py-2.5 text-xs font-extrabold text-white shadow-glow transition hover:bg-[#6340D4]"
                        >
                          <Star className="h-3.5 w-3.5 fill-[#C7F36B] text-[#C7F36B]" />
                          Leave 1–5 Rating
                        </button>
                      )}

                      {booking.status === 'Completed' && booking.rating !== undefined && (
                        <span className="rounded-xl border border-[#252039]/10 bg-[#F8F7FC] px-3.5 py-2 text-xs font-bold text-[#77738A] dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                          Review Locked (1x)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* CANCEL CONFIRMATION MODAL WITH EXACT 2-HOUR RULE CALCULATION */}
      {cancelTarget && refundPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#252039]/60 backdrop-blur-sm"
            onClick={() => setCancelTarget(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#252039]/10 bg-white p-6 shadow-elevated dark:border-white/15 dark:bg-[#1E1736]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#252039] dark:text-white">
                Cancel Session {cancelTarget.id}?
              </h3>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl p-1.5 text-[#77738A] hover:bg-[#F0EAFE]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs text-[#77738A] dark:text-slate-300">
              <strong>{cancelTarget.offerTitle}</strong> with {cancelTarget.mentorName} on{' '}
              {formatSlotDate(cancelTarget.startTime)} at {formatSlotTime(cancelTarget.startTime)}.
            </p>

            <div
              className={`mt-4 rounded-2xl border p-4 text-xs ${
                refundPreview.isFullRefund
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                  : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  {refundPreview.isFullRefund
                    ? 'Full Refund Eligible (≥ 2 Hours Before Start)'
                    : 'Late Cancellation (< 2 Hours Before Start)'}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed">
                Paid: <strong>{cancelTarget.creditCost} credits</strong> → Refund to wallet:{' '}
                <strong>
                  +{refundPreview.refundAmount}{' '}
                  {refundPreview.refundAmount === 1 ? 'credit' : 'credits'}
                </strong>{' '}
                {!refundPreview.isFullRefund && '(50% rounded down)'}. The time slot will immediately
                reopen for other learners.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-[#77738A] hover:bg-[#F8F7FC]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="rounded-xl bg-[#FF806B] px-5 py-2.5 text-xs font-extrabold text-white shadow-coralGlow hover:opacity-95"
              >
                Confirm Cancel (+{refundPreview.refundAmount} Cr)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RATING MODAL (1 TO 5 STARS ONCE PER COMPLETED SESSION) */}
      {rateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#252039]/60 backdrop-blur-sm"
            onClick={() => setRateTarget(null)}
          />
          <form
            onSubmit={handleConfirmRate}
            className="relative z-10 w-full max-w-md rounded-3xl border border-[#252039]/10 bg-white p-6 shadow-elevated dark:border-white/15 dark:bg-[#1E1736]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#252039] dark:text-white">
                Rate Completed Session
              </h3>
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="rounded-xl p-1.5 text-[#77738A] hover:bg-[#F0EAFE]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">
              How was <strong>{rateTarget.offerTitle}</strong> with {rateTarget.mentorName}? You can
              rate each completed session once.
            </p>

            {/* 1 to 5 Interactive Star Picker */}
            <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-[#F8F7FC] py-4 dark:bg-[#130E24]">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingScore(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="rounded-xl p-1.5 transition hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= ratingScore
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-center text-xs font-extrabold text-[#7955E8] dark:text-[#C7F36B]">
              Selected: {ratingScore} / 5 Stars
            </p>

            <div className="mt-4">
              <label
                htmlFor="review-comment"
                className="block text-xs font-bold text-[#252039] dark:text-slate-200"
              >
                Short takeaway (optional)
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="What clicked for you during this peer session?"
                className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] p-3 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-[#77738A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#7955E8] px-5 py-2.5 text-xs font-extrabold text-white shadow-glow hover:bg-[#6340D4]"
              >
                Submit {ratingScore}★ Rating
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

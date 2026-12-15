import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getOfferAverageRating, getOfferOpenSlots } from '../lib/engine';
import {
  formatRelativeFromNow,
  formatSlotRange,
  toLocalDatetimeInputValue,
} from '../lib/format';
import { SessionDuration, SkillCategory, SkillLevel } from '../types';
import { CategoryPill, CreditChip, LevelBadge } from '../components/BrandPrimitives';

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design & UI/UX',
  'Data & AI',
  'Communication',
  'Creative Media',
  'Music & Languages',
  'Product & Career',
];

export const MentorDeskView: React.FC = () => {
  const { state, currentMember, completeSession, publishOffer } = useSkillSwap();

  // Default 2 convenient future time slots (+24h and +50h)
  const defaultSlot1 = useMemo(() => {
    const d = new Date(Date.now() + 26 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return toLocalDatetimeInputValue(d);
  }, []);

  const defaultSlot2 = useMemo(() => {
    const d = new Date(Date.now() + 50 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return toLocalDatetimeInputValue(d);
  }, []);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [tagsInput, setTagsInput] = useState('');
  const [slots, setSlots] = useState<string[]>([defaultSlot1, defaultSlot2]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Mentor's offers
  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === currentMember.id),
    [state.offers, currentMember.id]
  );

  // Rule E: Mentor sees the bookings made on their offers, SORTED BY START TIME!
  const bookingsOnMyOffers = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === currentMember.id)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [state.bookings, currentMember.id]);

  const totalEarnedTeaching = useMemo(() => {
    return state.ledger
      .filter((e) => e.memberId === currentMember.id && e.type === 'earning')
      .reduce((acc, e) => acc + e.amount, 0);
  }, [state.ledger, currentMember.id]);

  const handleAddSlotField = () => {
    const nextDay = new Date(Date.now() + (slots.length + 2) * 24 * 60 * 60 * 1000);
    nextDay.setMinutes(0, 0, 0);
    setSlots((prev) => [...prev, toLocalDatetimeInputValue(nextDay)]);
  };

  const handleRemoveSlotField = (index: number) => {
    setSlots((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSlotChange = (index: number, val: string) => {
    setSlots((prev) => prev.map((s, idx) => (idx === index ? val : s)));
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const parsedIsoSlots = slots
      .map((s) => s.trim())
      .filter(Boolean)
      .map((localStr) => {
        const d = new Date(localStr);
        return Number.isNaN(d.getTime()) ? '' : d.toISOString();
      })
      .filter(Boolean);

    const res = publishOffer({
      title,
      subtitle,
      description,
      category,
      level,
      duration,
      creditCost: Number(creditCost),
      slotStartTimes: parsedIsoSlots,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });

    if (res.ok) {
      setTitle('');
      setSubtitle('');
      setDescription('');
      setTagsInput('');
      setFormSuccess(res.message);
    } else {
      setFormError(res.message);
    }
  };

  const nowMs = Date.now();

  return (
    <div className="space-y-8">
      {/* Mentor Header Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-[#33205D] p-6 text-white shadow-elevated">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C7F36B]">
            <Briefcase className="h-3.5 w-3.5" /> Mentor Desk
          </span>
          <p className="mt-2 text-2xl font-extrabold">{currentMember.name}</p>
          <p className="mt-1 text-xs text-white/75">
            Credits transfer to your wallet immediately when you mark a started session Completed.
          </p>
        </div>

        <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Published Skill Offers
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#252039] dark:text-white">
            {myOffers.length}
          </p>
          <p className="mt-1 text-xs text-[#7955E8] dark:text-[#C7F36B]">
            {myOffers.reduce((acc, o) => acc + getOfferOpenSlots(o).length, 0)} open slots available
          </p>
        </div>

        <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Credits Earned Teaching
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-[#C7F36B]">
            +{totalEarnedTeaching} Cr
          </p>
          <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">
            {(() => {
              const c = bookingsOnMyOffers.filter((b) => b.status === 'Completed').length;
              return `Across ${c} completed ${c === 1 ? 'session' : 'sessions'}`;
            })()}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: INCOMING LEARNER BOOKINGS SORTED BY START TIME */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#252039] dark:text-white">
                  Bookings on Your Offers
                </h2>
                <p className="text-xs text-[#77738A] dark:text-slate-400">
                  Sorted chronologically by start time · Mark Booked sessions Completed once they
                  begin.
                </p>
              </div>
              <span className="rounded-full bg-[#F0EAFE] px-3 py-1 text-xs font-extrabold text-[#7955E8] dark:bg-white/10 dark:text-[#C7F36B]">
                {bookingsOnMyOffers.length} Total
              </span>
            </div>

            {bookingsOnMyOffers.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-[#252039]/15 bg-[#F8F7FC] p-10 text-center dark:border-white/10 dark:bg-[#130E24]">
                <Clock className="mx-auto h-8 w-8 text-[#7955E8] dark:text-[#C7F36B]" />
                <h3 className="mt-3 text-sm font-extrabold text-[#252039] dark:text-white">
                  No bookings on {currentMember.name}&apos;s offers yet
                </h3>
                <p className="mt-1 text-xs text-[#77738A] dark:text-slate-400">
                  Publish a new skill offer on the right, or switch to another demo student to book
                  one of your slots!
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3.5">
                {bookingsOnMyOffers.map((b) => {
                  const hasStarted = new Date(b.startTime).getTime() <= nowMs;

                  return (
                    <div
                      key={b.id}
                      data-testid={`mentor-booking-${b.id}`}
                      className="rounded-2xl border border-[#252039]/8 bg-[#F8F7FC] p-4 dark:border-white/10 dark:bg-[#151029]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-extrabold text-[#33205D] shadow-sm dark:bg-white/10 dark:text-[#C7F36B]">
                            {b.id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              b.status === 'Booked'
                                ? 'bg-[#F0EAFE] text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#C7F36B]'
                                : b.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                            }`}
                          >
                            {b.status}
                          </span>
                          <CreditChip credits={b.creditCost} size="sm" />
                        </div>

                        <span className="text-xs font-bold text-[#7955E8] dark:text-[#C7F36B]">
                          {formatRelativeFromNow(b.startTime)}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-base font-extrabold text-[#252039] dark:text-white">
                        {b.offerTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#77738A] dark:text-slate-300">
                        Learner: <strong className="text-[#252039] dark:text-white">{b.learnerName}</strong> ·{' '}
                        {formatSlotRange(b.startTime, b.endTime)}
                      </p>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#252039]/8 pt-3 dark:border-white/10">
                        {b.status === 'Booked' ? (
                          <>
                            <span className="text-[11px] font-semibold text-[#77738A] dark:text-slate-400">
                              {hasStarted
                                ? 'Session has started — ready to complete & claim credits!'
                                : 'Cannot complete until scheduled start time'}
                            </span>
                            <button
                              type="button"
                              onClick={() => completeSession(b.id)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                                hasStarted
                                  ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                                  : 'border border-[#252039]/15 bg-white text-[#77738A] hover:border-[#FF806B] dark:border-white/15 dark:bg-white/5 dark:text-slate-300'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Completed (+{b.creditCost} Cr)
                            </button>
                          </>
                        ) : b.status === 'Completed' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-[#C7F36B]">
                            <CheckCircle2 className="h-4 w-4" />
                            Completed · +{b.creditCost} credits added to your wallet
                            {b.rating ? ` · Rated ${b.rating}★` : ''}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                            Cancelled by learner (cannot be marked Completed)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Your Active Offers Summary */}
          <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
              Your Published Skill Offers ({myOffers.length})
            </h2>
            <div className="mt-4 space-y-3">
              {myOffers.map((o) => {
                const avg = getOfferAverageRating(o);
                const openCount = getOfferOpenSlots(o).length;
                return (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F7FC] p-4 dark:bg-[#151029]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <CategoryPill category={o.category} />
                        <LevelBadge level={o.level} />
                      </div>
                      <p className="mt-2 text-sm font-extrabold text-[#252039] dark:text-white">
                        {o.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#77738A] dark:text-slate-400">
                        {o.duration} mins · {o.creditCost} {o.creditCost === 1 ? 'credit' : 'credits'} ·{' '}
                        {openCount > 0 ? `${openCount} open ${openCount === 1 ? 'slot' : 'slots'}` : 'Fully Booked'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-extrabold text-amber-500">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {avg > 0 ? avg.toFixed(1) : 'New'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CREATE NEW SKILL OFFER FORM */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleCreateOffer}
            noValidate
            className="rounded-3xl border border-[#7955E8]/25 bg-white p-6 shadow-elevated dark:border-white/15 dark:bg-[#1E1736]"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0EAFE] text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#C7F36B]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-[#252039] dark:text-white">
                  Create a Skill Offer
                </h2>
                <p className="text-xs text-[#77738A] dark:text-slate-400">
                  Publishing as <strong>{currentMember.name}</strong>
                </p>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-[#FF806B] bg-[#FFF0ED] p-3.5 text-xs font-bold text-[#B93824] dark:bg-[#FF806B]/15 dark:text-[#FFB2A5]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="offer-title"
                  className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                >
                  Skill Offer Title *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  placeholder="e.g. TypeScript Generics & Clean React Hooks"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2.5 text-sm font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                  >
                    Category *
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SkillCategory)}
                    className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3 py-2.5 text-xs font-bold focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                  >
                    Skill Level *
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                    className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3 py-2.5 text-xs font-bold focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-duration"
                    className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                  >
                    Duration *
                  </label>
                  <select
                    id="offer-duration"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                    className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3 py-2.5 text-xs font-bold focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                  >
                    <option value={30}>30 Minutes</option>
                    <option value={60}>60 Minutes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-credits"
                    className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                  >
                    Credit Cost ({APP_CONFIG.MIN_SESSION_CREDITS}–{APP_CONFIG.MAX_SESSION_CREDITS}) *
                  </label>
                  <input
                    id="offer-credits"
                    type="number"
                    min={APP_CONFIG.MIN_SESSION_CREDITS}
                    max={APP_CONFIG.MAX_SESSION_CREDITS}
                    value={creditCost}
                    onChange={(e) => setCreditCost(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2.5 text-xs font-extrabold focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="offer-description"
                  className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                >
                  Session Overview (optional)
                </label>
                <textarea
                  id="offer-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What will learners build or master during this session?"
                  className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] p-3 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="offer-tags"
                  className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                >
                  Skill Tags (comma-separated)
                </label>
                <input
                  id="offer-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. TypeScript, Hooks, Architecture"
                  className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                />
              </div>

              {/* Time Slots Builder */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#252039] dark:text-slate-200">
                    Available Time Slots (At least 1 future slot) *
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSlotField}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7955E8] hover:underline dark:text-[#C7F36B]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Slot
                  </button>
                </div>

                {slots.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-dashed border-[#FF806B]/60 bg-[#FFF0ED] p-3 text-xs font-semibold text-[#B93824]">
                    No time slots added. Submitting without a slot will be rejected.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {slots.map((slotVal, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="datetime-local"
                          aria-label={`Time slot ${idx + 1}`}
                          value={slotVal}
                          onChange={(e) => handleSlotChange(idx, e.target.value)}
                          className="w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3 py-2 text-xs font-semibold focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSlotField(idx)}
                          aria-label={`Remove slot ${idx + 1}`}
                          className="rounded-xl p-2 text-[#77738A] hover:bg-[#FFF0ED] hover:text-[#FF806B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#7955E8] py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:bg-[#6340D4]"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Publish Skill Offer</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

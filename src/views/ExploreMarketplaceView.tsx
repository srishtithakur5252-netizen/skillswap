import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Lock,
  Search,
  Sparkles,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import { useSkillSwap } from '../context/SkillSwapContext';
import {
  doIntervalsOverlap,
  getOfferAverageRating,
  getOfferOpenSlots,
} from '../lib/engine';
import { formatRelativeFromNow, formatSlotDate, formatSlotTime } from '../lib/format';
import { Booking, SkillCategory, SkillLevel, SkillOffer } from '../types';
import { CategoryPill, CreditChip, LevelBadge, MemberAvatar } from '../components/BrandPrimitives';

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Programming',
  'Design & UI/UX',
  'Data & AI',
  'Communication',
  'Creative Media',
  'Music & Languages',
  'Product & Career',
];

const LEVELS: ('All' | SkillLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

type SortOption = 'recommended' | 'credits-asc' | 'credits-desc' | 'rating-desc';

interface ExploreMarketplaceViewProps {
  preselectedOfferId?: string | null;
  onClearPreselected?: () => void;
  onGoToSessions?: () => void;
}

export const ExploreMarketplaceView: React.FC<ExploreMarketplaceViewProps> = ({
  preselectedOfferId,
  onClearPreselected,
  onGoToSessions,
}) => {
  const { state, currentMember, currentBalance, activeBookingsCount, bookSlot } = useSkillSwap();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [chosenSlotId, setChosenSlotId] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (preselectedOfferId) {
      const exists = state.offers.find((o) => o.id === preselectedOfferId);
      if (exists) {
        setSelectedOfferId(exists.id);
        const firstOpen = getOfferOpenSlots(exists)[0];
        setChosenSlotId(firstOpen ? firstOpen.id : null);
        setBookingError(null);
        setConfirmedBooking(null);
      }
      onClearPreselected?.();
    }
  }, [preselectedOfferId, state.offers, onClearPreselected]);

  // Personalized recommendations based on categories the member has booked before or wants to learn
  const bookedCategories = useMemo(() => {
    const cats = new Set<SkillCategory>();
    state.bookings
      .filter((b) => b.learnerId === currentMember.id)
      .forEach((b) => cats.add(b.category));
    return cats;
  }, [state.bookings, currentMember.id]);

  const recommendedOffers = useMemo(() => {
    return state.offers
      .filter((o) => o.mentorId !== currentMember.id && getOfferOpenSlots(o).length > 0)
      .filter(
        (o) =>
          bookedCategories.has(o.category) ||
          currentMember.wantsToLearnTags.some(
            (w) =>
              o.title.toLowerCase().includes(w.toLowerCase().split(' ')[0]) ||
              o.tags.some((t) => w.toLowerCase().includes(t.toLowerCase()))
          )
      )
      .slice(0, 3);
  }, [state.offers, currentMember, bookedCategories]);

  // Combined Search + Category Filter + Level Filter + Sorting
  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return state.offers
      .filter((offer) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) {
          return false;
        }
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) {
          return false;
        }
        if (q.length > 0) {
          const matchesTitle = offer.title.toLowerCase().includes(q);
          const matchesMentor = offer.mentorName.toLowerCase().includes(q);
          const matchesTags = offer.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchesTitle && !matchesMentor && !matchesTags) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'credits-asc') return a.creditCost - b.creditCost;
        if (sortBy === 'credits-desc') return b.creditCost - a.creditCost;
        if (sortBy === 'rating-desc') {
          return getOfferAverageRating(b) - getOfferAverageRating(a);
        }
        // Default: open offers first, then highest rating
        const aOpen = getOfferOpenSlots(a).length > 0 ? 1 : 0;
        const bOpen = getOfferOpenSlots(b).length > 0 ? 1 : 0;
        if (bOpen !== aOpen) return bOpen - aOpen;
        return getOfferAverageRating(b) - getOfferAverageRating(a);
      });
  }, [state.offers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const activeModalOffer: SkillOffer | null = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) ?? null,
    [state.offers, selectedOfferId]
  );

  // Close open booking modal cleanly whenever the user switches demo members
  useEffect(() => {
    setSelectedOfferId(null);
    setConfirmedBooking(null);
    setBookingError(null);
  }, [currentMember.id]);

  const openOfferModal = (offer: SkillOffer) => {
    setSelectedOfferId(offer.id);
    const firstOpen = getOfferOpenSlots(offer)[0];
    setChosenSlotId(firstOpen ? firstOpen.id : offer.slots[0]?.id ?? null);
    setBookingError(null);
    setConfirmedBooking(null);
  };

  const handleConfirmBooking = () => {
    if (!activeModalOffer) return;
    if (!chosenSlotId) {
      setBookingError('Please select a time slot to book.');
      return;
    }
    const res = bookSlot(activeModalOffer.id, chosenSlotId);
    if (res.ok && res.data) {
      setBookingError(null);
      setConfirmedBooking(res.data);
    } else {
      setBookingError(res.message);
    }
  };

  // Active sessions of current member to highlight any time-overlapping slots visually in modal
  const myActiveSessions = useMemo(
    () =>
      state.bookings.filter(
        (b) =>
          b.status === 'Booked' &&
          (b.learnerId === currentMember.id || b.mentorId === currentMember.id)
      ),
    [state.bookings, currentMember.id]
  );

  return (
    <div className="space-y-7">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#33205D] p-6 text-white shadow-elevated sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#C7F36B]">
            <Sparkles className="h-3.5 w-3.5" /> Peer Skill Marketplace
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Explore {state.offers.length} student-led skill sessions
          </h1>
          <p className="mt-1 text-sm text-white/75">
            Every slot is 1-on-1 over the next 7 days. Credits deduct immediately on booking and
            reconcile to your wallet ledger.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">
              {currentMember.name}&apos;s Purchasing Power
            </p>
            <p className="text-xl font-extrabold text-[#C7F36B]">
              {currentBalance} Credits · {APP_CONFIG.MAX_ACTIVE_BOOKINGS - activeBookingsCount} Booking Slots Free
            </p>
          </div>
        </div>
      </div>

      {/* Optional Enhancement: Smart Recommendations Strip */}
      {recommendedOffers.length > 0 &&
        searchQuery === '' &&
        selectedCategory === 'All' &&
        selectedLevel === 'All' && (
          <div className="rounded-3xl border border-[#7955E8]/20 bg-[#F0EAFE]/65 p-5 dark:border-[#7955E8]/30 dark:bg-[#1E1736]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#7955E8] dark:text-[#C7F36B]" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#33205D] dark:text-[#C7F36B]">
                  Recommended for {currentMember.name.split(' ')[0]} (Based on your learning history & goals)
                </h2>
              </div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {recommendedOffers.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => openOfferModal(rec)}
                  className="flex items-center justify-between rounded-2xl bg-white p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:ring-1 hover:ring-[#7955E8] dark:bg-[#151029]"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-extrabold text-[#252039] dark:text-white">
                      {rec.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#77738A] dark:text-slate-400">
                      by {rec.mentorName} · {rec.duration}m
                    </p>
                  </div>
                  <CreditChip credits={rec.creditCost} size="sm" />
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Search, Category Filter, Level Filter & Sort Controls */}
      <div className="rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
        <div className="grid gap-4 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77738A]" />
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title, tag, or mentor name..."
              className="w-full rounded-2xl border border-[#252039]/12 bg-[#F8F7FC] py-2.5 pl-10 pr-9 text-sm font-medium text-[#252039] placeholder-[#77738A] focus:border-[#7955E8] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77738A] hover:text-[#252039]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Level Filter */}
          <div className="md:col-span-3">
            <label htmlFor="level-filter" className="sr-only">
              Filter by Skill Level
            </label>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77738A]" />
              <select
                id="level-filter"
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
                className="w-full appearance-none rounded-2xl border border-[#252039]/12 bg-[#F8F7FC] py-2.5 pl-10 pr-8 text-sm font-bold text-[#252039] focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl === 'All' ? 'All Skill Levels' : `Level: ${lvl}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort By */}
          <div className="md:col-span-4">
            <label htmlFor="sort-offers" className="sr-only">
              Sort Skill Offers
            </label>
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77738A]" />
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full appearance-none rounded-2xl border border-[#252039]/12 bg-[#F8F7FC] py-2.5 pl-10 pr-8 text-sm font-bold text-[#252039] focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
              >
                <option value="recommended">Sort: Featured & Available</option>
                <option value="rating-desc">Sort: Highest Rating First</option>
                <option value="credits-asc">Sort: Credit Cost (Low → High)</option>
                <option value="credits-desc">Sort: Credit Cost (High → Low)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#7955E8] text-white shadow-sm'
                    : 'bg-[#F8F7FC] text-[#77738A] hover:bg-[#F0EAFE] hover:text-[#33205D] dark:bg-[#130E24] dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count Summary */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-bold text-[#77738A] dark:text-slate-400">
          Showing <span className="text-[#252039] dark:text-white">{filteredOffers.length}</span> of{' '}
          {state.offers.length} skill offers
        </p>
        {(searchQuery ||
          selectedCategory !== 'All' ||
          selectedLevel !== 'All' ||
          sortBy !== 'recommended') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedLevel('All');
              setSortBy('recommended');
            }}
            className="text-xs font-extrabold text-[#7955E8] hover:underline dark:text-[#C7F36B]"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#7955E8]/35 bg-white p-12 text-center dark:bg-[#1E1736]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EAFE] text-[#7955E8] dark:bg-white/10 dark:text-[#C7F36B]">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-[#252039] dark:text-white">
            No matching skill offers found
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#77738A] dark:text-slate-300">
            Try clearing your search query or broadening your category and skill level filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedLevel('All');
            }}
            className="mt-5 rounded-xl bg-[#7955E8] px-5 py-2.5 text-xs font-extrabold text-white shadow-glow"
          >
            Show All {state.offers.length} Offers
          </button>
        </div>
      ) : (
        /* Skill Offers Grid */
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => {
            const openSlots = getOfferOpenSlots(offer);
            const isFullyBooked = openSlots.length === 0;
            const isOwnOffer = offer.mentorId === currentMember.id;
            const avgRating = getOfferAverageRating(offer);
            const mentor = state.members.find((m) => m.id === offer.mentorId);

            return (
              <article
                key={offer.id}
                data-testid={`offer-card-${offer.id}`}
                className={`group flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-soft transition duration-300 dark:bg-[#1E1736] ${
                  isFullyBooked
                    ? 'border-[#252039]/10 opacity-90 dark:border-white/10'
                    : 'border-[#252039]/8 hover:-translate-y-1 hover:border-[#7955E8]/45 hover:shadow-elevated dark:border-white/10'
                }`}
              >
                <div>
                  {/* Top Row: Category & Credit Cost */}
                  <div className="flex items-center justify-between gap-2">
                    <CategoryPill category={offer.category} />
                    <CreditChip credits={offer.creditCost} size="sm" />
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="mt-4 text-lg font-extrabold leading-snug text-[#252039] dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#77738A] dark:text-slate-300">
                    {offer.description}
                  </p>

                  {/* Metadata Badges: Level, Duration, Average Rating, Open Slots */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <LevelBadge level={offer.level} />

                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7FC] px-2.5 py-0.5 text-xs font-bold text-[#77738A] dark:bg-white/5 dark:text-slate-300">
                      <Clock className="h-3.5 w-3.5" />
                      {offer.duration} mins
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7FC] px-2.5 py-0.5 text-xs font-extrabold text-[#252039] dark:bg-white/5 dark:text-white">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {avgRating > 0 ? `${avgRating.toFixed(1)} (${offer.ratings.length})` : 'New'}
                    </span>
                  </div>

                  {/* Open Slots Preview Pill */}
                  <div className="mt-4">
                    {isFullyBooked ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                        <Lock className="h-3.5 w-3.5" />
                        Fully Booked · 0 open slots
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <Calendar className="h-3.5 w-3.5" />
                        {openSlots.length} open {openSlots.length === 1 ? 'slot' : 'slots'} · Next:{' '}
                        {formatSlotDate(openSlots[0].startTime)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Mentor Footer + Action Button */}
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#252039]/8 pt-4 dark:border-white/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {mentor && <MemberAvatar member={mentor} size="sm" />}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-[#252039] dark:text-white">
                        {offer.mentorName}
                      </p>
                      <p className="truncate text-[11px] text-[#77738A] dark:text-slate-400">
                        {isOwnOffer ? 'Your Offer' : mentor?.major ?? 'Campus Mentor'}
                      </p>
                    </div>
                  </div>

                  {isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="cursor-not-allowed rounded-xl bg-slate-100 px-4 py-2 text-xs font-extrabold text-slate-400 dark:bg-white/5 dark:text-slate-500"
                    >
                      Fully Booked
                    </button>
                  ) : isOwnOffer ? (
                    <button
                      type="button"
                      onClick={() => openOfferModal(offer)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2 text-xs font-extrabold text-[#77738A] transition hover:border-[#FF806B] hover:text-[#252039] dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Your Offer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openOfferModal(offer)}
                      className="rounded-xl bg-[#7955E8] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#6340D4] group-hover:shadow-glow"
                    >
                      Book Slot
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SESSION BOOKING DRAWER / MODAL */}
      {activeModalOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#252039]/60 backdrop-blur-sm"
            onClick={() => setSelectedOfferId(null)}
          />

          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#252039]/10 bg-white p-6 shadow-elevated sm:p-8 dark:border-white/15 dark:bg-[#1E1736]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryPill category={activeModalOffer.category} />
                  <LevelBadge level={activeModalOffer.level} />
                  <CreditChip credits={activeModalOffer.creditCost} size="sm" />
                </div>
                <h2 className="mt-3 text-2xl font-extrabold text-[#252039] dark:text-white">
                  {activeModalOffer.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#77738A] dark:text-slate-300">
                  Mentored by <strong className="text-[#252039] dark:text-white">{activeModalOffer.mentorName}</strong> ·{' '}
                  {activeModalOffer.duration} minutes · 1-on-1 live peer exchange
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfferId(null)}
                aria-label="Close booking modal"
                className="rounded-xl p-2 text-[#77738A] hover:bg-[#F0EAFE] hover:text-[#252039]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmedBooking ? (
              /* BOOKING CONFIRMATION STATE WITH UNIQUE BOOKING ID */
              <div className="mt-6 rounded-3xl border border-emerald-200 bg-emerald-50/75 p-6 text-center dark:border-[#C7F36B]/40 dark:bg-[#152420]">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-[#C7F36B] dark:text-[#252039]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <p className="mt-3 text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-[#C7F36B]">
                  Session Confirmed
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#252039] dark:text-white">
                  Booking ID:{' '}
                  <span className="font-mono text-[#7955E8] dark:text-[#C7F36B]">
                    {confirmedBooking.id}
                  </span>
                </h3>
                <p className="mt-2 text-xs text-[#77738A] dark:text-slate-300">
                  {formatSlotDate(confirmedBooking.startTime)} at{' '}
                  {formatSlotTime(confirmedBooking.startTime)} –{' '}
                  {formatSlotTime(confirmedBooking.endTime)} with {confirmedBooking.mentorName}
                </p>

                <div className="mx-auto mt-4 inline-flex items-center gap-3 rounded-2xl bg-white px-4 py-2.5 text-xs font-bold shadow-sm dark:bg-[#1E1736]">
                  <span>Deducted: -{confirmedBooking.creditCost} Cr</span>
                  <span>·</span>
                  <span className="text-[#7955E8] dark:text-[#C7F36B]">
                    New Wallet Balance: {currentBalance} Cr
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {onGoToSessions && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOfferId(null);
                        onGoToSessions();
                      }}
                      className="rounded-xl bg-[#33205D] px-5 py-2.5 text-xs font-extrabold text-white shadow-glow hover:bg-[#462d7d]"
                    >
                      View in My Sessions
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedOfferId(null)}
                    className="rounded-xl border border-[#252039]/15 bg-white px-5 py-2.5 text-xs font-extrabold text-[#252039] dark:border-white/15 dark:bg-white/10 dark:text-white"
                  >
                    Continue Exploring
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Description & What You'll Learn */}
                <div className="mt-5 rounded-2xl bg-[#F8F7FC] p-4 dark:bg-[#151029]">
                  <p className="text-xs leading-relaxed text-[#252039] dark:text-slate-200">
                    {activeModalOffer.description}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {activeModalOffer.outcomes.map((out) => (
                      <li
                        key={out}
                        className="flex items-center gap-2 text-xs text-[#77738A] dark:text-slate-300"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#7955E8] dark:text-[#C7F36B]" />
                        <span>{out}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Self-booking warning banner */}
                {activeModalOffer.mentorId === currentMember.id && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      This is your own mentor offer ({currentMember.name}). Self-booking is blocked —
                      switch to another demo student in the top-right switcher to book this offer!
                    </span>
                  </div>
                )}

                {/* Slot Picker */}
                <div className="mt-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#252039] dark:text-white">
                      Select a 1-on-1 Time Slot (Next 7 Days)
                    </h3>
                    <span className="text-xs font-semibold text-[#77738A] dark:text-slate-400">
                      Each slot takes 1 learner only
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {activeModalOffer.slots.map((slot) => {
                      const isTaken = slot.bookedByBookingId !== null;
                      const isPast = new Date(slot.startTime).getTime() <= Date.now();
                      const overlappingSession = myActiveSessions.find((b) =>
                        doIntervalsOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
                      );
                      const isSelected = chosenSlotId === slot.id;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setChosenSlotId(slot.id);
                            setBookingError(null);
                          }}
                          className={`flex flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition ${
                            isSelected
                              ? 'border-[#7955E8] bg-[#F0EAFE]/80 ring-2 ring-[#7955E8]/40 dark:border-[#C7F36B] dark:bg-[#7955E8]/25'
                              : isTaken || isPast
                              ? 'border-[#252039]/10 bg-slate-50 opacity-70 dark:border-white/10 dark:bg-white/5'
                              : 'border-[#252039]/12 bg-white hover:border-[#7955E8] dark:border-white/15 dark:bg-[#151029]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="text-xs font-extrabold text-[#252039] dark:text-white">
                              {formatSlotDate(slot.startTime)}
                            </span>
                            {isTaken ? (
                              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                                Taken
                              </span>
                            ) : isPast ? (
                              <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
                                Past
                              </span>
                            ) : overlappingSession ? (
                              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                                Time Clash
                              </span>
                            ) : (
                              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                                Open
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs font-semibold text-[#77738A] dark:text-slate-300">
                            {formatSlotTime(slot.startTime)} – {formatSlotTime(slot.endTime)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#7955E8] dark:text-[#C7F36B]">
                            {formatRelativeFromNow(slot.startTime)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Validation Error Box */}
                {bookingError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#FF806B] bg-[#FFF0ED] p-3.5 text-xs font-bold text-[#B93824] dark:border-[#FF806B]/60 dark:bg-[#FF806B]/15 dark:text-[#FFB2A5]"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* Recent Peer Reviews */}
                {activeModalOffer.ratings.length > 0 && (
                  <div className="mt-6 border-t border-[#252039]/8 pt-4 dark:border-white/10">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
                      Student Reviews ({activeModalOffer.ratings.length})
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {activeModalOffer.ratings.slice(0, 2).map((r) => (
                        <div
                          key={r.id}
                          className="rounded-xl bg-[#F8F7FC] px-3.5 py-2.5 text-xs dark:bg-[#151029]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#252039] dark:text-white">
                              {r.learnerName}
                            </span>
                            <span className="inline-flex items-center gap-0.5 font-extrabold text-amber-500">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {r.score}/5
                            </span>
                          </div>
                          {r.comment && (
                            <p className="mt-1 text-[#77738A] dark:text-slate-300">“{r.comment}”</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Wallet Reconciliation Summary & Submit */}
                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#252039]/10 pt-5 sm:flex-row sm:items-center dark:border-white/10">
                  <div className="text-xs">
                    <p className="text-[#77738A] dark:text-slate-400">
                      Wallet Balance: <strong className="text-[#252039] dark:text-white">{currentBalance} Cr</strong>{' '}
                      → After Booking:{' '}
                      <strong
                        className={
                          currentBalance - activeModalOffer.creditCost < 0
                            ? 'text-[#FF806B]'
                            : 'text-[#7955E8] dark:text-[#C7F36B]'
                        }
                      >
                        {currentBalance - activeModalOffer.creditCost} Cr
                      </strong>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#77738A] dark:text-slate-400">
                      100% refund if cancelled ≥ 2h before start · 50% (rounded down) under 2h
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedOfferId(null)}
                      className="rounded-xl px-4 py-2.5 text-xs font-bold text-[#77738A] hover:bg-[#F8F7FC]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmBooking}
                      disabled={getOfferOpenSlots(activeModalOffer).length === 0}
                      className="rounded-xl bg-[#7955E8] px-6 py-3 text-xs font-extrabold text-white shadow-glow transition hover:bg-[#6340D4] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Confirm & Spend {activeModalOffer.creditCost}{' '}
                      {activeModalOffer.creditCost === 1 ? 'Credit' : 'Credits'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Fingerprint,
  Layers,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getOfferAverageRating, getOfferOpenSlots } from '../lib/engine';
import { BrandLogo, CategoryPill, CreditChip, LevelBadge, MemberAvatar } from '../components/BrandPrimitives';

interface LandingPageProps {
  onEnterApp: (initialTab?: string, preselectOfferId?: string) => void;
}

const AnimatedCounter: React.FC<{ target: number; suffix?: string }> = ({ target, suffix = '' }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let frame = 0;
    const totalFrames = 28;
    const timer = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        setVal(target);
        window.clearInterval(timer);
      } else {
        const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
        setVal(Math.round(target * progress));
      }
    }, 24);
    return () => window.clearInterval(timer);
  }, [target]);

  return (
    <span>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { state, currentMember, currentBalance, darkMode, toggleDarkMode } = useSkillSwap();

  const featuredOffers = state.offers.slice(0, 6);
  const totalOpenSlots = state.offers.reduce((acc, o) => acc + getOfferOpenSlots(o).length, 0);

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#252039] transition-colors dark:bg-[#130E24] dark:text-white">
      {/* PROMINENT ROLL NUMBER TOP ANNOUNCEMENT RIBBON */}
      <div className="border-b border-[#33205D]/15 bg-[#33205D] px-4 py-2.5 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C7F36B] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#252039]">
              <Fingerprint className="h-3.5 w-3.5" />
              Official Submission
            </span>
            <span className="font-mono font-bold tracking-wide text-[#C7F36B]">
              ROLL NUMBER: {APP_CONFIG.ROLL_NUMBER}
            </span>
          </div>
          <div className="hidden items-center gap-2 text-xs text-white/80 md:flex">
            <span>Zero-login demo ready · Active member:</span>
            <span className="font-bold text-white">
              {currentMember.name} ({currentBalance} Credits)
            </span>
          </div>
        </div>
      </div>

      {/* 1. NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-[#252039]/8 bg-[#F8F7FC]/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#130E24]/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#77738A] dark:text-slate-300 md:flex">
            <a href="#featured-skills" className="transition hover:text-[#7955E8] dark:hover:text-[#C7F36B]">
              Featured Skills
            </a>
            <a href="#how-it-works" className="transition hover:text-[#7955E8] dark:hover:text-[#C7F36B]">
              How It Works
            </a>
            <a href="#mentors" className="transition hover:text-[#7955E8] dark:hover:text-[#C7F36B]">
              Mentors
            </a>
            <a href="#why-skillswap" className="transition hover:text-[#7955E8] dark:hover:text-[#C7F36B]">
              Why SkillSwap?
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle color theme"
              className=" inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#252039]/10 bg-white text-[#252039] transition hover:border-[#7955E8] dark:border-white/15 dark:bg-[#1E1736] dark:text-white"
            >
              {darkMode ? <Sun className="h-4 w-4 text-[#C7F36B]" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('explore')}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#7955E8] px-5 py-2.5 text-sm font-bold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-[#6340D4] active:translate-y-0"
            >
              <span>Launch Platform</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden bg-editorial-grid pt-10 pb-20 sm:pt-16 lg:pt-20 lg:pb-28">
        {/* Soft ambient decorative shapes */}
        <div className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-[#7955E8]/12 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-32 h-72 w-72 rounded-full bg-[#FF806B]/12 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-64 rounded-full bg-[#C7F36B]/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          {/* Left Editorial Column */}
          <div className="relative z-10 lg:col-span-6">
            {/* Prominent Roll Number Pill inside Hero */}
            <div className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-[#7955E8]/25 bg-white px-3.5 py-1.5 shadow-soft dark:border-[#C7F36B]/30 dark:bg-[#1E1736]">
              <span className="h-2 w-2 rounded-full bg-[#7955E8] dark:bg-[#C7F36B]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#33205D] dark:text-[#C7F36B]">
                ROLL NUMBER: {APP_CONFIG.ROLL_NUMBER}
              </span>
              <span className="text-xs text-[#77738A] dark:text-slate-400">· Peer Time-Credit Ecosystem</span>
            </div>

            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.22em] text-[#7955E8] dark:text-[#C7F36B]">
              {APP_CONFIG.TAGLINE}
            </p>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#252039] dark:text-white sm:text-5xl lg:text-[3.55rem]">
              Don&apos;t just learn skills.{' '}
              <span className="relative inline-block">
                <span className="relative z-10 text-[#7955E8] dark:text-[#C7F36B]">Exchange them.</span>
                <span className="absolute -bottom-1 left-0 right-0 -z-0 h-3.5 -rotate-1 rounded-full bg-[#C7F36B]/70 dark:bg-[#7955E8]/50" />
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#77738A] dark:text-slate-300 sm:text-lg">
              Your classmates know what you want to learn. You know what someone else wants to
              master. SkillSwap brings you together — powered by honest time credits instead of
              money.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onEnterApp('explore')}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-[#7955E8] px-7 py-4 text-base font-extrabold text-white shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-[#6340D4]"
              >
                <Compass className="h-5 w-5 text-[#C7F36B]" />
                <span>Explore Skills</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#252039]/15 bg-white px-6 py-4 text-base font-bold text-[#252039] shadow-soft transition hover:border-[#7955E8] hover:text-[#7955E8] dark:border-white/15 dark:bg-[#1E1736] dark:text-white dark:hover:border-[#C7F36B]"
              >
                <span>How It Works</span>
              </a>
            </div>

            {/* Trust micro-bar */}
            <div className="mt-9 flex flex-wrap items-center gap-6 border-t border-[#252039]/10 pt-6 text-xs font-semibold text-[#77738A] dark:border-white/10 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F0EAFE] text-[#7955E8] dark:bg-[#7955E8]/20 dark:text-[#C7F36B]">
                  <Wallet className="h-3.5 w-3.5" />
                </span>
                <span>10 Free Credits on Join</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFF0ED] text-[#FF806B] dark:bg-[#FF806B]/20">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <span>2-Hour Fair Refund Rule</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#ECFCCB] text-[#3F6212] dark:bg-[#C7F36B]/20 dark:text-[#C7F36B]">
                  <RefreshCw className="h-3.5 w-3.5" />
                </span>
                <span>100% Reconciled Ledger</span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Composition: Interconnected Skill Exchange Graph */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* SVG Interconnecting Curved Knowledge Paths */}
              <svg
                viewBox="0 0 500 440"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
                fill="none"
              >
                <path
                  d="M115 110 C 240 60, 290 150, 390 115"
                  stroke="#7955E8"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                />
                <path
                  d="M120 320 C 230 370, 310 280, 395 315"
                  stroke="#FF806B"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                />
                <path
                  d="M250 95 L 250 345"
                  stroke="#33205D"
                  strokeOpacity="0.18"
                  strokeWidth="2"
                />
              </svg>

              {/* Main Stage Container */}
              <div className="relative grid gap-4 sm:grid-cols-2">
                {/* Card 1: Mentor Teaching Java */}
                <div className="animate-float rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-elevated dark:border-white/10 dark:bg-[#1E1736]">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F0EAFE] px-2.5 py-1 text-[11px] font-extrabold text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#D9CEFF]">
                      TEACHING · 60m
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C7F36B] px-2.5 py-0.5 text-xs font-extrabold text-[#252039]">
                      +3 Credits
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-base font-extrabold text-[#252039] dark:text-white">
                    Java OOP & Clean Backend
                  </h3>
                  <p className="mt-1 text-xs text-[#77738A] dark:text-slate-400">
                    Generics, Streams & REST Architecture
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#252039]/8 pt-3.5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar member={state.members[0]} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-[#252039] dark:text-white">Aarav Mehta</p>
                        <p className="text-[11px] text-[#77738A] dark:text-slate-400">CS · 3rd Year</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>5.0</span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Floating Credit Exchange Hub */}
                <div className="flex flex-col justify-between rounded-3xl bg-[#33205D] p-5 text-white shadow-elevated sm:translate-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#C7F36B]">
                      Time-Credit Engine
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
                      <Zap className="h-4 w-4 text-[#C7F36B]" />
                    </span>
                  </div>

                  <div className="my-4">
                    <p className="text-xs text-white/70">1 Hour Taught Equals</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-[#C7F36B]">1 Hour</span>
                      <span className="text-sm font-bold text-white/90">Learned</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/75">
                      Zero tuition fees. Every booking, refund & mentor payout reconciled on an
                      immutable campus ledger.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {['Figma UI', 'Python AI', 'Pitching', 'DaVinci'].map((badge) => (
                      <span
                        key={badge}
                        className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/90"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card 3: Wallet Snapshot */}
                <div className="rounded-3xl border border-[#FF806B]/30 bg-[#FFF0ED] p-5 shadow-soft dark:border-[#FF806B]/30 dark:bg-[#2A1B2E]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#B93824] dark:text-[#FF9E8E]">
                      Live Campus Swap
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#33205D] shadow-sm">
                      SWP-LIVE01
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <MemberAvatar member={state.members[0]} size="sm" />
                      <MemberAvatar member={state.members[1]} size="sm" />
                    </div>
                    <div className="text-xs">
                      <p className="font-bold text-[#252039] dark:text-white">
                        Aarav ⇄ Maya Lin
                      </p>
                      <p className="text-[#77738A] dark:text-slate-300">
                        Java OOP swapped for Figma Auto-Layout
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card 4: Learner Unlocking Design */}
                <div className="animate-float-delayed rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-elevated sm:translate-y-6 dark:border-white/10 dark:bg-[#1E1736]">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#FFF0ED] px-2.5 py-1 text-[11px] font-extrabold text-[#D8533E] dark:bg-[#FF806B]/20 dark:text-[#FFA596]">
                      LEARNING · 60m
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#33205D] px-2.5 py-0.5 text-xs font-extrabold text-white dark:bg-[#7955E8]">
                      -3 Credits
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-base font-extrabold text-[#252039] dark:text-white">
                    Figma Auto-Layout & UI Systems
                  </h3>
                  <p className="mt-1 text-xs text-[#77738A] dark:text-slate-400">
                    Component tokens & responsive frames
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#252039]/8 pt-3.5 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar member={state.members[1]} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-[#252039] dark:text-white">Maya Lin</p>
                        <p className="text-[11px] text-[#77738A] dark:text-slate-400">B.Des · 4th Year</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnterApp('explore', 'ofr-figma-systems')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#F0EAFE] px-2.5 py-1 text-xs font-bold text-[#7955E8] transition hover:bg-[#7955E8] hover:text-white dark:bg-white/10 dark:text-[#C7F36B]"
                    >
                      Book <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PLATFORM STATISTICS */}
      <section className="border-y border-[#252039]/8 bg-white py-12 dark:border-white/10 dark:bg-[#19132E]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="rounded-2xl bg-[#F8F7FC] p-5 dark:bg-[#221A3D]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
              Live Skill Offers
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">
              <AnimatedCounter target={state.offers.length} suffix="+" />
            </p>
            <p className="mt-1 text-xs text-[#7955E8] dark:text-[#C7F36B]">Across 7 campus disciplines</p>
          </div>

          <div className="rounded-2xl bg-[#F8F7FC] p-5 dark:bg-[#221A3D]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
              Open Slots This Week
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">
              <AnimatedCounter target={totalOpenSlots} />
            </p>
            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">1-on-1 conflict-checked slots</p>
          </div>

          <div className="rounded-2xl bg-[#F8F7FC] p-5 dark:bg-[#221A3D]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
              Starting Grant
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#7955E8] dark:text-[#C7F36B]">
              <AnimatedCounter target={10} suffix=" Cr" />
            </p>
            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">Every new student member</p>
          </div>

          <div className="rounded-2xl bg-[#F8F7FC] p-5 dark:bg-[#221A3D]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
              Tuition Cost
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#252039] dark:text-white">$0</p>
            <p className="mt-1 text-xs text-emerald-600 dark:text-[#C7F36B]">100% peer time-credit fueled</p>
          </div>
        </div>
      </section>

      {/* 4. FEATURED SKILLS */}
      <section id="featured-skills" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7955E8] dark:text-[#C7F36B]">
                Campus Marketplace Preview
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#252039] dark:text-white sm:text-4xl">
                Skills trading right now on campus
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterApp('explore')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F0EAFE] px-4 py-2.5 text-sm font-bold text-[#33205D] transition hover:bg-[#7955E8] hover:text-white dark:bg-white/10 dark:text-white"
            >
              <span>View all {state.offers.length} offers</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredOffers.map((offer) => {
              const avg = getOfferAverageRating(offer);
              const openCount = getOfferOpenSlots(offer).length;
              const mentor = state.members.find((m) => m.id === offer.mentorId);

              return (
                <div
                  key={offer.id}
                  onClick={() => onEnterApp('explore', offer.id)}
                  className="group flex cursor-pointer flex-col justify-between rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-[#7955E8]/40 hover:shadow-elevated dark:border-white/10 dark:bg-[#1E1736]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <CategoryPill category={offer.category} />
                      <CreditChip credits={offer.creditCost} size="sm" />
                    </div>

                    <h3 className="mt-4 text-lg font-extrabold text-[#252039] transition group-hover:text-[#7955E8] dark:text-white dark:group-hover:text-[#C7F36B]">
                      {offer.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#77738A] dark:text-slate-300">
                      {offer.subtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <LevelBadge level={offer.level} />
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7FC] px-2.5 py-0.5 text-xs font-semibold text-[#77738A] dark:bg-white/5 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5" /> {offer.duration} min
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7FC] px-2.5 py-0.5 text-xs font-semibold text-[#252039] dark:bg-white/5 dark:text-white">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {avg > 0 ? avg.toFixed(1) : 'New'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#252039]/8 pt-4 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                      {mentor && <MemberAvatar member={mentor} size="sm" />}
                      <div>
                        <p className="text-xs font-bold text-[#252039] dark:text-white">
                          {offer.mentorName}
                        </p>
                        <p className="text-[11px] text-[#77738A] dark:text-slate-400">
                          {openCount > 0 ? `${openCount} open slots` : 'Fully Booked'}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0EAFE] text-[#7955E8] transition group-hover:bg-[#7955E8] group-hover:text-white dark:bg-white/10 dark:text-[#C7F36B]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. HOW SKILLSWAP WORKS IN THREE STEPS */}
      <section id="how-it-works" className="bg-[#33205D] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#C7F36B] px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-[#252039]">
              TEACH · EXCHANGE · GROW
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              How SkillSwap works in three honest steps
            </h2>
            <p className="mt-3 text-base text-white/75">
              Every member starts with 10 credits so you can start learning on day one — then keep
              your wallet thriving by teaching what comes naturally to you.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Teach something.',
                desc: 'Publish a 30 or 60-minute offer on Mentor Desk — from Java OOP or SQL window functions to acoustic guitar or pitch coaching.',
                accent: 'bg-[#7955E8]',
                icon: BookOpen,
              },
              {
                step: '02',
                title: 'Earn time credits.',
                desc: 'Once your session starts and you complete it, 1 to 5 time credits move straight into your verified Credit Wallet ledger.',
                accent: 'bg-[#FF806B]',
                icon: Wallet,
              },
              {
                step: '03',
                title: 'Learn something new.',
                desc: 'Spend earned credits on any open slot across campus. Need to cancel? Get a 100% refund ≥ 2 hours before start (or 50% under 2 hours).',
                accent: 'bg-[#C7F36B] text-[#252039]',
                icon: Sparkles,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative flex flex-col justify-between rounded-3xl border border-white/12 bg-white/6 p-7 backdrop-blur-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.accent}`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="font-mono text-2xl font-extrabold text-white/30">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-extrabold">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/75">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FEATURED MENTORS */}
      <section id="mentors" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FF806B]">
                Both Learner & Mentor
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#252039] dark:text-white sm:text-4xl">
                Meet the campus demo members
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#77738A] dark:text-slate-300">
                Switch effortlessly between any of these students inside the dashboard (zero login
                required) to test booking, teaching, wallet ledgers, and reviews from both sides!
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {state.members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-elevated dark:border-white/10 dark:bg-[#1E1736]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <MemberAvatar member={m} size="lg" />
                    <span className="rounded-full bg-[#F0EAFE] px-2.5 py-1 text-[10px] font-extrabold text-[#33205D] dark:bg-white/10 dark:text-[#C7F36B]">
                      {m.year}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[#252039] dark:text-white">
                    {m.name}
                  </h3>
                  <p className="text-xs font-medium text-[#77738A] dark:text-slate-400">{m.major}</p>

                  <div className="mt-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7955E8] dark:text-[#C7F36B]">
                      Teaches
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.teachesTags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-[#F8F7FC] px-2 py-0.5 text-[11px] font-semibold text-[#252039] dark:bg-white/10 dark:text-slate-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF806B]">
                      Learning
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.wantsToLearnTags.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-[#FFF0ED] px-2 py-0.5 text-[11px] font-semibold text-[#B93824] dark:bg-[#FF806B]/15 dark:text-[#FFA596]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY SKILLSWAP? */}
      <section
        id="why-skillswap"
        className="border-t border-[#252039]/8 bg-[#F0EAFE]/60 py-20 dark:border-white/10 dark:bg-[#19132E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7955E8] dark:text-[#C7F36B]">
                Why SkillSwap?
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#252039] dark:text-white sm:text-4xl">
                Built for fairness, accountability, and real learning.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#77738A] dark:text-slate-300">
                Informal campus favours fall apart when schedules clash or nobody tracks reciprocity.
                SkillSwap enforces fair time banking automatically so every hour is respected.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: Layers,
                  title: 'Strict Clash & Cap Guardrails',
                  desc: 'Prevents overlapping sessions, self-bookings, past slots, and caps active bookings at 3 so nobody hoards campus slots.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Escrow-Style Mentor Payouts',
                  desc: 'Credits deduct on booking, sit safely, and reach the mentor only once the session actually starts and is marked Completed.',
                },
                {
                  icon: RefreshCw,
                  title: 'Honest 2-Hour Cancellation Policy',
                  desc: 'Cancel ≥ 2 hours ahead for a 100% credit refund, or < 2 hours for a 50% rounded-down refund — immediately reopening the slot.',
                },
                {
                  icon: Award,
                  title: 'Verified One-Time Peer Ratings',
                  desc: 'Only learners who complete a session can leave a 1–5 rating once, keeping mentor averages authentic.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0EAFE] text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#C7F36B]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-[#252039] dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#77738A] dark:text-slate-300">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#33205D] px-6 py-14 text-center text-white shadow-elevated sm:px-14">
            <div className="pointer-events-none absolute -left-12 -top-12 h-48 w-48 rounded-full bg-[#7955E8]/40 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -right-12 h-56 w-56 rounded-full bg-[#FF806B]/30 blur-2xl" />

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#C7F36B]">
              <Users className="h-3.5 w-3.5" /> No Sign-In Needed · Instant Demo Member Switcher
            </span>

            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to swap your first skill?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/80 sm:text-base">
              Your 10 starting credits are waiting. Browse 14+ live student offers, inspect the
              reconciled ledger, or launch your own mentor offer in under 60 seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onEnterApp('overview')}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#C7F36B] px-7 py-4 text-base font-extrabold text-[#252039] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#d5f889]"
              >
                <span>Enter SkillSwap Dashboard</span>
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onEnterApp('explore')}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-4 text-base font-bold text-white transition hover:bg-white/20"
              >
                <span>Browse Marketplace</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="border-t border-[#252039]/10 bg-white py-10 dark:border-white/10 dark:bg-[#130E24]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden text-xs text-[#77738A] dark:text-slate-400 sm:inline">
              · {APP_CONFIG.TAGLINE}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl border border-[#7955E8]/30 bg-[#F0EAFE] px-3.5 py-1.5 font-mono text-xs font-extrabold text-[#33205D] dark:border-[#C7F36B]/30 dark:bg-[#1E1736] dark:text-[#C7F36B]">
              ROLL NUMBER: {APP_CONFIG.ROLL_NUMBER}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#77738A] dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Persistent Local Ledger
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

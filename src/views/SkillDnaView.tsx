import React, { useMemo } from 'react';
import { ArrowLeftRight, Compass, Dna, Sparkles, Zap } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getOfferOpenSlots } from '../lib/engine';
import { SkillCategory } from '../types';
import { CreditChip, MemberAvatar } from '../components/BrandPrimitives';

const RADAR_AXES: { label: string; category: SkillCategory }[] = [
  { label: 'Code', category: 'Programming' },
  { label: 'UI/UX', category: 'Design & UI/UX' },
  { label: 'Data/AI', category: 'Data & AI' },
  { label: 'Speaking', category: 'Communication' },
  { label: 'Media', category: 'Creative Media' },
  { label: 'Music/Lang', category: 'Music & Languages' },
];

interface SkillDnaViewProps {
  onBookMatch: (offerId: string) => void;
}

export const SkillDnaView: React.FC<SkillDnaViewProps> = ({ onBookMatch }) => {
  const { state, currentMember } = useSkillSwap();

  // Calculate 6-axis Teaching & Learning scores for an expressive SVG Skill Radar
  const radarValues = useMemo(() => {
    return RADAR_AXES.map((axis) => {
      const taughtOffers = state.offers.filter(
        (o) => o.mentorId === currentMember.id && o.category === axis.category
      ).length;
      const taughtBookings = state.bookings.filter(
        (b) => b.mentorId === currentMember.id && b.category === axis.category
      ).length;
      const learnedBookings = state.bookings.filter(
        (b) => b.learnerId === currentMember.id && b.category === axis.category
      ).length;

      const teachScore = Math.min(100, 28 + taughtOffers * 32 + taughtBookings * 18);
      const learnScore = Math.min(100, 25 + learnedBookings * 34);
      return { ...axis, teachScore, learnScore };
    });
  }, [state.offers, state.bookings, currentMember.id]);

  // Build SVG polygon points
  const radarPoints = useMemo(() => {
    const cx = 140;
    const cy = 140;
    const maxR = 98;

    const toCoords = (score: number, idx: number) => {
      const angle = (Math.PI * 2 * idx) / RADAR_AXES.length - Math.PI / 2;
      const r = (score / 100) * maxR;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        labelX: cx + (maxR + 24) * Math.cos(angle),
        labelY: cy + (maxR + 24) * Math.sin(angle),
      };
    };

    const teachPoly = radarValues
      .map((v, i) => {
        const p = toCoords(v.teachScore, i);
        return `${p.x},${p.y}`;
      })
      .join(' ');

    const learnPoly = radarValues
      .map((v, i) => {
        const p = toCoords(v.learnScore, i);
        return `${p.x},${p.y}`;
      })
      .join(' ');

    const axesMeta = radarValues.map((v, i) => ({
      ...v,
      end: toCoords(100, i),
    }));

    return { cx, cy, maxR, teachPoly, learnPoly, axesMeta };
  }, [radarValues]);

  // Direct Mutual Swap Matches: Peers who teach what currentMember wants AND want what currentMember teaches!
  const mutualMatches = useMemo(() => {
    return state.members
      .filter((m) => m.id !== currentMember.id)
      .map((peer) => {
        const peerOpenOffers = state.offers.filter(
          (o) => o.mentorId === peer.id && getOfferOpenSlots(o).length > 0
        );
        return {
          peer,
          topOffer: peerOpenOffers[0] ?? null,
        };
      })
      .filter((item) => item.topOffer !== null);
  }, [state.members, state.offers, currentMember.id]);

  return (
    <div className="space-y-7">
      {/* Identity Header */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft sm:flex-row sm:items-center sm:p-8 dark:border-white/10 dark:bg-[#1E1736]">
        <div className="flex items-center gap-4">
          <MemberAvatar member={currentMember} size="xl" />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EAFE] px-3 py-0.5 text-[11px] font-extrabold text-[#7955E8] dark:bg-white/10 dark:text-[#C7F36B]">
              <Dna className="h-3.5 w-3.5" /> Personal Skill DNA Profile
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold text-[#252039] dark:text-white">
              {currentMember.name} <span className="text-sm font-semibold text-[#77738A]">{currentMember.handle}</span>
            </h1>
            <p className="text-xs font-medium text-[#77738A] dark:text-slate-300">
              {currentMember.major} · {currentMember.year}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8F7FC] px-5 py-3.5 dark:bg-[#151029]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
            Reciprocity Role
          </p>
          <p className="mt-0.5 text-sm font-extrabold text-[#7955E8] dark:text-[#C7F36B]">
            Hybrid Mentor & Active Learner
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: SVG Skill Spectrum Radar */}
        <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft lg:col-span-5 dark:border-white/10 dark:bg-[#1E1736]">
          <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
            6-Axis Knowledge Exchange Radar
          </h2>
          <p className="mt-0.5 text-xs text-[#77738A] dark:text-slate-400">
            Violet shows where you mentor; Coral shows where you absorb skills.
          </p>

          <div className="mt-4 flex justify-center">
            <svg viewBox="0 0 280 280" className="h-64 w-64">
              {/* Concentric rings */}
              {[0.33, 0.66, 1].map((scale) => (
                <circle
                  key={scale}
                  cx={radarPoints.cx}
                  cy={radarPoints.cy}
                  r={radarPoints.maxR * scale}
                  fill="none"
                  stroke="currentColor"
                  className="text-[#252039]/10 dark:text-white/10"
                  strokeDasharray="3 3"
                />
              ))}

              {/* Axis spokes & labels */}
              {radarPoints.axesMeta.map((ax) => (
                <g key={ax.label}>
                  <line
                    x1={radarPoints.cx}
                    y1={radarPoints.cy}
                    x2={ax.end.x}
                    y2={ax.end.y}
                    stroke="currentColor"
                    className="text-[#252039]/12 dark:text-white/15"
                  />
                  <text
                    x={ax.end.labelX}
                    y={ax.end.labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-[#252039] text-[10px] font-bold dark:fill-slate-200"
                  >
                    {ax.label}
                  </text>
                </g>
              ))}

              {/* Teaching Polygon */}
              <polygon
                points={radarPoints.teachPoly}
                fill="rgba(121, 85, 232, 0.26)"
                stroke="#7955E8"
                strokeWidth="2.4"
              />

              {/* Learning Polygon */}
              <polygon
                points={radarPoints.learnPoly}
                fill="rgba(255, 128, 107, 0.24)"
                stroke="#FF806B"
                strokeWidth="2.4"
              />
            </svg>
          </div>

          <div className="mt-2 flex items-center justify-center gap-6 text-xs font-bold">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#7955E8]" /> Teaching Footprint
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#FF806B]" /> Learning Footprint
            </span>
          </div>
        </div>

        {/* Right: Superpowers vs Curiosity + Peer Swap Matches */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#33205D] p-6 text-white shadow-soft">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C7F36B]">
                <Zap className="h-3.5 w-3.5" /> What I Teach
              </span>
              <h3 className="mt-2 text-lg font-extrabold">Credit-Earning Strengths</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {currentMember.teachesTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-xl bg-white/12 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#FF806B]/30 bg-[#FFF0ED] p-6 dark:border-[#FF806B]/30 dark:bg-[#2A1B2E]">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B93824] dark:text-[#FFA596]">
                <Sparkles className="h-3.5 w-3.5" /> What I Want to Master
              </span>
              <h3 className="mt-2 text-lg font-extrabold text-[#252039] dark:text-white">
                Next Learning Targets
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {currentMember.wantsToLearnTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#B93824] shadow-sm dark:bg-white/10 dark:text-[#FFC1B8]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Ideal Campus Swap Partners */}
          <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-[#7955E8] dark:text-[#C7F36B]" />
              <h2 className="text-base font-extrabold text-[#252039] dark:text-white">
                High-Synergy Campus Swap Partners
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-400">
              Classmates with open 1-on-1 slots in areas complementary to your Skill DNA.
            </p>

            <div className="mt-4 space-y-3">
              {mutualMatches.map(({ peer, topOffer }) => (
                <div
                  key={peer.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F7FC] p-4 dark:bg-[#151029]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MemberAvatar member={peer} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#252039] dark:text-white">
                        {peer.name}{' '}
                        <span className="text-xs font-medium text-[#77738A]">· {peer.major}</span>
                      </p>
                      {topOffer && (
                        <p className="truncate text-xs text-[#7955E8] dark:text-[#C7F36B]">
                          Open offer: {topOffer.title}
                        </p>
                      )}
                    </div>
                  </div>
                  {topOffer && (
                    <div className="flex items-center gap-2">
                      <CreditChip credits={topOffer.creditCost} size="sm" />
                      <button
                        type="button"
                        onClick={() => onBookMatch(topOffer.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#7955E8] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#6340D4]"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        Book
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

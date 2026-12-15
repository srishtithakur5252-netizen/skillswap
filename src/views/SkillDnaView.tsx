import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Compass,
  Dna,
  Pencil,
  Plus,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getOfferOpenSlots } from '../lib/engine';
import { SkillCategory } from '../types';
import { CreditChip, MemberAvatar } from '../components/BrandPrimitives';

const RADAR_AXES: { label: string; category: SkillCategory; keywords: string[] }[] = [
  {
    label: 'Code',
    category: 'Programming',
    keywords: ['java', 'spring', 'dsa', 'git', 'react', 'typescript', 'code', 'web', 'js', 'oop'],
  },
  {
    label: 'UI/UX',
    category: 'Design & UI/UX',
    keywords: ['figma', 'ui', 'ux', 'design', 'auto-layout', 'prototyping', 'portfolio'],
  },
  {
    label: 'Data/AI',
    category: 'Data & AI',
    keywords: ['python', 'pandas', 'sql', 'data', 'ai', 'prompt', 'llm', 'ml', 'rag'],
  },
  {
    label: 'Speaking',
    category: 'Communication',
    keywords: ['speaking', 'pitch', 'debate', 'storytelling', 'presentation', 'rhetoric'],
  },
  {
    label: 'Media',
    category: 'Creative Media',
    keywords: ['davinci', 'video', 'editing', 'color', 'film', 'reel', 'media'],
  },
  {
    label: 'Music/Lang',
    category: 'Music & Languages',
    keywords: ['guitar', 'spanish', 'music', 'language', 'acoustic', 'chords', 'french'],
  },
];

interface SkillDnaViewProps {
  onBookMatch: (offerId: string) => void;
}

export const SkillDnaView: React.FC<SkillDnaViewProps> = ({ onBookMatch }) => {
  const { state, currentMember, updateSkillDna } = useSkillSwap();

  const [isEditing, setIsEditing] = useState(false);
  const [draftBio, setDraftBio] = useState(currentMember.bio);
  const [draftTeaches, setDraftTeaches] = useState<string[]>(currentMember.teachesTags);
  const [draftWants, setDraftWants] = useState<string[]>(currentMember.wantsToLearnTags);
  const [newTeachInput, setNewTeachInput] = useState('');
  const [newWantInput, setNewWantInput] = useState('');

  // Sync draft state whenever user switches demo members
  useEffect(() => {
    setIsEditing(false);
    setDraftBio(currentMember.bio);
    setDraftTeaches(currentMember.teachesTags);
    setDraftWants(currentMember.wantsToLearnTags);
    setNewTeachInput('');
    setNewWantInput('');
  }, [currentMember]);

  const handleAddTeachTag = () => {
    const clean = newTeachInput.trim();
    if (!clean) return;
    if (!draftTeaches.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setDraftTeaches((prev) => [...prev, clean]);
    }
    setNewTeachInput('');
  };

  const handleAddWantTag = () => {
    const clean = newWantInput.trim();
    if (!clean) return;
    if (!draftWants.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setDraftWants((prev) => [...prev, clean]);
    }
    setNewWantInput('');
  };

  const handleSaveDna = () => {
    const pendingTeach = newTeachInput.trim();
    const pendingWant = newWantInput.trim();
    const finalTeaches = pendingTeach ? [...draftTeaches, pendingTeach] : draftTeaches;
    const finalWants = pendingWant ? [...draftWants, pendingWant] : draftWants;

    const res = updateSkillDna({
      bio: draftBio,
      teachesTags: finalTeaches,
      wantsToLearnTags: finalWants,
    });
    if (res.ok) {
      setNewTeachInput('');
      setNewWantInput('');
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setDraftBio(currentMember.bio);
    setDraftTeaches(currentMember.teachesTags);
    setDraftWants(currentMember.wantsToLearnTags);
    setNewTeachInput('');
    setNewWantInput('');
    setIsEditing(false);
  };

  // Calculate 6-axis Teaching & Learning scores reacting to offers, bookings, AND Skill DNA tags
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

      const teachTagHits = currentMember.teachesTags.filter((t) =>
        axis.keywords.some((kw) => t.toLowerCase().includes(kw))
      ).length;
      const learnTagHits = currentMember.wantsToLearnTags.filter((t) =>
        axis.keywords.some((kw) => t.toLowerCase().includes(kw))
      ).length;

      const teachScore = Math.min(
        100,
        22 + taughtOffers * 26 + taughtBookings * 16 + teachTagHits * 18
      );
      const learnScore = Math.min(100, 22 + learnedBookings * 28 + learnTagHits * 20);
      return { ...axis, teachScore, learnScore };
    });
  }, [
    state.offers,
    state.bookings,
    currentMember.id,
    currentMember.teachesTags,
    currentMember.wantsToLearnTags,
  ]);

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

  // Direct Mutual Swap Matches prioritized by overlap with currentMember.wantsToLearnTags
  const mutualMatches = useMemo(() => {
    return state.members
      .filter((m) => m.id !== currentMember.id)
      .map((peer) => {
        const peerOpenOffers = state.offers.filter(
          (o) => o.mentorId === peer.id && getOfferOpenSlots(o).length > 0
        );
        // Prefer an offer matching currentMember's learning targets
        const matchedOffer =
          peerOpenOffers.find((o) =>
            currentMember.wantsToLearnTags.some((want) => {
              const token = want.toLowerCase().split(/\s+/)[0];
              return (
                token &&
                (o.title.toLowerCase().includes(token) ||
                  o.category.toLowerCase().includes(token) ||
                  o.tags.some((t) => t.toLowerCase().includes(token)))
              );
            })
          ) ??
          peerOpenOffers[0] ??
          null;

        const isGoalMatch =
          matchedOffer !== null &&
          currentMember.wantsToLearnTags.some((want) => {
            const token = want.toLowerCase().split(/\s+/)[0];
            return (
              token &&
              (matchedOffer.title.toLowerCase().includes(token) ||
                matchedOffer.category.toLowerCase().includes(token) ||
                matchedOffer.tags.some((t) => t.toLowerCase().includes(token)))
            );
          });

        return {
          peer,
          topOffer: matchedOffer,
          isGoalMatch,
        };
      })
      .filter((item) => item.topOffer !== null)
      .sort((a, b) => Number(b.isGoalMatch) - Number(a.isGoalMatch));
  }, [state.members, state.offers, currentMember.id, currentMember.wantsToLearnTags]);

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
              {currentMember.name}{' '}
              <span className="text-sm font-semibold text-[#77738A]">{currentMember.handle}</span>
            </h1>
            <p className="text-xs font-medium text-[#77738A] dark:text-slate-300">
              {currentMember.major} · {currentMember.year}
            </p>
            {!isEditing && (
              <p className="mt-1.5 max-w-xl text-xs text-[#77738A] dark:text-slate-300">
                {currentMember.bio}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              data-testid="edit-skill-dna-btn"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#7955E8]/30 bg-[#F0EAFE] px-4 py-2.5 text-xs font-extrabold text-[#33205D] transition hover:bg-[#7955E8] hover:text-white dark:border-[#C7F36B]/30 dark:bg-white/10 dark:text-[#C7F36B]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Skill DNA</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-xl border border-[#252039]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#77738A] hover:bg-[#F8F7FC] dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDna}
                data-testid="save-skill-dna-btn"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7955E8] px-4 py-2 text-xs font-extrabold text-white shadow-glow hover:bg-[#6340D4]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save DNA</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Inline Bio Editor when Editing */}
      {isEditing && (
        <div className="rounded-3xl border border-[#7955E8]/30 bg-white p-5 shadow-soft dark:border-[#C7F36B]/30 dark:bg-[#1E1736]">
          <label
            htmlFor="skill-dna-bio"
            className="block text-xs font-extrabold uppercase tracking-wider text-[#7955E8] dark:text-[#C7F36B]"
          >
            Peer Exchange Bio
          </label>
          <input
            id="skill-dna-bio"
            type="text"
            value={draftBio}
            onChange={(e) => setDraftBio(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2.5 text-xs font-medium text-[#252039] focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
          />
        </div>
      )}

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

              <polygon
                points={radarPoints.teachPoly}
                fill="rgba(121, 85, 232, 0.26)"
                stroke="#7955E8"
                strokeWidth="2.4"
              />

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
            {/* Teaching Tags Card */}
            <div className="rounded-3xl bg-[#33205D] p-6 text-white shadow-soft">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C7F36B]">
                <Zap className="h-3.5 w-3.5" /> What I Teach
              </span>
              <h3 className="mt-2 text-lg font-extrabold">Credit-Earning Strengths</h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {(isEditing ? draftTeaches : currentMember.teachesTags).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <span>{tag}</span>
                    {isEditing && (
                      <button
                        type="button"
                        aria-label={`Remove ${tag}`}
                        onClick={() =>
                          setDraftTeaches((prev) => prev.filter((t) => t !== tag))
                        }
                        className="rounded-full p-0.5 text-white/75 hover:bg-white/20 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isEditing && (
                <div className="mt-3 flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label="Add teaching skill"
                    placeholder="Add skill you teach..."
                    value={newTeachInput}
                    onChange={(e) => setNewTeachInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTeachTag();
                      }
                    }}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white placeholder-white/55 focus:border-[#C7F36B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTeachTag}
                    aria-label="Confirm add teaching skill"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#C7F36B] text-[#252039]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Learning Targets Card */}
            <div className="rounded-3xl border border-[#FF806B]/30 bg-[#FFF0ED] p-6 dark:border-[#FF806B]/30 dark:bg-[#2A1B2E]">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B93824] dark:text-[#FFA596]">
                <Sparkles className="h-3.5 w-3.5" /> What I Want to Master
              </span>
              <h3 className="mt-2 text-lg font-extrabold text-[#252039] dark:text-white">
                Next Learning Targets
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {(isEditing ? draftWants : currentMember.wantsToLearnTags).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#B93824] shadow-sm dark:bg-white/10 dark:text-[#FFC1B8]"
                  >
                    <span>{tag}</span>
                    {isEditing && (
                      <button
                        type="button"
                        aria-label={`Remove ${tag}`}
                        onClick={() =>
                          setDraftWants((prev) => prev.filter((t) => t !== tag))
                        }
                        className="rounded-full p-0.5 text-[#B93824]/70 hover:bg-[#FF806B]/20 hover:text-[#B93824] dark:text-[#FFC1B8]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isEditing && (
                <div className="mt-3 flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label="Add learning target"
                    placeholder="Add skill to learn..."
                    value={newWantInput}
                    onChange={(e) => setNewWantInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddWantTag();
                      }
                    }}
                    className="w-full rounded-xl border border-[#FF806B]/35 bg-white px-3 py-1.5 text-xs text-[#252039] placeholder-[#77738A] focus:border-[#7955E8] focus:outline-none dark:bg-white/10 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddWantTag}
                    aria-label="Confirm add learning target"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF806B] text-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              )}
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
              Classmates with open 1-on-1 slots dynamically matched to your Skill DNA targets.
            </p>

            <div className="mt-4 space-y-3">
              {mutualMatches.map(({ peer, topOffer, isGoalMatch }) => (
                <div
                  key={peer.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F7FC] p-4 dark:bg-[#151029]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MemberAvatar member={peer} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-extrabold text-[#252039] dark:text-white">
                          {peer.name}
                        </p>
                        <span className="text-xs font-medium text-[#77738A]">· {peer.major}</span>
                        {isGoalMatch && (
                          <span className="rounded-full bg-[#F0EAFE] px-2 py-0.5 text-[10px] font-extrabold text-[#7955E8] dark:bg-[#7955E8]/25 dark:text-[#C7F36B]">
                            DNA Match
                          </span>
                        )}
                      </div>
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

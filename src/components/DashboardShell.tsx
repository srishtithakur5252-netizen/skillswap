import React, { useState } from 'react';
import {
  Briefcase,
  CalendarCheck2,
  ChevronDown,
  Compass,
  Dna,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  TrendingUp,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getMemberBalance } from '../lib/engine';
import { BrandLogo, MemberAvatar } from './BrandPrimitives';

export type NavTabId =
  | 'overview'
  | 'explore'
  | 'dna'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'growth';

interface DashboardShellProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onBackToLanding: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTabId; label: string; icon: React.ElementType; badgeKey?: 'sessions' | 'mentor' }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'explore', label: 'Explore Skills', icon: Compass },
  { id: 'dna', label: 'My Skill DNA', icon: Dna },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck2, badgeKey: 'sessions' },
  { id: 'mentor', label: 'Mentor Desk', icon: Briefcase, badgeKey: 'mentor' },
  { id: 'growth', label: 'Growth Zone', icon: TrendingUp },
];

export const DashboardShell: React.FC<DashboardShellProps> = ({
  activeTab,
  onSelectTab,
  onBackToLanding,
  children,
}) => {
  const {
    state,
    currentMember,
    currentBalance,
    activeBookingsCount,
    darkMode,
    toggleDarkMode,
    switchMember,
    createNewDemoMember,
    resetDemoData,
  } = useSkillSwap();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [memberMenuOpen, setMemberMenuOpen] = useState(false);
  const [newMemberModal, setNewMemberModal] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const [newName, setNewName] = useState('');
  const [newMajor, setNewMajor] = useState('B.Tech Computer Science');
  const [newYear, setNewYear] = useState('2nd Year');
  const [newTeaches, setNewTeaches] = useState('TypeScript, Notion');
  const [newWants, setNewWants] = useState('Figma UI, Public Speaking');

  const mentorActiveCount = state.bookings.filter(
    (b) => b.mentorId === currentMember.id && b.status === 'Booked'
  ).length;

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createNewDemoMember({
      name: newName,
      major: newMajor,
      year: newYear,
      teaches: newTeaches,
      wants: newWants,
    });
    if (res.ok) {
      setNewName('');
      setNewMemberModal(false);
      setMemberMenuOpen(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F7FC] text-[#252039] dark:bg-[#130E24] dark:text-white">
      {/* DESKTOP COLLAPSIBLE SIDEBAR */}
      <aside
        className={`hidden shrink-0 flex-col justify-between border-r border-[#252039]/8 bg-white transition-all duration-300 dark:border-white/10 dark:bg-[#19132E] lg:flex ${
          collapsed ? 'w-[84px]' : 'w-[272px]'
        }`}
      >
        <div className="flex flex-col gap-6 p-4">
          {/* Logo + Collapse Toggle */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={onBackToLanding}
              title="Return to SkillSwap Landing Page"
              className="text-left focus:outline-none"
            >
              <BrandLogo compact={collapsed} />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-xl p-2 text-[#77738A] transition hover:bg-[#F0EAFE] hover:text-[#7955E8] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          {/* Current Member Compact Card in Sidebar */}
          {!collapsed && (
            <div className="rounded-2xl border border-[#7955E8]/20 bg-[#F0EAFE]/65 p-3.5 dark:border-white/10 dark:bg-[#231B3F]">
              <div className="flex items-center gap-3">
                <MemberAvatar member={currentMember} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[#252039] dark:text-white">
                    {currentMember.name}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#77738A] dark:text-slate-300">
                    {currentMember.major}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm dark:bg-[#19132E]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
                  Balance
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#7955E8] dark:text-[#C7F36B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {currentBalance} Credits
                </span>
              </div>
            </div>
          )}

          {/* Main 7-item Navigation */}
          <nav className="flex flex-col gap-1.5" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const badgeCount =
                item.badgeKey === 'sessions'
                  ? activeBookingsCount
                  : item.badgeKey === 'mentor'
                  ? mentorActiveCount
                  : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`group relative flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-[#33205D] text-white shadow-glow dark:bg-[#7955E8]'
                      : 'text-[#77738A] hover:bg-[#F0EAFE]/70 hover:text-[#252039] dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        isActive
                          ? 'text-[#C7F36B]'
                          : 'text-[#77738A] group-hover:text-[#7955E8] dark:text-slate-400 dark:group-hover:text-[#C7F36B]'
                      }`}
                    />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && badgeCount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                        isActive
                          ? 'bg-[#C7F36B] text-[#252039]'
                          : 'bg-[#F0EAFE] text-[#7955E8] dark:bg-white/15 dark:text-[#C7F36B]'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Footer Controls */}
        <div className="flex flex-col gap-2 border-t border-[#252039]/8 p-4 dark:border-white/10">
          {!collapsed && (
            <div className="mb-1 rounded-xl bg-[#F8F7FC] px-3 py-2 text-[11px] font-mono font-bold text-[#33205D] dark:bg-white/5 dark:text-[#C7F36B]">
              ROLL: {APP_CONFIG.ROLL_NUMBER}
            </div>
          )}

          <button
            type="button"
            onClick={onBackToLanding}
            title="Landing Page"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-[#77738A] transition hover:bg-[#F8F7FC] hover:text-[#252039] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Home className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Landing Page</span>}
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            title="Reset Demo Data"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-[#FF806B] transition hover:bg-[#FFF0ED] dark:hover:bg-[#FF806B]/15"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Reset Demo Data</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP HEADER BAR WITH DEMO MEMBER SWITCHER & LIVE WALLET */}
        <header className="sticky top-0 z-30 border-b border-[#252039]/8 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#19132E]/85">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            {/* Mobile Menu Button + Brand */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#252039]/10 bg-white text-[#252039] lg:hidden dark:border-white/15 dark:bg-[#221A3D] dark:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <BrandLogo compact />
              </div>
              <div className="hidden sm:block">
                <p className="whitespace-nowrap text-xs font-bold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
                  Active Bookings: {activeBookingsCount}/{APP_CONFIG.MAX_ACTIVE_BOOKINGS}
                </p>
                <p className="whitespace-nowrap text-sm font-extrabold text-[#252039] dark:text-white">
                  {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                </p>
              </div>
            </div>

            {/* Right Controls: Quick Create Offer, Wallet Pill, Theme Toggle, Demo Member Switcher */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onSelectTab('mentor')}
                className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-[#7955E8]/25 bg-[#F0EAFE] px-3.5 py-2 text-xs font-extrabold text-[#33205D] transition hover:bg-[#7955E8] hover:text-white md:inline-flex dark:border-[#7955E8]/40 dark:bg-[#7955E8]/20 dark:text-[#C7F36B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Teach a Skill</span>
              </button>

              {/* Live Wallet Pill */}
              <button
                type="button"
                onClick={() => onSelectTab('wallet')}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-2xl bg-[#33205D] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#432a78] dark:bg-[#261D45] dark:ring-1 dark:ring-[#C7F36B]/40"
              >
                <Wallet className="h-3.5 w-3.5 text-[#C7F36B]" />
                <span>{currentBalance}</span>
                <span className="hidden sm:inline text-white/80">Credits</span>
              </button>

              {/* Dark Mode Toggle */}
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle theme"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#252039]/10 bg-[#F8F7FC] text-[#252039] transition hover:border-[#7955E8] dark:border-white/15 dark:bg-[#231B3F] dark:text-white"
              >
                {darkMode ? <Sun className="h-4 w-4 text-[#C7F36B]" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* DEMO MEMBER DROPDOWN SWITCHER */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMemberMenuOpen((o) => !o)}
                  aria-label="Switch demo member"
                  data-testid="member-switcher-btn"
                  className="flex items-center gap-2.5 rounded-2xl border border-[#7955E8]/30 bg-white px-2.5 py-1.5 text-left shadow-soft transition hover:border-[#7955E8] dark:border-white/15 dark:bg-[#231B3F]"
                >
                  <MemberAvatar member={currentMember} size="sm" />
                  <div className="hidden md:block">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7955E8] dark:text-[#C7F36B]">
                      Demo Member
                    </p>
                    <p className="max-w-[125px] truncate text-xs font-extrabold text-[#252039] dark:text-white">
                      {currentMember.name}
                    </p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-[#77738A]" />
                </button>

                {memberMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setMemberMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-50 mt-2 w-80 rounded-3xl border border-[#252039]/10 bg-white p-3 shadow-elevated dark:border-white/15 dark:bg-[#1E1736]">
                      <div className="mb-2 flex items-center justify-between px-2 pt-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#77738A] dark:text-slate-400">
                          Switch Demo Student (No Login)
                        </span>
                      </div>

                      <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                        {state.members.map((m) => {
                          const bal = getMemberBalance(state, m.id);
                          const isSelected = m.id === currentMember.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                switchMember(m.id);
                                setMemberMenuOpen(false);
                              }}
                              className={`flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition ${
                                isSelected
                                  ? 'bg-[#F0EAFE] ring-1 ring-[#7955E8] dark:bg-[#7955E8]/25 dark:ring-[#C7F36B]'
                                  : 'hover:bg-[#F8F7FC] dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <MemberAvatar member={m} size="sm" />
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-extrabold text-[#252039] dark:text-white">
                                    {m.name}
                                  </p>
                                  <p className="truncate text-[11px] text-[#77738A] dark:text-slate-400">
                                    {m.major}
                                  </p>
                                </div>
                              </div>
                              <span className="ml-2 shrink-0 rounded-full bg-[#33205D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C7F36B]">
                                {bal} Cr
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-2.5 border-t border-[#252039]/10 pt-2.5 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setMemberMenuOpen(false);
                            setNewMemberModal(true);
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0EAFE] px-3 py-2.5 text-xs font-extrabold text-[#33205D] transition hover:bg-[#7955E8] hover:text-white dark:bg-white/10 dark:text-[#C7F36B]"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>+ Create New Member (Starts w/ 10 Cr)</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* PAGE VIEWPORT */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#252039]/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-white p-5 shadow-2xl dark:bg-[#19132E]">
            <div>
              <div className="flex items-center justify-between">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl p-2 text-[#77738A] hover:bg-[#F0EAFE]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold ${
                        isActive
                          ? 'bg-[#33205D] text-white'
                          : 'text-[#77738A] hover:bg-[#F0EAFE]/60 dark:text-slate-300'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-[#C7F36B]' : ''}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 border-t border-[#252039]/10 pt-4 dark:border-white/10">
              <p className="px-2 font-mono text-xs font-bold text-[#7955E8] dark:text-[#C7F36B]">
                ROLL: {APP_CONFIG.ROLL_NUMBER}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackToLanding();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#77738A]"
              >
                <Home className="h-4 w-4" /> Landing Page
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConfirmReset(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#FF806B]"
              >
                <RotateCcw className="h-4 w-4" /> Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM QUICK NAV BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#252039]/10 bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-[#19132E]/95">
        {(['overview', 'explore', 'wallet', 'sessions', 'mentor'] as NavTabId[]).map((tabId) => {
          const item = NAV_ITEMS.find((i) => i.id === tabId)!;
          const Icon = item.icon;
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => onSelectTab(tabId)}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-bold ${
                active
                  ? 'text-[#7955E8] dark:text-[#C7F36B]'
                  : 'text-[#77738A] dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label.replace('Explore Skills', 'Explore').replace('My ', '')}</span>
            </button>
          );
        })}
      </nav>

      {/* MODAL: CREATE NEW DEMO MEMBER (+10 CREDITS) */}
      {newMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#252039]/55 backdrop-blur-sm"
            onClick={() => setNewMemberModal(false)}
          />
          <form
            onSubmit={handleAddMemberSubmit}
            className="relative z-10 w-full max-w-md rounded-3xl border border-[#252039]/10 bg-white p-6 shadow-elevated dark:border-white/15 dark:bg-[#1E1736]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#252039] dark:text-white">
                Add New Student Member
              </h3>
              <button
                type="button"
                onClick={() => setNewMemberModal(false)}
                className="rounded-xl p-1.5 text-[#77738A] hover:bg-[#F0EAFE]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-300">
              Every new SkillSwap member automatically starts with{' '}
              <strong className="text-[#7955E8] dark:text-[#C7F36B]">10 time credits</strong>.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="new-member-name"
                  className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                >
                  Full Name
                </label>
                <input
                  id="new-member-name"
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2.5 text-sm font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-member-major"
                    className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                  >
                    Major / Program
                  </label>
                  <input
                    id="new-member-major"
                    type="text"
                    value={newMajor}
                    onChange={(e) => setNewMajor(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3 py-2 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-member-year"
                    className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                  >
                    Year
                  </label>
                  <input
                    id="new-member-year"
                    type="text"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3 py-2 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-member-teaches"
                  className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                >
                  Skills You Can Teach (comma-separated)
                </label>
                <input
                  id="new-member-teaches"
                  type="text"
                  value={newTeaches}
                  onChange={(e) => setNewTeaches(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="new-member-wants"
                  className="block text-xs font-bold text-[#252039] dark:text-slate-200"
                >
                  Skills You Want to Learn (comma-separated)
                </label>
                <input
                  id="new-member-wants"
                  type="text"
                  value={newWants}
                  onChange={(e) => setNewWants(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#252039]/15 bg-[#F8F7FC] px-3.5 py-2 text-xs font-medium focus:border-[#7955E8] focus:outline-none dark:border-white/15 dark:bg-[#130E24] dark:text-white"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setNewMemberModal(false)}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-[#77738A] hover:bg-[#F8F7FC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#7955E8] px-5 py-2.5 text-xs font-extrabold text-white shadow-glow hover:bg-[#6340D4]"
              >
                Create & Grant 10 Credits
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CONFIRM RESET DEMO DATA */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#252039]/55 backdrop-blur-sm"
            onClick={() => setConfirmReset(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-3xl border border-[#252039]/10 bg-white p-6 shadow-elevated dark:border-white/15 dark:bg-[#1E1736]">
            <h3 className="text-lg font-extrabold text-[#252039] dark:text-white">
              Reset Demo Dataset?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#77738A] dark:text-slate-300">
              This restores all 5 fictional students, 14 skill offers, time slots, and reconciled
              starting ledgers back to their initial state.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-[#77738A] hover:bg-[#F8F7FC]"
              >
                Keep Current Data
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-[#FF806B] px-4 py-2 text-xs font-extrabold text-white shadow-coralGlow hover:opacity-95"
              >
                Reset Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

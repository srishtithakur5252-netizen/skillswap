import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Download,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { formatDateTimeShort } from '../lib/format';
import { LedgerEntryType } from '../types';

export const WalletView: React.FC = () => {
  const { currentMember, currentBalance, currentLedger } = useSkillSwap();
  const [filterType, setFilterType] = useState<'all' | LedgerEntryType>('all');

  const totals = useMemo(() => {
    let spent = 0;
    let refunded = 0;
    let earned = 0;
    for (const entry of currentLedger) {
      if (entry.type === 'booking') spent += Math.abs(entry.amount);
      if (entry.type === 'refund') refunded += entry.amount;
      if (entry.type === 'earning') earned += entry.amount;
    }
    const ledgerNet = currentLedger.reduce((acc, e) => acc + e.amount, 0);
    const reconciled = currentMember.startingCredits + ledgerNet === currentBalance;
    return { spent, refunded, earned, ledgerNet, reconciled };
  }, [currentLedger, currentMember.startingCredits, currentBalance]);

  const filteredEntries = useMemo(() => {
    if (filterType === 'all') return currentLedger;
    return currentLedger.filter((e) => e.type === filterType);
  }, [currentLedger, filterType]);

  // Optional Enhancement: Exportable Ledger as CSV
  const handleExportCsv = () => {
    const headers = [
      'Entry ID',
      'Date',
      'Type',
      'Booking ID',
      'Session',
      'Counterparty',
      'Amount (Credits)',
      'Note',
    ];
    const rows = currentLedger.map((e) => [
      e.id,
      new Date(e.createdAt).toISOString(),
      e.type.toUpperCase(),
      e.bookingId,
      `"${e.sessionTitle.replace(/"/g, '""')}"`,
      `"${e.counterpartyName.replace(/"/g, '""')}"`,
      e.amount > 0 ? `+${e.amount}` : String(e.amount),
      `"${e.note.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n') +
      `\n\nStarting Credits,${currentMember.startingCredits}\nLedger Net,${totals.ledgerNet}\nReconciled Current Balance,${currentBalance}`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${currentMember.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Wallet Card + Equation Verification */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Balance Vault Card */}
        <div className="relative overflow-hidden rounded-3xl bg-[#33205D] p-7 text-white shadow-elevated lg:col-span-7">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#7955E8]/40 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-[#C7F36B]">
              <Wallet className="h-3.5 w-3.5" /> Time-Credit Wallet
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-[#C7F36B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {totals.reconciled ? 'Ledger Reconciled 100%' : 'Check Ledger'}
            </span>
          </div>

          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-white/70">
              {currentMember.name}&apos;s Available Balance
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <span
                data-testid="wallet-live-balance"
                className="text-5xl font-extrabold tracking-tight text-[#C7F36B]"
              >
                {currentBalance}
              </span>
              <span className="text-lg font-bold text-white/85">Time Credits</span>
            </div>
          </div>

          {/* Mathematical Proof Equation Bar */}
          <div className="mt-7 rounded-2xl border border-white/12 bg-white/8 p-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/65">
              Strict Audit Formula (Starting Credits + Sum of Ledger Entries)
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2.5 font-mono text-sm font-bold">
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-white">
                {currentMember.startingCredits} Starting
              </span>
              <span className="text-[#C7F36B]">+</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-white">
                ({totals.ledgerNet >= 0 ? `+${totals.ledgerNet}` : totals.ledgerNet} Ledger Sum)
              </span>
              <span className="text-[#C7F36B]">=</span>
              <span className="rounded-lg bg-[#C7F36B] px-3 py-1 text-[#252039]">
                {currentBalance} Credits
              </span>
            </div>
          </div>
        </div>

        {/* Breakdown Summary Tiles */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          <div className="rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0EAFE] text-[#7955E8] dark:bg-white/10 dark:text-[#C7F36B]">
              <Sparkles className="h-4 w-4" />
            </span>
            <p className="mt-3 text-xs font-bold text-[#77738A] dark:text-slate-400">
              Starting Grant
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#252039] dark:text-white">
              +{currentMember.startingCredits} Cr
            </p>
          </div>

          <div className="rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
            <p className="mt-3 text-xs font-bold text-[#77738A] dark:text-slate-400">
              Earned Teaching
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-[#C7F36B]">
              +{totals.earned} Cr
            </p>
          </div>

          <div className="rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0ED] text-[#FF806B] dark:bg-[#FF806B]/15">
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <p className="mt-3 text-xs font-bold text-[#77738A] dark:text-slate-400">
              Spent Learning
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#252039] dark:text-white">
              -{totals.spent} Cr
            </p>
          </div>

          <div className="rounded-3xl border border-[#252039]/8 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
              <RefreshCcw className="h-4 w-4" />
            </span>
            <p className="mt-3 text-xs font-bold text-[#77738A] dark:text-slate-400">
              Refunded Credits
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-300">
              +{totals.refunded} Cr
            </p>
          </div>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="rounded-3xl border border-[#252039]/8 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1E1736]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#252039] dark:text-white">
              Complete Credit Transaction Ledger
            </h2>
            <p className="text-xs text-[#77738A] dark:text-slate-400">
              Every booking deduction, 2-hour rule refund, and completed mentor payout for{' '}
              {currentMember.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'booking', 'earning', 'refund'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition ${
                  filterType === t
                    ? 'bg-[#7955E8] text-white'
                    : 'bg-[#F8F7FC] text-[#77738A] hover:bg-[#F0EAFE] dark:bg-[#130E24] dark:text-slate-300'
                }`}
              >
                {t === 'all' ? 'All Entries' : `${t}s`}
              </button>
            ))}

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#252039]/15 bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#252039] transition hover:border-[#7955E8] hover:text-[#7955E8] dark:border-white/15 dark:bg-[#130E24] dark:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#252039]/15 bg-[#F8F7FC] p-10 text-center dark:border-white/10 dark:bg-[#130E24]">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#7955E8] dark:text-[#C7F36B]" />
            <h3 className="mt-3 text-sm font-extrabold text-[#252039] dark:text-white">
              No {filterType === 'all' ? '' : filterType} ledger transactions yet
            </h3>
            <p className="mt-1 text-xs text-[#77738A] dark:text-slate-400">
              {currentMember.name} currently holds their untouched {currentMember.startingCredits}{' '}
              starting credits. Book a session or complete teaching one to record your first entry!
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#252039]/10 text-[11px] font-extrabold uppercase tracking-wider text-[#77738A] dark:border-white/10 dark:text-slate-400">
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Session & Booking ID</th>
                  <th className="pb-3 pr-4">With</th>
                  <th className="pb-3 pr-4">Date & Time</th>
                  <th className="pb-3 text-right">Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252039]/8 dark:divide-white/8">
                {filteredEntries.map((entry) => {
                  const badgeStyle =
                    entry.type === 'earning'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : entry.type === 'refund'
                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                      : 'bg-[#FFF0ED] text-[#B93824] dark:bg-[#FF806B]/15 dark:text-[#FFA596]';

                  const amountStyle =
                    entry.amount > 0
                      ? 'text-emerald-600 dark:text-[#C7F36B]'
                      : entry.amount < 0
                      ? 'text-[#B93824] dark:text-[#FF806B]'
                      : 'text-[#77738A]';

                  return (
                    <tr key={entry.id} className="hover:bg-[#F8F7FC]/80 dark:hover:bg-white/5">
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase ${badgeStyle}`}
                        >
                          {entry.type}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-extrabold text-[#252039] dark:text-white">
                          {entry.sessionTitle}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#77738A] dark:text-slate-400">
                          <span className="font-mono font-semibold text-[#7955E8] dark:text-[#C7F36B]">
                            {entry.bookingId}
                          </span>{' '}
                          · {entry.note}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#252039] dark:text-slate-200">
                        {entry.counterpartyName}
                      </td>
                      <td className="py-3.5 pr-4 text-[#77738A] dark:text-slate-400">
                        {formatDateTimeShort(entry.createdAt)}
                      </td>
                      <td className={`py-3.5 text-right font-mono text-sm font-extrabold ${amountStyle}`}>
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount} Cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

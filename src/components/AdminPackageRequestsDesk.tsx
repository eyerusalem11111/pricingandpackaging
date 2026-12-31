import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import type {
  ParentRegistration19,
  PricingCatalogConfig,
  SupportedLanguage,
} from '../types';
import {
  getLocalizedPersonName,
  getRtlLayoutAttrs,
} from '../data/dashboardLocalization';
import {
  getRateForTier,
  resolveLocalizedPricingCatalog,
} from '../data/pricingPackages';
import { getPricingTranslations } from '../data/pricingTranslations';
import { getParentPdfAndSwitchTranslations } from '../data/parentPdfAndSwitchTranslations';
import { getDisplayParentId } from '../utils/idGenerator';
import {
  normalizeSwitchStatusCategory,
  resolveCategoryLabel,
  resolveCurriculumTrackLabel,
  resolveSwitchStatusLabel,
} from '../utils/parentPackageSummary';

export interface AdminPackageRequestsDeskProps {
  parentRegistrations: ParentRegistration19[];
  pricingCatalog?: PricingCatalogConfig | null;
  language: SupportedLanguage;
  deskHeaderRight?: React.ReactNode;
  onApprovePackageSwitch?: (parentId: string, adminNote?: string) => Promise<void> | void;
  onDeclinePackageSwitch?: (parentId: string, adminNote?: string) => Promise<void> | void;
  onViewParentPdf?: (parent: ParentRegistration19, rowIndex?: number) => void;
  onDownloadParentPdf?: (parent: ParentRegistration19, rowIndex?: number) => void;
}

type RequestStatusFilter = 'all' | 'pending' | 'approved' | 'declined';

function formatShortTimestamp(ts?: number): string {
  if (!ts || !Number.isFinite(ts)) return '—';
  try {
    return new Date(ts).toISOString().replace('T', ' ').slice(0, 16);
  } catch {
    return '—';
  }
}

export const AdminPackageRequestsDesk: React.FC<AdminPackageRequestsDeskProps> = ({
  parentRegistrations,
  pricingCatalog,
  language,
  deskHeaderRight,
  onApprovePackageSwitch,
  onDeclinePackageSwitch,
  onViewParentPdf,
  onDownloadParentPdf,
}) => {
  const tr = useMemo(() => getParentPdfAndSwitchTranslations(language), [language]);
  const prTr = useMemo(() => getPricingTranslations(language), [language]);
  const catalog = useMemo(
    () => resolveLocalizedPricingCatalog(pricingCatalog, language),
    [pricingCatalog, language]
  );

  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyParentId, setBusyParentId] = useState<string | null>(null);

  const requestRows = useMemo(() => {
    const items: Array<{
      parent: ParentRegistration19;
      rowIndex: number;
      displayId: string;
      statusCat: 'pending' | 'approved' | 'declined';
    }> = [];

    parentRegistrations.forEach((parent, idx) => {
      if (!parent || !parent.packageSwitchRequest) return;
      items.push({
        parent,
        rowIndex: idx + 1,
        displayId: getDisplayParentId(parent, idx),
        statusCat: normalizeSwitchStatusCategory(parent.packageSwitchRequest.status),
      });
    });

    items.sort((a, b) => {
      const priority = { pending: 0, approved: 1, declined: 2 };
      if (priority[a.statusCat] !== priority[b.statusCat]) {
        return priority[a.statusCat] - priority[b.statusCat];
      }
      const ta = Number(a.parent.packageSwitchRequest?.requestedAt || 0);
      const tb = Number(b.parent.packageSwitchRequest?.requestedAt || 0);
      return tb - ta;
    });

    return items;
  }, [parentRegistrations]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let declined = 0;
    for (const item of requestRows) {
      if (item.statusCat === 'pending') pending++;
      else if (item.statusCat === 'approved') approved++;
      else declined++;
    }
    return {
      all: requestRows.length,
      pending,
      approved,
      declined,
    };
  }, [requestRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requestRows.filter((item) => {
      if (statusFilter !== 'all' && item.statusCat !== statusFilter) return false;
      if (!q) return true;
      const req = item.parent.packageSwitchRequest!;
      const haystack = [
        item.displayId,
        item.parent.id,
        item.parent.parentFullName,
        item.parent.studentFullName,
        item.parent.email,
        req.requestedTier,
        req.requestedLevelLabel,
        req.reason,
        req.adminNote,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requestRows, statusFilter, searchQuery]);

  const getLocalizedTierName = (tierId?: string): string => {
    if (!tierId) return tr.noPreviousPackageLabel;
    const found = catalog.tiers.find((t) => t.id === tierId);
    if (found) return found.title;
    if (tierId === 'basic') return prTr.tierBasicName;
    if (tierId === 'standard') return prTr.tierStandardName;
    if (tierId === 'premium') return prTr.tierPremiumName;
    return tierId;
  };

  const handleAction = async (
    kind: 'approve' | 'decline',
    parent: ParentRegistration19
  ) => {
    const key = parent.id;
    const note = (noteDrafts[key] ?? parent.packageSwitchRequest?.adminNote ?? '').trim() || undefined;
    setBusyParentId(key);
    try {
      if (kind === 'approve' && onApprovePackageSwitch) {
        await onApprovePackageSwitch(parent.id, note);
      } else if (kind === 'decline' && onDeclinePackageSwitch) {
        await onDeclinePackageSwitch(parent.id, note);
      }
    } finally {
      setBusyParentId(null);
    }
  };

  const filterButtons: Array<{ id: RequestStatusFilter; label: string; count: number }> = [
    { id: 'pending', label: tr.filterPending, count: counts.pending },
    { id: 'approved', label: tr.filterApproved, count: counts.approved },
    { id: 'declined', label: tr.filterDeclined, count: counts.declined },
    { id: 'all', label: tr.filterAll, count: counts.all },
  ];

  return (
    <div
      {...getRtlLayoutAttrs(language)}
      className="bg-white rounded-2xl border-2 border-[#004AAD] p-4 sm:p-6 space-y-5 text-[#004AAD]"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b-2 border-[#004AAD]/20 pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 shrink-0 text-[#004AAD]" />
            <h3 className="text-lg sm:text-xl font-black break-words">{tr.deskTitle}</h3>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#004AAD]/90 leading-relaxed">
            {tr.deskSubtitle}
          </p>
        </div>
        {deskHeaderRight ? <div className="shrink-0">{deskHeaderRight}</div> : null}
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filterButtons.map((btn) => {
            const active = statusFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setStatusFilter(btn.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 border-[#004AAD] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#004AAD] text-white'
                    : 'bg-white text-[#004AAD] hover:bg-[#004AAD]/5'
                }`}
              >
                <span>{btn.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    active ? 'bg-white text-[#004AAD]' : 'bg-[#004AAD] text-white'
                  }`}
                >
                  <bdi dir="ltr">{btn.count}</bdi>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#004AAD] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tr.searchPlaceholder}
            aria-label={tr.searchPlaceholder}
            className="w-full ps-9 pe-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] placeholder-[#004AAD]/60 text-xs font-semibold focus:outline-none"
          />
        </div>
      </div>

      {/* Request Cards */}
      {filteredRows.length === 0 ? (
        <div className="rounded-2xl border-2 border-[#004AAD]/30 bg-white p-8 text-center space-y-2">
          <RefreshCw className="w-7 h-7 mx-auto text-[#004AAD]/70" />
          <p className="text-sm font-bold text-[#004AAD]">{tr.noRequestsFound}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRows.map(({ parent, rowIndex, displayId, statusCat }) => {
            const req = parent.packageSwitchRequest!;
            const isBusy = busyParentId === parent.id;
            const parentName = getLocalizedPersonName(parent.parentFullName || '', language);
            const studentName = getLocalizedPersonName(parent.studentFullName || '', language);

            // Resolve requested package details in active locale
            const reqRow = req.requestedLevelId
              ? catalog.rateRows.find((r) => r.id === req.requestedLevelId)
              : undefined;
            const reqCategory = req.requestedCategory || reqRow?.category;
            const reqTrack = req.requestedCurriculumTrack || reqRow?.curriculumTrack;
            const reqLevelDisplay = reqRow?.levelLabel || req.requestedLevelLabel || tr.pdfNotSpecified;
            const reqUnitDisplay = reqRow?.unitLabel || req.billingUnit || 'ETB*';
            const reqRateNum = Number(req.quotedRateEtb || (reqRow ? getRateForTier(reqRow, req.requestedTier) : 0));

            // Resolve previous/current active plan cleanly
            const prevTierId =
              req.previousTier ||
              (statusCat === 'pending' ? parent.selectedPackageTier : undefined);
            const prevLevelId =
              req.previousLevelId ||
              (statusCat === 'pending' ? parent.selectedPricingLevelId : undefined);
            const prevRow = prevLevelId
              ? catalog.rateRows.find((r) => r.id === prevLevelId)
              : undefined;
            const prevCategory =
              req.previousCategory ||
              (statusCat === 'pending' ? parent.selectedServiceCategory : undefined) ||
              prevRow?.category;
            const prevTrack =
              req.previousCurriculumTrack ||
              (statusCat === 'pending' ? parent.selectedCurriculumTrack : undefined) ||
              prevRow?.curriculumTrack;
            const prevLevelDisplay =
              prevRow?.levelLabel ||
              req.previousLevelLabel ||
              (statusCat === 'pending' ? parent.selectedPricingLevelLabel : undefined) ||
              tr.pdfNotSpecified;
            const prevUnitDisplay =
              prevRow?.unitLabel ||
              req.previousBillingUnit ||
              (statusCat === 'pending' ? parent.pricingBillingUnit : undefined) ||
              reqUnitDisplay;
            const prevRateNum = Number(
              req.previousRateEtb ??
                (statusCat === 'pending' ? parent.quotedRateEtb : undefined) ??
                0
            );
            const hasPreviousPlan = Boolean(prevTierId || prevRateNum > 0);
            const feeDelta = hasPreviousPlan ? reqRateNum - prevRateNum : null;
            const feeDeltaFormatted =
              feeDelta !== null
                ? `${feeDelta > 0 ? '+' : feeDelta < 0 ? '-' : ''}${Math.abs(feeDelta).toLocaleString()} ${reqUnitDisplay}`
                : '—';

            const statusLabel = resolveSwitchStatusLabel(req.status, language);
            const draftNote = noteDrafts[parent.id] ?? req.adminNote ?? '';

            return (
              <article
                key={`${parent.id}-${req.id}`}
                className="rounded-2xl border-2 border-[#004AAD] bg-white overflow-hidden shadow-xs"
              >
                {/* Card Header Strip */}
                <div className="px-4 py-3 bg-[#004AAD] text-white flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-lg bg-white text-[#004AAD] font-mono text-xs font-black">
                      <bdi dir="ltr">{displayId}</bdi>
                    </span>
                    <h4 className="text-sm font-black break-words">
                      <bdi>{parentName}</bdi>
                      {studentName ? (
                        <span className="font-semibold opacity-95">
                          {' '}
                          • <bdi>{studentName}</bdi>
                        </span>
                      ) : null}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold opacity-95 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{tr.requestedAtLabel}:</span>
                      <bdi dir="ltr">{formatShortTimestamp(req.requestedAt)}</bdi>
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border border-white ${
                        statusCat === 'approved'
                          ? 'bg-white text-[#004AAD]'
                          : 'bg-[#004AAD] text-white'
                      }`}
                    >
                      <bdi>{statusLabel}</bdi>
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-4">
                  {/* Comparison Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Current / Previous Plan */}
                    <div className="rounded-xl border border-[#004AAD]/40 bg-white p-3 space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-wide text-[#004AAD]/80">
                        {tr.currentPlanLabel}
                      </div>
                      {hasPreviousPlan ? (
                        <>
                          <div className="text-sm font-black text-[#004AAD]">
                            <bdi>{getLocalizedTierName(prevTierId)}</bdi>
                          </div>
                          {prevCategory ? (
                            <div className="text-[11px] font-semibold text-[#004AAD]/90">
                              <bdi>{resolveCategoryLabel(prevCategory, language)}</bdi>
                            </div>
                          ) : null}
                          <div className="text-xs font-bold text-[#004AAD]">
                            {prevTrack ? (
                              <>
                                <bdi>{resolveCurriculumTrackLabel(prevTrack, language)}</bdi> •{' '}
                              </>
                            ) : null}
                            <bdi dir={/[A-Za-z]/.test(prevLevelDisplay) ? 'ltr' : undefined}>
                              {prevLevelDisplay}
                            </bdi>
                          </div>
                          <div className="pt-1 text-sm font-black tabular-nums">
                            <bdi dir="ltr">{prevRateNum.toLocaleString()}</bdi>{' '}
                            <bdi
                              dir={
                                /[A-Za-z]/.test(prevUnitDisplay) &&
                                !/[\u0600-\u06FF]/.test(prevUnitDisplay)
                                  ? 'ltr'
                                  : undefined
                              }
                            >
                              {prevUnitDisplay}
                            </bdi>
                          </div>
                        </>
                      ) : (
                        <div className="text-xs font-semibold text-[#004AAD]/80 pt-1">
                          {tr.noPreviousPackageLabel}
                        </div>
                      )}
                    </div>

                    {/* Requested New Plan */}
                    <div className="rounded-xl border-2 border-[#004AAD] bg-[#004AAD]/5 p-3 space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-wide text-[#004AAD]">
                        {tr.requestedPlanLabel}
                      </div>
                      <div className="text-sm font-black text-[#004AAD]">
                        <bdi>{getLocalizedTierName(req.requestedTier)}</bdi>
                      </div>
                      {reqCategory ? (
                        <div className="text-[11px] font-semibold text-[#004AAD]/90">
                          <bdi>{resolveCategoryLabel(reqCategory, language)}</bdi>
                        </div>
                      ) : null}
                      <div className="text-xs font-bold text-[#004AAD]">
                        {reqTrack ? (
                          <>
                            <bdi>{resolveCurriculumTrackLabel(reqTrack, language)}</bdi> •{' '}
                          </>
                        ) : null}
                        <bdi dir={/[A-Za-z]/.test(reqLevelDisplay) ? 'ltr' : undefined}>
                          {reqLevelDisplay}
                        </bdi>
                      </div>
                      <div className="pt-1 text-sm font-black tabular-nums">
                        <bdi dir="ltr">{reqRateNum.toLocaleString()}</bdi>{' '}
                        <bdi
                          dir={
                            /[A-Za-z]/.test(reqUnitDisplay) &&
                            !/[\u0600-\u06FF]/.test(reqUnitDisplay)
                              ? 'ltr'
                              : undefined
                          }
                        >
                          {reqUnitDisplay}
                        </bdi>
                      </div>
                    </div>

                    {/* Fee Delta & Coordinator Note */}
                    <div className="rounded-xl border border-[#004AAD]/40 bg-white p-3 space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-wide text-[#004AAD]/80">
                          {tr.feeDeltaLabel}
                        </div>
                        <div className="mt-1">
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-[#004AAD] text-white text-xs font-black tabular-nums">
                            <bdi dir="ltr">{feeDeltaFormatted}</bdi>
                          </span>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-[#004AAD]/15">
                        <div className="text-[10px] font-black uppercase tracking-wide text-[#004AAD]/80 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 shrink-0" />
                          <span>{tr.coordinatorNoteLabel}</span>
                        </div>
                        <p className="text-xs font-semibold text-[#004AAD] mt-0.5 break-words">
                          <bdi>{req.reason ? req.reason : tr.noCoordinatorNoteLabel}</bdi>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Reviewed Audit Meta (if already reviewed) */}
                  {req.reviewedAt ? (
                    <div className="text-[11px] font-bold text-[#004AAD] flex flex-wrap items-center gap-3 px-1">
                      <span>
                        {tr.reviewedAtLabel}:{' '}
                        <bdi dir="ltr">{formatShortTimestamp(req.reviewedAt)}</bdi>
                      </span>
                      {req.reviewedBy ? (
                        <span>
                          {tr.reviewedByLabel}: <bdi>{req.reviewedBy}</bdi>
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Admin Decision Note + Actions */}
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2 border-t border-[#004AAD]/20">
                    <label className="flex-1 space-y-1 text-xs block">
                      <span className="font-black block text-[#004AAD]">
                        {tr.adminDecisionNoteLabel}
                      </span>
                      <input
                        type="text"
                        value={draftNote}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [parent.id]: e.target.value }))
                        }
                        placeholder={tr.adminDecisionNotePlaceholder}
                        className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] placeholder-[#004AAD]/55 text-xs font-semibold"
                      />
                    </label>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onViewParentPdf ? (
                        <button
                          type="button"
                          onClick={() => onViewParentPdf(parent, rowIndex)}
                          className="px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] hover:bg-[#004AAD]/5 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>PDF</span>
                        </button>
                      ) : null}
                      {onDownloadParentPdf ? (
                        <button
                          type="button"
                          onClick={() => onDownloadParentPdf(parent, rowIndex)}
                          className="px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] hover:bg-[#004AAD]/5 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" />
                          <span>PDF</span>
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction('decline', parent)}
                        className="px-3.5 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] hover:bg-[#004AAD]/5 disabled:opacity-50 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{tr.declineBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction('approve', parent)}
                        className="px-4 py-2 rounded-xl border-2 border-[#004AAD] bg-[#004AAD] text-white hover:opacity-95 disabled:opacity-50 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{tr.approveBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminPackageRequestsDesk;

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type {
  ParentRegistration19,
  PricingCatalogConfig,
  PricingCurriculumTrackId,
  PricingPackageTierId,
  PricingServiceCategoryId,
  SupportedLanguage,
} from '../types';
import {
  getRateForTier,
  inferPricingLevelFromRegistration,
  resolveLocalizedPricingCatalog,
} from '../data/pricingPackages';
import { getPricingTranslations } from '../data/pricingTranslations';
import { getParentPdfAndSwitchTranslations } from '../data/parentPdfAndSwitchTranslations';
import { resolveSwitchStatusLabel } from '../utils/parentPackageSummary';

export interface ParentPricingPackagesDeskProps {
  pricingCatalog?: PricingCatalogConfig;
  matchedParentReg?: ParentRegistration19 | null;
  language?: SupportedLanguage;
  isPreview?: boolean;
  onRequestPackageSwitch?: (payload: {
    tier: PricingPackageTierId;
    category: PricingServiceCategoryId;
    curriculumTrack: PricingCurriculumTrackId;
    levelId: string;
    levelLabel: string;
    quotedRateEtb: number;
    billingUnit: string;
    paymentRouting: string;
    replacementGuarantee: string;
    snapshotVersion: number;
    reason?: string;
  }) => Promise<void> | void;
  deskHeaderRight?: React.ReactNode;
}

export const ParentPricingPackagesDesk: React.FC<ParentPricingPackagesDeskProps> = ({
  pricingCatalog,
  matchedParentReg,
  language = 'en',
  isPreview = false,
  onRequestPackageSwitch,
  deskHeaderRight,
}) => {
  const catalog = useMemo(
    () => resolveLocalizedPricingCatalog(pricingCatalog, language),
    [pricingCatalog, language]
  );
  const prTr = useMemo(() => getPricingTranslations(language), [language]);
  const isRtl = language === 'ar';

  const inferredInitial = useMemo(() => {
    if (matchedParentReg?.selectedServiceCategory && matchedParentReg?.selectedPricingLevelId) {
      return {
        category: matchedParentReg.selectedServiceCategory,
        curriculumTrack:
          matchedParentReg.selectedCurriculumTrack ||
          (matchedParentReg.selectedServiceCategory === 'educational_tutoring'
            ? ('ethiopian_national' as PricingCurriculumTrackId)
            : ('skill_level' as PricingCurriculumTrackId)),
        levelRowId: matchedParentReg.selectedPricingLevelId,
      };
    }
    return inferPricingLevelFromRegistration(
      catalog,
      matchedParentReg?.studentGradeLevel || [],
      matchedParentReg?.curriculumTrack || '',
      matchedParentReg?.tutorProgramSubscription || matchedParentReg?.selectedServices || []
    );
  }, [catalog, matchedParentReg]);

  const [selectedCategory, setSelectedCategory] = useState<PricingServiceCategoryId>(inferredInitial.category);
  const [selectedTrack, setSelectedTrack] = useState<PricingCurriculumTrackId>(inferredInitial.curriculumTrack);
  const [selectedLevelId, setSelectedLevelId] = useState<string>(inferredInitial.levelRowId);
  const [selectedTierId, setSelectedTierId] = useState<PricingPackageTierId>(
    matchedParentReg?.selectedPackageTier || 'standard'
  );
  const [isSwitchOpen, setIsSwitchOpen] = useState(false);
  const [switchReason, setSwitchReason] = useState('');
  const [isSubmittingSwitch, setIsSubmittingSwitch] = useState(false);

  useEffect(() => {
    if (matchedParentReg?.selectedPackageTier) {
      setSelectedTierId(matchedParentReg.selectedPackageTier);
    }
    if (matchedParentReg?.selectedServiceCategory) {
      setSelectedCategory(matchedParentReg.selectedServiceCategory);
    }
    if (matchedParentReg?.selectedCurriculumTrack) {
      setSelectedTrack(matchedParentReg.selectedCurriculumTrack);
    }
    if (matchedParentReg?.selectedPricingLevelId) {
      setSelectedLevelId(matchedParentReg.selectedPricingLevelId);
    }
  }, [
    matchedParentReg?.selectedPackageTier,
    matchedParentReg?.selectedServiceCategory,
    matchedParentReg?.selectedCurriculumTrack,
    matchedParentReg?.selectedPricingLevelId,
  ]);

  const activeTiers = useMemo(() => {
    const enabled = catalog.tiers.filter((tr) => tr.active);
    return enabled.length > 0 ? enabled : catalog.tiers;
  }, [catalog.tiers]);

  const filteredRateRows = useMemo(() => {
    const rows = catalog.rateRows.filter(
      (r) =>
        r.active !== false &&
        r.category === selectedCategory &&
        (selectedCategory !== 'educational_tutoring' || r.curriculumTrack === selectedTrack)
    );
    return rows.length > 0 ? rows : catalog.rateRows.filter((r) => r.active !== false);
  }, [catalog.rateRows, selectedCategory, selectedTrack]);

  const activeRow = useMemo(() => {
    return filteredRateRows.find((r) => r.id === selectedLevelId) || filteredRateRows[0];
  }, [filteredRateRows, selectedLevelId]);

  const activeTierObj = useMemo(() => {
    return (
      activeTiers.find((tr) => tr.id === selectedTierId) ||
      activeTiers.find((tr) => tr.id === 'standard') ||
      activeTiers[0]
    );
  }, [activeTiers, selectedTierId]);

  const activeBillingUnit = useMemo(() => {
    if (selectedCategory === 'educational_tutoring') {
      return catalog.educationalBillingUnitConfirmed
        ? catalog.educationalBillingUnitLabel
        : activeRow?.unitLabel || 'ETB*';
    }
    return activeRow?.unitLabel || prTr.rateUnitPerHour;
  }, [
    selectedCategory,
    catalog.educationalBillingUnitConfirmed,
    catalog.educationalBillingUnitLabel,
    activeRow,
    prTr.rateUnitPerHour,
  ]);

  const currentParentTierObj = useMemo(() => {
    const tid = matchedParentReg?.selectedPackageTier;
    if (!tid) return null;
    return catalog.tiers.find((tr) => tr.id === tid) || null;
  }, [catalog.tiers, matchedParentReg?.selectedPackageTier]);

  const currentParentRow = useMemo(() => {
    if (!matchedParentReg?.selectedPricingLevelId) return null;
    return catalog.rateRows.find((r) => r.id === matchedParentReg.selectedPricingLevelId) || null;
  }, [catalog.rateRows, matchedParentReg?.selectedPricingLevelId]);

  const currentQuotedRate = useMemo(() => {
    if (currentParentTierObj && currentParentRow) {
      return getRateForTier(currentParentRow, currentParentTierObj.id);
    }
    return typeof matchedParentReg?.quotedRateEtb === 'number' && matchedParentReg.quotedRateEtb > 0
      ? matchedParentReg.quotedRateEtb
      : getRateForTier(activeRow, activeTierObj.id);
  }, [currentParentTierObj, currentParentRow, matchedParentReg?.quotedRateEtb, activeRow, activeTierObj.id]);

  const currentBillingUnit = useMemo(() => {
    if (currentParentRow) {
      if (currentParentRow.category === 'educational_tutoring') {
        return catalog.educationalBillingUnitConfirmed
          ? catalog.educationalBillingUnitLabel
          : currentParentRow.unitLabel || 'ETB*';
      }
      return currentParentRow.unitLabel || prTr.rateUnitPerHour;
    }
    return matchedParentReg?.pricingBillingUnit || activeBillingUnit;
  }, [
    currentParentRow,
    catalog.educationalBillingUnitConfirmed,
    catalog.educationalBillingUnitLabel,
    prTr.rateUnitPerHour,
    matchedParentReg?.pricingBillingUnit,
    activeBillingUnit,
  ]);

  const getLocalizedTierTitle = (tierId: PricingPackageTierId, fallbackTitle?: string) => {
    if (fallbackTitle) return fallbackTitle;
    const found = catalog.tiers.find((t) => t.id === tierId);
    if (found?.title) return found.title;
    if (tierId === 'basic') return prTr.tierBasicName;
    if (tierId === 'standard') return prTr.tierStandardName;
    return prTr.tierPremiumName;
  };

  const getTaglineForCategory = (tier: PricingCatalogConfig['tiers'][number], cat: PricingServiceCategoryId) => {
    if (cat === 'educational_tutoring') return tier.taglineEducational;
    if (cat === 'language_digital_art_spiritual') return tier.taglineSkills;
    return tier.taglinePsychological;
  };

  const handleConfirmSwitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRequestPackageSwitch || isPreview || !activeRow) return;
    setIsSubmittingSwitch(true);
    try {
      const rate = getRateForTier(activeRow, activeTierObj.id);
      await onRequestPackageSwitch({
        tier: activeTierObj.id,
        category: selectedCategory,
        curriculumTrack: selectedTrack,
        levelId: activeRow.id,
        levelLabel: activeRow.levelLabel,
        quotedRateEtb: rate,
        billingUnit: activeBillingUnit,
        paymentRouting: activeTierObj.paymentRoutingLabel,
        replacementGuarantee: activeTierObj.replacementGuaranteeNote,
        snapshotVersion: catalog.version,
        reason: switchReason.trim() || undefined,
      });
      setIsSwitchOpen(false);
      setSwitchReason('');
    } finally {
      setIsSubmittingSwitch(false);
    }
  };

  const rateSections: Array<{
    title: string;
    category: PricingServiceCategoryId;
    track?: PricingCurriculumTrackId;
    isEducational: boolean;
  }> = [
    {
      title: `${prTr.catEducational} — ${prTr.trackEthiopianNational}`,
      category: 'educational_tutoring',
      track: 'ethiopian_national',
      isEducational: true,
    },
    {
      title: `${prTr.catEducational} — ${prTr.trackInternational}`,
      category: 'educational_tutoring',
      track: 'international',
      isEducational: true,
    },
    {
      title: prTr.catLanguageDigitalArtSpiritual,
      category: 'language_digital_art_spiritual',
      isEducational: false,
    },
    {
      title: prTr.catPsychological,
      category: 'psychological_support',
      isEducational: false,
    },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-6 pb-20 sm:pb-10 text-[#004AAD]">
      {/* Desk Banner Header */}
      <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-[#004AAD] flex items-center gap-2">
              <Layers className="w-6 h-6 shrink-0 text-[#004AAD]" />
              <span>{prTr.deskHeaderTitle}</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-lg border border-[#004AAD] bg-[#004AAD]/5 text-[11px] font-black uppercase">
              {catalog.educationalBillingUnitConfirmed
                ? prTr.billingUnitConfirmedBadge
                : catalog.educationalBillingPendingBadge || prTr.billingUnitPendingBadge}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#004AAD]/85 max-w-3xl">
            {prTr.deskHeaderSubtitle}
          </p>
        </div>
        {deskHeaderRight && <div className="shrink-0">{deskHeaderRight}</div>}
      </div>

      {/* Current Active / Selected Package Summary */}
      {!isPreview && (
        <div className="bg-[#004AAD] text-white border-2 border-[#004AAD] rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-black uppercase tracking-wider text-white/80">
                {prTr.currentPackageCardTitle}
              </p>
              {matchedParentReg?.selectedPackageTier ? (
                <>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3 className="text-xl sm:text-2xl font-black">
                      {getLocalizedTierTitle(
                        matchedParentReg.selectedPackageTier,
                        currentParentTierObj?.title
                      )}
                    </h3>
                    <span className="text-xs font-bold text-white/90">
                      ·{' '}
                      <bdi
                        dir={
                          /[A-Za-z]/.test(
                            currentParentRow?.levelLabel ||
                              matchedParentReg.selectedPricingLevelLabel ||
                              activeRow?.levelLabel ||
                              ''
                          )
                            ? 'ltr'
                            : undefined
                        }
                      >
                        {currentParentRow?.levelLabel ||
                          matchedParentReg.selectedPricingLevelLabel ||
                          activeRow?.levelLabel ||
                          ''}
                      </bdi>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/90">
                    <span>
                      {prTr.paymentRoutingLabel}:{' '}
                      {currentParentTierObj?.paymentRoutingLabel ||
                        matchedParentReg.packagePaymentRouting ||
                        catalog.paymentRoutingStandardPremiumNote}
                    </span>
                    <span>·</span>
                    <span>
                      {prTr.replacementGuaranteeLabel}:{' '}
                      {currentParentTierObj?.replacementGuaranteeNote ||
                        matchedParentReg.packageReplacementGuarantee ||
                        catalog.replacementGuaranteeSummary}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-sm font-bold text-white/95">{prTr.noPackageSelectedYet}</p>
              )}
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <div className="bg-white text-[#004AAD] px-4 py-2.5 rounded-xl border border-white text-end">
                <p className="text-[10px] font-black uppercase tracking-wide text-[#004AAD]/80">
                  {prTr.quotedFeeLabel}
                </p>
                <p className="text-xl font-black tabular-nums">
                  <bdi dir="ltr">{currentQuotedRate.toLocaleString()}</bdi>{' '}
                  <bdi
                    dir={
                      /[A-Za-z]/.test(currentBillingUnit) && !/[\u0600-\u06FF]/.test(currentBillingUnit)
                        ? 'ltr'
                        : undefined
                    }
                  >
                    {currentBillingUnit}
                  </bdi>
                </p>
              </div>
              {onRequestPackageSwitch && (
                <button
                  type="button"
                  onClick={() => setIsSwitchOpen((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white text-[#004AAD] hover:bg-white/90 border border-white text-xs font-black transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>{prTr.switchPackageBtn}</span>
                </button>
              )}
            </div>
          </div>

          {matchedParentReg?.packageSwitchRequest && (() => {
            const req = matchedParentReg.packageSwitchRequest;
            const reqRow = catalog.rateRows.find(
              (r) => r.id === req.requestedLevelId
            );
            const reqLevelDisplay =
              reqRow?.levelLabel || req.requestedLevelLabel;
            const reqUnitDisplay =
              reqRow?.unitLabel || req.billingUnit;
            const pdfSwitchTr = getParentPdfAndSwitchTranslations(language);
            const statusText = resolveSwitchStatusLabel(req.status, language);
            return (
              <div className="p-3 rounded-xl bg-white/10 border border-white/25 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-white text-[#004AAD] font-black me-1.5">
                      <bdi>{statusText}</bdi>
                    </span>
                    {prTr.switchPendingLabel}:{' '}
                    {getLocalizedTierTitle(req.requestedTier)} ·{' '}
                    <bdi dir={/[A-Za-z]/.test(reqLevelDisplay) ? 'ltr' : undefined}>
                      {reqLevelDisplay}
                    </bdi>{' '}
                    ·{' '}
                    <bdi dir="ltr">
                      {req.quotedRateEtb.toLocaleString()}
                    </bdi>{' '}
                    <bdi
                      dir={
                        /[A-Za-z]/.test(reqUnitDisplay) && !/[\u0600-\u06FF]/.test(reqUnitDisplay)
                          ? 'ltr'
                          : undefined
                      }
                    >
                      {reqUnitDisplay}
                    </bdi>
                  </span>
                  {req.reason && (
                    <span className="text-white/90 italic">
                      “<bdi>{req.reason}</bdi>”
                    </span>
                  )}
                </div>
                {req.adminNote && (
                  <p className="text-[11px] font-bold text-white/95">
                    {pdfSwitchTr.adminDecisionNoteLabel}: <bdi>{req.adminNote}</bdi>
                  </p>
                )}
              </div>
            );
          })()}

          {isSwitchOpen && onRequestPackageSwitch && (
            <form
              onSubmit={handleConfirmSwitch}
              className="p-4 rounded-xl bg-white text-[#004AAD] border-2 border-white space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-black">{prTr.switchRequestTitle}</h4>
                <button
                  type="button"
                  onClick={() => setIsSwitchOpen(false)}
                  className="text-xs font-bold underline cursor-pointer"
                >
                  {prTr.adminCancelBtn}
                </button>
              </div>
              <p className="text-xs font-bold">
                {prTr.tierSnapshotLabel}: {activeTierObj.title} ·{' '}
                <bdi dir={/[A-Za-z]/.test(activeRow?.levelLabel || '') ? 'ltr' : undefined}>
                  {activeRow?.levelLabel || ''}
                </bdi>{' '}
                —{' '}
                <bdi dir="ltr" className="tabular-nums font-black">
                  {getRateForTier(activeRow, activeTierObj.id).toLocaleString()}
                </bdi>{' '}
                <bdi
                  dir={
                    /[A-Za-z]/.test(activeBillingUnit) && !/[\u0600-\u06FF]/.test(activeBillingUnit)
                      ? 'ltr'
                      : undefined
                  }
                >
                  {activeBillingUnit}
                </bdi>
              </p>
              <div>
                <label className="block text-[11px] font-black mb-1">{prTr.switchRequestReasonLabel}</label>
                <textarea
                  rows={2}
                  value={switchReason}
                  onChange={(e) => setSwitchReason(e.target.value)}
                  placeholder={prTr.switchRequestReasonPlaceholder}
                  className="w-full px-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={isSubmittingSwitch}
                  className="px-5 py-2.5 rounded-xl bg-[#004AAD] text-white hover:bg-[#003a8c] text-xs font-black cursor-pointer disabled:opacity-60"
                >
                  {prTr.submitSwitchRequestBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Interactive Package Comparison Filters + Cards */}
      <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#004AAD]/20 pb-3">
          <div>
            <h3 className="text-lg font-black text-[#004AAD]">{prTr.compareAllPackagesTitle}</h3>
            <p className="text-xs font-medium text-[#004AAD]/80 mt-0.5">
              {selectedCategory === 'educational_tutoring'
                ? catalog.educationalDisclaimerNote
                : catalog.hourlyDisclaimerNote}
            </p>
          </div>
        </div>

        {/* Category + Track + Level Controls */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {(
              [
                { id: 'educational_tutoring', label: prTr.catEducational },
                { id: 'language_digital_art_spiritual', label: prTr.catLanguageDigitalArtSpiritual },
                { id: 'psychological_support', label: prTr.catPsychological },
              ] as Array<{ id: PricingServiceCategoryId; label: string }>
            ).map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    const nextTrack: PricingCurriculumTrackId =
                      cat.id === 'educational_tutoring' ? 'ethiopian_national' : 'skill_level';
                    const firstRow = catalog.rateRows.find(
                      (r) =>
                        r.active !== false &&
                        r.category === cat.id &&
                        (cat.id !== 'educational_tutoring' || r.curriculumTrack === nextTrack)
                    );
                    setSelectedCategory(cat.id);
                    setSelectedTrack(nextTrack);
                    if (firstRow) setSelectedLevelId(firstRow.id);
                  }}
                  className={`text-start px-3.5 py-2.5 rounded-xl border-2 text-xs font-black transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#004AAD] text-white border-[#004AAD]'
                      : 'bg-white text-[#004AAD] border-[#004AAD]/35 hover:border-[#004AAD]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {selectedCategory === 'educational_tutoring' && (
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'ethiopian_national', label: prTr.trackEthiopianNational },
                    { id: 'international', label: prTr.trackInternational },
                  ] as Array<{ id: PricingCurriculumTrackId; label: string }>
                ).map((tr) => {
                  const isActive = selectedTrack === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => {
                        setSelectedTrack(tr.id);
                        const first = catalog.rateRows.find(
                          (r) =>
                            r.active !== false &&
                            r.category === 'educational_tutoring' &&
                            r.curriculumTrack === tr.id
                        );
                        if (first) setSelectedLevelId(first.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#004AAD] text-white border-[#004AAD]'
                          : 'bg-white text-[#004AAD] border-[#004AAD]/40 hover:border-[#004AAD]'
                      }`}
                    >
                      {tr.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              {filteredRateRows.map((row) => {
                const isActive = activeRow?.id === row.id;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setSelectedLevelId(row.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#004AAD] text-white border-[#004AAD]'
                        : 'bg-white text-[#004AAD] border-[#004AAD]/40 hover:border-[#004AAD]'
                    }`}
                  >
                    <bdi dir={/[A-Za-z]/.test(row.levelLabel) ? 'ltr' : undefined}>
                      {row.levelLabel}
                    </bdi>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side-by-side Tier Comparison Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {activeTiers.map((tier) => {
            const isSelected = selectedTierId === tier.id;
            const rate = getRateForTier(activeRow, tier.id);
            return (
              <div
                key={tier.id}
                onClick={() => setSelectedTierId(tier.id)}
                className={`rounded-2xl border-2 p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#004AAD] text-white border-[#004AAD] shadow-md'
                    : 'bg-white text-[#004AAD] border-[#004AAD]/35 hover:border-[#004AAD]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-black">
                        {getLocalizedTierTitle(tier.id, tier.title)}
                      </h4>
                      <p
                        className={`text-[11px] font-bold mt-0.5 ${
                          isSelected ? 'text-white/90' : 'text-[#004AAD]/75'
                        }`}
                      >
                        {tier.designedFor}
                      </p>
                    </div>
                    {(isSelected || tier.featured) && (
                      <span
                        className={`px-2.5 py-0.5 rounded-md border text-[10px] font-black uppercase shrink-0 ${
                          isSelected
                            ? 'bg-white text-[#004AAD] border-white'
                            : 'bg-[#004AAD] text-white border-[#004AAD]'
                        }`}
                      >
                        {isSelected ? prTr.selectedLabel : prTr.recommendedLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 border-y py-2.5 border-current/20">
                    <bdi dir="ltr" className="text-2xl sm:text-3xl font-black tabular-nums">
                      {rate.toLocaleString()}
                    </bdi>
                    <bdi
                      dir={
                        /[A-Za-z]/.test(activeBillingUnit) && !/[\u0600-\u06FF]/.test(activeBillingUnit)
                          ? 'ltr'
                          : undefined
                      }
                      className={`text-xs font-bold ${isSelected ? 'text-white/90' : 'text-[#004AAD]/85'}`}
                    >
                      {activeBillingUnit}
                    </bdi>
                  </div>

                  <p className={`text-xs font-semibold leading-relaxed ${isSelected ? 'text-white/95' : 'text-[#004AAD]/90'}`}>
                    {getTaglineForCategory(tier, selectedCategory)}
                  </p>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black uppercase tracking-wide opacity-80">
                      {prTr.includedFeaturesTitle}
                    </p>
                    <ul className="space-y-1 text-xs">
                      {tier.includedFeatures.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {tier.excludedFeatures.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-black uppercase tracking-wide opacity-80">
                        {prTr.notIncludedTitle}
                      </p>
                      <ul className="space-y-1 text-xs opacity-90">
                        {tier.excludedFeatures.map((excl, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{excl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-current/20 space-y-1.5 text-[11px] font-bold">
                  <p className="flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {prTr.paymentRoutingLabel}: {tier.paymentRoutingLabel}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {prTr.replacementGuaranteeLabel}: {tier.replacementGuaranteeNote}
                    </span>
                  </p>
                  {!isPreview && onRequestPackageSwitch && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTierId(tier.id);
                        setIsSwitchOpen(true);
                      }}
                      className={`mt-2 w-full py-2 rounded-xl border text-xs font-black transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white text-[#004AAD] border-white hover:bg-white/90'
                          : 'bg-[#004AAD] text-white border-[#004AAD] hover:bg-[#003a8c]'
                      }`}
                    >
                      {prTr.switchPackageBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Rate Schedule Matrix */}
      <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#004AAD]/20 pb-3">
          <h3 className="text-lg font-black text-[#004AAD]">{prTr.fullRateScheduleTitle}</h3>
          <span className="text-xs font-bold text-[#004AAD]/85">
            {catalog.educationalBillingUnitConfirmed
              ? catalog.educationalBillingUnitLabel
              : catalog.educationalBillingPendingBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {rateSections.map((sec) => {
            const rows = catalog.rateRows.filter(
              (r) =>
                r.active !== false &&
                r.category === sec.category &&
                (!sec.track || r.curriculumTrack === sec.track)
            );
            if (rows.length === 0) return null;
            const unitHeader = sec.isEducational
              ? catalog.educationalBillingUnitConfirmed
                ? catalog.educationalBillingUnitLabel
                : rows[0]?.unitLabel || 'ETB*'
              : rows[0]?.unitLabel || prTr.rateUnitPerHour;

            return (
              <div
                key={`${sec.category}-${sec.track || 'all'}`}
                className="border-2 border-[#004AAD]/25 rounded-xl overflow-hidden"
              >
                <div className="bg-[#004AAD] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                  <h4 className="text-xs sm:text-sm font-black">{sec.title}</h4>
                  <span className="text-[10px] font-black uppercase bg-white text-[#004AAD] px-2 py-0.5 rounded shrink-0">
                    <bdi
                      dir={
                        /[A-Za-z]/.test(unitHeader) && !/[\u0600-\u06FF]/.test(unitHeader)
                          ? 'ltr'
                          : undefined
                      }
                    >
                      {unitHeader}
                    </bdi>
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-[#004AAD]">
                    <thead>
                      <tr className="border-b border-[#004AAD]/20 bg-[#004AAD]/5 font-black">
                        <th className="text-start px-3 py-2">{prTr.selectLevelLabel}</th>
                        <th className="text-end px-3 py-2">{prTr.tierBasicName}</th>
                        <th className="text-end px-3 py-2">{prTr.tierStandardName}</th>
                        <th className="text-end px-3 py-2">{prTr.tierPremiumName}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className="border-b border-[#004AAD]/10 last:border-b-0">
                          <td className="px-3 py-2 font-bold text-start">
                            <bdi dir={/[A-Za-z]/.test(r.levelLabel) ? 'ltr' : undefined}>
                              {r.levelLabel}
                            </bdi>
                          </td>
                          <td className="px-3 py-2 text-end font-bold tabular-nums">
                            <bdi dir="ltr">{r.basicRateEtb.toLocaleString()}</bdi>
                          </td>
                          <td className="px-3 py-2 text-end font-bold tabular-nums">
                            <bdi dir="ltr">{r.standardRateEtb.toLocaleString()}</bdi>
                          </td>
                          <td className="px-3 py-2 text-end font-black tabular-nums">
                            <bdi dir="ltr">{r.premiumRateEtb.toLocaleString()}</bdi>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Service Terms & Official Brochure Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border-2 border-[#004AAD] rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-black text-[#004AAD]">{prTr.serviceTermsTitle}</h3>
          <ol className="space-y-2 text-xs text-[#004AAD] font-medium list-decimal ps-5">
            {catalog.serviceTerms.map((term, idx) => (
              <li key={idx} className="leading-relaxed">
                {term}
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <h3 className="text-base font-black text-[#004AAD]">{prTr.contactBrochureTitle}</h3>
            <div className="space-y-2 text-xs font-bold text-[#004AAD]">
              <a
                href={catalog.contactWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:underline"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>
                  {prTr.websiteLabel}: <bdi dir="ltr">{catalog.contactWebsite}</bdi>
                </span>
              </a>
              <a href={`mailto:${catalog.contactEmail}`} className="flex items-center gap-2 hover:underline">
                <Mail className="w-4 h-4 shrink-0" />
                <span>
                  {prTr.emailLabel}: <bdi dir="ltr">{catalog.contactEmail}</bdi>
                </span>
              </a>
              <a
                href={catalog.contactTelegram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:underline"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>
                  {prTr.telegramLabel}: <bdi dir="ltr">{catalog.contactTelegram}</bdi>
                </span>
              </a>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#004AAD]/20">
            {(catalog.contactPhones || []).map((ph, idx) => (
              <a
                key={idx}
                href={`tel:${ph.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#004AAD] text-xs font-black hover:bg-[#004AAD] hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <bdi dir="ltr">{ph}</bdi>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Layers,
  Pencil,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import type {
  PricingCatalogConfig,
  PricingCurriculumTrackId,
  PricingPackageTierId,
  PricingRateRow,
  PricingServiceCategoryId,
  SupportedLanguage,
} from '../types';
import {
  applyCatalogLocaleEdit,
  createDefaultPricingCatalog,
  normalizePricingCatalog,
  PRICING_LOCALE_OPTIONS,
  resolveLocalizedPricingCatalog,
} from '../data/pricingPackages';
import { getPricingTranslations } from '../data/pricingTranslations';
import { ParentPricingPackagesDesk } from './ParentPricingPackagesDesk';

export interface AdminPricingPackagesDeskProps {
  pricingCatalog?: PricingCatalogConfig;
  language?: SupportedLanguage;
  onUpdatePricingCatalog?: (nextCatalog: PricingCatalogConfig) => Promise<void> | void;
  onResetPricingCatalog?: () => Promise<void> | void;
  deskHeaderRight?: React.ReactNode;
}

export const AdminPricingPackagesDesk: React.FC<AdminPricingPackagesDeskProps> = ({
  pricingCatalog,
  language = 'en',
  onUpdatePricingCatalog,
  onResetPricingCatalog,
  deskHeaderRight,
}) => {
  const canonicalCatalog = useMemo(
    () => (pricingCatalog ? normalizePricingCatalog(pricingCatalog) : createDefaultPricingCatalog()),
    [pricingCatalog]
  );
  const prTr = useMemo(() => getPricingTranslations(language), [language]);
  const isRtl = language === 'ar';

  const [editLocale, setEditLocale] = useState<SupportedLanguage>(language);
  useEffect(() => {
    setEditLocale(language);
  }, [language]);

  const resolvedForEditLocale = useMemo(
    () => resolveLocalizedPricingCatalog(canonicalCatalog, editLocale),
    [canonicalCatalog, editLocale]
  );

  const [draft, setDraft] = useState<PricingCatalogConfig>(resolvedForEditLocale);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setDraft(resolvedForEditLocale);
  }, [resolvedForEditLocale]);

  const updateTier = (
    tierId: PricingPackageTierId,
    patch: Partial<PricingCatalogConfig['tiers'][number]>
  ) => {
    setDraft((prev) => ({
      ...prev,
      tiers: prev.tiers.map((t) => (t.id === tierId ? { ...t, ...patch } : t)),
    }));
  };

  const updateRateRow = (rowId: string, patch: Partial<PricingRateRow>) => {
    setDraft((prev) => ({
      ...prev,
      rateRows: prev.rateRows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)),
    }));
  };

  const handleSave = async () => {
    if (!onUpdatePricingCatalog) return;
    setIsSaving(true);
    try {
      const mergedCatalog = applyCatalogLocaleEdit(canonicalCatalog, editLocale, draft);
      await onUpdatePricingCatalog(mergedCatalog);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    if (!onResetPricingCatalog) return;
    setIsSaving(true);
    try {
      await onResetPricingCatalog();
      setConfirmResetOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const matrixGroups: Array<{
    key: string;
    title: string;
    category: PricingServiceCategoryId;
    track?: PricingCurriculumTrackId;
  }> = [
    {
      key: 'edu-nat',
      title: `${prTr.catEducational} — ${prTr.trackEthiopianNational}`,
      category: 'educational_tutoring',
      track: 'ethiopian_national',
    },
    {
      key: 'edu-intl',
      title: `${prTr.catEducational} — ${prTr.trackInternational}`,
      category: 'educational_tutoring',
      track: 'international',
    },
    {
      key: 'skills',
      title: prTr.catLanguageDigitalArtSpiritual,
      category: 'language_digital_art_spiritual',
    },
    {
      key: 'psych',
      title: prTr.catPsychological,
      category: 'psychological_support',
    },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-5 text-[#004AAD]">
      {/* Desk Action Header */}
      <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <Layers className="w-5 h-5 shrink-0" />
                <span>{prTr.adminDeskTitle}</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-lg border border-[#004AAD] bg-[#004AAD]/5 text-[11px] font-black tabular-nums">
                v<bdi dir="ltr">{draft.version}</bdi>
              </span>
            </div>
            <p className="text-xs font-medium text-[#004AAD]/85 mt-1">
              {prTr.adminDeskSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPreviewMode((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] hover:bg-[#004AAD] hover:text-white text-xs font-black transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              {isPreviewMode ? (
                <>
                  <Pencil className="w-3.5 h-3.5 shrink-0" />
                  <span>{prTr.adminEditModeToggle}</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>{prTr.adminLivePreviewToggle}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              disabled={isSaving}
              className="px-3.5 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] hover:bg-[#004AAD] hover:text-white text-xs font-black transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{prTr.adminResetCatalogBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#004AAD] text-white hover:bg-[#003a8c] border-2 border-[#004AAD] text-xs font-black transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{prTr.adminSaveCatalogBtn}</span>
            </button>

            {deskHeaderRight}
          </div>
        </div>

        {/* Editing Locale Selector (Isolates overrides per locale without overwriting the other 10 languages) */}
        <div className="pt-3 border-t border-[#004AAD]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <label htmlFor="admin-pricing-locale-select" className="font-black text-[#004AAD]">
              {prTr.adminCatalogLocaleLabel}:
            </label>
            <select
              id="admin-pricing-locale-select"
              value={editLocale}
              onChange={(e) => setEditLocale(e.target.value as SupportedLanguage)}
              className="px-3 py-1.5 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-black cursor-pointer"
            >
              {PRICING_LOCALE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] font-medium text-[#004AAD]/80 max-w-2xl">
            {prTr.adminCatalogLocaleHint}
          </p>
        </div>

        {confirmResetOpen && (
          <div className="p-3.5 rounded-xl bg-[#004AAD] text-white flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold">{prTr.adminResetConfirmPrompt}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-white text-white text-xs font-bold cursor-pointer hover:bg-white/10"
              >
                {prTr.adminCancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                disabled={isSaving}
                className="px-3.5 py-1.5 rounded-lg bg-white text-[#004AAD] text-xs font-black cursor-pointer hover:bg-white/90"
              >
                {prTr.adminConfirmBtn}
              </button>
            </div>
          </div>
        )}
      </div>

      {isPreviewMode ? (
        <div className="border-2 border-dashed border-[#004AAD] rounded-2xl p-4 sm:p-5 bg-white">
          <ParentPricingPackagesDesk
            pricingCatalog={applyCatalogLocaleEdit(canonicalCatalog, editLocale, draft)}
            language={editLocale}
            isPreview
          />
        </div>
      ) : (
        <>
          {/* 1. Educational Billing Unit Confirmation Control */}
          <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#004AAD]/20 pb-3">
              <h4 className="text-base font-black flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>
                  {draft.educationalBillingUnitConfirmed
                    ? prTr.billingUnitConfirmedBadge
                    : prTr.billingUnitPendingBadge}
                </span>
              </h4>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-[#004AAD]/5 cursor-pointer text-xs font-black">
                <input
                  type="checkbox"
                  checked={draft.educationalBillingUnitConfirmed}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      educationalBillingUnitConfirmed: e.target.checked,
                    }))
                  }
                  className="accent-[#004AAD] w-4 h-4"
                />
                <span>{prTr.adminBillingUnitToggleLabel}</span>
              </label>
            </div>

            <div
              dir={editLocale === 'ar' ? 'rtl' : 'ltr'}
              className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"
            >
              <div>
                <label className="block font-black mb-1">{prTr.adminBillingUnitInputLabel}</label>
                <input
                  type="text"
                  value={draft.educationalBillingUnitLabel}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, educationalBillingUnitLabel: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] font-bold"
                />
              </div>
              <div>
                <label className="block font-black mb-1">{prTr.adminPendingBadgeInputLabel}</label>
                <input
                  type="text"
                  value={draft.educationalBillingPendingBadge}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, educationalBillingPendingBadge: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] font-bold"
                />
              </div>
              <div>
                <label className="block font-black mb-1">{prTr.catEducational}</label>
                <textarea
                  rows={2}
                  value={draft.educationalDisclaimerNote}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, educationalDisclaimerNote: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD]"
                />
              </div>
              <div>
                <label className="block font-black mb-1">{prTr.rateUnitPerHour}</label>
                <textarea
                  rows={2}
                  value={draft.hourlyDisclaimerNote}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, hourlyDisclaimerNote: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD]"
                />
              </div>
            </div>
          </div>

          {/* 2. Package Tier Cards Configuration (Basic / Standard / Premium) */}
          <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-4 sm:p-6 space-y-4">
            <h4 className="text-base font-black border-b border-[#004AAD]/20 pb-2.5">
              {prTr.adminTierConfigTitle}
            </h4>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" dir={editLocale === 'ar' ? 'rtl' : 'ltr'}>
              {draft.tiers.map((tier) => {
                const localizedTierHeading =
                  tier.id === 'basic'
                    ? prTr.tierBasicName
                    : tier.id === 'standard'
                    ? prTr.tierStandardName
                    : prTr.tierPremiumName;
                return (
                  <div
                    key={tier.id}
                    className="rounded-2xl border-2 border-[#004AAD] p-4 space-y-3 text-xs bg-white"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#004AAD]/20">
                      <span className="text-sm font-black">{localizedTierHeading}</span>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1 cursor-pointer font-bold">
                          <input
                            type="checkbox"
                            checked={tier.active}
                            onChange={(e) => updateTier(tier.id, { active: e.target.checked })}
                            className="accent-[#004AAD]"
                          />
                          <span>{tier.active ? prTr.activeLabel : prTr.inactiveLabel}</span>
                        </label>
                        <label className="inline-flex items-center gap-1 cursor-pointer font-bold">
                          <input
                            type="checkbox"
                            checked={tier.featured}
                            onChange={(e) => updateTier(tier.id, { featured: e.target.checked })}
                            className="accent-[#004AAD]"
                          />
                          <span>{prTr.adminTierFeaturedLabel}</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.adminTierTitleInput}</label>
                      <input
                        type="text"
                        value={tier.title}
                        onChange={(e) => updateTier(tier.id, { title: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD] font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.designedForLabel}</label>
                      <input
                        type="text"
                        value={tier.designedFor}
                        onChange={(e) => updateTier(tier.id, { designedFor: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.serviceApproachLabel}</label>
                      <input
                        type="text"
                        value={tier.serviceApproach}
                        onChange={(e) => updateTier(tier.id, { serviceApproach: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.adminTaglineEduLabel}</label>
                      <input
                        type="text"
                        value={tier.taglineEducational}
                        onChange={(e) =>
                          updateTier(tier.id, { taglineEducational: e.target.value })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.adminTaglineSkillsLabel}</label>
                      <input
                        type="text"
                        value={tier.taglineSkills}
                        onChange={(e) => updateTier(tier.id, { taglineSkills: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.adminTaglinePsychLabel}</label>
                      <input
                        type="text"
                        value={tier.taglinePsychological}
                        onChange={(e) =>
                          updateTier(tier.id, { taglinePsychological: e.target.value })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.paymentRoutingLabel}</label>
                      <input
                        type="text"
                        value={tier.paymentRoutingLabel}
                        onChange={(e) => updateTier(tier.id, { paymentRoutingLabel: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.replacementGuaranteeLabel}</label>
                      <input
                        type="text"
                        value={tier.replacementGuaranteeNote}
                        onChange={(e) =>
                          updateTier(tier.id, { replacementGuaranteeNote: e.target.value })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD]"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.adminIncludedLinesHint}</label>
                      <textarea
                        rows={5}
                        value={tier.includedFeatures.join('\n')}
                        onChange={(e) =>
                          updateTier(tier.id, {
                            includedFeatures: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD] leading-snug"
                      />
                    </div>

                    <div>
                      <label className="block font-black mb-1">{prTr.adminExcludedLinesHint}</label>
                      <textarea
                        rows={3}
                        value={tier.excludedFeatures.join('\n')}
                        onChange={(e) =>
                          updateTier(tier.id, {
                            excludedFeatures: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#004AAD] bg-white text-[#004AAD] leading-snug"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Editable Rate Matrix Tables */}
          <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-4 sm:p-6 space-y-4">
            <h4 className="text-base font-black border-b border-[#004AAD]/20 pb-2.5">
              {prTr.adminRateTableTitle}
            </h4>

            <div className="space-y-4">
              {matrixGroups.map((grp) => {
                const rows = draft.rateRows.filter(
                  (r) =>
                    r.category === grp.category &&
                    (!grp.track || r.curriculumTrack === grp.track)
                );
                return (
                  <div
                    key={grp.key}
                    className="border-2 border-[#004AAD]/30 rounded-xl overflow-hidden"
                  >
                    <div className="bg-[#004AAD] text-white px-4 py-2 text-xs font-black">
                      {grp.title}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[#004AAD]/5 border-b border-[#004AAD]/20 font-black">
                            <th className="text-start p-2.5">{prTr.selectLevelLabel}</th>
                            <th className="text-start p-2.5">{prTr.unitColumnLabel}</th>
                            <th className="text-end p-2.5">{prTr.tierBasicName}</th>
                            <th className="text-end p-2.5">{prTr.tierStandardName}</th>
                            <th className="text-end p-2.5">{prTr.tierPremiumName}</th>
                            <th className="text-center p-2.5">{prTr.activeLabel}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((r) => (
                            <tr key={r.id} className="border-b border-[#004AAD]/10 last:border-b-0">
                              <td className="p-2 min-w-[140px]">
                                <input
                                  type="text"
                                  dir={editLocale === 'ar' && !/[A-Za-z]/.test(r.levelLabel) ? 'rtl' : 'ltr'}
                                  value={r.levelLabel}
                                  onChange={(e) => updateRateRow(r.id, { levelLabel: e.target.value })}
                                  className="w-full px-2.5 py-1 rounded-lg border border-[#004AAD]/50 bg-white text-[#004AAD] font-bold"
                                />
                              </td>
                              <td className="p-2 min-w-[100px]">
                                <input
                                  type="text"
                                  dir={editLocale === 'ar' && /[\u0600-\u06FF]/.test(r.unitLabel) ? 'rtl' : 'ltr'}
                                  value={r.unitLabel}
                                  onChange={(e) => updateRateRow(r.id, { unitLabel: e.target.value })}
                                  className="w-full px-2.5 py-1 rounded-lg border border-[#004AAD]/50 bg-white text-[#004AAD] font-bold"
                                />
                              </td>
                              <td className="p-2 text-end">
                                <input
                                  type="number"
                                  dir="ltr"
                                  min={0}
                                  value={r.basicRateEtb}
                                  onChange={(e) =>
                                    updateRateRow(r.id, { basicRateEtb: Math.max(0, Number(e.target.value) || 0) })
                                  }
                                  className="w-24 px-2.5 py-1 rounded-lg border border-[#004AAD]/50 bg-white text-[#004AAD] font-bold text-end tabular-nums"
                                />
                              </td>
                              <td className="p-2 text-end">
                                <input
                                  type="number"
                                  dir="ltr"
                                  min={0}
                                  value={r.standardRateEtb}
                                  onChange={(e) =>
                                    updateRateRow(r.id, {
                                      standardRateEtb: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="w-24 px-2.5 py-1 rounded-lg border border-[#004AAD]/50 bg-white text-[#004AAD] font-bold text-end tabular-nums"
                                />
                              </td>
                              <td className="p-2 text-end">
                                <input
                                  type="number"
                                  dir="ltr"
                                  min={0}
                                  value={r.premiumRateEtb}
                                  onChange={(e) =>
                                    updateRateRow(r.id, {
                                      premiumRateEtb: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="w-24 px-2.5 py-1 rounded-lg border border-[#004AAD]/50 bg-white text-[#004AAD] font-black text-end tabular-nums"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={r.active}
                                  onChange={(e) => updateRateRow(r.id, { active: e.target.checked })}
                                  className="accent-[#004AAD] w-4 h-4 cursor-pointer"
                                />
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

          {/* 4. Service Terms & Payment Routing Notes */}
          <div className="bg-white border-2 border-[#004AAD] rounded-2xl p-4 sm:p-6 space-y-3 text-xs">
            <h4 className="text-base font-black border-b border-[#004AAD]/20 pb-2">
              {prTr.adminServiceTermsEditorTitle}
            </h4>
            <div
              dir={editLocale === 'ar' ? 'rtl' : 'ltr'}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              <div>
                <label className="block font-black mb-1">{prTr.tierBasicName} · {prTr.paymentRoutingLabel}</label>
                <input
                  type="text"
                  value={draft.paymentRoutingBasicNote}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, paymentRoutingBasicNote: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD]"
                />
              </div>
              <div>
                <label className="block font-black mb-1">
                  {prTr.tierStandardName}/{prTr.tierPremiumName} · {prTr.paymentRoutingLabel}
                </label>
                <input
                  type="text"
                  value={draft.paymentRoutingStandardPremiumNote}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      paymentRoutingStandardPremiumNote: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD]"
                />
              </div>
              <div>
                <label className="block font-black mb-1">{prTr.replacementGuaranteeLabel}</label>
                <input
                  type="text"
                  value={draft.replacementGuaranteeSummary}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, replacementGuaranteeSummary: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD]"
                />
              </div>
            </div>
            <div>
              <label className="block font-black mb-1">{prTr.serviceTermsTitle}</label>
              <textarea
                dir={editLocale === 'ar' ? 'rtl' : 'ltr'}
                rows={8}
                value={draft.serviceTerms.join('\n')}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    serviceTerms: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-[#004AAD] text-white hover:bg-[#003a8c] text-xs font-black cursor-pointer inline-flex items-center gap-2 shadow-sm disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{prTr.adminSaveCatalogBtn}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

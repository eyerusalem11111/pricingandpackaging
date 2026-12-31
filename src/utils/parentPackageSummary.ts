import type {
  ParentRegistration19,
  PricingCatalogConfig,
  PricingPackageTierId,
  PricingServiceCategoryId,
  SupportedLanguage,
} from '../types';
import {
  DEFAULT_PRICING_TIERS,
  getRateForTier,
  inferPricingLevelFromRegistration,
  resolveLocalizedPricingCatalog,
} from '../data/pricingPackages';
import { getPricingTranslations } from '../data/pricingTranslations';
import { getParentPdfAndSwitchTranslations } from '../data/parentPdfAndSwitchTranslations';

export interface ResolvedParentPackageSummary {
  hasSelection: boolean;
  selectedPackageTitle: string;
  serviceCategoryLabel: string;
  curriculumTrackLabel: string;
  levelLabel: string;
  curriculumLevelCombined: string;
  quotedRateNumber: string;
  quotedUnitLabel: string;
  quotedFeeFormatted: string;
  billingUnitConfirmationNote: string;
  paymentRouting: string;
  replacementPolicy: string;
  latestSwitchStatusLabel: string;
  latestSwitchStatusRaw: 'pending' | 'approved' | 'declined' | null;
  latestSwitchRequestedSummary: string;
  latestSwitchCoordinatorNote: string;
  latestSwitchAdminNote: string;
}

export function resolveCategoryLabel(
  category: PricingServiceCategoryId | undefined,
  language: SupportedLanguage = 'en'
): string {
  const prTr = getPricingTranslations(language);
  if (category === 'language_digital_art_spiritual') return prTr.catLanguageDigitalArtSpiritual;
  if (category === 'psychological_support') return prTr.catPsychological;
  return prTr.catEducational;
}

export function resolveCurriculumTrackLabel(
  track: string | undefined,
  language: SupportedLanguage = 'en'
): string {
  const prTr = getPricingTranslations(language);
  if (track === 'international') return prTr.trackInternational;
  if (track === 'skill_level') return prTr.trackSkillLevel;
  return prTr.trackEthiopianNational;
}

export function resolveSwitchStatusLabel(
  status: string | undefined,
  language: SupportedLanguage = 'en'
): string {
  const pdfTr = getParentPdfAndSwitchTranslations(language);
  const low = String(status || '').trim().toLowerCase();
  if (low === 'approved' || low === 'applied') return pdfTr.statusApprovedBadge;
  if (low === 'declined' || low === 'rejected') return pdfTr.statusDeclinedBadge;
  if (low === 'pending' || low === 'reviewed') return pdfTr.statusPendingBadge;
  return pdfTr.pdfNotSpecified;
}

export function normalizeSwitchStatusCategory(
  status: string | undefined
): 'pending' | 'approved' | 'declined' {
  const low = String(status || '').trim().toLowerCase();
  if (low === 'approved' || low === 'applied') return 'approved';
  if (low === 'declined' || low === 'rejected') return 'declined';
  return 'pending';
}

export function resolveParentPackageSummary(
  raw: Partial<ParentRegistration19> & Record<string, any>,
  language: SupportedLanguage = 'en',
  pricingCatalog?: PricingCatalogConfig | null
): ResolvedParentPackageSummary {
  const localizedCatalog = resolveLocalizedPricingCatalog(pricingCatalog, language);
  const prTr = getPricingTranslations(language);
  const pdfTr = getParentPdfAndSwitchTranslations(language);

  const hasExplicitPackage = Boolean(
    raw?.selectedPackageTier ||
      raw?.selectedPricingLevelId ||
      (raw?.quotedRateEtb !== undefined && raw?.quotedRateEtb !== null && Number(raw.quotedRateEtb) > 0)
  );

  const inferred = inferPricingLevelFromRegistration(
    localizedCatalog,
    Array.isArray(raw?.studentGradeLevel)
      ? raw.studentGradeLevel
      : raw?.studentGradeLevel
      ? [String(raw.studentGradeLevel)]
      : [],
    String(raw?.curriculumTrack || raw?.intlCurriculumName || ''),
    Array.isArray(raw?.tutorProgramSubscription)
      ? raw.tutorProgramSubscription
      : raw?.tutorProgramSubscription
      ? [String(raw.tutorProgramSubscription)]
      : []
  );

  const tierId: PricingPackageTierId | undefined = raw?.selectedPackageTier;
  const resolvedTier = tierId
    ? localizedCatalog.tiers.find((t) => t.id === tierId)
    : undefined;

  const rateRow =
    (raw?.selectedPricingLevelId
      ? localizedCatalog.rateRows.find((r) => r.id === raw.selectedPricingLevelId)
      : undefined) ||
    localizedCatalog.rateRows.find((r) => r.id === inferred.levelRowId) ||
    localizedCatalog.rateRows[0];

  const category: PricingServiceCategoryId | undefined =
    raw?.selectedServiceCategory || rateRow?.category || (hasExplicitPackage ? inferred.category : undefined);

  const trackId =
    raw?.selectedCurriculumTrack || rateRow?.curriculumTrack || (hasExplicitPackage ? inferred.curriculumTrack : undefined);

  const selectedPackageTitle = resolvedTier
    ? resolvedTier.title
    : tierId === 'basic'
    ? prTr.tierBasicName
    : tierId === 'standard'
    ? prTr.tierStandardName
    : tierId === 'premium'
    ? prTr.tierPremiumName
    : pdfTr.pdfNotSpecified;

  const serviceCategoryLabel = category ? resolveCategoryLabel(category, language) : pdfTr.pdfNotSpecified;
  const curriculumTrackLabel = trackId ? resolveCurriculumTrackLabel(trackId, language) : pdfTr.pdfNotSpecified;
  const levelLabel = rateRow?.levelLabel || raw?.selectedPricingLevelLabel || pdfTr.pdfNotSpecified;
  const curriculumLevelCombined =
    category || raw?.selectedPricingLevelLabel || raw?.selectedPricingLevelId
      ? curriculumTrackLabel !== pdfTr.pdfNotSpecified && levelLabel !== pdfTr.pdfNotSpecified
        ? `${curriculumTrackLabel} • ${levelLabel}`
        : levelLabel !== pdfTr.pdfNotSpecified
        ? levelLabel
        : curriculumTrackLabel
      : pdfTr.pdfNotSpecified;

  const numericRate =
    raw?.quotedRateEtb !== undefined && raw?.quotedRateEtb !== null && Number(raw.quotedRateEtb) > 0
      ? Number(raw.quotedRateEtb)
      : tierId && rateRow
      ? getRateForTier(rateRow, tierId)
      : 0;

  const unitLabel = rateRow?.unitLabel || raw?.pricingBillingUnit || (category === 'educational_tutoring' ? 'ETB*' : prTr.rateUnitPerHour);
  const quotedRateNumber = numericRate > 0 ? numericRate.toLocaleString() : '';
  const quotedUnitLabel = numericRate > 0 ? unitLabel : '';
  const quotedFeeFormatted =
    numericRate > 0 ? `${numericRate.toLocaleString()} ${unitLabel}` : pdfTr.pdfNotSpecified;

  const isEdu = (category || 'educational_tutoring') === 'educational_tutoring';
  const billingUnitConfirmationNote = !hasExplicitPackage
    ? pdfTr.pdfNotSpecified
    : isEdu
    ? localizedCatalog.educationalBillingUnitConfirmed
      ? `${prTr.billingUnitConfirmedBadge} (${localizedCatalog.educationalBillingUnitLabel})`
      : `${prTr.billingUnitPendingBadge} — ${localizedCatalog.educationalDisclaimerNote}`
    : localizedCatalog.hourlyDisclaimerNote;

  const storedRouting = String(raw?.packagePaymentRouting || '').trim();
  const isStoredDefaultRouting =
    !storedRouting ||
    DEFAULT_PRICING_TIERS.some(
      (t) => t.paymentRoutingLabel.toLowerCase() === storedRouting.toLowerCase()
    );
  const paymentRouting = resolvedTier
    ? isStoredDefaultRouting
      ? resolvedTier.paymentRoutingLabel
      : storedRouting
    : storedRouting || pdfTr.pdfNotSpecified;

  const storedReplacement = String(raw?.packageReplacementGuarantee || '').trim();
  const isStoredDefaultReplacement =
    !storedReplacement ||
    DEFAULT_PRICING_TIERS.some(
      (t) => t.replacementGuaranteeNote.toLowerCase() === storedReplacement.toLowerCase()
    );
  const replacementPolicy = resolvedTier
    ? isStoredDefaultReplacement
      ? resolvedTier.replacementGuaranteeNote
      : storedReplacement
    : storedReplacement || pdfTr.pdfNotSpecified;

  const req = raw?.packageSwitchRequest;
  let latestSwitchStatusRaw: 'pending' | 'approved' | 'declined' | null = null;
  let latestSwitchStatusLabel = pdfTr.pdfNotSpecified;
  let latestSwitchRequestedSummary = '';
  let latestSwitchCoordinatorNote = '';
  let latestSwitchAdminNote = '';

  if (req && req.requestedTier) {
    latestSwitchStatusRaw = normalizeSwitchStatusCategory(req.status);
    const badge = resolveSwitchStatusLabel(req.status, language);
    const reqTierObj = localizedCatalog.tiers.find((t) => t.id === req.requestedTier);
    const reqTierTitle =
      reqTierObj?.title ||
      (req.requestedTier === 'basic'
        ? prTr.tierBasicName
        : req.requestedTier === 'standard'
        ? prTr.tierStandardName
        : prTr.tierPremiumName);
    const reqRow = req.requestedLevelId
      ? localizedCatalog.rateRows.find((r) => r.id === req.requestedLevelId)
      : undefined;
    const reqLevel = reqRow?.levelLabel || req.requestedLevelLabel || '';
    const reqUnit = reqRow?.unitLabel || req.billingUnit || 'ETB*';
    const reqFee =
      typeof req.quotedRateEtb === 'number' && req.quotedRateEtb > 0
        ? `${req.quotedRateEtb.toLocaleString()} ${reqUnit}`
        : '';

    latestSwitchRequestedSummary = [reqTierTitle, reqLevel, reqFee].filter(Boolean).join(' • ');
    latestSwitchCoordinatorNote = req.reason ? String(req.reason).trim() : '';
    latestSwitchAdminNote = req.adminNote ? String(req.adminNote).trim() : '';

    const parts = [`[${badge}]`, latestSwitchRequestedSummary];
    if (latestSwitchAdminNote) parts.push(`${pdfTr.adminDecisionNoteLabel}: ${latestSwitchAdminNote}`);
    else if (latestSwitchCoordinatorNote) parts.push(`${pdfTr.coordinatorNoteLabel}: ${latestSwitchCoordinatorNote}`);
    latestSwitchStatusLabel = parts.filter(Boolean).join(' — ');
  }

  return {
    hasSelection: hasExplicitPackage || Boolean(req),
    selectedPackageTitle,
    serviceCategoryLabel,
    curriculumTrackLabel,
    levelLabel,
    curriculumLevelCombined,
    quotedRateNumber,
    quotedUnitLabel,
    quotedFeeFormatted,
    billingUnitConfirmationNote,
    paymentRouting,
    replacementPolicy,
    latestSwitchStatusLabel,
    latestSwitchStatusRaw,
    latestSwitchRequestedSummary,
    latestSwitchCoordinatorNote,
    latestSwitchAdminNote,
  };
}

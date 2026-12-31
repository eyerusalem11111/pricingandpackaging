import type {
  PricingCatalogConfig,
  PricingCatalogLocaleOverride,
  PricingCurriculumTrackId,
  PricingPackageTierId,
  PricingRateRow,
  PricingServiceCategoryId,
  PricingTierConfig,
  PricingTierLocaleOverride,
  SupportedLanguage,
} from '../types';
import { getLocalizedBrochureCatalogCopy } from './pricingCatalogLocales';

export const PRICING_CATALOG_ID = 'ador-pricing-catalog-v1';

export const PRICING_LOCALE_OPTIONS: ReadonlyArray<{ code: SupportedLanguage; label: string }> = [
  { code: 'en', label: 'English (EN)' },
  { code: 'am', label: 'አማርኛ (AM)' },
  { code: 'om', label: 'Afaan Oromoo (OM)' },
  { code: 'ti', label: 'ትግርኛ (TI)' },
  { code: 'so', label: 'Soomaali (SO)' },
  { code: 'ar', label: 'العربية (AR)' },
  { code: 'fr', label: 'Français (FR)' },
  { code: 'es', label: 'Español (ES)' },
  { code: 'de', label: 'Deutsch (DE)' },
  { code: 'zh', label: '中文 (ZH)' },
  { code: 'sw', label: 'Kiswahili (SW)' },
];

export const DEFAULT_PRICING_TIERS: PricingTierConfig[] = [
  {
    id: 'basic',
    title: 'Basic Package',
    active: true,
    featured: false,
    designedFor: 'Families seeking a budget-conscious arrangement',
    serviceApproach: 'Flexible tutor matching with limited company monitoring',
    taglineEducational: 'A budget-friendly, independently coordinated tutoring arrangement.',
    taglineSkills: 'Flexible instruction at a budget-conscious rate.',
    taglinePsychological: 'A flexible, budget-conscious service arrangement.',
    paymentRoutingLabel: 'Paid directly to the assigned tutor/provider',
    replacementGuaranteeNote: 'No tutor/provider replacement guarantee',
    includedFeatures: [
      'Background-checked tutors/providers, subject to the agreed screening process.',
      'Matching based on the learner’s/client’s stated needs and budget.',
      'Flexible arrangements agreed between the family/client and provider.',
      'Tuition/service fees paid directly to the assigned provider.',
      'Examination preparation where applicable (not included for National/Cambridge Checkpoint).',
    ],
    excludedFeatures: [
      'Attendance is not monitored by Ador Tutorial Center.',
      'No regular company follow-up or daily/monthly progress reports.',
      'No tutor or provider replacement guarantee.',
      'National examination and Cambridge Checkpoint preparation are not included.',
    ],
  },
  {
    id: 'standard',
    title: 'Standard Package',
    active: true,
    featured: false,
    designedFor: 'Families seeking structured academic support',
    serviceApproach: 'Qualified tutors, attendance monitoring, follow-up and reporting',
    taglineEducational: 'Structured tutoring with company coordination and progress monitoring.',
    taglineSkills: 'Qualified instruction with regular coordination and progress monitoring.',
    taglinePsychological: 'Structured support with regular coordination and reporting.',
    paymentRoutingLabel: 'Processed through Ador Tutorial Center',
    replacementGuaranteeNote: 'No guaranteed tutor/provider replacement',
    includedFeatures: [
      'Qualified, appropriately experienced tutors/providers selected for needs.',
      'Regular follow-up by Ador’s academic/coordination team.',
      'Attendance recording and monitoring.',
      'Daily progress updates and monthly performance reports (with consent where applicable).',
      'Payments processed through Ador Tutorial Center.',
      'Academic coordination and service supervision.',
      'Preparation for national examinations, Cambridge Checkpoint, or applicable exams.',
    ],
    excludedFeatures: [
      'No guaranteed tutor or provider replacement.',
    ],
  },
  {
    id: 'premium',
    title: 'Premium Package',
    active: true,
    featured: true,
    designedFor: 'Families seeking comprehensive support',
    serviceApproach: 'High-performing professionals, enhanced supervision and replacement guarantee',
    taglineEducational:
      'Comprehensive academic support for families seeking enhanced supervision and personalized attention.',
    taglineSkills: 'Personalized learning with enhanced professional support.',
    taglinePsychological: 'Enhanced personalized support and professional coordination.',
    paymentRoutingLabel: 'Processed through Ador Tutorial Center',
    replacementGuaranteeNote: 'Replacement guarantee, subject to Ador’s written replacement policy',
    includedFeatures: [
      'Highly qualified, experienced, and high-performing tutors/providers.',
      'Selection tailored to academic requirements, experience, or clinical scope.',
      'Regular academic/professional follow-up, supervision, and attendance monitoring.',
      'Daily updates and comprehensive monthly reports (respecting confidentiality & consent).',
      'Payments processed through Ador Tutorial Center.',
      'Preparation for national examinations, Cambridge Checkpoint, and applicable exams.',
      'Tutor/provider replacement guarantee, subject to Ador’s written replacement policy.',
      'Free initial academic consultation & personalized learning/support planning.',
      'Student well-being guidance, referral support where appropriate, and priority customer support.',
    ],
    excludedFeatures: [
      'Additional subjects, extended hours, travel, special materials, or outside-scope requests may incur additional charges.',
    ],
  },
];

export const DEFAULT_PRICING_RATE_ROWS: PricingRateRow[] = [
  {
    id: 'edu-nat-kg-4',
    category: 'educational_tutoring',
    curriculumTrack: 'ethiopian_national',
    levelLabel: 'KG – Grade 4',
    unitLabel: 'ETB*',
    basicRateEtb: 300,
    standardRateEtb: 400,
    premiumRateEtb: 500,
    active: true,
  },
  {
    id: 'edu-nat-5-8',
    category: 'educational_tutoring',
    curriculumTrack: 'ethiopian_national',
    levelLabel: 'Grade 5 – Grade 8',
    unitLabel: 'ETB*',
    basicRateEtb: 350,
    standardRateEtb: 450,
    premiumRateEtb: 550,
    active: true,
  },
  {
    id: 'edu-nat-9-10',
    category: 'educational_tutoring',
    curriculumTrack: 'ethiopian_national',
    levelLabel: 'Grade 9 – Grade 10',
    unitLabel: 'ETB*',
    basicRateEtb: 400,
    standardRateEtb: 500,
    premiumRateEtb: 650,
    active: true,
  },
  {
    id: 'edu-nat-11-12',
    category: 'educational_tutoring',
    curriculumTrack: 'ethiopian_national',
    levelLabel: 'Grade 11 – Grade 12',
    unitLabel: 'ETB*',
    basicRateEtb: 450,
    standardRateEtb: 600,
    premiumRateEtb: 1000,
    active: true,
  },
  {
    id: 'edu-intl-y1-6',
    category: 'educational_tutoring',
    curriculumTrack: 'international',
    levelLabel: 'Year 1 – Year 6',
    unitLabel: 'ETB*',
    basicRateEtb: 400,
    standardRateEtb: 500,
    premiumRateEtb: 800,
    active: true,
  },
  {
    id: 'edu-intl-y7-9',
    category: 'educational_tutoring',
    curriculumTrack: 'international',
    levelLabel: 'Year 7 – Year 9',
    unitLabel: 'ETB*',
    basicRateEtb: 450,
    standardRateEtb: 650,
    premiumRateEtb: 1000,
    active: true,
  },
  {
    id: 'edu-intl-y10-13',
    category: 'educational_tutoring',
    curriculumTrack: 'international',
    levelLabel: 'Year 10 – Year 13',
    unitLabel: 'ETB*',
    basicRateEtb: 500,
    standardRateEtb: 800,
    premiumRateEtb: 1200,
    active: true,
  },
  {
    id: 'skills-beginner',
    category: 'language_digital_art_spiritual',
    curriculumTrack: 'skill_level',
    levelLabel: 'Beginner',
    unitLabel: 'ETB/hour',
    basicRateEtb: 400,
    standardRateEtb: 500,
    premiumRateEtb: 600,
    active: true,
  },
  {
    id: 'skills-intermediate',
    category: 'language_digital_art_spiritual',
    curriculumTrack: 'skill_level',
    levelLabel: 'Intermediate',
    unitLabel: 'ETB/hour',
    basicRateEtb: 450,
    standardRateEtb: 550,
    premiumRateEtb: 650,
    active: true,
  },
  {
    id: 'skills-advanced',
    category: 'language_digital_art_spiritual',
    curriculumTrack: 'skill_level',
    levelLabel: 'Advanced',
    unitLabel: 'ETB/hour',
    basicRateEtb: 500,
    standardRateEtb: 600,
    premiumRateEtb: 700,
    active: true,
  },
  {
    id: 'psych-beginner',
    category: 'psychological_support',
    curriculumTrack: 'skill_level',
    levelLabel: 'Beginner',
    unitLabel: 'ETB/hour',
    basicRateEtb: 500,
    standardRateEtb: 600,
    premiumRateEtb: 700,
    active: true,
  },
  {
    id: 'psych-intermediate',
    category: 'psychological_support',
    curriculumTrack: 'skill_level',
    levelLabel: 'Intermediate',
    unitLabel: 'ETB/hour',
    basicRateEtb: 550,
    standardRateEtb: 650,
    premiumRateEtb: 750,
    active: true,
  },
  {
    id: 'psych-advanced',
    category: 'psychological_support',
    curriculumTrack: 'skill_level',
    levelLabel: 'Advanced',
    unitLabel: 'ETB/hour',
    basicRateEtb: 600,
    standardRateEtb: 700,
    premiumRateEtb: 800,
    active: true,
  },
];

export const DEFAULT_SERVICE_TERMS: string[] = [
  'Package fees for educational tutoring are shown as supplied by Ador. The billing period or unit must be confirmed with Ador before publication or payment.',
  'Hourly rates for language, digital skills, art, spiritual education, and psychological support are stated per hour.',
  'The Basic Package is an independently coordinated arrangement. Ador does not provide attendance monitoring, routine follow-up, progress reporting, or a replacement guarantee under this package.',
  'Standard and Premium payments are made to Ador Tutorial Center. Basic Package payments are made directly to the assigned provider.',
  'Replacement guarantees apply only to Premium Packages and are governed by Ador’s written replacement policy.',
  'Examination preparation is included only where specified in the selected package and service category.',
  'Additional subjects, extended hours, travel, special materials, or services outside the agreed scope may incur additional charges.',
  'Final service arrangements depend on the learner’s needs, location, curriculum, schedule, and provider availability.',
  'For clients living outside Ethiopia, fees and arrangements may be customized according to location, time zone, curriculum, and delivery requirements.',
  'Psychological services are subject to professional qualification, confidentiality, informed consent, safeguarding, and applicable professional standards.',
];

export function createDefaultPricingCatalog(): PricingCatalogConfig {
  return {
    id: PRICING_CATALOG_ID,
    version: 1,
    updatedAt: 1700000000000,
    updatedBy: 'Ador Brochure Seed',
    educationalBillingUnitConfirmed: false,
    educationalBillingUnitLabel: 'ETB* (Billing unit confirmed)',
    educationalBillingPendingBadge: 'Billing unit to confirm',
    educationalDisclaimerNote:
      'Package fees for educational tutoring are shown as supplied by Ador. The billing period or unit must be confirmed with Ador before publication or payment.',
    hourlyDisclaimerNote:
      'Hourly rates for language, digital skills, art, spiritual education, and psychological support are stated per hour.',
    paymentRoutingBasicNote: 'Basic Package payments are made directly to the assigned provider.',
    paymentRoutingStandardPremiumNote: 'Standard and Premium payments are made to Ador Tutorial Center.',
    replacementGuaranteeSummary:
      'Replacement guarantees apply only to Premium Packages and are governed by Ador’s written replacement policy.',
    tiers: DEFAULT_PRICING_TIERS.map((t) => ({
      ...t,
      includedFeatures: [...t.includedFeatures],
      excludedFeatures: [...t.excludedFeatures],
      localeOverrides: {},
    })),
    rateRows: DEFAULT_PRICING_RATE_ROWS.map((r) => ({
      ...r,
      localeLevelLabels: {},
      localeUnitLabels: {},
    })),
    serviceTerms: [...DEFAULT_SERVICE_TERMS],
    localeOverrides: {},
    contactWebsite: 'https://adortutorial.com/',
    contactEmail: 'info@adortutorial.com',
    contactTelegram: 'https://t.me/ADORTUTORIALACADEMY',
    contactPhones: ['+251 912 629 431', '+251 961 173 718'],
  };
}

function sanitizeStringRecord(raw: unknown): Partial<Record<SupportedLanguage, string>> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Partial<Record<SupportedLanguage, string>> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string' && v.trim()) {
      out[k as SupportedLanguage] = v.trim();
    }
  }
  return out;
}

function sanitizeTierOverridesMap(
  raw: unknown
): Partial<Record<SupportedLanguage, PricingTierLocaleOverride>> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Partial<Record<SupportedLanguage, PricingTierLocaleOverride>> = {};
  for (const [lang, val] of Object.entries(raw)) {
    if (!val || typeof val !== 'object') continue;
    const v = val as any;
    const entry: PricingTierLocaleOverride = {};
    if (typeof v.title === 'string' && v.title.trim()) entry.title = v.title.trim();
    if (typeof v.designedFor === 'string' && v.designedFor.trim()) entry.designedFor = v.designedFor.trim();
    if (typeof v.serviceApproach === 'string' && v.serviceApproach.trim()) entry.serviceApproach = v.serviceApproach.trim();
    if (typeof v.taglineEducational === 'string' && v.taglineEducational.trim()) entry.taglineEducational = v.taglineEducational.trim();
    if (typeof v.taglineSkills === 'string' && v.taglineSkills.trim()) entry.taglineSkills = v.taglineSkills.trim();
    if (typeof v.taglinePsychological === 'string' && v.taglinePsychological.trim()) entry.taglinePsychological = v.taglinePsychological.trim();
    if (typeof v.paymentRoutingLabel === 'string' && v.paymentRoutingLabel.trim()) entry.paymentRoutingLabel = v.paymentRoutingLabel.trim();
    if (typeof v.replacementGuaranteeNote === 'string' && v.replacementGuaranteeNote.trim()) entry.replacementGuaranteeNote = v.replacementGuaranteeNote.trim();
    if (Array.isArray(v.includedFeatures)) {
      entry.includedFeatures = v.includedFeatures.map((s: any) => String(s || '').trim()).filter(Boolean);
    }
    if (Array.isArray(v.excludedFeatures)) {
      entry.excludedFeatures = v.excludedFeatures.map((s: any) => String(s || '').trim()).filter(Boolean);
    }
    if (Object.keys(entry).length > 0) {
      out[lang as SupportedLanguage] = entry;
    }
  }
  return out;
}

function sanitizeCatalogOverridesMap(
  raw: unknown
): Partial<Record<SupportedLanguage, PricingCatalogLocaleOverride>> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Partial<Record<SupportedLanguage, PricingCatalogLocaleOverride>> = {};
  for (const [lang, val] of Object.entries(raw)) {
    if (!val || typeof val !== 'object') continue;
    const v = val as any;
    const entry: PricingCatalogLocaleOverride = {};
    if (typeof v.educationalBillingUnitLabel === 'string' && v.educationalBillingUnitLabel.trim()) {
      entry.educationalBillingUnitLabel = v.educationalBillingUnitLabel.trim();
    }
    if (typeof v.educationalBillingPendingBadge === 'string' && v.educationalBillingPendingBadge.trim()) {
      entry.educationalBillingPendingBadge = v.educationalBillingPendingBadge.trim();
    }
    if (typeof v.educationalDisclaimerNote === 'string' && v.educationalDisclaimerNote.trim()) {
      entry.educationalDisclaimerNote = v.educationalDisclaimerNote.trim();
    }
    if (typeof v.hourlyDisclaimerNote === 'string' && v.hourlyDisclaimerNote.trim()) {
      entry.hourlyDisclaimerNote = v.hourlyDisclaimerNote.trim();
    }
    if (typeof v.paymentRoutingBasicNote === 'string' && v.paymentRoutingBasicNote.trim()) {
      entry.paymentRoutingBasicNote = v.paymentRoutingBasicNote.trim();
    }
    if (typeof v.paymentRoutingStandardPremiumNote === 'string' && v.paymentRoutingStandardPremiumNote.trim()) {
      entry.paymentRoutingStandardPremiumNote = v.paymentRoutingStandardPremiumNote.trim();
    }
    if (typeof v.replacementGuaranteeSummary === 'string' && v.replacementGuaranteeSummary.trim()) {
      entry.replacementGuaranteeSummary = v.replacementGuaranteeSummary.trim();
    }
    if (Array.isArray(v.serviceTerms)) {
      entry.serviceTerms = v.serviceTerms.map((s: any) => String(s || '').trim()).filter(Boolean);
    }
    if (Object.keys(entry).length > 0) {
      out[lang as SupportedLanguage] = entry;
    }
  }
  return out;
}

export function normalizePricingCatalog(raw: unknown): PricingCatalogConfig {
  const fallback = createDefaultPricingCatalog();
  if (!raw) return fallback;
  let candidate: any = raw;
  if (Array.isArray(raw)) {
    candidate = raw.find((x) => x && x.id === PRICING_CATALOG_ID) || raw[0];
  }
  if (!candidate || typeof candidate !== 'object') return fallback;

  const tiersMap = new Map<PricingPackageTierId, PricingTierConfig>();
  for (const defTier of fallback.tiers) {
    tiersMap.set(defTier.id, defTier);
  }
  if (Array.isArray(candidate.tiers)) {
    for (const incoming of candidate.tiers) {
      if (!incoming || !incoming.id) continue;
      const tid = String(incoming.id) as PricingPackageTierId;
      const base = tiersMap.get(tid);
      if (!base) continue;
      tiersMap.set(tid, {
        ...base,
        ...incoming,
        id: tid,
        active: typeof incoming.active === 'boolean' ? incoming.active : base.active,
        featured: typeof incoming.featured === 'boolean' ? incoming.featured : base.featured,
        includedFeatures: Array.isArray(incoming.includedFeatures)
          ? incoming.includedFeatures.map((s: any) => String(s || '').trim()).filter(Boolean)
          : base.includedFeatures,
        excludedFeatures: Array.isArray(incoming.excludedFeatures)
          ? incoming.excludedFeatures.map((s: any) => String(s || '').trim()).filter(Boolean)
          : base.excludedFeatures,
        localeOverrides: sanitizeTierOverridesMap(incoming.localeOverrides),
      });
    }
  }

  const normalizedRows: PricingRateRow[] =
    Array.isArray(candidate.rateRows) && candidate.rateRows.length > 0
      ? candidate.rateRows
          .filter((r: any) => r && r.id && r.levelLabel)
          .map((r: any) => ({
            id: String(r.id),
            category: (r.category || 'educational_tutoring') as PricingServiceCategoryId,
            curriculumTrack: (r.curriculumTrack || 'ethiopian_national') as PricingCurriculumTrackId,
            levelLabel: String(r.levelLabel || '').trim(),
            unitLabel: String(r.unitLabel || (r.category === 'educational_tutoring' ? 'ETB*' : 'ETB/hour')),
            basicRateEtb: Math.max(0, Number(r.basicRateEtb) || 0),
            standardRateEtb: Math.max(0, Number(r.standardRateEtb) || 0),
            premiumRateEtb: Math.max(0, Number(r.premiumRateEtb) || 0),
            active: typeof r.active === 'boolean' ? r.active : true,
            localeLevelLabels: sanitizeStringRecord(r.localeLevelLabels),
            localeUnitLabels: sanitizeStringRecord(r.localeUnitLabels),
          }))
      : fallback.rateRows;

  return {
    id: PRICING_CATALOG_ID,
    version: Number(candidate.version) || fallback.version,
    updatedAt: Number(candidate.updatedAt) || fallback.updatedAt,
    updatedBy: typeof candidate.updatedBy === 'string' && candidate.updatedBy ? candidate.updatedBy : fallback.updatedBy,
    educationalBillingUnitConfirmed:
      typeof candidate.educationalBillingUnitConfirmed === 'boolean'
        ? candidate.educationalBillingUnitConfirmed
        : fallback.educationalBillingUnitConfirmed,
    educationalBillingUnitLabel:
      typeof candidate.educationalBillingUnitLabel === 'string' && candidate.educationalBillingUnitLabel.trim()
        ? candidate.educationalBillingUnitLabel.trim()
        : fallback.educationalBillingUnitLabel,
    educationalBillingPendingBadge:
      typeof candidate.educationalBillingPendingBadge === 'string' && candidate.educationalBillingPendingBadge.trim()
        ? candidate.educationalBillingPendingBadge.trim()
        : fallback.educationalBillingPendingBadge,
    educationalDisclaimerNote:
      typeof candidate.educationalDisclaimerNote === 'string' && candidate.educationalDisclaimerNote.trim()
        ? candidate.educationalDisclaimerNote.trim()
        : fallback.educationalDisclaimerNote,
    hourlyDisclaimerNote:
      typeof candidate.hourlyDisclaimerNote === 'string' && candidate.hourlyDisclaimerNote.trim()
        ? candidate.hourlyDisclaimerNote.trim()
        : fallback.hourlyDisclaimerNote,
    paymentRoutingBasicNote:
      typeof candidate.paymentRoutingBasicNote === 'string' && candidate.paymentRoutingBasicNote.trim()
        ? candidate.paymentRoutingBasicNote.trim()
        : fallback.paymentRoutingBasicNote,
    paymentRoutingStandardPremiumNote:
      typeof candidate.paymentRoutingStandardPremiumNote === 'string' && candidate.paymentRoutingStandardPremiumNote.trim()
        ? candidate.paymentRoutingStandardPremiumNote.trim()
        : fallback.paymentRoutingStandardPremiumNote,
    replacementGuaranteeSummary:
      typeof candidate.replacementGuaranteeSummary === 'string' && candidate.replacementGuaranteeSummary.trim()
        ? candidate.replacementGuaranteeSummary.trim()
        : fallback.replacementGuaranteeSummary,
    tiers: ['basic', 'standard', 'premium'].map((id) => tiersMap.get(id as PricingPackageTierId)!),
    rateRows: normalizedRows,
    serviceTerms:
      Array.isArray(candidate.serviceTerms) && candidate.serviceTerms.length > 0
        ? candidate.serviceTerms.map((s: any) => String(s || '').trim()).filter(Boolean)
        : fallback.serviceTerms,
    localeOverrides: sanitizeCatalogOverridesMap(candidate.localeOverrides),
    contactWebsite: String(candidate.contactWebsite || fallback.contactWebsite),
    contactEmail: String(candidate.contactEmail || fallback.contactEmail),
    contactTelegram: String(candidate.contactTelegram || fallback.contactTelegram),
    contactPhones:
      Array.isArray(candidate.contactPhones) && candidate.contactPhones.length > 0
        ? candidate.contactPhones.map((p: any) => String(p || '').trim()).filter(Boolean)
        : fallback.contactPhones,
  };
}

/**
 * Returns a fully localized PricingCatalogConfig for the requested UI language.
 * Admin edits saved for `language` in `localeOverrides` take priority over the built-in
 * native brochure dictionary for that locale without affecting any other locale.
 */
export function resolveLocalizedPricingCatalog(
  rawCatalog: PricingCatalogConfig | undefined | null,
  language: SupportedLanguage = 'en'
): PricingCatalogConfig {
  const catalog = normalizePricingCatalog(rawCatalog);
  const seed = getLocalizedBrochureCatalogCopy(language);
  const catOv = catalog.localeOverrides?.[language] || {};
  const isEn = language === 'en';

  const pickCat = <K extends keyof PricingCatalogLocaleOverride>(
    key: K,
    enBaseVal: PricingCatalogConfig[K],
    seedVal: PricingCatalogConfig[K]
  ): PricingCatalogConfig[K] => {
    const ovVal = catOv[key];
    if (Array.isArray(ovVal) && ovVal.length > 0) return ovVal as PricingCatalogConfig[K];
    if (typeof ovVal === 'string' && ovVal.trim()) return ovVal as PricingCatalogConfig[K];
    if (isEn) return enBaseVal;
    return seedVal;
  };

  return {
    ...catalog,
    educationalBillingUnitLabel: pickCat(
      'educationalBillingUnitLabel',
      catalog.educationalBillingUnitLabel,
      seed.educationalBillingUnitLabel
    ),
    educationalBillingPendingBadge: pickCat(
      'educationalBillingPendingBadge',
      catalog.educationalBillingPendingBadge,
      seed.educationalBillingPendingBadge
    ),
    educationalDisclaimerNote: pickCat(
      'educationalDisclaimerNote',
      catalog.educationalDisclaimerNote,
      seed.educationalDisclaimerNote
    ),
    hourlyDisclaimerNote: pickCat(
      'hourlyDisclaimerNote',
      catalog.hourlyDisclaimerNote,
      seed.hourlyDisclaimerNote
    ),
    paymentRoutingBasicNote: pickCat(
      'paymentRoutingBasicNote',
      catalog.paymentRoutingBasicNote,
      seed.paymentRoutingBasicNote
    ),
    paymentRoutingStandardPremiumNote: pickCat(
      'paymentRoutingStandardPremiumNote',
      catalog.paymentRoutingStandardPremiumNote,
      seed.paymentRoutingStandardPremiumNote
    ),
    replacementGuaranteeSummary: pickCat(
      'replacementGuaranteeSummary',
      catalog.replacementGuaranteeSummary,
      seed.replacementGuaranteeSummary
    ),
    serviceTerms: pickCat('serviceTerms', catalog.serviceTerms, seed.serviceTerms),
    tiers: catalog.tiers.map((tier) => {
      const tOv = tier.localeOverrides?.[language] || {};
      const tSeed = seed.tiers[tier.id];
      const pickTier = (
        ov: string | undefined,
        enBase: string,
        fallbackSeed: string
      ): string => {
        if (ov && ov.trim()) return ov;
        if (isEn) return enBase;
        return fallbackSeed;
      };
      return {
        ...tier,
        title: pickTier(tOv.title, tier.title, tSeed.title),
        designedFor: pickTier(tOv.designedFor, tier.designedFor, tSeed.designedFor),
        serviceApproach: pickTier(tOv.serviceApproach, tier.serviceApproach, tSeed.serviceApproach),
        taglineEducational: pickTier(tOv.taglineEducational, tier.taglineEducational, tSeed.taglineEducational),
        taglineSkills: pickTier(tOv.taglineSkills, tier.taglineSkills, tSeed.taglineSkills),
        taglinePsychological: pickTier(tOv.taglinePsychological, tier.taglinePsychological, tSeed.taglinePsychological),
        paymentRoutingLabel: pickTier(tOv.paymentRoutingLabel, tier.paymentRoutingLabel, tSeed.paymentRoutingLabel),
        replacementGuaranteeNote: pickTier(
          tOv.replacementGuaranteeNote,
          tier.replacementGuaranteeNote,
          tSeed.replacementGuaranteeNote
        ),
        includedFeatures:
          Array.isArray(tOv.includedFeatures) && tOv.includedFeatures.length > 0
            ? tOv.includedFeatures
            : isEn
            ? tier.includedFeatures
            : tSeed.includedFeatures,
        excludedFeatures:
          Array.isArray(tOv.excludedFeatures) && tOv.excludedFeatures.length > 0
            ? tOv.excludedFeatures
            : isEn
            ? tier.excludedFeatures
            : tSeed.excludedFeatures,
      };
    }),
    rateRows: catalog.rateRows.map((row) => {
      const defaultUnit =
        row.category === 'educational_tutoring' ? seed.eduUnitShort : seed.hourlyUnitShort;
      return {
        ...row,
        levelLabel:
          row.localeLevelLabels?.[language] ||
          (isEn ? row.levelLabel : seed.levelLabels[row.id] || row.levelLabel),
        unitLabel:
          row.localeUnitLabels?.[language] ||
          (isEn ? row.unitLabel : defaultUnit),
      };
    }),
  };
}

/**
 * Merges an admin draft edited in `editLocale` back into the canonical `PricingCatalogConfig`
 * without clobbering native translations or overrides saved for other locales.
 */
export function applyCatalogLocaleEdit(
  baseCatalog: PricingCatalogConfig,
  editLocale: SupportedLanguage,
  editedView: PricingCatalogConfig
): PricingCatalogConfig {
  const canonical = normalizePricingCatalog(baseCatalog);
  const nextLocaleOverride: PricingCatalogLocaleOverride = {
    educationalBillingUnitLabel: editedView.educationalBillingUnitLabel,
    educationalBillingPendingBadge: editedView.educationalBillingPendingBadge,
    educationalDisclaimerNote: editedView.educationalDisclaimerNote,
    hourlyDisclaimerNote: editedView.hourlyDisclaimerNote,
    paymentRoutingBasicNote: editedView.paymentRoutingBasicNote,
    paymentRoutingStandardPremiumNote: editedView.paymentRoutingStandardPremiumNote,
    replacementGuaranteeSummary: editedView.replacementGuaranteeSummary,
    serviceTerms: [...editedView.serviceTerms],
  };

  return {
    ...canonical,
    educationalBillingUnitConfirmed: editedView.educationalBillingUnitConfirmed,
    ...(editLocale === 'en'
      ? {
          educationalBillingUnitLabel: editedView.educationalBillingUnitLabel,
          educationalBillingPendingBadge: editedView.educationalBillingPendingBadge,
          educationalDisclaimerNote: editedView.educationalDisclaimerNote,
          hourlyDisclaimerNote: editedView.hourlyDisclaimerNote,
          paymentRoutingBasicNote: editedView.paymentRoutingBasicNote,
          paymentRoutingStandardPremiumNote: editedView.paymentRoutingStandardPremiumNote,
          replacementGuaranteeSummary: editedView.replacementGuaranteeSummary,
          serviceTerms: [...editedView.serviceTerms],
        }
      : {}),
    localeOverrides: {
      ...(canonical.localeOverrides || {}),
      [editLocale]: nextLocaleOverride,
    },
    tiers: canonical.tiers.map((baseTier) => {
      const ed = editedView.tiers.find((t) => t.id === baseTier.id);
      if (!ed) return baseTier;
      const tierOv: PricingTierLocaleOverride = {
        title: ed.title,
        designedFor: ed.designedFor,
        serviceApproach: ed.serviceApproach,
        taglineEducational: ed.taglineEducational,
        taglineSkills: ed.taglineSkills,
        taglinePsychological: ed.taglinePsychological,
        paymentRoutingLabel: ed.paymentRoutingLabel,
        replacementGuaranteeNote: ed.replacementGuaranteeNote,
        includedFeatures: [...ed.includedFeatures],
        excludedFeatures: [...ed.excludedFeatures],
      };
      return {
        ...baseTier,
        active: ed.active,
        featured: ed.featured,
        ...(editLocale === 'en'
          ? {
              title: ed.title,
              designedFor: ed.designedFor,
              serviceApproach: ed.serviceApproach,
              taglineEducational: ed.taglineEducational,
              taglineSkills: ed.taglineSkills,
              taglinePsychological: ed.taglinePsychological,
              paymentRoutingLabel: ed.paymentRoutingLabel,
              replacementGuaranteeNote: ed.replacementGuaranteeNote,
              includedFeatures: [...ed.includedFeatures],
              excludedFeatures: [...ed.excludedFeatures],
            }
          : {}),
        localeOverrides: {
          ...(baseTier.localeOverrides || {}),
          [editLocale]: tierOv,
        },
      };
    }),
    rateRows: canonical.rateRows.map((baseRow) => {
      const ed = editedView.rateRows.find((r) => r.id === baseRow.id);
      if (!ed) return baseRow;
      return {
        ...baseRow,
        basicRateEtb: ed.basicRateEtb,
        standardRateEtb: ed.standardRateEtb,
        premiumRateEtb: ed.premiumRateEtb,
        active: ed.active,
        ...(editLocale === 'en'
          ? {
              levelLabel: ed.levelLabel,
              unitLabel: ed.unitLabel,
            }
          : {}),
        localeLevelLabels: {
          ...(baseRow.localeLevelLabels || {}),
          [editLocale]: ed.levelLabel,
        },
        localeUnitLabels: {
          ...(baseRow.localeUnitLabels || {}),
          [editLocale]: ed.unitLabel,
        },
      };
    }),
    contactWebsite: editedView.contactWebsite,
    contactEmail: editedView.contactEmail,
    contactTelegram: editedView.contactTelegram,
    contactPhones: editedView.contactPhones,
  };
}

export function getRateForTier(row: PricingRateRow | undefined, tierId: PricingPackageTierId): number {
  if (!row) return 0;
  if (tierId === 'basic') return row.basicRateEtb;
  if (tierId === 'standard') return row.standardRateEtb;
  return row.premiumRateEtb;
}

export function inferPricingLevelFromRegistration(
  catalog: PricingCatalogConfig,
  gradeLevels: string[] = [],
  curriculumTrackRaw = '',
  selectedServices: string[] = []
): {
  category: PricingServiceCategoryId;
  curriculumTrack: PricingCurriculumTrackId;
  levelRowId: string;
} {
  const joinedServices = selectedServices.join(' ').toLowerCase();
  const joinedGrades = gradeLevels.join(' ').toLowerCase();
  const trackLow = curriculumTrackRaw.toLowerCase();

  if (joinedServices.includes('psycholog')) {
    return { category: 'psychological_support', curriculumTrack: 'skill_level', levelRowId: 'psych-beginner' };
  }
  if (
    joinedServices.includes('language') ||
    joinedServices.includes('digital') ||
    joinedServices.includes('computer') ||
    joinedServices.includes('art') ||
    joinedServices.includes('spiritual')
  ) {
    return { category: 'language_digital_art_spiritual', curriculumTrack: 'skill_level', levelRowId: 'skills-beginner' };
  }

  const isIntl =
    trackLow.includes('international') ||
    trackLow.includes('cambridge') ||
    joinedServices.includes('international') ||
    joinedGrades.includes('year') ||
    joinedGrades.includes('igcse') ||
    joinedGrades.includes('as ') ||
    joinedGrades.includes('a-level');

  if (isIntl) {
    if (joinedGrades.includes('10') || joinedGrades.includes('11') || joinedGrades.includes('12') || joinedGrades.includes('13') || joinedGrades.includes('igcse')) {
      return { category: 'educational_tutoring', curriculumTrack: 'international', levelRowId: 'edu-intl-y10-13' };
    }
    if (joinedGrades.includes('7') || joinedGrades.includes('8') || joinedGrades.includes('9') || joinedGrades.includes('checkpoint')) {
      return { category: 'educational_tutoring', curriculumTrack: 'international', levelRowId: 'edu-intl-y7-9' };
    }
    return { category: 'educational_tutoring', curriculumTrack: 'international', levelRowId: 'edu-intl-y1-6' };
  }

  if (joinedGrades.includes('11') || joinedGrades.includes('12')) {
    return { category: 'educational_tutoring', curriculumTrack: 'ethiopian_national', levelRowId: 'edu-nat-11-12' };
  }
  if (joinedGrades.includes('9') || joinedGrades.includes('10')) {
    return { category: 'educational_tutoring', curriculumTrack: 'ethiopian_national', levelRowId: 'edu-nat-9-10' };
  }
  if (joinedGrades.includes('5') || joinedGrades.includes('6') || joinedGrades.includes('7') || joinedGrades.includes('8')) {
    return { category: 'educational_tutoring', curriculumTrack: 'ethiopian_national', levelRowId: 'edu-nat-5-8' };
  }
  const firstRow =
    catalog.rateRows.find((r) => r.id === 'edu-nat-kg-4') ||
    catalog.rateRows.find((r) => r.category === 'educational_tutoring') ||
    catalog.rateRows[0];
  return {
    category: firstRow?.category || 'educational_tutoring',
    curriculumTrack: firstRow?.curriculumTrack || 'ethiopian_national',
    levelRowId: firstRow?.id || 'edu-nat-kg-4',
  };
}


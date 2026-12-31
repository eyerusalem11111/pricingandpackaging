import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type {
  ParentRegistration19,
  PricingCatalogConfig,
  SupportedLanguage,
} from '../types';
import { MULTILINGUAL_SERVICES } from '../data/multilingualServices';
import { getParentStep3Translations } from '../data/parentStep3Translations';
import { getParentPdfAndSwitchTranslations } from '../data/parentPdfAndSwitchTranslations';
import { normalizeParentExportRecord } from './parentExportNormalizer';
import { resolveParentPackageSummary } from './parentPackageSummary';
import { triggerSafeBlobDownload } from './tutorCvAndFiles';

export const PREFERRED_CONTACT_TIME_PRESETS: readonly string[] = [
  'Morning 2:00-6:00Local Time',
  'Noon 6:00-8:00Local Time',
  'Afternoon 8:00-11:00Local Time',
  'Evening 11:30-1:00Local Time',
  'Night 1:00-2:30Local Time',
  'Only Working hours',
];

export interface ParentPdfRenderOptions {
  index?: number;
  language?: SupportedLanguage;
  pricingCatalog?: PricingCatalogConfig | null;
}

const hasNonWinAnsi = (text: string): boolean => /[^\x00-\xFF]/.test(text);

const sanitizeAsciiFallback = (input: unknown): string =>
  String(input ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '|')
    .replace(/[^\x20-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

async function rasterizeUnicodeTextToPng(
  text: string,
  fontSizePt: number,
  bold: boolean,
  invertedWhite: boolean,
  rtl: boolean
): Promise<{ bytes: Uint8Array; widthPt: number; heightPt: number } | null> {
  if (typeof document === 'undefined') return null;
  try {
    const scale = 2.5;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const fontFamily =
      '"Noto Sans Ethiopic", "Noto Sans Arabic", "Noto Sans SC", "Segoe UI", Arial, sans-serif';
    ctx.font = `${bold ? '700' : '500'} ${fontSizePt * scale}px ${fontFamily}`;
    const measured = Math.ceil(ctx.measureText(text).width) + 12;
    const heightPx = Math.ceil(fontSizePt * scale * 1.48);
    canvas.width = Math.max(24, measured);
    canvas.height = Math.max(20, heightPx);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if ('direction' in ctx) {
      (ctx as any).direction = rtl ? 'rtl' : 'ltr';
    }
    ctx.font = `${bold ? '700' : '500'} ${fontSizePt * scale}px ${fontFamily}`;
    ctx.fillStyle = invertedWhite ? '#FFFFFF' : '#004AAD';
    ctx.textBaseline = 'middle';
    if (rtl) {
      ctx.textAlign = 'right';
      ctx.fillText(text, canvas.width - 4, canvas.height / 2);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(text, 4, canvas.height / 2);
    }
    const dataUrl = canvas.toDataURL('image/png');
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return {
      bytes,
      widthPt: canvas.width / scale,
      heightPt: canvas.height / scale,
    };
  } catch {
    return null;
  }
}

/**
 * Resolves the parent's preferred contact / communication time across all known
 * registration aliases without empty-array short-circuiting.
 */
export function resolvePreferredContactTime(
  raw: Partial<ParentRegistration19> & Record<string, any>
): string {
  const candidates = [
    raw?.availableCommunicationTime,
    (raw as any)?.preferredContactTime,
    (raw as any)?.bestTimeToReach,
    (raw as any)?.bestTimeToCall,
    (raw as any)?.communicationTime,
    (raw as any)?.preferredCommTime,
    (raw as any)?.contactTime,
  ];
  const collected: string[] = [];
  for (const c of candidates) {
    if (Array.isArray(c)) {
      for (const item of c) {
        const s = String(item ?? '').replace(/\s+/g, ' ').trim();
        if (s && !collected.includes(s)) collected.push(s);
      }
      if (collected.length > 0) break;
    } else if (typeof c === 'string') {
      const parts = c
        .split(/\s*[,;|]\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const p of parts) {
        if (!collected.includes(p)) collected.push(p);
      }
      if (collected.length > 0) break;
    }
  }
  return collected.length > 0 ? collected.join(', ') : 'Not specified';
}

/**
 * Translates any stored service/category token (including legacy canonicalAmharic keys)
 * into clean localized labels using MULTILINGUAL_SERVICES.
 */
export function resolveLocalizedServiceList(
  raw: Partial<ParentRegistration19> & Record<string, any>,
  lang: SupportedLanguage = 'en'
): string[] {
  const sources: unknown[] = [raw?.selectedServices, raw?.tutorProgramSubscription];
  const tokens: string[] = [];
  for (const src of sources) {
    if (Array.isArray(src)) {
      for (const item of src) {
        const s = String(item ?? '').replace(/\s+/g, ' ').trim();
        if (s && !tokens.includes(s)) tokens.push(s);
      }
    } else if (typeof src === 'string' && src.trim()) {
      for (const part of src.split(/\s*,\s*/)) {
        const s = part.trim();
        if (s && !tokens.includes(s)) tokens.push(s);
      }
    }
  }
  const resolved: string[] = [];
  for (const tok of tokens) {
    let mapped = tok;
    for (const cat of MULTILINGUAL_SERVICES) {
      const hit = cat.subItems.find(
        (sub) =>
          sub.canonicalAmharic === tok ||
          sub.label.en.toLowerCase() === tok.toLowerCase() ||
          Object.values(sub.label).some((v) => v.toLowerCase() === tok.toLowerCase())
      );
      if (hit) {
        mapped = hit.label[lang] || hit.label.en;
        break;
      }
    }
    if (mapped && !resolved.includes(mapped)) resolved.push(mapped);
  }
  return resolved;
}

/**
 * Resolves Curriculum Track, Selected International Curriculum, Selected Services,
 * and Grade/Year Levels for both PDF generation and ParentDetailModal.
 */
export function resolveParentCurriculumSummary(
  raw: Partial<ParentRegistration19> & Record<string, any>,
  lang: SupportedLanguage = 'en'
): {
  curriculumTrack: string;
  selectedServicesText: string;
  intlCurriculumName: string;
  unlistedService: string;
} {
  const pdfTr = getParentPdfAndSwitchTranslations(lang);
  const step3Tr = getParentStep3Translations(lang);
  const intlName = String(
    raw?.intlCurriculumName ||
      raw?.internationalCurriculum ||
      raw?.checkpointIntlName ||
      ''
  ).trim();
  const explicitTrack = String(raw?.curriculumTrack || '').trim();
  const hasIntlSignal =
    Boolean(intlName) ||
    /international|check-?point|cambridge|british|ib|american/i.test(explicitTrack) ||
    /international|check-?point|cambridge|british|ib|american/i.test(
      Array.isArray(raw?.studentGradeLevel) ? raw.studentGradeLevel.join(' ') : String(raw?.studentGradeLevel || '')
    );
  const curriculumTrack = explicitTrack
    ? /international|check-?point|cambridge|british|ib|american/i.test(explicitTrack)
      ? step3Tr.intlTrackName
      : /national/i.test(explicitTrack)
      ? step3Tr.nationalTrackName
      : explicitTrack
    : hasIntlSignal
    ? step3Tr.intlTrackName
    : step3Tr.nationalTrackName;

  const services = resolveLocalizedServiceList(raw, lang);
  const selectedServicesText = services.length > 0 ? services.join(', ') : pdfTr.pdfNotSpecified;
  const unlistedService = String(raw?.customUnlistedServiceText || '').trim() || pdfTr.pdfNotSpecified;
  return {
    curriculumTrack,
    selectedServicesText,
    intlCurriculumName: intlName || pdfTr.pdfNotSpecified,
    unlistedService,
  };
}

export function buildParentPdfFileName(record: Partial<ParentRegistration19>, index?: number): string {
  const norm = normalizeParentExportRecord(record, index);
  const idPart = (norm.id || 'PARENT').replace(/[^A-Za-z0-9_-]/g, '');
  const namePart = (norm.parentFullName === 'Not specified' ? 'Record' : norm.parentFullName)
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `Ador-Parent-Registration-${idPart}-${namePart || 'Detail'}.pdf`;
}

type PdfRow = { label: string; value: string; highlight?: boolean };
type PdfSection = { title: string; rows: PdfRow[] };

function resolveLocalizedStatusForPdf(statusRaw: string, lang: SupportedLanguage): string {
  const pdfTr = getParentPdfAndSwitchTranslations(lang);
  const low = String(statusRaw || 'pending').trim().toLowerCase();
  if (low === 'verified' || low === 'approved' || low === 'active') return pdfTr.pdfStatusApproved;
  if (low === 'declined' || low === 'rejected') return pdfTr.pdfStatusDeclined;
  if (low === 'contacted') return pdfTr.pdfStatusContacted;
  if (low === 'locked') return pdfTr.pdfStatusLocked;
  return pdfTr.pdfStatusPending;
}

function resolveArgs(
  indexOrOpts?: number | ParentPdfRenderOptions,
  maybeOpts?: ParentPdfRenderOptions
): { index?: number; language: SupportedLanguage; pricingCatalog?: PricingCatalogConfig | null } {
  if (typeof indexOrOpts === 'object' && indexOrOpts !== null) {
    return {
      index: indexOrOpts.index,
      language: indexOrOpts.language || 'en',
      pricingCatalog: indexOrOpts.pricingCatalog,
    };
  }
  return {
    index: typeof indexOrOpts === 'number' ? indexOrOpts : undefined,
    language: maybeOpts?.language || 'en',
    pricingCatalog: maybeOpts?.pricingCatalog,
  };
}

/**
 * Generates a valid %PDF-1.4 document with full 11-locale Unicode & Arabic RTL support
 * strictly branded in Royal Blue (#004AAD) and White (#FFFFFF).
 */
export async function buildParentRegistrationPdfBytes(
  record: Partial<ParentRegistration19> & Record<string, any>,
  indexOrOpts?: number | ParentPdfRenderOptions,
  maybeOpts?: ParentPdfRenderOptions
): Promise<Uint8Array> {
  const { index, language, pricingCatalog } = resolveArgs(indexOrOpts, maybeOpts);
  const pdfTr = getParentPdfAndSwitchTranslations(language);
  const isRtl = language === 'ar';

  const norm = normalizeParentExportRecord(record, index);
  const localizeVal = (val: string) =>
    !val || val === 'Not specified' ? pdfTr.pdfNotSpecified : val;

  const preferredContactTimeRaw = resolvePreferredContactTime(record);
  const preferredContactTime = localizeVal(preferredContactTimeRaw);
  const localizedStatus = resolveLocalizedStatusForPdf(norm.statusRaw, language);

  const monthlyFee =
    record?.monthlyFee !== undefined && record?.monthlyFee !== null && String(record.monthlyFee).trim() !== ''
      ? `${record.monthlyFee} ETB`
      : record?.amountDue !== undefined && record?.amountDue !== null && String(record.amountDue).trim() !== ''
      ? `${record.amountDue} ETB`
      : pdfTr.pdfNotSpecified;
  const nextDueDate = record?.nextDueDate ? String(record.nextDueDate).trim() : pdfTr.pdfNotSpecified;

  const currSummary = resolveParentCurriculumSummary(record, language);
  const gradesSummary =
    [
      norm.gradeLevel !== 'Not specified' ? norm.gradeLevel : '',
      record?.nationalCurriculumGrade ? `National: ${record.nationalCurriculumGrade}` : '',
      record?.intlCurriculumGradeText || record?.internationalGrades
        ? `Intl: ${record.intlCurriculumGradeText || record.internationalGrades}`
        : '',
      record?.nationalExamGrade ? `National Exam: ${record.nationalExamGrade}` : '',
      record?.checkpointGradeText || record?.internationalExamGrade
        ? `Checkpoint: ${record.checkpointGradeText || record.internationalExamGrade}`
        : '',
    ]
      .filter(Boolean)
      .join(' | ') || pdfTr.pdfNotSpecified;

  const pkgSummary = resolveParentPackageSummary(record, language, pricingCatalog);

  const sections: PdfSection[] = [
    {
      title: pdfTr.pdfSection1Title,
      rows: [
        { label: pdfTr.pdfParentIdLabel, value: norm.id },
        ...(Array.isArray(record?.previousDisplayIds) && record.previousDisplayIds.length > 0
          ? [{ label: pdfTr.pdfPreviousIdsLabel, value: record.previousDisplayIds.join(', ') }]
          : []),
        { label: pdfTr.pdfParentFullNameLabel, value: localizeVal(norm.parentFullName) },
        { label: pdfTr.pdfPrimaryPhoneLabel, value: localizeVal(norm.phoneNumber1) },
        { label: pdfTr.pdfSecondaryPhoneLabel, value: localizeVal(norm.phoneNumber2) },
        { label: pdfTr.pdfEmailLabel, value: localizeVal(norm.email) },
        { label: pdfTr.pdfTelegramLabel, value: localizeVal(norm.telegramUsername) },
        { label: pdfTr.pdfAddressLabel, value: localizeVal(norm.fullLocation) },
        { label: pdfTr.pdfDeliveryModeLabel, value: localizeVal(norm.deliveryMode) },
      ],
    },
    {
      title: pdfTr.pdfSection2Title,
      rows: [
        { label: pdfTr.pdfStudentNameLabel, value: localizeVal(norm.studentFullName) },
        { label: pdfTr.pdfCurriculumTrackLabel, value: currSummary.curriculumTrack, highlight: true },
        { label: pdfTr.pdfIntlCurriculumLabel, value: currSummary.intlCurriculumName },
        { label: pdfTr.pdfSelectedServicesLabel, value: currSummary.selectedServicesText, highlight: true },
        { label: pdfTr.pdfUnlistedServiceLabel, value: currSummary.unlistedService },
        { label: pdfTr.pdfGradeLevelsLabel, value: gradesSummary },
        { label: pdfTr.pdfCurrentSchoolLabel, value: localizeVal(norm.currentSchool) },
        { label: pdfTr.pdfRequestedSubjectsLabel, value: localizeVal(norm.requestedSubjects) },
        { label: pdfTr.pdfSpecialNeedsLabel, value: localizeVal(norm.specialNeeds) },
        { label: pdfTr.pdfCustomLangLabel, value: localizeVal(norm.customLanguageOrService) },
      ],
    },
    {
      title: pdfTr.pdfSection3Title,
      rows: [
        { label: pdfTr.pdfPreferredContactTimeLabel, value: preferredContactTime, highlight: true },
        { label: pdfTr.pdfPreferredContactMethodLabel, value: localizeVal(norm.preferredContactMethodsDisplay) },
        { label: pdfTr.pdfTutoringDaysLabel, value: localizeVal(norm.preferredDays) },
        { label: pdfTr.pdfPreferredTimeBlockLabel, value: localizeVal(norm.preferredTimeSlots) },
        { label: pdfTr.pdfHoursPerDayLabel, value: localizeVal(norm.sessionHours) },
        { label: pdfTr.pdfPlanCommitmentLabel, value: localizeVal(norm.yearlyCommitment) },
        { label: pdfTr.pdfStartDateLabel, value: localizeVal(norm.startDate) },
      ],
    },
    {
      title: pdfTr.pdfSection4Title,
      rows: [
        { label: pdfTr.pdfStatusLabel, value: localizedStatus },
        { label: pdfTr.pdfRegDateLabel, value: localizeVal(norm.registrationTimestamp) },
        { label: pdfTr.pdfPaymentMethodLabel, value: localizeVal(norm.paymentMethod) },
        { label: pdfTr.pdfTransactionRefLabel, value: localizeVal(norm.transactionReference) },
        { label: pdfTr.pdfMonthlyFeeLabel, value: monthlyFee },
        { label: pdfTr.pdfNextDueDateLabel, value: nextDueDate },
        { label: pdfTr.pdfNotesLabel, value: localizeVal(norm.additionalNotes) },
      ],
    },
    {
      title: pdfTr.pdfSection5PackageTitle,
      rows: [
        { label: pdfTr.pdfSelectedPackageLabel, value: pkgSummary.selectedPackageTitle, highlight: true },
        { label: pdfTr.pdfServiceCategoryLabel, value: pkgSummary.serviceCategoryLabel },
        { label: pdfTr.pdfCurriculumLevelLabel, value: pkgSummary.curriculumLevelCombined },
        { label: pdfTr.pdfQuotedFeeLabel, value: pkgSummary.quotedFeeFormatted, highlight: true },
        { label: pdfTr.pdfBillingUnitNoteLabel, value: pkgSummary.billingUnitConfirmationNote },
        { label: pdfTr.pdfPaymentRoutingLabel, value: pkgSummary.paymentRouting },
        { label: pdfTr.pdfReplacementPolicyLabel, value: pkgSummary.replacementPolicy },
        {
          label: pdfTr.pdfSwitchRequestStatusLabel,
          value: pkgSummary.latestSwitchStatusLabel,
          highlight: Boolean(pkgSummary.latestSwitchStatusRaw),
        },
      ],
    },
  ];

  const ROYAL_BLUE = rgb(0 / 255, 74 / 255, 173 / 255); // #004AAD
  const WHITE = rgb(1, 1, 1);

  const pageW = 595.28; // A4
  const pageH = 841.89;
  const marginX = 34;
  const contentW = pageW - marginX * 2;
  const labelW = 175;
  const valueW = contentW - labelW - 14;

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const estimateWidth = (txt: string, font: any, size: number): number => {
    if (!hasNonWinAnsi(txt)) {
      try {
        return font.widthOfTextAtSize(txt, size);
      } catch {
        return txt.length * size * 0.54;
      }
    }
    return txt.length * size * 0.62;
  };

  const wrapLines = (text: string, size: number, bold: boolean, maxWidth: number): string[] => {
    const clean = String(text ?? pdfTr.pdfNotSpecified).replace(/\s+/g, ' ').trim() || pdfTr.pdfNotSpecified;
    const font = bold ? fontBold : fontRegular;
    const words = clean.split(/\s+/);
    const out: string[] = [];
    let cur = '';

    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (estimateWidth(cand, font, size) <= maxWidth) {
        cur = cand;
      } else {
        if (cur) out.push(cur);
        if (estimateWidth(w, font, size) > maxWidth) {
          // Break very long words/URLs/strings (including CJK without spaces)
          let chunk = '';
          for (const ch of Array.from(w)) {
            if (estimateWidth(chunk + ch, font, size) <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) out.push(chunk);
              chunk = ch;
            }
          }
          cur = chunk;
        } else {
          cur = w;
        }
      }
    }
    if (cur) out.push(cur);
    return out.length > 0 ? out : [pdfTr.pdfNotSpecified];
  };

  const drawText = async (
    page: any,
    text: string,
    x: number,
    y: number,
    size: number,
    bold: boolean,
    invertedWhite = false,
    maxWidth?: number,
    alignRight = false
  ) => {
    const safeStr = String(text ?? pdfTr.pdfNotSpecified);
    const useRtl = isRtl || alignRight;
    if (!hasNonWinAnsi(safeStr)) {
      const font = bold ? fontBold : fontRegular;
      let drawX = x;
      if (alignRight && maxWidth) {
        const w = Math.min(maxWidth, estimateWidth(safeStr, font, size));
        drawX = x + maxWidth - w;
      }
      try {
        page.drawText(safeStr, {
          x: drawX,
          y,
          size,
          font,
          color: invertedWhite ? WHITE : ROYAL_BLUE,
          maxWidth,
        });
        return;
      } catch {
        // Fallback to rasterizer below
      }
    }

    const raster = await rasterizeUnicodeTextToPng(safeStr, size, bold, invertedWhite, isRtl);
    if (raster) {
      const img = await pdfDoc.embedPng(raster.bytes);
      const scaleFactor = maxWidth && raster.widthPt > maxWidth ? maxWidth / raster.widthPt : 1;
      const drawW = raster.widthPt * scaleFactor;
      const drawH = raster.heightPt * scaleFactor;
      const drawX = useRtl && maxWidth ? x + maxWidth - drawW : x;
      page.drawImage(img, {
        x: drawX,
        y: y - 2.5,
        width: drawW,
        height: drawH,
      });
    } else {
      const asciiFallback = sanitizeAsciiFallback(safeStr) || pdfTr.pdfNotSpecified;
      page.drawText(asciiFallback, {
        x,
        y,
        size,
        font: bold ? fontBold : fontRegular,
        color: invertedWhite ? WHITE : ROYAL_BLUE,
      });
    }
  };

  let page = pdfDoc.addPage([pageW, pageH]);
  let y = pageH;

  const drawHeader = async (isContinuation: boolean) => {
    page.drawRectangle({
      x: marginX,
      y: pageH - 82,
      width: contentW,
      height: 56,
      color: ROYAL_BLUE,
    });
    const titleStr = `${pdfTr.pdfHeaderOrg} | ${pdfTr.pdfHeaderTitle}`;
    await drawText(
      page,
      titleStr,
      marginX + 14,
      pageH - 49,
      12.5,
      true,
      true,
      contentW - 28,
      isRtl
    );
    const subStr = isContinuation
      ? `${pdfTr.pdfContinuedLabel} | ${pdfTr.pdfParentIdLabel}: ${norm.id} | ${localizeVal(norm.parentFullName)}`
      : `${pdfTr.pdfParentIdLabel}: ${norm.id} | ${localizedStatus} | ${preferredContactTime}`;
    await drawText(
      page,
      subStr,
      marginX + 14,
      pageH - 68,
      8.5,
      false,
      true,
      contentW - 28,
      isRtl
    );
    y = pageH - 96;
  };

  const ensureSpace = async (neededH: number) => {
    if (y - neededH < 48) {
      page = pdfDoc.addPage([pageW, pageH]);
      await drawHeader(true);
    }
  };

  await drawHeader(false);

  // Preferred Contact Time strip on page 1
  page.drawRectangle({
    x: marginX,
    y: y - 34,
    width: contentW,
    height: 34,
    color: WHITE,
    borderColor: ROYAL_BLUE,
    borderWidth: 1.5,
  });
  page.drawRectangle({
    x: isRtl ? marginX + contentW - 6 : marginX,
    y: y - 34,
    width: 6,
    height: 34,
    color: ROYAL_BLUE,
  });
  await drawText(
    page,
    pdfTr.pdfPreferredContactBanner,
    marginX + 14,
    y - 13,
    8.5,
    true,
    false,
    contentW - 28,
    isRtl
  );
  await drawText(
    page,
    preferredContactTime,
    marginX + 14,
    y - 27,
    10,
    true,
    false,
    contentW - 28,
    isRtl
  );
  y -= 46;

  for (const sec of sections) {
    await ensureSpace(46);
    page.drawRectangle({
      x: marginX,
      y: y - 19,
      width: contentW,
      height: 19,
      color: ROYAL_BLUE,
    });
    await drawText(
      page,
      sec.title,
      marginX + 10,
      y - 13.5,
      9.2,
      true,
      true,
      contentW - 20,
      isRtl
    );
    y -= 23;

    for (const row of sec.rows) {
      const valWrapped = wrapLines(row.value || pdfTr.pdfNotSpecified, 8.8, Boolean(row.highlight), valueW);
      const lblWrapped = wrapLines(row.label, 8.2, true, labelW - 14);
      const lineCount = Math.max(valWrapped.length, lblWrapped.length);
      const rowH = Math.max(17, lineCount * 12 + 6);
      await ensureSpace(rowH + 4);

      if (row.highlight) {
        page.drawRectangle({
          x: marginX,
          y: y - rowH + 2,
          width: contentW,
          height: rowH,
          color: WHITE,
          borderColor: ROYAL_BLUE,
          borderWidth: 1,
        });
      }

      const labelX = isRtl ? marginX + contentW - labelW + 4 : marginX + 8;
      const valueX = isRtl ? marginX + 8 : marginX + labelW;

      for (let idx = 0; idx < lblWrapped.length; idx++) {
        await drawText(
          page,
          lblWrapped[idx],
          labelX,
          y - 11 - idx * 12,
          8.2,
          true,
          false,
          labelW - 14,
          isRtl
        );
      }

      for (let idx = 0; idx < valWrapped.length; idx++) {
        await drawText(
          page,
          valWrapped[idx],
          valueX,
          y - 11 - idx * 12,
          8.8,
          Boolean(row.highlight),
          false,
          valueW,
          isRtl
        );
      }

      if (!row.highlight) {
        page.drawLine({
          start: { x: marginX, y: y - rowH + 2 },
          end: { x: marginX + contentW, y: y - rowH + 2 },
          thickness: 0.35,
          color: ROYAL_BLUE,
        });
      }

      y -= rowH + 2;
    }

    y -= 8;
  }

  // Branded footer across all pages
  const allPages = pdfDoc.getPages();
  const totalPages = allPages.length;
  const stampDate = new Date().toISOString().replace('T', ' ').slice(0, 16);
  for (let i = 0; i < totalPages; i++) {
    const p = allPages[i];
    p.drawLine({
      start: { x: marginX, y: 36 },
      end: { x: pageW - marginX, y: 36 },
      thickness: 1.2,
      color: ROYAL_BLUE,
    });
    const footerTxt = `${pdfTr.pdfFooterOrg} | ${pdfTr.pdfGeneratedLabel}: ${stampDate} | ${pdfTr.pdfPageLabel} ${i + 1} / ${totalPages}`;
    await drawText(p, footerTxt, marginX, 23, 7.8, true, false, contentW, isRtl);
  }

  return await pdfDoc.save();
}

export async function createParentRegistrationPdfBlob(
  record: Partial<ParentRegistration19> & Record<string, any>,
  indexOrOpts?: number | ParentPdfRenderOptions,
  maybeOpts?: ParentPdfRenderOptions
): Promise<Blob> {
  const bytes = await buildParentRegistrationPdfBytes(record, indexOrOpts, maybeOpts);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: 'application/pdf' });
}

// Track live Blob URLs keyed by id/uid + displayId so re-indexing/edits/deletes always revoke stale snapshots
const parentPdfBlobCache = new Map<string, string>();

export function revokeParentPdfBlobUrl(parentId?: string): void {
  if (!parentId) return;
  const target = String(parentId).trim();
  if (!target) return;
  for (const [cacheKey, prevUrl] of Array.from(parentPdfBlobCache.entries())) {
    const parts = cacheKey.split('::');
    if (cacheKey === target || parts.includes(target)) {
      try {
        URL.revokeObjectURL(prevUrl);
      } catch {
        // ignore
      }
      parentPdfBlobCache.delete(cacheKey);
    }
  }
}

export function revokeAllParentPdfBlobUrls(): void {
  for (const [, url] of parentPdfBlobCache) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
  parentPdfBlobCache.clear();
}

export async function createFreshParentPdfBlobUrl(
  record: Partial<ParentRegistration19> & Record<string, any>,
  indexOrOpts?: number | ParentPdfRenderOptions,
  maybeOpts?: ParentPdfRenderOptions
): Promise<{ url: string; fileName: string }> {
  const { index } = resolveArgs(indexOrOpts, maybeOpts);
  const norm = normalizeParentExportRecord(record, index);
  const stableId = String(record?.uid || record?.id || '').trim() || `idx_${index ?? 0}`;
  const displayPart = String(record?.displayId || norm.id || '').trim();
  const key = displayPart ? `${stableId}::${displayPart}` : stableId;
  revokeParentPdfBlobUrl(stableId);
  if (displayPart) revokeParentPdfBlobUrl(displayPart);
  if (Array.isArray(record?.previousDisplayIds)) {
    record.previousDisplayIds.forEach((oldId: any) => revokeParentPdfBlobUrl(String(oldId || '')));
  }
  const blob = await createParentRegistrationPdfBlob(record, indexOrOpts, maybeOpts);
  const url = URL.createObjectURL(blob);
  parentPdfBlobCache.set(key, url);
  return { url, fileName: buildParentPdfFileName(record, index) };
}

export async function downloadParentRegistrationPdf(
  record: Partial<ParentRegistration19> & Record<string, any>,
  indexOrOpts?: number | ParentPdfRenderOptions,
  maybeOpts?: ParentPdfRenderOptions
): Promise<{ ok: boolean; fileName: string }> {
  const { index } = resolveArgs(indexOrOpts, maybeOpts);
  const fileName = buildParentPdfFileName(record, index);
  try {
    const blob = await createParentRegistrationPdfBlob(record, indexOrOpts, maybeOpts);
    if (!blob || blob.size === 0) return { ok: false, fileName };
    const ok = triggerSafeBlobDownload(blob, fileName);
    return { ok, fileName };
  } catch {
    return { ok: false, fileName };
  }
}

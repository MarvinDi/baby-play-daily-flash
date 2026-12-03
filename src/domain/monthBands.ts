/**
 * 月龄筛选分段：0-36 月按「官方随访节点密度」变步长划分。
 *
 * 依据（详见 docs/prd.md 4.2）：
 * - 国家卫健委《婴幼儿早期发展服务指南（试行）》（国卫办妇幼函〔2024〕467 号）：
 *   在婴幼儿满 1、3、6、8、12、18、24、30、36 月龄时共进行 9 次养育风险评估与指导；
 *   其中新生儿期 1 次（满月）、婴儿期 4 次（3/6/8/12 月龄）、幼儿期 4 次（18/24/30/36 月龄）。
 * - 国家卫健委《3 岁以下婴幼儿健康养育照护指南（试行）》（2022-11-28）：聚焦 0～3 岁关键阶段。
 * - WHO《5 岁以下儿童身体活动、久坐行为和睡眠指南》（2019）：infants（<1 岁）/ toddlers（1-2.9 岁）/
 *   preschoolers（3-4.9 岁）三段。
 * - 人民卫生出版社《儿科学（第 9 版）》：新生儿期（0-1 月）/ 婴儿期（0-1 岁）/ 幼儿期（1-3 岁）。
 *
 * 因此 0-12 月步长 1 个月（随访节点最密）、12-24 月步长 3 个月、24-36 月步长 6 个月，
 * 共 18 段，配合「全部」共 19 个筛选选项。
 */
export type MonthBand = { key: string; label: string; start: number; end: number };

export type MonthBandSpec = { from: number; to: number; size: number };

export const MONTH_BAND_SPECS: MonthBandSpec[] = [
  { from: 0, to: 12, size: 1 },
  { from: 12, to: 24, size: 3 },
  { from: 24, to: 36, size: 6 },
];

function buildBands(specs: MonthBandSpec[]): MonthBand[] {
  const bands: MonthBand[] = [];
  for (const spec of specs) {
    for (let start = spec.from; start < spec.to; start += spec.size) {
      const end = Math.min(start + spec.size, spec.to);
      const key = String(start) + '-' + String(end);
      bands.push({ key, label: key + ' 月', start, end });
    }
  }
  return bands;
}

export const MONTH_BANDS: MonthBand[] = buildBands(MONTH_BAND_SPECS);

const BAND_MAP = new Map<string, MonthBand>();
for (const band of MONTH_BANDS) {
  BAND_MAP.set(band.key, band);
}

export function monthBandByKey(key: unknown): MonthBand | null {
  if (typeof key !== 'string') {
    return null;
  }
  return BAND_MAP.get(key) ?? null;
}

/** 只接受 [start, end) 形态的整数月龄区间，脏数据一律视为不可用。 */
export function normalizeMonthRange(value: unknown): { start: number; end: number } | null {
  if (!Array.isArray(value) || value.length < 2) {
    return null;
  }
  const start: unknown = value[0];
  const end: unknown = value[1];
  if (typeof start !== 'number' || !Number.isInteger(start) || start < 0) {
    return null;
  }
  if (typeof end !== 'number' || !Number.isInteger(end) || end <= start) {
    return null;
  }
  return { start, end };
}

/** 区间重叠即命中：与 poolFor 的跨月语义一致，[4,6] 同时属于 4-5 与 5-6 两段。 */
export function matchesMonthBand(monthRange: unknown, key: unknown): boolean {
  const band = monthBandByKey(key);
  if (band === null) {
    return false;
  }
  const range = normalizeMonthRange(monthRange);
  if (range === null) {
    return false;
  }
  return range.start < band.end && range.end > band.start;
}

export function matchesAnyMonthBand(monthRange: unknown, keys: string[]): boolean {
  return keys.some((key) => matchesMonthBand(monthRange, key));
}

export function monthRangeLabel(monthRange: unknown): string {
  const range = normalizeMonthRange(monthRange);
  return range === null ? '' : String(range.start) + '-' + String(range.end) + ' 月';
}

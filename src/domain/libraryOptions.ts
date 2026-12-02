import { MONTH_BUCKET_COUNT, monthLabel } from './date';
import { LIB_CATEGORIES } from './game';
import { NO_MATERIAL } from './library';
import { DURATION_BUCKETS } from './library';

export type FilterOption = { value: string; label: string };

export const ALL_OPTION: FilterOption = { value: 'all', label: '全部' };

export const MONTH_OPTIONS: FilterOption[] = [
  ALL_OPTION,
  ...Array.from({ length: MONTH_BUCKET_COUNT }, (_, bucket) => ({
    value: String(bucket),
    label: monthLabel(bucket),
  })),
];

export const CATEGORY_OPTIONS: FilterOption[] = [ALL_OPTION, ...LIB_CATEGORIES.map((category) => ({ value: category, label: category }))];

export const SOURCE_OPTIONS: FilterOption[] = [
  ALL_OPTION,
  { value: 'who', label: '世界卫生组织' },
  { value: 'unicef', label: '联合国儿童基金会' },
  { value: 'aap', label: '美国儿科学会' },
  { value: 'phmc', label: '人民卫生出版社' },
  { value: 'other', label: '其他机构' },
];

export const MATERIAL_OPTIONS: FilterOption[] = [ALL_OPTION, { value: NO_MATERIAL, label: '仅看无需道具' }];

export const DURATION_OPTIONS: FilterOption[] = [ALL_OPTION, ...DURATION_BUCKETS.map((bucket) => ({ value: bucket.key, label: bucket.label }))];

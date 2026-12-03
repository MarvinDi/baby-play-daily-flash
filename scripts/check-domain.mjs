// 零依赖领域逻辑自测：把纯逻辑模块与内容分片复制到临时目录并改写导入路径后直接执行。
// 用法：node scripts/check-domain.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const workDir = path.join(root, '.tmp-domain-check');

fs.rmSync(workDir, { recursive: true, force: true });
fs.mkdirSync(workDir, { recursive: true });

function copy(relativePath, replacements = []) {
  let code = fs.readFileSync(path.join(srcDir, relativePath), 'utf8');
  for (const [from, to] of replacements) {
    code = code.split(from).join(to);
  }
  fs.writeFileSync(path.join(workDir, path.basename(relativePath)), code, 'utf8');
}

const DATA_FILES = ['core.ts', 'toddler-12-18.ts', 'toddler-18-24.ts', 'toddler-24-30.ts', 'toddler-30-36.ts'];

try {
  for (const file of DATA_FILES) {
    copy(`data/games/${file}`);
  }
  copy('data/games/index.ts', [
    ["from './core'", "from './core.ts'"],
    ["from './toddler-12-18'", "from './toddler-12-18.ts'"],
    ["from './toddler-18-24'", "from './toddler-18-24.ts'"],
    ["from './toddler-24-30'", "from './toddler-24-30.ts'"],
    ["from './toddler-30-36'", "from './toddler-30-36.ts'"],
  ]);
  copy('domain/game.ts', [["from '@/data/games'", "from './index.ts'"]]);
  copy('domain/date.ts');
  copy('domain/birthdayPicker.ts', [["from './date'", "from './date.ts'"]]);
  copy('domain/monthBands.ts');
  copy('domain/library.ts', [
    ["from './game'", "from './game.ts'"],
    ["from './monthBands'", "from './monthBands.ts'"],
  ]);
  copy('domain/libraryOptions.ts', [
    ["from './game'", "from './game.ts'"],
    ["from './monthBands'", "from './monthBands.ts'"],
    ["from './library'", "from './library.ts'"],
  ]);

  const load = (file) => import(pathToFileURL(path.join(workDir, file)).href);

  const { calcAge, parseDateKey, bucketOf, dateKeyOf } = await load('date.ts');
  const { partsFromValue, dateKeyOfParts, clampDateParts, daysInMonth, monthOptions, dayOptions } = await load('birthdayPicker.ts');
  const { allGames, poolFor, isValidGame, pickGame } = await load('game.ts');
  const { filterGames, EMPTY_FILTERS, emptyFilters, sortGames, matchesDuration, DURATION_BUCKETS } = await load('library.ts');
  const { MONTH_BANDS, MONTH_BAND_SPECS, matchesMonthBand, matchesAnyMonthBand, monthRangeLabel } = await load('monthBands.ts');
  const { MONTH_OPTIONS, CATEGORY_OPTIONS, SOURCE_OPTIONS, MATERIAL_OPTIONS, DURATION_OPTIONS } = await load('libraryOptions.ts');

  let failed = 0;
  const check = (name, ok, detail) => {
    if (!ok) {
      failed += 1;
    }
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === undefined ? '' : ` | ${detail}`}`);
  };

  const age = (birthday, today) => {
    const result = calcAge(parseDateKey(birthday), parseDateKey(today));
    return `${result.months}m${result.days}d`;
  };

  check('31 号生日在 2 月 28 日满 1 个月', age('2026-01-31', '2026-02-28') === '1m0d', age('2026-01-31', '2026-02-28'));
  check('2 月 27 日仍是 0 个月', age('2026-01-31', '2026-02-27') === '0m27d', age('2026-01-31', '2026-02-27'));
  check('31 号生日在 4 月 30 日满 1 个月', age('2026-03-31', '2026-04-30') === '1m0d', age('2026-03-31', '2026-04-30'));
  check('出生当天 0 个月 0 天', age('2026-07-04', '2026-07-04') === '0m0d', age('2026-07-04', '2026-07-04'));
  check('闰日生日在平年 2 月末满 12 个月', age('2024-02-29', '2025-02-28') === '12m0d', age('2024-02-29', '2025-02-28'));
  check('未来生日返回负月龄', calcAge(parseDateKey('2026-12-31'), parseDateKey('2026-11-30')).months < 0);
  check('2026-02-31 被拒绝', parseDateKey('2026-02-31') === null);
  check('12 个月落在第 13 个月龄桶', bucketOf(12) === 12, String(bucketOf(12)));
  check('满 36 个月收敛到 35-36 月桶', bucketOf(36) === 35, String(bucketOf(36)));
  check('负月龄归入 0-1 月桶', bucketOf(-1) === 0, String(bucketOf(-1)));

  const pickerMax = parseDateKey('2026-06-15');
  check('生日选择回显 2024-01-15', dateKeyOfParts(partsFromValue('2024-01-15', pickerMax)) === '2024-01-15');
  check('空值回显为今天', dateKeyOfParts(partsFromValue('', pickerMax)) === '2026-06-15');
  check('未来年份收敛到最大可选年', dateKeyOfParts(partsFromValue('2027-01-01', pickerMax)) === '2026-01-01');
  check('闰年 2 月为 29 天', daysInMonth(2024, 2) === 29 && daysInMonth(2025, 2) === 28);
  check('当年可选月份截到当月', monthOptions(2026, pickerMax).length === 6, String(monthOptions(2026, pickerMax).length));
  check('当月可选日期截到今日', dayOptions(2026, 6, pickerMax).length === 15, String(dayOptions(2026, 6, pickerMax).length));
  const clamped = clampDateParts({ year: 2026, month: 12, day: 31 }, pickerMax, 2020);
  check('跨到未来月份时收敛到最大可选日', dateKeyOfParts(clamped) === '2026-06-15', dateKeyOfParts(clamped));

  const games = allGames();
  check('合法条目 240 条', games.length === 240, String(games.length));

  let bucketOk = true;
  for (let bucket = 0; bucket <= 35; bucket += 1) {
    const expected = bucket <= 11 ? 8 : 6;
    const actual = poolFor(bucket).length;
    if (actual !== expected) {
      bucketOk = false;
      check(`月龄桶 ${bucket} 应为 ${expected} 条`, false, String(actual));
    }
  }
  check('36 个月龄桶条目数符合 8/6 规则', bucketOk);
  check('12-13 月池 6 条', poolFor(12).length === 6, String(poolFor(12).length));
  check('35-36 月池 6 条', poolFor(35).length === 6, String(poolFor(35).length));
  check('缺字段条目被剔除', isValidGame({ id: 'bad', monthRange: [0, 1] }) === false);
  check('跨月区间被接受', isValidGame({ ...games[0], monthRange: [4, 6] }) === true);

  check('月龄分段共 18 段', MONTH_BANDS.length === 18, String(MONTH_BANDS.length));
  check(
    '月龄筛选选项 = 全部 + 18 段 = 19 个',
    MONTH_OPTIONS.length === 19 &&
      MONTH_OPTIONS[0].value === 'all' &&
      MONTH_OPTIONS[0].label === '全部' &&
      MONTH_OPTIONS.slice(1).every((option, index) => option.value === MONTH_BANDS[index].key && option.label === MONTH_BANDS[index].label) &&
      MONTH_OPTIONS.every((option) => option.label !== option.value),
    String(MONTH_OPTIONS.length),
  );
  check('其余筛选维度选项数量不变', CATEGORY_OPTIONS.length === 6 && SOURCE_OPTIONS.length === 6 && MATERIAL_OPTIONS.length === 2 && DURATION_OPTIONS.length === 4, [CATEGORY_OPTIONS.length, SOURCE_OPTIONS.length, MATERIAL_OPTIONS.length, DURATION_OPTIONS.length].join('/'));
  check(
    '分段步长为 1/3/6 个月且覆盖 0-36 月',
    MONTH_BAND_SPECS.length === 3 &&
      MONTH_BAND_SPECS[0].from === 0 &&
      MONTH_BAND_SPECS[0].size === 1 &&
      MONTH_BAND_SPECS[1].size === 3 &&
      MONTH_BAND_SPECS[2].size === 6 &&
      MONTH_BAND_SPECS[2].to === 36,
    MONTH_BAND_SPECS.map((spec) => `${spec.from}-${spec.to}:${spec.size}`).join(' '),
  );
  check(
    '18 段首尾相接、无空洞无重叠',
    MONTH_BANDS[0].start === 0 &&
      MONTH_BANDS[17].end === 36 &&
      MONTH_BANDS.every((band, index) => index === 0 || MONTH_BANDS[index - 1].end === band.start) &&
      MONTH_BANDS.every((band) => band.start < band.end),
    `${MONTH_BANDS[0].key} … ${MONTH_BANDS[17].key}`,
  );
  const bandCounts = MONTH_BANDS.map((band) => filterGames(games, { ...EMPTY_FILTERS, month: [band.key] }).length);
  check(
    '18 段命中数之和等于全量 240 条',
    bandCounts.reduce((sum, count) => sum + count, 0) === 240,
    bandCounts.join('/'),
  );
  check(
    '细段 8 条 / 12-15 月 18 条 / 30-36 月 36 条',
    bandCounts[4] === 8 && bandCounts[12] === 18 && bandCounts[17] === 36,
    `${bandCounts[4]}/${bandCounts[12]}/${bandCounts[17]}`,
  );
  check(
    '未知月龄段 key 不命中任何条目',
    filterGames(games, { ...EMPTY_FILTERS, month: ['4'] }).length === 0 && matchesMonthBand(games[0].monthRange, '4') === false,
  );
  check(
    '跨月 [4,6] 同时命中 4-5 与 5-6 两段',
    matchesMonthBand([4, 6], '4-5') &&
      matchesMonthBand([4, 6], '5-6') &&
      !matchesMonthBand([4, 6], '6-7') &&
      matchesAnyMonthBand([4, 6], ['6-7', '5-6']) &&
      !matchesAnyMonthBand([4, 6], ['6-7']),
  );
  check('脏月龄区间与脏 key 安全兜底', monthRangeLabel([12, 15]) === '12-15 月' && monthRangeLabel('bad') === '' && matchesMonthBand('bad', '4-5') === false);

  const expectByCategory = games.filter((game) => game.category === '大动作');
  const big = filterGames(games, { ...EMPTY_FILTERS, category: ['大动作'] });
  check(
    '类型=大动作 与数据一致',
    big.length === expectByCategory.length && big.every((game) => game.category === '大动作'),
    String(big.length),
  );

  const big45 = filterGames(games, { ...EMPTY_FILTERS, category: ['大动作'], month: ['4-5'] });
  check(
    '大动作 + 4-5 月龄段 与数据一致',
    big45.length === games.filter((game) => game.category === '大动作' && game.monthRange[0] === 4).length &&
      big45.every((game) => game.category === '大动作' && matchesMonthBand(game.monthRange, '4-5')),
    String(big45.length),
  );

  const who = filterGames(games, { ...EMPTY_FILTERS, source: ['who'] });
  check(
    '来源=世界卫生组织 全部命中',
    who.length > 0 && who.every((game) => /世界卫生组织|WHO/i.test(game.source)),
    String(who.length),
  );

  const aap = filterGames(games, { ...EMPTY_FILTERS, source: ['aap'] });
  check(
    '来源=美国儿科学会 全部命中',
    aap.length > 0 && aap.every((game) => /美国儿科学会|AAP/i.test(game.source)),
    String(aap.length),
  );

  const noMaterial = filterGames(games, { ...EMPTY_FILTERS, material: ['no-material'] });
  check(
    '道具=仅看无需道具 全部命中',
    noMaterial.length > 0 && noMaterial.every((game) => game.materials.indexOf('无需道具') !== -1),
    String(noMaterial.length),
  );

  const month4 = filterGames(games, { ...EMPTY_FILTERS, month: ['4-5'] });
  check(
    '月龄段=4-5 月 与数据一致 8 条',
    month4.length === games.filter((game) => String(game.monthRange[0]) === '4').length && month4.length === 8,
    String(month4.length),
  );

  const month12 = filterGames(games, { ...EMPTY_FILTERS, month: ['12-15'] });
  const month35 = filterGames(games, { ...EMPTY_FILTERS, month: ['30-36'] });
  check('月龄段=12-15 月 18 条', month12.length === 18, String(month12.length));
  check('月龄段=30-36 月 36 条', month35.length === 36, String(month35.length));

  const month45 = filterGames(games, { ...EMPTY_FILTERS, month: ['4-5', '5-6'] });
  check(
    '同维 OR：4-5 月 + 5-6 月',
    month45.length === month4.length + filterGames(games, { ...EMPTY_FILTERS, month: ['5-6'] }).length && month45.length === 16,
    String(month45.length),
  );

  const cat23 = filterGames(games, { ...EMPTY_FILTERS, category: ['精细动作', '认知与感官'] });
  check(
    '同维 OR：精细动作 + 认知与感官',
    cat23.length === filterGames(games, { ...EMPTY_FILTERS, category: ['精细动作'] }).length +
      filterGames(games, { ...EMPTY_FILTERS, category: ['认知与感官'] }).length,
    String(cat23.length),
  );

  const cross = filterGames(games, { ...EMPTY_FILTERS, month: ['4-5', '5-6'], category: ['大动作'] });
  check(
    '跨维 AND：大动作 + 4-5/5-6 月龄段',
    cross.length === games.filter((game) => game.category === '大动作' && ['4', '5'].indexOf(String(game.monthRange[0])) !== -1).length,
    String(cross.length),
  );

  const empty = filterGames(games, emptyFilters());
  check('空集合 = 全部 240 条', empty.length === 240, String(empty.length));

  const le3 = filterGames(games, { ...EMPTY_FILTERS, duration: ['le3'] });
  const eq4 = filterGames(games, { ...EMPTY_FILTERS, duration: ['eq4'] });
  const ge5 = filterGames(games, { ...EMPTY_FILTERS, duration: ['ge5'] });
  const allDuration = filterGames(games, { ...EMPTY_FILTERS, duration: DURATION_BUCKETS.map((bucket) => bucket.key) });
  check(
    '时长三桶并集等于全量 240 条',
    allDuration.length === 240 && le3.length + eq4.length + ge5.length === 240,
    [le3.length, eq4.length, ge5.length].join('/'),
  );
  check(
    '时长 5 分钟及以上 含 5 与 10 分钟条目',
    ge5.every((game) => game.durationMin === 5 || game.durationMin === 10) && ge5.some((game) => game.durationMin === 10),
    'max=' + String(Math.max(...ge5.map((game) => game.durationMin))),
  );
  check(
    '时长多选 OR：3 分钟以内 + 4 分钟',
    filterGames(games, { ...EMPTY_FILTERS, duration: ['le3', 'eq4'] }).length === le3.length + eq4.length,
    String(filterGames(games, { ...EMPTY_FILTERS, duration: ['le3', 'eq4'] }).length),
  );
  check(
    '时长非法值不命中任何条目',
    filterGames(games, { ...EMPTY_FILTERS, duration: ['unknown'] }).length === 0 &&
      matchesDuration(games[0], ['unknown']) === false,
  );

  const sorted = sortGames(games);
  check(
    '排序按起始月升序',
    sorted.every((game, index) => index === 0 || (sorted[index - 1]?.monthRange[0] ?? 0) <= game.monthRange[0]),
  );

  const pool = poolFor(24);
  const key = dateKeyOf(parseDateKey('2026-11-30'));
  check('当日主推确定且稳定', pickGame(pool, key, 0)?.id === pickGame(pool, key, 0)?.id);
  check('换一个指向池内另一条', pickGame(pool, key, 1)?.id !== pickGame(pool, key, 0)?.id);
  check('24-25 月池可遍历 6 条不重复', new Set(Array.from({ length: 6 }, (_, offset) => pickGame(pool, key, offset)?.id)).size === 6);

  console.log(failed === 0 ? 'ALL DOMAIN CHECKS PASSED' : `${String(failed)} DOMAIN CHECKS FAILED`);
  process.exitCode = failed === 0 ? 0 : 1;
} finally {
  fs.rmSync(workDir, { recursive: true, force: true });
}

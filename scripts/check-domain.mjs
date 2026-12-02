// 零依赖领域逻辑自测：把纯逻辑模块复制到临时目录并改写导入路径后直接执行。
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

try {
  copy('data/games.ts');
  copy('domain/game.ts', [["from '@/data/games'", "from './games.ts'"]]);
  copy('domain/date.ts');
  copy('domain/library.ts', [["from './game'", "from './game.ts'"]]);

  const load = (file) => import(pathToFileURL(path.join(workDir, file)).href);

  const { calcAge, parseDateKey, bucketOf, dateKeyOf } = await load('date.ts');
  const { allGames, poolFor, isValidGame, pickGame } = await load('game.ts');
  const { filterGames, EMPTY_FILTERS, emptyFilters, sortGames, matchesDuration, DURATION_BUCKETS } = await load('library.ts');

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
  check('满 12 个月收敛到 11-12 月桶', bucketOf(12) === 11);

  const games = allGames();
  check('合法条目 96 条', games.length === 96, String(games.length));
  check('0-1 月池 8 条', poolFor(0).length === 8, String(poolFor(0).length));
  check('4-5 月池 8 条', poolFor(4).length === 8, String(poolFor(4).length));
  check('11-12 月池 8 条', poolFor(11).length === 8, String(poolFor(11).length));
  check('缺字段条目被剔除', isValidGame({ id: 'bad', monthRange: [0, 1] }) === false);
  check('跨月区间被接受', isValidGame({ ...games[0], monthRange: [4, 6] }) === true);

  const big = filterGames(games, { ...EMPTY_FILTERS, category: ['大动作'] });
  check('类型=大动作 28 条', big.length === 28, String(big.length));

  const big45 = filterGames(games, { ...EMPTY_FILTERS, category: ['大动作'], month: ['4'] });
  check('大动作 + 4-5 月 2 条', big45.length === 2, String(big45.length));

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

  const month4 = filterGames(games, { ...EMPTY_FILTERS, month: ['4'] });
  check('月龄=4 月 8 条', month4.length === 8, String(month4.length));

  const month45 = filterGames(games, { ...EMPTY_FILTERS, month: ['4', '5'] });
  check(
    '同维 OR：4 月 + 5 月 16 条',
    month45.length === month4.length + filterGames(games, { ...EMPTY_FILTERS, month: ['5'] }).length,
    String(month45.length),
  );

  const cat23 = filterGames(games, { ...EMPTY_FILTERS, category: ['精细动作', '认知与感官'] });
  check(
    '同维 OR：精细动作 + 认知与感官 41 条',
    cat23.length === filterGames(games, { ...EMPTY_FILTERS, category: ['精细动作'] }).length +
      filterGames(games, { ...EMPTY_FILTERS, category: ['认知与感官'] }).length,
    String(cat23.length),
  );

  const cross = filterGames(games, { ...EMPTY_FILTERS, month: ['4', '5'], category: ['大动作'] });
  check(
    '跨维 AND：大动作 + 4/5 月 5 条',
    cross.length === 5 && cross.every((game) => game.category === '大动作' && ['4', '5'].indexOf(String(game.monthRange[0])) !== -1),
    String(cross.length),
  );

  const empty = filterGames(games, emptyFilters());
  check('空集合 = 全部 96 条', empty.length === 96, String(empty.length));

  const le3 = filterGames(games, { ...EMPTY_FILTERS, duration: ['le3'] });
  const eq4 = filterGames(games, { ...EMPTY_FILTERS, duration: ['eq4'] });
  const ge5 = filterGames(games, { ...EMPTY_FILTERS, duration: ['ge5'] });
  const allDuration = filterGames(games, { ...EMPTY_FILTERS, duration: DURATION_BUCKETS.map((bucket) => bucket.key) });
  check(
    '时长三桶 17 / 49 / 30 条',
    le3.length === 17 && eq4.length === 49 && ge5.length === 30,
    [le3.length, eq4.length, ge5.length].join('/'),
  );
  check(
    '时长三桶并集等于全量 96 条',
    allDuration.length === 96 && le3.length + eq4.length + ge5.length === 96,
    String(allDuration.length),
  );
  check(
    '时长 5 分钟及以上 含 5 与 10 分钟条目',
    ge5.every((game) => game.durationMin === 5 || game.durationMin === 10) && ge5.some((game) => game.durationMin === 10),
    'max=' + String(Math.max(...ge5.map((game) => game.durationMin))),
  );
  check(
    '时长多选 OR：3 分钟以内 + 4 分钟 66 条',
    filterGames(games, { ...EMPTY_FILTERS, duration: ['le3', 'eq4'] }).length === 66,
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

  const pool = poolFor(4);
  const key = dateKeyOf(parseDateKey('2026-11-30'));
  check('当日主推确定且稳定', pickGame(pool, key, 0)?.id === pickGame(pool, key, 0)?.id);
  check('换一个指向池内另一条', pickGame(pool, key, 1)?.id !== pickGame(pool, key, 0)?.id);

  console.log(failed === 0 ? 'ALL DOMAIN CHECKS PASSED' : `${String(failed)} DOMAIN CHECKS FAILED`);
  process.exitCode = failed === 0 ? 0 : 1;
} finally {
  fs.rmSync(workDir, { recursive: true, force: true });
}

// 零依赖内容校验：解析 src/data/games 下的数组字面量并核对月龄桶、来源与字段完整性。
import fs from 'node:fs';
import path from 'node:path';

const files = [
  'src/data/games/core.ts',
  'src/data/games/toddler-12-18.ts',
  'src/data/games/toddler-18-24.ts',
  'src/data/games/toddler-24-30.ts',
  'src/data/games/toddler-30-36.ts',
];

function loadGames(relativePath) {
  const file = path.resolve(process.cwd(), relativePath);
  const raw = fs.readFileSync(file, 'utf8');
  // 用 "= [" 定位赋值右侧的数组，避免被 `Game[]` 类型注解中的方括号误导
  const marker = raw.indexOf('= [');
  const end = raw.lastIndexOf('];');
  if (marker === -1 || end === -1 || end <= marker) {
    throw new Error(`无法定位数组：${relativePath}`);
  }
  return new Function(`return ${raw.slice(marker + 2, end + 1)}`)();
}

const ALLOWED_SOURCES = [
  '美国儿科学会（AAP）. Healthy Children: Tummy Time. HealthyChildren.org.',
  '联合国儿童基金会（UNICEF）、世界卫生组织（WHO）. 儿童早期发展照护（Care for Child Development）. 2012.',
  '人民卫生出版社. 儿科学（第 9 版）.',
  '美国儿科学会（AAP）. Caring for Your Baby and Young Child: Birth to Age 5. Bantam Books.',
  '世界卫生组织（WHO）. 5 岁以下儿童身体活动、久坐行为和睡眠指南. 2019.',
];

const CATEGORIES = ['大动作', '精细动作', '语言沟通', '认知与感官', '社交情感'];
const DURATIONS = [3, 4, 5, 10];
const BUCKET_LIMITS = { first: 0, infantEnd: 11, last: 35 };
const errors = [];
const buckets = {};
const categoryCount = {};
const ids = new Set();
const titles = new Set();

let games = [];
for (const file of files) {
  const chunk = loadGames(file);
  if (!Array.isArray(chunk)) {
    errors.push(`${file} 不是数组`);
    continue;
  }
  games = games.concat(chunk);
}

function expectedCount(bucket) {
  return bucket <= BUCKET_LIMITS.infantEnd ? 8 : 6;
}

for (const game of games) {
  const label = typeof game?.id === 'string' ? game.id : '(无 id)';
  const [startMonth, endMonth] = Array.isArray(game.monthRange) ? game.monthRange : [];
  buckets[startMonth] = (buckets[startMonth] ?? 0) + 1;

  if (ids.has(label)) {
    errors.push(`id 重复：${label}`);
  }
  ids.add(label);

  if (typeof label !== 'string' || !/^m(\d{2})-\d{2}$/.test(label)) {
    errors.push(`id 命名不符合 mNN-NN：${label}`);
  } else if (`m${label.slice(1, 3)}` !== `m${String(startMonth).padStart(2, '0')}`) {
    errors.push(`id 前缀与 monthRange[0] 不一致：${label} / ${startMonth}`);
  }
  if (endMonth !== startMonth + 1) {
    errors.push(`monthRange 不是单月区间：${label}`);
  }
  if (!Number.isInteger(startMonth) || startMonth < BUCKET_LIMITS.first || startMonth > BUCKET_LIMITS.last) {
    errors.push(`monthRange 超出 0-35：${label} / ${startMonth}`);
  }
  if (!CATEGORIES.includes(game.category)) {
    errors.push(`category 非法：${label} / ${game.category}`);
  } else {
    categoryCount[game.category] = (categoryCount[game.category] ?? 0) + 1;
  }
  if (!ALLOWED_SOURCES.includes(game.source)) {
    errors.push(`source 不在白名单：${label} / ${game.source}`);
  }
  if (!Array.isArray(game.steps) || game.steps.length !== 3) {
    errors.push(`steps 应为 3 条：${label}`);
  } else if (!game.steps.every((step) => typeof step === 'string' && step.trim() !== '')) {
    errors.push(`steps 含空字符串：${label}`);
  }
  if (!DURATIONS.includes(game.durationMin)) {
    errors.push(`durationMin 应为 3/4/5/10：${label} / ${game.durationMin}`);
  }
  for (const field of ['title', 'ability', 'materials', 'safety', 'source', 'why']) {
    if (typeof game[field] !== 'string' || game[field].trim() === '') {
      errors.push(`${field} 为空：${label}`);
    }
  }
  if (titles.has(game.title)) {
    errors.push(`标题重复：${game.title}`);
  }
  titles.add(game.title);
}

const expectedTotal = 12 * 8 + 24 * 6;
if (games.length !== expectedTotal) {
  errors.push(`条目总数应为 ${expectedTotal}，实际 ${games.length}`);
}

for (let bucket = BUCKET_LIMITS.first; bucket <= BUCKET_LIMITS.last; bucket += 1) {
  const count = buckets[bucket] ?? 0;
  if (count !== expectedCount(bucket)) {
    errors.push(`月龄桶 ${bucket} 应有 ${expectedCount(bucket)} 条，实际 ${count}`);
  }
}

for (const category of CATEGORIES) {
  if ((categoryCount[category] ?? 0) === 0) {
    errors.push(`分类无内容：${category}`);
  }
}

console.log('总数:', games.length);
console.log('月龄桶:', JSON.stringify(buckets));
console.log('分类:', JSON.stringify(categoryCount));

if (errors.length > 0) {
  console.error('校验失败:');
  for (const message of errors) {
    console.error(' -', message);
  }
  process.exit(1);
}

console.log('内容校验通过');

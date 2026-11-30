// 零依赖内容校验：直接解析 src/data/games.ts 里的数组字面量
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.cwd(), 'src/data/games.ts');
const raw = fs.readFileSync(file, 'utf8');
const start = raw.indexOf('[');
const end = raw.lastIndexOf(']');
if (start === -1 || end === -1 || end <= start) {
  console.error('无法定位 GAMES 数组');
  process.exit(1);
}

const arrayText = raw.slice(start, end + 1);
// 数据文件是纯数组字面量，本地构建期解析即可
const games = new Function(`return ${arrayText}`)();

const ALLOWED_SOURCES = [
  '美国儿科学会（AAP）. Healthy Children: Tummy Time. HealthyChildren.org.',
  '联合国儿童基金会（UNICEF）、世界卫生组织（WHO）. 儿童早期发展照护（Care for Child Development）. 2012.',
  '人民卫生出版社. 儿科学（第 9 版）.',
  '美国儿科学会（AAP）. Caring for Your Baby and Young Child: Birth to Age 5. Bantam Books.',
  '世界卫生组织（WHO）. 5 岁以下儿童身体活动、久坐行为和睡眠指南. 2019.',
];

const CATEGORIES = ['大动作', '精细动作', '语言沟通', '认知与感官', '社交情感'];
const errors = [];

if (!Array.isArray(games)) {
  errors.push('GAMES 不是数组');
}
if (games.length !== 96) {
  errors.push(`条目总数应为 96，实际 ${games.length}`);
}

const buckets = {};
const ids = new Set();
const titles = new Set();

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
  if (!CATEGORIES.includes(game.category)) {
    errors.push(`category 非法：${label} / ${game.category}`);
  }
  if (!ALLOWED_SOURCES.includes(game.source)) {
    errors.push(`source 不在白名单：${label} / ${game.source}`);
  }
  if (!Array.isArray(game.steps) || game.steps.length === 0) {
    errors.push(`steps 为空：${label}`);
  } else if (!game.steps.every((step) => typeof step === 'string' && step.trim() !== '')) {
    errors.push(`steps 含空字符串：${label}`);
  }
  if (typeof game.durationMin !== 'number' || game.durationMin <= 0) {
    errors.push(`durationMin 非法：${label}`);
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

for (let bucket = 0; bucket < 12; bucket += 1) {
  if (buckets[bucket] !== 8) {
    errors.push(`月龄桶 ${bucket} 应有 8 条，实际 ${buckets[bucket] ?? 0}`);
  }
}

const categoryCount = {};
for (const game of games) {
  categoryCount[game.category] = (categoryCount[game.category] ?? 0) + 1;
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

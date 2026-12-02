# 宝宝每日游戏（Baby Play Daily）

按宝宝月龄每天推荐一条亲子游戏的灵光闪应用。面向 0–36 个月的家庭，回答一个问题：**今天陪宝宝玩什么**。

## 项目简介

- 内容库共 **240 条**亲子游戏，覆盖 36 个月龄桶（0-1 月 … 35-36 月）：0–12 月每桶 8 条，12–36 月每桶 6 条。
- 每日主推由「日期哈希 + 用户换卡偏移」确定：同一天同一台设备稳定，换一个则在同一月龄池内循环。
- 游戏库支持**五维筛选**：月龄与类型单选，来源机构、是否需要道具、时长可多选。同维度内为「或」，维度间为「且」。
- 支持**完成打卡**与**「今天还做不到」标注**，两者互相独立，可随时取消。
- 纯逻辑（月龄、内容池、筛选、存储）与视图分离，可在 Node 中单独测试，不依赖 DOM。

## 核心功能

**今日视图**

- 顶部展示月龄「X 个月 Y 天 · 第 N 个月」与当天日期；未出生、满 36 个月时给出说明条。
- 主卡片包含标题、能力标签、时长、所需道具、玩法步骤、安全提示、月龄依据与完整来源。
- 「换一个」在同一月龄池内循环，池内仅 1 条时按钮禁用。
- 「完成打卡」切换当日打卡状态；「今天还做不到」为独立标注，不占用打卡。
- 本周打卡条按周一至周日渲染 7 格，已打卡高亮、今天描边。
- 生日可设置、保存与恢复默认（默认 2026-07-04）；点击输入区打开内置年月日选择面板，严格校验 `YYYY-MM-DD`，拒绝 `2026-02-31` 与未来日期。
- 分享走三级降级：宿主分享面板 → 浏览器分享 → 复制文案。

**游戏库视图**

- 分段导航切换「今日 / 游戏库」，支持 `#library` 深链直达。
- 全量列表按起始月龄、`id` 升序；筛选结果计数实时更新，提供「清除筛选」。
- 卡片默认折叠玩法/安全/依据，来源常显；非法分类归入「未分类」且不崩溃。

**健壮性**

- 跨午夜：30 秒轮询 + `visibilitychange` 检测日期变化后重算。
- 多标签页：换卡与打卡写入前重新读取，合并而非覆盖。
- 存储失败：所有写入检查结果，失败明确提示，不改报成功。
- 脏数据：缺字段/非法区间/空步骤的条目在加载时剔除并 `console.warn`；生日非法则回退默认值并提示。

## 技术栈

| 层                 | 选型                                                 |
| ------------------ | ---------------------------------------------------- |
| 运行时             | React 18 + TypeScript（严格模式）                    |
| 构建               | Vite 7                                               |
| 样式               | Tailwind CSS 3.4 + 少量原生 CSS（安全区、滚动条等）  |
| 动效 / 图标 / 提示 | framer-motion / lucide-react / sonner                |
| 存储               | `lingguang.storage`（宿主）优先，`localStorage` 兜底 |

## 常用命令

| 命令                                                  | 作用                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                                         | 本地开发预览（带宿主能力模拟）                                            |
| `npm run build`                                       | 类型检查（`tsc -b`）+ 生产构建                                            |
| `npm run preview`                                     | 预览已构建产物（`vite preview`）                                          |
| `npm run check`                                       | 完整质量门禁，提交前必须通过                                              |
| `npm run lint`                                        | ESLint，`--max-warnings 0`                                                |
| `npm run typecheck`                                   | 应用与预览宿主两套严格类型检查                                            |
| `npm run format` / `npm run format:check`             | Prettier 写入 / 校验                                                      |
| `npm run test:domain`                                 | 零依赖领域逻辑自测（月龄、筛选、选片）                                    |
| `npm run test:content`                                | 内容库校验：240 条、每桶条数、id 命名、分类、来源白名单                   |
| `npm run assets:check` / `npm run assets:compress`    | 图片体积门禁检查 / 自动压缩超标图片                                       |
| `npm run db:generate` / `db:check` / `db:reset-local` | 脚手架提供的数据层命令；本项目不使用数据库（无 `database/` 目录），可忽略 |

## 目录结构

```
.
├── manifest.json              # 应用清单（根目录，构建期强校验）
├── agent-prompts.json         # 开发过程用户消息记录（不参与运行时）
├── docs/prd.md                # 产品需求文档（构建期强校验）
├── public/cover.png           # 应用封面
├── src/
│   ├── main.tsx               # 平台入口（脚手架维护，禁止修改）
│   ├── App.tsx                # 视图编排 + 状态组合
│   ├── App.css                # 页面外壳：安全区、背景、动效降级
│   ├── data/games/           # 240 条内容：core + 4 个 toddler 分片（强类型，来源原文）
│   ├── domain/                # 纯逻辑，无 React/DOM 依赖
│   │   ├── date.ts            # 日期键、严格解析、月末夹取、月龄、周视图
│   │   ├── game.ts            # Game 类型、字段校验、内容池、哈希选片
│   │   ├── today.ts           # 生日解析/保存、当日装载、换卡、空状态
│   │   ├── records.ts         # 打卡 / 标注读写与合并
│   │   ├── storage.ts         # 存储适配（唯一出口）
│   │   ├── library.ts         # 筛选匹配、计数、排序、分类降级
│   │   ├── libraryOptions.ts  # 筛选选项常量
│   │   └── share.ts           # 分享降级链 + 文案生成
│   ├── hooks/                 # 唯一持有 React 状态的地方
│   ├── components/            # 受控展示组件（统一 data-testid）
│   ├── lib/                   # 音频等脚手架封装入口
│   └── devtools.ts            # 仅 DEV 暴露纯函数，便于自测
├── scripts/                   # 构建、校验、图片门禁脚本
├── plugins/                   # Vite 校验/改写插件（脚手架维护）
├── preview-host/              # 本地预览宿主与契约测试
└── docs/                      # 产品与架构文档、宿主 API 契约
```

数据流：`data/games.ts → domain/game.ts → domain/today.ts → hooks/useToday → components`；写入方向 `components → hooks/useRecords → domain/records → domain/storage`。

## 数据存储

沿用旧版 `bpd:` 前缀。宿主存储只接受纯对象，因此所有值都包成对象：

| 键                          | 值结构                     | 说明                      |
| --------------------------- | -------------------------- | ------------------------- |
| `bpd:birthday`              | `{ "date": "YYYY-MM-DD" }` | 宝宝生日                  |
| `bpd:offset:<YYYY-MM-DD>`   | `{ "offset": number }`     | 当日「换一个」的循环偏移  |
| `bpd:checkin:<YYYY-MM-DD>`  | `{ "ids": string[] }`      | 当日已打卡的游戏 id       |
| `bpd:too-hard:<YYYY-MM-DD>` | `{ "ids": string[] }`      | 当日「还做不到」的游戏 id |

读取时一律先做 schema 归一化与兜底：非法 JSON、缺字段、类型不符都回落到默认值，单条脏数据不影响页面。

## 质量门禁

提交、发布前必须执行 `npm run check`，其顺序为：

```
assets:check → lint → typecheck → test:assets → test:inline-base64
→ test:safe-area → test:database → test:preview → test:domain → build → build:preview
```

- `src/`、`public/` 中单个图片不得超过 512 KiB；超标先跑 `npm run assets:compress`。
- 源码中禁止内联大体积 base64（单段 ≤ 32 KiB、单文件合计 ≤ 128 KiB）。
- 安全区必须在 CSS 中用 `env(safe-area-inset-*)` 表达。
- 构建期强校验：根目录 `manifest.json`（必填字段、`#RRGGBB` 颜色、标题禁止 `< > & " '`、`orientation` 枚举、封面文件真实存在）、`docs/prd.md` 存在、`agent-prompts.json`（`schemaVersion: 1` + 非空字符串数组）。缺少任一项，`npm run build` 直接失败——因此这三个文件必须提交入库。

## 相关文档

- [功能清单（重构基线对照）](docs/功能清单.md)：逐项迁移状态与实现位置。
- [架构设计说明](docs/架构设计说明.md)：分层、核心算法、宿主能力决策。
- [产品需求文档](docs/prd.md)：本次实现目标、交互流程与验收标准。

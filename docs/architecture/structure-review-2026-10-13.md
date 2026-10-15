# 当前工作区结构与冗余审查

> 历史快照（状态说明更新于 2026-10-15）：正文中的“当前”“保留”、文件位置、故障与测试数量均指记录时点。旧截图和闲置资源归档已清理；现行结构与操作见 [项目结构](project-structure.md) 和 [文档导航](../README.md)。



日期：2026-10-13。范围：当前工作区全部实现，包括尚未提交的 TSX 迁移及上一轮问题修复；不是只审查 HEAD 差异。

后续状态：本报告保留修复前的审查证据；用户已授权处理，实际修复、资源归档与回归结果见 `structure-fixes-2026-10-13.md`。下文的旧文件位置和故障描述是审查快照，不代表修复后的状态。

方法：Matt Pocock `code-review` 的 Standards / Spec 两个独立审查方向，结合 `codebase-design` 的 Module、Interface、Depth、Seam、Locality 和 deletion test。依据项目 AGENTS、目录约定、迁移说明、视觉接入说明、内容流程和已安装 Next.js 文档。没有远端 issue 作为本轮新增规格，Spec 依据仓库现行设计说明与用户此前要求。

## Atlas 的含义和当前融合状态

Atlas 是本项目为邮票视觉和动画实现采用的模块名，不是 Next.js 保留目录，也不代表一个独立应用。

| 位置 | 当前职责 |
| --- | --- |
| `src/components/atlas/` | 首页轮播、发现图谱、详情视觉、转场、光标与运行环境 |
| `src/lib/atlas/` | 品牌与插画映射、动画工具、Hooks、状态和类型 |
| `src/styles/atlas/` | 原始样式输入、作用域生成样式、项目覆盖样式 |
| `public/atlas/` | 页面引用的图片、Rive 动画、字体和 WASM |

实际接入：根布局导入 AtlasProvider；首页和发现页读取同一批已发布品牌；品牌详情路由把服务端 SpecPage 正文传入 BrandDetail / PosterPage。规范的预览、复制和下载功能已经接入当前视觉。

TypeScript AST 导入图包含普通 import、re-export 和动态 import。从所有 `src/app` 入口可到达全部 51 个 TS / TSX 实现文件；没有发现整份孤立源码。所有生产依赖在应用、脚本或样式中都有用途。这不代表每个可达文件内部的分支、参数和导出都有实际用途。

结论：运行应用已经统一；旧站的若干命名、失效分支和数据字段尚未完全整理。保留职责分组合理，单纯删除 atlas 目录或把所有文件摊平会破坏当前依赖。名称可以改得更直观，但只是维护选择，不能替代实际清理。

## Standards

### S1：P3，TSX 测试未进入类型检查

证据：`tsconfig.json:30` 仅包含 `tests/**/*.ts`，没有 `tests/**/*.tsx`。实际 `tsc --listFilesOnly` 不包含 `tests/animation/home.test.tsx` 和 `tests/content/spec-page.test.tsx`。

Vitest 会运行两者，但运行通过不等于通过 TypeScript 类型检查。将它们加入内存中的 TypeScript 检查程序后，当前没有测试类型错误；问题是未来回归可能漏检。建议补入 TSX 测试覆盖。

### 可以整理的代码和输出

这些是维护判断，不是新的已复现页面故障；其中某些项目曾明确选择暂时保留。

1. **失效 About 转场**：`src/components/atlas/LeaveAbout.tsx:20` 只有目标为 `/about` 时才执行，当前路由已经删除；首页、发现页和详情页仍挂载它。`AtlasProvider.tsx:35` 也保留 `/about` 主题分支。迁移文档曾因存在引用而保留该模块，但现在确认这些引用对应失效功能；可以连同导入、挂载和过期注释一起删除。
2. **无消费者的输出 / 导出**：`scripts/prepare-content.ts:39` 生成 `public/search-index.json`，当前发现页通过 AtlasProvider 数据本地筛选，没有读取这个文件；`src/lib/content.ts:109` 的 `getPublicArtifacts` 没有应用、脚本或测试调用。可清理，但应同步文档和验证约定。
3. **可能的 Middle Man**：`PosterPage.tsx:768` 的默认导出只把原样 props 转给同文件的 PosterPageInner，可直接导出实际实现。BrandDetail 同时负责内容选择和下一品牌关系，BrandDiscover 负责搜索，两者不应仅因代码短就被当作冗余删除。
4. **旧站数据混入品牌模型**：`src/lib/atlas/data/posters.ts` 保留原始意大利语名称、描述、位置和坐标；`brands.ts:7–13` 覆盖名称、slug、位置和描述，且始终生成 caption，使多处坐标 fallback 没有实际用途。可把活动插画配置收敛到图片、动画和颜色，将原始完整资料留在来源文档，避免品牌模型继续继承无关旅游字段。
5. **可能的 Mysterious Name / Locality 问题**：HomePage 约 1,085 行，PosterPage 774 行，包含多种动画实现和大量单字母变量；utils 仍导出 `t7`、`wQ`、`m0`、`Ue`。这是维护负担，不是行数本身造成的故障。建议围绕首页轮播、详情 Hero、下一品牌交接和导航生命周期建立清晰的内部 Module，保持小 Interface 与现有动画回归，先改善名称和职责，再考虑移动目录。

### 重复资产与预留资源

- 当前发布 6 个品牌，只映射 16 组插画中的前 6 组。余下 10 组共 20 个 JPG / RIV 文件，合计 **45,830,028 字节，约 43.7 MiB**。它们有配置引用，现行目录文档明确为后续品牌扩展保留，因此不是无意孤立文件。但 public 会进入静态成品，已有 out 中也包含未映射的资源；可以归档备用资源并按需发布。删除资源前必须同时调整活动配置和来源清单，不能只删 public 文件。导出体积增加不代表浏览器首次访问会下载所有这些文件。
- 按 SHA-256 确认重复：`assets/readme/source/wordmark.png` 与 `public/brand/wordmark.png`；README 的 detail-desktop 与 `docs/reference/previews/document-desktop.png`；README 的 home-desktop 与两张 previews 截图。这是文档素材重复，可合并引用，保留一个来源。
- `public/brand/favicon.ico` 与 `src/app/favicon.ico` 字节一致。App Router 入口使用后者，前者是用户资产原件。可统一来源和复制策略，但属于少量、已记录用途的重复，优先级低。

## Spec

### R1：P2，仅一个发布品牌时，“下一品牌”会锁住滚动

现行设计：`docs/architecture/tech-stack-and-storage.md:148`，底部下一品牌卡片使用独立离场与导航流程。

实现：`BrandDetail.tsx:10` 使用取模选下一品牌，只有一个品牌时选中自身。`PosterPage.tsx:407–408` 先停止 Lenis，再执行回调；回调在 `PosterPage.tsx:284` 将 body overflow 设置为 clip。`PageTransition.tsx:68` 随后发现是当前路径并直接返回，暂停的转场不会播放，也不会恢复滚动。

隔离单品牌开发预览的真实浏览器复现：点击后 URL 不变，body overflow 为 clip，HTML 含 lenis-stopped，等待 3 秒后向上滚动 800 像素，scrollY 仍为 4486。没有浏览器异常。当前 6 品牌数据不触发，缩减到单品牌时会出现。

建议：不存在不同的下一品牌时不渲染下一品牌卡片，并在启动滚动 / 动画副作用之前确认本次导航可以执行。增加单品牌详情交互回归。

### R2：P3，搜索后的主题颜色与页面不一致

`DiscoverPage.tsx:17–19` 仍通过 Pages Router 的 next/head 写主题颜色；已安装 Next 文档 `01-app/02-guides/migrating/app-router-migration.md:304` 说明 App Router 已替换该机制。详情页 `PosterPage.tsx:739–741` 也保留同样写法。

真正的主题颜色由 `AtlasProvider.tsx:34–39` 管理：发现页总是取完整列表首个品牌，并且没有观察搜索变化。真实浏览器访问 `/discover/?q=notion` 时页面背景为蓝色 #5D8BBA，唯一的 theme-color 仍为绿色 #51B37C。

这是主题色所有权不一致造成的外观问题，不是核心内容功能失效。建议删除无效 Head 片段，初始颜色使用 App Router viewport / generateViewport，交互后的主题色由一个明确的 Module 管理并接收实际页面颜色。

### 本轮未发现新的内容边界故障

抽查内容源、公开文件生成、详情组合和对应测试，未发现新的草稿 / 私有文件导出问题。上一轮已修复的七项问题没有作为本轮新发现重新计数。详情返回的 focus 参数仍无消费者，是上一轮已记录的设计未决项，不是本轮新增故障。

## 合理且不应误删的文件

- `content/systems` 是源数据，`public/downloads` 是按白名单生成的发布文件，`out` 是部署产物；相似内容具有不同阶段职责。
- `source.css` 是可追溯输入，`generated.css` 增加作用域并转换字体地址，`overrides.css` 是项目改动；不能按看起来相似合并或删除。
- `src/fonts` 使用 next/font/local；`public/atlas/fonts` 使用原始视觉 CSS 字体。两者用途及字节不同。
- `docs/reference` 是来源证据、截图和归档，不参与网站运行；没有重新形成 `src/reference` / `public/reference` 的第二套实现。
- MJS 是原生 Node 脚本 / 工具配置，不代表应用仍使用两套 JS / TS 技术栈。
- `.next`、`out`、测试报告、缓存和 `.tmp` 已忽略，可按需重建；当前开发服务仍在运行，审查没有清除其目录。

## 验证与整理顺序

本轮完成严格类型检查、零警告 lint、25 项单元 / 集成测试、6 集合内容校验、实际 TS 编译文件列表、入口导入可达图、44 个资源 SHA-256 对照、重复资产哈希核对，以及单品牌详情和发现页主题色的浏览器复现。没有重跑完整生产构建及全部浏览器回归，因此这些检查不能被解释为全部交互无缺陷。

建议顺序：先修单品牌交互和 TSX 测试覆盖；再清 About 失效实现、无消费者的输出和纯转发层；再归档未使用的发布资源和合并重复文档图片；最后整理动画内部 Module 和命名。保留现有内容 / 视觉 seam，不做一次性的全目录重命名。

本轮只新增此审查记录，没有删除源码或改动产品行为；隔离复现服务已经停止并移除，用户开发服务继续运行在 3000。

Standards：1 项检查缺口及多项维护建议，最明确的缺口是 TSX 测试覆盖；Spec：1 项功能缺陷及 1 项外观问题，最严重的是单品牌详情滚动被锁住。

# 项目结构与命名审查

审查日期：2026-10-15。审查基线：提交 `00c9994`。

实施状态：本报告保留提交 `00c9994` 时的重构前快照及其后的验证结果；对应调整已于 `cf88c44` 提交。正文旧路径和测试数量均有时点范围，当前维护规则见 [项目目录与维护约定](project-structure.md)，全部入口见 [文档导航](../README.md)。

## 结论与依据

当前项目符合 Next.js App Router 的基本目录和文件约定，没有发现因文件位置或命名造成的框架结构错误。应用使用 `src/app`、TypeScript、Server Components 与 Client Components，并以静态网站方式导出。

React / Next.js 并未规定唯一的业务目录树，也不强制组件文件使用 PascalCase 或 kebab-case。需要遵守的是路由特殊文件、动态路由目录、metadata 文件和服务端／客户端边界；普通组件和工具应采用项目内部一致的约定。本报告把框架要求、维护改进和可选偏好分开处理。

依据为当前安装的 Next.js 16.4.0 随包文档：

- `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`：特殊文件、可选 `src`、业务组织方式及保持一致的建议。
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`：默认服务端组件、客户端入口、Context 组合和环境边界。
- `AGENTS.md` 与 `docs/architecture/project-structure.md`：本仓库约定。

## 审查范围和验证

检查了 68 个 `src` 文件、5 个脚本，以及根目录配置、测试、内容、资源和文档目录。网站正式内容为四个品牌，每个品牌七份文件；另有六个品牌的独立测试数据。

使用 TypeScript AST 检查 `src`、`scripts`、`tests` 中静态导入、导出和字符串形式的动态导入：162 处本地引用均可解析。源码导入图未发现循环依赖；27 个显式客户端入口的运行时依赖图未发现 Node 内置模块。类型导入不算客户端运行时依赖。检查到的源码 TS / TSX 模块都有引用或属于框架入口。

这些是静态结构检查，不代表已经验证所有运行行为、任意计算生成的路径或业务正确性。本轮没有移动文件或修改运行代码，没有重跑浏览器和构建测试。

## 已符合约定的部分

| 当前位置 | 判断 |
| --- | --- |
| `src/app/layout.tsx`、`page.tsx`、`not-found.tsx` | 正确使用 App Router 特殊文件；根布局保留在服务端。 |
| `src/app/discover/page.tsx`、`src/app/systems/[slug]/page.tsx` | 路由入口和动态目录正确。动态参数以 Promise 读取；静态详情通过 `generateStaticParams` 构建。 |
| `src/app/favicon.ico`、`robots.ts`、`sitemap.ts` | 符合 metadata 文件约定。 |
| 根目录配置、锁文件、环境变量示例 | 放置正确。`next.config.ts`、MJS 工具配置和脚本都是有效选择。 |
| `content/systems/<slug>/` | 合理的文件内容源，不应迁入 `public` 或拆为每品牌一个 React 页面。 |
| `public/atlas/posters/`、`public/brand/` | 公开图片放置正确；Poster 与规范下载文件分开合理。 |
| `src/fonts/` 与 `public/atlas/fonts/` | 分别用于 `next/font/local` 和 CSS URL，位置都有效，无需为了统一目录合并。 |
| `*.module.css` 与对应组件相邻 | 合理的组件样式组织方式。全局样式集中从根布局导入也合理。 |
| `scripts/`、`tests/`、`tests/fixtures/` | 职责明确，不是必须放入 `src` 的运行模块。MJS 可供 Node 直接执行。 |
| `src/types/*.d.ts` | 第三方声明和浏览器事件补充类型放置合理。 |

## 需要改进的部分

### 1. 统一组件文件命名（维护约定，建议优先）

当前 28 个组件文件使用 PascalCase，5 个使用小写连字符，例如 `HomePage.tsx` 与 `spec-page.tsx`。两种单独使用都正确，混用增加查找成本。

建议普通 React 组件统一 PascalCase：`Brand.tsx`、`InteractionProvider.tsx`、`SpecPage.tsx`、`SpecReferencePanel.tsx`、`SpecReferenceWorkspace.tsx`。相邻 CSS Module 使用对应组件名，例如 `SpecReferencePanel.module.css`。路由特殊文件仍使用 `page.tsx`、`layout.tsx`、`not-found.tsx`，不要跟随普通组件改名。

Hook 函数仍以 `use` 开头；Hook 文件可继续使用现有 kebab-case，如 `use-location-search.ts`。普通工具、脚本、数据文件维持 kebab-case；声明文件维持 `.d.ts`。这些是建议采用的项目约定，不是 React 的强制文件名规则。

### 2. 按用途整理 Atlas 组件（维护改进，建议优先）

`src/components/atlas` 同时放页面组合、卡片、鼠标、导航、转场及基础图形，已有 `home/EntryHero.tsx` 和 `detail/NextBrand.tsx`，其他相关文件仍平铺。建议沿用现有 `home` / `detail` 方向，补齐 `discover`、`shared`、`shell`、`transitions`，避免新增第二套业务根目录。

`BrandHome` 和 `BrandDetail` 是数据接入层；`HomePage` / `PosterPage` 是视觉组合层，当前分层有效。无需仅因为包装组件很薄就删除。`BrandDiscover` 还负责搜索和键盘交互，更不能只按文件名视为重复页面。

建议将 `PosterPage` 更名为 `BrandDetailPage` 或 `BrandDetailView`，使完整品牌详情和单张 Poster 卡片更易区分；这也是语义偏好，不影响 Next 路由。

### 3. 拆分包含多个职责的大文件（维护改进）

- `HomePage.tsx`：755 行，包含 `TitleTrack`、`BackgroundBlender`、`Slide`、`Deck`、`ThemeColor` 和页面组合。适合把独立 UI 与画廊控制 Hook 放入 `home/`。
- `InfiniteGrid.tsx`：565 行，适合将网格项和布局／拖拽逻辑分开维护。
- `PosterPage.tsx`：488 行，包含 `Hero`、`DiscoverHandoff`、`Description`、`EntryOverlay` 和页面组合，适合放入 `detail/` 后拆出这些组件。

行数不构成框架错误；拆分应围绕职责、独立状态和复用边界，避免为达到固定行数机械拆分。尤其要保留现有 GSAP 选择器、Context 层级和动画时序。

### 4. 让服务端内容边界更直观（可维护性增强）

`src/lib/content.ts` 直接使用 `node:fs`、`node:path`、`node:crypto`，当前仅由服务端入口和 Node 脚本／测试使用，检查未发现客户端误导入。现有结构可运行，但通用 `lib` 文件名没有表达运行环境。

建议将文件读取、校验组织为 `src/lib/content/`，共享 Node 实现与 Next 服务端入口分开。Next 专用入口可以添加 `server-only` 防护，schema 和浏览器需要的纯类型独立导出。不要直接给脚本共用文件添加 `server-only`：导入和准备内容脚本、普通测试也会读取它，需要先设计兼容 Node 的入口。

`SpecPage` 作为服务端组件读取内容并把可序列化数据交给客户端工作区符合 Next 组合方式；服务端组件通过 `children` 进入客户端视觉容器也是合法用法。客户端组件中的 `import type` 不会使解析器或文件系统模块进入浏览器，无需将所有类型拆开才算合规。

### 5. 收拢规范详情组件（维护改进）

`spec-page.tsx`、`spec-reference-panel.tsx`、`spec-workspace.tsx` 及两个 CSS Module 属于同一业务模块，建议放到 `src/components/spec/`。其中 `SpecReferenceWorkspace` 的文件名应与导出名一致。站点级复制反馈 Provider 可以放到 `src/components/providers/`，无需为页面创建一套额外数据框架。

### 6. 清理过时配置和说明（明确存在）

- `pnpm-workspace.yaml:4` 仍配置 `@rive-app/canvas-lite` override，但项目已移除 Rive，当前包清单和源码没有使用。建议删除失效 override；此文件还有 `allowBuilds`，不能直接将整个文件当作无用文件删除。
- `tests/fixtures/README.md:5` 写正式内容目录为空，实际已有四个品牌，需要更新。
- `docs/architecture/project-structure.md:67` 仍把已删除的截图／归档列为当前目录职责；末尾混入旧的 14 项测试、26 个路由和旧资源数量。应将历史验收记录与当前结构说明明确分开。
- `HomePage.tsx:459` 的“延迟绑定避免循环依赖”说明与当前无循环依赖的源码图不符，静态 import 写在文件中段也不会延迟模块求值；仅转调 `usePageTransition` 的 `usePageTransitionSafe` 并未添加额外保护。建议恢复顶部导入并去除无实际职责的包装。
- 原始参考视觉仍包含 `lessinia-site`、`__variable_*` 和 `reference-*` 命名。它们不是框架特殊标识，应在后续视觉代码维护中逐步澄清。原始 CSS 中的哈希类名和字体文件名存在映射关系，不能只改文件名。

`CopyButton` 当前只定义没有调用，可作为后续小规模代码清理项；`interaction-provider.tsx` 本身仍被根布局与详情组件使用，不能整体删除。

## 建议目录

以下为整理方向，不表示已经完成迁移；按现有项目规模保留 `components` + `lib` 的组织方式。

```text
src/
  app/                         # 路由、布局、metadata；特殊文件名保持原样
  components/
    atlas/
      home/                    # 首页数据适配、画廊、入场和标题组件
      discover/                # 搜索发现页、无限网格
      detail/                  # 品牌详情、入场、下一品牌
      shared/                  # 卡片、边框、邮票、SVG 图形、来源链接
      shell/                   # Provider、Header、Cursor
      transitions/             # 页面转场、转场链接、离场组件
    spec/                      # 规范预览和文件工作区，CSS Module 相邻
    providers/                 # 站点级复制反馈等 Provider
    Brand.tsx
  hooks/
    use-location-search.ts
    atlas/                     # 视觉专用 Hook（也可继续就近放在 Atlas 模块）
  lib/
    content/                   # 内容读取、清单 schema、Node 与 Next 服务端入口
    spec/                      # 纯解析与导出构建
    atlas/                     # 视觉数据、状态、数学工具
  styles/atlas/                # 保留 source → generated → overrides 构建关系
  fonts/
  types/
content/systems/               # 四个品牌的规范文件
public/atlas/                  # Poster、纹理和 CSS 字体
public/brand/
scripts/
tests/
docs/
assets/readme/
```

## 逐文件位置与命名核对

下面覆盖全部 68 个 `src` 文件。标记“可保留”表示当前位置符合框架要求；建议迁移和更名属于统一维护约定，不等同于原位置无效。

| 当前文件 | 判断／建议位置 |
| --- | --- |
| `src/app/discover/page.tsx` | 可保留；遵守框架特殊文件名。 |
| `src/app/favicon.ico` | 可保留；遵守框架特殊文件名。 |
| `src/app/globals.css` | 可保留；站点全局样式。 |
| `src/app/layout.tsx` | 可保留；遵守框架特殊文件名。 |
| `src/app/not-found.tsx` | 可保留；遵守框架特殊文件名。 |
| `src/app/page.tsx` | 可保留；遵守框架特殊文件名。 |
| `src/app/robots.ts` | 可保留；遵守框架特殊文件名。 |
| `src/app/sitemap.ts` | 可保留；遵守框架特殊文件名。 |
| `src/app/systems/[slug]/page.tsx` | 可保留；遵守框架特殊文件名。 |
| `src/components/atlas/AtlasProvider.tsx` | 建议归组到 `src/components/atlas/shell/AtlasProvider.tsx`。 |
| `src/components/atlas/BrandDetail.tsx` | 建议归组到 `src/components/atlas/detail/BrandDetail.tsx`。 |
| `src/components/atlas/BrandDiscover.tsx` | 建议归组到 `src/components/atlas/discover/BrandDiscover.tsx`。 |
| `src/components/atlas/BrandHome.tsx` | 建议归组到 `src/components/atlas/home/BrandHome.tsx`。 |
| `src/components/atlas/CursorProvider.tsx` | 建议归组到 `src/components/atlas/shell/CursorProvider.tsx`。 |
| `src/components/atlas/DiscoverPage.tsx` | 建议归组到 `src/components/atlas/discover/DiscoverPage.tsx`。 |
| `src/components/atlas/Dividers.tsx` | 建议归组到 `src/components/atlas/shared/Dividers.tsx`。 |
| `src/components/atlas/FlipHero.tsx` | 建议归组到 `src/components/atlas/shared/FlipHero.tsx`。 |
| `src/components/atlas/FlipIndex.tsx` | 建议归组到 `src/components/atlas/shared/FlipIndex.tsx`。 |
| `src/components/atlas/Frame.tsx` | 建议归组到 `src/components/atlas/shared/Frame.tsx`。 |
| `src/components/atlas/Header.tsx` | 建议归组到 `src/components/atlas/shell/Header.tsx`。 |
| `src/components/atlas/HeroMountains.tsx` | 建议归组到 `src/components/atlas/shared/HeroMountains.tsx`。 |
| `src/components/atlas/HomeBrandIntro.tsx` | 建议归组到 `src/components/atlas/home/HomeBrandIntro.tsx`。 |
| `src/components/atlas/HomePage.tsx` | 建议归组到 `src/components/atlas/home/HomePage.tsx`。 |
| `src/components/atlas/InfiniteGrid.tsx` | 建议归组到 `src/components/atlas/discover/InfiniteGrid.tsx`。 |
| `src/components/atlas/LeaveDiscover.tsx` | 建议归组到 `src/components/atlas/transitions/LeaveDiscover.tsx`。 |
| `src/components/atlas/LeavePoster.tsx` | 建议归组到 `src/components/atlas/transitions/LeavePoster.tsx`。 |
| `src/components/atlas/PageTransition.tsx` | 建议归组到 `src/components/atlas/transitions/PageTransition.tsx`。 |
| `src/components/atlas/PathShape.tsx` | 建议归组到 `src/components/atlas/shared/PathShape.tsx`。 |
| `src/components/atlas/PosterCard.tsx` | 建议归组到 `src/components/atlas/shared/PosterCard.tsx`。 |
| `src/components/atlas/PosterPage.tsx` | 建议归组到 `src/components/atlas/detail/BrandDetailPage.tsx`。 |
| `src/components/atlas/Shadow.tsx` | 建议归组到 `src/components/atlas/shared/Shadow.tsx`。 |
| `src/components/atlas/SourceSiteLink.tsx` | 建议归组到 `src/components/atlas/shared/SourceSiteLink.tsx`。 |
| `src/components/atlas/Stamp.tsx` | 建议归组到 `src/components/atlas/shared/Stamp.tsx`。 |
| `src/components/atlas/TrackPath.tsx` | 建议归组到 `src/components/atlas/shared/TrackPath.tsx`。 |
| `src/components/atlas/TransitionLink.tsx` | 建议归组到 `src/components/atlas/transitions/TransitionLink.tsx`。 |
| `src/components/atlas/detail/NextBrand.tsx` | 可保留；已按页面归组。 |
| `src/components/atlas/home/EntryHero.tsx` | 可保留；已按页面归组。 |
| `src/components/brand.tsx` | 可保留当前位置；建议统一命名为 `Brand.tsx`。 |
| `src/components/interaction-provider.tsx` | 建议 `src/components/providers/InteractionProvider.tsx`；保留现有站点级职责。 |
| `src/components/spec-page.tsx` | 建议 `src/components/spec/SpecPage.tsx`。 |
| `src/components/spec-reference-panel.module.css` | 建议与组件一同放到 `src/components/spec/SpecReferencePanel.module.css`。 |
| `src/components/spec-reference-panel.tsx` | 建议 `src/components/spec/SpecReferencePanel.tsx`。 |
| `src/components/spec-workspace.module.css` | 建议与组件一同放到 `src/components/spec/SpecReferenceWorkspace.module.css`。 |
| `src/components/spec-workspace.tsx` | 建议 `src/components/spec/SpecReferenceWorkspace.tsx`。 |
| `src/fonts/SOURCES.md` | 可保留；Next 本地字体及来源说明，不必迁到 public。 |
| `src/fonts/geist-regular.ttf` | 可保留；Next 本地字体及来源说明，不必迁到 public。 |
| `src/fonts/inter-regular.ttf` | 可保留；Next 本地字体及来源说明，不必迁到 public。 |
| `src/fonts/manrope-400.ttf` | 可保留；Next 本地字体及来源说明，不必迁到 public。 |
| `src/fonts/manrope-500.ttf` | 可保留；Next 本地字体及来源说明，不必迁到 public。 |
| `src/fonts/manrope-600.ttf` | 可保留；Next 本地字体及来源说明，不必迁到 public。 |
| `src/hooks/use-location-search.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/atlas/data/brands.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/atlas/data/posters.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/atlas/debounce.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/atlas/hooks.ts` | 当前可保留；若拆分，放到 `src/hooks/atlas/use-*.ts`，勿让普通工具依赖 UI 组件。 |
| `src/lib/atlas/store.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/atlas/types.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/atlas/utils.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/lib/content-schema.ts` | 当前可保留；建议按 Node 内容实现、Next 服务端入口和 schema 收拢到 `src/lib/content/`。 |
| `src/lib/content.ts` | 当前可保留；建议按 Node 内容实现、Next 服务端入口和 schema 收拢到 `src/lib/content/`。 |
| `src/lib/extracted-tokens.ts` | 当前可保留；可归组到 `src/lib/spec/`，分别负责规范解析导出与 Tokens 适配。 |
| `src/lib/spec-reference.ts` | 当前可保留；可归组到 `src/lib/spec/`，分别负责规范解析导出与 Tokens 适配。 |
| `src/styles/atlas/README.md` | 可保留；维持原始样式、生成样式和覆盖样式分工。 |
| `src/styles/atlas/generated.css` | 可保留；生成样式由脚本维护，不直接修改。 |
| `src/styles/atlas/overrides.css` | 可保留；维持原始样式、生成样式和覆盖样式分工。 |
| `src/styles/atlas/source.css` | 可保留；维持原始样式、生成样式和覆盖样式分工。 |
| `src/types/dom-events.d.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |
| `src/types/normalize-wheel.d.ts` | 可保留；类型、Hook、状态或纯工具的位置合理。 |

## 源码之外的文件约定

| 文件组 | 判断 |
| --- | --- |
| 每品牌 `system.json`、`manifest.json`、`DESIGN.md`、`DESIGN.compact.md`、`tokens.json`、`theme.css`、`tailwind.css` | 四个活动品牌结构一致，命名属于内容导入协议；不按 React 组件风格改名。 |
| `public/atlas/posters/<slug>.png` | 四个品牌 Poster 名称与 slug 对应，保留。六张备用插画由代码使用，不能只按当前品牌数删除。 |
| 纹理与两份哈希命名 WOFF2 | 文件名与 CSS 映射一致，可保留；如重命名需同步源 CSS、生成脚本输出和来源清单。 |
| `public/brand/favicon.ico` 与 `src/app/favicon.ico` | 一份是完整品牌资源，一份是框架入口；保留双方来源关系合理。 |
| `scripts/*.mjs`、`scripts/*.ts` | Node 可执行脚本和 TS 内容脚本位置合理，没有框架要求必须统一扩展名。 |
| `tests/**/*.test.ts(x)`、`tests/e2e/*.spec.ts` | 与各自 Vitest / Playwright 配置匹配；两类测试采用不同后缀合理。 |
| `tests/hydration/detail.mjs`、`tests/fixtures/preview.mjs` | 测试工具入口和临时站点启动器，MJS 与职责匹配。 |
| `tests/fixtures/systems/*/evidence/notes.txt` | 私有内容过滤测试输入；与正式内容删除 evidence 并不冲突。 |
| `docs/architecture/examples/spec-bundle/` | 导入格式示例，位置合理；其中 evidence 同样用于说明公开边界。 |
| `.next/`、`out/`、`public/downloads/`、缓存和报告 | 生成产物，忽略规则覆盖正确。 |
| `assets/readme/` | README 素材，无需进入网站公开资源目录。 |
| `pnpm-workspace.yaml` | 单应用仍可用于 pnpm 构建许可配置，并不意味着项目必须是 monorepo。仅删除失效 Rive override。 |

## 实施顺序

1. 统一组件命名，将规范详情组件归组；同步所有导入、测试引用和相邻 CSS Module。
2. 按用途整理 Atlas 组件，移动本身不更改交互；更新结构文档及来源映射。
3. 在目录稳定后按职责拆分首页、网格、详情大文件；单独验证动画与转场。
4. 整理 Node / Next 服务端内容入口，保留脚本和测试可用；清理失效配置、陈旧注释和文档。
5. 完成类型检查、lint、内容完整性检查、单元测试、静态构建，以及首页／发现页／详情的浏览器动画回归。

以上为重构前的审查结论；后续已按该方向完成目录、命名、组件拆分和内容入口调整。验证结果见本次实施说明。

## 实施结果（2026-10-15）

本次已完成以下调整：

- 普通组件和相邻 CSS Module 统一 PascalCase；Atlas 按 home、discover、detail、shared、shell、transitions 归组，规范组件集中到 `components/spec`。
- 首页、网格及详情按职责拆分；首页组合文件由 755 行收敛为 41 行，详情组合文件由 488 行收敛为 73 行。43 个 React 组件共处于 86 份源码及样式、字体、声明、说明文件中。
- 浏览器 Hook 从通用 lib 移至 `hooks/atlas/use-*.ts`；内容读取分为 Node 实现、带 `server-only` 的 Next 入口及共享 schema。
- 清理失效 Rive override、无调用的 CopyButton 和无职责的转场 Hook 包装；同步目录、内容和测试说明。
- 活动品牌目录和 slug 改为 `figma`、`linear`、`duolingo`、`notion`；测试示例同步使用品牌简称。对应 Poster、下载路径、路由和文档全部更新。提取记录标识保留原有来源语义。
- 删除仓库占位文件及其创建逻辑；内容目录不存在时按空数据处理，并用现有生成测试覆盖该场景。
- 浏览器测试中的旧控件定位已对齐当前文件复制和页头导航；滚动回归按平滑滚动状态与响应式内容高度验证下一品牌可达性。

最终验证结果：

| 检查 | 结果 |
| --- | --- |
| ESLint | 零警告通过 |
| TypeScript | 生产构建中的类型检查通过 |
| 单元测试 | 9 个测试文件、39 项测试通过 |
| 内容校验 | 四个品牌完整性校验通过 |
| 生产构建 | 首页、发现页、metadata 和四个简称品牌路由正常导出 |
| 浏览器回归 | 桌面与手机共 70 项测试全部通过 |
| 开发 hydration | 单品牌滚动、正常动画及减少动画模式通过 |
| 正式数据浏览器抽查 | 四个新品牌地址、Poster、ZIP 可访问，无浏览器运行时错误 |
| 源码引用 | 202 处本地导入可解析，无源码运行时循环或客户端 Node / server-only 依赖 |
| 路径大小写 | 211 处源码／资源路径的真实大小写一致 |
| 来源文件 | 82 份源数据、资源、示例文件均校对；除明确修改的 slug 和 Poster 元数据外，字节不变 |

当前维护入口为 [项目目录与维护约定](project-structure.md)。

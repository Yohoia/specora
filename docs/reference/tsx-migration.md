# 前端清理与 TSX 迁移记录

> 历史快照（状态说明更新于 2026-10-15）：正文中的“当前”“保留”、文件位置、故障与测试数量均指记录时点。旧截图和闲置资源归档已清理；现行结构与操作见 [项目结构](../architecture/project-structure.md) 和 [文档导航](../README.md)。

初次评估：2026-10-12。迁移完成：2026-10-13。目录收尾：2026-10-13。

## 2026-10-13 迁移结论

项目只有一套生效的 Next.js App Router 路由。原复刻 JSX 已纳入现有 TypeScript 技术栈，首页、发现页、详情动画与规范功能使用同一套 React 应用。所有 `src/` 应用源码均为 TS / TSX，`allowJs: false`，保持严格类型检查。

清理后的 34 个 JS 模块中，27 个界面模块迁移为 TSX，4 个工具和 2 个数据模块迁移为 TS；仅返回 `null` 的 `SEOHead` 兼容层及其调用已删除，SEO 继续由 App Router metadata 提供。原生 Node 工具脚本和工具配置保留 `.mjs`。

## 已完成的清理

- 删除旧版无静态或动态引用的 9 个组件：`gallery.tsx`、`hero-deck.tsx`、`infinite-grid.tsx`、`paper-overlay.tsx`、`roll-chars.tsx`、`site-cursor.tsx`、`stamp-card.tsx`、`stamp-edge.tsx`、`tilt-card.tsx`。
- 删除已无路由和组件引用的 `AboutPage.js`、`BrandAbout.js`。
- 删除 `globals.css` 中 187 条旧界面专用规则及空媒体查询，保留通用样式、404 品牌组件和规范正文样式。
- 删除仅旧 Gallery 使用的 `updateGalleryLocation`，保留发现页和详情返回所需的 `useLocationSearch`。
- 删除未使用的 `@base-ui/react`，同步移除锁文件中失去引用的依赖。
- 保留仍由转场动态导入的 `LeaveAbout`、`LeaveDiscover`、`TrackPath` 等模块，以及原始参考 CSS、图像、字体、Rive、规范内容和来源文档。

## 迁移完成时的结构

| 位置                       | 职责                                             |
| -------------------------- | ------------------------------------------------ |
| `src/app/`                 | 唯一路由入口、服务端内容组合与 metadata          |
| `src/components/atlas/`    | 邮票视觉、首页、发现页、详情动效与转场，全部 TSX |
| `src/components/` 其他模块 | 规范正文、预览、文件切换、复制与下载             |
| `src/lib/atlas/`           | debounce、状态、品牌映射及共享类型，全部 TS      |
| `src/types/`               | 自定义 DOM 事件与 normalize-wheel 的准确类型声明 |
| `src/styles/atlas/`        | 原始 CSS、作用域编译结果和接入样式               |
| `public/atlas/`            | 本地图像、字体、Rive 和 WASM                     |

`ReferenceRuntime` 更名为 `AtlasProvider`，消费者通过 `useAtlasItems` 读取已发布品牌。所有普通 import、re-export 和动态 import 均指向新路径，不保留另一套旧 JS 组件副本。

## 类型与检查

品牌数据复用内容模型的 `Summary`，同时区分本地插画资料与已发布品牌。补齐组件 props、React children、DOM / SVG refs、自定义组件句柄、Zustand 状态、转场上下文、GSAP ticker、浏览器事件、ResizeObserver 和泛型 debounce 的参数及返回值。

初次临时 `checkJs` 检查的 322 条诊断仅是迁移工作量基线，不是运行时错误计数。当前迁移后的源码通过严格类型检查，没有 `any`、`@ts-nocheck` 或 `@ts-ignore`。

删除复刻目录原先批量关闭的 lint 规则。未使用变量和表达式检查保持启用，命令式动画允许明确的短路调用与三元表达式。少数挂载时初始化、GSAP 所拥有的 DOM 引用和延迟调用的 `this` 保留局部规则说明；lint 以零警告为通过条件。

## 行为保持与边界

- 保留 GSAP Flip、SplitText、ScrollTrigger、拖拽图谱、Lenis 和 Rive；Motion 继续负责规范交互反馈，不合并动画引擎。
- 保留选择器、SVG 路径、尺寸、时长、缓动与导航交接顺序；原始 CSS 编译流程、本地资源和内容文件未改动。
- 规范读取、Markdown 与公开文件生成仍在服务端 / 构建时执行，继续静态导出。
- 使用挂载时的 state 保存入场所需的前一路由快照，避免渲染期间读取可变 ref，保持原来的快照语义。
- 原 NextPoster 位移回调的数字索引变量遮蔽了媒体条件变量，实际一直返回 20。类型迁移将该表达式明确写为 20，保持既有画面；没有借迁移调整为桌面 60。
- debounce 保留原有 leading / trailing / maxWait、调用接收者及 flush 行为。新增 4 项测试覆盖输入突发、延迟方法调用、取消与重新使用、持续输入的 maxWait。

本阶段完成类型与目录统一；大组件拆分、局部变量命名和动效实现优化可作为后续独立工作。

## 验收（类型迁移完成时）

- 严格 TypeScript 类型检查与零警告 lint 通过。
- 14 项单元测试通过，包括 10 项内容检查与 4 项 debounce 行为检查。
- 内容校验通过：6 个规范集合。
- 生产构建通过，导出 26 个页面 / 元数据路由。
- 36 项完整桌面 / 手机浏览器回归全部通过，覆盖首次入场、键盘切换、拖拽、搜索与返回状态、标题和图片连续性、下一品牌正常及延迟交接、文件 tabs、下载原文字节、剪贴板、本地 Rive、减少动态效果和横向溢出。
- 插画数据与原 JS 模块逐项一致；原始 / 编译参考 CSS、本地资源和内容文件没有差异；迁移后的运行时代码差异已核对，变更格式检查通过。

Next.js 约束按实际安装版本核对：`node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` 与 `01-app/02-guides/static-exports.md`。

## 目录收尾（2026-10-13）

样式从 `src/reference/styles/` 迁入 `src/styles/atlas/`，原始 / 编译 / 接入文件分别更名为 `source.css`、`generated.css`、`overrides.css`。生成命令改为 `pnpm atlas:css`，开发与构建自动执行。视觉资源从 `public/reference/` 迁入 `public/atlas/`，CSS 字体 URL、插画映射和 Rive WASM 地址同步更新。

共享 `useLocationSearch` 移入 `src/hooks/use-location-search.ts`。删除 `public/images/` 的两份重复纹理和空的 `src/app/about/`；7 个无运行时引用的资源移入 `docs/reference/archive/`，不再导出到网站。资源清单保留全部 44 个资源的字节数和 SHA-256，区分当前公开路径与仓库归档路径。源码和公开资源不再使用 `reference` 目录；来源文档与历史截图继续保存在 `docs/reference/`。

目录收尾验收：类型检查、零警告 lint、14 项单元测试、内容校验、生产构建和全部 36 项桌面 / 手机回归通过。资源哈希保持一致，旧公开路径与归档文件均未进入静态成品；生成 CSS 仅修改说明和字体路径。详细目录及融合边界见 `../architecture/project-structure.md`。

## 2026-10-15 结构调整

组件按页面及共享职责归入 Atlas 子目录，规范组件集中在 `src/components/spec/`；普通组件文件统一 PascalCase。动画 Hook 现位于 `src/hooks/atlas/`，内容模块分为 `src/lib/content/node.ts`、`server.ts` 和 `schema.ts`。当前目录约定见 [项目目录与维护约定](../architecture/project-structure.md)，上文迁移步骤保留为历史记录。

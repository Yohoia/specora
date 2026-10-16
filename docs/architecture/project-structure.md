# 项目目录与维护约定

更新：2026-10-15。

## 目录职责

本项目使用 Next.js App Router、React 和严格 TypeScript。`src/app` 保持路由与服务端页面组合职责，业务组件按功能放在 `src/components`。

```text
src/
  app/                         # 路由、布局、metadata、favicon、全局样式
  components/
    atlas/
      home/                    # 首页、入场、轮播与标题
      discover/                # 资源目录、搜索、邮票卡片
      detail/                  # 品牌详情、入场、下一品牌
      shared/                  # 卡片、邮票、边框、SVG 和来源链接
      shell/                   # AtlasProvider、Header、CursorProvider
      transitions/             # 页面转场、转场链接、离场组件
    spec/                      # 规范预览、文件工作区和相邻 CSS Module
    providers/                 # 站点级复制反馈与交互设置
    Brand.tsx                  # 通用品牌标识
  hooks/
    atlas/                     # 动画 ticker、事件、尺寸和防抖 Hook
    use-location-search.ts     # 共享 URL 搜索状态
  lib/
    content/
      node.ts                  # Node 文件读取、路径检查、内容完整性与下载数据
      server.ts                # 带 server-only 防护的 Next 服务端入口
      schema.ts                # 运行环境无关的清单 schema 和共享类型
    spec/                      # 规范解析、共享 Tokens 校验与适配、导出格式构建
    atlas/                     # 品牌映射、共享类型、路由状态和数学工具
  styles/atlas/                # 原始样式、生成样式和项目覆盖样式
  fonts/                       # next/font/local 字体与来源说明
  types/                       # DOM 事件和第三方模块补充声明
content/systems/               # 品牌规范源文件
public/atlas/                  # Poster、品牌 Logo、纹理和 CSS 字体
public/brand/                  # Logo、字标与生成的 favicon
scripts/                       # Node 内容处理、样式准备、导出收尾与静态预览
tests/                         # 单元测试、浏览器回归、hydration 与独立示例数据
docs/                          # 当前约定、内容维护和历史审查记录
assets/readme/                 # README 素材
```

## 命名与导入

- 普通 React 组件使用 PascalCase 文件名，并与主要导出名称一致，例如 `BrandDetailPage.tsx`、`SpecReferenceWorkspace.tsx`。
- Next 特殊文件保留框架要求的小写名称，如 `page.tsx`、`layout.tsx`、`not-found.tsx`、`robots.ts`、`sitemap.ts`。动态路由保持 `[slug]`。
- Hook 函数以 `use` 开头，Hook 文件使用 `use-*.ts`；纯工具、数据与脚本采用小写连字符，声明文件采用 `.d.ts`。
- CSS Module 与对应组件相邻、同名，例如 `SpecReferencePanel.module.css`。跨页面视觉样式集中在 `styles/atlas`。
- 同目录模块使用相对导入；跨源码目录使用 `@/`。脚本与测试可使用相对路径进入源码；共享 Node 入口及其纯解析依赖使用相对路径，确保在项目外暂存目录执行内容脚本时也能解析。纯类型使用 `import type`。
- 内容包的 `DESIGN.md`、`DESIGN.compact.md`、`system.json` 等名称属于文件协议，不按 React 组件约定改名。

这些是项目内部的统一约定；Next.js 允许其他业务目录组织方式。本地字体的 `next/font/local` 路径按调用文件解析，使用相对路径，不按模块别名规则替换。

## 服务端与客户端边界

页面、根布局和 metadata 从 `lib/content/server.ts` 读取内容。该入口使用 `server-only`，防止客户端误导入文件系统模块。`scripts/` 和 Node 单元测试使用 `lib/content/node.ts`，不依赖 Next 运行环境；共享数据校验与类型从 `schema.ts` 导入。

`SpecPage` 在服务端读取并高亮规范文件，将可序列化数据传给客户端工作区。`BrandDetail` 通过 `children` 接收已经由服务端组合的规范内容，负责选择品牌视觉和下一品牌。根布局集中挂载站点 Provider，不需要为每个品牌建立单独页面文件。

浏览器事件、GSAP ticker、尺寸监听和防抖分别维护在 `hooks/atlas/use-*.ts`；动画参数和选择器与组件一起维护。路由历史状态放在 `lib/atlas/store.ts`。

## 页面内部归属

首页 `HomePage` 组合 `Deck`、`EntryHero` 和离场组件；`Deck` 负责轮播交互，`TitleTrack`、`BackgroundBlender`、`Slide`、`ThemeColor` 分别负责标题、背景、卡片转场和初始主题色。

发现页 `BrandDiscover` 负责搜索、空状态与返回首页，`DiscoverPage` 将实际资源各渲染一次，`GridItem` 负责卡片展开至详情的转场。布局样式位于同目录 `DiscoverPage.module.css`；列表正常纵向滚动，不复制品牌、不循环拖拽。交互取舍见 [Discover 资源目录](discover-2026-10-16.md)。

详情页 `BrandDetailPage` 组合平滑滚动、规范正文和下一品牌；`Hero`、`Description`、`DiscoverHandoff`、`EntryOverlay`、`NextBrand` 分别维护独立视觉与动画。组件拆分以职责为界，不按固定行数拆分。

## 内容与资源

活动内容为 Figma、Linear、Duolingo 和 Notion，目录分别为 `figma`、`linear`、`duolingo`、`notion`。当前每个 `content/systems/<slug>/` 保存 `system.json`、`manifest.json`、`DESIGN.md`、`DESIGN.compact.md`、`tokens.json`、`theme.css`、`tailwind.css`。Compact Markdown 和 Tailwind 原文件可选，存在时优先读取，缺失时由页面生成；当前四个品牌均提供。维护流程见 [内容目录与维护](../content-workflow.md)。

品牌 Poster 保存在 `public/atlas/posters/<slug>.<扩展名>`，由 `system.json.artwork.image` 引用；不进入规范 ZIP。品牌 Logo 保存在 `public/atlas/logos/`，由 `system.json.logo` 引用并在构建时嵌入品牌摘要，同样不进入规范 ZIP。共享备用插画仍用于默认映射和测试。`public/atlas/images` 保存纹理，`public/atlas/fonts` 保存 CSS 字体；`src/fonts` 服务于 `next/font/local`，两处目录对应不同加载方式。

`public/downloads` 由内容脚本按照公开清单生成，不手工维护。私有证据只允许作为文档示例或测试输入，不放进公开资源目录。已清理的原始提取、历史截图和资源归档不属于当前目录结构。

## 样式与生成产物

`src/styles/atlas/source.css` → `scripts/prepare-atlas-css.mjs` → `src/styles/atlas/generated.css`。

原始与生成 CSS 均保留在仓库用于来源对照；不要手工修改 `generated.css`。日常视觉调整放在 `overrides.css`。`pnpm atlas:css` 可单独生成，开发与构建自动执行。来源视觉中的 `.lessinia-site`、字体哈希类名及 GSAP 选择器属于既有映射关系，应在专项视觉迁移时一起调整。

`.next`、`out`、`node_modules`、`public/downloads`、测试报告、`next-env.d.ts` 和 TypeScript 缓存均为可重建且已忽略的产物。`pnpm-workspace.yaml` 保留依赖构建许可配置；当前是单应用项目。

## 验证与历史记录

结构调整后运行类型检查、零警告 lint、内容校验、单元测试、静态构建与浏览器回归；涉及组件动画拆分时同时验证 hydration 和转场连续性。

`docs/architecture/*review-<日期>.md` 与 `project-structure-audit-<日期>.md` 是对应时间点的审查快照，旧路径和验收数量不表示当前状态。当前目录以本文件和实际源码为准；参考站的接入来源记录保存在 `docs/reference/`。构建产物与 SEO 见 [部署说明](../deployment.md)，所有维护入口见 [文档导航](../README.md)。

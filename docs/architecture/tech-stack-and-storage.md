# 技术栈与内容存储

更新：2026-10-15。当前实现以仓库源码、`package.json` 和 `pnpm-lock.yaml` 为准，目录约定见 [项目结构](project-structure.md)。

## 当前技术栈

| 部分          | 实际使用                                                                                        | 用途                                       |
| ------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------ |
| 应用          | Next.js 16.4.0、React 19.3.0、TypeScript 6                                                      | App Router、服务端内容组合与静态导出       |
| 样式          | Tailwind CSS 4、CSS 变量、CSS Modules、作用域参考 CSS                                           | 邮票视觉、规范预览与文件工作区             |
| 动画          | GSAP 3.13、@gsap/react、Flip、SplitText、ScrollTrigger、Draggable、InertiaPlugin、DrawSVGPlugin | 首页、网格、卡片与页面转场                 |
| 交互反馈      | Motion 14                                                                                       | 复制反馈与减少动态效果设置                 |
| 滚动与状态    | Lenis、Zustand、React Context                                                                   | 平滑滚动、路由历史、光标、转场和品牌摘要   |
| Markdown 解析 | unified、remark-parse、remark-gfm、mdast-util-to-string                                         | 提取字体表格和使用原则，构造预览与生成格式 |
| 代码查看      | Shiki、转义纯文本                                                                               | Markdown、CSS、JSON；大文件使用纯文本预览  |
| 内容校验      | Zod、Node 文件系统、SHA-256                                                                     | 品牌身份、路径、附件完整性与公开边界       |
| 打包下载      | fflate                                                                                          | 构建品牌公开文件 ZIP                       |
| 图标与字体    | Lucide React、本地字体、Fontsource Noto Serif SC                                                | 控件图标、界面文字和品牌字体样本           |
| 验证          | Vitest、Playwright、TypeScript、ESLint                                                          | 内容、生成、交互、动画与 hydration 回归    |
| 构建运行时    | Node.js 24、pnpm 11.25.0                                                                        | 本地开发、内容整理、构建与测试             |

当前详情由设计预览和文件面板组成，没有使用 `react-markdown` 渲染完整 HTML 正文。`react-markdown`、`rehype-sanitize` 仍在依赖清单中，但没有当前源码导入；是否清理依赖属于后续代码维护，不以依赖存在推断页面能力。

字体的本地加载与后备规则见 [字体来源](../../src/fonts/SOURCES.md)。Rive 和 WASM 已从当前实现移除；原参考站的依赖取证保存在历史笔记中。

## 数据与运行环境

```text
content/systems/<slug>/
├── system.json
├── manifest.json
├── DESIGN.md
├── DESIGN.compact.md
├── tokens.json
├── theme.css
└── tailwind.css

public/atlas/posters/<slug>.png   品牌 Poster
public/downloads/<slug>/         生成的公开源文件、清单与 ZIP
out/                             Next.js 静态部署成品
```

四个活动品牌使用 `figma`、`linear`、`duolingo`、`notion` 简称，各有以上七份源文件。`DESIGN.compact.md` 和 `tailwind.css` 为可选源文件：存在时读取原文，缺失时在页面构建中生成；其他格式不生成 Compact 文件。

`system.json` 保存品牌身份、分类、排序和 Poster 配置，manifest 保存摘要、主文档与附件属性。清单和目录身份保持一致，`schema_version` 为文件协议标识，提取 run ID 为来源记录。Poster 与规范文件独立，不进入规范 ZIP。

- Next 页面、根布局与 metadata 使用 `src/lib/content/server.ts`，通过 `server-only` 标记服务端边界。
- 导入、下载准备脚本和普通 Node 测试使用 `src/lib/content/node.ts`。
- 共享 schema 与类型位于 `src/lib/content/schema.ts`。
- `src/components/spec/SpecPage.tsx` 负责服务端预览与代码高亮；客户端工作区接收已处理的数据。
- `src/lib/spec/` 负责 Tokens 适配、Markdown 数据提取及导出构建；`tokens.ts` 提供导入校验、内容检查和页面共用的 Tokens 语义解析。

内容在构建端从本地文件读取。发现页在浏览器筛选根布局传入的摘要，没有独立搜索索引文件；线上站点不依赖数据库、上传后台或提取服务。六个演示品牌仅用于隔离测试，不参与正常构建。

## 页面与公开文件

| 路径                              | 用途                           |
| --------------------------------- | ------------------------------ |
| `/`                               | 首页介绍与邮票轮播             |
| `/discover/`                      | 品牌图谱与搜索                 |
| `/systems/<slug>/`                | 共用组件渲染的品牌详情         |
| `/downloads/<slug>/<文件名>`      | manifest 中的公开源文件        |
| `/downloads/<slug>/manifest.json` | 过滤私有附件后的清单           |
| `/downloads/<slug>/bundle.zip`    | 公开源文件与过滤后的清单       |
| `/robots.txt`、`/sitemap.xml`     | 构建时生成的抓取规则与站点地图 |

文件面板提供 DESIGN.md、Tailwind v4、CSS Variables 和 Design Tokens。原文件保持原文；页面生成的可选格式通过浏览器下载。私有附件不进入公开清单、下载目录或 ZIP。操作与尺寸限制见 [内容维护](../content-workflow.md)。

## 开发、构建与部署

Next.js 配置使用 `output: 'export'`、`trailingSlash: true` 和静态图片模式。动态品牌路由通过 `generateStaticParams` 枚举；没有活动内容时生成保留占位路由并由导出收尾脚本删除，输出为空内容网站。

`pnpm dev` 准备样式、下载文件并启动本地开发服务，Next 使用 `.next/`；`pnpm build` 重新生成部署目录 `out/`。`pnpm start` 在 4173 端口预览静态成品，不执行新的构建。

生产环境可由 Nginx 或其他静态托管服务发布完整 `out/`。仓库不包含 Dockerfile 或独立 Nginx 模板，也不记录服务器、域名或远端备份的实际开通状态。`SITE_URL` 在构建时决定页面索引设置、抓取规则和站点地图，详见 [部署说明](../deployment.md)。

代码和源文件随 Git 保存；项目外的原始提取资料、备份与部署成品由维护者管理。回退可使用对应源码重新构建，或切换到上一份完整部署成品。

## 视觉、Logo 与维护入口

首页、发现页和详情保留 GSAP / Flip 视觉体系；Lenis 处理详情滚动，Motion 处理复制反馈与减少动态效果。组件按页面及共享职责分组，浏览器 Hook 位于 `src/hooks/atlas/`。

Logo 源图保存在 `public/brand/`，构建使用 Sharp 生成较小显示文件；页头使用 `full.webp`，404 通用品牌组件使用 `symbol.webp` 和 `wordmark.webp`；App Router 图标为 `src/app/favicon.ico`。具体约定见 [品牌资产](../brand-assets.md)，项目无需根目录 `logo/`。

视觉来源与迁移过程见 [接入记录](../reference/integration.md)、[TSX 迁移记录](../reference/tsx-migration.md)。这些记录中的旧资源数量、版本和路径属于对应阶段；当前样式、资源和组件归属以 [项目结构](project-structure.md) 为准。

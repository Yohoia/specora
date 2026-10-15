# specora：技术栈与规范存储决策

更新：2026-10-15。阶段：单一 Next.js 应用已完成 TS / TSX 迁移；首页为品牌介绍与邮票轮播，发现页为可拖拽图谱，详情保留规范正文与文件功能。

已确认：网站名称为 **specora**，面向中国大陆用户；用户在本地运行提取 skill；视觉动效使用 **GSAP**，规范交互反馈使用 **Motion**；规范文件直接放在项目内容目录，构建时读取并生成静态网站。Logo 资源位于 `public/brand/`。

## 1. 当前技术栈

| 部分         | 敲定的选择                                                                 | 用途                                                |
| ------------ | -------------------------------------------------------------------------- | --------------------------------------------------- |
| 网站         | Next.js App Router + React + TypeScript                                    | 首页、独立规范页、SEO                               |
| 样式         | Tailwind CSS + CSS 变量 + 作用域参考 CSS                                   | 规范界面与邮票视觉；原始 CSS 经构建脚本生成隔离样式 |
| 视觉动效     | GSAP + @gsap/react                                                         | 邮票、标题、Flip 转场、ScrollTrigger 与拖拽图谱     |
| 规范动效     | Motion for React：`motion/react`                                           | 文件切换、复制反馈与减少动态效果设置                |
| 平滑滚动     | Lenis                                                                      | 详情滚动                                            |
| 客户端状态   | Zustand + React Context                                                    | 路由历史、光标、转场与已发布品牌数据                |
| 字体         | 本地 PP Neue Montreal、Cenzo Flare、Manrope、Inter、Geist 与 Noto Serif SC | 邮票视觉、规范界面与字体样本；Logo 字标使用原图     |
| 图标         | Lucide React                                                               | 搜索、清除、提交与卡片入口的 SVG 图标               |
| 组件         | React TSX + 原生表单元素                                                   | 统一类型与组件目录；已移除未使用的 Base UI          |
| Markdown     | react-markdown + remark-gfm + rehype-sanitize                              | 渲染可阅读的 HTML 规范                              |
| 文件代码预览 | Shiki，构建时高亮                                                          | Markdown、CSS、JSON                                 |
| 内容管理     | `content/` 文件夹 + JSON 清单                                              | 规范、目录信息与公开文件清单                        |
| 内容校验     | Zod + SHA-256 文件校验                                                     | 验证清单、品牌身份和完整性                          |
| 搜索         | 构建生成摘要索引，浏览器筛选                                               | 品牌、分类、标签和字体                              |
| 源码备份     | 私有 Git 仓库 + 独立原包备份                                               | 保存代码、规范文件和发布记录                        |
| 构建         | Node.js 24 LTS + pnpm                                                      | 内容整理与网站构建                                  |
| 部署         | 大陆 ECS + Nginx 静态托管，可用 Docker                                     | 提供 `out/` 中的网站成品                            |
| 验证         | Vitest + Playwright                                                        | 内容一致性与页面关键流程                            |

首版维护内容文件与静态网站，省去 PostgreSQL、Drizzle、Better Auth、上传后台和导入任务服务。OSS / CDN 留作大型附件与访问规模增长后的扩展。

应用源码统一为严格 TypeScript：界面组件使用 `.tsx`，工具、状态和数据使用 `.ts`，`allowJs: false`。邮票视觉组件位于 `src/components/atlas/`，对应工具与类型位于 `src/lib/atlas/`；规范组件位于 `src/components/spec/`，内容读取分为 `src/lib/content/server.ts`（Next 服务端入口）、`node.ts`（脚本与测试实现）和 `schema.ts`（共享校验与类型）。视觉样式位于 `src/styles/atlas/`，公开视觉资源位于 `public/atlas/`，跨界面 Hook 位于 `src/hooks/`。`reference` 目录仅保存来源文档。原生 Node 脚本及工具配置保留 `.mjs`。

GSAP 负责原有复杂视觉动画，Motion 负责规范界面的交互反馈。两者通过包管理器安装并锁定版本；迁移不更换动画引擎。Motion 通过 `MotionConfig` / `useReducedMotion` 响应减少动态效果偏好；邮票运行环境沿用 GSAP 全局时间缩放策略。Lenis、Zustand 都有实际运行用途。

图标使用 Lucide React，搜索框和按钮使用原生元素。字体资源从本地提供；浏览器不请求 Google Fonts CDN。Circular 字体样本目前以 Helvetica 代替，正式使用前需补充有授权的字体资源。

Next.js 使用 `output: 'export'`，构建时读取本地文件并生成页面。动态品牌路由通过 `generateStaticParams` 枚举，使用 `trailingSlash: true` 生成目录式静态路由。成品可以由 Nginx 托管，同时保留 React 和 Motion 的客户端交互。更新内容需要重新构建发布。[Next.js 静态导出](https://nextjs.org/docs/app/guides/static-exports)

## 2. 品牌与 Logo

产品名称、页面标题、文档与代码标识使用 `specora`。用户制作的字标按原图保留，不用 Manrope 重新拼写，不重画 Logo。资产约定见 `../brand-assets.md`。

| 原始文件                    | 已检查的内容       | 实现用途                                     |
| --------------------------- | ------------------ | -------------------------------------------- |
| `public/brand/full.png`     | 完整图形与字标组合 | 当前首页、发现页和详情页头                   |
| `public/brand/favicon.ico`  | 用户提供的图标     | 同步至 `src/app/favicon.ico`，用于浏览器标签 |
| `public/brand/wordmark.png` | 独立横向字标       | 404 等通用品牌组件                           |
| `public/brand/symbol.png`   | 独立图形标志       | 404 等通用品牌组件                           |

实现时把所需资源复制到 `public/brand/`，保留原始 `logo/`。静态站点只能访问导出的公开资源，不直接访问仓库根目录 `logo/`。显示时保持图片比例；图像的可访问名称为 specora。原型中的方块标志与 Design Atlas 字样是旧占位，正式实现以本约定替换。

## 3. 文件夹与数据职责

每个品牌维护一份内容，构建时生成页面与下载副本；线上读取部署成品。

```text
content/systems/<slug>/
  system.json
  manifest.json
  DESIGN.md
  tokens.json
  theme.css
public/atlas/posters/<slug>.png    品牌 Poster（独立静态资源）
public/downloads/<slug>/          生成的公开文件与 ZIP
out/                              最终部署成品
```

`system.json` 保存品牌身份、来源、分类与排序。`manifest.json` 保留摘要、提取来源、主文档、文件清单和完整性校验。其 `schema_version` 与提取 run ID 仅为文件格式和来源元数据。

本次将原先各品牌当前使用的文件迁到品牌目录；旧目录归档已按要求清理，旧演示品牌仅作为测试示例保留。文件内容与详情展示规则保留。详情所需文件、Markdown 章节与预览之间的对应关系见 [内容维护](../content-workflow.md)。

## 4. 内容读取与更新

构建端内容模块提供 `listSystems`、`getSystemContent`，通过 Node.js 文件系统读取品牌目录。浏览器组件接收已读取的数据，不直接读取开发机器文件夹。

新增品牌可复制完整目录或执行 `pnpm content:import /path/to/system`；替换已有品牌使用 `--replace`。导入先暂存、校验，再替换目标。直接修改内容后，同步清单中对应文件的字节数与 SHA-256，再执行内容校验和构建。

当前详情需要规范正文、Tokens、CSS、品牌元数据及 manifest。Tailwind 与 Compact 输出由代码生成，无需额外维护源文件。清单标记为私有的文件不进入下载目录、公开清单或 ZIP。未使用的提取产物不纳入项目，活动品牌目录全部参与构建。

## 5. 路由与发布

```text
/                                  品牌介绍与邮票轮播
/discover/                         品牌图谱与搜索
/systems/<slug>/                   品牌详情
/downloads/<slug>/DESIGN.md         原文下载
/downloads/<slug>/tokens.json       Tokens 下载
/downloads/<slug>/theme.css         CSS 下载
/downloads/<slug>/bundle.zip        公开文件整包
```

更新需重新构建并整批部署；HTML 和下载文件检查更新，哈希静态资源可长期缓存。回退通过 Git 或上一份完整部署成品完成。

首页、图谱和详情继续使用现有 GSAP、Lenis、Motion 与 Flip 转场。搜索在浏览器筛选根布局传入的品牌摘要，文件代码高亮在构建时生成。视觉资源保留在 `public/atlas/`，品牌 Logo 保留在 `public/brand/`。

## 6. 部署与备份

开发和构建需要 Node.js 与 pnpm，线上由 Nginx 托管完整 `out/`。源文件和代码在 Git 保存，本地原包与归档另行备份；生成目录不是唯一内容源。具体操作见 [部署说明](../deployment.md)。

## 9. 实现版本与边界

包版本已锁定在 `package.json` / `pnpm-lock.yaml`：Next.js 16.4、React 19.3、Tailwind 4.3、GSAP 3.13、@gsap/react 2.1.1、Motion 14、Lenis 1.0.43、Zustand 4.5.2、Lucide React 1.55.0、Fontsource Noto Serif SC 5.3.0；构建与校验使用 TypeScript 6 和当前 Next.js ESLint 配置兼容的 ESLint 9。规范仍由本地 skill 提取，未自动接入提取过程。网站当前接入 Figma、Linear、Duolingo 和 Notion 本地资料；六个演示品牌保存在 `tests/fixtures/systems/`，仅供测试；公开与私有边界、下载原文一致性及替换导入有自动化检查。仓库提供 Nginx 静态托管说明，未包含 Dockerfile 或独立 Nginx 配置模板；服务器接入与远端备份的实际状态应在部署时核实。

TSX 迁移过程、保留的动画行为与验收结果见 `../reference/tsx-migration.md`。旧版视觉组件与无引用样式已移除，未使用的 Base UI 依赖已删除；所有当前应用组件均纳入类型检查与 lint。

目录职责、CSS 生成流程与资源清单约定见 `project-structure.md`。

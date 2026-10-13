# specora：技术栈与规范存储决策

更新：2026-10-13，第六版。阶段：单一 Next.js 应用已完成 TS / TSX 迁移；首页为品牌介绍与邮票轮播，发现页为可拖拽图谱，详情保留规范正文与文件功能。

已确认：网站名称为 **specora**，面向中国大陆用户；用户在本地运行提取 skill；视觉动效使用 **GSAP**，规范交互反馈使用 **Motion**；规范文件直接放在项目内容目录，构建时读取并生成静态网站。Logo 资源位于 `public/brand/`。

## 1. 当前技术栈

| 部分         | 敲定的选择                                                                 | 用途                                                |
| ------------ | -------------------------------------------------------------------------- | --------------------------------------------------- |
| 网站         | Next.js App Router + React + TypeScript                                    | 首页、独立规范页、历史版本、SEO                     |
| 样式         | Tailwind CSS + CSS 变量 + 作用域参考 CSS                                   | 规范界面与邮票视觉；原始 CSS 经构建脚本生成隔离样式 |
| 视觉动效     | GSAP + @gsap/react                                                         | 邮票、标题、Flip 转场、ScrollTrigger 与拖拽图谱     |
| 规范动效     | Motion for React：`motion/react`                                           | 文件切换、复制反馈与减少动态效果设置                |
| 滚动与画布   | Lenis + Rive                                                               | 详情滚动与本地 Rive 动画                            |
| 客户端状态   | Zustand + React Context                                                    | 路由历史、光标、转场与已发布品牌数据                |
| 字体         | 本地 PP Neue Montreal、Cenzo Flare、Manrope、Inter、Geist 与 Noto Serif SC | 邮票视觉、规范界面与字体样本；Logo 字标使用原图     |
| 图标         | Lucide React                                                               | 搜索、清除、提交与卡片入口的 SVG 图标               |
| 组件         | React TSX + 原生表单元素                                                   | 统一类型与组件目录；已移除未使用的 Base UI          |
| Markdown     | react-markdown + remark-gfm + rehype-sanitize                              | 渲染可阅读的 HTML 规范                              |
| 文件代码预览 | Shiki，构建时高亮                                                          | Markdown、CSS、JSON                                 |
| 内容管理     | `content/` 文件夹 + JSON 清单                                              | 规范、版本、目录信息和当前发布指向                  |
| 内容校验     | Zod + SHA-256 文件校验                                                     | 验证清单、版本引用和完整性                          |
| 搜索         | 构建生成摘要索引，浏览器筛选                                               | 品牌、分类、标签和字体                              |
| 版本与备份   | 私有 Git 仓库 + 独立原包备份                                               | 保存代码、规范文件和发布记录                        |
| 构建         | Node.js 24 LTS + pnpm                                                      | 内容整理与网站构建                                  |
| 部署         | 大陆 ECS + Nginx 静态托管，可用 Docker                                     | 提供 `out/` 中的网站成品                            |
| 验证         | Vitest + Playwright                                                        | 内容一致性与页面关键流程                            |

首版维护内容文件与静态网站，省去 PostgreSQL、Drizzle、Better Auth、上传后台和导入任务服务。OSS / CDN 留作大型附件与访问规模增长后的扩展。原云端架构见 `tech-stack-and-storage.v1-cloud.md`，该文件是历史备选，不是首版实施要求。

应用源码统一为严格 TypeScript：界面组件使用 `.tsx`，工具、状态和数据使用 `.ts`，`allowJs: false`。邮票视觉组件位于 `src/components/atlas/`，对应工具与类型位于 `src/lib/atlas/`；规范组件与构建端内容模块保持现有职责。视觉样式位于 `src/styles/atlas/`，公开视觉资源位于 `public/atlas/`，跨界面 Hook 位于 `src/hooks/`。`reference` 名称仅保留在来源文档与闲置资源归档中。原生 Node 脚本及工具配置保留 `.mjs`。

GSAP 负责原有复杂视觉动画，Motion 负责规范界面的交互反馈。两者通过包管理器安装并锁定版本；迁移不更换动画引擎。Motion 通过 `MotionConfig` / `useReducedMotion` 响应减少动态效果偏好；邮票运行环境沿用 GSAP 全局时间缩放策略。Lenis、Rive、Zustand 都有实际运行用途。

图标使用 Lucide React，搜索框和按钮使用原生元素。字体与 Rive/WASM 资源从本地提供；浏览器不请求 Google Fonts CDN。Circular 字体样本目前以 Helvetica 代替，正式使用前需补充有授权的字体资源。

Next.js 使用 `output: 'export'`，构建时读取本地文件并生成页面。动态品牌与版本路由通过 `generateStaticParams` 枚举，使用 `trailingSlash: true` 生成目录式静态路由。成品可以由 Nginx 托管，同时保留 React 和 Motion 的客户端交互。更新内容需要重新构建发布。[Next.js 静态导出](https://nextjs.org/docs/app/guides/static-exports)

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

开发时从项目读取规范，构建时生成网页与下载副本；线上读取部署成品，**不会连接开发者电脑上的文件夹**。

```text
content/
  systems/
    linear-website/
      system.json
      versions/
        <提取版本ID-1>/
          manifest.json
          DESIGN.md
          tokens.json
          theme.css
          components/
          assets/
        <提取版本ID-2>/
          manifest.json
          DESIGN.md
          tokens.json
          theme.css
    notion-website/
      system.json
      versions/...
raw-extractions/                   本地原包、日志和证据，另行备份
public/brand/                      实现时准备的公开品牌资源
public/downloads/                  构建前生成，只含批准公开的文件
out/                               最终部署成品
```

`content/` 是内容源，不直接把整个目录复制到 `public/`。文件读取仅在构建端内容模块中使用 Node.js `fs`，不在浏览器组件中执行。渲染后的 HTML 和高亮结果可以重建，原始 Markdown、CSS、JSON 保持原内容。

每次提取建立独立版本目录，ID 使用 UUID 或日期加唯一 run ID，不能只用日期。旧文件不被覆盖；修改已发布规范也创建新版本。同品牌的官网与应用可以分别使用 `linear-website`、`linear-app`，各有独立版本历史。

`system.json` 保存可编辑的目录信息与发布指向：

```json
{
  "slug": "linear-website",
  "brand_slug": "linear",
  "name": "Linear",
  "source_url": "https://linear.app/",
  "scope": "website",
  "category": "效率工具",
  "current_version": "<提取版本ID-2>",
  "published_versions": ["<提取版本ID-1>", "<提取版本ID-2>"]
}
```

尖括号是说明占位，实施时替换为真实 ID。`published_versions` 是公开白名单，`current_version` 必须属于它且文件完整。其他目录是草稿，不生成公开页面或下载文件。回滚只切换当前指向，再构建发布。

## 4. 规范包约定

沿用 `examples/spec-bundle/manifest.json`；另提供 `examples/system.json` 说明目录元数据。

- 主 Markdown：完整规范正文，默认 `DESIGN.md`，也允许 `primary_document` 指向其他文件。
- 可选文件：Tokens、CSS、组件说明与附件；没有生成的格式不显示空标签。
- `manifest.json`：格式版本、来源、提取时间、提取器名称/版本、主文档、文件清单、MIME、大小、SHA-256、公开属性。
- `summary`：首页色板、字体、标签与简短描述，是发现规范的摘要，不是第二套完整正文。

一个本地整理步骤将已有 skill 产物放进版本目录并补充清单，无需搬迁提取逻辑或重写 skill。Tokens 保留原格式；识别支持的格式用于色板等展示，未知 JSON 仍可以预览下载，摘要可手动补充。规范不要求包含网站截图。

已整理的文本规范与源码放进私有 Git 仓库。完整原包和私有证据保存到 `raw-extractions/`，默认不入 Git、不进入部署成品，另行备份。即使文件位于版本目录，只要清单标记为私有，也不能进入公开文章、索引、下载目录和 ZIP。

## 5. 一次更新的流程

1. 本地运行 skill，完成提取。
2. 整理到新的版本目录，准备 manifest 并校验文件。
3. 校验草稿文件，决定公开时将版本加入本地公开白名单，更新 `current_version`。
4. 构建本地预览，检查正文、首页摘要及右侧文件，确认后再部署。
5. 从干净目录生成公开下载文件、脱敏清单、整包 ZIP 和摘要索引。
6. 构建当前详情、所有公开历史版本、首页、站点地图和 SEO 文件。
7. 检查成功后上传完整成品，切换 Nginx 提供的 release 目录。

下载副本与原文件字节一致，按 manifest 校验 hash。生成目录每次重新创建，避免残留私有内容。一次页面阅读中的正文、预览、复制、下载绑定同一个版本 ID，文件地址不使用反复覆盖的 `latest/`。

构建失败时不修改线上成品；部署先上传后切换，保留上一份成品方便回退。以前带哈希的 JS/CSS 资源也应保留，以兼容已打开的页面。公开历史版本在后续发布中继续生成，旧规范链接保持可用。

## 6. 路由与搜索

```text
/                                      品牌介绍、邮票轮播与发现入口
/discover/                             可拖拽品牌图谱、搜索与空结果状态
/systems/<slug>/                       当前版本详情
/systems/<slug>/versions/<id>/          历史版本详情
/downloads/<slug>/<id>/DESIGN.md         原文下载
/downloads/<slug>/<id>/tokens.json       Tokens 下载
/downloads/<slug>/<id>/theme.css         CSS 下载
/downloads/<slug>/<id>/bundle.zip        公开文件整包
```

右侧代码高亮在构建时生成；复制使用原文件文本。CSS、HTML 样例作为代码或下载文件处理，不执行到主站中。搜索索引只包含当前版本的公开摘要，发现页在浏览器按品牌、分类关键词、标签和字体检索，返回时保留搜索条件。

首页保留品牌介绍、当前邮票及完整相邻邮票，支持键盘切换和点击进入详情。发现页保留无限图谱的拖拽、惯性与循环机制。详情的图片和标题通过共享 Flip 连续交接；底部下一品牌卡片使用独立的离场与导航流程。

## 7. 部署、备份与扩展

开发和构建需要 Node.js，线上只有 Nginx 提供静态成品，可以复用已有国内服务器。HTTPS、备案、发布流水线仍需要配置；具体接入按实际服务商办理。首版不用购买数据库和 OSS。

备份包括：远端私有 Git 保存源码与文本规范；本地或独立备份保存完整提取原包；服务器保留当前和上一份部署成品。自动生成的文件不是唯一内容源。

接受的限制：更新内容必须重新构建发布；本地文件修改不会自动更新线上；首版在项目中整理内容，没有网页上传后台。大量大型附件出现时可移到 OSS；需要多人网页管理、自动提取或不经部署的频繁更新时，再启用服务端内容管理。

内容模块统一提供 `listSystems`、`getVersion`，页面不各自直接读文件。将来替换内部存储实现时，保留版本与 manifest 模型。

## 8. 实施与验收

详情页采用邮票与 Rive Hero，之后嵌入构建时生成的规范正文与文件面板。页头随详情滚动离开，正文末尾保留首页和 All brands 导航。来源网址显示完整地址并在新标签打开；规范区域显示提取时间（北京时间）。公开历史版本通过独立链接访问，宽屏正文与文件面板保持 1:1。

正式 Next.js 项目已接入首页、发现图谱、独立详情、历史版本、GSAP、Motion 和用户 Logo，内容整理与校验在 `scripts/` 中实现。当前仓库未保留旧 `design/` 原型目录；视觉验证截图位于 `docs/reference/previews/`。内容操作见 `../content-workflow.md`，运行与部署见项目 README 和 `../deployment.md`。

关键验收：新旧版本都保留；主文档、预览与下载来自同一版；草稿和私有文件不进入 `out/`；校验失败阻止发布；详情刷新与历史链接正常；回退后内容一致；Motion 的减少动态效果设置可用；正式品牌使用 specora 与用户 Logo。

## 9. 实现版本与边界

包版本已锁定在 `package.json` / `pnpm-lock.yaml`：Next.js 16.4、React 19.3、Tailwind 4.3、GSAP 3.13、@gsap/react 2.1.1、Motion 14、Lenis 1.0.43、Rive React Canvas Lite 4.5.8、Zustand 4.5.2、Lucide React 1.55.0、Fontsource Noto Serif SC 5.3.0；构建与校验使用 TypeScript 6 和当前 Next.js ESLint 配置兼容的 ESLint 9。规范仍由本地 skill 提取，未自动接入提取过程。六个品牌为原型迁移的演示数据，保留各品牌的历史演示版本；公开与私有边界、下载原文一致性和历史刷新有自动化检查。仓库提供 Nginx 静态托管说明，未包含 Dockerfile 或独立 Nginx 配置模板；服务器接入与远端备份的实际状态应在部署时核实。

TSX 迁移过程、保留的动画行为与验收结果见 `../reference/tsx-migration.md`。旧版视觉组件与无引用样式已移除，未使用的 Base UI 依赖已删除；所有当前应用组件均纳入类型检查与 lint。

目录职责、CSS 生成流程与资源清单约定见 `project-structure.md`。

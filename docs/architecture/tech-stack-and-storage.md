# specora：技术栈与规范存储决策

更新：2026-10-12，第四版。阶段：正式项目已实现基础框架；首页采用扇形卡片 Hero、搜索与整齐排列的规范卡片库。

已确认：网站名称为 **specora**，面向中国大陆用户；用户在本地运行提取 skill；动效使用 **Motion**；规范文件直接放在项目内容目录，构建时读取并生成静态网站。Logo 资源位于 `public/brand/`。

## 1. 首版技术栈

| 部分 | 敲定的选择 | 用途 |
| --- | --- | --- |
| 网站 | Next.js App Router + React + TypeScript | 首页、独立规范页、历史版本、SEO |
| 样式 | Tailwind CSS + CSS 变量 | 实现现有设计稿 |
| 动效 | Motion for React：`motion` 包，`motion/react` | 卡片重排、筛选、文件切换、复制反馈 |
| 字体 | 本地 Manrope + 系统 Georgia | Manrope 用于界面，Georgia 用于英文 Hero 标题；Logo 字标使用原图 |
| 图标 | Lucide React | 搜索、清除、提交与卡片入口的 SVG 图标 |
| 组件 | Base UI | 使用无预设外观的 Input、Button，样式遵循 specora |
| Markdown | react-markdown + remark-gfm + rehype-sanitize | 渲染可阅读的 HTML 规范 |
| 文件代码预览 | Shiki，构建时高亮 | Markdown、CSS、JSON |
| 内容管理 | `content/` 文件夹 + JSON 清单 | 规范、版本、目录信息和当前发布指向 |
| 内容校验 | Zod + SHA-256 文件校验 | 验证清单、版本引用和完整性 |
| 搜索 | 构建生成摘要索引，浏览器筛选 | 品牌、分类、标签和字体 |
| 版本与备份 | 私有 Git 仓库 + 独立原包备份 | 保存代码、规范文件和发布记录 |
| 构建 | Node.js 24 LTS + pnpm | 内容整理与网站构建 |
| 部署 | 大陆 ECS + Nginx 静态托管，可用 Docker | 提供 `out/` 中的网站成品 |
| 验证 | Vitest + Playwright | 内容一致性与页面关键流程 |

首版维护内容文件与静态网站，省去 PostgreSQL、Drizzle、Better Auth、上传后台和导入任务服务。OSS / CDN 留作大型附件与访问规模增长后的扩展。原云端架构见 `tech-stack-and-storage.v1-cloud.md`，该文件是历史备选，不是首版实施要求。

Motion 官方支持 Next.js App Router。交互动效放在小范围客户端组件中，文章保持构建时生成：卡片使用 `layout`，切换使用 `AnimatePresence`，通过 `MotionConfig` / `useReducedMotion` 处理减少动态效果偏好。Motion 通过包管理器安装并锁定版本，不使用运行时外部 CDN。[Motion 安装](https://motion.dev/docs/react-installation)、[AnimatePresence](https://motion.dev/docs/react-animate-presence)、[减少动态效果](https://motion.dev/docs/react-use-reduced-motion)

首页图标采用 [Lucide React](https://lucide.dev/guide/react/)，搜索输入框与按钮使用 [Base UI](https://base-ui.com/react/overview/quick-start)。组件保持原有页面样式，不额外引入主题。Hero 标题与说明使用英文，标题采用系统 Georgia 衬线字体，说明沿用本地界面字体；浏览器不请求 Google Fonts CDN。项目保留已安装的 Fontsource Noto Serif SC，供需要中文衬线的界面使用。现有详情页的字体样本继续使用本地 Inter、Geist、Manrope 等资源。

Next.js 使用 `output: 'export'`，构建时读取本地文件并生成页面。动态品牌与版本路由通过 `generateStaticParams` 枚举，使用 `trailingSlash: true` 生成目录式静态路由。成品可以由 Nginx 托管，同时保留 React 和 Motion 的客户端交互。更新内容需要重新构建发布。[Next.js 静态导出](https://nextjs.org/docs/app/guides/static-exports)

## 2. 品牌与 Logo

产品名称、页面标题、文档与代码标识使用 `specora`。用户制作的字标按原图保留，不用 Manrope 重新拼写，不重画 Logo。资产约定见 `../brand-assets.md`。

| 原始文件 | 已检查的内容 | 实现用途 |
| --- | --- | --- |
| `public/brand/wordmark.png` | 完整横向字标 | 页头、页脚及适合横向品牌展示的场景 |
| `public/brand/symbol.png` | 方形图形标志 | 默认紧凑标志；favicon 等派生资源的来源 |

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
public/search-index.json           构建前生成的当前版本摘要索引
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
/                                      扇形卡片 Hero、搜索、品牌规范库
/systems/<slug>/                       当前版本详情
/systems/<slug>/versions/<id>/          历史版本详情
/downloads/<slug>/<id>/DESIGN.md         原文下载
/downloads/<slug>/<id>/tokens.json       Tokens 下载
/downloads/<slug>/<id>/theme.css         CSS 下载
/downloads/<slug>/<id>/bundle.zip        公开文件整包
```

右侧代码高亮在构建时生成；复制使用原文件文本。CSS、HTML 样例作为代码或下载文件处理，不执行到主站中。搜索索引只包含当前版本的公开摘要，浏览器按品牌、分类关键词、标签和字体检索；首页不展示分类筛选控件。搜索放在 Hero 内，输入实时筛选，提交后滚动到结果。规范卡片主视觉使用品牌名称，底部显示名称、完整来源网址和详情入口。首页随内容自然滚动。Hero 从当前公开规范中选取最多六张品牌小卡，以圆角扇形叠放展示；Motion 只在首次进入时轻轻向外散开一次，之后保持静止，不左右循环移动。鼠标悬停或键盘聚焦时，当前卡片置于最上层并轻抬，完整展示其品牌信息。减少动态效果偏好下直接呈现最终位置。卡片下方是搜索框与 Read more；Read more 和搜索提交平滑滚动到完整规范库。规范库使用整齐的响应式网格，不重复卡片、不循环流动、不裁切边缘；保留直角、阴影和品牌蓝箭头。网格横向占满页面，仅保留 8–12px 边缘空白。页脚在规范库之后的页面底部，不固定覆盖卡片。

## 7. 部署、备份与扩展

开发和构建需要 Node.js，线上只有 Nginx 提供静态成品，可以复用已有国内服务器。HTTPS、备案、发布流水线仍需要配置；具体接入按实际服务商办理。首版不用购买数据库和 OSS。

备份包括：远端私有 Git 保存源码与文本规范；本地或独立备份保存完整提取原包；服务器保留当前和上一份部署成品。自动生成的文件不是唯一内容源。

接受的限制：更新内容必须重新构建发布；本地文件修改不会自动更新线上；首版在项目中整理内容，没有网页上传后台。大量大型附件出现时可移到 OSS；需要多人网页管理、自动提取或不经部署的频繁更新时，再启用服务端内容管理。

内容模块统一提供 `listSystems`、`getVersion`、`getPublicArtifacts`，页面不各自直接读文件。将来替换内部存储实现时，保留版本与 manifest 模型。

## 8. 实施与验收

详情页采用独立页面，去除站点 header，左上角保留无底色、无边框的折返箭头。介绍区域仅显示标题，来源网址旁只显示当前文件包的提取时间（北京时间），不提供版本选择器；公开历史版本仍可通过独立链接访问。宽屏正文与文件面板保持 1:1。

正式 Next.js 项目已接入首页、独立详情、历史版本、Motion 和用户 Logo，内容整理与校验在 `scripts/` 中实现。`design/round-03/` 仍保留原 Alpine 原型；正式实现的视觉证据位于 `design/implementation/`。内容操作见 `../content-workflow.md`，运行与部署见项目 README 和 `../deployment.md`。

关键验收：新旧版本都保留；主文档、预览与下载来自同一版；草稿和私有文件不进入 `out/`；校验失败阻止发布；详情刷新与历史链接正常；回退后内容一致；Motion 的减少动态效果设置可用；正式品牌使用 specora 与用户 Logo。

## 9. 实现版本与边界

包版本已锁定在 `package.json` / `pnpm-lock.yaml`：Next.js 16.4、React 19.3、Tailwind 4.3、Motion 14、Lucide React 1.55.0、Base UI 1.9.0、Fontsource Noto Serif SC 5.3.0；构建与校验使用 TypeScript 6 和当前 Next.js ESLint 配置兼容的 ESLint 9。规范仍由本地 skill 提取，未自动接入提取过程。六个品牌为原型迁移的演示数据，保留各品牌的历史演示版本；公开与私有边界、下载原文一致性和历史刷新有自动化检查。Docker/Nginx 模板已提供，线上服务器和远端备份未配置。

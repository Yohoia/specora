<p align="center">
  <img src="./assets/readme/hero.png" width="100%" alt="Specora：把品牌设计规范变成可搜索、可追溯、可复制与下载的静态知识库">
</p>

<h1 align="center">Specora</h1>

<p align="center">
  <strong>Good design, made reusable.</strong><br>
  面向设计与开发团队的品牌规范静态知识库。
</p>

<p align="center">
  Next.js 16 · React 19 · TypeScript · Static Export
</p>

## Specora 是什么

设计规范不应该散落在提取结果、聊天记录和临时文件夹里。Specora 读取本地整理好的规范包，把每个品牌的色彩、字体、间距、组件与源文件发布成一个可搜索、可直接复制与下载的静态网站。

它不在浏览器里运行提取任务，也不依赖线上数据库。内容在构建时完成校验和整理，最终只部署静态文件。

## 你可以用它做什么

- **发现规范**：通过可拖拽的邮票图谱浏览品牌，并按品牌、分类、风格或字体搜索。
- **阅读与复用**：连续阅读规范正文，预览色彩与排版，复制色值、间距和完整源文件。
- **下载交付物**：分别下载 Markdown、Tokens、CSS，或取得品牌的公开文件 ZIP。
- **守住公开边界**：每个品牌维护一份内容，只有清单中标记为公开的文件会进入下载包。

> [!NOTE]
> 网站当前使用桌面导入的 Figma、Linear、Duolingo 和 Notion 资料，文件对应关系见 [Figma 文件整理](docs/content/figma-website.md) 与 [新增网站整理](docs/content/imported-websites.md)。Linear、Notion、Stripe、Aesop、Vercel 与 Spotify 演示数据已移至 `tests/fixtures/systems/`，仅用于测试，不进入正常构建；不代表品牌官方资料或真实提取结果。

## 从规范包到静态网站

```text
本地提取结果
     ↓
manifest + SHA-256 完整性校验
     ↓
品牌目录（每个品牌一份内容）
     ↓
文章 / 文件预览 / 搜索索引 / ZIP
     ↓
Next.js 静态导出 → Nginx
```

页面阅读、复制和下载读取同一个品牌目录。项目只保留网站和测试所需的文件，原始提取资料保留在项目外。

## 快速开始

需要 Node.js 24 和 pnpm 11.25.0。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 `http://127.0.0.1:3000/`。新增或修改规范文件后，请重启开发服务以同步生成下载文件。

构建并检查静态成品：

```sh
pnpm build
pnpm start
```

成品预览位于 `http://127.0.0.1:4173/`。`start` 只提供 `out/` 中的静态文件。

## 导入一份规范

规范目录包含 `system.json`、`manifest.json`、`DESIGN.md`、`tokens.json` 和 `theme.css`：

```sh
pnpm content:import /绝对路径/品牌目录
```

已有品牌可以直接修改文件，或显式替换整个内容目录：

```sh
pnpm content:import /绝对路径/品牌目录 --replace
```

文件用途、校验规则与操作流程见 [内容维护](docs/content-workflow.md)。

## 内容模型

```text
content/systems/<品牌 slug>/
├── system.json                    # 品牌信息、分类和排序
├── manifest.json                  # 来源、摘要、文件属性、SHA-256
├── DESIGN.md                      # 规范正文
├── tokens.json                    # 设计变量
└── theme.css                      # 样式文件
```

品牌 Poster 独立存放在 `public/atlas/posters/<slug>.png`，由品牌元数据引用。每个品牌只维护一份规范内容，修改文件后同步清单校验值，再重新构建发布。详情页面所需文件的完整说明见 [内容目录与维护](docs/content-workflow.md)。

## 质量检查

```sh
pnpm content:check
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

单元和内容测试自行生成隔离的临时成品，不依赖已有的 `public/downloads/` 或 `out/`。浏览器测试使用 `tests/fixtures/systems/` 中的示例数据，在独立临时目录构建并启动预览，不修改网站内容、下载目录或 `out/`。

`pnpm test:hydration` 使用独立临时工作区与空闲端口，检查只有一个品牌时的详情滚动，以及正常 / 减少动态效果设置下的开发模式页面初始化。它不依赖生产构建，不会修改当前内容或停止正在运行的开发服务；运行后自动删除临时预览。

## 部署

在 `.env.local` 中设置生产地址：

```sh
SITE_URL=https://你的域名
```

未设置时，页面保持 `noindex`，也不会生成虚假的生产链接。生产环境只需让 Nginx 托管完整的 `out/`；不需要 Node.js 服务、数据库或文件存储服务。具体缓存与回滚方案见 [部署说明](docs/deployment.md)。

## 项目地图

| 路径                    | 职责                                           |
| ----------------------- | ---------------------------------------------- |
| `src/app/`              | 页面、路由、SEO 与全局样式                     |
| `src/components/`       | TSX 规范正文、文件预览、复制与下载交互组件     |
| `src/components/atlas/` | TSX 首页、发现图谱、详情动效与 App Router 转场 |
| `src/lib/`              | TS 内容边界、清单校验与规范数据解析            |
| `src/lib/atlas/`        | TS 品牌映射、动画工具、状态与共享类型          |
| `src/hooks/`            | 多个界面共享的浏览器状态 Hook                  |
| `src/types/`            | 自定义浏览器事件与第三方模块的类型声明         |
| `src/styles/atlas/`     | 原始视觉 CSS、作用域生成样式与项目覆盖样式     |
| `scripts/`              | 内容整理、导入、校验与静态预览                 |
| `content/`              | 品牌目录、规范文件与公开文件清单               |
| `public/brand/`         | Specora Logo、字标与 favicon                   |
| `public/atlas/`         | 静态海报、字体与纹理                           |
| `out/`                  | 可重新生成的部署成品，不是内容源               |

应用源码统一使用严格 TypeScript：React 界面使用 `.tsx`，数据与工具使用 `.ts`。GSAP 负责邮票、标题、图谱与页面转场；Motion 负责规范交互反馈。原生 Node 脚本和工具配置保留 `.mjs`，参考 CSS 继续通过现有作用域编译流程生成。

## 进一步阅读

- [目录结构与维护约定](docs/architecture/project-structure.md)
- [技术栈与存储决策](docs/architecture/tech-stack-and-storage.md)
- [规范包示例](docs/architecture/examples/spec-bundle/manifest.json)
- [视觉接入说明](docs/reference/integration.md)
- [前端清理与 TSX 迁移记录](docs/reference/tsx-migration.md)
- [品牌资产约定](docs/brand-assets.md)

Circular 字形目前以 Helvetica 代替；正式使用前需要补充具备授权的字体文件。

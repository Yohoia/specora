# specora

品牌设计规范网站。现在使用用户提供的 Francobolli 源代码中的山景邮票、纸张纹理、字体与动画：首页切换品牌邮票，发现页拖拽和搜索品牌，详情页通过山景动画进入规范正文，再预览、复制和下载对应文件。

项目使用 Next.js App Router + React + TypeScript；参考站视觉使用原始 CSS、GSAP、Lenis 和本地 Rive 动画。构建时读取项目内容目录，导出静态成品；线上不需要 Node 服务、数据库或文件存储服务。参考代码的来源、对应位置及适配说明见 [视觉接入说明](docs/reference/integration.md)。

## 本地运行

环境：Node.js 24、pnpm 11.25.0。依赖版本由 `pnpm-lock.yaml` 锁定。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

开发地址：`http://127.0.0.1:3000/`。新增或修改规范文件后重启开发服务，让生成的下载文件同步。

```sh
pnpm build
pnpm start
```

成品预览：`http://127.0.0.1:4173/`。`start` 只提供 `out/` 的静态文件；重新构建后可直接刷新预览。

## 内容如何保存

```text
content/systems/<集合 slug>/
  system.json                        分类、当前版本和公开白名单
  versions/<唯一提取 ID>/
    manifest.json                    来源、摘要、文件属性、SHA-256
    DESIGN.md                        规范正文
    theme.css                        可选样式文件
    tokens.json                      可选设计变量
    evidence/                        可选私有证据
```

每次提取新建版本，不覆盖旧目录。构建只发布 `published_versions` 中的版本，主文档必须公开；私有文件和未发布草稿不进入网站、下载或 ZIP。线上更新需要重新构建并部署 `out/`。

操作步骤、导入命令与回滚见 [内容维护](docs/content-workflow.md)。当前六个品牌是从原型迁移的演示规范，并非品牌官方规范或真实 skill 提取结果。包含多个演示版本，用于验证历史页。Circular 字形暂用 Helvetica；使用该字体前需补充有授权的字体文件。

## 已实现的页面与交互

- 首页：恢复 Good design, made reusable. 与原品牌口号，展示 Specora 的用途及规范库入口；保留参考站的入场、邮票轮播和五层页面转场，支持方向键切换。
- 发现页：可拖拽、带惯性和循环的邮票网格；搜索品牌、分类、风格与字体，键盘 `/` 聚焦搜索，空结果恢复。
- 独立详情：连续 HTML 文章、色值与间距复制、按钮样式示例、章节定位。
- 右侧文件：构建时 Shiki 高亮、键盘标签切换、完整原文复制、原文件下载、公开整包 ZIP。
- 历史版本：当前与历史页面都可直接访问；通过顶部 All brands 回到发现页时保留搜索条件。
- 导航：左侧为用户提供的 Logo 和 Specora 英文标识，右侧为 All brands；参考站创作者署名保存在 `docs/reference/source-assets.md`。
- 桌面／手机适配与减少动态效果偏好。复制权限未开放时提供手动复制区域。

## 检查与部署

```sh
pnpm content:check
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

浏览器测试针对静态成品，先执行 `pnpm build`，测试会自动启动预览；已运行的 4173 服务应为本项目成品。

上线前将真实网站地址填入 `.env.local` 的 `SITE_URL`。未设置时页面使用 `noindex`，不生成虚假的生产站点链接。国内服务器部署方案见 [部署说明](docs/deployment.md)。

## 项目入口

| 目录 | 内容 |
| --- | --- |
| `src/app/` | 页面、路由、SEO 与全局样式 |
| `src/components/` | 图谱、文档呈现、文件和交互组件 |
| `src/reference/` | 参考站的布局、原始样式、动画与路由适配 |
| `src/lib/` | 内容边界、清单验证、Markdown 分章 |
| `scripts/` | 规范整理、导入与静态预览 |
| `content/` | 原始规范与版本信息 |
| `public/brand/` | 用户提供的正式 Logo、字标、图形与 favicon |
| `public/reference/` | 原始插画、字体、纹理、Rive 与 WASM |
| `out/` | 构建生成的部署成品，不是内容源 |
| `design/round-03/` | 保留的旧 Alpine 原型 |
| `design/implementation/` | 正式页面验证与视觉证据 |

技术决策见 [技术栈与存储](docs/architecture/tech-stack-and-storage.md)，文件格式见 [规范包示例](docs/architecture/examples/spec-bundle/manifest.json)。

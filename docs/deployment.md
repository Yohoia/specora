# 静态构建与部署

更新：2026-10-15。开发和构建需要 Node.js 24、pnpm 11.25.0；部署成品为 Next.js 静态导出的完整 `out/`。

## 构建产物

| 路径                                       | 生成方式                               | 维护方式                                   |
| ------------------------------------------ | -------------------------------------- | ------------------------------------------ |
| `.next/`                                   | `next dev`、`next build`               | Next 缓存、类型与内部构建结果              |
| `out/`                                     | `pnpm build` 中的静态导出              | HTML、客户端代码、样式和公开资源的部署成品 |
| `public/downloads/`                        | `pnpm dev` / `pnpm build` 前的内容脚本 | 按 manifest 生成的公开源文件、清单和 ZIP   |
| `public/.downloads-*`、`content/.import-*` | 生成或导入过程中的暂存                 | 脚本完成后清理，失败时按恢复规则处理       |
| `src/styles/atlas/generated.css`           | `pnpm atlas:css`，开发和构建也自动执行 | 随仓库保留，用于对照原始与作用域样式       |

`.next/`、`out/`、下载副本和暂存目录已被 Git 忽略。需要时可以删除并重新生成；`pnpm start` 依赖已有 `out/`，删除后先重新构建。当前没有独立搜索索引文件。

## 构建与成品预览

在根目录 `.env.local` 设置实际公开地址，例如：

```dotenv
SITE_URL=https://example.com
```

然后执行：

```sh
pnpm install --frozen-lockfile
pnpm content:check
pnpm build
pnpm start
```

默认预览地址为 `http://127.0.0.1:4173/`；本地预览端口可用环境变量 `PORT` 调整。`pnpm start` 运行 `scripts/serve.mjs`，只提供已生成的 `out/`；无需在生产环境运行这个本地检查服务。

品牌源文件、Poster 或 `SITE_URL` 更新后，重新构建并发布整份成品。活动内容为空或目录不存在时，网站保留首页空状态；导出收尾脚本删除内部保留占位路由。

## 首屏资源准备

开发和生产构建先运行 `scripts/prepare-display-assets.mjs`，从保留的 PNG／JPG 原图生成较小 WebP。Sharp 版本在开发依赖与锁文件中固定；Flow 的安装与 `pnpm build` 命令会自动处理，无需另外上传原图或手工转换。

同一脚本从 `public/brand/symbol.png` 裁掉透明留白，生成包含 16、32、48、64、128、256px 图层的 favicon，并同步 `src/app/favicon.ico` 与 `public/brand/favicon.ico`。浏览器实际使用 App Router 的前一份文件；更换品牌标志时修改 PNG 源图再运行 `pnpm assets:display`。

首页 HTML 直接提供可读入场标题；图片加载成功与否不再决定动画是否开始。仅首张海报占用海报预加载预算；字体预加载只包含两份 Atlas 界面 WOFF2，其余本地预览字体按使用下载。性能验证与限制见 [首屏优化记录](architecture/performance-2026-10-15.md)。

## robots、sitemap 与 SITE_URL

这些设置在构建时写入静态输出；修改生产服务器环境变量不会改变已经生成的文件。

| 输入              | 页面 robots metadata  | `/robots.txt`                | `/sitemap.xml`                           |
| ----------------- | --------------------- | ---------------------------- | ---------------------------------------- |
| 未设置 `SITE_URL` | `noindex`、`nofollow` | 对所有爬虫禁止抓取 `/`       | 空站点地图                               |
| 已设置 `SITE_URL` | 允许索引与跟随        | 允许抓取，并声明站点地图地址 | 使用该地址生成首页和各品牌详情的完整 URL |

`src/app/robots.ts` 和 `src/app/sitemap.ts` 是 Next.js 的标准 metadata 入口，发布文件是 `robots.txt` 和 `sitemap.xml`。站点地图中的品牌更新时间来自 manifest 的提取时间；当前清单不包含独立 `/discover/` 条目。

## 静态托管与缓存

Nginx 或其他静态托管服务应指向完整 `out/`。采用目录式路由，例如 `/systems/figma/index.html` 对应 `/systems/figma/`。Nginx 可使用 `try_files $uri $uri/ =404`；未匹配的路径返回 404，不重写成首页。

| 文件                              | 缓存原则                                     |
| --------------------------------- | -------------------------------------------- |
| HTML、`robots.txt`、`sitemap.xml` | 发布后检查更新                               |
| `/downloads/`                     | 地址随内容更新，检查更新，避免使用不可变缓存 |
| 未带内容哈希的 Poster 与品牌图片  | 更换同名图片时检查更新                       |
| 带内容哈希的 `_next/static/`      | 可长期缓存                                   |

将成品上传至独立发布目录，检查首页、发现页、四个品牌详情、Poster、下载文件和 metadata 后再切换线上目录。内容与前端文件整批发布，保留上一份成品及已打开页面可能仍需使用的旧 JS / CSS。

## 回退与环境记录

回退可以切换到上一份完整部署成品，或从对应 Git 提交重新构建。源代码、`content/systems/`、`public/` 中的源资源及锁文件才是重建输入；项目外的提取原件由维护者另行备份。

仓库提供静态部署原则，没有 Dockerfile、独立 Nginx 模板、域名注册或服务器配置状态记录。实际域名、HTTPS、发布位置和备份位置应记录在部署环境中。

内容导入、清单更新和生成文件的公开边界见 [内容维护](content-workflow.md)。

## Specora 生产环境

更新：2026-10-15。Specora 的生产地址为 `https://specora.yohoia.cn`，DNS 解析到 Alibaba Cloud ECS `120.55.101.233`。

服务器使用独立的 Nginx 配置 `deploy/specora.nginx.conf`，部署根目录为 `/var/www/specora`，与现有 Astro Blog 和 PageHush 隔离。静态成品通过 `deploy/package-static.sh` 打包，服务器端使用 `deploy/server-deploy.sh` 解包、校验并原子切换 `/var/www/specora/current`。

GitHub 到生产环境的自动发布路径：

```text
GitHub push
  → GitHub Actions mirror 到 Codeup
  → Codeup push 触发云效 Flow
  → Flow 构建并打包 out/
  → VMDeploy 上传到 ECS 并原子切换 current
```

GitHub Actions 需要在仓库 secret `CODEUP_SSH_KEY` 中保存具有 Codeup 推送权限的 SSH 私钥。云效 Flow 的 YAML 模板和需要替换的服务连接 / 主机组 ID 见 `deploy/flow/README.md`。Flow 必须使用 `SITE_URL=https://specora.yohoia.cn` 构建，确保 robots 与 sitemap 使用生产域名。

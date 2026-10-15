# specora 静态部署

构建环境需要 Node.js 24 与 pnpm 11.25.0。生产环境只需 Nginx 读取 `out/`，无需运行 Next.js 服务、数据库或 OSS。

## 构建

在项目根目录的 `.env.local` 中设置真实域名，例如 `SITE_URL=https://你的域名`，再执行：

```sh
pnpm install --frozen-lockfile
pnpm content:check
pnpm build
```

域名仅用于站点地图与索引设置；当前项目没有注册域名或配置服务器。未设置时保持不索引。原内容目录不会直接部署，只有导出的 `out/` 公开。

## Nginx

将整个 `out/` 上传到独立 release 目录，先检查可用，再切换线上目录。Nginx 配置 `root` 指向实际发布位置即可。目录式路由通过 `try_files $uri $uri/ =404` 查找，不将任意路径重写成首页。

HTML 和 `/downloads/` 每次检查更新；带哈希的 `_next/static/` 可以长期缓存。品牌下载地址会随内容更新，不配置为不可变缓存。切换版本时保留上一份发布目录，并保留旧 JS/CSS 资源，供已打开的页面继续使用。内容与前端文件应整批部署，避免不同构建混用。

HTTPS、真实域名、大陆备案与服务器访问权限按实际部署环境配置。本文提供静态托管配置原则；当前仓库不包含独立 Nginx 模板或 Dockerfile。

## 本地成品预览

```sh
pnpm build
pnpm start
```

地址 `http://127.0.0.1:4173/`。这个轻量服务用于本地检查，生产部署使用 Nginx。

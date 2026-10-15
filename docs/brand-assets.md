# 品牌资产约定

更新：2026-10-15。产品名称使用 Specora，页面可访问名称与代码中沿用 `specora`；图片中的 SPECORA 字形按原图保留。

## 文件与使用位置

| 文件                        | 尺寸 / 格式   | 当前用途                                         |
| --------------------------- | ------------- | ------------------------------------------------ |
| `public/brand/full.png`     | 2172×724 PNG  | 页头 Logo 源图，供生成显示文件                  |
| `public/brand/wordmark.png` | 1709×409 PNG  | 独立字标源图                                    |
| `public/brand/symbol.png`   | 1024×1024 PNG | 独立图形源图                                    |
| `public/brand/favicon.ico`  | ICO           | 品牌源资源中的浏览器图标副本                     |
| `src/app/favicon.ico`       | ICO           | Next App Router 实际图标入口，与品牌副本字节一致 |

页头由 [Header](../src/components/atlas/shell/Header.tsx) 使用生成的 `full.webp`，以 3:1 保持比例；桌面宽度 210px、移动端宽度 168px。链接回首页，可访问名称为 `specora 规范库`。

[Brand](../src/components/Brand.tsx) 组合生成的 `symbol.webp` 和 `wordmark.webp`，供 [404 页面](../src/app/not-found.tsx) 使用。应用无需仓库根目录 `logo/`。

## 显示文件生成

`pnpm assets:display` 使用 Sharp 从原图生成 `full.webp`（480px 宽）、`wordmark.webp`（360px 宽）、`symbol.webp`（120px 宽），以及 `public/atlas/images/{paper,shadows}.webp`（最多 768px 宽）。五份显示图合计约 74 KB，原图保持不变。

`pnpm dev` 和 `pnpm build` 自动执行该步骤，Flow 继续使用原构建命令即可。修改原图后重新生成显示文件；不要手工编辑派生 WebP。页头保持较高请求优先级；404 标识与纸纹／阴影使用较低优先级。

## 品牌标识、Poster 与样式

站点 Logo 存放于 `public/brand/`。各品牌 Poster 独立位于 `public/atlas/posters/<slug>.webp`，由品牌元数据引用；它们不进入规范 ZIP，维护方式见 [内容维护](content-workflow.md)。

网站的纸纹、邮票、字体和动画视觉使用当前 Atlas 资源与样式；`--brand-blue` 仍用于全局控件。字体与品牌字体样本的关系见 [字体来源](../src/fonts/SOURCES.md)。

历史视觉截图和闲置素材归档已清理。设计过程保留为 [首页品牌记录](reference/home-brand-design.md) 等历史文字，当前文件范围以仓库资源和 [项目结构](architecture/project-structure.md) 为准。

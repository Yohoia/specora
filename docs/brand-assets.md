# 品牌资产约定

更新：2026-10-15。产品名称使用 Specora，页面可访问名称与代码中沿用 `specora`；图片中的 SPECORA 字形按原图保留。

## 文件与使用位置

| 文件                        | 尺寸 / 格式   | 当前用途                                         |
| --------------------------- | ------------- | ------------------------------------------------ |
| `public/brand/full.png`     | 2172×724 PNG  | 首页、发现页和品牌详情的页头 Logo                |
| `public/brand/wordmark.png` | 1709×409 PNG  | 404 通用品牌组件的独立字标                       |
| `public/brand/symbol.png`   | 1024×1024 PNG | 404 通用品牌组件的独立图形                       |
| `public/brand/favicon.ico`  | ICO           | 品牌源资源中的浏览器图标副本                     |
| `src/app/favicon.ico`       | ICO           | Next App Router 实际图标入口，与品牌副本字节一致 |

页头由 [Header](../src/components/atlas/shell/Header.tsx) 使用 `full.png`，以 3:1 保持比例；桌面宽度 210px、移动端宽度 168px。链接回首页，可访问名称为 `specora 规范库`。

[Brand](../src/components/Brand.tsx) 组合 symbol 和 wordmark，供 [404 页面](../src/app/not-found.tsx) 使用。应用无需仓库根目录 `logo/`。

## 品牌标识、Poster 与样式

站点 Logo 存放于 `public/brand/`。各品牌 Poster 独立位于 `public/atlas/posters/<slug>.png`，由品牌元数据引用；它们不进入规范 ZIP，维护方式见 [内容维护](content-workflow.md)。

网站的纸纹、邮票、字体和动画视觉使用当前 Atlas 资源与样式；`--brand-blue` 仍用于全局控件。字体与品牌字体样本的关系见 [字体来源](../src/fonts/SOURCES.md)。

历史视觉截图和闲置素材归档已清理。设计过程保留为 [首页品牌记录](reference/home-brand-design.md) 等历史文字，当前文件范围以仓库资源和 [项目结构](architecture/project-structure.md) 为准。

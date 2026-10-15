# 字体来源与加载

更新：2026-10-15。本文区分应用实际加载的字体与品牌规范中记录的字体；品牌名称出现在 Tokens 中不会自动下载或提供对应字体文件。

## 应用本地字体

[src/app/layout.tsx](../app/layout.tsx) 使用 `next/font/local` 加载下列仓库文件：

| 文件                | 字体与字重         | CSS 变量         |
| ------------------- | ------------------ | ---------------- |
| `manrope-400.ttf`   | Manrope 400        | `--font-manrope` |
| `manrope-500.ttf`   | Manrope 500        | `--font-manrope` |
| `manrope-600.ttf`   | Manrope 600        | `--font-manrope` |
| `inter-regular.ttf` | Inter 常规字重样本 | `--font-inter`   |
| `geist-regular.ttf` | Geist 常规字重样本 | `--font-geist`   |

这些 `next/font/local` 配置使用 `preload: false`，浏览器在页面实际使用对应 CSS 字体时下载；首页不再提前下载这五份主要供规范预览使用的 TTF。

当前没有加载 Manrope 700 文件。Inter、Geist 的原始下载地址未在现有来源记录中登记；替换或补充字体时应补齐来源和许可记录。

Manrope 的原下载记录来自 Google Fonts：

- [400 源文件](https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk79FO_F.ttf)
- [500 源文件](https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk7PFO_F.ttf)
- [600 源文件](https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk4jE-_F.ttf)

这些地址用于来源记录；浏览器从构建后的网站加载字体，不运行 Google Fonts 下载。

## 中文字体与邮票字体

Noto Serif SC 400 通过 `@fontsource/noto-serif-sc/400.css` 引入，Fontsource 包按 Unicode 范围提供本地 WOFF2 分片。包版本由锁文件固定；来源为 [Fontsource Noto Serif SC](https://fontsource.org/fonts/noto-serif-sc)，包内 `LICENSE` 保存许可文本。

PP Neue Montreal 700 与 Cenzo Flare 900 保存在 `public/atlas/fonts/`，由 `src/styles/atlas/generated.css` 的 `@font-face` 加载。原始 CSS、字体族名称、哈希文件名和变量类名存在对应关系，修改时同步生成流程及根布局的两个预加载地址。根布局只提前请求这两份实际用于 Atlas 界面的 WOFF2；使用 `crossOrigin="anonymous"` 以复用字体加载请求。来源记录见 [参考素材](../../docs/reference/source-assets.md)。

`src/fonts/` 服务于 `next/font/local`，`public/atlas/fonts/` 服务于 CSS URL；两者是不同的加载入口。

## 品牌字体预览与后备字体

四个活动品牌的字体名称、字重和尺寸来自导入 Tokens；六个演示品牌仅用于测试。页面展示字体名称不等同于当前站点实际托管全部品牌字体。

[SpecReferencePanel](../components/spec/SpecReferencePanel.tsx) 对 Inter、Geist、Manrope 使用已配置的本地 CSS 变量；其他字体使用记录中的字体族名，并以 Helvetica、sans-serif 后备。若访问者设备没有该字体、网站也未提供文件，浏览器使用后备字体。

本地只有常规字重的样本不代表提供该字体的全部字重；浏览器可能合成其他字重。品牌 Tokens 和下载文件保留提取记录，不因预览后备字体而重写。

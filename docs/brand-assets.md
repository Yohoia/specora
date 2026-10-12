# Specora 品牌资产约定

更新：2026-10-12。使用用户新提供的 `public/brand/` 资产，原图保持原样。

产品名称、页面标题与代码标识为 specora；图像里的 SPECORA 大写字形使用原始图片。

| 文件 | 尺寸 / 格式 | 用途 |
| --- | --- | --- |
| `full.png` | 2172×724 PNG | 当前站点页头，包含图形与英文名的完整组合 |
| `wordmark.png` | 1709×409 PNG | 单独英文名 |
| `symbol.png` | 1024×1024 PNG | 单独图形标志，原图含较大透明留白 |
| `favicon.ico` | ICO | 浏览器标签图标 |

三个 PNG 均已实际查看。页头直接引用 `full.png`，以 3:1 保持图片比例；桌面 210×70，移动端 168×56。这样保留设计者安排的图形与字标关系。Logo 链接回首页，可访问名称为 specora 规范库。

App Router 使用 `src/app/favicon.ico`，与 `public/brand/favicon.ico` 字节一致；原来的独立 PNG 图标入口由此次提供的正式 favicon 替换。

旧图库组件的交互蓝色仍保存在 `--brand-blue` 中；当前参考站界面的配色与山景轮播沿用参考素材。历史原型和截图保留作为当时的验证记录。

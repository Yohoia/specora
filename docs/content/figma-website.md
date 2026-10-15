# Figma 文件整理

来源：本机桌面 `figma/`，提取时间取自原始 `design.json` 的 `generatedAt`。网站使用的文件均逐字节保留，桌面原件未修改；非运行资料不再保存在项目中。仅调整文件名和目录位置，并补充项目必需的品牌元数据与文件清单。

| 桌面原文件           | 项目位置                                 | 用途                                                             |
| -------------------- | ---------------------------------------- | ---------------------------------------------------------------- |
| `DESIGN.md`          | `DESIGN.md`                              | 完整规范与 Markdown Extended                                     |
| `DESIGN.compact.md`  | `DESIGN.compact.md`                      | 直接用于 Markdown Compact，不重新生成                            |
| `design-tokens.json` | `tokens.json`                            | 保留完整 `$value` 格式、扩展字段与提取依据，作为 Tokens 原始导出 |
| `tokens.css`         | `theme.css`                              | CSS Variables 原始文件                                           |
| `tailwind.css`       | `tailwind.css`                           | 直接用于 Tailwind v4 原始导出                                    |
| `figma.png`          | `public/atlas/posters/figma-website.png` | 首页卡片、图谱及详情 Poster                                      |
| `design.json`        | 不导入项目，桌面原件保留                 | 结构化原始提取记录，不参与渲染                                   |
| `preview.html`       | 不导入项目，桌面原件保留                 | 独立 HTML 预览，不参与渲染                                       |

新增的 `system.json` 保存品牌、来源、分类、排序与配图配置；`manifest.json` 保存来源摘要、主文档路径、文件属性与校验值。提取 ID 只用于记录本次资料来源，不参与路由。

除 `public/` 条目及不导入项目的文件外，表内位置均相对 `content/systems/figma-website/`。品牌目录只保存网站使用的文件；原始提取记录与独立 HTML 预览不参与页面渲染，项目内归档已按要求清理，不再设置 `evidence/` 子目录。

详情地址：`/systems/figma-website/`。公开下载位于 `/downloads/figma-website/`；HTML 预览不嵌入主站。

## 读取规则

提取器的完整 Tokens 保留为源文件，仅在构建设计预览时适配它的 `color`、`font`、`typography`、`spacing`、`radius` 和 `shadow` 分组。支持透明色、可变字重、负间距、百分比圆角和阴影。字体层级与使用原则读取原 Markdown 的 `Tokens — Typography` 及 `Do's and Don'ts` 章节。

完整 Tokens 文件超过 1 MB，构建端允许读取最多 5 MB 的 Tokens 文本。超过 100,000 字符的代码使用转义后的纯文本预览，避免为提取依据生成大量高亮节点；复制和下载仍保留完整内容。仅 DESIGN.md 提供 Compact / Extended 切换；Tokens、CSS 和 Tailwind 只读取完整源文件，不生成 Compact 内容。

Poster 独立存放在 `public/atlas/posters/figma-website.png`，由 `system.json.artwork.image` 通过 `/atlas/posters/figma-website.png` 引用，不属于规范文件清单或下载 ZIP。Poster 颜色用于卡片背景及文字，设计规范预览继续使用实际 Tokens 中的品牌参数。

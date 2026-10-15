# Linear、Duolingo 与 Notion 文件整理

更新：2026-10-15。本文记录导入时的文件映射和当前仓库路径；项目外的桌面原件不由仓库管理。日常编辑、校验和可选文件回退规则以 [内容维护](../content-workflow.md) 为准。

三个网站沿用 Figma 的内容结构，每个网站只有一份活动内容。导入时未修改桌面原件，规范导出和 Poster 均逐字节复制。

| 网站     | 规范目录                    | 独立 Poster                         | 原始资料状态                       |
| -------- | --------------------------- | ----------------------------------- | ---------------------------------- |
| Linear   | `content/systems/linear/`   | `public/atlas/posters/linear.png`   | 项目内归档已清理，原件由维护者管理 |
| Duolingo | `content/systems/duolingo/` | `public/atlas/posters/duolingo.png` | 项目内归档已清理，原件由维护者管理 |
| Notion   | `content/systems/notion/`   | `public/atlas/posters/notion.png`   | 项目内归档已清理，原件由维护者管理 |

品牌目录中的对应关系：

| 桌面原文件           | 项目文件            |
| -------------------- | ------------------- |
| `DESIGN.md`          | `DESIGN.md`         |
| `DESIGN.compact.md`  | `DESIGN.compact.md` |
| `design-tokens.json` | `tokens.json`       |
| `tokens.css`         | `theme.css`         |
| `tailwind.css`       | `tailwind.css`      |

额外补充 `system.json` 与 `manifest.json`。品牌名称、网址、提取时间、介绍和字体摘要取自原始数据；项目文件清单根据实际文件重新计算字节数与 SHA-256。

`design.json`、`preview.html`、`evidence/`、`incoming/`、提取计划、原导出清单和验证记录等非运行文件不纳入项目，已有项目内归档已清理。项目外原件由维护者管理，活动数据使用 `design.json` 对应的最终导出。

只保留 `DESIGN.compact.md` 作为精简文件；多余的 Tokens、CSS 和 Tailwind Compact 文件不纳入项目，不进入规范目录、下载或 ZIP。页面仅在 DESIGN.md 下提供 Compact / Extended 切换，其他格式读取单一完整源文件，不生成 Compact 内容。Poster 通过 `/atlas/posters/<slug>.png` 引用，不属于规范包。

详情地址分别为 `/systems/linear/`、`/systems/duolingo/`、`/systems/notion/`。

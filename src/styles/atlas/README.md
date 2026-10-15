# Atlas 样式

更新：2026-10-15。

这里是正在运行的邮票视觉样式，根布局依次加载全局样式、`generated.css` 和 `overrides.css`。

- `source.css`：从参考站保留的原始 CSS，作为可追溯的生成输入。
- `generated.css`：由脚本添加 `.lessinia-site` 作用域、隔离规范正文并将字体地址转换为 `/atlas/fonts/`。不要手动编辑。
- `overrides.css`：Specora 的布局、品牌、搜索及转场修正，日常视觉调整写在这里。

运行 `pnpm atlas:css` 重新生成样式；`pnpm dev` 和 `pnpm build` 会自动执行。生成逻辑位于 `scripts/prepare-atlas-css.mjs`。保持既有加载顺序与动画选择器。

规范详情的专属样式与组件相邻，位于 `src/components/spec/*.module.css`；它们使用 CSS Module 隔离类名。这里的 `overrides.css` 负责跨页面视觉布局，`src/app/globals.css` 负责站点全局样式。加载顺序以根布局为准。

`source.css` 与 `generated.css` 均随仓库保留，便于来源对照；`.next/`、`out/` 是可重建输出，不能作为源样式维护。目录归属见 [项目结构](../../../docs/architecture/project-structure.md)。

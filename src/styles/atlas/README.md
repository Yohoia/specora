# Atlas 样式

这里是正在运行的邮票视觉样式，根布局依次加载全局样式、`generated.css` 和 `overrides.css`。

- `source.css`：从参考站保留的原始 CSS，作为可追溯的生成输入。
- `generated.css`：由脚本添加 `.lessinia-site` 作用域、隔离规范正文并将字体地址转换为 `/atlas/fonts/`。不要手动编辑。
- `overrides.css`：Specora 的布局、品牌、搜索及转场修正，日常视觉调整写在这里。

运行 `pnpm atlas:css` 重新生成样式；`pnpm dev` 和 `pnpm build` 会自动执行。生成逻辑位于 `scripts/prepare-atlas-css.mjs`。保持既有加载顺序与动画选择器。

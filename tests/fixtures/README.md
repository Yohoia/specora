# 测试示例数据

更新：2026-10-15。`systems/` 保存 `linear`、`notion`、`stripe`、`aesop`、`vercel`、`spotify` 六个演示品牌，专供内容、组件、浏览器与开发 hydration 测试。它们与正式网站的四个导入品牌分开维护。

## 数据与协议

示例目录使用品牌简称，目录名、system 和 manifest 的 slug 一致。规范正文、CSS 和 Tokens 保留演示内容；身份元数据已跟随目录更名同步。

示例通常包含 `system.json`、`manifest.json`、`DESIGN.md`、`tokens.json`、`theme.css`，以及用于公开过滤检查的私有 `evidence/notes.txt`。简化 Tokens、缺失 Compact / Tailwind 源文件时的生成路径也是测试覆盖范围；正式品牌使用完整导出文件。

示例文件仍按 manifest 校验字节数与 SHA-256。修改正文、CSS、Tokens 或私有附件时同步清单；维护说明文件不参与规范文件哈希。

## 测试入口

- 单元与内容测试通过 `content-root.ts` 或 mock 显式选择本目录，Node 文件读取使用 `src/lib/content/node.ts`。
- `pnpm test:e2e` 使用 `preview.mjs`，在系统临时目录复制源码、资源和示例数据，单独构建并在 4173 端口启动静态站点；测试结束后清理临时工作区。正常的 `content/systems/`、`public/downloads/` 和 `out/` 不被替换。
- `pnpm test:hydration` 使用独立临时工作区和空闲端口，验证单品牌详情滚动、正常与减少动画设置下的开发初始化，不停止当前开发服务。

正式网站只读取 `content/systems/` 中的 Figma、Linear、Duolingo、Notion。测试中出现的六品牌数量、调色板和示例文案不代表正式站点。`src/lib/atlas/data/posters.ts` 和公开 Atlas 资源同时供正式站点与测试使用。

当前检查命令见 [README](../../README.md#质量检查)，文件协议见 [内容维护](../../docs/content-workflow.md)。

`ReviewProbe.tsx` 只由浏览器测试脚本复制到临时项目的 `/review-probe/`，用于实际 React 挂载、重新渲染、卸载时的防抖与 Header 动画资源验证。该路由不写入正式 `src/app`，不进入真实网站的构建成品。

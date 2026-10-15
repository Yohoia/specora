# 测试示例数据

`systems/` 保存从网站内容目录移出的六个演示品牌，仅供单元、浏览器和初始化测试使用。文件保持原有内容，目录结构与正式品牌目录一致。

- 正式网站只读取 `content/systems/`，该目录当前包含 Figma、Linear、Duolingo 和 Notion 四个品牌。
- 单元测试显式指定此处的内容目录；详情组件测试使用同一份示例。
- Playwright 通过 `preview.mjs` 在临时目录构建示例站点，退出后清理，不改动正式内容和 `out/`。
- 需要正式发布某份内容时，先整理对应品牌文件，再放入 `content/systems/<slug>/` 并重新构建。

`src/lib/atlas/data/posters.ts` 和 `public/atlas/` 是共享海报展示资源，保留供后续卡片使用。内容为空时不会生成卡片。

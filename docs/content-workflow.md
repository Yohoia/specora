# 内容目录与维护

更新：2026-10-16。每个品牌维护一份内容，直接放在 `content/systems/<slug>/`，详情地址为 `/systems/<slug>/`。当前活动品牌为 `figma`、`linear`、`duolingo`、`notion`。

## 目录结构

当前四个活动品牌均包含以下七份文件：

```text
content/systems/linear/
├── system.json
├── manifest.json
├── DESIGN.md
├── DESIGN.compact.md
├── tokens.json
├── theme.css
└── tailwind.css
```

Poster 独立位于 `public/atlas/posters/linear.png`。导入来源映射见 [Figma](content/figma.md) 与 [其他三个品牌](content/imported-websites.md)。六个演示品牌保存在 `tests/fixtures/systems/`，只用于测试。

## 文件职责与必需性

| 文件                | 当前详情是否必需             | 用途与缺失时的行为                                            |
| ------------------- | ---------------------------- | ------------------------------------------------------------- |
| `system.json`       | 是                           | 品牌 slug、名称、来源、分类、排序、可选 Poster 与 Logo 配置   |
| `manifest.json`     | 是                           | 品牌身份、来源记录、摘要、主文档、公开属性及文件校验值        |
| `DESIGN.md`         | 是，当前品牌均使用此主文件名 | 文件面板 Extended 原文，部分预览数据也从中提取                |
| `tokens.json`       | 是                           | 色彩、字体、间距、圆角和阴影；Tokens 原文件与生成格式的输入   |
| `theme.css`         | 是                           | CSS Variables 原文的查看、复制与下载                          |
| `DESIGN.compact.md` | 可选，四个活动品牌均提供     | 优先使用原文件；缺失时由 Markdown 与 Tokens 生成 Compact 内容 |
| `tailwind.css`      | 可选，四个活动品牌均提供     | 优先使用原文件；缺失时由 Tokens 生成 Tailwind v4 内容         |

正文、Tokens、CSS 等源文件必须列入 manifest 并标记为公开，才能被详情页面读取。`system.json` 与 `manifest.json` 是元数据，不作为普通附件列入清单。最小协议示例见 [规范包](architecture/examples/spec-bundle/manifest.json)。

只有 DESIGN.md 提供 Compact / Extended 切换；Tokens、CSS 和 Tailwind 使用完整文件。缺失的 Compact 和 Tailwind 在构建页面时生成，不写回源目录，也不自动进入 ZIP。

品牌目录采用简称，目录名与 `system.json.slug`、`manifest.json.system.slug` 一致。清单内品牌身份字段必须与 `system.json` 对应。`schema_version` 表示文件协议，`extraction` 保存提取来源；来源 run ID 不参与路由。内容目录不存在时按空列表处理，无需占位文件。

## 详情页面如何读取

Next 服务端从 [content/server.ts](../src/lib/content/server.ts) 进入，文件读取和完整性校验在 [content/node.ts](../src/lib/content/node.ts)。脚本、普通 Node 测试直接使用 Node 入口，共享结构在 [content/schema.ts](../src/lib/content/schema.ts)。

[SpecPage](../src/components/spec/SpecPage.tsx) 读取源文件、构建设计预览和代码高亮，将结果传给客户端预览与文件工作区。四个品牌共用这一套组件；浏览器接收构建数据和公开下载地址。

| 预览内容           | 数据来源                                      |
| ------------------ | --------------------------------------------- |
| 品牌介绍与来源链接 | `system.json`、manifest 摘要                  |
| Color Palette      | Tokens 色彩                                   |
| Typography         | Tokens 字体与字重，以及 Markdown 的字体层级表 |
| Spacing & Shape    | Tokens 间距、圆角与可选阴影                   |
| Guidelines         | Markdown 的使用原则列表                       |
| 文件面板           | 完整源文件或缺失可选文件时生成的内容          |

Markdown 通过 unified、remark-parse、remark-gfm 解析；详情使用结构化设计预览和源码面板，当前没有独立的 Markdown 正文 HTML 阅读组件。

字体层级读取二级标题 `字体`、`字体与层级`、`Typography`、`Type` 或 `Tokens — Typography` 下的第一张表格。表头接受“层级 / 用途 / Role / Level”“字号 / Size / Font Size”“字重 / Weight / Font Weight”；字号使用 `32px` 形式，字重使用正数。可选“字族 / 字体 / Family / Font Family”列决定每行样本的字体，缺失或留空时使用 Tokens 主字体；Figma 内部字体名按 Tokens 相同规则适配。Fonts 中的 Sizes 按字族归集并去重。

使用原则读取二级标题 `使用原则`、`Guidelines`、`Usage Principles` 或 `Do's and Don'ts` 下的列表。可用三级标题 `Do`、`Don't`、`Do not`、`避免`、`禁忌` 分组；没有分组时，以“不要 / 避免 / 禁止 / Do not / Don't / Never”开头的条目归入避免事项。

提取器的 `$value` Tokens 分组只在预览中适配，源文件保持原文；兼容测试数据使用的简化 Tokens。主文档最多 1,000,000 字节；Tokens 文本读取上限为 5,000,000 字节，其他公开文本为 1,000,000 字节。超过 100,000 字符的代码面板使用转义纯文本，其他代码由 Shiki 高亮。

## Poster

先将品牌图片放到 `public/atlas/posters/<slug>.png`，再配置 `system.json.artwork.image`，例如 `/atlas/posters/figma.png`。也支持 schema 允许的 JPG、JPEG、WebP、AVIF 扩展名。

`artwork.background`、`artwork.foreground` 控制 Poster 视觉颜色；设计预览继续使用真实 Tokens。构建会验证图片存在。未配置 artwork 时使用 `src/lib/atlas/data/posters.ts` 中的共享插画映射。

Poster 不列入规范 manifest，也不进入下载 ZIP。原始提取 JSON、独立 HTML 预览和其他非运行材料由维护者在项目外备份。

## 邮票品牌信息

首页入场、卡片和详情转场共用 `Stamp` 组件：左上角读取 `system.json.name` 并以大写展示，右上角读取 `system.json.logo`，左下角统一为 `DESIGN`。

Logo 存在 `public/atlas/logos/<slug>.svg`（也支持 PNG、WebP），例如 `"logo": "/atlas/logos/linear.svg"`。文件需小于 20,000 字节；配置后缺失会导致内容校验失败。构建时将本地 Logo 编码为 Data URL 随品牌摘要输出，浏览器无需额外请求 Logo。未配置时显示品牌首字母。Logo 与 Poster 一样，不列入规范 manifest 或 ZIP。

四个活动品牌的素材来源见 [品牌 Logo](content/brand-logos.md)。新增品牌时配置上述元数据即可，无需为邮票另建组件。

## 新增与更新

新增或更新品牌前，准备好元数据、manifest、规范文件及清单中的所有附件；使用自定义 Poster 时先将图片放到上述公开位置。导入命令不负责复制外部 Poster。

```sh
pnpm content:import /绝对路径/品牌目录
```

已有品牌需要显式替换：

```sh
pnpm content:import /绝对路径/品牌目录 --replace
```

导入在 `content/.import-*` 暂存，校验后再替换目标，失败时保留或恢复已有内容。校验包含必需公开样式附件的类型、读取大小限制及 Tokens 语义；Tokens 校验与页面使用同一个 `lib/spec/tokens.ts` 解析器，`content:check` 和构建也执行这些检查。哈希正确但无法解析为设计 Tokens 的数据会被拒绝。只复制清单文件和必要元数据。附件路径的首段不能使用 `system.json`、`manifest.json`、`bundle.zip`、`__proto__`，忽略大小写；路径必须为安全相对路径，不允许路径穿越或符号链接。

直接编辑内容时，同步更新 manifest 对应文件的 `byte_size` 与 `sha256`；其值分别是源文件字节数和 SHA-256。完成后执行：

```sh
pnpm content:check
pnpm build
pnpm start
```

开发服务启动和生产构建前会准备下载副本。修改内容后重启开发服务以同步下载；线上更新需要重新构建并整批部署。

## 下载与生成文件

四个活动品牌的公开源文件均列入 manifest，因此下载目录为：

```text
public/downloads/<slug>/
├── DESIGN.md
├── DESIGN.compact.md
├── tokens.json
├── theme.css
├── tailwind.css
├── manifest.json          # 过滤私有附件后的清单
└── bundle.zip             # 公开源文件及过滤后的清单
```

源文件地址为 `/downloads/<slug>/<文件名>`；ZIP 地址为 `/downloads/<slug>/bundle.zip`。ZIP 不包含 `system.json` 或 Poster。若某个可选文件只在页面中生成，页面提供复制和生成下载，源文件目录与 ZIP 只包含清单中真实存在且公开的附件。

每次生成前校验所有品牌，再整体替换下载目录并移除遗留文件。私有条目参与源文件完整性校验，但不进入公开清单、下载目录或 ZIP。发现页直接筛选根布局传入的摘要，不生成独立 `search-index.json`。

`public/downloads/`、`.next/` 与 `out/` 均可重建并已忽略；生成规则、SEO 和部署缓存见 [部署说明](deployment.md)。源文件与下载地址会随内容更新，部署时对 HTML 和下载文件检查更新。

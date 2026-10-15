# 内容目录与维护

每个品牌只维护一份内容，直接放在 `content/systems/<slug>/`。详情地址为 `/systems/<slug>/`。

## 目录结构

```text
content/systems/
└── linear/
    ├── system.json
    ├── manifest.json
    ├── DESIGN.md
    ├── DESIGN.compact.md
    ├── tokens.json
    └── theme.css
```

网站当前包含 Figma、Linear、Duolingo 和 Notion，文件整理见 [Figma 文件整理](content/figma.md) 与 [新增网站整理](content/imported-websites.md)。六个旧演示品牌仅保存在 `tests/fixtures/systems/` 供测试使用。项目内原始提取归档已清理，桌面原件保留；活动品牌目录全部参与构建。

## 当前详情页需要哪些文件

| 文件            | 是否必需                   | 当前用途                                                                             |
| --------------- | -------------------------- | ------------------------------------------------------------------------------------ |
| `system.json`   | 是                         | 品牌名称、slug、来源网址、分类、排序；用于卡片、详情及品牌导航                       |
| `manifest.json` | 是                         | 摘要、标签、字体摘要、主文档位置、文件清单、公开属性、字节数及 SHA-256 校验          |
| `DESIGN.md`     | 是，现有品牌均以它为主文档 | 完整规范正文、字体层级表和使用原则；用于 Markdown 文件预览、复制、下载及部分设计预览 |
| `tokens.json`   | 是                         | 详情预览中的颜色、字体、间距和圆角；也是 Tokens 文件和 Tailwind 输出的数据来源       |
| `theme.css`     | 是                         | CSS 文件的完整内容、复制和原始下载                                                   |

原始提取 JSON、独立预览 HTML 和其他非运行资料不纳入项目，已有项目内归档已清理，桌面原件保留。品牌 Poster 统一放在 `public/atlas/posters/<slug>.png`（其他图片格式使用相应扩展名），不放进品牌规范目录或下载包。

新增正式卡片时在 `content/systems/` 下创建品牌文件夹，目录名与 `system.json.slug` 保持一致。品牌目录使用简称，如 `figma`、`linear`、`duolingo`、`notion`。内容目录不存在时按空列表处理，无需占位文件。

`system.json` 保存品牌身份、来源、分类、排序及 Poster 引用。示例见 `architecture/examples/spec-bundle/system.json`。

`manifest.json` 的 `schema_version` 是文件格式标识，`extraction` 是提取来源记录；两者保留为来源元数据。品牌身份字段必须与 `system.json` 一致。

## DESIGN.md 与详情展示的对应关系

当前页面并非把 Markdown 原样排成整张详情页，而是使用统一组件组合预览和文件面板：

- 品牌介绍取自 `system.json` 和 `manifest.json` 的摘要。
- Color Palette 的颜色取自 `tokens.json`。
- Typography 的字体和字重取自 Tokens；层级名称、字号和字重表取自 Markdown 中的 `## 字体`、`## 字体与层级` 或 `## Typography`。表头使用“层级 / 字号 / 字重”等解析器支持的名称，字号写为 `32px` 等形式。
- Spacing & Shape 的间距和圆角取自 Tokens。
- Guidelines 取自 Markdown 中的 `## 使用原则` 或 `## Guidelines` 下的列表；可用 `### Do`、`### Don't` 分组。以“不要 / 避免 / 禁止 / Do not / Don't / Never”开头的条目会归入避免事项。
- DESIGN.md 文件面板的 Extended 内容保持原文。

仅保留 `DESIGN.compact.md`，用于 Markdown 的 Compact / Extended 切换。Tokens、CSS 和 Tailwind 只维护完整文件，不保存或生成其他 Compact 文件，页面也不显示其详略切换。`tailwind.css` 存在时读取原文件；未提供时由 Tokens 生成完整 Tailwind 内容。

品牌可通过 `system.json.artwork` 配置海报地址（如 `/atlas/posters/figma.png`）及海报颜色；构建会验证静态图片存在。未配置时沿用 `public/atlas/` 与 `src/lib/atlas/data/posters.ts` 的共享插画。纹理和转场配置仍由共享资源提供。

## 新增与更新

新增品牌时，先将 Poster 放入 `public/atlas/posters/`，再在 `system.json.artwork.image` 中填写对应静态地址。品牌内容可以直接复制完整目录，或导入包含 `system.json`、`manifest.json` 和清单文件的目录：

```sh
pnpm content:import /绝对路径/品牌目录
```

更新已有品牌可直接修改其目录，或使用 `--replace` 替换：

```sh
pnpm content:import /绝对路径/品牌目录 --replace
```

导入在临时目录验证内容后再替换目标；校验失败保留原内容。只复制清单声明的文件和必要元数据。文件名为 `system.json`、`manifest.json`、`bundle.zip`、`__proto__` 的首段路径保留给系统使用，不能作为清单附件或目录名，忽略大小写。

本次保留原有完整性校验：修改 DESIGN.md、Tokens、CSS 或其他清单文件后，仍需同步更新 `manifest.json` 中对应文件的 `byte_size` 和 `sha256`。路径必须为安全相对路径，不允许路径穿越或符号链接。

```sh
pnpm content:check
pnpm build
pnpm start
```

开发服务启动和正式构建前会生成下载副本；修改内容后重启开发服务以同步下载。正式网站需重新构建、部署才会更新。

## 生成文件与公开边界

```text
public/downloads/<slug>/
├── DESIGN.md
├── tokens.json
├── theme.css
├── manifest.json          # 过滤私有条目后的清单
└── bundle.zip             # 公开文件及过滤后的清单
```

源文件下载地址为 `/downloads/<slug>/<文件名>`。生成前先验证所有品牌；每次重新生成下载目录，移除遗留文件。只有 `visibility: public` 的文件进入下载目录和 ZIP，私有证据只在源目录参与校验。

`public/downloads/` 与 `out/` 都是可重建产物，不手工维护。下载地址现在会随内容更新，部署时应对 HTML 和 `/downloads/` 检查更新，不使用不可变缓存。内容回退通过 Git 或上一份完整部署成品处理。

# specora 内容维护

用户的提取 skill 继续在本地手动运行。网站负责读取整理后的文件，不执行 skill，也不访问开发者电脑上的线上目录。

## 导入一次提取

1. 整理文件与 `manifest.json`，参考 `architecture/examples/spec-bundle/`。清单必须记录每个文件的实际字节数、SHA-256 和公开属性；主 Markdown 必须公开，清单格式版本为 1。
2. 每次使用新的 `extraction.run_id`，同时作为版本文件夹名。建议 UUID。网站／应用使用独立集合 slug。
3. 导入；默认是未发布草稿：

```sh
pnpm content:import /绝对路径/规范包 --category=效率工具
```

只复制清单列出的文件，校验复制后的内容，然后保存新版本。已有版本 ID 会拒绝导入，不能覆盖。新集合的分类由参数指定；已有集合沿用 `system.json` 中的分类。

文件路径的首段不能是 `manifest.json`、`bundle.zip` 或 `__proto__`（忽略大小写），也不能把这些名称作为目录使用。前两者是生成文件，后者与 ZIP 工具的对象字典冲突；导入、校验和生成均执行同一规则。

4. 决定公开时，编辑 `content/systems/<slug>/system.json`，把新 ID 加入 `published_versions` 并更新 `current_version`。新集合可复制示例 `architecture/examples/system.json`，身份字段必须与 manifest 一致。
5. 校验、本地预览、再部署：

```sh
pnpm content:check
pnpm build
pnpm start
```

浏览 `http://127.0.0.1:4173/`，检查文章、文件标签和下载，再发布成品。草稿没有公开路由；本地预览需要先在本地白名单中选择该版本，确认后再部署。

如果导入时已决定公开，可以直接使用：

```sh
pnpm content:import /绝对路径/新规范包 --category=效率工具 --publish
```

此命令更新本地发布指向，不会自动部署。已经导入的草稿应手动修改白名单，不要使用同一个 ID 再次导入。

## 文件格式与阅读呈现

- 左侧文章与右侧主 Markdown 使用同一份源文件。二级标题形成章节目录，代码块内的标题不会误拆成章节。
- 色彩两列表、标准字体表、间距序列及按钮描述沿用示例格式时，展示为直观样本。其他 Markdown 仍正常阅读；未知 Tokens 格式作为原 JSON 预览，不强制转换。
- 文件标题和排列来自 manifest；没有某种文件，就不出现对应空标签。
- 不大于 1 MB 的 Markdown、CSS、JSON 和其他文本可预览／复制；大附件只下载。主 Markdown 不大于 1 MB。
- 图谱摘要使用 `summary.description/palette/font_families/tags`。可选 `tone` 与 `preview.background/foreground/accent` 用于还原卡片。摘要不是第二份规范正文。
- 组件 CSS 只显示与复制，不注入主站。Markdown 不启用原始 HTML，使用清理后的语法节点渲染。
- 主按钮示例复制完整源 CSS，保留变量定义；没有 `.button-primary` 样式时禁用复制。次按钮明确复制为界面提供的示例样式。文件面板仍逐字复制原文。
- 引用公开附件时使用该版本 `/downloads/<slug>/<id>/<path>` 地址；本地相对图片路径不会自动转换。主站不展示网站截图。

## 公开与私有

`visibility: private` 文件会留在内容源中参与完整性检查，不进入公开资源。ZIP 内的 manifest 已过滤私有文件条目。草稿不参与公开构建。不要把 `content/` 或 `raw-extractions/` 整个复制到 `public/`。

`content:check` 不修改源文件；`build` 从验证后的源生成干净的下载目录、摘要索引、静态页面。每份文件下载保持源文件字节，地址绑定具体版本，不使用覆盖的 `latest`。

## 历史与回滚

历史地址：`/systems/<slug>/versions/<id>/`。单次阅读的正文、复制和下载绑定该 ID。当前详情地址是 `/systems/<slug>/`。

内容回滚：把 `current_version` 改为仍在公开白名单中的旧 ID，再构建、发布。部署回滚可直接切回上一份完整 `out/`。移出白名单后相应历史路由与文件不再生成，旧链接会失效；正常维护保留已公开版本。

## 备份

将源代码与文本规范保存在 Git 仓库，并通过私有远端备份。当前项目已初始化 Git，配置了 `origin`；实际同步状态需要在备份时检查。原始提取包另行备份在 `raw-extractions/` 或独立备份位置，该目录默认忽略。自动生成的 `public/downloads/` 与 `out/` 可以重建，不作为唯一备份。

当前样例清单中的 `skill.name` 为 `prototype-sample`，便于识别演示内容；接入实际规范时替换来源、提取器版本和原文件，不冒充品牌官方资料。

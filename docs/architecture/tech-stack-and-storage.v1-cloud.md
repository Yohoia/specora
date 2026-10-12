> 历史备选方案：完整云端导入与数据库架构。当前首版推荐方案已改为项目内容文件夹与静态生成，请以 `tech-stack-and-storage.md` 为准。

# specora：历史云端技术栈与存储备选

日期：2026-10-10。阶段：实施前的架构决策，尚未创建云资源或接入正式数据。

已确认：面向中国大陆用户；提取 skill 在本地手动运行，完成后上传规范包。首版按个人维护、单应用实例部署设计。公开网站负责发现、阅读和获取规范，后台负责导入、预览、发布和版本回退。

## 1. 技术栈

| 层级 | 敲定的选择 | 对这个网站的用途 |
| --- | --- | --- |
| 应用 | Next.js App Router + React + TypeScript | 首页、独立详情页、SEO、后台和服务端接口放在一个项目 |
| 样式 | Tailwind CSS + CSS 变量 | 实现现有设计稿，管理主站自己的色彩、字体、间距 |
| 基础交互组件 | shadcn/ui，按需引入 | 后台表单、菜单、提示等基础组件；公开页面按设计稿定制 |
| 动效 | CSS transition / animation + Web Animations API | 卡片重排、文件切换和复制反馈 |
| 字体 | Manrope 本地文件 + 苹方等系统中文字体 | 延续设计稿；页面运行时不请求 Google Fonts |
| 规范阅读 | react-markdown + remark-gfm + rehype-sanitize | Markdown 渲染成文章、表格、目录；默认不开放原始 HTML/MDX 执行 |
| 文件代码预览 | Shiki，在服务端高亮 | Markdown、CSS、JSON 的预览；仅加载实际使用的语言 |
| 数据库 | PostgreSQL | 品牌、规范集合、版本、文件索引、导入状态和发布记录 |
| 数据访问 | Drizzle ORM + node-postgres；Drizzle Kit 管理迁移 | TypeScript 表定义与可审查的 SQL 迁移 |
| 数据校验 | Zod | 导入清单、请求参数和已支持的结构化数据格式 |
| 后台身份认证 | Better Auth，数据库会话 | 仅管理员登录；关闭公开注册，服务端检查管理员身份 |
| 文件存储 | 阿里云 OSS | Markdown、CSS、JSON、ZIP、其他规范附件的持久保存 |
| 文件分发 | 阿里云 CDN + 自有资源子域名 | 发布文件的国内访问与缓存 |
| 运行环境 | Node.js 24 LTS + pnpm | 同一套语言完成网站、导入适配器和导入处理 |
| 部署 | 阿里云 ECS + Docker Compose + Nginx | 国内服务器运行应用，反向代理和 HTTPS |
| 开发验证 | Vitest + Playwright | 校验规则、导入/发布一致性与核心页面流程 |

Next.js 官方支持 Node.js 与 Docker 自托管，不要求使用 Vercel。首版单实例可以使用本地缓存；增加应用实例时才引入共享缓存和失效协调。[Next.js 自托管文档](https://nextjs.org/docs/app/guides/self-hosting)

Tailwind、Markdown 自定义组件、Shiki 服务端高亮都有官方支持路径。[Tailwind Next.js 指南](https://tailwindcss.com/docs/installation/framework-guides/nextjs)、[react-markdown](https://github.com/remarkjs/react-markdown)、[Shiki Next.js 指南](https://shiki.style/packages/next)

Better Auth 支持 PostgreSQL 的 Drizzle adapter，以及关闭邮箱密码注册。[安装与数据库适配](https://better-auth.com/docs/installation)、[配置选项](https://better-auth.com/docs/reference/options)。Node.js 24 当前为 LTS。[Node.js 发布记录](https://nodejs.org/en/about/previous-releases)

实施时采用各库兼容的稳定版本，具体补丁版本写入 lockfile；不把 `latest` 或 RC 作为生产依赖约定。

## 2. 首版部署安排

应用与 PostgreSQL 先运行在同一台大陆 ECS，数据库目录挂载到持久云盘，数据库不开放公网端口。以 2 核 4GB 作为初始资源预算估算，实际以导入处理、内存和访问监测调整；这不是已经压测过的容量承诺。

文件放在 OSS，应用服务器只使用可清理的临时目录和缓存。数据库每日备份到独立的私有 OSS 备份桶；数据库与应用共用服务器是首版接受的单点风险。需要更高可用性或独立维护时，把 PostgreSQL 迁移到同地域 RDS PostgreSQL，业务表和导入协议保持不变。

ECS、OSS 选择同一大陆地域。应用读取文件走同地域 OSS 内网；管理员上传走 HTTPS 自定义上传域名；公开文件走资源 CDN 域名。阿里云当前对新用户在大陆 OSS 的部分默认公网域名访问存在限制，因此从一开始就配置自有上传域名，而不是把默认 OSS 公网 endpoint 写死在前端。[OSS 访问与网络说明](https://www.alibabacloud.com/help/en/oss/user-guide/access-and-network-overview)

域名示意：

```text
网站域名                    → Nginx / Next.js
upload.<网站域名>           → OSS 私有导入桶的自定义 HTTPS 域名
assets.<网站域名>           → CDN → OSS 发布桶
```

大陆 CDN 加速域名需要 ICP 备案，正式上线时复用有效备案或完成备案及接入。[OSS 与 CDN 官方前置条件](https://www.alibabacloud.com/help/en/oss/user-guide/cdn-acceleration)

首版不开放在线提取，不需要浏览器集群、独立提取服务或 Redis。导入处理使用一个 Node.js 后台进程，任务状态记录在 PostgreSQL，处理进度由后台页面查询。网站与导入进程可以使用同一 Docker 镜像、不同启动命令。

代码用 Git 管理，CI 完成检查和 Docker 构建后推到阿里云镜像仓库，再更新 ECS 上的应用容器。数据库迁移在部署步骤中单独执行；业务规范文件不进入应用镜像。

## 3. 数据库与文件分工

**PostgreSQL 保存可查询的索引与状态，OSS 保存规范文件的原始字节。**

| 数据 | 位置 | 说明 |
| --- | --- | --- |
| 品牌名称、网站、分类、标签 | PostgreSQL | 用于列表、筛选和后台编辑 |
| 规范集合、来源范围 | PostgreSQL | 区分同一品牌的官网、产品应用等不同规范 |
| 每次提取的版本记录 | PostgreSQL | 时间、提取器、原始来源、状态、文件完整性 |
| 首页色板、字体、摘要 | PostgreSQL JSONB / 字段 | 来源于当前版本的导入摘要，用于查询和展示 |
| 当前发布的版本 ID | PostgreSQL | 决定默认详情页使用哪一版 |
| 文件路径、类型、大小、SHA-256 | PostgreSQL | 索引对象存储中的文件；不保存临时签名 URL |
| DESIGN.md、Tokens、CSS、其他附件 | OSS | 保留原内容，可下载、可追溯 |
| 导入清单、原始包、采集证据或日志 | 私有 OSS | 用于恢复和追溯；私有内容不进入公开文件列表 |
| 渲染后的 HTML 与高亮结果 | 应用缓存 | 可以从原文件重新生成，不作为唯一内容源 |

公开详情左侧渲染当前版本的主 Markdown，右侧预览和下载该版本的文件。复制的是对应原文件的文本，不是语法高亮后的 HTML。CSS、HTML 示例作为代码或下载文件处理，不直接执行到主站页面中。

Tokens 用于色板、字号等结构化展示；Markdown 承载完整说明。Tokens 原格式保持不变：内置适配器负责识别已支持的格式，未知格式仍可预览与下载，首页摘要在后台补充，不强行把所有 JSON 当成同一种 Tokens schema。首页摘要是一份用于发现规范的投影，不另建第二套完整规范正文。若文件中已知字段互相矛盾，导入预览提示检查，网站不自动编造或改写提取结果。

## 4. 内容模型

业务上使用以下六张表，另外由 Better Auth 管理用户与会话表：

| 表 | 主要字段 / 关系 |
| --- | --- |
| `brands` | `id`、`slug`、`name`、品牌信息 |
| `design_systems` | `id`、`brand_id`、`slug`、`source_url`、`scope`、分类、`current_version_id` |
| `spec_versions` | `id`、`system_id`、修订序号、`extraction_run_id`、`extracted_at`、提取器名称/版本、`schema_version`、`state`、`summary`、清单对象路径 |
| `artifacts` | `id`、`version_id`、`kind`、`path`、`visibility`、`media_type`、`byte_size`、`sha256`、导入/发布对象路径、可选 `oss_version_id` |
| `imports` | `id`、`version_id`、幂等键、阶段、进度、错误原因、时间 |
| `publication_events` | `system_id`、旧版本、新版本、管理员、发布时间、动作 |

“规范集合”是版本归属单位，例如 `linear-website` 和 `linear-app` 可以属于同一品牌，但不能混成同一条版本历史。

`spec_versions.state` 使用 `draft / published / withdrawn`。**Published 表示可以公开访问，当前版本由 `design_systems.current_version_id` 单独决定。**因此以前发布过的版本可以继续保留为历史版本。导入中与失败状态属于 `imports`，不会让列表误认为规范可用。

约束：文件必须属于一个版本；集合的当前版本必须属于该集合，且已经发布、文件完整。`version_id + path` 唯一；主文档唯一。使用带时区时间，内部统一 UTC，界面按用户时区展示。

分类、品牌展示名称等目录信息可以编辑。修改规范正文、Tokens 或 CSS 时，创建新版本，并记录 `derived_from_version_id`（在 `spec_versions` 中），不覆盖已发布版本。

## 5. 本地规范包约定

每次提取保留一个独立目录。提取 skill 的业务逻辑不需要搬到服务器；一个薄的导入适配器负责生成清单、文件哈希和网站需要的摘要。已有不同命名或结构的产物可以通过适配器映射，不要求重写 skill。

```text
linear-website__2026-10-10__<run-id>/
├── manifest.json           文件清单、来源、提取时间、格式版本
├── DESIGN.md               主规范文档，必需
├── tokens.json             设计 Tokens，可选
├── theme.css               CSS 变量或样式，可选
├── components/             组件说明或样例，可选
├── assets/                 规范使用的图标等附件，可选
└── evidence/               来源证据或日志，可选，默认私有
```

`DESIGN.md` 是默认约定名，也允许清单中的 `primary_document` 指向其他 `.md` 文件。Tokens 与 CSS 未生成时，网页不显示空标签。规范不要求包含网站截图，截图也不是首页视觉来源。

清单至少记录：

- `schema_version`：规范包格式版本，首版为 `1`。
- `system`：集合 slug、品牌 slug、名称、来源网址和范围。
- `extraction`：这次提取的 ID、提取时间、提取器名称及版本；无法确认的版本记录为 `null`。
- `primary_document`：左侧文章所使用的文件路径。
- `files`：每个文件的相对路径、类型、标题、公开/私有属性、MIME、字节数和 SHA-256。
- `summary`：首页需要的色板、字体、简短摘要和标签；不完整时在导入后台补充。

示例在 `examples/spec-bundle/`。示例清单内的哈希对应同目录下的实际文件。清单不列出自身，避免自引用哈希。

网站导入时校验格式版本、主文档、相对路径、重复路径、文件类型、大小与哈希；首版建议限制100个文件、总解包内容50MB。限制属于本产品的初始设置，可调整，不是 OSS 的平台限制。文件 hash 以实际字节计算，不能把 OSS ETag 一律当作 SHA-256。

## 6. 云端对象路径

使用两个内容 Bucket，外加一个备份 Bucket。Bucket 名在开通时添加账号唯一后缀：

```text
atlas-ingest-prod-<suffix>        私有，保存所有导入文件及原始清单
  systems/<system-id>/versions/<version-id>/manifest.json
  systems/<system-id>/versions/<version-id>/DESIGN.md
  systems/<system-id>/versions/<version-id>/tokens.json
  systems/<system-id>/versions/<version-id>/theme.css
  systems/<system-id>/versions/<version-id>/evidence/...

atlas-release-prod-<suffix>       私有源站，仅经 CDN 公开已批准文件
  systems/<system-id>/versions/<version-id>/DESIGN.md
  systems/<system-id>/versions/<version-id>/tokens.json
  systems/<system-id>/versions/<version-id>/theme.css
  systems/<system-id>/versions/<version-id>/bundle.zip
  systems/<system-id>/versions/<version-id>/manifest.public.json

atlas-backups-prod-<suffix>       私有，不接入公开 CDN
  database/<UTC-date>/...
```

`version-id` 是网站分配的唯一 ID（首版 UUID），提取器自身的 run ID 另外记录。日期和“v1 / v2”是给人看的标签，不能作为唯一存储标识。路径不使用会被改名的品牌标题。

同一路径上传重试只允许确认内容完全相同；有改动就创建新版本。**不建立反复覆盖的 `latest/DESIGN.md`。**网站通过数据库指向当前版本，每个版本有自己的稳定路径。

导入 Bucket 不授权给公开 CDN。发布 Bucket 使用 CDN 私有 OSS 回源，终端用户通过 CDN 访问公开文件；源站私有不代表 CDN URL 也私有。[CDN 私有 OSS 回源](https://help.aliyun.com/zh/cdn/user-guide/grant-alibaba-cloud-cdn-access-permissions-on-private-oss-buckets)

原始清单完整保存在导入 Bucket。发布清单只包含公开文件与必要的公开元数据，`bundle.zip` 也只包含公开文件；不会把日志与私有证据一起打包。

## 7. 一次导入与发布

1. 本地提取完成，适配器准备规范目录和 `manifest.json`。
2. 管理员登录后台，选择规范包；服务端建立导入记录和版本 ID，返回限定路径与有效期的 OSS 上传授权。
3. 浏览器直接上传文件到私有导入 Bucket。大文件不经过 Next.js 中转；服务器保管长期凭证。[阿里云预签名直传方案](https://help.aliyun.com/en/well-architected/solution-244)
4. 导入完成后，后台进程读取清单，检查文件、格式和哈希，建立版本与文件索引。成功进入草稿；失败保留错误原因，公开网站保持原版本。
5. 管理员在与公开页相同的版式中预览，检查主文档、结构化展示、文件列表和摘要。
6. 点击发布后，把本版本批准公开的文件复制到发布 Bucket，生成公开清单与整包 ZIP，并核对完成状态。
7. 文件就绪后，在数据库事务内记录发布事件、标记版本可公开，并切换集合的 `current_version_id`；随后刷新首页和该集合详情的应用缓存。

OSS 与数据库之间不存在一个共同事务，所以执行顺序是“文件先就绪，再切换当前版本”，不是同时写入后假定都成功。发布失败时旧版本仍然可用；重试使用同一导入 ID 并核验已存在文件。事务内核对预览时的旧版本 ID，避免两个发布请求互相覆盖。

管理员预览使用私有文件的短期签名地址或受保护的读取接口。公开页面只读取已发布版本。首次请求解析出一个版本 ID，此次文章、代码预览、复制与下载都绑定这个 ID；即使期间发布了新版本，也不混合内容。

回滚是将 `current_version_id` 指回某个已发布、文件完整的旧版本，并记录发布事件，不复制、不修改旧文件。撤回某版本则另行取消公开文件访问和刷新 CDN；已经被下载的文件无法收回，回滚不等同于撤回。

## 8. 路由与阅读方式

```text
/                                  规范图谱、搜索和筛选
/systems/<slug>                    当前发布版本
/systems/<slug>/versions/<id>      稳定的历史版本链接
/admin                             导入列表与版本管理
/admin/imports/<id>                上传进度、检查结果和草稿预览
/admin/systems/<id>                发布、回退与目录信息编辑
```

公开页默认用服务端渲染与缓存，搜索先使用 PostgreSQL 的名称/标签/字体查询。没有必要先引入独立搜索引擎。不可变文件可以长缓存；当前版本指向属于可变数据，在发布/回滚后失效。后台会话页与预览文件不使用公开缓存。

## 9. 保留、备份与迁移

- 所有成功导入的规范版本默认保留，旧版本不因新版本发布而清理。
- 未完成且没有被版本引用的上传，建议7天后清理；失败导入的诊断内容保留30天。草稿不是失败上传，不自动当垃圾删除。
- PostgreSQL 每日导出备份到私有备份 Bucket，日备份保留30天，周备份保留12周。实施时安排恢复演练；首版备份目标允许最多约24小时的数据库数据损失。
- 导入与发布 Bucket 开启 OSS 版本控制，作为误覆盖/误删的补充保护；应用版本依然按 `version-id` 管理，两者不能替代。[OSS 版本控制](https://www.alibabacloud.com/help/en/oss/user-guide/manage-objects-in-a-versioning-enabled-bucket)
- OSS 版本控制不是独立备份。对需要更高灾难恢复能力的内容增加独立账号或地域副本；本地也保留提取原包。
- 保留 manifest 与原始文件，可以在数据库丢失或以后更换存储服务时重建索引。迁移时更新 Bucket/域名配置，不在业务表永久保存完整供应商下载 URL。

## 10. 实施顺序与关键验收

先建立正式 Next.js 项目、数据库表与存储适配层，再接入首页和独立详情；随后完成管理员导入、预览、发布与版本回退；最后做部署与备份恢复。

关键验收：

1. 同一集合连续导入两次，两个版本和全部文件都保留。
2. 导入或发布任一步失败，公开页仍使用旧版本。
3. 单次页面阅读中的正文、复制和下载绑定同一版本；下载文件 hash 与导入文件相同。
4. 草稿与私有附件不出现在公开 CDN 文件列表或整包 ZIP 中。
5. 回滚只切换版本指向，旧链接与文件内容保持稳定。
6. 从数据库备份恢复后，可以找到对应 OSS 对象，并恢复当前版本页面。

当前仓库的 `design/round-03/` 是原型参考，不作为正式业务数据库或规范文件仓库。

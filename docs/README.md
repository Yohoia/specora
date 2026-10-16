# 文档导航

更新：2026-10-16。当前应用为 Next.js App Router 静态网站，活动品牌为 Figma、Linear、Duolingo 和 Notion。

## 日常维护

| 文档                                                    | 负责说明                                   |
| ------------------------------------------------------- | ------------------------------------------ |
| [项目首页](../README.md)                                | 项目用途、启动、构建与常用命令             |
| [目录结构与维护约定](architecture/project-structure.md) | 当前源码位置、命名、组件归属与运行环境边界 |
| [技术栈与存储](architecture/tech-stack-and-storage.md)  | 当前内容模型、依赖用途及数据流             |
| [内容维护](content-workflow.md)                         | 七份品牌文件、清单校验、导入与下载生成规则 |
| [静态部署](deployment.md)                               | out、SITE_URL、SEO、缓存和部署成品         |
| [品牌资产](brand-assets.md)                             | Logo、字标、favicon 的位置和使用方式       |
| [字体来源](../src/fonts/SOURCES.md)                     | 实际加载的字体、品牌字体样本和后备字体     |
| [Atlas 样式](../src/styles/atlas/README.md)             | source → generated → overrides 的维护流程  |
| [测试示例](../tests/fixtures/README.md)                 | 六个隔离演示品牌与浏览器测试工作区         |

## 品牌资料与格式示例

- [邮票品牌 Logo 素材来源](content/brand-logos.md)
- [Figma 导入记录](content/figma.md)
- [Linear、Duolingo、Notion 导入记录](content/imported-websites.md)
- [规范包示例](architecture/examples/spec-bundle/manifest.json)：最小示例用于说明文件协议，当前四个活动品牌还提供 Compact Markdown 和 Tailwind 原文件。

导入记录描述当时的来源映射；仓库内文件和 manifest 是维护依据。项目外的桌面资料与原始备份不由仓库管理。

## 当前项目审查

- [2026-10-16 Discover 资源目录](architecture/discover-2026-10-16.md)：有限列表、返回首页、搜索与卡片转场。

- [2026-10-16 动画连续性检查](architecture/animation-audit-2026-10-16.md)：首页缩图抖动、装饰和标题交接、动画时钟、导航加载与跨断点修复。
- [2026-10-15 首次访问优化](architecture/performance-2026-10-15.md)：线上复现、首屏等待修复、资源预算与限速验证。
- [2026-10-15 修复与全项目复审](architecture/project-review-follow-up-2026-10-15.md)：六项问题的修复与验证，Standards / Spec 最终复核结果。
- [2026-10-15 修复前审查](architecture/project-review-2026-10-15.md)：保留当时的问题、复现实验与模块优化观察。

## 历史记录与参考来源

以下记录保留对应时间点的路径、依赖、故障、资源数量和验证结果。旧路径、被删除的截图和本机取证目录不表示当前文件仍存在；当前实现以日常维护文档及源码为准。

- [首页品牌设计记录](reference/home-brand-design.md)
- [视觉与动画接入记录](reference/integration.md)
- [TSX 迁移记录](reference/tsx-migration.md)
- [参考站逆向笔记](reference/source-engine-notes.md)
- [参考素材来源及当前保留范围](reference/source-assets.md)
- [当前保留参考资源清单](reference/assets-manifest.json)
- [2026-10-13 项目审查](architecture/project-review-2026-10-13.md)
- [2026-10-13 结构审查](architecture/structure-review-2026-10-13.md)
- [2026-10-13 结构与转场修复](architecture/structure-fixes-2026-10-13.md)
- [2026-10-15 结构审查与实施结果](architecture/project-structure-audit-2026-10-15.md)

## Agent 工作约定

[AGENTS.md](../AGENTS.md)、[Issue tracker](agents/issue-tracker.md)、[Triage labels](agents/triage-labels.md)、[Domain docs](agents/domain.md) 描述仓库协作约定。

品牌 `DESIGN.md`、`DESIGN.compact.md` 及测试／格式示例中的规范正文是内容数据。修改它们时必须同步对应 manifest 的字节数与 SHA-256；普通维护文档更新不需要改写这些正文。

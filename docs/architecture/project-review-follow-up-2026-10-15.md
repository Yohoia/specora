# 修复与全项目复审：2026-10-15

前次审查的四项问题已修复。随后按 Matt Pocock 的 `code-review` 技能，将 Standards 与 Spec 分开重新审查整个项目，又复现并修复两项问题。`codebase-design` 用于判断共享解析与资源生命周期的归属。

本报告对应 `cf88c447b0cbce92b02f23ef0962457422773bb7` 基础上的当前未提交工作区，包括新增文件。全项目比较使用 `git diff 4b825dc642cb6eb9a060e54bf8d69288fbee4904 -- src scripts tests package.json next.config.ts tsconfig.json eslint.config.mjs playwright.config.ts vitest.config.ts`，并直接检查未跟踪文件。本次修复差异可用 `git diff HEAD -- src scripts tests` 查看；前次报告保留为[修复前快照](project-review-2026-10-15.md)。

规范依据包括根 AGENTS、[目录约定](project-structure.md)、[内容维护](../content-workflow.md)、[技术栈与存储](tech-stack-and-storage.md)、[部署说明](../deployment.md)、字体与测试说明，以及安装版本的 Next.js 文档。没有指定单个 Issue，本次 Spec 依据用户要求与当前维护文档。

## Standards

没有发现目录、命名、CSS Module 或服务端入口约定的硬性违反。下列生命周期与 Interface 问题均已修复。

| 编号 | 问题与原优先级 | 修复与验收 |
| --- | --- | --- |
| S1 | P3：Header 每次渲染创建额外 timeline | [Header](../../src/components/atlas/shell/Header.tsx#L105) 在 `useGSAP` context 内创建 timeline，ref 只保存当前实例。真实浏览器验证重复渲染不增加 timeline，卸载释放、重新挂载恢复。 |
| S2 | P3：防抖 Hook 清理错误实例，pending 不准确 | [Hook](../../src/hooks/atlas/use-debounced-callback.ts#L10) 只维护一个 debounce，调用、cancel、flush、pending 共享实例，卸载及 callback／delay 改变时取消旧任务。浏览器验证待执行状态、立即刷新、取消、卸载与重新挂载。 |
| S3 | P2：点击注册的媒体查询在导航后重新执行过期事件 | [Slide](../../src/components/atlas/home/Slide.tsx#L73) 与 [GridItem](../../src/components/atlas/discover/GridItem.tsx#L45) 改为点击时读取一次断点。原代码在进入详情后跨越 1024px 会报 `dataset(null)`／`closest(null)` 并重新设置 `body overflow: clip`。最新真实品牌构建中，两种入口后连续切换 800／1400／800 宽度均无异常，滚轮可正常滚动。 |

S2 同时修正底层 debounce 的两个相关行为：`flush()` 立即执行待办并清除计时器；仅指定 leading／trailing 时不再误启用零毫秒 maxWait。单元测试覆盖立即刷新和完整静默等待。

从 Module 的 Depth 与 Locality 看，动画实例的生命周期留在拥有它的 Module 内；一次点击的响应式选择不再留下长期订阅。没有为这些修复增加新的依赖或通用事件层。

本轮新增 Standards 问题 1 项（S3，P2），已修复；当前剩余可确认发现 **0 项**。

## Spec

| 编号 | 问题与原优先级 | 修复与验收 |
| --- | --- | --- |
| F1 | P2：无效 Tokens 能通过导入并覆盖有效数据 | [内容校验](../../src/lib/content/node.ts#L63) 检查必需公开 Tokens／CSS 的种类、媒体类型及可读大小，并调用与预览共享的 [Tokens 解析器](../../src/lib/spec/tokens.ts)。导入提交替换前、内容检查和构建均经过校验。临时工作区实测：哈希正确但结构错误的替换退出失败，旧文件字节不变；直接写入同类错误后 `content:check` 也失败。 |
| F2 | P2：次级字体样本和字号归属错误 | [Markdown 解析](../../src/lib/spec/reference.ts#L61) 保留每行 family，缺省使用主字体；与 Tokens 共用 Figma 字体名适配。[展示](../../src/components/spec/SpecReferencePanel.tsx#L124) 按字族归集并去重字号。四个真实品牌的次级字体样本均声明对应 family。 |
| F3 | P2：直达无搜索结果发现页时顶部导航被裁剪 | [BrandDiscover](../../src/components/atlas/discover/BrandDiscover.tsx#L13) 在空结果时发送导航入场事件，补上未挂载网格时的通知。最新真实数据构建分别在正常和减少动态效果下验证，直达空结果 query 时 Logo 位移归零，清除搜索恢复四品牌。 |

F1 落实[内容维护](../content-workflow.md)的“校验后再替换”和必需样式文件约定。F2 落实同文档的 Typography 来源及[字体后备规则](../../src/fonts/SOURCES.md)。F3 保证发现页无结果状态仍可使用站点导航。

严格校验也发现文档最小示例缺少页面需要的 `name`、`typography.scale` 和 `radius`。已补齐 [示例 Tokens](examples/spec-bundle/tokens.json) 并同步 manifest 字节数及 SHA-256。正式四个品牌的源文件没有修改。

真实数据复核结果：Figma 60、Linear 64、Duolingo 42、Notion 43 个字体层级；原始 Extended、Compact、Tailwind、CSS、Tokens 下载及 ZIP 内容均与源文件一致。品牌字体是否实际可用仍取决于本地／托管字体文件，预览会按已记录规则使用后备字体。

本轮新增 Spec 问题 1 项（F3，P2），已修复；当前剩余可确认发现 **0 项**。

## 验证记录

- `pnpm lint`：零警告通过。
- `pnpm typecheck`：通过；最新生产构建的 TypeScript 检查也通过。
- `pnpm test`：10 个测试文件、51 项测试通过。
- `pnpm content:check`：四个正式品牌通过。
- `pnpm build`：最新源码静态导出通过，测试探针路由未进入正式 `out/`。
- `pnpm test:e2e --workers=3`：最终 86 项桌面／移动端回归全部通过，用时约 3.8 分钟。
- `pnpm test:hydration`：隔离开发环境的普通／减少动态效果下，单品牌详情 hydration 与滚动通过。
- 四个真实品牌的静态页面无浏览器错误；公开文件和 ZIP 逐字节验证通过。
- 两条独立审查线分别复核修复，并对真实数据构建执行导航与跨断点探针。

新增测试位于 [导入保护](../../tests/content/import.test.ts)、[必需附件](../../tests/content/content.test.ts)、[字体关联](../../tests/content/typography.test.tsx)、[debounce](../../tests/animation/debounce.test.ts)、[Hook 生命周期](../../tests/e2e/hook-lifecycle.spec.ts)、[导航生命周期](../../tests/e2e/navigation-lifecycle.spec.ts)。浏览器探针只复制到临时测试项目，不写入正式路由目录。

## 仍可优化的部分与审查限制

前次报告记录的大型文件原文与 HTML 提前进入客户端属性，仍属于可测量的性能优化机会。此次没有将其当作已证实的性能故障，也没有开展弱设备和慢网络基准；它不计入未修复缺陷数量。

复审覆盖源码、内容流程、配置、公开下载、组件组合和现有测试场景；“没有新的可确认发现”不等同于证明不存在其他缺陷。此前文档更新均保留，本次未提交或推送 Git。

Standards：本轮新增 1 项 P2，已修复，剩余 0；Spec：本轮新增 1 项 P2，已修复，剩余 0。

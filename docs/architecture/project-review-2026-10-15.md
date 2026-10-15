# 项目审查：2026-10-15

> 本文是修复前的审查快照。四项问题及后续复审发现均已修复，当前状态见[修复与全项目复审](project-review-follow-up-2026-10-15.md)。

本次使用 Matt Pocock 的 `code-review` 与 `codebase-design` 技能，按 Standards（规范及实现质量）和 Spec（需求符合性）两条独立路径审查。这里只记录问题和建议，没有修改应用源码。

## 范围与依据

- 审查整个当前项目，源码固定在 `cf88c447b0cbce92b02f23ef0962457422773bb7`。
- 原技能针对提交差异；本次按用户要求扩展到整个项目，用空树 `4b825dc642cb6eb9a060e54bf8d69288fbee4904` 到 HEAD 的比较覆盖当前代码，而不是仅审查尚未提交的文档。
- 比较范围：`git diff 4b825dc642cb6eb9a060e54bf8d69288fbee4904 HEAD -- src scripts tests package.json next.config.ts tsconfig.json eslint.config.mjs playwright.config.ts vitest.config.ts`，共 158 个文件。
- 规范依据：[AGENTS.md](../../AGENTS.md)、[目录结构](project-structure.md)、[技术栈与存储](tech-stack-and-storage.md)、[Atlas 样式约定](../../src/styles/atlas/README.md)、本地安装版本的 Next.js 文档。
- 本次没有指定单个 Issue，以当前用户要求、[内容维护](../content-workflow.md)、[字体来源](../../src/fonts/SOURCES.md)和当前维护文档作为需求依据。文档包含上一轮已更新、尚未提交的内容。
- 历史审查只作为背景，不将已删除路径或已完成修复重新计为问题。

## Standards

没有发现明确的目录、组件命名、CSS Module 或服务端入口约定违反。以下两项属于生命周期与接口行为问题；代码异味是判断依据，不作为硬性规范违规。

### S1 · P3：Header 每次渲染都会额外创建 GSAP timeline

位置：[Header.tsx，第 105 行](../../src/components/atlas/shell/Header.tsx#L105)。

`useRef(gsap.timeline({ paused: true }))` 的参数在每次渲染时都会执行，只有首次结果被 ref 保留。之后创建的 timeline 没有引用，也是在 `useGSAP` 的上下文之外创建，缺少对应清理。路径变化会让 Header 再次渲染。

隔离实验使用真实 GSAP、保持同一个 ref，模拟该表达式执行 10 次后，全局 timeline 的子 timeline 数增加 10。该实验验证分配机制；未进行长时间浏览的内存增长测量。

建议把创建和销毁放入同一个 `useGSAP` 生命周期，事件处理通过 ref 访问当前实例。模块应隐藏动画资源的完整生命周期。

### S2 · P3：防抖 Hook 清理的不是实际执行的实例

位置：[use-debounced-callback.ts，第 13–24 行](../../src/hooks/atlas/use-debounced-callback.ts#L13)。

Hook 在 `useMemo` 和 `useEffect` 中分别创建 debounce。调用、`cancel`、`flush` 操作前者，卸载清理操作后者；`isPending` 只是检查后者是否存在。因此空闲时也会返回 true，已安排的实际回调不能通过卸载清理取消。依赖改变时旧实例同样缺少清理。

隔离探针转译实际 Hook，仅替换 React Hook 调度：空闲状态 `isPending()` 为 true；安排 20 ms 的调用后立即执行卸载清理，50 ms 后回调仍执行一次。这是可能的 Duplicated Code，也破坏了 Hook 的接口契约。

当前 `useViewportSize()` 调用均未传入 `debounceDelay`，没有证据表明现有页面正在触发这条延迟调用路径。应将其视为尚未启用分支的缺陷。

建议调用、取消、刷新、待执行状态和清理共享同一个实例；如果项目不需要防抖能力，也可以删除该可选能力及相应封装。

## Spec

### F1 · P2：导入和内容检查通过后，数据仍可能无法构建详情页

位置：[import-content.ts，第 39 行](../../scripts/import-content.ts#L39)、[content/node.ts，第 55–64 行](../../src/lib/content/node.ts#L55)。

需求依据：[内容维护](../content-workflow.md)要求公开的 `tokens.json`、`theme.css`，并约定“校验后再替换目标，失败时保留或恢复已有内容”。

当前校验验证清单结构、文件完整性、主 Markdown 和品牌身份，没有验证页面必需的样式附件及 Tokens 的语义结构。导入先通过这层校验，随后提交替换；真正的 Tokens 解析发生在页面构建阶段。

在项目外临时工作区，用规范示例先导入合法数据，再把 Tokens 改为合法 JSON `{"unexpected":"not design tokens"}` 并同步清单大小和哈希：

1. 初次合法导入退出码为 0。
2. 错误 Tokens 的 `--replace` 退出码仍为 0，旧的有效 Tokens 已被替换。
3. 内容检查退出码为 0，输出 `Validated 1 systems`。
4. 页面使用的 `buildSpecPreview` 抛出 ZodError，缺少 `name`、`colors`、`typography`、`spacing`、`radius`。

这会让维护者收到导入成功提示，但后续构建失败。当前四个正式品牌没有在实验中被改动。

建议提取页面所需的语义校验，让暂存导入、`content:check` 和页面构建复用；在替换旧目录之前验证必需公开附件、可读取内容及可解析 Tokens。补充“哈希正确但 Tokens 无效”的替换失败用例，并确认旧数据仍保留。

### F2 · P2：字体层级丢失 Family，次级字体样本使用主字体

位置：[reference.ts，第 91–97 行](../../src/lib/spec/reference.ts#L91)、[SpecReferencePanel.tsx，第 106–111 行](../../src/components/spec/SpecReferencePanel.tsx#L106)，以及同文件第 141–144 行的字号列表。

需求依据：[内容维护](../content-workflow.md)规定 Typography 来自 Tokens 字体与 Markdown 的字体层级表；[字体来源](../../src/fonts/SOURCES.md)说明未内置的品牌字体使用记录的 family 名称及后备字体。

解析层只保留层级名称、字号和字重，丢弃表格中的 Family；展示层把所有层级的 `fontFamily` 设为第一种字体，并向每一种字体重复展示整个全局字号列表。

真实 Notion 详情页探针找到 4 个 Lyon Text 层级。首行标题含 `Lyon Text 18px / 28px · 400`，但样本的内联 `fontFamily` 是 `NotionInter, Helvetica, sans-serif`；字体列表本身包含 NotionInter 和 Lyon Text。Figma Mono、Berkeley Mono 同样会被主字体替代，字体对应字号也会混在一起。

这与某些品牌字体没有随站点分发是两个问题：即使允许后备字体，也应使用该层级记录的 family。建议在层级数据中保留 family，按层级设置字体，并按字体归集字号。用包含两种 family 的真实结构覆盖解析到展示的测试。

## 模块设计观察：文件工作区的数据接口

这是一项待测量的优化机会，不计入上述四项缺陷，也未赋予故障优先级。

[SpecPage.tsx，第 22–57 行](../../src/components/spec/SpecPage.tsx#L22)预先生成所有文件的原文和高亮／转义 HTML，并整体传给客户端工作区。使用者尚未切换文件面板时，大型 Tokens 已进入初始页面及 RSC 数据。

同一源码基线现有静态产物的测量：

| 品牌 | HTML 原始大小 | RSC `index.txt` 原始大小 | 离线 gzip 后 HTML / RSC |
| --- | ---: | ---: | ---: |
| Figma | 4.75 MB | 3.87 MB | 254 / 165 KB |
| Linear | 4.73 MB | 3.72 MB | 305 / 217 KB |
| Duolingo | 4.44 MB | 3.58 MB | 239 / 155 KB |
| Notion | 6.42 MB | 5.39 MB | 317 / 232 KB |

单位为十进制近似值。离线 gzip 仅用于说明压缩差异，不代表托管环境实际传输量；HTML 和 RSC 也不应简单相加为一次访问的下载量。尚未测量弱设备解析时间和慢网络体验。

从 `codebase-design` 的 Interface / Depth 角度，工作区接口要求调用方提前提供每种内容表示，扩大了初始数据边界。可先测量真实访问，再考虑让接口接收文件描述与下载地址，在用户选择文件时读取大文件；现有静态下载机制可以继续使用，无需因此引入后端。

## 验证与限制

- 本次重新执行：`pnpm lint` 通过，`pnpm test` 共 9 个文件、39 项测试通过，`pnpm content:check` 验证 4 个品牌通过。
- 独立验证：错误 Tokens 替换／校验实验、Notion 浏览器字体探针、GSAP 分配实验、防抖生命周期探针。导入实验仅在项目外临时目录进行。
- 本轮未重新执行完整 build 与 E2E。相同源码基线上一轮已通过生产构建、70 项桌面／移动端 E2E，以及普通／减少动画设置下的 hydration 检查；这些是此前结果。
- 测试全部通过与上述缺陷并不矛盾：现有检查没有覆盖错误 Tokens 的语义替换、混合 family 的样本关联和防抖真实实例的清理。
- 保留此前所有待提交文档修改；本轮仅新增本报告并更新文档导航，未修复源码。

Standards：2 项，最高 P3；Spec：2 项，最高 P2；另有 1 项不计入缺陷的模块优化观察。

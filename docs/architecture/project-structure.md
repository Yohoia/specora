# 项目目录与维护约定

更新：2026-10-13。

## 运行代码

| 路径                        | 职责                                                                  |
| --------------------------- | --------------------------------------------------------------------- |
| `src/app/`                  | App Router 页面、布局、metadata、站点地图、robots、favicon 与全局样式 |
| `src/components/atlas/`     | 首页邮票轮播、发现图谱、详情视觉、页面转场与运行环境                  |
| `src/components/` 其他文件  | 规范正文、文件预览、复制反馈、通用品牌与图标                          |
| `src/hooks/`                | 跨界面共享的浏览器状态 Hook，当前包含 `useLocationSearch`             |
| `src/lib/atlas/`            | 视觉数据映射、动画工具、测量 hooks、客户端状态与共享类型              |
| `src/lib/content.ts`        | 构建端文件读取、完整性校验与公开内容边界                              |
| `src/lib/content-schema.ts` | 清单、版本和页面摘要的数据结构                                        |
| `src/lib/markdown.ts`       | Markdown 分章                                                         |
| `src/types/`                | 自定义浏览器事件与第三方模块的补充声明                                |
| `src/styles/atlas/`         | 原始视觉 CSS、作用域生成 CSS、项目覆盖样式                            |
| `src/fonts/`                | 由 `next/font/local` 加载的 Manrope、Inter、Geist 与来源说明          |

React 界面用 TSX，数据和工具用 TS；原生 Node 脚本和工具配置保留 MJS。`lib/content.ts` 在构建端读取文件，客户端界面只接收整理后的数据或导入类型。

Atlas 专用测量和 ticker hooks 与动画工具一起维护；供规范界面与 Atlas 共同使用的 Hook 放在 `src/hooks/`。当前规模无需再将每个组件拆成独立目录。

## 两个版本的融合边界

运行时只有一套 Next.js 应用。首页与发现页使用邮票视觉；当前和历史详情路由将 `SpecPage` 作为内容传入 `BrandDetail` / `PosterPage`，因此第一版的正文、预览、复制、下载和版本能力已经接入复刻视觉。旧首页与旧卡片库组件已清理。

代码仍保留 `BrandHome`、`BrandDetail` 等薄适配层、原始视觉 CSS、动画组件及部分历史命名。这些是当前应用的实现与构建输入，不是另一套闲置前端。目录整理完成了位置、引用与职责统一，没有将复刻动画彻底重写，也没有把所有组件合并成单一模块。

来源说明、历史截图与闲置资源留在 `docs/reference/`，不会参与页面运行或静态导出。

## 内容与资源

| 路径                       | 职责                                                   |
| -------------------------- | ------------------------------------------------------ |
| `content/systems/`         | 规范源文件、各版 manifest、当前发布指向与公开白名单    |
| `public/atlas/`            | 静态海报、纹理与直接由 CSS 加载的字体                  |
| `public/brand/`            | 当前 Logo 与品牌资源                                   |
| `src/app/favicon.ico`      | App Router 图标入口，与用户提供的品牌 favicon 保持一致 |
| `public/downloads/`        | 构建前生成的公开文件、脱敏 manifest 与 ZIP，已忽略     |
| `assets/readme/`           | README 图片及其制作来源，网站不加载                    |
| `docs/reference/previews/` | 历史视觉验证截图                                       |
| `docs/reference/archive/`  | 14 个闲置海报参考资源，网站不加载、不导出              |

`public/` 的文件会随静态网站导出，闲置证据应保存在文档或归档目录。不要把规范源目录、草稿和私有证据直接搬进 `public/`；公开文件由内容脚本按清单生成。

两处字体目录对应不同加载方式，并非重复副本。活动插画配置只保留当前 6 组静态海报，发布品牌按顺序循环映射；原始海报资料与备用静态视觉归档在 `docs/reference/archive/`；Rive 动画与运行时已移除。需要启用备用视觉时，将对应配置和资源一起迁回活动目录，更新来源清单。

发现页直接筛选根布局传入的已发布摘要，不再额外生成 `public/search-index.json`。内容准备脚本会删除旧构建留下的索引文件。

首页入场实现集中在 `src/components/atlas/home/EntryHero.tsx`；详情底部下一品牌的预览和转场集中在 `src/components/atlas/detail/NextBrand.tsx`。页面组合保留在 HomePage / PosterPage，不再挂载已删除路由的 About 转场。品牌插画类型只包含活动视觉字段，名称、描述和字体说明来自规范数据。

## 样式生成

`src/styles/atlas/source.css` → `scripts/prepare-atlas-css.mjs` → `src/styles/atlas/generated.css`。

脚本保留原规则顺序、数值和动画选择器，为视觉样式添加作用域并把字体地址转换为 `/atlas/fonts/`。不要手动编辑 `generated.css`；项目视觉修正放在 `overrides.css`。`pnpm atlas:css` 可单独生成，开发和生产构建都会自动执行。

原始与生成 CSS 均保留在仓库，便于对照来源和审阅输出；开发 / 构建时重新生成，确保它们一致。

## 工具、文档与生成目录

- 根目录：包清单、锁文件、Next / TypeScript / ESLint / PostCSS / 测试配置、环境变量示例与项目说明。
- `scripts/`：内容导入、公开文件准备、视觉 CSS 准备与本地静态预览。
- `tests/`：内容测试、动画工具测试与桌面 / 手机浏览器回归。
- `docs/architecture/`：当前架构、目录约定与历史方案。`tech-stack-and-storage.v1-cloud.md` 是历史备选，不是现行实现。
- `docs/reference/`：参考站来源、接入过程、截图与归档。源码及公开资源不再使用 `reference` 目录名称。
- `.next/`、`out/`、`node_modules/`、测试报告、`next-env.d.ts`、TypeScript 缓存：自动生成且已忽略，可以通过安装、构建或测试重建。

## 本次目录整理

样式与资源迁入 Atlas 目录，Hook 移到共享目录，两个旧 `reference` 目录已移除。删除两份字节完全一致且无引用的旧纹理，以及空的 About 路由目录。7 个闲置资源归档，约 2.18 MiB，不再进入网站；连同重复纹理，公开资源减少约 2.73 MiB。

当前保留资源的字节数与 SHA-256 记录在 `docs/reference/assets-manifest.json`。公开资源使用 `/atlas/` 地址；归档条目记录仓库相对路径；整理前地址由 `previous_public_path` 保留。

现有页面结构、样式选择器、动画参数、规范版本和下载内容保持原样。目录整理完成后核对资源哈希、引用、类型检查、lint、单元测试、生产构建与浏览器回归。

验收通过：137 处本地模块 / 样式引用及全部运行资源地址可解析；44 个来源资源的大小与 SHA-256 一致；7 个归档资源未进入成品；生成 CSS 除说明与字体路径外保持一致。严格类型检查、零警告 lint、14 项单元测试、内容校验、26 个路由的生产构建和全部 36 项桌面 / 手机浏览器回归均通过。

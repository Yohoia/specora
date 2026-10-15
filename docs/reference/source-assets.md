# 参考素材来源与保留范围

更新：2026-10-15。本文将当前仓库中的保留范围与原始取证笔记分开记录。

## 当前保留范围

| 类型            | 当前位置                                                  | 数量及用途                                 |
| --------------- | --------------------------------------------------------- | ------------------------------------------ |
| 参考插画        | `public/atlas/posters/*.jpg`                              | 六张共享备用插画，供默认品牌映射和测试使用 |
| 参考纹理        | `public/atlas/images/`                                    | `paper.jpg`、`shadows.jpg` 源图及其 WebP 显示文件                 |
| 参考字体        | `public/atlas/fonts/`                                     | PP Neue Montreal、Cenzo Flare 两份 WOFF2   |
| 导入品牌 Poster | `public/atlas/posters/{figma,linear,duolingo,notion}.webp` | 四份品牌图片，分别由 system 元数据引用     |

[assets-manifest.json](assets-manifest.json) 记录前十份参考文件的当前公开路径、字节数、SHA-256 和旧路径。`previous_public_path` 是迁移来源记录；当前条目的 storage 均为 public。两份纹理 WebP 是构建生成的显示文件，不改变参考原图的哈希记录。四份品牌 Poster 独立维护，不纳入该参考清单，也不进入规范 ZIP。

Rive / WASM、闲置纹理、备用素材归档和验证截图已移除。原笔记中的 16 张插画、云朵等源站材料不代表当前仓库库存。字体加载说明见 [SOURCES.md](../../src/fonts/SOURCES.md)，品牌图片维护见 [内容维护](../content-workflow.md)。

## 原取证记录的适用范围

下文保留原参考站素材署名与当时的评估文字。旧工作区路径及“仅本地”“noindex”“不部署”等是当时的记录，不是当前项目的统一运行设置或对远端状态的证明。当前抓取设置由构建时的 SITE_URL 决定，参见 [部署说明](../deployment.md)；实际发布、来源授权和备份状态应依据维护者持有的记录。

### 版权取证（M(n) 收口）— 仅事实收集，非法律结论

#### 资产归属清单

| 资产类别  | 具体内容                                                                         | 权利人（源站署名）                                 | 再分发风险                 |
| --------- | -------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------- |
| 海报插画  | 16 张 jpg（posters/*.jpg，3.6MB 级原图）                                         | Andrea Rubele（andrearubele.com，@andrearubele）   | 高——核心创作物             |
| Rive 动画 | 已删除：当前站点使用静态海报，不再保留 `.riv` 或 WASM                            | 不适用                                             | 不适用                     |
| 字体      | PP Neue Montreal 700（Pangram Pangram 商用字体）、Cenzo Flare 900                | 字体厂授权给站方；授权不随文件转移                 | 高——字体许可通常禁止再分发 |
| 网站代码  | 本复刻的 src（从源站 bundle 逆向转写）                                           | 衍生作品；原始实现 Lorenzo Girardi（@iosonorenso） | 高——未经授权的衍生         |
| 设计/文案 | 版式、色彩系统、意大利语文案                                                     | ET STUDIO（艺术指导）+ 站方                        | 高                         |
| 照片材质  | paper.jpg / shadows.jpg / peak.png / cloud-*.png                                 | 站方                                               | 中-高                      |
| 开源依赖  | Next 14.2.4 / React 18.3.1 / GSAP 3.13 / Lenis 1.0.43 / Rive / Tailwind 3.4.4 等 | 各自 OSS 许可（MIT/BSD/Apache）                    | 低——按各自许可合规         |

（署名来源: 源站 /about 页 Credits：Andrea Rubele – Illustrator；Lorenzo Girardi – Developer；ET STUDIO – Art Direction）

#### 结论与建议（非法律意见）

本复刻产物包含第三方版权资产（插画、动画、字体）与未经授权的衍生代码。
skill 安全默认已启用：**私有目录、noindex、不部署、不再分发**。
如需公开部署/展示，须先取得权利人授权或仅作私人学习用途保存。

#### 已执行的安全默认

- [x] 产出仅存于本地工作区（/Users/yohoia/Desktop/francobollimontilessini）
- [x] 无任何公开部署动作
- [x] 本文档登记事实，部署决定权在用户

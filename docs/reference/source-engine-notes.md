# Engine Notes — francobollimontilessini.com 复刻逆向笔记

> 参考站原始实现快照。状态说明更新于 2026-10-15：本文的 Next 14 / React 18、Rive、路由、模块编号、故障和“照抄”处置均记录参考站当时实现，不构成当前项目要求。`mirror/_pretty`、modmap 等属于原外部取证工作区，不随本仓库提供。当前实现见 [项目结构](../architecture/project-structure.md)；参考资源保留范围见 [素材来源](source-assets.md)。


> 坐标系：`mirror/_pretty/`（js-beautify@1.15.1 展开）。
> 模块图：`docs/modmap-*.json`（module-map.mjs，webpack 容器正签名）。
> 本笔记只写事实（带行号）、怪癖（照抄不修）、复刻直接结论三段。

## 1. 站点概述

「Francobolli per la Lessinia」— Andrea Rubele 的 Lessinia 山区邮票海报集。
16 张海报 × Rive 动画，首页为无限拖拽画廊，海报页为滚动叙事长页。

- 判级 A；SSG 静态导出，双抓字节一致
- buildId: `0ifOKKxGsormvNi3XCt5W`，nextExport: true
- 路由: `/` `/about` `/discover` `/poster/[slug]` ×16 + `_error`
- 40 页 HTML + 19 个 JSON 数据岛 + 16 个 .riv + 19 张 jpg/png + 2 个 woff2

## 2. 技术栈取证（版本钉死）

| 依赖 | 版本 | 证据 |
|---|---|---|
| Next.js | 14.2.4 | main chunk 内字符串 `"14.2.4"` |
| React / ReactDOM | 18.3.1 | framework chunk `reconcilerVersion:"18.3.1"` |
| GSAP (core) | 3.12.5 | license banner |
| @gsap/react | 2.1.1 | license banner (_app L3) |
| Flip | 3.12.5 (Club) | 随 GSAP |
| SplitText | 3.12.5 (Club) | 随 GSAP |
| ScrollTrigger | 3.12.5 | 230 chunk 6546 |
| DrawSVGPlugin | 3.12.5 (Club) | 577 chunk 内嵌 |
| Lenis | ~1.0.42 (react) | 230 chunk 7073: `__experimental__naiveDimensions` + `touchInertiaMultiplier:35` + `syncTouchLerp:.075` 特征签名 |
| @rive-app/canvas-lite | 2.18.0 | 88edb295 chunk: `JSON.parse('{"name":"@rive-app/canvas-lite","version":"2.18.0"...')` |
| @rive-app/react | ~4.x (bundled) | 962 chunk 2399: useRive/RiveComponent/useStateMachineInput API |
| zustand | ~4.x (inlined vanilla) | 4511: `useSyncExternalStoreWithSelector` + deprecation 警告文本 |
| clsx | (inlined) | 512: 单函数 classnames |
| normalize-wheel | 1.0.1 | 577 chunk 643: `spinX/spinY/pixelX/pixelY` 特征 |
| react-transition-group | (inlined) | 3106 内嵌 Transition/TransitionGroup/SwitchTransition |
| Tailwind CSS | 3.4.4 | css 头注 `! tailwindcss v3.4.4` |
| 字体 | 2× woff2 | `Cenzo Flare` (标题) + `Neue Montreal` (正文)，next/font self-host |

## 3. 架构事实（按 chunk）

### 3.1 全局层（_app chunk）

**Layout 树**: `CursorProvider(8569) > SitePageTransition(3106) > Header + Component`。

- **8569 CursorProvider** (104L): 自定义光标。mousemove → ref 坐标 → rAF(88) 里 lerp(0.26 / 有指示文字时 0.1) → translate3d。`setCursor({indications})` 变化时用 Flip.from 播文字尺寸变化（`gsap:cursor` class）。`mix-blend-screen`。
- **3106 SitePageTransition** (376L): react-transition-group SwitchTransition+Transition 包 children；next/router `routeChangeStart` → `historyPushState(path)`；`onExit` → `tl.play()`（exit 时间轴由页面 createPageTransition 注入）；`addEndListener: tl.then`。scrollRestoration=manual script 注入。
- **4511 previousPath store** (60L): zustand vanilla（内联）`{previousPath, nextPath, isPopStateAction, historyPushState, setIsPopStateAction}`。用于首次进入 vs 站内导航分流。
- **9460 hooks** (126L): `OR`(event hook with ref callback), `yU`(ResizeObserver box hook), `iP`(window size + debounce 500ms)。
- **88 useGsapTicker** (16L): `useEffect(() => gsap.ticker.add(fn))`。全站 rAF 循环统一走 gsap ticker。
- **5803 utils** (41L): `t7`(lerp), `wQ`(abs modulo), `m0`(坐标→度分秒字符串), `Ue`(array move)。
- **512 clsx** (18L): classnames。
- **4715 useGSAP** (41L): @gsap/react hook（context + auto revert）。

### 3.2 首页（index chunk）

**5674 HomePage** (810L) — 五个组件 + 组合：

1. **b EntryHero** (L183-420): 首次进入海报 0 全屏 → 图片 onLoad 后 GSAP 时间轴:
   - delay 1s, SplitText description 逐行 yPercent 100→0 (expo.out, 2s, stagger .089, 起点 2.6s)
   - backdrop autoAlpha→.3 (1.46s linear)
   - img scale 1.18→1 (expo, 10s)
   - 山峰 SVG path 逐条 yPercent 100→0 (expo.out, 1s, stagger .089)
   - 山群 scale→.8, yPercent→-(name 高度+125/250) (expo.out 1.89s)
   - "MONTI" "LESSINI" SplitText chars 逐字 yPercent 100→0 (expo.out, 1.6s, stagger .076 from center)
   - "ITALY" 年份 footer 逐条 (1.4s, stagger .08)
   - 然后 stamp Flip 转场: 图片从 hero 布局翻入幻灯片布局（4 个 Flip.getState：poster/frame/stamp/shadow），DrawSVG 轨道 mask 100%，slides[y 偏移] 依次落下 (expo.inOut 2s, stagger .064)
   - complete → setCursor({indications:["Drag"]}) + menu-enter 事件
2. **T TitleTrack** (L437-520): 标题横幅（上部 name 行 + 下部 location-coordinates 行），`[...n, n[0]]` 双份循环；rAF 里 `t7` lerp 0.06·dt·(desktop .072:mobile .1)，`modifiers.x = Math.round(x % (innerWidth*len+2))` 无缝循环。
3. **P BackgroundBlender** (L521-555): `blend(from,to)` gsap fromTo backgroundColor + 同步 theme-color meta；`set(i)` 直接设色。
4. **L Slide** (L573-770): next/link 到 /poster/slug；onClick 构建页面转场时间轴（paused）:
   - matchMedia desktop:delay .4
   - body overflow clip, 点击 slide pointer-events none
   - 5 组 Flip.getState ([data-current=N] 前缀限定 source)
   - source/destination 元素 class.add("active")
   - track autoAlpha→0 (.76s)
   - covers y→±innerHeight 依次收起 (expo.inOut 1.86s)
   - Flip.from poster (absolute, 2.02s expo.inOut, stagger .064, toggleClass flipping) 等 5 个 Flip 并行
   - theme-color→poster.bg (.4s)
   - cta autoAlpha→0 y→-130 (expo.inOut 1.8)
   - stamp destination g y→±180 (power4.out .48)
   - createPageTransition(tl) 注入全局
   - 另有 imperative: setTrack/drawTrack/unrollTrack (DrawSVG), getWidth, moveAlongPath(e){x:.34e, y:.8e, scale:1-.0002e}, parallax: noop
5. **E Deck 控制器** (L771-952): 核心状态机
   - state: `current`(int), refs: current/currentTarget/currentOffset(拖拽基线)/slideW/起点距离/isDragging
   - 拖拽: mousedown/touchstart 记录起点; mousemove/touchmove → distance·(.4:.62) 更新 target; mouseup/touchend → 距离阈值(鼠标 .01 无效→阈值判定; 触摸 .04)，超过 → advance(sign)，否则回弹
   - 滚轮: normalizeWheel → spinY 取反，deadband: |current-target| < .2*slideW 才 advance ±1
   - 键盘: ArrowLeft +1, ArrowRight -1
   - advance(dir): current==1 时瞬移到 -len 处重置（无限循环 wrap），blend 背景色，unroll 旧轨道 drawTrack(±1) 新轨道
   - rAF: `t7`(current, target, .06·dt·(desktop .08:mobile .1)) → `modifiers.x = Math.round(x) % (slideW*len)`；每 slide `moveAlongPath(current + (i-1))`
   - popstate/previousPath 回来时: set 到对应 index, covers 从 ±vh y 落回 (.84s power4.out)
   - resize → 重算 slideW
6. **_=ThemeColor** (L953-962): meta theme-color 管理（不存在则创建）。
7. **G Page** (L963-970): `<E/><EntryHero poster0/><LeaveAbout lazy/><LeavePoster lazy/><LeaveDiscover lazy/>`
   - Q=chunk481 LeaveAbout, H=chunks230+939+5 LeavePoster(inIndex), I=chunk130 LeaveDiscover

**3388 FlipIndex** (93L): data-flip-id 目标 (name1/title body 等)，构建 destination 元素。

**1571 SEOHead** (60L): title/description/og image → next/head meta。

### 3.3 海报页（slug chunk）

**4383 PosterPage** (885L):

1. **j MountainDivider** (L230-246): 底部山峰 SVG path（1920×387 viewBox）
2. **y Hero** (L247-370): `useRive({src: poster.riv, autoplay: false})`（Rive 动画叠在图上, desktop only）；figcaption sticky top-20 标题 SplitText scrub（chars 上飘, power1.in, start top top end bottom bottom）；text autoAlpha→0 scrub；mountain from yPercent 100（mobile only, .6s）；`playAnimation()` imperative → rive.play()
3. **N Description** (L371-460): SplitText lines→words 逐词 opacity 0→1 scrub (start top bottom end top 75%)；postcard y120 autoAlpha 0→1 scrub
4. **F CaveDivider** (L466-492): 顶部洞穴 SVG
5. **V NextPoster** (L493-700): 下一张海报 CTA 段。ScrollTrigger scrub: cover y400→(80:-120) rotate→(-26:-18)；SplitText chars；点击 → Flip 转场回首页（反向 5 组 Flip, scrollTo bottom, stamp g y→±180）；bg 渐变 theme-color (.4s)；cta autoAlpha→0
6. **P EntryOverlay** (L704-870): 直接进入时全屏 intro：lenis stop、html overflow clip、`.gsap:hidden` autoAlpha 1、mountain from yPercent 100 (1s power4.out @.76)、`.gsap:path` attr d step1.unfilled→filled (0.8s power4.in ×2 步骤)、SplitText chars、stamp g y→±180 (power4.out .48)、covers y→0 (expo.inOut)；previousPath 存在时只播 delay .36 → setCursor({indications:["Scroll"]})
7. **D Page** (L871-1060): ReactLenis root smoothWheel autoRaf:false；gsap.ticker.add(t=>lenis.raf(1000t)) + lagSmoothing(0)；useLenis actualScroll>.4vh → setCursor([]) 一次性；article overflow hidden；EntryOverlay + Hero + Description + NextPoster + 3 个 Leave lazy
8. **3553 pathData** (47L): step1/step2 unfilled/filled SVG path d 字符串（邮票齿孔轮廓）

### 3.4 About / Discover

- **about 3754** (374L): Credits 页。ReactLenis root autoRaf:true；标题 SplitText；正文渐入 scrub。
- **discover 6016+8361** (242L): 全部海报网格。PosterCard tilt effect + IntersectionObserver 控制可见性。

### 3.5 共享组件（585 chunk）

**6585 PosterCard** (134L):
- 邮票卡：shadow(L0) / poster(图, z5) / stamp(齿孔, z5) / frame(相框, z1) 四层
- data-flip-id: `${slug}:shadow|poster|stamp|frame`（flipEnabled 时）
- tilt: mousemove 记录 xy → rAF lerp .1 → CSS vars --x-rotation/--y-rotation (±4°) + --x/--y（高光位置）；leave→0deg；IntersectionObserver 控制激活
- 高光: radial-gradient at var(--x) var(--y) opacity group-hover

**2592 Stamp** (85L): 邮票齿孔 SVG（perforation 边缘）。**8810 Shadow** (38L): 投影椭圆。**7366 Frame** (28L): 相框描边。

### 3.6 供应商 chunk 边界（不移植，npm 安装）

| chunk | 内容 |
|---|---|
| framework | react-dom 18.3.1 |
| main | Next.js runtime 14.2.4 (90 模块) |
| 88edb295 | @rive-app/canvas-lite 2.18.0 wasm 加载器 |
| 962/2399 | @rive-app/react useRive |
| 230/6546 | ScrollTrigger + Lenis react 绑定(7073) |
| 577/7749 | SplitText; 643 normalize-wheel; 8864/572/6016/5152 next/dynamic; 3264/4518/6534 fbjs |
| _app/6038 | GSAP core |
| _app/5341 | Flip |
| _app/3937 | react-transition-group |
| _app/6541/7367/9577/2905/... | next/image 及 next 内部 (~25 模块) |
| _app/4715 | @gsap/react |
| _app/512 | clsx |
| _app/4511 内嵌 | zustand vanilla |

## 4. 怪癖清单（照抄不修）

| # | 怪癖 | 行号 | 处置 |
|---|---|---|---|
| Q1 | console.log("distance", a) / ("normalized", t) / ("deltatime", n) / ("routeChangeStart"...) | index L836, L876, slug L1052, 3106 L3668 | 保留 |
| Q2 | React #418/#423 hydration 警告（GSAP 在 SSR HTML 上先改 DOM） | 运行时 | 保留（源站同报） |
| Q3 | Slide click 里 `q.current` 才叫 slideW，deck 的 W() 在 mount + resize 才重算 | index L790 | 保留 |
| Q4 | T TitleTrack 的 name 分割 `\n[0]`，poster 页两行 split("\n")[0/1] | index L466, slug L320 | 保留 |
| Q5 | moveAlongPath: x:.34·e, y:.8·e, scale:1-.0002·e（视差轨迹系数） | index L655 | 保留 |
| Q6 | 拖拽阈值：鼠标以 distance·0.01 是否 ≥1.4px 判翻页（≈140px），触摸 distance·0.04 ≥1.4px（≈35px） | index L806 | 保留 |
| Q7 | EntryHero 里 timeline `e` 外层 + inner context `e` 同名遮蔽 | index L207-210 | 保留（语义一致） |
| Q8 | stamp text-[#5D8BBA] 条件 class（bg==5D8BBA 时强制色） | 585 L120 | 保留 |
| Q9 | lenis: gsap.ticker lagSmoothing(0) 全局副作用 | slug L1052 | 保留 |
| Q10 | parallax:() => {} 空函数 imperative | index L659 | 保留（no-op 怪写法） |

## 5. 复刻直接结论（→ REBUILD_PLAN）

1. 平台层薄：Next 14.2.4 Pages Router SSG + Tailwind 3.4.4，无 CMS/无 API。
2. 自研代码 ~2,900 行（含 _app 布局 ~700），供应商全部可 npm 钉版本安装。
3. 动画体系：GSAP 时间轴 + Flip 转场（5 层 data-flip-id 配对）+ SplitText 逐字/逐行 + ScrollTrigger scrub + DrawSVG 轨道 + Rive（海报页 hero 动画）+ Lenis 平滑滚动。
4. 页面转场：exit 时间轴由页面组件构建（createPageTransition(tl)），全局 SwitchTransition + tl.then 驱动 unmount。
5. 无 sourcemap、无内联 payload 门需求（JSON 数据岛用 _next/data 文件静态伺服即可）。
6. 验收门型：SSR 字节门（40 页 HTML）+ 渲染广度 sweep + 首页交互数值门（advance/lerp/modulo wrap）+ 像素对拍（hero/deck/poster）。

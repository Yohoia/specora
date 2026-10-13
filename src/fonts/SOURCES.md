Manrope（主站字体）：Google Fonts。400/500/600。

@font-face {
  font-family: 'Manrope';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk79FO_F.ttf) format('truetype');
}
@font-face {
  font-family: 'Manrope';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk7PFO_F.ttf) format('truetype');
}
@font-face {
  font-family: 'Manrope';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk4jE-_F.ttf) format('truetype');
}
@font-face {
  font-family: 'Manrope';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/manrope/v20/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk4aE-_F.ttf) format('truetype');
}


品牌样本 Inter、Geist 沿用第二轮下载。Georgia、Helvetica、苹方使用系统字体。Circular 字形以 Helvetica 替代，品牌规范数据仍为设计演示。

规范界面的中文衬线字体资源：Noto Serif SC（思源宋体简体中文），400 字重，通过 `@fontsource/noto-serif-sc@5.3.0` 的 `400.css` 引入，按 Unicode 范围加载 WOFF2 分片。字体由项目自行托管，无浏览器端 Google Fonts 请求。来源：https://fontsource.org/fonts/noto-serif-sc ，许可证为 SIL Open Font License 1.1，完整许可随包保留在 `node_modules/@fontsource/noto-serif-sc/LICENSE`。现有 Manrope、Inter、Geist 与用户 Logo 的加载方式不变。

邮票视觉的 PP Neue Montreal 与 Cenzo Flare 位于 `public/atlas/fonts/`，由 `src/styles/atlas/generated.css` 本地加载；来源记录见 `docs/reference/source-assets.md`。Manrope、Inter、Geist 则通过根布局的 `next/font/local` 加载，两个目录分别服务于不同加载方式。

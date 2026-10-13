# 闲置参考资源归档

这里保存不参与当前页面运行的来源资源，保留原字节供来源追溯，不进入 Next.js 静态导出。

- `images/`：`cloud-left.png`、`cloud-right.png`、`peak.png`、`share.jpg`。
- `posters/`：11 张未被当前 6 品牌采用的海报图。
- `posters-data.json`：原始 16 组完整资料，保留旧站名称、文案、坐标和颜色。活动代码只维护当前使用的静态海报和颜色；Rive 动画与运行时已从仓库移除。

现用视觉资源位于 `public/atlas/`。上级 `assets-manifest.json` 保留当前仍在仓库中的 24 个来源资源的大小与 SHA-256：10 个公开、14 个归档。`storage: public` 的 `path` 是公开 URL；`storage: archive` 的 `path` 是仓库根目录下的文件位置；`previous_public_path` 记录旧 reference 地址，`previous_atlas_path` 记录资源归档前的 atlas 地址。启用备用资源时，须同步活动配置、资源位置与清单。

# Specora 云效 Flow 部署配置

生产域名：<https://specora.yohoia.cn>

流水线使用以下流程：

1. GitHub Actions 将 GitHub 仓库 mirror 到 Codeup。
2. Codeup `main` 分支 push 触发 Flow。
3. Flow 使用 Node.js 24.19.0 与 pnpm 11.25.0 构建 `out/`。
4. Flow 把 `site.tgz` 与服务器部署脚本打包为一个 release tgz。
5. VMDeploy 下载制品到 ECS，执行原子切换。

在云效中创建流水线前，需要先完成两件事：

- 创建 Codeup 服务连接，记录 `serviceConnection` ID。
- 创建 ECS 主机组并加入 `120.55.101.233`，记录 `machineGroup` ID。

然后把 `pipeline.template.yml` 中的 `<CODEUP_SERVICE_CONNECTION_ID>` 和 `<SPECORA_MACHINE_GROUP_ID>` 替换为实际 ID，再按模板创建或更新 YAML 流水线。

> 注意：云效 VMDeploy 下载到 `artifactDownloadPath` 的制品会比 `deploy/package-static.sh` 的输出多一层外层 tgz。部署脚本需要先解出其中的 `specora-release.tgz`，再解出 `site.tgz` 与 `server-deploy.sh`。

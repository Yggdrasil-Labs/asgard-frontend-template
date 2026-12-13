# 工作流

GitHub Actions 配置位于 `.github/workflows/`。日常开发从 `develop` 经 PR 合入 `main`；Release Please 自动维护版本 PR，维护者手动合并。

| 工作流 | 用途 |
| --- | --- |
| `ci.yml` | main/develop push、PR 与手动触发的完整质检、生产构建和高危审计 |
| `release-please.yml` | 分析 main 上的提交并更新版本 PR |
| `create-tag.yml` | 校验指定合并版本 PR 并推送不可变 Tag |
| `release.yml` | 校验固定 Tag，执行完整质检、构建和审计，再发布单个 ZIP |
| `sync-labels.yml` | 手动同步标签 |

普通 CI 用空 `VITE_API_BASE_URL` 构建，再用无头 Chrome 加载首页，检查页面已渲染。Release 默认同源，也支持派生项目提供可选公开源地址；Vite 统一校验生产构建的显式地址。发布无需部署后端，部署时的 API 转发和真实 HTTP 联调由使用方验证。

CI 按 PR 号或 ref 取消过期运行；CI 与 Release 构建都会在成功或失败后保留已有 `coverage/lcov.info` 7 天。Release 从 GitHub 按校验过的提交下载源码归档。构建容器以普通用户解包并运行 pnpm、完整质检、生产构建和审计。宿主只接收独立输出目录中的普通 ZIP 和覆盖率文件；Actions 凭据、缓存端点和 Docker socket 留在宿主。Tag push 首次解析时校验事件 SHA，支持附注 Tag 对象及其对应的提交，手动恢复和发布前复核仍重新解析远端 Tag。Release Please 的标签提示失败只记录警告，不遮蔽版本更新结果。Create Tag 和 Release 共用不取消的发布并发组，Release Please 使用独立并发组。Tag 推送只使用必需的 `RELEASE_TOKEN`；发布构建只读，独立 publish job 使用写权限并下载本轮固定 artifact ID。缺少 Token 或遇到来源、Tag、版本、正式附件冲突时明确失败，不自动改写既有发布。恢复入口和异常 Release 的人工处置见 [README 发布失败后恢复](../README.md#发布失败后恢复)。

Docker 基于 `node:22-alpine`，按 `package.json` 的 `packageManager` 安装 pnpm。发布 Docker 配置及固定 Tag 恢复命令见 [README 发布流程](../README.md#发布流程)。

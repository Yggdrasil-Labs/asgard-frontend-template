# Release Hardening 实施计划

## 目标与背景

精简 1.3.0 发布链路：保留 Release Please → Create Tag → Release，开发经 `develop` PR 合入 `main`，版本 PR 由维护者手动合并。`scripts/release-checks.mjs` 是唯一新增校验模块，使用原生 Node 和 Actions GitHub 客户端，不引入 HTTP 框架。

Node 采用 22 主版本，不锁补丁、不新增 `.node-version`，不修改 mise。恢复 Vite/build 时间及生成声明脚本到 HEAD。移除确定性归档、epoch、manifest/SHA256SUMS 附件、control_sha 协议及自定义草稿恢复/删除逻辑。

## 保留与约束

- Create Tag 手工入口必填已合并的 `release_pr`；自动入口明确关联发布 PR。校验 manifest、package、changelog 版本，稳定版数字顺序、main 祖先关系，并剥离 annotation tag 后比较 SHA；同名异 SHA 拒绝。
- `RELEASE_TOKEN` 缺失即失败，不降级；Token 不进入 URL。Create Tag 与 Release 共用发布并发组（`cancel-in-progress: false`、`queue: max`），同时只运行一个发布流程；Release Please 使用独立组。
- Release 保留手工 Tag 恢复；固定候选 SHA 执行完整质检、构建和 high 级审计。独立 publish job 只用写 Token 上传本轮固定 artifact ID；checkout main 加载小 helper 并复核，不运行 pnpm。构建 job 使用只读令牌按提交下载源码归档，候选代码在隔离容器执行。宿主按固定文件名核对并上传产物。
- 普通 ZIP 沿用 softprops action 且 `overwrite_files: false`。已有正式 Release 且 ZIP 已上传、大小大于零时直接跳过；正式 Release 缺 ZIP、不完整草稿或附件冲突时阻断并人工核查，不清理 starter、不改历史 Tag。
- Docker 使用 `node:22-alpine`，按 `packageManager` 安装 pnpm，冻结安装并设置 `HUSKY=0`；校验 MODE，仅开放 `VITE_API_BASE_URL` 一个公开 ARG。`.dockerignore` 递归排除敏感文件。
- 生产 Release 默认同源，可选公开变量 `VITE_API_BASE_URL` 由 Vite 构建时校验，仅允许无凭据、路径、查询、片段的 HTTP(S) 源地址。无镜像 digest 或精确补丁一致门禁。

## 任务

### T1：发布校验与 Tag

修改 `scripts/release-checks.mjs`、`.github/workflows/create-tag.yml`、`.github/workflows/release-please.yml`。用 Actions 客户端复核来源、三方版本、main 祖先与远端 Tag；Tag 写入仅使用必需的 RELEASE_TOKEN，不把 Token 放入 URL。

### T2：Release 与 Docker

修改 `.github/workflows/release.yml`、`Dockerfile`、`.dockerignore`。固定候选 SHA 执行完整门禁；构建和写入分 job，写任务仅消费本轮固定 artifact ID。已完成正式 ZIP 跳过，草稿/附件异常交由人工核查。

### T3：生产配置与文档

恢复 `vite.config.ts` 和生成声明脚本到 HEAD。更新 README 发布说明、`.github/Workflow.md` 与本计划，写明两条恢复命令、发布配置和验证边界。

## 验收与范围

- Node 22 下静态校验覆盖来源/版本/Tag 冲突；工作流明确权限、固定 SHA、并发、artifact ID 与门禁顺序。
- Docker 配置使用冻结安装、MODE 校验和单一公开 ARG；生产地址缺省时通过同源构建，显式地址不合法时构建失败。普通 CI 检查无配置产物可加载首页。
- ZIP 只上传一次且不覆盖；正式缺失或草稿不完整时失败并等待人工处理。
- 只做与改动直接相关的本地检查。远端 Actions、真实凭据、Docker 引擎及发布后消费者行为单独标记；不宣称这些边界已通过。
- 不修改依赖/锁文件、mise、业务 API；不安装环境工具，不执行提交、推送、远端 Tag/Release 写入或 fork 演练。

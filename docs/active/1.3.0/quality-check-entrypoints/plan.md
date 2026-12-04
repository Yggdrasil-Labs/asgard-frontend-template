# 质量检查入口调整

1. `check` 用于日常开发，执行 ESLint 自动修复和类型检查。`pre-commit` 通过 `check:commit` 检查暂存文件，`commit-msg` 校验提交信息。
2. `pre-push` 通过 `check:push` 在当前工作区执行类型检查、结构检查和全部单测。`check:structure` 集中运行 jscpd、依赖分层检查和 Knip。
3. `check:full` 用于 CI 和发布，运行 ESLint、类型、样式、结构检查、带覆盖率的单测和声明漂移检查。构建和依赖审计由流水线分别执行。
4. 精简为 14 个脚本，更新 README、AGENTS 及现行命令引用。

验收检查四个入口、提交与推送钩子的调用、全量覆盖率和生成声明，并完成本地生产构建。

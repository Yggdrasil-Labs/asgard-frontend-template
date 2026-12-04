---
updated: 2026-11-27
---

# 稳定性

在这个仓库中，稳定性意味着：贡献者持续修改代码时，仍然可以信任 shell、路由协议和公共组件基元保持一致行为。

## 稳定性目标

- 本地开发启动行为可预期
- schema 驱动路由能够稳定标准化
- shell 状态能随导航保持同步
- 公共组件不会悄悄偏离它们的文档契约
- 关键行为出错时，质量检查能尽早失败

## 主要机制

- `pnpm check`：日常 ESLint 修复与独立类型检查。
- `pnpm check:full` 依次检查 lint、类型、Vue/SCSS 样式、重复代码、依赖分层与循环、未使用代码、Vitest 覆盖率和受控声明漂移。覆盖率由单元与集成测试共同生成。任一子项失败时，门禁返回非零退出码。
- `pnpm test --coverage`：保护路由、store、工具函数与组件不变量；行/分支/函数初始门槛为 31/28/24，后续只升不降。覆盖率不能替代场景断言。
- `pnpm types:generate` / `pnpm types:check`：按生产配置刷新/核验受控声明；干净检出无需先构建即可进行类型检查。
- `pre-commit` 通过 `pnpm check:commit` 检查暂存文件，`commit-msg` 检查提交信息，`pre-push` 通过 `pnpm check:push` 检查当前工作区的类型、结构、单元和集成测试。
- GitHub Actions CI：使用相同 check:full，再执行生产构建和 high/critical 依赖审计。当前本地结果不等同远端运行通过。
- 浏览器/E2E：由独立 Bifrost 工程维护；本地静态规则与单元测试不证明实际浏览器交互或真实 HTTP 已验收。

规则位置及精确例外见 [README 代码质量](../README.md#代码质量)；工具版本以 package.json 与锁文件为准。

## 关键区域

- `src/router/`
  路由标准化出错会连带影响菜单、标签页、标题和页面渲染
- `src/app/shell/` 与 `src/layouts/`
  小改动也可能波及整个应用外壳
- `src/stores/`
  这些 store 负责协调 shell 行为，隐式耦合风险较高
- `docs/components/`
  如果这里与实现漂移，即使代码“还能跑”，也会造成理解偏差

## 常见失效模式

- route metadata 增加后没有同步补齐标准化默认值
- 页面层 hack 绕过了 shell 状态流
- 公共组件 API 改了，但文档和测试没更新
- 样式调整不小心破坏了移动端 shell 行为

## 何时更新本文档

以下情况应更新：

- 新增了新的验证层
- CI 门禁发生明显变化
- shell 稳定性假设发生变化

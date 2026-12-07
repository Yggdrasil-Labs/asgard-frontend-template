# AGENTS.md

## 项目概述

`asgard-frontend-template` 是基于 Vue 3 + TypeScript + Vite 的后台前端模板。核心价值：schema 驱动的路由与 shell 布局、可复用 UI 基元（ProForm/ProTable/ProDialog/ProDetail/SearchBar）、开箱即用的工程能力。

## 全局规范

1. 项目约束优先于智能体默认行为。
2. Git 提交：`<type>(<scope>): <中文描述>`（Conventional Commits）。

## 导航：我该去哪里找信息？

### A. 长期约束（只读，修改需架构 RFC）

- 系统分层与技术栈：`ARCHITECTURE.md`
- 业务领域划分：`docs/DOMAINS.md`
- 核心工程信条：`docs/design-docs/core-beliefs.md`
- 可靠性标准：`docs/RELIABILITY.md`
- 安全策略：`docs/SECURITY.md`

### B. 流转文档（每功能一份，可增改）

- 活跃需求：`docs/active/index.md`
- 已归档版本与历史无版本需求：`docs/archive/index.md`（历史记录位于 `docs/archive/legacy/`）
- 技术债务清单：`docs/active/tech-debt-tracker.md`

### C. 元规范（方法论）

- 产品思维：`docs/PRODUCT_SENSE.md`
- 质量评分：`docs/QUALITY_SCORE.md`

### D. 参考与产物

- 外部参考（只读）：`docs/references/`
- 自动生成文档（禁止手改）：`docs/generated/`
- 公共组件契约：`docs/components/`

## 标准工作流（单任务）

1. **读上下文**：需求文档 + 长期约束
2. **先出计划**：非平凡任务在 `docs/active/{version}/{需求}/plan.md` 产出静态计划；版本范围与交付状态记录在同版本 `release.md`
3. **标注假设与风险**
4. **小步分层实施**：不违反依赖方向
5. **行为变化必加测试**
6. **收尾验证**：代码改动执行 `pnpm check:full`；文档改动核对链接和对应实现/示例，按需执行相关检查；生成声明变化用 `pnpm types:generate` 刷新并与源码一起交付
7. **同步文档**
8. **输出变更摘要**

## 开发命令

```bash
pnpm install
pnpm check           # 日常修复 + 独立类型检查
pnpm check:commit    # 暂存文件检查，由 pre-commit 调用
pnpm check:push      # 类型、结构、单元与集成测试，由 pre-push 调用
pnpm check:structure # 重复代码、依赖分层与未使用代码检查
pnpm check:full      # 完整只读质量门禁
pnpm types:generate  # 生成受控类型声明
pnpm lint            # ESLint
pnpm type-check      # vue-tsc
pnpm test            # Vitest 单元与集成测试
# E2E 测试已迁移到独立仓库 bifrost-e2e
```

单元测试放在所属模块的 `__tests__/`，集成测试放在 `tests/integration/`，共享工具放在 `tests/support/`。

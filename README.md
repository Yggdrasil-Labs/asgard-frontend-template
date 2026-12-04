<div align="center">

# asgard-frontend-template

[![CI](https://github.com/Yggdrasil-Labs/asgard-frontend-template/actions/workflows/ci.yml/badge.svg)](https://github.com/Yggdrasil-Labs/asgard-frontend-template/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/Yggdrasil-Labs/asgard-frontend-template/graph/badge.svg?token=8PGPHIE04N)](https://codecov.io/gh/Yggdrasil-Labs/asgard-frontend-template)
[![Release Please](https://github.com/Yggdrasil-Labs/asgard-frontend-template/actions/workflows/release-please.yml/badge.svg)](https://github.com/Yggdrasil-Labs/asgard-frontend-template/actions/workflows/release-please.yml)

</div>

General frontend template. Asgard——kingdom of gods.

## 📋 环境要求

- **Node.js**: 推荐 Node 22（至少 22.22.2）；完整支持范围以 `package.json` 的 `engines.node` 为准
- **pnpm**: 10.34.7（以 `package.json` 中 `packageManager` 为准）
- **操作系统**: Windows、macOS、Linux

## 📁 项目结构

```bash
asgard-frontend-template
├── .github/            # GitHub 配置
│   ├── workflows/      # CI/CD 工作流
│   │   ├── ci.yml                  # 完整质检、构建与高危审计
│   │   ├── release-please.yml      # 自动化发布流程
│   │   ├── create-tag.yml          # 创建 Git Tag
│   │   └── release.yml             # 发布构建
│   ├── release-please-config.json  # Release Please 配置
│   └── .release-please-manifest.json # 版本追踪
├── .husky/             # Git Hooks
├── public/             # 静态资源（favicon、manifest 等）
├── src/
│   ├── assets/         # 静态资源
│   │   └── scss/       # 样式文件
│   ├── api/            # Customer 等页面的 API 消费入口
│   ├── app/            # 应用级 shell 与页面承载
│   ├── components/     # 通用组件
│   ├── composables/    # 组合式函数
│   ├── config/         # 配置文件
│   ├── constants/      # 常量定义
│   ├── layouts/        # Layout 骨架与布局组件
│   ├── locales/        # 国际化资源
│   ├── pages/          # 页面组件（由路由 schema 承载）
│   ├── router/         # 路由协议、schema、标准化与注册
│   ├── stores/         # 状态管理（Pinia / Shell Store）
│   ├── types/          # TypeScript 类型定义
│   ├── utils/          # 工具函数
│   ├── App.vue         # 根组件
│   └── main.ts         # 应用入口
├── tests/              # 测试文件
│   └── setup/          # 测试配置
├── .env.example        # 环境变量示例
├── .gitignore
├── commitlint.config.js # 提交信息规范配置
├── eslint.config.js    # ESLint 配置
├── index.html          # HTML 入口
├── package.json        # 项目依赖
├── tsconfig.json       # TypeScript 配置
├── vite.config.ts      # Vite 配置
└── vitest.config.ts    # Vitest 配置
```

## 🎯 项目特色

### 核心技术

- ⚡ **现代化技术栈**: Vue 3.5 + TypeScript 6 + Vite 8
- 🔧 **开箱即用**: 预配置 ESLint（含格式化规则）、Stylelint、Husky、Commitlint
- 🧪 **单元测试**: Vitest 单元测试覆盖核心逻辑；E2E 测试在独立仓库 bifrost-e2e
- 🌍 **国际化支持**: Vue I18n 多语言支持，内置中英文切换
- 📦 **自动导入**: 组件和 API 自动导入，无需手动 import
- 🧭 **Shell 布局体系**: `AppLayoutRenderer + Default/Blank Layout + AppPageRenderer`
- 🛣️ **Schema 路由**: 通过 `AppRouteRecord/AppRouteMeta`、本地 route schema 和 normalizer 驱动路由注册
- 💾 **状态管理**: Pinia + 壳层状态 Store，统一管理 menu / tabs / keep-alive / responsive
- 🎨 **样式方案**: Sass + Modern Normalize，提供丰富的样式工具

### 开发体验

- 🚀 **快速启动**: 一键安装依赖即可启动开发服务器
- 🔒 **类型安全**: 完整的 TypeScript 类型定义和类型检查
- 📝 **代码规范**: 遵循 `@antfu/eslint-config` 规范，支持自动修复
- 🔄 **Git 规范**: Conventional Commits + Release Please 自动化发布
- 🎯 **路径别名**: 预配置多个路径别名，简化导入路径
- 📚 **完善文档**: AGENTS.md 与 `docs/` 下的规范与设计文档，助力 AI 辅助开发

### 工程化

- 🔄 **CI/CD**: GitHub Actions 执行完整质量门禁、生产构建和 high/critical 依赖审计；E2E 在独立仓库维护
- 📦 **依赖管理**: 使用 pnpm，支持依赖检查和更新
- 🏷️ **版本管理**: Release Please 自动化版本管理和变更日志
- 🧹 **代码质量**: Pre-commit hooks 确保代码质量
- 🔍 **多环境支持**: 开发、测试、生产环境配置
- 📊 **测试**: Vitest 单元测试；E2E 验收在独立仓库 bifrost-e2e 中运行

## 🏗️ 架构概要

模板采用 schema 驱动的 shell 布局体系：页面的菜单、标签页、缓存、布局选择等行为通过 route metadata 集中表达，而非散落在各页面组件中。

详细的分层模型、依赖方向、各层职责与常见修改路径见 [`ARCHITECTURE.md`](./ARCHITECTURE.md)。

## 📦 核心依赖

### 生产依赖

- [Vue 3](https://cn.vuejs.org/) - 渐进式 JavaScript 框架
- [Vue Router](https://router.vuejs.org/zh/) - 官方路由管理器（schema 驱动）
- [Pinia](https://pinia.vuejs.org/zh/) - 状态管理库
- [pinia-plugin-persistedstate](https://github.com/prazdevs/pinia-plugin-persistedstate) - Pinia 持久化插件
- [Vue I18n](https://vue-i18n.intlify.dev/) - 国际化插件
- [@vueuse/core](https://vueuse.org/) - 组合式函数工具库
- [Element Plus](https://element-plus.org/) - 基础 UI 组件库
- [Axios](https://axios-http.com/zh/docs/intro) - HTTP 客户端

### 开发依赖

- [TypeScript](https://www.typescriptlang.org/) - 类型系统
- [Vite](https://cn.vitejs.dev/) - 构建工具
- [Vitest](https://vitest.dev/) - 单元测试框架
- [ESLint](https://eslint.org/) + [@antfu/eslint-config](https://github.com/antfu/eslint-config) - 代码检查
- [Sass](https://sass-lang.com/) - CSS 预处理器
- [unplugin-auto-import](https://github.com/unplugin/unplugin-auto-import) / [unplugin-vue-components](https://github.com/unplugin/unplugin-vue-components) - 自动导入

具体版本号以 `package.json` 为准。

## 🚀 快速开始

### 安装依赖

```bash
# 安装依赖
pnpm install
```

### 开发命令

```bash
# 启动开发服务器（http://localhost:5173）
pnpm dev

# 启动测试环境开发服务器
pnpm dev:test

# 构建生产版本
pnpm build

# 构建测试环境版本
pnpm build:test

# 预览构建结果
pnpm preview

# 预览测试环境构建结果
pnpm preview:test
```

### 代码质量

```bash
# 日常检查：ESLint 自动修复 + 独立类型检查
pnpm check

# 全量只读门禁（与 CI 相同，不修改源码或受控声明）
pnpm check:full

# 源码/自动导入变化后刷新两份受控类型声明
pnpm types:generate

# 比对生产配置重新生成的声明，不写回源码
pnpm types:check

# ESLint 检查
pnpm lint

# ESLint 自动修复
pnpm lint:fix

# TypeScript 类型检查
pnpm type-check
```

### 测试

```bash
# 运行单元测试（Vitest）
pnpm test
```

`check:full` 顺序执行 ESLint（含 Vue 脚本 SonarJS）、类型、Stylelint、重复代码、依赖分层、Knip、覆盖率和声明漂移检查。任一失败返回非零；生成物和报告可写入临时/忽略目录。普通 `pnpm test` 不启用覆盖率，`pnpm test:coverage` 才执行行 31%、分支 28%、函数 24% 的初始门槛；后续只升不降。

`src/types/auto-imports.d.ts` 与 `components.d.ts` 纳入版本管理。日常 type-check 无需 build；生成命令在无旧声明的临时副本使用生产 Vite 配置，检查可发现过期条目，Vitest 和普通 build 不重写这些声明。提交相关源码时一并提交声明变化。

依赖分层由 `.dependency-cruiser.cjs` 定义，`scripts/check-dependencies.mjs` 补充路由 glob 与 Vue 本地自动组件依赖后检查文件环。未知动态模块表达式会失败，需先扩展明确的解析支持；框架外部自动导入、字符串组件选择不推断不存在的内部文件边。

Knip 将五个组件桶、公共字段/API 类型、HTTP/消息工具、Customer CRUD 示例、环境适配和 composables 入口视为模板扩展契约，保留其供消费者使用的导出；其余文件/导出/依赖照常检查。精确依赖例外：`@vue/shared` 为 Element Plus 所需运行时依赖，`modern-normalize` 由 SCSS `@use` 引入。环境模块的默认/具名 env 导出是兼容别名，单独豁免重复导出；不忽略全仓 exports。

pre-commit 执行 lint-staged，ESLint/Stylelint 可修复暂存文件；已配置忽略的文档提示不误拦截，真实代码 warning 仍阻断。commit-msg 执行 commitlint。CI 执行 frozen-lockfile 安装、check:full、build 和 high/critical 审计门禁。

E2E 测试已迁移至独立仓库 [bifrost-e2e](../bifrost-e2e)。

### 依赖管理

```bash
# 检查依赖更新
pnpm dep:check

# 将依赖范围更新到候选版本并安装（会改 package.json 和锁文件，先评估兼容性）
pnpm dep:update
```

## 📝 开发规范

### 提交规范

项目采用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```bash
# 新功能
git commit -m "feat(scope): 添加通用模板能力"

# Bug 修复
git commit -m "fix(scope): 修复路由跳转问题"

# 文档更新
git commit -m "docs: 更新 README"

# 代码重构
git commit -m "refactor(scope): 重构公共组件结构"

# 性能优化
git commit -m "perf(scope): 优化图片加载"

# 测试相关
git commit -m "test: 添加首页交互测试"

# 构建相关
git commit -m "build: 更新 Vite 配置"

# CI 相关
git commit -m "ci: 更新 GitHub Actions 工作流"

# 其他变更
git commit -m "chore: 更新依赖"
```

### 发布流程

项目使用 [Release Please](https://github.com/googleapis/release-please) 自动化版本管理：

1. **开发与合入**: 在 `develop` 开发，检查通过后经 PR 合入 `main`
2. **自动创建 Release PR**: Release Please 自动创建/更新 Release PR
3. **预览变更**: 在 Release PR 中查看版本号和 CHANGELOG
4. **合入发布**: 当准备好发布时，合入 Release PR
5. **自动发布**: 校验发布来源与版本后创建 Tag；固定候选提交执行完整质检、构建和高危审计，再通过现有 Action 发布一个 ZIP。

发布 PR 由维护者手动合并。Node 使用主版本 22，pnpm 版本以 `package.json` 的 `packageManager` 为准；Docker 使用 `node:22-alpine` 并按 `packageManager` 安装 pnpm。发布校验由 `scripts/release-checks.mjs` 提供，使用 Node 内置能力及 Actions 的 GitHub 客户端，不引入 HTTP 框架。Create Tag 复核指定的已合并 `release_pr` 和合并 SHA；校验 manifest、package、changelog 三方版本、稳定版数字顺序、main 祖先关系，并剥离 annotation tag 后比较 SHA。同名 Tag 指向不同提交时拒绝。

Tag 推送需要 `RELEASE_TOKEN`；缺失时失败，不降级使用 `GITHUB_TOKEN`。Token 不放入 URL。Create Tag 与 Release 共用不取消的并发组，Release Please 使用独立并发组。Release 手动恢复仍使用固定 Tag，候选 SHA 通过完整质检、构建和 high 级审计后才能上传。构建 job 只读；独立 publish job 使用写 Token，只下载本轮固定 artifact ID，不运行 pnpm。正式 Release 已有非空 ZIP 时直接跳过；正式 Release 缺 ZIP、不完整草稿或附件冲突均阻断并人工核查，不清理 starter、不覆盖或移动历史 Tag。

#### 发布失败后恢复

先打开 Actions 中失败的运行，查看失败 job、step 和工作流摘要。Release Please 的主要 job 成功但标签步骤失败时，版本 PR/manifest 更新仍是主结果；标签步骤会标为可忽略的警告。检查 main 上是否已有打开的 Release Please PR；有则按需在 PR 页面补上 `🚀 release` 标签，没有则重新运行 Release Please：

```bash
gh workflow run release-please.yml --ref main
```

Create Tag 因来源、候选版本文件、main 祖先关系或更高版本检查失败时，不要直接重复运行。打开失败运行摘要确认候选提交和错误，再检查对应 PR 是否已合并到本仓库 `main`、manifest/package/changelog 首个版本是否一致、候选是否仍为 main 祖先，以及是否已有更高稳定版本。修正源头后再按下面的入口恢复。

从仓库 `main` 执行，替换实际版本 PR 编号或 Tag：

```bash
# 已合并版本 PR 尚未打 Tag
gh workflow run create-tag.yml --ref main -f release_pr=81

# Tag 已存在但发布失败，恢复同一 Tag
gh workflow run release.yml --ref main -f tag=v1.3.0
```

Create Tag 摘要显示同名 Tag 已指向同一提交时，使用上面的 Release 命令恢复，不要再次创建或移动 Tag。若 Release 校验失败，查看 `verify` 的错误和摘要；确认 Tag 仍指向预期提交，且三方版本、main 祖先及候选发布 PR 检查通过后，再用同一命令重试。正式 Release 已有符合要求的非空 ZIP 时，流程会直接跳过上传。

若发布 job 因临时故障失败，且本轮构建 ZIP 仍可下载，使用 `gh run rerun 123456789 --failed`（替换为实际运行 ID）复用原构建产物。若 artifact 已过期，或者修复的是工作流，将修复合入 main 后按原 Tag 发起新 Release。构建缺少 API origin 时修正仓库变量再重试；Tag 内源码或锁文件需要修改时，通过新版本 PR 发布修复。已有更高稳定版本时，原版本受顺序校验限制。

草稿和附件异常需要按 Tag 核对 Release ID、候选 SHA、构建运行和 ZIP 名称。正式 Release 仅缺少 ZIP 时，从该版本已通过全部门禁的运行下载 `release-zip`，核对该运行记录的 artifact ID，解开外层 artifact 后，在现有 Release 上传缺少的版本 ZIP。完整草稿可在同样核对后手动发布；确认是本次失败遗留且放弃的草稿，可只清理该草稿再按原 Tag 补发。遇到同名损坏附件、来源不明或无法取得可信 ZIP 时，保留现场并人工核查；必要时用新版本发布修复。

发布使用必填公开仓库变量 `VITE_API_BASE_URL`，只允许合法的 HTTP(S) origin；标准 inline 脚本校验，不新增运行依赖。Docker 接受 `production`、`test`、`development` 三种 MODE 和单一公开 `VITE_API_BASE_URL` 参数；`.dockerignore` 递归排除敏感文件。发布链路尚需远端 Actions、凭据和消费者验证，本地文档或静态检查不代表这些验证已通过。

在仓库根目录构建本地镜像时，将示例地址替换为浏览器可访问的 API origin。

```sh
docker build --build-arg VITE_API_BASE_URL=https://api.example.com -t asgard-frontend:local .
```

## 🔧 配置说明

### 路径别名

```typescript
// vite.config.ts 配置示例
export default defineConfig({
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@locales': '/src/locales',
      '@scss': '/src/assets/scss',
    },
  },
})
```

### 自动导入

应用源码中的运行时 API 优先使用现有的自动导入清单。类型和清单之外的 API 显式导入。

- **Vue API**: `ref`, `computed`, `watch`, `onMounted` 等
- **Vue I18n**: `useI18n`
- **Vue Router**: `useRouter`, `useRoute` 等
- **Pinia**: `defineStore`, `storeToRefs` 等
- **VueUse**: `useLocalStorage`, `useDark` 等
- **模板组件**会自动解析 `src/components/` 下的组件。Element Plus 模板组件也会按需加载对应样式。
- **动态字段**由组件注册表提供。注册表显式导入需要的组件和样式，schema 使用已注册的名称。
- **消息与确认框**通过 `@/utils/message` 调用，由该模块统一引入对应样式。

业务页面可以从 `@/composables` 导入 `useAppBreakpoint` 和 `useI18nHelper`。`switchLocale` 切换应用语言并保存偏好。`t` 遵循 Vue I18n 的组件作用域，组件可以用自己的语言资源覆盖同名全局文案。

### 环境变量

创建 `.env.local` 文件（参考 `.env.example`）：

```env
# 应用名称
VITE_APP_NAME=Asgard Frontend

# API 基础地址（只到 origin，接口路径自带 /api 前缀）
VITE_API_BASE_URL=https://api.example.com

# 其他配置...
```

**注意**:

- 只有以 `VITE_` 开头的变量才能在客户端使用。
- **生产构建必须显式设置 `VITE_API_BASE_URL`**：缺失时构建产物会在加载期抛错（fail-closed），`pnpm preview` 会看到空白页；开发/测试模式有 localhost 默认值，可省略。

本地对接默认端口为 8081 的 Midgard 时，在 `.env.local` 设置 `VITE_API_BASE_URL=http://localhost:8081`，重启 Vite 后从 `http://localhost:5173` 打开页面。

### HTTP 响应与 Customer 消费

常规 JSON 请求返回完整的 `AxiosResponse<R<T>>`，只有 HTTP 2xx 且 `code === '00000'` 才成功；业务错误可能仍为 HTTP 200。`success` 不作为判定依据，不兼容旧 COLA 信封。线字段、错误码、分页和版本范围见[后端统一契约](../midgard-backend-template/docs/design-docs/arch-api-contract.md)。

`ApiError` 保留 `code`、`httpStatus`、`traceId`、`details`、原响应及原因；旧 `status` 为只读兼容别名。取消原样透传，超时与断网区分；拦截器不弹全局消息，页面消费并显示安全消息。缺少合法信封的 JSON 2xx 是协议错误；显式 blob/arraybuffer、HEAD/OPTIONS 使用原始响应语义，不强制套信封。

Customer 列表发送 `pageIndex/pageSize`，从 `response.data.data` 获取分页对象，回填后端纠正值；ProTable 的本地分页状态仍为 `page/pageSize/total`，由页面转换。编辑保存读取时的 version，缺失不默认成 0。`21001` 定位邮箱，`00004` 映射可见字段并汇总对象/未知/截断错误，`21002` 保留输入且禁止旧版本重提。选择“刷新并重新编辑”并确认放弃输入后，成功读到新详情才替换表单；失败或取消保留输入。处理中的字段/保存/刷新按钮禁用，关闭会使旧会话响应失效。

ProForm 的通用 `setFieldErrors` / `clearFieldErrors` 及清理规则见[组件契约](docs/components/pro-form.md)，组件本身不识别业务码。后端生成样例和复现命令见[契约 fixtures](tests/fixtures/api-contract-r/README.md)；standalone 响应消费测试不等同运行中服务、数据库并发或浏览器验证。

## 📚 相关文档

- 架构与分层约束：[`ARCHITECTURE.md`](./ARCHITECTURE.md)
- AI Agent 导航：[`AGENTS.md`](./AGENTS.md)
- 活跃版本与验收状态：[版本索引](docs/active/index.md)
- 公共组件契约：[ProForm](docs/components/pro-form.md)、[ProTable](docs/components/pro-table.md)、[ProDialog](docs/components/pro-dialog.md)、[ProDetail](docs/components/pro-detail.md)、[SearchBar](docs/components/search-bar.md)
- 共享组件规范：[字段协议](docs/components/shared-field-protocol.md) · [API 约定](docs/components/component-api-conventions.md)
- [Vue 3 文档](https://cn.vuejs.org/)
- [Vite 文档](https://cn.vitejs.dev/)
- [TypeScript 文档](https://www.typescriptlang.org/zh/)
- [Pinia 文档](https://pinia.vuejs.org/zh/)
- [Vue Router 文档](https://router.vuejs.org/zh/)
- [Playwright 文档](https://playwright.dev/)

## 📄 开源协议

MIT License

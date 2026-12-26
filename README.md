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
├── config/
│   └── quality/        # 重复代码、依赖分层与未使用代码检查配置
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
├── tests/              # 集成测试与共享测试资源
│   ├── integration/    # 组件协作、路由、页面和 API 契约
│   ├── fixtures/       # 固定测试样例
│   ├── setup/          # Vitest 环境初始化
│   └── support/        # 共享测试工具
├── .env.example        # 环境变量示例
├── .gitignore
├── eslint.config.js    # ESLint 配置
├── index.html          # HTML 入口
├── package.json        # 项目依赖、命令与提交信息规范
├── tsconfig.json       # TypeScript 配置
├── vite.config.ts      # Vite 配置
└── vitest.config.ts    # Vitest 配置
```

## 🎯 项目特色

### 核心技术

- ⚡ **现代化技术栈**: Vue 3.5 + TypeScript 6 + Vite 8
- 🔧 **开箱即用**: 预配置 ESLint（含格式化规则）、Stylelint、Husky、Commitlint
- 🧪 **单元测试**: Vitest 覆盖单元和集成测试，Bifrost 运行 E2E 测试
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
- 📊 **测试**: 单元测试靠近源码，集成测试和覆盖率一起进入质量门禁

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
- [Vitest](https://vitest.dev/) - 单元与集成测试框架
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
pnpm dev --mode test

# 构建生产版本
pnpm build

# 构建测试环境版本
pnpm build --mode test

# 预览构建结果
pnpm preview

# 预览测试环境构建结果
pnpm preview --mode test
```

### 代码质量

| 场景      | 命令                | 检查内容                                                                                                                    |
| --------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 日常开发  | `pnpm check`        | ESLint 自动修复和 Vue / TypeScript 类型检查                                                                                 |
| 提交代码  | `pnpm check:commit` | `pre-commit` 调用 lint-staged，用 ESLint 和 Stylelint 检查、修复适用的暂存文件。`commit-msg` 单独用 commitlint 校验提交信息 |
| 推送代码  | `pnpm check:push`   | `pre-push` 对当前工作区运行类型检查、结构检查及 Vitest 测试                                                                 |
| CI 与发布 | `pnpm check:full`   | 依次运行 ESLint、类型检查、Stylelint、结构检查、覆盖率和声明比对，任一步失败即停止                                          |

- `check:commit` 和 `check:push` 也可手动运行。
- ESLint 包含 SonarJS 规则，覆盖 Vue 脚本块。可单跑 `pnpm lint`、`pnpm lint --fix` 或 `pnpm type-check`。
- CI 在实际推送的提交上执行冻结安装和 `check:full`，随后执行生产构建和高危依赖审计。

#### 项目结构检查

- **重复代码**由 jscpd 扫描。 [jscpd 配置](config/quality/.jscpd.json)
- **依赖方向与循环**按分层规则检查，涵盖路由 glob 和 Vue 本地自动导入组件。未知动态模块表达式会使检查失败，需要补充明确的解析规则。 [依赖分层配置](config/quality/.dependency-cruiser.cjs) · [检查脚本](scripts/check-dependencies.mjs)
- 自动导入的外部包仍按外部依赖处理。Schema 中的字符串组件名在运行时解析。
- **未使用代码**由 Knip 检查，包括文件、导出和依赖。公开入口涵盖五个组件模块、公共字段和 API 类型、HTTP 与消息工具、Customer CRUD 示例、环境适配和 composables。 [Knip 配置](config/quality/knip.json)
- **Knip 例外**中，`@vue/shared` 供 Element Plus 运行时使用，`modern-normalize` 由 SCSS `@use` 引用。环境模块单独豁免重复导出，以兼容默认和具名 `env` 入口。

单独运行 `pnpm check:structure` 可以执行以上检查。

#### 类型声明

| 命令                  | 用途                                                                          |
| --------------------- | ----------------------------------------------------------------------------- |
| `pnpm type-check`     | 检查源代码类型，可直接使用仓库里的声明                                        |
| `pnpm types:check`    | 重新生成两份声明并比对，发现漂移即失败                                        |
| `pnpm types:generate` | 刷新受版本管理的 `src/types/auto-imports.d.ts` 和 `src/types/components.d.ts` |

- 声明检查和生成均在无旧声明的临时副本中使用生产 Vite 配置。
- 声明写回由 `types:generate` 完成。提交相关源码时一并提交声明变更。

### 测试

| 命令                   | 用途                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `pnpm test`            | 运行单元与集成测试，可传目录或文件路径做定向验证                                                 |
| `pnpm test --coverage` | 生成覆盖率报告。行、分支和函数的当前门槛为 60%、55%、55%（初始基线 31%、28%、24%），后续只升不降 |

- 单元测试放在所属模块的 `__tests__/`，例如 `src/stores/__tests__/menu.spec.ts`。
- 真实模块协作和固定回包契约放在 `tests/integration/`。共享辅助函数位于 `tests/support/`，初始化位于 `tests/setup/`。
- E2E 测试由独立仓库维护。 [bifrost-e2e](../bifrost-e2e)

### 依赖管理

```bash
# 检查依赖更新
pnpm outdated

# 评估兼容性后定点升级，例如 axios
pnpm update axios
```

## 📝 开发规范

### 提交规范

提交信息采用 `<type>(<scope>): <中文描述>`。 [Conventional Commits](https://www.conventionalcommits.org/)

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

1. 在 `develop` 开发，检查通过后经 PR 合入 `main`。
2. Release Please 创建或更新版本 PR。 [Release Please](https://github.com/googleapis/release-please)
3. 维护者核对版本号与 `CHANGELOG.md`，手动合并版本 PR。
4. Create Tag 校验发布来源和版本，再创建并推送 Tag。
5. Release 对固定候选 SHA 执行完整质检、构建和高危依赖审计，发布一个版本 ZIP。

**发布校验与执行环境**

- **构建环境**使用 Node 22。Docker 基于 `node:22-alpine`，pnpm 版本取自 `package.json` 的 `packageManager`。
- **版本与来源**由 Node 内置能力和 Actions 的 GitHub 客户端校验。Create Tag 核对已合并的 `release_pr`、合并 SHA、三处版本文件、稳定版本顺序及 `main` 祖先关系。 [发布校验脚本](scripts/release-checks.mjs)
- **Tag 指向**以提交 SHA 为准，附注 Tag 会先解析到提交。同名 Tag 指向不同提交时拒绝操作。
- **推送 Tag**要求配置 `RELEASE_TOKEN`，缺失时流程失败。凭据通过 `GIT_ASKPASS` 传递。
- **并发控制**下，Create Tag 与 Release 共用一个并发组，进行中的任务会运行至结束。Release Please 使用独立并发组。
- **发布产物**由只读构建 job 生成。独立 publish job 使用写入凭据，下载本轮指定 artifact ID 的 ZIP 后上传。
- 正式 Release 已有符合要求的非空 ZIP 时，流程跳过上传。缺 ZIP、不完整草稿及附件冲突都需人工核查，并保留历史 Tag 指向和 starter 文件。

#### 发布失败后恢复

先在 Actions 查看失败的 job、step 和工作流摘要。

**版本 PR 或 Tag 未生成**

- Release Please 主任务成功时，以版本 PR 和 manifest 更新为准。标签步骤失败会记为警告。
- 已有以 `main` 为目标的版本 PR 时，可在 PR 页面补上 `🚀 release` 标签。缺少版本 PR 时，从 `main` 重跑 Release Please。

```bash
gh workflow run release-please.yml --ref main
```

- Create Tag 校验失败时，先核对候选 SHA 和版本 PR 的合并目标。
- 确认 manifest、`package.json` 和 `CHANGELOG.md` 首个版本一致，候选 SHA 仍是 `main` 的祖先，且当前版本符合稳定版本顺序。
- 修正源头后，用实际版本 PR 编号补 Tag。摘要显示同名 Tag 已指向预期提交时，直接恢复该 Tag 的 Release。

```bash
# 已合并版本 PR 尚未打 Tag
gh workflow run create-tag.yml --ref main -f release_pr=81

# Tag 已存在但发布失败，恢复同一 Tag
gh workflow run release.yml --ref main -f tag=v1.3.0
```

**Tag 已存在，发布失败**

- **`verify` 失败**时，核对 Tag 指向、三处版本文件、`main` 祖先关系和已合并的版本 PR，再用同一 Tag 重试。
- **publish 临时失败且 ZIP 仍可下载**时，执行 `gh run rerun 123456789 --failed`，替换为实际运行 ID，复用原构建产物。
- **artifact 已过期或工作流已修正**时，从 `main` 按原 Tag 发起新 Release。候选 SHA 重新通过门禁后才上传。
- **自定义 API 地址无效**时，修正或移除公开变量后重试。候选源码或锁文件需要修改时，用新的版本 PR 发布修复。已有更高稳定版本时，原版本仍受发布顺序校验限制。

**Release 草稿或附件异常**

- 按 Tag 核对 Release ID、候选 SHA、构建运行和 ZIP 名称。
- **正式 Release 缺 ZIP**时，从该版本已通过全部门禁的运行下载 `release-zip`。核对 artifact ID，解开外层 artifact，再向现有 Release 补传版本 ZIP。
- **完整草稿**核对后可手动发布。确认是本次失败遗留且已放弃的草稿，可单独清理后按原 Tag 补发。
- **同名损坏附件、来源不明或缺少可信 ZIP**时，保留现场并人工核查。必要时用新版本发布修复。

#### 发布与部署

- **构建**：直接执行 `pnpm build` 即可生成同源版本。Docker 默认使用 `production`，也支持 `test`、`development`。镜像构建排除各层级的 `.env*` 文件。
- **发布**：模板 ZIP 默认不绑定后端域名，无需设置 API 地址或启动后端。派生项目可通过公开仓库变量 `VITE_API_BASE_URL` 指定构建地址。推送 Tag 所需的 `RELEASE_TOKEN` 仍需单独配置。
- **部署**：静态站点可直接加载首页。使用 Customer 示例时，由网关将同源 `/api/*` 原样转发到后端，其他请求交给前端。镜像内置的 Nginx 仅服务静态文件，未转发的 `/api/*` 返回 404，避免误回首页。跨域部署需指定公开 API 地址并在后端允许站点来源。

```sh
# 同源部署
docker build -t asgard-frontend:local .
# 跨域部署
docker build --build-arg VITE_API_BASE_URL=https://api.example.com -t asgard-frontend:custom .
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

本地开发默认留空 `VITE_API_BASE_URL`，请求同源 `/api` 并经 Vite 代理转发至 `http://localhost:8081`（兼容 `localhost`、`127.0.0.1`、局域网与自定义端口）。测试模式默认直连 `http://localhost:8081`。启动后从 `http://localhost:5173` 打开前端。仅开发时覆盖后端地址可使用 `.env.development.local`，参见 [.env.example](.env.example)。

生产构建将未设置、空字符串和纯空白视为同源。显式设置 `VITE_API_BASE_URL` 时直接请求该 HTTP(S) 源地址，如 `https://api.example.com`。接口已包含 `/api` 前缀，生产构建会拒绝带路径、查询、片段或凭据的地址。所有 `VITE_` 变量都可能对浏览器可见，请勿填入密钥。修改后需重启开发服务器或重新构建，启动静态容器时设置变量无法修改已有产物。

### HTTP 响应与 Customer 消费

**升级到 1.3.0**：使用旧 COLA 响应的派生项目需同步迁移拦截器、分页和编辑表单。已有 Customer V1 库应先停写，完成 V2 迁移并切换前后端后再恢复写入，详见 [Midgard 迁移说明](../midgard-backend-template/docs/design-docs/arch-api-contract.md#130-升级与迁移)。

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

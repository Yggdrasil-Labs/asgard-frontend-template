# 运行时稳定性与工程配置加固计划

**归属版本**：1.3.0

## 目标与上下文

针对模板仓库现阶段在首屏国际化、路由兜底与标题同步、Axios GET 参数处理、Nginx 响应头与缓存、构建拆包及类型/测试配置方面存在的具体隐患进行集中修复与加固，并补齐对应单元与集成测试保护。

## 假设与风险

- **环境变量校验边界**：`VITE_API_BASE_URL` 缺失时的 fail-closed 仍保留在 `src/config/env.ts`（运行加载期）与 `Dockerfile`（容器构建期），不在 `vite.config.ts` 中强制阻断未传参的普通 `pnpm build`（避免破坏 `.github/workflows/ci.yml` 当前的 `pnpm build` 步骤）。
- **覆盖率统计边界**：遵循 `docs/active/1.3.0/local-quality-system/plan.md` 约定，不缩小 `vitest.config.ts` 的 `coverage.include` 统计范围，仅同步 `__APP_VERSION__` 并在核实实测值后只升不降地收紧阈值。
- **依赖分层约束**：路由入口更新标题所需的 `src/utils/initApp.ts` 和 `src/locales/i18n.ts` 由 `config/quality/.dependency-cruiser.cjs` 精确放行，继续由依赖检查阻止循环。
- **已有未提交配置迁移**：工作区当前已包含将检查器配置移入 `config/quality/` 的本地改动，本计划在其基础上实施，不回退现有改动。

## 任务拆解

1. **首屏国际化初始化与备用语言注册**
   - `src/locales/i18n.ts` 并行加载首选和备用语言包，首屏与启动期间的语言切换共用 5 秒等待上限。首选加载失败或到达上限时，使用可用的备用译文，同步页面语言并保留已保存的偏好。
   - `src/main.ts` 在注册路由与挂载前等待 `initI18n()`。所有语言包均已失败或到达上限时仍没有可用译文，则显示随入口打包的提示，允许用户重新加载当前页面。
   - 补充单元测试覆盖默认初始化、并发切换竞态与备用语言回退。

2. **路由 404 兜底、子路径适配、分片恢复与多语言标题**
   - `src/pages/not-found.vue`、`src/router/app-route-schema.ts`、`src/types/vue-router.d.ts`：新增 `NotFound`（`/:pathMatch(.*)*`，`blank` 布局、隐藏菜单与标签页）路由与页面。
   - `src/router/types.ts`、`src/locales/{zh-CN,en-US}/common.json`、`src/stores/{menu,tabs}.ts`、`src/layouts/DefaultLayout.vue`：支持 `meta.titleKey`，使页头、侧栏菜单与标签页随语言切换联动（同时保持 `AppSider`/`AppTabs` 纯展示组件形态，不引入组件内 `useI18n` 强依赖）。
   - `src/router/index.ts` 使用 `createWebHistory(import.meta.env.BASE_URL)`。导航成功后更新标题和壳层状态，并清除刷新标记。译文更新后同步浏览器标题。仅最新导航的分片失败可恢复同源目标，保留子路径、查询参数和锚点。同一文档显式整页刷新，受刷新标记限制。
   - 同步 `config/quality/.dependency-cruiser.cjs` 必要精确放行并补充子路径恢复与标题回归测试。

3. **Axios GET 请求参数与缓存开关加固**
   - `src/utils/api/request.ts`、`src/utils/api/http.ts`：在请求拦截器中复制 `URLSearchParams` 后再为本次请求注入时间戳（不原地改写调用方对象），保留显式传入的 `_t`，并支持 `cache: true` 跳过时间戳。
   - 补充 `URLSearchParams` 复用、`cache: true` 与显式 `_t` 场景单元测试。

4. **Nginx、Vite 拆包、类型检查与 Vitest 配置修正**
   - `nginx.conf` 保留静态资源的安全响应头。带 8 位内容哈希的 Vite 产物使用长期缓存，`/vite.svg` 等未版本化的资源每次使用前重新验证，缺失资源返回 404。`index.html` 禁止缓存。
   - `vite.config.ts`：收紧 `manualChunks` 对 `vue` / `element-plus` 等第三方依赖的路径匹配。
   - `tsconfig.node.json`、`package.json`：将 `vite.shared.ts` 纳入 `tsconfig.node.json`，并让 `pnpm type-check` 同时校验 `tsconfig.app.json` 与 `tsconfig.node.json`。
   - `vitest.config.ts`：从 `package.json` 读取 `__APP_VERSION__`，并在确认实测覆盖率后适当收紧阈值。

5. **验证与文档同步**
   - 按需执行 `pnpm types:generate`，完成 `pnpm check:full` 与 `pnpm build` 验证。
   - 更新 `docs/active/1.3.0/release.md` 登记本需求范围与验证摘要。
   - Bifrost 壳层 E2E 固定使用 `zh-CN`，使中文菜单和标签文案断言独立于浏览器默认语言。

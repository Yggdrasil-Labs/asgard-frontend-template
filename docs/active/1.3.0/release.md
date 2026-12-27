# 1.3.0 版本记录

## 版本摘要

- **版本**：1.3.0
- **状态**：本地收尾验证通过，待远端 CI 和发布。模板构建默认同源，真实 HTTP 联调与部署环境另验。
- **目标**：围绕消除技术债提升项目质量：文档治理与后端对齐、建立参考 Mimir 分层设计的本地质检体系、对接后端统一的 `R` 响应契约、核查发布链路与使用文档。
- **跨项目协同**：`api-contract-r` 依赖 Midgard 1.3.0 的 `error-contract-r` 与 `data-consistency`。契约规则以后端 [HTTP API 响应与错误契约](../../../../midgard-backend-template/docs/design-docs/arch-api-contract.md) 为唯一来源，本仓库不复制。

## 需求交付

需求目录在进入实施并编写计划时建立。

| 需求 | 路径 | 简述 | 依赖 | 状态 |
|------|------|------|------|------|
| governance-alignment | [实施计划](governance-alignment/plan.md) | 核验并归档 3 项无版本需求；文档改为版本化结构；修正技术债清单与后端交叉引用 | 无 | 已完成（文档范围；历史运行验收边界见下文） |
| local-quality-system | [实施计划](local-quality-system/plan.md) | 引入 sonarjs、jscpd、dependency-cruiser、stylelint、knip；`check`/`check:full` 两级入口；覆盖率阈值生效；恢复 husky；`type-check` 与 build 解耦；复核 `pnpm.overrides` | 无 | 已实现，本地全量门禁及 1e84fbf 的远端 CI 通过 |
| api-contract-r | [需求](api-contract-r/spec.md) · [设计](api-contract-r/design.md) · [计划](api-contract-r/plan.md) | 拦截器按 `R` 判定；类型重写；分页与字段级校验错误；编辑回传 `version`；领域错误码交互；后端来源明确的契约样例驱动测试 | Midgard error-contract-r、data-consistency（本地已实现） | 已实现，本地全量门禁通过；真实 HTTP 待验收 |
| release-hardening | [实施计划](release-hardening/plan.md) | 精简发布来源校验、固定候选门禁、单 ZIP 发布及 Docker 公开配置 | 无 | 已本地提交 2566688；本地门禁、构建及复审通过；12 月 2 日本地发布审计通过，Docker/远端演练待验证 |
| docs-consistency | [维护计划](docs-consistency/plan.md) | 按当前实现核对入口、组件使用说明与版本状态，修复失效引用 | 无 | 已完成（文档范围；验证见下文） |
| frontend-simplification | [实施计划](frontend-simplification/plan.md) | 统一应用内环境配置与语言状态，共用构建和测试配置，保留模板扩展入口 | local-quality-system | 已本地实现，完整门禁、生产构建及浏览器语言切换与刷新验证通过 |
| pro-component-stability | [实施计划](pro-component-stability/plan.md) | 修复表单校验和重置、筛选联动与恢复、弹层关闭、表格选择与排序 | 无 | 已本地实现，284 项测试、完整质量门禁、生产构建及五个示例页浏览器验证通过 |
| quality-check-entrypoints | [实施计划](quality-check-entrypoints/plan.md) | 精简命令并按日常、提交、推送和 CI 编排检查 | local-quality-system | 已本地实现，日常检查、提交与推送钩子、全量门禁和生产构建验证通过 |
| test-layout | [实施计划](test-layout/plan.md) | 单元测试随模块放置，集中维护集成测试和共享资源 | local-quality-system | 已本地实现，40 个文件、284 个用例通过，逐文件覆盖结果一致，完整门禁和生产构建通过 |
| quality-and-runtime-hardening | [实施计划](quality-and-runtime-hardening/plan.md) | 修复首屏 i18n 竞态与 fallback 注册、新增 404 与多语言标题联动、加固 GET 参数与 Nginx 安全头、优化拆包与类型/覆盖率门禁 | local-quality-system | 已本地实现，43 个测试文件、326 项用例、完整质量门禁与生产构建通过 |

推荐顺序：governance-alignment 与 local-quality-system 先行（与后端并行），使 api-contract-r 的新代码从一开始即受门禁约束；release-hardening 可随时插入。

### 各需求的范围与验收要点

**governance-alignment**

- 逐项核对 `security-deps-audit-fix`、`code-governance-round-1`、`code-governance-round-2` 的计划范围与实际提交和验证证据；已完成的整体归档到 `docs/archive/`，未完成部分转入 1.3.0 或登记技术债。
- 文档治理向后端对齐：`docs/active/{version}/release.md` 加需求目录；`active/index.md` 按版本导航；`archive/index.md` 补齐归档记录；同步更新 AGENTS.md 中的路径说明。
- 技术债清单核实现有 4 项；修正与后端 TD-009 对应条目的编号引用（错误契约债由 api-contract-r 关闭）；登记 local-quality-system 摸底中发现但本版本不处理的问题。

<a id="local-quality-system"></a>

**local-quality-system**

- 工具：`eslint-plugin-sonarjs`（叠加 antfu 预设，对应 PMD）、`jscpd`（对应 CPD）、`dependency-cruiser`（对应 ArchUnit）、`stylelint`（scss 与 vue）、`knip`（未使用文件、导出与依赖）。配置文件放在各工具默认位置，不做共享包。
- 分层规则：`pages` 可依赖 `components`、`api`、`utils`、`stores`；`components` 不依赖 `pages`、不直接调用 `api`；`utils` 不依赖 `pages`、`components`；禁止循环依赖。`src/` 下另有 `app`、`composables`、`config`、`constants`、`layouts`、`locales`、`router`、`types`，实施时逐一确定其层级后定稿。
- 入口：`pnpm check` 执行 ESLint 自动修复和类型检查。`pnpm check:full` 执行 ESLint、类型、样式、结构、覆盖率和声明漂移检查。
- 入口命名已于 2026-11-27 确认为 check/check:full：pnpm 10 会把 precheck 作为 check 的前置脚本，不采用该命名。
- `type-check` 与 build 解耦：实施前因两份声明由 Vite 插件生成且被 gitignore，必须先 build（见提交 `1c53764`）；现已跟踪 `src/types/auto-imports.d.ts`、`components.d.ts`，通过 `types:generate` 刷新并在全量检查中校验漂移，Vitest 不覆盖生产声明。干净检出可独立执行 type-check。
- CI 执行 `pnpm check:full`、`pnpm build`、`pnpm audit`，与本地同一入口。
- 覆盖率：行、分支、函数分别设置阈值，初始阈值经用户确认取摸底实测值向下取整：行 31%、分支 28%、函数 24%，启用后只升不降；已替换原未在 CI 执行的行 60% 阈值；测试命令带 `--coverage` 使阈值生效。
- Husky 钩子中，`pre-commit` 调用 `check:commit`，`commit-msg` 使用 commitlint，`pre-push` 调用 `check:push`。
- 环境：配置 `engines` 与 `packageManager`，与 `mise.toml` 的 Node 22 一致。
- 存量违规：先摸底记录基线，修复至零违规；误报或刻意写法就近禁用并写明原因；不使用基线文件冻结存量。
- `pnpm.overrides`：逐个尝试移除，前提是 `pnpm audit` 保持 0 个 high 漏洞；无法移除的保留并写明原因。
- 验收：临时普通副本分别引入重复代码、违反分层、复杂度超标、覆盖率不足、未使用导出、不规范提交信息，对应门禁均返回非零；正常代码 `pnpm check:full` 零违规通过。

<a id="api-contract-r"></a>

**api-contract-r**

- 重写 `src/utils/api/request.ts`：先判定 HTTP 状态与 `R.code`，统一抛出 `ApiError{code, message, httpStatus, traceId, details?}`；保留超时、取消、网络错误的既有判序。
- 重写 `src/types/api/response.ts`：`R<T>`、`PageResult<T>`、`ValidationErrorData`。
- Customer 页面：分页参数改为 `pageIndex`/`pageSize`；编辑回传 `version`；`00004` 的字段错误映射到 ProForm 字段；`21001` 高亮邮箱字段；`21002` 提示数据已被修改并提供刷新操作。
- 验收：以后端受管序列化/standalone 输出的 JSON fixture 驱动拦截器与 Customer API 单元测试，覆盖成功、`20001`、`21001`、`21002`、`00004`、400、500、超时、取消、网络错误。

**release-hardening**

- 按[实施计划](release-hardening/plan.md)保留 Release Please → Create Tag → Release；开发经 PR 合入 main，版本 PR 手动合并。
- 仅一个 `scripts/release-checks.mjs` 校验模块；Node 22 主版本；候选 SHA 完整质检、构建和 high 级审计；单 ZIP 附件，异常发布状态交人工核查。
- Docker 使用 `node:22-alpine`，默认同源，可通过公开 `VITE_API_BASE_URL` 指定后端源地址；Actions、Docker 引擎和发布后消费者仍需各自证据。

## 独立交付

| 交付 | 范围 | 状态 |
|------|------|------|
| dependency-refresh | [七批依赖升级计划](dependency-refresh/plan.md)：21 个直接依赖定点升级；适配 antfu 换行规则与 Vite 源映射配置 | 本地门禁、构建、冻结安装及模拟接口浏览器冒烟通过；1e84fbf 的远端 CI 通过 |

## 最终验证摘要

### governance-alignment（2026-11-27）

- 已按 [计划](governance-alignment/plan.md) 核验三个历史无版本需求并迁入 [legacy 归档](../../archive/index.md#legacy-requirements)，保留原计划字节内容，另附逐项实现、提交、验证来源与剩余项。未追认版本，历史记录归档不等于当前运行验收通过。
- 已统一版本导航、AGENTS 路径与文档系统说明，修正 QUALITY_SCORE 的失效入口；核验原有 4 项债务，更新 override 现状，并新增 [错误契约债](../tech-debt-tracker.md#api-contract-r)，修复后端 TD-009 对前端不存在的“第 10 项”的引用。
- 历史证据：keep-alive 最终由 f1ffafd 改为文件名映射；type-check 由 1c53764 增加 build 前置。244ddd0 提交说明记载当时审计与门禁通过，未找到原始审计报告，不作为当前安全或 CI 结论。
- 运行验收剩余项：local-quality-system 承接当前安装、类型检查、单测、构建与审计，并补核生产产物日志；api-contract-r 承接响应消费与 B4 判序回归。浏览器缓存/HMR 没有本次验证证据；Bifrost 仍沿用本版本排除范围。
- 本地文档验证：docs-evolve 的 lint-docs.mjs 退出 0（0 错误、0 警告）；检查本批 15 份 Markdown 的 66 个相对链接与锚点均可达，三个原计划与 HEAD 字节一致；git diff --check 通过。docs/generated 仅有注册表，本次没有改变其数据源，未手改生成文档。
- 验证边界：本批未修改源码、锁文件或 CI，未运行应用门禁、安全审计、浏览器/E2E 或远端 CI；历史验收未闭合项继续由交付说明及技术债追踪。

### local-quality-system 摸底（2026-11-27）

- 基准：前端 HEAD dfe458c，起始工作区干净；WSL、实际 Node 22.23.3、pnpm 10.34.7。现有工具链 ESLint 10.13.0、Vite 8.3.5、Vitest/coverage-v8 5.0.5、vue-tsc 3.3.14；本轮未安装或升级依赖。
- 原生命令实测：pnpm lint 退出 0（约 6.63 秒）；pnpm type-check 退出 0（约 9.23 秒，含一次成功生产构建）；pnpm test 退出 0，29 文件/95 测试通过（约 3.44 秒）。计时为本机单次观测，不承诺性能目标。
- 开启 coverage 后仍为 95 项通过，但命令因现有行阈值 60% 未达而退出 1。原 include=src/** 还将 SCSS 送入脚本解析器；以命令行将 include 收窄为 src/**/*.{ts,tsx,vue} 后，解析警告消除，覆盖率为行 31.15%（620/1990）、分支 28.42%（369/1298）、函数 24.93%（197/790）、语句 30.35%（653/2151）。全量入口与阈值尚未实施，不能记为门禁通过。
- 覆盖率复现：pnpm test --coverage.enabled --coverage.include='src/**/*.{ts,tsx,vue}' --coverage.reportsDirectory=<临时报告目录> --coverage.reporter=text --coverage.reporter=json-summary；相关 CLI 选项见 [Vitest coverage 文档](https://vitest.dev/config/coverage.html)。普通 CI 的 pnpm test 当前不启用覆盖率。
- 补充只读检查：生产构建的 23 份 JS 中，request.ts 的 5 类 DEV 日志标记均无匹配；这只证明本次产物无这些标记，不代表浏览器运行验收。已有 hooks wrapper 可用，但 pre-commit/commit-msg 只有注释；当前 ESLint 有效配置未启用 sonarjs/复杂度规则。
- 临时 ESLint cyclomatic complexity>15 探针报告两个热点：route-normalizer.ts=22、utils/api/request.ts=19。该指标与 Sonar 认知复杂度不同，不作为 sonarjs 实际违规数。
- 静态扫描 95 份 TS/Vue（不含两份生成声明），识别 198 条唯一内部文件边；含/不含类型两图均无循环，现有四类禁止边为 0。模板、动态字符串及转换后图存在方法边界；未运行 dependency-cruiser，不能声称其门禁已验证。
- pnpm 生命周期最小夹具证实 precheck 会在 check 前自动执行；用户选择 check/check:full。用户另确认覆盖率初始 31/28/24，接入后只升不降。
- 当前 pnpm audit --registry=https://registry.npmjs.org --json：0 high/critical、1 moderate（minimatch，来自 antfu→typescript-eslint 链；GHSA-g3hv-75wg-m249）。无阈值限制的 audit 退出 1，不写作 0 漏洞。沙箱内最初被代理连接 EPERM 阻断，结果来自获准的沙箱外只读调用；未修改 override。
- 新检查器及 Vue/SCSS 解析配套尚未安装，真实违规规模与版本兼容性留实施 T1 实测；本次只形成 [计划](local-quality-system/plan.md)，不把静态探针当作新工具报告。运行日志、JSON/LCOV 与探针均在临时目录，不入库；远端 CI、Bifrost E2E 和真实 HTTP 未验证。

### local-quality-system 本地实施与验收（2026-11-27）

- 已接入 SonarJS 4.2.3（antfu 配套规则同时覆盖 Vue 脚本）、jscpd 5.4.3、dependency-cruiser 18.9.0、Stylelint 17.16.0/SCSS 配置 17.0.0、Knip 6.48.0；实际版本以锁文件为准。Stylelint 18 初装存在 peer 不匹配，改选 Node 22 兼容组合并刷新两个 csstools 传递依赖；未升级应用框架。
- 已建立 check/check:full；type-check 独立于 build，两份生成声明纳入版本管理。types:generate/types:check 在无旧声明的临时副本按生产配置生成/比对；Vitest 和普通 build 不写声明。Node 声明为 ^22.22.2 || ^24.15.0 || >=26.0.0，匹配现有工具链要求；最终验收固定使用 Node 22.23.3、pnpm 10.34.7。
- 首轮真实存量：Vue 脚本 SonarJS 1 处重复函数；jscpd 3 组重复；Stylelint 在对齐现有 BEM 后 169 条；Knip 结果逐项核对后保留公开模板入口，仅清理无消费者的内部导出、旧 E2E 索引和无用聚合文件。精确例外及理由见 [README](../../../README.md#代码质量)。
- 修复采用共享字段分组、示例日期字段工厂和 shell 按钮 mixin；字段分组新增 2 项回归，覆盖隐藏字段影响的分组顺序、空组、引用及输入保持。样式保留 Safari 15 媒体查询/前缀和已有无障碍 clip 语义，不更改 R 响应契约。
- 原生分层图补充 glob/模板组件/已知 locale JSON 边，再执行完整文件图循环检查。最终图为 192 条内部原生边（72 条类型边）、7 条 glob、1 条模板自动组件、2 条 locale 资源，0 违规；不把目录双向引用当文件循环。未知动态表达式明确失败，以下工程测试数量为当时的验证记录。当前 `check:structure` 调用 `scripts/check-dependencies.mjs` 检查源码依赖，原有 18 项检查器回归用例已移除。
- 最终本地 check、check:full、build 均退出 0，前后受控文件与声明哈希一致；check 未串联全量入口。全量门禁包含 **30 个单测文件 / 97 项测试**及 **18 项工程夹具测试**，全部通过。行覆盖率 **31.68%（623/1966）**、分支 **29.19%（376/1288）**、函数 **25.41%（199/783）**，通过用户确认的 31/28/24 门槛；语句覆盖率 30.89%，未设置额外语句阈值。
- 临时普通副本逐项负例均命中预期工具并使全量入口非零：SCSS/Vue style、认知复杂度、重复代码、反向依赖、循环、未使用文件/导出/依赖、覆盖不足、声明多余/缺失。完整依赖夹具还覆盖 glob/模板参与的循环。暂存错误样式和仅 warning 的 ESLint 夹具使 pre-commit 失败；非法提交消息被拒绝，合法中文 Conventional Commit 消息通过，未创建提交或改用户索引。
- 最终 manifest/锁文件在无 node_modules 的临时目录完成离线 frozen-lockfile 安装；干净普通副本无需先 build 即通过 type-check 和 types:check。生产 JS 未包含 request.ts 的五类 DEV 日志标记，此证据不等同浏览器运行验证。
- 9 条 override 已逐项试移除，7 条在合并验证后移除；KaTeX（移除新增 low）及 tinypool（移除引入 critical）保留，原因及剩余 moderate 由 [技术债第 4 项](../tech-debt-tracker.md#dependency-overrides) 追踪。移除未使用 SARIF formatter、冗余 Iconify 直接依赖；保留有历史修复及当前 Element Plus 源码证据的 @vue/shared。
- 最终锁文件审计：pnpm audit --registry=https://registry.npmjs.org --json 返回 1 moderate、0 high/critical；退出 1 来自未限制等级的审计策略，不是无漏洞。首次最终请求发生 ECONNRESET，重试取得上述有效报告。
- 文档校验与 git diff --check 通过；新增/调整相对链接可达。README 原有 MIT License 链接的 LICENSE 目标缺失（HEAD 已有同一失效链接），未创建或修改许可证；这是本批之外的已有文档问题。
- CI 已统一执行 frozen install → check:full → build → high/critical audit；hook 实际启用。YAML/本地验证不代表远端 CI 已执行；真实浏览器、Bifrost E2E、后端与消费者验收不在本次结果内。
- 独立审查发现的 Node engines 范围与 lint-staged 警告放行问题均已修正并复核；原始维度均 4/5，无未解决发现。中途沙箱 spawnSync EPERM 通过获准的沙箱外本地验收解决，未改测试策略绕过失败；最终日志和临时夹具保存在 /tmp/asgard-quality-final，不入库。

### 分阶段交付核验（2026-11-28）

- 源码清理阶段使用真实暂存快照和该阶段锁文件，在临时普通目录离线安装后运行 lint、构建型 type-check 及测试；97 项测试通过。工具链阶段的独立暂存快照通过离线安装、check:full 和生产构建，包含 97 项单测与 18 项工程测试。
- 提交前补充修复：lint-staged 的 ESLint 命令增加 --no-warn-ignored，避免已配置忽略的文档提示被零警告策略误拦截；显式文档检查返回 0，console.log 警告夹具仍返回非零。真实代码 warning 继续阻断提交。
- CI 配置已核对命令链、触发范围与只读权限；本地提交不代表远端 CI、发布或消费者验收已完成。

### api-contract-r（2026-11-28）

- 按[方案](api-contract-r/plan.md)完成 R/PageResult/校验详情与运行时 guard，统一 HTTP/code 成功判定及 ApiError；普通 JSON 不接受旧信封，完整 AxiosResponse 边界保留。HEAD/OPTIONS/blob/arraybuffer 明确使用 raw；取消、超时、网络、协议与业务错误分层，无自动写重试。
- Customer API 五接口同步分页和整数 version；页面新增列表时序与回包纠正、删除末页单次退页、保存防重、冲突保留输入、确认刷新、失败/删除/取消恢复及弹窗会话隔离。缺失/耗尽版本禁止保存，后端 404 与 HTTP200/20001 不混淆。
- ProForm 新增 setFieldErrors/clearFieldErrors，只匹配 schema 可见精确字段；服务端消息独立持有，未改值失焦/本地依赖校验成功不会隐藏，相同消息可重复显示。支持字段变化、reset/setFieldsValue/submit/clearValidate 范围清理，组件不依赖业务 API；公开文档已同步。
- 从干净后端 af03830 的现有 CustomerHttpContractTest/CustomerResponseSerializationTest 在临时副本重新编译并执行，93 项隔离测试通过，捕获 76 个响应，选取 16 份 JSON。复放的 16 份规范化样例逐字节一致，仅规范化 timestamp、traceId 保留 null。来源、HTTP状态、场景和复现命令见 [fixtures](../../../tests/fixtures/api-contract-r/README.md)；原后端工作区未改，21002 样例仅验证错误映射，不代表真实并发。
- TDD 观察到旧 success 判定误放行、旧二层分页消费、页面无版本/冲突恢复、字段错误 API 与清理遗漏的失败；独立审查发现取消仅按 code 识别会误报，已用 axios.isCancel 同步并取得新增 Red/Green。API 85 项、Customer 21 项、服务端字段错误 14 项新增定向回归与原有测试合并执行。
- 最终 Node 22.23.5 / pnpm 10.34.7 下 pnpm check:full、pnpm build 退出0；**38 个单测文件 / 217 项测试、18 项工程测试全部通过**。行覆盖率 **52.03%（1089/2093）**、分支 **48.36%（723/1495）**、函数 **43.83%（359/819）**，通过既有31/28/24阈值；门禁与构建执行期间全部输入哈希一致；随后四份收尾文档单独更新并做文档校验，源码/测试/声明仍与成功验收快照匹配。types:check 与生产配置声明匹配，不需修改两份受控声明。无新增依赖或锁文件变更。
- 真实 Element Plus 校验测试暴露外部 async-validator 默认导出互操作问题，Vitest 最小配置 inline 两依赖，使真实校验器执行，未 mock 校验行为。首轮全并发 coverage 中路由冷导入超时，单测独跑成功；实测限制 maxWorkers=4 后全部在原5000ms阈值内通过，未提高timeout。types:check 在沙箱 spawnSync EPERM，获准沙箱外运行最终门禁通过，不把环境拒绝当通过。
- 本地127.0.0.1:8080未运行后端，未启动服务、部署或迁移数据库；真实 HTTP、数据库/自动装配、浏览器/Bifrost E2E、远端CI及消费者验收未验证。前端错误契约债与后端TD-009继续开放；这里只声明本地实现与隔离消费测试完成，不声明联调完成。原始本地日志位于 /tmp/asgard-api-r，未入库。

### dependency-refresh（2026-11-28）

- 在起始干净 HEAD `18b0f56` 上按[七批计划](dependency-refresh/plan.md)升级 21 个直接依赖，实际版本与各批目标一致；Vue 三包、Vitest/coverage-v8 及 Stylelint/SCSS 预设分别保持配套。TypeScript 6.0.3、`@types/node` 26.6.6、两个安全 override 及覆盖率阈值均保持不变。
- antfu 10 新增 `reasonable-newline` 触发 308 项存量换行违规，自动修复后重新验收，未禁用规则。53 份源码/测试/配置文件涉及格式适配；只读差异核对未发现业务语义变化，Vue template/style 块逐字一致；词法核对不等于完整 AST 等价证明。两份受控生成声明无漂移、未修改。
- Vite 8.4 将 `css.devSourcemap` 弃用，迁移为 `dev.sourcemap.css`；真实配置解析确认开发 CSS=true、生产 CSS=false、JS 默认值仍为 true，弃用警告消除。开发浏览器冒烟仍观察到 10 条 Element Plus SCSS 源映射跨包警告，涉及全局注入的项目 SCSS，未通过关闭源映射掩盖；生产构建无该警告。
- 每批最终 `pnpm check:full` 与 `pnpm build` 均退出 0，安装无 peer 冲突。最终 Node 22.23.5 / pnpm 10.34.7 下 **38 文件 / 217 项单测、18 项工程测试全部通过**；行覆盖率 **52.05%（1091/2096）**、分支 **48.42%（722/1491）**、函数 **43.83%（359/819）**。最终 manifest/锁文件在无 node_modules 的临时普通目录完成离线 frozen-lockfile 安装，退出 0；pnpm 保持默认阻止未批准的依赖安装脚本，未扩大批准范围。
- 第七批首次与浏览器冷构建并行时，路由壳层测试触及原 5000ms 超时；单独执行该测试通过，定向 coverage 命令因只覆盖单文件、不满足全局覆盖率阈值退出 1。随后停止并行浏览器构建、串行重跑全量门禁与构建均退出 0，未提高超时或降低覆盖率阈值；资源争用是推断，未将首次失败记录为通过。
- 使用已有 Playwright/Chromium 串行执行本地开发服务冒烟：首页/桌面壳层、ProForm 示例、Customer 表格与编辑弹窗/真实表单、带 version=3 的保存、中英文语言菜单、移动端菜单均通过，pageerror 为 0。接口使用 mock R；初轮脚本因重复“编辑”按钮定位歧义失败，限定 tbody 后通过，未为定位问题修改产品代码。未运行 Bifrost 完整套件或连接真实后端。
- 各批有效审计报告均为 **1 moderate、0 high/critical**，剩余 minimatch 风险仍由[依赖技术债](../tech-debt-tracker.md#dependency-overrides)追踪；未限制等级的 `pnpm audit` 退出 1，不能写作零漏洞。验收仅覆盖本地；未推送、发布或验证远端 CI。原始版本元数据、各批备份与日志分别位于 `/tmp/asgard-dependency-candidates`、`/tmp/asgard-deps-upgrade`，不入库。

### release-hardening 精简实施验证（2026-12-01）

- 按[精简计划](release-hardening/plan.md)保留一个原生 Node 校验模块，复用 Actions GitHub 客户端，覆盖发布 PR 来源、三方版本、稳定版顺序、main 祖先及远端 Tag 剥离比较；Tag push 首次解析还核对事件 SHA。完整质检/构建/高危审计后沿用现有 Action 发布单 ZIP；同提交 Tag/完整正式发布跳过，冲突或遗留草稿阻断后人工核查，不自动清理或覆盖历史产物。
- 已移除 `.node-version`、九模块发布工具、确定性归档/三附件与定制草稿恢复；Vite 和声明生成脚本恢复至 HEAD，mise、package.json、锁文件和业务 API 未改。CI/发布用 Node 22 主版本，Docker 仅对齐主版本、项目 pnpm、公开 origin 参数及递归敏感文件排除。
- `pnpm check:full` 退出 0，**217 项应用单测、28 项工程测试通过**（历史记录；随后按用户要求移除其中 10 项发布校验工程测试）；公开示例 origin 的生产构建退出 0。四份工作流 YAML 解析/权限/Action SHA/artifact ID/门禁接线、实际 Tag shell 的临时 bare remote 创建与冲突/缺凭据/临时文件清理、Docker/Release 的公开配置边界验证通过。独立复审原始五维均 4/5，无剩余发现；本地证据位于 `/tmp/asgard-release-simple`，不入库。
- Docker 引擎仍不可用，未验证容器构建、运行或镜像层；真实 Actions 调度、PAT 权限及 fork 发布演练未执行，不将本地夹具当作真实发布成功。实现及失败恢复说明已本地提交为 `2566688`（`ci(release): 加固前端版本发布与失败恢复`）；该提交事实不代表远端 CI、发布或消费者验收。
- 已补充[发布失败恢复说明](../../../README.md#发布失败后恢复)，涵盖版本提案、补 Tag、失败 job 重试及现有 Release 缺少 ZIP 的人工补传。可选 PR 标签失败只记警告。
- 独立安全审计发现：未修改锁文件的 eslint → cross-spawn@7.0.6 命中 [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)，报告包含 1 critical。该次发布审计失败。

### 发布流程审查整改（2026-12-02）

- 手工及 Tag 发布均按候选 SHA 下载源码，候选安装、质检、打包和审计在独立 Node 22 容器内执行。构建后的只读校验和写权限发布仍分开。
- 自动/手工入口、附注 Tag、候选漂移和附件恢复分支已做本地专项验证，本次按维护决定移除这 6 项仓内回归用例。架构地图和领域图的依赖方向见[架构 RFC](../../design-docs/route-and-shell-architecture.md#rfc-修订依赖方向)，待维护者审阅。
- 本地完整门禁通过；实际容器构建与 GitHub CodeQL 结果待远端验证。

### cross-spawn 安全修复（2026-12-02）

- 在 ESLint 10.16.0 的依赖范围内将锁文件中的 cross-spawn 从 7.0.6 更新为 7.1.0。冻结安装通过，ESLint 实际解析到 7.1.0。
- 修复前审计为 1 critical、2 moderate。修复后 `pnpm audit --audit-level=high` 退出 0，剩余 2 moderate。本地 `pnpm check:full` 与配置公开 API origin 的生产构建通过。
- 首轮覆盖率检查中路由导航用例超过 5 秒；单独运行及原配置全量复验均通过，超时原因未确认。

### docs-consistency（2026-12-01）

- 基准为本地 `2566688`，按[维护计划](docs-consistency/plan.md)核对当前源码和配置。README/架构页同步 Vite 8、Pinia 4、Node 范围、真实 CI 门禁与依赖更新命令；修正依赖图方向和失效导航，保留原有 MIT 名称并移除失效的 LICENSE 链接。
- 组件文档明确 ProForm 的同步选项及尚未消费的类型预留项，修正 ProDetail 扩展 schema 示例；补齐 SearchBar 路由/插槽、ProDialog 关闭与异步提交边界，区分 ProTable 本地分页状态与 Customer API 请求协议。所有示例路由以 `app-route-schema.ts` 为准；移除不存在的旧设计/预研链接，线协议继续链接 Midgard 契约。
- 活跃索引与发布加固摘要同步 `2566688` 的本地提交事实；归档索引链接后续验证结果，归档正文和历史验收记录保持原样，生成文档未手改。
- 本地 Node 22.23.5 / pnpm 10.34.7：docs-evolve `lint-docs.mjs`、相对链接/锚点、README/AGENTS 的脚本引用、五个示例路由/页面及五段完整 Vue 示例的 `vue-tsc` 检查均通过；相关现有单测 **22 文件 / 171 项通过**，`git diff --check` 通过。gardening 仅提示 legacy/migrated 缺少版本 release.md；它们是既有历史容器，已有独立索引，未改成发布版本或补造交付记录。
- 本批只改 Markdown，未重跑全量应用门禁、安全审计或远端 CI。真实 HTTP、Docker、发布演练及发布后消费者仍按各自原验收边界保留；未执行提交、推送或发布。

### quality-and-runtime-hardening（2026-12-04）

- 按[实施计划](quality-and-runtime-hardening/plan.md)完成 6 项运行时与工程配置加固：
  - 首选和备用语言包并行加载，首屏与启动期间的语言切换共用 5 秒等待上限。首选包无法使用时可降级到已就绪的备用译文，保留已保存的偏好。两份包均失败或到达上限时仍没有可用译文，则显示可重试的启动提示。
  - 路由新增 `NotFound` 兜底，支持部署子路径。最新导航的 JS 分片或 Vite CSS 预加载失败时，恢复仅限同源目标，并保留查询参数与锚点。成功导航后同步标题和壳层并清除刷新标记。浏览器标题、菜单、标签页和页头跟随译文更新。
  - `src/utils/api/request.ts` 与 `src/utils/api/http.ts`：GET 请求缓存破坏拦截器在注入 `_t` 前先复制 `URLSearchParams`（避免原地改写调用方对象），保留调用方显式传入的 `_t`，并支持 `cache: true` 跳过 `_t` 注入。
  - `nginx.conf`、`vite.config.ts`、`tsconfig.node.json`、`package.json` 与 `vitest.config.ts`：在静态资源与 `/index.html` `location` 块中保留安全响应头并禁止入口 HTML 强缓存；收紧 `manualChunks` 匹配并将 `element-plus` 单独拆包；`pnpm type-check` 同步校验 `tsconfig.node.json`（含 `vite.shared.ts`）；`vitest.config.ts` 对齐 `package.json` 版本号并将覆盖率阈值收紧至行 60%、分支 55%、函数 55%。
- 本地 `pnpm check:full` 与生产构建通过。**43 个测试文件 / 326 项用例全部通过**，覆盖率行 **69.85%**、分支 **62.43%**、函数 **60.82%**（语句 69.20%）。
- Chromium 使用根路径与 `/console/` 两种生产构建，验证了恢复拒绝跨源地址、带锚点的深链接仅刷新一次、子路径保留，以及备用语言包挂起时仍能显示首屏。复审时在根路径验证了中英文菜单、标签和标题，以及旧分片失败后保留最新页面。
- 本机 Nginx 1.24 实测确认入口和 SPA 深链接禁用缓存，带内容哈希的分片保留长期缓存，`/vite.svg` 每次重新验证，分片 404 省略长期缓存头并携带安全头。Chromium 使用中英文分别验证慢响应、单包挂起、双包挂起和明确失败。失败或超时后的重新加载保留路径、查询参数和锚点。Bifrost 壳层测试固定使用 `zh-CN`，Docker 环境下的 Bifrost 用例待运行。

### 发布收尾（2026-12-12）

- 生产构建缺省使用同源 `/api`，可选源地址由 Vite 校验。开发、测试和 Vite 代理默认对接 Midgard 8081。部署时由网关转发 API，模板 ZIP 的生成无需后端服务。标签关闭按钮独占 44 × 44 像素，不再覆盖标题。
- 按锁文件在临时副本执行 `pnpm check:full`，44 个文件、335 项测试通过，语句、分支、函数、行覆盖率分别为 69.41%、62.47%、61.24%、70.07%。生产依赖审计未发现已知漏洞，工具链告警见[依赖技术债](../tech-debt-tracker.md#dependency-overrides)。
- 无地址及显式跨域构建均通过，6 个非法地址均被拒绝。本地 Playwright 1.60.0 + Chromium 连续三次加载首页，移除入口脚本的反例被拒绝。坐标点击验证标题和关闭按钮，拦截请求确认桌面和窄屏同源路径、桌面自定义源地址。
- [main 基线 6e6b1b5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/actions/runs/48796858242) CI、CodeQL 通过；随后已于 2026-12-13 合入 PR #168 至 [main 7eb0360](https://github.com/Yggdrasil-Labs/asgard-frontend-template/actions/runs/49069992325)（含无配置生产构建与无头 Chrome 首页启动验证，CI 与 CodeQL 均通过）。[版本 PR #81](https://github.com/Yggdrasil-Labs/asgard-frontend-template/pull/81) 已同步至 1.3.0；因 `release-please.yml` 使用 `GITHUB_TOKEN`，PR CI 未自动触发。容器与实际发布另验。

### 发版前本地修复（2026-12-26）

- 对齐前后端客户邮箱校验规则：新增 `isValidCustomerEmail` 并在 `customer.vue` 复用，补充 17 项合法与非法邮箱单测，避免 `a@b.c`、`a@b.123`、`a@b..com` 等输入前端放行后被后端 400 拒绝。
- 修复开发模式默认直连绕过 Vite 代理问题：`development` 默认 `API_BASE_URL` 改为 `''`，留空时走同源 `/api` 并经 Vite `server.proxy` 转发至 `http://localhost:8081`；显式设置 `VITE_API_BASE_URL` 时仍直连该地址；同步更新 `.env.example`、`base-url.spec.ts` 与 README。
- 校准文档与工作流注释：README 覆盖率门槛同步为 `60% / 55% / 55%`（初始基线 `31% / 28% / 24%`）；`.github/workflows/release.yml` 中 `softprops/action-gh-release` SHA 注释修正为 `# v3.0.3`。
- 本地验证：`pnpm check:full` 退出 0（ESLint 零警告、类型检查、Stylelint、`jscpd` 0 克隆、依赖分层、`knip`、Vitest **44 个文件 / 353 项用例通过**，语句、分支、函数、行覆盖率分别为 **69.55% / 62.8% / 61.29% / 70.22%**，受控类型声明无漂移）；`VITE_API_BASE_URL='' pnpm build` 退出 0；`release.yml` YAML 解析与 `git diff --check` 通过。本轮改动尚未提交或推送。

## 风险与遗留债务

- **外部依赖**：Midgard error-contract-r/data-consistency 已本地实现；api-contract-r 实施时采集来源明确的受管序列化/standalone fixture，真实应用/V2迁移与HTTP消费验收单独记录。
- **已接受的跨项目破坏**：契约变更后，Bifrost E2E 现有 Customer CRUD spec 将失败。1.3.0 将 Customer CRUD E2E 适配及通过验收留待后续（用户于 2026-11-11 规划时确认）。
- **规则覆盖边界**：本批现有存量已清理；新的动态模块表达式或组件解析方式需要扩展明确的图分析支持，不能以本轮零违规推断未来语法均已覆盖。
- **本版本不处理**：动态路由源、示例页职责拆分、前端规则共享包。

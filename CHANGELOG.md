# Changelog

## [1.3.0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/compare/v1.2.0...v1.3.0) (2026-12-27)


### ✨ Features

* **api:** 对接统一响应与客户版本控制 ([7a9afd5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7a9afd5c86c8866afd8df31bdd309d2fcf8796c5))
* **components:** 补充 data-testid 与 app-shell store 单测 ([fab92e2](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fab92e2c45c1d63ff86c39d6befb607988ff97b8))
* **customer:** 添加 Customer 管理页，对接后端 CRUD API ([e7770f3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e7770f33c192df26c36e7bebe52d3e368a9310e0))
* **customer:** 添加列表搜索过滤功能 ([44fc42f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/44fc42f638c938df45080a8ccf5625bc4dbd48ac))
* **docs:** 增加Harness engineering相关文档内容 ([ae38300](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ae38300e8ecacf9c1c4bb10f1ac4d10d60ae4d26))
* **form:** 支持服务端字段错误展示与清理 ([a6c5622](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a6c56226f9fb7e5bd6c9d4daea4ed615c6aa7239))
* **frontend:** 加固 1.3.0 组件与运行时稳定性 ([#167](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/167)) ([d0a3908](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d0a3908fbd57b6dab50490e8b4d22b81b7c26f4a))
* **runtime:** 完善首屏语言降级与路由恢复 ([c099ed4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c099ed48e024064404c6cac6de85f63146b1128c))


### 🐛 Bug Fixes

* **api:** 评审修正——分页契约类型化与环境变量加固 ([586b95d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/586b95d91facbc0da3380cda17b63794288a6e03))
* **api:** 错误判序修正——超时不再误报网络错误、取消原样透传 ([a609a1d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a609a1d27bf1029ba2454a40c4efae663b49226b))
* **app:** 使用 100dvh 替代 100vh 修复移动端视口高度 ([e7cba92](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e7cba9274bb2e7edce63182d1533a035fa96d4e7))
* **build:** 区分入口与哈希静态资源的缓存策略 ([a6c8ab7](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a6c8ab7e7ed18502596457030954e81a58004bb1))
* **ci:** CI 补充 build + test 步骤并修复 app-sider 测试断言 ([7f64541](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7f645414b1f75cf035a148253c4e6d3c5920a0ac))
* **ci:** 对齐 build-and-test job 的 action 版本至 checkout@v7 和 pnpm/action-setup@v6 ([09c9721](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/09c97214650969b60ce3d1d9191ad09fd9cd55dc))
* **ci:** 构建后执行前端类型检查 ([1c53764](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1c53764529756ad904fa1b19c5195d5481c9634e))
* **ci:** 移除 release-please 工作流的 pull_request 触发 ([5253442](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/525344201c978c84eb9108feb18200e0c88e89b2))
* **config:** 支持无配置发布并默认使用同源接口 ([a4cfb01](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a4cfb018bbd1b9c4ec05181bf1f771699a17845f))
* **config:** 生产配置 fail-closed 并统一 /api 前缀约定 ([344e17d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/344e17de24246c0aacd79365f2361fe6b56c74c6))
* **customer:** 对齐邮箱 RFC 长度规则与双端共享边界样本 ([eff0afc](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/eff0afc64211e903cc222fd271659645dd784004))
* **deps:** upgrade fast-uri to patched 3.1.6 ([#135](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/135)) ([67d0b35](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/67d0b35835cfdb67eff626cbd2d3c9ff1da8f872))
* **deps:** 升级 cross-spawn 修复发布审计阻断 ([039b672](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/039b67231b912370e14a340048132349b4b31f69))
* **deps:** 升级 cross-spawn 修复安全审计失败 ([4b427aa](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4b427aabcb6b1fb1d4561d10ab84097da85081fa))
* **deps:** 升级依赖并修复前端安全审计 ([244ddd0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/244ddd0063550759c6f7e9b39ab2340ab80067cb))
* **deps:** 补齐 Element Plus 所需的共享运行时依赖 ([a9c71c3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a9c71c371803b396ceda9e2bc9dc7ee81c97f057))
* **deps:** 补齐图标编译依赖修复 Vercel 构建 ([754b60b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/754b60bf608867f26402fd020cbbebc909498614))
* **deps:** 通过精准 pnpm overrides 清零开发依赖安全告警 ([bd24876](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/bd24876f05977f7fccc030ca00e82816ca0fd6c1))
* **frontend:** 修复审查 P0/P1 问题 ([6f10653](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6f10653034f1a6eee4bff8b3ee54560855644029))
* **frontend:** 对齐客户邮箱校验并修复开发代理与发布文档 ([f2037b8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f2037b89d56617bf186213fd5f46de0c18e19bcf))
* **frontend:** 对齐邮箱校验、清理无用代码并补齐 1.3.0 工程门禁与依赖升级 ([#173](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/173)) ([54616b9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/54616b90349461f0e50a7da92a4e4311c3258da3))
* **frontend:** 恢复组件样式并兼容模板语言切换 ([#163](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/163)) ([1ba6a41](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1ba6a41b623e7f0c5287f37df9e2ddabf844cc4b))
* **frontend:** 支持无配置同源发布并修复标签页误关闭 ([#168](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/168)) ([7eb0360](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7eb036089bbea6aca7d89dd7b49a908dd4c6b149))
* **http:** 保留 GET 查询参数与显式缓存选项 ([3e31943](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3e31943f2466f2805e59675bcb25c123245eff37))
* **i18n:** 统一语言切换并兼容模板调用 ([4bd3b22](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4bd3b2265886a863279741c1c6564e3752d32d0a))
* **layout:** 跨断点才重置壳层形态并统一 768 断点口径 ([0a9b238](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0a9b2386c657bd6d2ad3018827f57096b97d9372))
* **lint:** 修复 lint 错误（import 排序、console.log、unused 变量） ([9f79076](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9f79076699ae7eb5435bac9849469402493d0b0c))
* **pro-dialog:** 修复叠加弹层与异步关闭 ([7c206ea](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7c206ea131a165c8cc34c309a1e3ac2b4be573a0))
* **pro-form:** 完善表单校验与重置 ([20d68e0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/20d68e0ebfe70e75e8dd20d6f9584aeffc260222))
* **pro-table:** 稳定受控排序和翻页选择 ([3c157b1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3c157b12fa1415f55acd7c2ed54428c2a9e2cf0e))
* **router:** keep-alive 缓存名对齐路由名并移除文件式路由双源 ([37f4dee](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/37f4dee27fc8aa52be860869e480a2adddf973bf))
* **router:** 评审修正——keep-alive include 按文件名映射并清理死 API ([f1ffafd](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f1ffafd9cb7092bec270e05dbd913e77332b8a25))
* **search-bar:** 稳定依赖联动与筛选恢复 ([d7684ab](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d7684aba8d1dc25c63258f2c8053cc3f858f6377))
* **security:** 通过 pnpm.overrides 修复传递依赖安全漏洞 ([69bc846](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/69bc846678affd6e4b700528b0d764340804115c))
* **security:** 锁定传递依赖修复版本，清除 CI 审计高危漏洞 ([ee8917d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ee8917d68267f0825853b24d6f5ab52eadb7eab1))
* **styles:** 恢复 Element Plus 组件按需样式 ([02a1a1e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/02a1a1e574fbef85068227f775c28ae23f07b4e3))
* **tabs:** 避免点击标签标题边缘时误关闭页面 ([7bda720](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7bda7203b8f031aef6d2bab774c1bfecbe64af1a))
* **type:** 重建类型检查门禁并修复 17 个真实类型错误 ([4d976f3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4d976f3d25e021c3c54e78d052ae9055c0c3fb90))
* **vercel:** 允许带点号的页面路径回退 ([c81fb6b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c81fb6bcbca581b5ed61f1e542eb9044d23cc479))
* **vercel:** 支持前端路由直达和刷新 ([33fe14a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/33fe14a3e3dacaa1fb9c24dde18de8294b4946ae))


### 📝 Documentation

* **api:** 同步响应契约方案与验收边界 ([18b0f56](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/18b0f563a1f0fa217ece5bf67be9aa5c1c2ad9bb))
* **architecture:** 修复表格格式对齐 ([01d43fc](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/01d43fcf59265fab18383b6592649c5d38970b44))
* **components:** 校准公共组件用法与示例 ([c58a73b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c58a73b24ae1292f81ed030fa142e744006dcded))
* **governance:** 对齐版本文档治理并归档历史需求 ([dfe458c](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/dfe458cd5ce2619f8bb0d3351a0f863c42bec815))
* **harness:** 迁移文档体系到 harness-docs 最佳实践标准 ([7a433da](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7a433da26f3c277d0097c62e1a90f295960246f2))
* **project:** 对齐前端工程指南与版本记录 ([924d5c0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/924d5c0b4ff001b66b62bbbc3f469164f7874247))
* **quality:** 记录质检规范与本地验收结果 ([a97eed3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a97eed3ed994aaacbfb472a136659e104726962f))
* **release:** 同步前端 1.3.0 发布与部署说明 ([eca2de9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/eca2de95304879bbb9ca2f4c812afbe8d86d0887))
* **release:** 记录组件稳定性修复与验证 ([31bc2d4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/31bc2d4fa9e7a30eb66c4fd539098e56645b8efa))
* **release:** 记录运行时加固与本地验证 ([3931ca8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3931ca8363bbe3ded1e0bfcab6e00cddc375b9a4))
* 同步 README 环境变量文档与生产必填说明 ([fc7309c](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fc7309cf66eb4dfce7f0c1c07904c7f939337bcd))
* 文档质量优化与结构治理 ([4d8f78f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4d8f78f8d98e10524f71d4426270bbe772edfc81))


### ♻️ Code Refactoring

* **api:** HTTP 返回契约真实化并统一 ApiError 错误类型 ([29d0193](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/29d0193cf5c38978989579be4a4da4f311c93b60))
* **api:** 收口请求取消判定并移除页面层 axios 直接导入 ([9bcdd72](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9bcdd72ffda19ad41142254967048264b527fc15))
* **build:** 复用构建与测试配置 ([9f4bc5e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9f4bc5ebba805d23956a4e989cf6b20cb38c7703))
* **config:** 统一环境配置读取方式 ([801a9b1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/801a9b197014921334e7ddb9b5e66e67f4e641c4))
* **e2e:** 将 E2E 测试迁移到独立仓库 bifrost-e2e ([07f7647](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/07f76471320264ecb20c58a1d5fceb97d17ed0c3))
* **frontend:** 清理未使用的 API 工具、废弃别名与环境兼容导出 ([7322f3d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7322f3d44109dfe3a1d05425a9355dfebd0da4ab))
* **i18n:** 精简中英文语言包中未使用的词条 ([2cd0dc4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/2cd0dc4cb07bfc904dd88a7154e74bfff25ea74d))
* **icon:** 移除未启用的本地 SVG 图标链路与零引用图标 ([a224193](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a2241935e6dff288307f07263d0eb184f21a3ef0))
* **imports:** 统一应用源码的自动导入写法 ([f9a78d2](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f9a78d2fe39f868f5a3525e8ccb849aeaf029d2a))
* **quality:** 收敛重复逻辑并清理存量代码 ([f91ec80](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f91ec80ec513b3d16a6580e247801843f03efb6c))
* **quality:** 收紧 knip 入口并移除 http.ts 冗余导出 ([522355a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/522355a583d69f7f6ee2117145d35db9ea4c9687))
* **router:** 增加路由 schema 与 RouteNamedMap 双向编译校验 ([05d60d9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/05d60d9208e71196b15e8daf7991881b049e252e))
* **router:** 移除失效的 definePage 调用与冗余路由自动导入 ([1b6af0e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1b6af0ef0867c7d79d43118ff7ae84ffe4bb84b1))
* **styles:** 清理零引用的 SCSS 混入、函数与变量 ([fca2e09](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fca2e0958676622138e9989a26c307cc914805a8))
* **styles:** 清理零引用的壳层 CSS 变量与 SCSS 映射键 ([31f4218](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/31f42184c2af9c0a6bea782f28b3770a8c3caaf6))
* **styles:** 精简基础重置样式并移除零引用 SCSS 函数与变量 ([8ceb01e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/8ceb01eabee18fbf3fc2ca22c8328845800aa24e))
* **style:** 三轮 token 化，硬编码 px 值引用 shell CSS 变量 ([fe08927](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fe08927680834bb5d339e9fd8746bc5c3721ca5f))


### ⚡ Performance Improvements

* **build:** Element Plus CSS 按需引入，移除全量导入和 manualChunks 阻断 ([2500906](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/2500906c5e9e8fd2959631d7004d0d4546e7a534))


### ✅ Tests

* **frontend:** 整理单元与集成测试目录 ([3198f85](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3198f858342a7380062fdb4a597b69113b681b84))


### 🔨 Build System

* **quality:** 建立本地分层质检与提交门禁 ([111b128](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/111b128d34c16a12c3aee8edf0cd3e59badedd3f))


### 👷 Continuous Integration

* **frontend:** 验证无配置生产构建能渲染首页 ([0f98f58](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0f98f58e0cfde752a9f47e02fae1aef84f1e8f68))
* **quality:** 接入文档链接、Action SHA 门禁与双语语言包对称性测试 ([f51e909](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f51e909bc982289976db01640dd50ba32e9cc340))
* **quality:** 统一持续集成质检入口 ([a9c9ec8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a9c9ec8196c26e35cf0371af9e1a7eb936caa255))
* **release:** 加固前端版本发布与失败恢复 ([2566688](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/25666888df8550f37f8d40aad4be421ccd17ea07))
* **release:** 隔离前端候选构建与发布产物 ([c756010](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c756010dae36c62d66d1244c97195e00e81c728e))
* **release:** 隔离前端发布构建并同步组件契约 ([#162](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/162)) ([6465491](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6465491e6b08ebd1cd22c26aa96ff11ac9c1060c))


### 🔧 Miscellaneous Chores

* **build:** 清理 vite.config.ts 中默认选项与注释死代码 ([4c61fef](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4c61fef51e6e45c186972a3a41a03bc27fc1bdd9))
* **ci:** 为 dependabot 添加 typescript 与 release-please-action 的忽略规则 ([8ea3294](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/8ea3294411397fb2994b48af8aef178ad91c5231))
* **ci:** 清理 dependabot 配置中的无关生态系统 ([7316903](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7316903e555feaa1cbcc552b672f420e778e649b))
* **config:** 收敛前端根目录配置 ([b7dc0a1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b7dc0a10e87149b9359a88b7d02d573b03099409))
* **deps-dev:** bump @types/node from 25.9.5 to 26.2.0 ([4ab042b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4ab042b75be357ac0601f30c5b49605be3fbca1f))
* **deps-dev:** bump @types/node from 25.9.5 to 26.2.0 ([ee5423f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ee5423ff1cad8a8e20eea22205b1b482118302d2))
* **deps-dev:** bump the dev-deps group across 1 directory with 2 updates ([38b0987](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/38b09877e42238817b824f82dc3b1537ee3578fd))
* **deps-dev:** bump unplugin-vue-components from 31.0.0 to 32.0.0 ([9efacd3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9efacd37b74db3d880216d79e70b7273d90c311f))
* **deps:** bump actions/cache from 5.0.4 to 5.0.5 ([a9892e4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a9892e44189ec7104cc7124d71c664cc6767e327))
* **deps:** bump actions/cache from 5.0.5 to 6.1.0 ([151fc2a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/151fc2adc14116433f7b4750c5497aec30a5ea20))
* **deps:** bump actions/cache from 5.0.5 to 6.1.0 ([d35671e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d35671e211f049b664763c39fb766ef182a44d9e))
* **deps:** bump actions/checkout from 6 to 7 ([c699827](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c699827fd9a58e022b52d240969017f3306b3d3c))
* **deps:** bump actions/checkout from 6 to 7 ([e8cd60b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e8cd60b9d47faf2fa210aaa442dd723d084576df))
* **deps:** bump actions/checkout from 7.0.0 to 7.0.1 ([f933416](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f9334165ca889f94e25c230ece5a357a97c9b666))
* **deps:** bump actions/checkout from 7.0.0 to 7.0.1 ([fbd3920](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fbd3920408d58dd46b26a92b3da819862869060b))
* **deps:** bump actions/github-script from 8.0.0 to 9.0.0 ([bf69324](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/bf693244c036886a536ea5ea11d22a084dbb53fb))
* **deps:** bump actions/setup-node from 6 to 7 ([#124](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/124)) ([4853bad](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4853bad6783755711cf3d277b4457821b8a7e304))
* **deps:** bump actions/upload-artifact from 7.0.0 to 7.0.1 ([b7031a6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b7031a63f7919e53905d83b20c334ad1a7c688f1))
* **deps:** bump googleapis/release-please-action from 4.4.0 to 4.4.1 ([b25003d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b25003d113abe21d09511d48d42af404c7161c40))
* **deps:** bump node from 22-alpine to 26-alpine ([fccb2e7](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fccb2e7611d7bf895a0aff26d9d01b349834d996))
* **deps:** bump node from 22-alpine to 26-alpine ([ac36cee](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ac36cee80b060dec96d9e0b4c933f5d70999b692))
* **deps:** bump pnpm/action-setup from 5.0.0 to 6.0.9 ([b526e5c](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b526e5c090fd6955e5058b1a162d3538c386602f))
* **deps:** bump pnpm/action-setup from 5.0.0 to 6.0.9 ([33648c5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/33648c5dbe28d03a425bd488c9b282790cda4b71))
* **deps:** bump pnpm/action-setup from 6.0.9 to 6.0.10 ([07ea79e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/07ea79e5d7558911d777284d5863b7249e037ab7))
* **deps:** bump pnpm/action-setup from 6.0.9 to 6.0.10 ([deb8eaa](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/deb8eaa6155dc5ca3da3db1d8eaccebe93f1089e))
* **deps:** bump pnpm/action-setup from 6.1.0 to 6.1.1 ([#157](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/157)) ([6e6b1b5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6e6b1b5b2303d8161e6002f97fdf5ecdd91b88bf))
* **deps:** bump softprops/action-gh-release from 2.6.1 to 3.0.0 ([4702d6a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4702d6aa1cc14f569ad26a9eb810fe1744d26358))
* **deps:** bump softprops/action-gh-release from 3.0.0 to 3.0.1 ([de90cb1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/de90cb11f4eabedf19a39c9f9bfd1d8d8b76fa76))
* **deps:** bump softprops/action-gh-release from 3.0.0 to 3.0.1 ([3606cd0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3606cd0c542f8cf81bffd6ae21a8ba7129988059))
* **deps:** bump softprops/action-gh-release from 3.0.1 to 3.0.2 ([fcb01db](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fcb01db50c58b723f85567a2197865899a241781))
* **deps:** bump softprops/action-gh-release from 3.0.1 to 3.0.2 ([0d0c855](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0d0c855638a934af8527a183ca47795ad2784ee8))
* **deps:** bump the minor-and-patch group across 1 directory with 11 updates ([04950a6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/04950a6e88cadc3866681e67ae5b73a13eac439e))
* **deps:** bump the minor-and-patch group across 1 directory with 12 updates ([c329a47](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c329a47afe418ca78adf4859e875bc212e623a7d))
* **deps:** bump the minor-and-patch group across 1 directory with 12 updates ([48d1b60](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/48d1b609f04cb6faed36fea9d9167a2fe31e58ba))
* **deps:** bump the minor-and-patch group across 1 directory with 13 updates ([17c84b9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/17c84b95ad9efc3ce474f665816b95c4ebe5aa97))
* **deps:** bump the minor-and-patch group across 1 directory with 13 updates ([b7a1e97](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b7a1e97f1bf63f9fcd16ac13734983ca1e6288c6))
* **deps:** bump the minor-and-patch group across 1 directory with 13 updates ([#166](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/166)) ([f99e62a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f99e62ab4e7e68acffdeed554eb83cdb1ffd1c95))
* **deps:** bump the minor-and-patch group across 1 directory with 14 updates ([#134](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/134)) ([cad900a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/cad900abd42f24b6c5b11d4cf809eaa358a2e505))
* **deps:** 升级 action-gh-release 至 3.0.3 ([#136](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/136)) ([23fd617](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/23fd617cf0f0630ac9409d413f79814748b6d22a))
* **deps:** 升级 Pinia 至 4.1.0 ([#151](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/151)) ([6a85f3b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6a85f3b48c057b3f5aee7d0bfa0fbbe51f259b3b))
* **deps:** 升级 unplugin-icons 至 24.0.0 ([#155](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/155)) ([e819a38](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e819a38e007d3071cab1371e070eff35085a3d96))
* **deps:** 升级 VueUse 至 15.0.0 ([#154](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/154)) ([c0d3aa2](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c0d3aa26f4ae6697ef50bfeb7b6b67db13dfcebb))
* **deps:** 升级低风险 patch/minor 依赖 ([7343944](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7343944f77162e562a199e838a6bb03d0e2d2215))
* **deps:** 升级前端依赖并适配检查规则 ([1e84fbf](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1e84fbff7a51b734cb4df8530af45a044b7c59f4))
* **deps:** 升级前端依赖版本 ([7752be3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7752be3e9eb1d26353bb295ee89084d4eb08e7d0))
* **deps:** 升级前端六项小版本依赖 ([#150](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/150)) ([2941f5f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/2941f5f95f4ada38bde1bb3cebd1035c916426d1))
* **deps:** 同步采纳 Dependabot 依赖与 GitHub Actions 升级 ([e724aa7](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e724aa7cbf3b2f569f210a2da8226b72c751bb20))
* **deps:** 批量升级开发依赖 ([528c975](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/528c97535f23c8e840067e12e54e4cc32c7ac611))
* **deps:** 更新前端依赖与工作流组件 ([0e14c68](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0e14c682ccfd74e6c45b713a68a645b889e91f71))
* **deps:** 添加 @vitest/coverage-v8 依赖 ([cef2008](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/cef20088b39de186da665ba3d35b22b1a9c70184))
* **frontend:** 清理未使用的存储键、ESLint 全局声明与样式类型文件 ([f44a4bc](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f44a4bc1bc419811b35df2be5ee7df5c8ba78203))
* **frontend:** 迭代3工程规范改善（build/lint/coverage/audit） ([7b07a48](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7b07a481d93877ac3d5dc4c1fd8d3664055fcf4a))
* **lint:** 新增环境读取、axios、vue-i18n 与语言赋值防呆规则 ([df0edb1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/df0edb1b5a43fcd09e9fc5bb1ec4c150693cab82))
* **lint:** 禁止页面组件自定义 name 与业务代码直接值导入 element-plus ([31f4b23](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/31f4b231e3379e00f846b51789f5234e44951ffb))
* **quality:** 扩展类型检查并收紧覆盖率门禁 ([71276a4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/71276a4e9ef2aaaaf6505ff58b2a258cbef23f45))
* **quality:** 精简检查命令并接入推送钩子 ([e23227a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e23227a6975013e8dbfa29c196784b637f60ce08))
* **test:** 精简前端测试目录与检查入口 ([a78d479](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a78d47986e9199ec2ee9db6a4107b022402d644a))
* **vite:** 允许所有 host 访问开发服务器 ([535bff8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/535bff8ca728f913eecb4080f4c411c3e54344df))


### 💄 Code Style

* **components:** 交互细节与一致性打磨 ([df25a16](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/df25a16cfee7a5311680f6b5df95569436d3d568))
* **components:** 公共组件视觉对齐 shell token 系统 ([fc606d9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fc606d91c71b520377cc54fefb824255c9535e9e))
* **components:** 可用性与细节打磨 ([ca2872b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ca2872b872f7d1fad1b855cc2f79ab74300a43aa))
* **components:** 组件容器与折叠区域精调 ([c141243](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c1412431911298c4ff429aa2a15384c58387af32))
* **pages:** 示例页统一 px 单位和 shell token ([b077dfc](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b077dfc6883fb75f76c9b18e6ef7b8cbfad7a59e))
* **shell:** 全面优化前端视觉效果 ([85997f8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/85997f82f44c0f81fb36d31231827d0d8f5985bb))

## [1.2.0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/compare/v1.1.0...v1.2.0) (2026-03-29)


### ✨ Features

* **api:** 移动请求封装到util包 ([bc0ea8d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/bc0ea8d678514cf0b58f8b5621394ff64760c880))
* **docker:** 支持容器化构建 ([bac5cb8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/bac5cb816ae723cd4458e691989a264ab522efc1))
* **docs:** 添加组件 API 约定文档，统一公共组件的 API 风格 ([0a06f22](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0a06f22ad946ce2e67c9093f963e1aadea69fb95))
* **layout:** 使用 shell 组件实现新的布局架构 ([eca3854](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/eca3854e8fe58f21f27cd3215ddd0d0ca990d189))
* **ProDialog:** 实现pro-Dialog公共组件 ([dcf8f07](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/dcf8f071af89e2240b836975a51f321744dec111))
* **responsive:** 跨组件实现移动布局支持 ([7236d44](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7236d4436ab7387d692a558150302ddafff099f9))
* **search-bar:** 实现SearchBar公共组件 ([12b9697](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/12b969705a552482dd24d5ed1e273a841a16aca5))
* 优化ProForm样式 ([ee43999](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ee43999637b46523d352e08ede1ca1d8f90bc149))
* 在ESLint配置中添加Vite和VueUse的全局变量 ([b31ffd1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b31ffd16be431e5eb2dec71ee75b57cbe8418980))
* 实现ProForm组件基本能力 ([b045f07](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b045f07cc2346a3c3a61f1a7a66bb5048390b58f))
* 将 Element Plus 和图标支持与自定义主题覆盖集成 ([9250b97](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9250b975085fe01961ce2e7dc2b5a28f90d200de))
* 添加 Element Plus 函数式 API 样式支持 ([5291817](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5291817d320bb26594c9c5a09ced4303ddff558a))
* 添加 ProDetail 组件及相关字段展示功能，支持动态字段分组和复制功能 ([42d1c35](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/42d1c351b6a7db0406d0f6522215a72a1d90e86b))
* 添加 ProForm 组件文档，完善基本用法、属性、事件及校验说明 ([15d103d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/15d103dc87b28fd35ea91f31be6a178a0468fb83))
* 添加 ProTable 组件及其文档，支持多种列类型和自定义渲染功能 ([ad4481e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ad4481eb3759e113eaed15bacc592a30ee8cb7b5))


### 📝 Documentation

* 更新 README 文档，完善环境要求和项目结构说明，删除无用的样式和 ESLint 规范文档 ([7e98132](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7e98132c3ff3cc80a2fab47a393c5af335a00e11))
* 添加 ProDetail 组件文档，详细说明组件用法、属性及与 ProForm 的关系 ([474fa84](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/474fa842e13b1445bce2c2cd7aa86b23056c1357))


### ♻️ Code Refactoring

* enhance syncRef functionality with transform options for locale management ([2c8d477](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/2c8d47776054fa7387e8b44efa24eceed7f53342))
* **env:** 优化环境变量的配置 ([650966b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/650966b7ce15f7cd9eba67f5a8886d906278492c))
* **env:** 删除不需要的环境变量 VITE_ENV ([120e228](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/120e22836ef22ac615afe846e403f9e91962a60c))
* **ProTable:** 清理ESLint ([12e73fd](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/12e73fd671f23c2f23436aa1b99029c54a9f719b))
* 修复lint，使用静态正则 ([94ae2a6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/94ae2a6178539807ddd8b04dbe22d44b538b8ae9))
* 删除与用户相关的 API 并存储、更新 README 和组件以获得更通用的模板 ([ee37c0c](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ee37c0cc68ad8c61630a96ecebe73aab10e8e834))
* 删除无用的组件 ([3859d1f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3859d1fe89dcbb501cda25a76bc5f35ee35593e6))
* 移除登录页面相关代码并简化首页功能测试。 ([9e2ad80](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9e2ad80edb71e07223f41bd13eacef0b686618be))


### 🔧 Miscellaneous Chores

* add 'docs/plans/' to .gitignore ([c1440a0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c1440a0806f6323836c9ac8c9acac7ca071c5c82))
* **deps-dev:** bump @antfu/eslint-config from 6.7.3 to 7.0.1 ([6e91ccb](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6e91ccb4ae735585adba991b568928bd97cae726))
* **deps-dev:** bump the minor-and-patch group with 2 updates ([186af30](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/186af30eec00f338832485cef7c63bffb1bf9bab))
* **deps-dev:** bump the minor-and-patch group with 3 updates ([9c10653](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9c106538f7046b7d4207fcaa4fca93e5b84d01b5))
* **deps-dev:** bump unplugin-auto-import from 20.3.0 to 21.0.0 ([b07c11e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b07c11e0a4c93e4b6a0a74c5246e2cac256c2be4))
* **deps-dev:** bump unplugin-vue-components from 30.0.0 to 31.0.0 ([0f51046](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0f51046573b82fbe844dde79cb37405e16916ee0))
* **deps:** bump actions/cache from 4.2.0 to 5.0.1 ([44d2d39](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/44d2d39c683f33c72eccf23c7747a0ba6bf43671))
* **deps:** bump actions/cache from 5.0.1 to 5.0.2 ([ceb5cb6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ceb5cb646188c16f6b05d03f887a8dafdf99dd53))
* **deps:** bump actions/cache from 5.0.2 to 5.0.3 ([33cecac](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/33cecac3dc05e6cf27d8315de65fbad8de2dc86e))
* **deps:** bump actions/cache from 5.0.3 to 5.0.4 ([cd2b472](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/cd2b472e7ed4556160fa218944ba60f0f4652162))
* **deps:** bump actions/checkout from 4 to 6 ([7aa1953](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7aa19536cba0bac3f7333c0406c433552ca8b6e4))
* **deps:** bump actions/download-artifact from 4.1.8 to 7.0.0 ([27175be](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/27175bef7acd757138374a43aa9ce25bb641ae21))
* **deps:** bump actions/download-artifact from 7.0.0 to 8.0.0 ([b9d5003](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b9d5003a6fa5be23c1649f523edc05fdb5f1c1b1))
* **deps:** bump actions/download-artifact from 8.0.0 to 8.0.1 ([5f69bc1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5f69bc1d3b1778d7f371edc6ad4265414c85c135))
* **deps:** bump actions/github-script from 7.0.1 to 8.0.0 ([d94b5f9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d94b5f9410475f1bf57a64f6a8b72251553b519a))
* **deps:** bump actions/setup-node from 4 to 6 ([6c4d79c](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6c4d79cd49e19d1ac7d44efb42747258c91b5ab8))
* **deps:** bump actions/upload-artifact from 4.5.0 to 6.0.0 ([542d791](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/542d7913ee78a249180ed47a7d83578efa8b376a))
* **deps:** bump actions/upload-artifact from 6.0.0 to 7.0.0 ([0870c8a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0870c8aad8f91416ee61100c378a4782d7c42bdb))
* **deps:** bump pnpm/action-setup from 4.0.0 to 4.2.0 ([dd10551](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/dd10551915b86cdee2ad186d6536a40f171dd02b))
* **deps:** bump pnpm/action-setup from 4.2.0 to 4.4.0 ([b39c63d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b39c63d1547b0ec93ce4df77e933417ee60735d3))
* **deps:** bump softprops/action-gh-release from 2.1.0 to 2.5.0 ([fbcf9c7](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/fbcf9c74ce8006f9476280bc9dda77b1643df17c))
* **deps:** bump softprops/action-gh-release from 2.5.0 to 2.6.0 ([3a18930](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3a189303d12b77f8d37b5d2ae34758bf802c23e7))
* **deps:** bump softprops/action-gh-release from 2.6.0 to 2.6.1 ([290204a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/290204a8e567f2336948b0fd19ccd165749e5f36))
* **deps:** bump the minor-and-patch group across 1 directory with 9 updates ([6277659](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/627765916517b4a06e3b064b61689a52a4ab8b05))
* **deps:** bump the minor-and-patch group with 2 updates ([813ebe1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/813ebe11526bbfbe04cac6433ce7499b8d7d5e76))
* **deps:** bump the minor-and-patch group with 5 updates ([0abab4e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0abab4e4f6895b1bf909fb7e0baaf2b09e5f46c6))
* **deps:** bump the minor-and-patch group with 6 updates ([d2d50b1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d2d50b17c52f21e88efeb9b171461a360675e140))
* **deps:** bump the minor-and-patch group with 7 updates ([a094016](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/a094016e90fe1958b75b4aa993540deb9ecfc321))
* **deps:** 升级依赖到最新版本 ([adb8f4d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/adb8f4d6b9dbaec89cf633ea9521c4b92fe16627))
* **gitignore:** 暂时忽略ai相关文件 ([9a190db](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9a190db48139e0921ccab7808e13ead115ff9a15))
* update release-please configuration to exclude component in tag ([ecc3c41](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ecc3c416da282a45d3e85b637f3293d26da4a396))
* 使用vue-router v5，移除unplugin-vue-router ([0604498](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0604498edba9c6a29c05ffadfb6cab79a83d3b56))
* 增加mise的配置文件; 关闭预提交检查 ([e3d45b9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e3d45b9c2c0335fefe8c7bc3a1043b3d96ebb261))

## [1.1.0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/compare/asgard-frontend-template-v1.0.0...asgard-frontend-template-v1.1.0) (2026-01-10)


### ✨ Features

* **api:** 新增axios与http封装，新增.env.example [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([8d79acb](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/8d79acbb90c8e20945fa3cbf4edcf42f326aec43))
* **ci:** 新增CI工作流，调用组织通用的CI工作流 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([1b1b24d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1b1b24dd6f77d809b3ad4b557ae56ffb155925b7))
* **composables:** 添加组合函数入口文件并统一导出相关函数 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([d6bf11e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d6bf11eb421b9889f58a9a3138569c70434c4272))
* **e2e:** 集成playwright，支持端到端测试 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([8968197](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/896819785155242beeaaddf6c8a91b4e3e4602ff))
* **env:** 添加测试模式环境变量和配置，更新 Vite 配置以支持动态环境加载 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([7fdb415](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/7fdb415c0b03d1da9d9807bd5b33130f9898b1b7))
* **i18n:** 支持国际化，封装常用api与切换组件 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([1fd63d0](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1fd63d0432c60fedba380facf17bb3f0ae9170d2))
* **index:** 增强首页视觉效果，添加新功能卡片并优化样式 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([b1c157e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b1c157eaa8212e579b1097f77edf7d1701cfb50c))
* **index:** 首页样式优化 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([347a91e](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/347a91e1577691dc199d0d7c78a019f8d7288780))
* init project [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([6031cf2](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6031cf26404bd274b16fda6c86a93b0fa1ec3088))
* **sass:** 使用sass替换less，预置基础的函数、变量、混入 [#2](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/2) ([5832c3f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5832c3fc93cea1d6b37d8afb3d98c8802f36dab9))
* **store:** 新增pinia依赖，预置状态管理能力 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([2db5894](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/2db58942472bf697e3f08a9626ddbc8a1af3a2fe))
* **unit:** 集成vitest，增加单元测试能力 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([4196314](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/419631438681819c921b43f143c842d7c6a3eb50))
* **vueuse:** 引入VueUse依赖，对现有代码进行简化 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([1021165](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1021165e11dcffafd31d09288cc8573470f38b75))


### 🐛 Bug Fixes

* **env:** isTest为空 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([73b5146](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/73b514641663100fc10f1105f8ed5b6198272df8))
* **route:** 登出后跳转登录界面；非生产环境已登录时，不强制从login跳转到首页 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([11a931a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/11a931aa09cc2dad78cdaa923e782ce780118386))
* 将所有 Vitest 相关包统一到 4.0.3 [#13](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/13) ([3d9fc0d](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3d9fc0dde2b0126d076c1d1dde65c313afff06bc))
* 移除不兼容的 tempDirectory 配置 [#13](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/13) ([ad022ab](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ad022abf449092de0e45992ba57ec07f4a08f90f))


### 📝 Documentation

* 更新 README 文档，添加开发文档导航和项目特色介绍 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([6f40fd5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6f40fd5097a13f5d0e1f5cacd8f509f79b99306f))
* 更新README ([5a5eefe](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5a5eefeccdab7842bd7d17470c48ab9fc1de8067))
* 更新README，新增pinia状态管理库说明 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([daed3bf](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/daed3bf213ea9cc60139f854bc5d60c541283787))
* 标题居中 ([04b0b02](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/04b0b02505f38915e1ccac3eeb2ac1c7d7e45f37))
* 添加项目设置、开发指南、测试指南和故障排除文档 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([ee9e7d8](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ee9e7d8141cc36666a67ff68ce78e13050efde04))
* 添加项目设置、开发指南、测试指南和故障排除文档 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([af58d37](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/af58d3769606dd51a9bc9840ea4e413ad1ac82ff))
* 添加项目设置、开发指南、测试指南和故障排除文档 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([3e632e4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3e632e4741ab9e4e505492c370b7b828d5cfa01b))
* 添加项目设置、开发指南、测试指南和故障排除文档 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([277129f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/277129fa68eeb6a53e21d8e22b6b36f199612af9))
* 添加项目设置、开发指南、测试指南和故障排除文档 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([c493687](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c493687e76dbd345246f1b43637fcd805564d09f))
* 补充vue-i18n [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([b80eaa5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b80eaa5bc653f7cc0015a2193b679cc353bc63d3))


### ♻️ Code Refactoring

* **api:** 重构请求响应部分，适配cola5.0 ([d7d884f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d7d884fdae16c993d77679c4ff02ec7a35913898))
* **docs:** 清理docs目录 ([ef87893](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ef87893bbec79b5d11c4d5cf4629c1f71b49d111))
* **tests:** 清理单元测试相关 ([9f9a1ac](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9f9a1ac0aa43984387692440d1791fe65b1a6b7b))


### ✅ Tests

* **integration:** 增加集成测试 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([152c6f6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/152c6f67f0013ffe781862e3812cd5e7ab56d435))


### 👷 Continuous Integration

* **release:** fix release流水线报错 ([0d445fd](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0d445fd1e8c6fd8a4f3e16e4a438db007209844b))
* **release:** 新增自动发布工作流 ([232e818](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/232e8188dd6330ac226cdb85011affa51d3650e2))
* **release:** 新增自动发布工作流 ([78110da](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/78110da81f8ffcce6fce2999342cad18f6d2249f))
* **workflow:** Add GitHub Actions workflow for syncing labels ([c3805ae](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c3805aeab30b928651104907dc727de5eacceaeb))


### 🔧 Miscellaneous Chores

* **ci:** enhance CI workflow with linting and E2E testing steps ([e45d478](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e45d4786cb90945110fbaced31fd968d9997f3c9))
* **ci:** remove Codecov workflow and update release-please checkout step ([1cbf7b2](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1cbf7b2b9f543647ee5ff87c556908652c2c1f39))
* **ci:** remove pnpm version specification in CI workflow ([22513cd](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/22513cd9fa7214e0c6dc58505e781fbeac0da923))
* **ci:** update action versions in CI workflows for consistency and stability ([e8e3a0a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e8e3a0a00d99468b6a9ccc992d3f0e5b451d3c83))
* **ci:** update CI workflow to include type checking and remove E2E testing steps ([6f56c11](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/6f56c119d0a976b1458b47fd1feb1b1583e3d6f4))
* **ci:** update pnpm/action-setup version for improved stability ([f9a7585](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f9a75859ee15270bcf310b3e98438a942ee710f3))
* **config:** 移除单元测试的报告器 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([ec7f112](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ec7f112fa6e76ea391ecab2fc81456a7af6e91ab))
* **deps-dev:** bump @semantic-release/github from 11.0.6 to 12.0.2 ([5bebffe](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5bebffe6cf07f8e7795188e9e7936faaf7c804d1))
* **deps-dev:** bump @semantic-release/npm from 12.0.2 to 13.1.2 ([ca85d1a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/ca85d1a4a2cb8dda1d35a996e4a5cbccfba51b59))
* **deps-dev:** bump @semantic-release/release-notes-generator ([f3d300b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f3d300b5951baaaec66de236afffffe432526a3a))
* **deps-dev:** bump the minor-and-patch group with 4 updates ([533a950](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/533a9507cb3a84683c382946fd22acd9b325d29b))
* **deps-dev:** bump the minor-and-patch group with 5 updates ([8478c46](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/8478c46449342dd3d6841bdab2877f94af2465fa))
* **deps-dev:** bump the minor-and-patch group with 7 updates ([27a9daa](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/27a9daa75e03fae31020bf9b11838ddc59e71e21))
* **deps-dev:** bump unplugin-vue-components from 29.1.0 to 30.0.0 ([f2a6463](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f2a6463081f2059fe852ef4416eece4eaf3d2181))
* **deps-dev:** bump vitest from 3.2.4 to 4.0.3 in the dev-deps group ([d0daea3](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d0daea35a55e3668c2a532ab2fa4954a0321a834))
* **deps:** bump @vueuse/core from 13.9.0 to 14.0.0 ([95f9ee5](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/95f9ee5279c185d9fd8cf43f27f91387f7da9a0b))
* **deps:** bump actions/checkout from 4 to 6 ([60c1a21](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/60c1a21ee066a26004ae84966bbbaf21f36d8441))
* **deps:** bump actions/checkout from 4.3.0 to 5.0.0 ([e158b0b](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/e158b0bc4030e0c147a3d7c790fa5bba5930759d))
* **deps:** bump actions/checkout from 5.0.0 to 6.0.0 ([4c45c5a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4c45c5a36f2ad1acd314fbb15440a8b886207ff8))
* **deps:** bump actions/setup-node from 4 to 6 ([4e7c062](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4e7c062d02b0c7d044eaa8835f04478709b7f41b))
* **deps:** bump actions/setup-node from 4.4.0 to 6.0.0 ([95b569c](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/95b569ccad94d6f7ffcf537a746328d4f964f480))
* **deps:** bump codecov/codecov-action from 4.5.0 to 5.5.1 ([8214302](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/821430277b9c76f695ec6fec3fe538165a1728b0))
* **deps:** bump codecov/codecov-action from 5.5.1 to 5.5.2 ([77c41fd](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/77c41fd641668128a3c2a16190215619502a03b3))
* **deps:** bump pnpm/action-setup from 2 to 4 ([aa33c41](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/aa33c41553735021155174d3622748811f2eff2d))
* **deps:** bump the minor-and-patch group across 1 directory with 11 updates ([54c7941](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/54c7941cdad47a726643896011e40d92ac3bbedb))
* **deps:** bump the minor-and-patch group across 1 directory with 16 updates ([d009137](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/d00913722f37749f424b2cafabfa82f6e1ca872c))
* **deps:** bump the minor-and-patch group with 10 updates ([8143887](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/8143887ad9ebee3f0e849caa80f2cdc8511762a2))
* **deps:** bump the minor-and-patch group with 10 updates ([52a4295](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/52a42952d7d9cc10e4978e61f6872f1a020e4596))
* **deps:** remove unused dependencies from pnpm-lock.yaml ([f640afa](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/f640afa4eab3b7d51db72591dd63f9cbf8eb5503))
* **deps:** sync dependabot.yml ([5d2430f](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5d2430f6f181d95ba21a2fd09c6dfd4d7f492384))
* **deps:** sync dependabot.yml ([0cd64a6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/0cd64a69410e148a7dfa4c8552e449384bf854fa))
* **deps:** update dependencies to latest versions ([2bd3082](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/2bd308286fcfa7e3404d982724c7870af0619efb))
* **deps:** 依赖升级 ([726a269](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/726a269d46b088574767ffe7fed47e62d0b650c8))
* **deps:** 升级依赖 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([3c08429](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/3c08429dc41d2901464737808a21cd6450d4ecec))
* **deps:** 更新依赖 ([4cb7957](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4cb7957db0a81ee284a12d5515bfb8a050bef8be))
* downgrade release version to v1.0.0 ([8df6189](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/8df6189e59fe2a11c373291887d90aa39e32dfed))
* **eslint:** update ignore patterns to exclude 'docs/**' and '.cursor/**' directories [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([c21196a](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/c21196a36a27b03e9e40a00cd5058d4b04cf560d))
* **main:** release asgard-frontend-template 1.1.0 ([69135ef](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/69135ef360b569151a837e4721b5f72bcaddbd84))
* **main:** release asgard-frontend-template 1.1.0 ([52ef1b4](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/52ef1b410780608777385f4621d8f7f0ada9c41a))
* **release:** 1.0.0 [skip ci] ([99aba36](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/99aba363e910d038fa4e3139ab19dff484a17093))
* **release:** 调整自动化发布工作流 ([195b4aa](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/195b4aaafe95db89b37075e4cdae275df4e2d64d))
* **workflows:** update actions/cache version to v4.2.0 for improved performance ([5d34a72](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/5d34a72836a7a54f9221be9a7ae81d96583a8810))
* **workflows:** update pnpm/action-setup version for consistency across workflows ([51a22c6](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/51a22c6bd13c6b470ae74a54d747453f0d200598))
* **workflows:** update upload-artifact action version for consistency ([2028408](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/202840892bbec7d8bf8833ec63893e171eb98cf0))
* **workflows:** 流水线最小权限 ([9f58c81](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/9f58c81deded9fb25ff9bb643f6c447d4856fec3))
* 上传pnpm-lock.yaml，固定依赖树，降低供应链风险，提高缓存命中率与安装速度 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([33f2414](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/33f241430cae7d091c5c139dd485c1b0021a3ea9))
* 增加codecov的覆盖率流水线，增加CI徽章、codecov徽章 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([4e37e52](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/4e37e52e54fee937d268c53954f984f2d97c270a))
* 提交时不强制要求绑定issue ([1a522d9](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/1a522d92e3e3da54c49d661d462033120463b786))
* 解决code scanning的告警 [#1](https://github.com/Yggdrasil-Labs/asgard-frontend-template/issues/1) ([b353707](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b3537076c0b405f9c8ee52c2768e0ca0292dfe9e))
* 重新发布v1.1.0 ([b8f1539](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/b8f15390db8df92dc9e7153342086fede5a8aed5))
* 重新发布v1.1.0 ([29e3e88](https://github.com/Yggdrasil-Labs/asgard-frontend-template/commit/29e3e88a43b79077f24ecf94f3f0d6817cd5cf2e))

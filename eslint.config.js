// eslint.config.js
import antfu, { antislop } from '@antfu/eslint-config'

const sonar = await antislop({ slop: false, sonarjs: true, cognitiveComplexity: 15 })
// antfu's curated JS rules also apply to Vue script blocks via vue-eslint-parser.
const sonarRules = sonar.find(config => config.name === 'antfu/antislop/rules/javascript').rules

const elementPlusRestrictedPaths = [
  {
    name: 'element-plus',
    allowTypeImports: true,
    message: '禁止直接从 "element-plus" 值导入（会绕过 vite.shared.ts 的 ElementPlusResolver 按需样式加载，仅允许 import type）。模板组件请直接使用自动导入标签（如 <ElButton>）；动态组件注册请集中维护在 src/components/pro-form/form-registry.ts；消息提示请改用 src/utils/message.ts。',
  },
]
const elementPlusRestrictedPatterns = [
  {
    group: ['element-plus/es/components/*', '!element-plus/es/components/*/style/*'],
    allowTypeImports: true,
    message: '禁止直接从 "element-plus/es/components/*" 子路径值导入（会绕过 vite.shared.ts 的 ElementPlusResolver 按需样式加载，仅允许 import type）。模板组件请直接使用自动导入标签；动态组件与样式入口请集中维护在 src/components/pro-form/form-registry.ts 或 src/utils/message.ts。',
  },
]
const axiosRestrictedPath = {
  name: 'axios',
  allowTypeImports: true,
  message: '禁止在业务源码中直接值导入 "axios"（仅允许 import type）。网络请求请统一使用 @/utils/api/http，请求取消判断请使用 @/utils/api/error 的 isRequestCanceled(error)。',
}
const vueI18nRestrictedPath = {
  name: 'vue-i18n',
  allowTypeImports: true,
  message: '禁止在业务源码中直接值导入 "vue-i18n"（仅允许 import type）。翻译与语言切换请使用 useI18nHelper()（src/composables/useI18n.ts）或自动导入的 useI18n() / @locales/i18n 的 setLocale()。',
}
const directEnvSyntaxRules = [
  {
    selector: 'MemberExpression[object.type="MemberExpression"][object.object.type="MetaProperty"][object.object.meta.name="import"][object.object.property.name="meta"][object.property.name="env"][property.type="Identifier"][property.name=/^(?:VITE_|MODE$|PROD$)/]',
    message: '禁止直接读取 import.meta.env 的 VITE_*/MODE/PROD（DEV 与 BASE_URL 除外），请统一从 src/config/env.ts 导入 env（如 env.API_BASE_URL、env.APP_NAME、env.MODE、env.isProd、env.isTest）。',
  },
  {
    selector: 'MemberExpression[object.type="MemberExpression"][object.object.type="MetaProperty"][object.object.meta.name="import"][object.object.property.name="meta"][object.property.name="env"][property.type="Literal"][property.value=/^(?:VITE_|MODE$|PROD$)/]',
    message: '禁止直接读取 import.meta.env 的 VITE_*/MODE/PROD（DEV 与 BASE_URL 除外），请统一从 src/config/env.ts 导入 env（如 env.API_BASE_URL、env.APP_NAME、env.MODE、env.isProd、env.isTest）。',
  },
]
const localeMutationSyntaxRules = [
  {
    selector: 'AssignmentExpression[left.type="MemberExpression"][left.property.name="value"][left.object.type="MemberExpression"][left.object.property.name="locale"]',
    message: '禁止直接修改 *.locale.value（会导致语言包按需加载、HTML lang 与本地偏好失步），请统一使用 useI18nHelper().switchLocale() 或 src/locales/i18n.ts 的 setLocale()/updateLocale()。',
  },
  {
    selector: 'AssignmentExpression[left.type="MemberExpression"][left.property.name="value"][left.object.type="Identifier"][left.object.name="locale"]',
    message: '禁止直接修改 locale.value（会导致语言包按需加载、HTML lang 与本地偏好失步），请统一使用 useI18nHelper().switchLocale() 或 src/locales/i18n.ts 的 setLocale()/updateLocale()。',
  },
]
const pageDefineOptionsNameRules = [
  {
    selector: 'CallExpression[callee.name="defineOptions"] > ObjectExpression > Property[key.name="name"]',
    message: '页面组件禁止使用 defineOptions({ name })，KeepAlive 依赖 SFC 默认文件名匹配（见 src/app/shell/route-cache.ts），路由名请在 src/router/app-route-schema.ts 配置。',
  },
  {
    selector: 'CallExpression[callee.name="defineOptions"] > ObjectExpression > Property[key.value="name"]',
    message: '页面组件禁止使用 defineOptions({ name })，KeepAlive 依赖 SFC 默认文件名匹配（见 src/app/shell/route-cache.ts），路由名请在 src/router/app-route-schema.ts 配置。',
  },
]

function restrictedImports(paths, patterns = []) {
  return {
    'no-restricted-imports': 'off',
    'ts/no-restricted-imports': [
      'error',
      {
        paths,
        ...(patterns.length > 0 && { patterns }),
      },
    ],
  }
}

export default antfu({
  formatters: true,
  ignores: [
    '.github/**',
    '.vscode/**',
    'docs/**',
    '.cursor/**',
  ],
  languageOptions: {
    globals: {
      // Vite 构建时注入
      __APP_VERSION__: 'readonly',
      // unplugin-auto-import 自动导入（VueUse 等）
      useWindowSize: 'readonly',
      useMouse: 'readonly',
      useDark: 'readonly',
      useTitle: 'readonly',
      useSupported: 'readonly',
    },
  },
  rules: {
    'no-console': [
      'warn',
      {
        allow: ['warn', 'error'],
      },
    ],
  },
  // 为测试文件添加特殊配置
  test: true,
  // 测试文件特殊规则
  testRules: {
    'no-console': 'off', // 测试文件中允许 console
    '@typescript-eslint/no-explicit-any': 'off', // 测试文件中允许 any
    'vue/multi-word-component-names': 'off', // 测试文件中允许单单词组件名
  },
}, ...sonar, {
  files: ['**/*.vue'],
  rules: sonarRules,
}, {
  files: ['src/**/*.{ts,tsx,vue}'],
  ignores: ['**/__tests__/**'],
  rules: {
    ...restrictedImports(
      [
        ...elementPlusRestrictedPaths,
        axiosRestrictedPath,
        vueI18nRestrictedPath,
      ],
      elementPlusRestrictedPatterns,
    ),
    'no-restricted-syntax': [
      'error',
      ...directEnvSyntaxRules,
      ...localeMutationSyntaxRules,
    ],
  },
}, {
  files: ['src/pages/**/*.vue'],
  ignores: ['**/__tests__/**'],
  rules: {
    'no-restricted-syntax': [
      'error',
      ...directEnvSyntaxRules,
      ...localeMutationSyntaxRules,
      ...pageDefineOptionsNameRules,
    ],
  },
}, {
  files: [
    'src/components/pro-form/form-registry.ts',
    'src/utils/message.ts',
  ],
  rules: restrictedImports([
    axiosRestrictedPath,
    vueI18nRestrictedPath,
  ]),
}, {
  files: [
    'src/utils/api/request.ts',
    'src/utils/api/error.ts',
  ],
  rules: restrictedImports(
    [
      ...elementPlusRestrictedPaths,
      vueI18nRestrictedPath,
    ],
    elementPlusRestrictedPatterns,
  ),
}, {
  files: ['src/locales/i18n.ts'],
  rules: {
    ...restrictedImports(
      [
        ...elementPlusRestrictedPaths,
        axiosRestrictedPath,
      ],
      elementPlusRestrictedPatterns,
    ),
    'no-restricted-syntax': [
      'error',
      ...directEnvSyntaxRules,
    ],
  },
}, {
  files: ['src/config/env.ts'],
  rules: {
    ...restrictedImports(
      [
        ...elementPlusRestrictedPaths,
        axiosRestrictedPath,
        vueI18nRestrictedPath,
      ],
      elementPlusRestrictedPatterns,
    ),
    'no-restricted-syntax': [
      'error',
      ...localeMutationSyntaxRules,
    ],
  },
})

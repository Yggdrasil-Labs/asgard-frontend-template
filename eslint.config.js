// eslint.config.js
import antfu, { antislop } from '@antfu/eslint-config'

const sonar = await antislop({ slop: false, sonarjs: true, cognitiveComplexity: 15 })
// antfu's curated JS rules also apply to Vue script blocks via vue-eslint-parser.
const sonarRules = sonar.find(config => config.name === 'antfu/antislop/rules/javascript').rules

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
  files: ['src/pages/**/*.vue'],
  rules: {
    'no-restricted-syntax': [
      'error',
      {
        selector: 'CallExpression[callee.name="defineOptions"] > ObjectExpression > Property[key.name="name"]',
        message: '页面组件禁止使用 defineOptions({ name })，KeepAlive 依赖 SFC 默认文件名匹配（见 src/app/shell/route-cache.ts），路由名请在 src/router/app-route-schema.ts 配置。',
      },
      {
        selector: 'CallExpression[callee.name="defineOptions"] > ObjectExpression > Property[key.value="name"]',
        message: '页面组件禁止使用 defineOptions({ name })，KeepAlive 依赖 SFC 默认文件名匹配（见 src/app/shell/route-cache.ts），路由名请在 src/router/app-route-schema.ts 配置。',
      },
    ],
  },
}, {
  files: ['src/**/*.{ts,tsx,vue}'],
  ignores: [
    'src/components/pro-form/form-registry.ts',
    'src/utils/message.ts',
    '**/__tests__/**',
  ],
  rules: {
    'no-restricted-imports': 'off',
    'ts/no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'element-plus',
            allowTypeImports: true,
            message: '禁止直接从 "element-plus" 值导入（会绕过 vite.shared.ts 的 ElementPlusResolver 按需样式加载，仅允许 import type）。模板组件请直接使用自动导入标签（如 <ElButton>）；动态组件注册请集中维护在 src/components/pro-form/form-registry.ts；消息提示请改用 src/utils/message.ts。',
          },
        ],
        patterns: [
          {
            group: ['element-plus/es/components/*', '!element-plus/es/components/*/style/*'],
            allowTypeImports: true,
            message: '禁止直接从 "element-plus/es/components/*" 子路径值导入（会绕过 vite.shared.ts 的 ElementPlusResolver 按需样式加载，仅允许 import type）。模板组件请直接使用自动导入标签；动态组件与样式入口请集中维护在 src/components/pro-form/form-registry.ts 或 src/utils/message.ts。',
          },
        ],
      },
    ],
  },
})

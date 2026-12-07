import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }
import { aliases, createAutoImportPlugins, scssAdditionalData } from './vite.shared.ts'

export default defineConfig({
  plugins: [
    vue(),
    Icons(),
    ...createAutoImportPlugins({ declarations: false, elementPlusStyle: false }),
  ],
  test: {
    // 限制本地和 CI 同时转换 Element Plus 模块的数量。
    maxWorkers: 4,
    // 经 Vite 处理 async-validator 的 CJS default，保证 ElFormItem 执行真实校验。
    server: {
      deps: {
        inline: ['element-plus', 'async-validator'],
      },
    },
    // 单元测试靠近所属模块，真实模块协作由集成测试保护；端到端测试由 bifrost-e2e 维护。
    include: ['src/**/__tests__/**/*.spec.ts', 'tests/integration/**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/.{git,cache,output,temp}/**'],
    setupFiles: ['tests/setup/vitest-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx,vue}'],
      exclude: ['src/**/*.d.ts', 'src/**/__tests__/**'],
      thresholds: {
        lines: 60,
        branches: 55,
        functions: 55,
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: scssAdditionalData,
      },
    },
  },
  resolve: {
    alias: aliases,
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
})

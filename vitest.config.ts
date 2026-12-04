import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import { defineConfig } from 'vitest/config'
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
    // 本仓库运行单元测试，端到端测试由 bifrost-e2e 维护。
    include: ['tests/unit/**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/.{git,cache,output,temp}/**'],
    setupFiles: ['tests/setup/vitest-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx,vue}'],
      exclude: ['src/**/*.d.ts'],
      thresholds: {
        lines: 31,
        branches: 28,
        functions: 24,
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
    __APP_VERSION__: JSON.stringify('1.0.0'),
  },
})

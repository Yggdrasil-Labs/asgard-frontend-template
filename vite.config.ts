import process from 'node:process'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import { defineConfig, loadEnv } from 'vite'
import pkg from './package.json' with { type: 'json' }
import { aliases, createAutoImportPlugins, scssAdditionalData } from './vite.shared.ts'

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  // 加载环境变量
  const envVars = loadEnv(mode, '.', '')
  const isDev = command === 'serve'
  const isProd = command === 'build'
  const apiOrigin = envVars.VITE_API_BASE_URL?.trim()

  // 生产构建默认同源。显式地址只允许公开源，避免凭据入包或重复拼接 /api。
  if (isProd && mode === 'production' && apiOrigin
    && (!/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(apiOrigin) || !URL.canParse(apiOrigin))) {
    throw new Error('VITE_API_BASE_URL 必须是无凭据和路径的 HTTP(S) 源地址，也可留空使用同源请求')
  }

  return {
    plugins: [
      vue({
        // 启用模板编译优化
        template: {
          compilerOptions: {
            // 移除生产环境的注释
            comments: !isProd,
          },
        },
      }),
      // https://github.com/antfu/unplugin-vue-components
      ...createAutoImportPlugins({
        declarations: process.env.GENERATE_TYPES === 'true',
        elementPlusStyle: 'sass',
        productionComponents: true,
      }),
      Icons(),
    ].filter(Boolean),
    css: {
      preprocessorOptions: {
        scss: {
          // 全局导入 Sass 变量和混入
          additionalData: scssAdditionalData,
          // 启用源映射（开发环境）
          sourceMap: isDev,
        },
      },
    },
    dev: {
      // 开发环境启用 CSS 源映射
      sourcemap: { css: isDev },
    },
    resolve: {
      alias: aliases,
    },
    server: {
      host: true, // 允许局域网访问
      port: Number(envVars.VITE_PORT) || 5173,
      open: false,
      allowedHosts: true, // 允许所有 host（Docker 内部服务名访问）
      // 启用 HTTPS（可选）
      // https: isDev && envVars.VITE_HTTPS === 'true',
      // 代理配置
      proxy: {
        '/api': {
          target: apiOrigin || 'http://localhost:8081',
          changeOrigin: true,
          // 后端 Controller 路径已包含 /api，不需要 rewrite
          // 配置代理超时
          timeout: 10000,
        },
      },
      // 开发服务器优化
      hmr: {
        overlay: true,
      },
      // 文件监听优化
      watch: {
        usePolling: false,
        interval: 100,
        // 组件自动导入插件的文件监听不读取 globsExclude。
        ignored: [/(?:^|[/\\])src[/\\]components[/\\](?:.*[/\\])?__tests__(?:[/\\]|$)/],
      },
    },
    build: {
      target: [
        'es2022',
        'chrome100',
        'firefox100',
        'safari15',
      ],
      outDir: 'dist',
      assetsDir: 'static',
      sourcemap: isDev,
      // 构建优化
      minify: isProd ? 'esbuild' : false,
      // 启用 CSS 代码分割
      cssCodeSplit: true,
      // 构建大小警告阈值
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // Nginx 仅为带 8 位内容哈希的产物启用长期缓存。
          chunkFileNames: 'static/js/[name]-[hash:8].js',
          entryFileNames: 'static/js/[name]-[hash:8].js',
          assetFileNames: 'static/[ext]/[name]-[hash:8].[ext]',
          manualChunks(id) {
            const normalizedId = id.replaceAll('\\', '/')
            if (!normalizedId.includes('/node_modules/'))
              return undefined

            if (normalizedId.includes('/node_modules/element-plus/'))
              return 'element-plus-vendor'
            if (normalizedId.includes('/node_modules/vue-i18n/'))
              return 'i18n-vendor'
            if (normalizedId.includes('/node_modules/@vueuse/'))
              return 'ui-vendor'
            if (normalizedId.includes('/node_modules/pinia'))
              return 'store-vendor'
            if (
              normalizedId.includes('/node_modules/vue/')
              || normalizedId.includes('/node_modules/@vue/')
              || normalizedId.includes('/node_modules/vue-router/')
            ) {
              return 'vue-vendor'
            }
            if (normalizedId.includes('/node_modules/axios/'))
              return 'http-vendor'
          },
        },
        // 外部依赖（如果需要）
        external: [],
      },
    },
    // 优化选项
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'vue-i18n',
        '@vueuse/core',
        'axios',
        'element-plus',
      ],
      exclude: [],
    },
    // 环境变量定义
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
  }
})

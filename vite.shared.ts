import path from 'node:path'
import AutoImport from 'unplugin-auto-import/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { VueRouterAutoImports } from 'vue-router/unplugin'

const root = import.meta.dirname

export function createAutoImportPlugins(options: { declarations: boolean, elementPlusStyle: false | 'sass', productionComponents?: boolean }) {
  return [
    Components({
      dts: options.declarations ? 'src/types/components.d.ts' : false,
      // 生产构建按需引入 Element Plus 样式，测试只解析组件。
      resolvers: [
        ElementPlusResolver({ importStyle: options.elementPlusStyle }),
      ],
      ...(options.productionComponents && {
        dirs: ['src/components'],
        globsExclude: ['src/components/**/__tests__/**'],
        include: [/\.vue$/, /\.vue\?vue/],
        exclude: [/[\\/]node_modules[\\/]/, /[\\/]\.git[\\/]/, /[\\/]\.nuxt[\\/]/],
      }),
    }),
    AutoImport({
      imports: [
        'vue',
        'vue-i18n',
        'vue-router',
        'pinia',
        '@vueuse/core',
        VueRouterAutoImports,
      ],
      dts: options.declarations ? 'src/types/auto-imports.d.ts' : false,
      vueTemplate: true, // 允许在 <template> 直接使用自动导入的 API
    }),
  ]
}

export const aliases = {
  '@': path.resolve(root, './src'),
  '@components': path.resolve(root, './src/components'),
  '@locales': path.resolve(root, './src/locales'),
  '@scss': path.resolve(root, './src/assets/scss'),
}

export const scssAdditionalData = '@use "@scss/base/variables" as *; @use "@scss/base/mixins" as *;'

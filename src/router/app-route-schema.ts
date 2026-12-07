import type { AppRouteRecord } from './types'

export const appRouteSchema: AppRouteRecord[] = [
  {
    name: 'Home',
    path: '/',
    component: 'index',
    meta: {
      title: '首页',
      titleKey: 'route.home',
      icon: 'menu-dashboard',
      layout: 'default',
      tab: {
        enabled: true,
        closable: false,
        pinned: true,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'ProDialogDemo',
    path: '/pro-dialog-demo',
    component: 'pro-dialog-demo',
    meta: {
      title: 'ProDialog 示例',
      titleKey: 'route.proDialogDemo',
      icon: 'menu-system',
      layout: 'default',
      tab: {
        enabled: true,
        closable: true,
        pinned: false,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'ProFormDemo',
    path: '/pro-form-demo',
    component: 'pro-form-demo',
    meta: {
      title: 'ProForm 示例',
      titleKey: 'route.proFormDemo',
      icon: 'edit',
      layout: 'default',
      tab: {
        enabled: true,
        closable: true,
        pinned: false,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'ProDetailDemo',
    path: '/pro-detail-demo',
    component: 'pro-detail-demo',
    meta: {
      title: 'ProDetail 示例',
      titleKey: 'route.proDetailDemo',
      icon: 'info',
      layout: 'default',
      tab: {
        enabled: true,
        closable: true,
        pinned: false,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'ProTableDemo',
    path: '/pro-table-demo',
    component: 'pro-table-demo',
    meta: {
      title: 'ProTable 示例',
      titleKey: 'route.proTableDemo',
      icon: 'tech-tools',
      layout: 'default',
      tab: {
        enabled: true,
        closable: true,
        pinned: false,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'SearchBarDemo',
    path: '/search-bar-demo',
    component: 'search-bar-demo',
    meta: {
      title: 'SearchBar 示例',
      titleKey: 'route.searchBarDemo',
      icon: 'search',
      layout: 'default',
      tab: {
        enabled: true,
        closable: true,
        pinned: false,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'Customer',
    path: '/customer',
    component: 'customer',
    meta: {
      title: '客户管理',
      titleKey: 'route.customer',
      icon: 'menu-system',
      layout: 'default',
      tab: {
        enabled: true,
        closable: true,
        pinned: false,
        singleton: true,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
  {
    name: 'NotFound',
    path: '/:pathMatch(.*)*',
    component: 'not-found',
    meta: {
      title: '页面不存在',
      titleKey: 'route.notFound',
      icon: 'info',
      layout: 'blank',
      menu: {
        visible: false,
      },
      tab: {
        enabled: false,
      },
      keepAlive: { enabled: false, strategy: 'routeName' },
    },
  },
]

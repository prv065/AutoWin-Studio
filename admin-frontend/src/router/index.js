import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/login', name: 'Login', component: () => import('@/views/login/LoginView.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/dashboard/DashboardView.vue'), meta: { title: '仪表盘' } },
      { path: 'users', name: 'Users', component: () => import('@/views/user/UserList.vue'), meta: { title: '用户管理' } },
      { path: 'organizations', name: 'Organizations', component: () => import('@/views/organization/OrgList.vue'), meta: { title: '组织管理' } },
      { path: 'user-groups', name: 'UserGroups', component: () => import('@/views/user/UserGroupList.vue'), meta: { title: '用户组管理' } },
      { path: 'devices', name: 'Devices', component: () => import('@/views/device/DeviceList.vue'), meta: { title: '设备管理' } },
      { path: 'policies', name: 'Policies', component: () => import('@/views/policy/PolicyList.vue'), meta: { title: '策略管理' } },
      { path: 'alerts', name: 'Alerts', component: () => import('@/views/alert/AlertList.vue'), meta: { title: '告警管理' } },
      { path: 'monitor', name: 'Monitor', component: () => import('@/views/monitor/MonitorView.vue'), meta: { title: '系统监控' } },
      { path: 'notifications', name: 'Notifications', component: () => import('@/views/notification/NotificationList.vue'), meta: { title: '通知管理' } },
      { path: 'licenses', name: 'Licenses', component: () => import('@/views/license/LicenseList.vue'), meta: { title: 'License管理' } },
      { path: 'logs', name: 'Logs', component: () => import('@/views/log/LogList.vue'), meta: { title: '日志中心' } },
      { path: 'configs', name: 'Configs', component: () => import('@/views/config/ConfigList.vue'), meta: { title: '系统配置' } },
      { path: 'files', name: 'Files', component: () => import('@/views/file/FileList.vue'), meta: { title: '文件管理' } },
      { path: 'versions', name: 'Versions', component: () => import('@/views/version/VersionList.vue'), meta: { title: '版本分发' } },
      { path: 'import', name: 'Import', component: () => import('@/views/import/ImportView.vue'), meta: { title: '批量导入' } },
      { path: 'plugins', name: 'Plugins', component: () => import('@/views/plugin/PluginList.vue'), meta: { title: '插件管理' } },
    ],
  },
]

const router = createRouter({
  history: createWebHistory('/admin/'),
  routes,
})

router.beforeEach((to, from, next) => {
  if (to.meta.public) return next()
  const auth = useAuthStore()
  if (!auth.token) return next('/login')
  next()
})

export default router

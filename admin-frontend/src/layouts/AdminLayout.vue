<template>
  <el-container class="admin-layout">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-icon">⚙️</span>
        <span v-show="!isCollapse" class="brand-text">AutoWin Studio</span>
        <el-tag v-show="!isCollapse" size="small" type="info">v1.3</el-tag>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
        background-color="#1f2937"
        text-color="#9ca3af"
        active-text-color="#ffffff"
      >
        <el-menu-item-group title="概览">
          <el-menu-item index="/dashboard"><el-icon><DataAnalysis /></el-icon><span>仪表盘</span></el-menu-item>
        </el-menu-item-group>
        <el-menu-item-group title="用户与组织">
          <el-menu-item index="/users"><el-icon><User /></el-icon><span>用户管理</span></el-menu-item>
          <el-menu-item index="/organizations"><el-icon><OfficeBuilding /></el-icon><span>组织管理</span></el-menu-item>
          <el-menu-item index="/user-groups"><el-icon><UserFilled /></el-icon><span>用户组管理</span></el-menu-item>
          <el-menu-item index="/import"><el-icon><Upload /></el-icon><span>批量导入</span></el-menu-item>
        </el-menu-item-group>
        <el-menu-item-group title="策略与设备">
          <el-menu-item index="/policies"><el-icon><Document /></el-icon><span>策略管理</span></el-menu-item>
          <el-menu-item index="/devices"><el-icon><Monitor /></el-icon><span>设备管理</span></el-menu-item>
        </el-menu-item-group>
        <el-menu-item-group title="监控与告警">
          <el-menu-item index="/monitor"><el-icon><Odometer /></el-icon><span>系统监控</span></el-menu-item>
          <el-menu-item index="/alerts"><el-icon><Bell /></el-icon><span>告警管理</span></el-menu-item>
        </el-menu-item-group>
        <el-menu-item-group title="系统">
          <el-menu-item index="/configs"><el-icon><Setting /></el-icon><span>系统配置</span></el-menu-item>
          <el-menu-item index="/files"><el-icon><Folder /></el-icon><span>文件管理</span></el-menu-item>
          <el-menu-item index="/notifications"><el-icon><ChatDotRound /></el-icon><span>通知管理</span></el-menu-item>
          <el-menu-item index="/logs"><el-icon><Tickets /></el-icon><span>日志中心</span></el-menu-item>
          <el-menu-item index="/licenses"><el-icon><Key /></el-icon><span>License管理</span></el-menu-item>
          <el-menu-item index="/versions"><el-icon><Box /></el-icon><span>版本分发</span></el-menu-item>
          <el-menu-item index="/plugins"><el-icon><Connection /></el-icon><span>插件管理</span></el-menu-item>
        </el-menu-item-group>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapse = !isCollapse"><Fold v-if="!isCollapse" /><Expand v-else /></el-icon>
          <h3>{{ currentTitle }}</h3>
        </div>
        <div class="header-right">
          <el-tag :type="wsStatus === 'connected' ? 'success' : 'danger'" size="small" effect="dark">
            {{ wsStatus === 'connected' ? '● 已连接' : '● 已断开' }}
          </el-tag>
          <el-dropdown>
            <span class="user-info">
              <el-avatar :size="28" style="background:var(--el-color-primary)">{{ auth.username?.charAt(0)?.toUpperCase() || 'A' }}</el-avatar>
              <span>{{ auth.username || 'Admin' }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { wsClient } from '@/utils/websocket'
import { authApi } from '@/api/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const isCollapse = ref(false)
const wsStatus = ref('disconnected')

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta?.title || '仪表盘')

const handleLogout = async () => {
  try { await authApi.logout() } catch (e) { /* ignore */ }
  wsClient.disconnect()
  auth.logout()
  router.push('/login')
}

onMounted(() => {
  wsClient.connect(auth.token)
  wsClient.on('status', (s) => { wsStatus.value = s })
})

onUnmounted(() => {
  wsClient.disconnect()
})
</script>

<style scoped>
.admin-layout { height: 100vh; }
.sidebar { background: #1f2937; overflow-y: auto; transition: width .3s; }
.sidebar-brand { padding: 14px 16px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid rgba(255,255,255,.1); }
.brand-icon { font-size: 20px; }
.brand-text { color: #fff; font-size: 15px; font-weight: 600; white-space: nowrap; }
.sidebar :deep(.el-menu) { border-right: none; }
.sidebar :deep(.el-menu-item-group__title) { color: #6b7280; font-size: 11px; padding: 8px 20px 4px; text-transform: uppercase; letter-spacing: .5px; }
.sidebar :deep(.el-menu-item.is-active) { background: rgba(79,70,229,.3) !important; border-left: 3px solid #4f46e5; }
.header { background: #fff; border-bottom: 1px solid #e5e7eb; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; height: 56px; }
.header-left { display: flex; align-items: center; gap: 12px; }
.header-left h3 { font-size: 16px; font-weight: 600; margin: 0; }
.collapse-btn { cursor: pointer; font-size: 18px; color: #6b7280; }
.collapse-btn:hover { color: #1f2937; }
.header-right { display: flex; align-items: center; gap: 16px; }
.user-info { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; }
.main-content { background: #f9fafb; padding: 20px; overflow-y: auto; }
</style>

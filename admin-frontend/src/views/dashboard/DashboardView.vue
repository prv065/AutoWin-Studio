<template>
  <div class="dashboard">
    <el-row :gutter="16" class="stat-row">
      <el-col :span="6" v-for="stat in stats" :key="stat.label">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" :style="{ background: stat.color }">{{ stat.icon }}</div>
          <div class="stat-info">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top:16px">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header><span>登录趋势</span></template>
          <div ref="trendChartRef" style="height:320px"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header><span>设备分布</span></template>
          <div ref="pieChartRef" style="height:320px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top:16px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header><span>最近登录</span></template>
          <el-table :data="recentLogins" size="small" stripe>
            <el-table-column prop="username" label="用户" />
            <el-table-column prop="ip" label="IP" />
            <el-table-column prop="loginTime" label="时间">
              <template #default="{ row }">{{ formatTime(row.loginTime) }}</template>
            </el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="{ row }">
                <el-tag :type="row.status === 'SUCCESS' ? 'success' : 'danger'" size="small">{{ row.status === 'SUCCESS' ? '成功' : '失败' }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header><span>系统状态</span></template>
          <div class="health-info" v-if="health">
            <div class="health-item"><span>服务状态</span><el-tag type="success" effect="dark">运行中</el-tag></div>
            <div class="health-item"><span>在线设备</span><strong>{{ overview?.onlineDevices || 0 }}</strong></div>
            <div class="health-item"><span>活跃用户</span><strong>{{ overview?.activeUsers || 0 }}</strong></div>
            <div class="health-item"><span>告警数量</span><el-tag :type="(overview?.alertCount || 0) > 0 ? 'danger' : 'success'" size="small">{{ overview?.alertCount || 0 }}</el-tag></div>
            <div class="health-item"><span>License</span><el-tag :type="(overview?.licenseValid || 0) > 0 ? 'success' : 'warning'" size="small">{{ (overview?.licenseValid || 0) > 0 ? '有效' : '无效' }}</el-tag></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { dashboardApi, monitorApi } from '@/api'
import * as echarts from 'echarts'
import dayjs from 'dayjs'

const overview = ref({})
const recentLogins = ref([])
const health = ref(null)
const trendChartRef = ref()
const pieChartRef = ref()

const stats = ref([
  { icon: '👤', label: '总用户', value: 0, color: '#6366f1' },
  { icon: '💻', label: '在线设备', value: 0, color: '#10b981' },
  { icon: '📋', label: '活跃策略', value: 0, color: '#f59e0b' },
  { icon: '🔔', label: '告警', value: 0, color: '#ef4444' },
])

const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const initTrendChart = (data) => {
  const chart = echarts.init(trendChartRef.value)
  const dates = (data || []).map(d => dayjs(d.date).format('MM-DD'))
  const counts = (data || []).map(d => d.count)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [{ type: 'line', data: counts, smooth: true, areaStyle: { opacity: 0.15 }, lineStyle: { color: '#6366f1' }, itemStyle: { color: '#6366f1' } }],
  })
  window.addEventListener('resize', () => chart.resize())
}

const initPieChart = (data) => {
  const chart = echarts.init(pieChartRef.value)
  const items = data ? Object.entries(data).map(([name, value]) => ({ name, value })) : [{ name: '暂无数据', value: 1 }]
  chart.setOption({
    tooltip: { trigger: 'item' },
    series: [{ type: 'pie', radius: ['40%', '70%'], data: items, label: { formatter: '{b}: {c}' } }],
  })
  window.addEventListener('resize', () => chart.resize())
}

onMounted(async () => {
  try {
    const [ov, trend, dist, logins, h] = await Promise.allSettled([
      dashboardApi.getOverview(),
      dashboardApi.getLoginTrend(),
      dashboardApi.getDeviceDistribution(),
      dashboardApi.getRecentLogins(),
      monitorApi.health(),
    ])
    if (ov.status === 'fulfilled') {
      overview.value = ov.value || {}
      stats.value[0].value = ov.value?.totalUsers || 0
      stats.value[1].value = ov.value?.onlineDevices || 0
      stats.value[2].value = ov.value?.activePolicies || 0
      stats.value[3].value = ov.value?.alertCount || 0
    }
    if (logins.status === 'fulfilled') recentLogins.value = logins.value || []
    if (h.status === 'fulfilled') health.value = h.value
    await nextTick()
    if (trend.status === 'fulfilled') initTrendChart(trend.value)
    if (dist.status === 'fulfilled') initPieChart(dist.value)
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.stat-row .stat-card { display: flex; align-items: center; padding: 16px; }
.stat-card :deep(.el-card__body) { display: flex; align-items: center; gap: 16px; width: 100%; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; color: #fff; flex-shrink: 0; }
.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: 700; color: #1f2937; }
.stat-label { font-size: 13px; color: #6b7280; margin-top: 2px; }
.health-info { display: flex; flex-direction: column; gap: 12px; }
.health-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
.health-item span { color: #6b7280; font-size: 14px; }
</style>

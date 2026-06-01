<template>
  <div class="monitor-view">
    <el-row :gutter="16">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header><span>JVM 监控</span></template>
          <div ref="jvmChartRef" style="height:280px"></div>
          <div class="metric-grid" v-if="jvm">
            <div class="metric-item"><span>堆内存使用</span><strong>{{ formatSize(jvm.heapUsed) }} / {{ formatSize(jvm.heapMax) }}</strong></div>
            <div class="metric-item"><span>非堆内存</span><strong>{{ formatSize(jvm.nonHeapUsed) }}</strong></div>
            <div class="metric-item"><span>线程数</span><strong>{{ jvm.threadCount }}</strong></div>
            <div class="metric-item"><span>GC次数</span><strong>{{ jvm.gcCount }}</strong></div>
            <div class="metric-item"><span>GC耗时</span><strong>{{ jvm.gcTime }}ms</strong></div>
            <div class="metric-item"><span>运行时间</span><strong>{{ jvm.uptime }}</strong></div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header><span>OS 监控</span></template>
          <div ref="osChartRef" style="height:280px"></div>
          <div class="metric-grid" v-if="os">
            <div class="metric-item"><span>CPU使用率</span><strong>{{ (os.cpuUsage * 100).toFixed(1) }}%</strong></div>
            <div class="metric-item"><span>内存使用</span><strong>{{ formatSize(os.memUsed) }} / {{ formatSize(os.memTotal) }}</strong></div>
            <div class="metric-item"><span>磁盘使用</span><strong>{{ formatSize(os.diskUsed) }} / {{ formatSize(os.diskTotal) }}</strong></div>
            <div class="metric-item"><span>系统负载</span><strong>{{ os.loadAverage?.toFixed(2) }}</strong></div>
            <div class="metric-item"><span>开放文件数</span><strong>{{ os.openFiles }}</strong></div>
            <div class="metric-item"><span>进程数</span><strong>{{ os.processCount }}</strong></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top:16px">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>健康检查</span>
          <el-button size="small" @click="loadData">刷新</el-button>
        </div>
      </template>
      <el-descriptions :column="3" border v-if="health">
        <el-descriptions-item label="状态"><el-tag :type="health.status === 'UP' ? 'success' : 'danger'">{{ health.status }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="数据库"><el-tag :type="health.db === 'UP' ? 'success' : 'danger'">{{ health.db || '-' }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="磁盘"><el-tag :type="health.disk === 'UP' ? 'success' : 'danger'">{{ health.disk || '-' }}</el-tag></el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { monitorApi } from '@/api'
import * as echarts from 'echarts'

const jvm = ref(null)
const os = ref(null)
const health = ref(null)
const jvmChartRef = ref()
const osChartRef = ref()
let jvmChart = null
let osChart = null
let timer = null

const formatSize = (bytes) => {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) { size /= 1024; i++ }
  return size.toFixed(1) + ' ' + units[i]
}

const initJvmChart = (data) => {
  jvmChart = echarts.init(jvmChartRef.value)
  jvmChart.setOption({
    tooltip: { trigger: 'item' },
    series: [{
      type: 'gauge', startAngle: 200, endAngle: -20,
      detail: { formatter: '{value}%' },
      data: [{ value: data?.heapUsage ? (data.heapUsage * 100).toFixed(1) : 0, name: '堆内存' }],
      axisLine: { lineStyle: { width: 12, color: [[0.6, '#10b981'], [0.8, '#f59e0b'], [1, '#ef4444']] } },
    }],
  })
}

const initOsChart = (data) => {
  osChart = echarts.init(osChartRef.value)
  osChart.setOption({
    tooltip: { trigger: 'item' },
    series: [{
      type: 'gauge', startAngle: 200, endAngle: -20,
      detail: { formatter: '{value}%' },
      data: [{ value: data?.cpuUsage ? (data.cpuUsage * 100).toFixed(1) : 0, name: 'CPU' }],
      axisLine: { lineStyle: { width: 12, color: [[0.6, '#10b981'], [0.8, '#f59e0b'], [1, '#ef4444']] } },
    }],
  })
}

const loadData = async () => {
  try {
    const [j, o, h] = await Promise.allSettled([monitorApi.jvm(), monitorApi.os(), monitorApi.health()])
    if (j.status === 'fulfilled') { jvm.value = j.value; if (jvmChart) jvmChart.setOption({ series: [{ data: [{ value: (j.value?.heapUsage * 100).toFixed(1), name: '堆内存' }] }] }) }
    if (o.status === 'fulfilled') { os.value = o.value; if (osChart) osChart.setOption({ series: [{ data: [{ value: (o.value?.cpuUsage * 100).toFixed(1), name: 'CPU' }] }] }) }
    if (h.status === 'fulfilled') health.value = h.value
  } catch (e) { /* ignore */ }
}

onMounted(async () => {
  await loadData()
  await nextTick()
  initJvmChart(jvm.value)
  initOsChart(os.value)
  timer = setInterval(loadData, 30000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  jvmChart?.dispose()
  osChart?.dispose()
})
</script>

<style scoped>
.metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; }
.metric-item { display: flex; flex-direction: column; gap: 4px; padding: 8px; background: #f9fafb; border-radius: 6px; }
.metric-item span { font-size: 12px; color: #6b7280; }
.metric-item strong { font-size: 14px; color: #1f2937; }
</style>

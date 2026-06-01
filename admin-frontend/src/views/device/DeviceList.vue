<template>
  <div class="device-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>设备管理</span>
          <div style="display:flex;gap:8px">
            <el-input v-model="search" placeholder="搜索设备/用户" clearable style="width:220px" @clear="loadDevices" @keyup.enter="loadDevices">
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select v-model="statusFilter" placeholder="状态" clearable style="width:120px" @change="loadDevices">
              <el-option label="在线" value="ONLINE" />
              <el-option label="离线" value="OFFLINE" />
            </el-select>
          </div>
        </div>
      </template>
      <el-table :data="devices" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="deviceId" label="设备ID" width="160" />
        <el-table-column prop="deviceName" label="设备名" width="140" />
        <el-table-column prop="username" label="用户" width="120" />
        <el-table-column prop="os" label="系统" width="100" />
        <el-table-column prop="ip" label="IP" width="130" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'ONLINE' ? 'success' : 'info'" size="small">{{ row.status === 'ONLINE' ? '在线' : '离线' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastActiveAt" label="最后活跃" width="170">
          <template #default="{ row }">{{ formatTime(row.lastActiveAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="warning" @click="kickDevice(row)" :disabled="row.status !== 'ONLINE'">踢下线</el-button>
            <el-button size="small" type="danger" @click="unbindDevice(row)">解绑</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadDevices" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { deviceApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const devices = ref([])
const loading = ref(false)
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const size = ref(20)
const total = ref(0)

const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadDevices = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: size.value }
    if (search.value) params.keyword = search.value
    if (statusFilter.value) params.status = statusFilter.value
    const data = await deviceApi.list(params)
    devices.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || devices.value.length
  } finally { loading.value = false }
}

const kickDevice = async (device) => {
  await ElMessageBox.confirm(`确定将设备 ${device.deviceName || device.deviceId} 踢下线？`, '确认操作', { type: 'warning' })
  try {
    await deviceApi.kick(device.id)
    ElMessage.success('已踢下线')
    loadDevices()
  } catch (e) { /* ignore */ }
}

const unbindDevice = async (device) => {
  await ElMessageBox.confirm(`确定解绑设备 ${device.deviceName || device.deviceId}？`, '确认操作', { type: 'warning' })
  try {
    await deviceApi.unbind(device.id)
    ElMessage.success('已解绑')
    loadDevices()
  } catch (e) { /* ignore */ }
}

onMounted(loadDevices)
</script>

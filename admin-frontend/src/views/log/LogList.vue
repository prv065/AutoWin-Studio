<template>
  <div class="log-list">
    <el-card shadow="hover">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="登录日志" name="login">
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <el-input v-model="loginSearch" placeholder="搜索用户/IP" clearable style="width:200px" @clear="loadLoginLogs" @keyup.enter="loadLoginLogs" />
            <el-date-picker v-model="loginDateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width:260px" @change="loadLoginLogs" />
            <el-button @click="loadLoginLogs">查询</el-button>
            <el-button @click="exportLoginLogs">导出</el-button>
          </div>
          <el-table :data="loginLogs" v-loading="loadingLogin" stripe>
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="username" label="用户" width="120" />
            <el-table-column prop="ip" label="IP" width="130" />
            <el-table-column prop="location" label="地区" width="120" />
            <el-table-column prop="userAgent" label="UA" min-width="200" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'SUCCESS' ? 'success' : 'danger'" size="small">{{ row.status === 'SUCCESS' ? '成功' : '失败' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="loginTime" label="时间" width="170">
              <template #default="{ row }">{{ formatTime(row.loginTime) }}</template>
            </el-table-column>
          </el-table>
          <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="loginPage" v-model:page-size="loginSize" :total="loginTotal" layout="total, sizes, prev, pager, next" @change="loadLoginLogs" />
        </el-tab-pane>

        <el-tab-pane label="操作日志" name="operation">
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <el-input v-model="opSearch" placeholder="搜索用户/操作" clearable style="width:200px" @clear="loadOpLogs" @keyup.enter="loadOpLogs" />
            <el-date-picker v-model="opDateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width:260px" @change="loadOpLogs" />
            <el-button @click="loadOpLogs">查询</el-button>
            <el-button @click="exportOpLogs">导出</el-button>
          </div>
          <el-table :data="opLogs" v-loading="loadingOp" stripe>
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="username" label="用户" width="120" />
            <el-table-column prop="action" label="操作" width="140" />
            <el-table-column prop="target" label="目标" width="140" />
            <el-table-column prop="detail" label="详情" min-width="200" show-overflow-tooltip />
            <el-table-column prop="ip" label="IP" width="130" />
            <el-table-column prop="result" label="结果" width="80">
              <template #default="{ row }">
                <el-tag :type="row.result === 'SUCCESS' ? 'success' : 'danger'" size="small">{{ row.result === 'SUCCESS' ? '成功' : '失败' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="operatedAt" label="时间" width="170">
              <template #default="{ row }">{{ formatTime(row.operatedAt) }}</template>
            </el-table-column>
          </el-table>
          <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="opPage" v-model:page-size="opSize" :total="opTotal" layout="total, sizes, prev, pager, next" @change="loadOpLogs" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { logApi } from '@/api'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const activeTab = ref('login')
const loginLogs = ref([])
const opLogs = ref([])
const loadingLogin = ref(false)
const loadingOp = ref(false)
const loginSearch = ref('')
const opSearch = ref('')
const loginDateRange = ref(null)
const opDateRange = ref(null)
const loginPage = ref(1)
const loginSize = ref(20)
const loginTotal = ref(0)
const opPage = ref(1)
const opSize = ref(20)
const opTotal = ref(0)

const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadLoginLogs = async () => {
  loadingLogin.value = true
  try {
    const params = { page: loginPage.value, size: loginSize.value }
    if (loginSearch.value) params.keyword = loginSearch.value
    if (loginDateRange.value) { params.startDate = dayjs(loginDateRange.value[0]).format('YYYY-MM-DD'); params.endDate = dayjs(loginDateRange.value[1]).format('YYYY-MM-DD') }
    const data = await logApi.loginLogs(params)
    loginLogs.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    loginTotal.value = data?.total || data?.totalElements || loginLogs.value.length
  } finally { loadingLogin.value = false }
}

const loadOpLogs = async () => {
  loadingOp.value = true
  try {
    const params = { page: opPage.value, size: opSize.value }
    if (opSearch.value) params.keyword = opSearch.value
    if (opDateRange.value) { params.startDate = dayjs(opDateRange.value[0]).format('YYYY-MM-DD'); params.endDate = dayjs(opDateRange.value[1]).format('YYYY-MM-DD') }
    const data = await logApi.operationLogs(params)
    opLogs.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    opTotal.value = data?.total || data?.totalElements || opLogs.value.length
  } finally { loadingOp.value = false }
}

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

const exportLoginLogs = async () => {
  try {
    const params = {}
    if (loginSearch.value) params.keyword = loginSearch.value
    const blob = await logApi.exportLogin(params)
    downloadBlob(blob, `login_logs_${dayjs().format('YYYY-MM-DD')}.csv`)
    ElMessage.success('导出成功')
  } catch (e) { /* ignore */ }
}

const exportOpLogs = async () => {
  try {
    const params = {}
    if (opSearch.value) params.keyword = opSearch.value
    const blob = await logApi.exportOperation(params)
    downloadBlob(blob, `operation_logs_${dayjs().format('YYYY-MM-DD')}.csv`)
    ElMessage.success('导出成功')
  } catch (e) { /* ignore */ }
}

watch(activeTab, (tab) => { if (tab === 'login') loadLoginLogs(); else loadOpLogs() })
onMounted(loadLoginLogs)
</script>

<template>
  <div class="import-view">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>批量导入</span>
          <div style="display:flex;gap:8px">
            <el-button @click="downloadTemplate">下载模板</el-button>
            <el-button type="primary" @click="showUploadModal">上传文件</el-button>
          </div>
        </div>
      </template>
      <el-table :data="tasks" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="fileName" label="文件名" width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="taskStatusType(row.status)" size="small">{{ taskStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalCount" label="总数" width="80" />
        <el-table-column prop="successCount" label="成功" width="80" />
        <el-table-column prop="failCount" label="失败" width="80" />
        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="executeTask(row)" :disabled="row.status !== 'PENDING'">执行</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="uploadVisible" title="上传导入文件" width="500px" destroy-on-close>
      <el-upload ref="uploadRef" :auto-upload="false" :limit="1" accept=".csv,.xlsx,.xls" :on-change="onFileChange" drag>
        <el-icon style="font-size:48px;color:#c0c4cc"><UploadFilled /></el-icon>
        <div>将文件拖到此处，或<em>点击上传</em></div>
      </el-upload>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" @click="doUpload" :loading="uploading">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { importApi } from '@/api'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const tasks = ref([])
const loading = ref(false)
const uploadVisible = ref(false)
const uploading = ref(false)
const uploadRef = ref()
const uploadFile = ref(null)

const taskStatusType = (s) => ({ PENDING: 'info', RUNNING: 'warning', COMPLETED: 'success', FAILED: 'danger' }[s] || 'info')
const taskStatusLabel = (s) => ({ PENDING: '待执行', RUNNING: '执行中', COMPLETED: '已完成', FAILED: '失败' }[s] || s)
const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadTasks = async () => {
  loading.value = true
  try { const data = await importApi.list({ page: 1, size: 50 }); tasks.value = data?.records || data?.content || (Array.isArray(data) ? data : []) } finally { loading.value = false }
}

const onFileChange = (file) => { uploadFile.value = file.raw }
const showUploadModal = () => { uploadFile.value = null; uploadVisible.value = true }

const doUpload = async () => {
  if (!uploadFile.value) { ElMessage.warning('请选择文件'); return }
  uploading.value = true
  try {
    const fd = new FormData(); fd.append('file', uploadFile.value)
    await importApi.upload(fd)
    ElMessage.success('文件上传成功')
    uploadVisible.value = false
    loadTasks()
  } finally { uploading.value = false }
}

const executeTask = async (task) => {
  try { await importApi.execute(task.id); ElMessage.success('开始执行'); loadTasks() } catch (e) { /* ignore */ }
}

const downloadTemplate = () => {
  const csv = 'username,display_name,email,phone,role\nzhangsan,张三,zhangsan@example.com,13800000001,USER\nlisi,李四,lisi@example.com,13800000002,USER'
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = 'user_import_template.csv'; a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('模板已下载')
}

onMounted(loadTasks)
</script>

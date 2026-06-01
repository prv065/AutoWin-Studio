<template>
  <div class="file-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>文件管理</span>
          <el-button type="primary" @click="uploadVisible = true">上传文件</el-button>
        </div>
      </template>
      <el-table :data="files" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="originalName" label="文件名" min-width="200" show-overflow-tooltip />
        <el-table-column prop="contentType" label="类型" width="140" />
        <el-table-column prop="size" label="大小" width="100">
          <template #default="{ row }">{{ formatSize(row.size) }}</template>
        </el-table-column>
        <el-table-column prop="uploadedBy" label="上传者" width="120" />
        <el-table-column prop="createdAt" label="上传时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadFiles" />
    </el-card>

    <el-dialog v-model="uploadVisible" title="上传文件" width="500px" destroy-on-close>
      <el-upload ref="uploadRef" :auto-upload="false" :limit="5" multiple :on-change="onFileChange" :file-list="fileList" drag>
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
import { fileApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const files = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(20)
const total = ref(0)
const uploadVisible = ref(false)
const uploading = ref(false)
const uploadRef = ref()
const fileList = ref([])

const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'
const formatSize = (bytes) => { if (!bytes) return '-'; const u = ['B', 'KB', 'MB', 'GB']; let i = 0, s = bytes; while (s >= 1024 && i < u.length - 1) { s /= 1024; i++ } return s.toFixed(1) + ' ' + u[i] }

const loadFiles = async () => {
  loading.value = true
  try {
    const data = await fileApi.list({ page: page.value, size: size.value })
    files.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || files.value.length
  } finally { loading.value = false }
}

const onFileChange = (file, fl) => { fileList.value = fl }

const doUpload = async () => {
  if (!fileList.value.length) { ElMessage.warning('请选择文件'); return }
  uploading.value = true
  try {
    for (const f of fileList.value) {
      const fd = new FormData(); fd.append('file', f.raw)
      await fileApi.upload(fd)
    }
    ElMessage.success('文件上传成功')
    uploadVisible.value = false
    fileList.value = []
    loadFiles()
  } finally { uploading.value = false }
}

const handleDelete = async (file) => {
  await ElMessageBox.confirm(`确定删除文件 ${file.originalName}？`, '确认', { type: 'warning' })
  try { await fileApi.delete(file.id); ElMessage.success('已删除'); loadFiles() } catch (e) { /* ignore */ }
}

onMounted(loadFiles)
</script>

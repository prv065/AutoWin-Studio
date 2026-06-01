<template>
  <div class="license-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>License管理</span>
          <el-button type="primary" @click="uploadVisible = true">上传License</el-button>
        </div>
      </template>
      <el-table :data="licenses" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="licenseKey" label="License Key" width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }"><el-tag size="small">{{ row.type }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="licenseStatusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="maxDevices" label="最大设备数" width="110" />
        <el-table-column prop="usedDevices" label="已用设备" width="100" />
        <el-table-column prop="expiresAt" label="过期时间" width="170">
          <template #default="{ row }">{{ formatTime(row.expiresAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row)">详情</el-button>
            <el-button size="small" type="success" @click="allocate(row)">分配</el-button>
            <el-button size="small" @click="verify(row)">验证</el-button>
            <el-button size="small" type="danger" @click="revoke(row)">吊销</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadLicenses" />
    </el-card>

    <el-dialog v-model="uploadVisible" title="上传License" width="500px" destroy-on-close>
      <el-upload ref="uploadRef" :auto-upload="false" :limit="1" accept=".lic,.key,.txt" :on-change="onFileChange">
        <template #trigger><el-button type="primary">选择文件</el-button></template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" @click="doUpload" :loading="uploading">上传</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="License详情" width="600px">
      <el-descriptions :column="2" border v-if="detail">
        <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
        <el-descriptions-item label="Key">{{ detail.licenseKey }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ detail.type }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ detail.status }}</el-descriptions-item>
        <el-descriptions-item label="最大设备数">{{ detail.maxDevices }}</el-descriptions-item>
        <el-descriptions-item label="已用设备">{{ detail.usedDevices }}</el-descriptions-item>
        <el-descriptions-item label="过期时间">{{ formatTime(detail.expiresAt) }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatTime(detail.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ detail.description || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="allocateVisible" title="分配License" width="400px" destroy-on-close>
      <el-form :model="allocateForm" label-width="80px">
        <el-form-item label="用户ID"><el-input v-model.number="allocateForm.userId" /></el-form-item>
        <el-form-item label="设备数"><el-input-number v-model="allocateForm.deviceCount" :min="1" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="allocateVisible = false">取消</el-button>
        <el-button type="primary" @click="doAllocate">确认分配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { licenseApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const licenses = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(20)
const total = ref(0)
const uploadVisible = ref(false)
const detailVisible = ref(false)
const allocateVisible = ref(false)
const uploading = ref(false)
const detail = ref(null)
const uploadRef = ref()
const uploadFile = ref(null)
const allocateTarget = ref(null)
const allocateForm = reactive({ userId: null, deviceCount: 1 })

const licenseStatusType = (s) => ({ ACTIVE: 'success', EXPIRED: 'danger', REVOKED: 'warning', INACTIVE: 'info' }[s] || 'info')
const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadLicenses = async () => {
  loading.value = true
  try {
    const data = await licenseApi.list({ page: page.value, size: size.value })
    licenses.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || licenses.value.length
  } finally { loading.value = false }
}

const onFileChange = (file) => { uploadFile.value = file.raw }
const doUpload = async () => {
  if (!uploadFile.value) { ElMessage.warning('请选择文件'); return }
  uploading.value = true
  try {
    const fd = new FormData(); fd.append('file', uploadFile.value)
    await licenseApi.upload(fd)
    ElMessage.success('License上传成功')
    uploadVisible.value = false
    loadLicenses()
  } finally { uploading.value = false }
}

const viewDetail = async (row) => { try { detail.value = await licenseApi.get(row.id); detailVisible.value = true } catch (e) { /* ignore */ } }
const allocate = (row) => { allocateTarget.value = row; Object.assign(allocateForm, { userId: null, deviceCount: 1 }); allocateVisible.value = true }
const doAllocate = async () => { try { await licenseApi.allocate(allocateTarget.value.id, { ...allocateForm }); ElMessage.success('分配成功'); allocateVisible.value = false; loadLicenses() } catch (e) { /* ignore */ } }
const verify = async (row) => { try { await licenseApi.verify(row.id); ElMessage.success('验证通过') } catch (e) { /* ignore */ } }
const revoke = async (row) => { await ElMessageBox.confirm('确定吊销此License？', '确认', { type: 'warning' }); try { await licenseApi.revoke(row.id); ElMessage.success('已吊销'); loadLicenses() } catch (e) { /* ignore */ } }

onMounted(loadLicenses)
</script>

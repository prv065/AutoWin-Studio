<template>
  <div class="version-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>版本分发</span>
          <el-button type="primary" @click="showModal()">新增版本</el-button>
        </div>
      </template>
      <el-table :data="versions" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="version" label="版本号" width="120" />
        <el-table-column prop="platform" label="平台" width="100">
          <template #default="{ row }"><el-tag size="small">{{ row.platform }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="versionStatusType(row.status)" size="small">{{ versionStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="downloadUrl" label="下载地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="fileSize" label="大小" width="100">
          <template #default="{ row }">{{ formatSize(row.fileSize) }}</template>
        </el-table-column>
        <el-table-column prop="grayscaleEnabled" label="灰度" width="80">
          <template #default="{ row }">
            <el-tag :type="row.grayscaleEnabled ? 'warning' : 'info'" size="small">{{ row.grayscaleEnabled ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
            <el-button size="small" type="success" @click="publishVersion(row)" v-if="row.status === 'DRAFT'">发布</el-button>
            <el-button size="small" type="warning" @click="offlineVersion(row)" v-if="row.status === 'PUBLISHED'">下线</el-button>
            <el-button size="small" @click="startGrayscale(row)" v-if="row.status === 'PUBLISHED' && !row.grayscaleEnabled">灰度</el-button>
            <el-button size="small" @click="stopGrayscale(row)" v-if="row.grayscaleEnabled">停灰度</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadVersions" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingVersion ? '编辑版本' : '新增版本'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="版本号" prop="version"><el-input v-model="form.version" placeholder="如 1.3.0" /></el-form-item>
        <el-form-item label="平台" prop="platform">
          <el-select v-model="form.platform" style="width:100%">
            <el-option label="Windows" value="WINDOWS" /><el-option label="macOS" value="MACOS" /><el-option label="Linux" value="LINUX" /><el-option label="全平台" value="ALL" />
          </el-select>
        </el-form-item>
        <el-form-item label="下载地址" prop="downloadUrl"><el-input v-model="form.downloadUrl" /></el-form-item>
        <el-form-item label="文件大小"><el-input-number v-model="form.fileSize" :min="0" /></el-form-item>
        <el-form-item label="SHA256"><el-input v-model="form.sha256" /></el-form-item>
        <el-form-item label="更新日志"><el-input v-model="form.releaseNotes" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="强制更新"><el-switch v-model="form.forceUpdate" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="grayscaleVisible" title="启动灰度发布" width="400px" destroy-on-close>
      <el-form :model="grayscaleForm" label-width="80px">
        <el-form-item label="灰度比例"><el-slider v-model="grayscaleForm.percentage" :min="1" :max="100" show-input /></el-form-item>
        <el-form-item label="目标用户"><el-input v-model="grayscaleForm.targetUsers" placeholder="逗号分隔的用户ID（可选）" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="grayscaleVisible = false">取消</el-button>
        <el-button type="primary" @click="doStartGrayscale">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { versionApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const versions = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const grayscaleVisible = ref(false)
const editingVersion = ref(null)
const grayscaleTarget = ref(null)
const formRef = ref()

const form = reactive({ version: '', platform: 'WINDOWS', downloadUrl: '', fileSize: 0, sha256: '', releaseNotes: '', forceUpdate: false })
const rules = { version: [{ required: true, message: '请输入版本号', trigger: 'blur' }], platform: [{ required: true, message: '请选择平台', trigger: 'change' }] }
const grayscaleForm = reactive({ percentage: 10, targetUsers: '' })

const versionStatusType = (s) => ({ DRAFT: 'info', PUBLISHED: 'success', OFFLINE: 'danger', GRAYSCALE: 'warning' }[s] || 'info')
const versionStatusLabel = (s) => ({ DRAFT: '草稿', PUBLISHED: '已发布', OFFLINE: '已下线', GRAYSCALE: '灰度中' }[s] || s)
const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'
const formatSize = (bytes) => { if (!bytes) return '-'; const u = ['B', 'KB', 'MB', 'GB']; let i = 0, s = bytes; while (s >= 1024 && i < u.length - 1) { s /= 1024; i++ } return s.toFixed(1) + ' ' + u[i] }

const loadVersions = async () => {
  loading.value = true
  try {
    const data = await versionApi.list({ page: page.value, size: size.value })
    versions.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || versions.value.length
  } finally { loading.value = false }
}

const showModal = (v = null) => {
  editingVersion.value = v
  if (v) Object.assign(form, { version: v.version, platform: v.platform, downloadUrl: v.downloadUrl, fileSize: v.fileSize, sha256: v.sha256, releaseNotes: v.releaseNotes, forceUpdate: v.forceUpdate })
  else Object.assign(form, { version: '', platform: 'WINDOWS', downloadUrl: '', fileSize: 0, sha256: '', releaseNotes: '', forceUpdate: false })
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    if (editingVersion.value) { await versionApi.update(editingVersion.value.id, { ...form }); ElMessage.success('版本更新成功') }
    else { await versionApi.create({ ...form }); ElMessage.success('版本创建成功') }
    dialogVisible.value = false; loadVersions()
  } catch (e) { /* ignore */ }
}

const publishVersion = async (v) => { try { await versionApi.publish(v.id); ElMessage.success('已发布'); loadVersions() } catch (e) { /* ignore */ } }
const offlineVersion = async (v) => { await ElMessageBox.confirm('确定下线此版本？', '确认', { type: 'warning' }); try { await versionApi.offline(v.id); ElMessage.success('已下线'); loadVersions() } catch (e) { /* ignore */ } }
const startGrayscale = (v) => { grayscaleTarget.value = v; Object.assign(grayscaleForm, { percentage: 10, targetUsers: '' }); grayscaleVisible.value = true }
const doStartGrayscale = async () => { try { await versionApi.grayscale(grayscaleTarget.value.id, { percentage: grayscaleForm.percentage, targetUsers: grayscaleForm.targetUsers }); ElMessage.success('灰度发布已启动'); grayscaleVisible.value = false; loadVersions() } catch (e) { /* ignore */ } }
const stopGrayscale = async (v) => { try { await versionApi.stopGrayscale(v.id); ElMessage.success('灰度已停止'); loadVersions() } catch (e) { /* ignore */ } }
const handleDelete = async (v) => { await ElMessageBox.confirm(`确定删除版本 ${v.version}？`, '确认', { type: 'warning' }); try { await versionApi.delete(v.id); ElMessage.success('已删除'); loadVersions() } catch (e) { /* ignore */ } }

onMounted(loadVersions)
</script>

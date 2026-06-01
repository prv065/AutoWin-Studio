<template>
  <div class="plugin-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>插件管理</span>
          <el-button type="primary" @click="installVisible = true">安装插件</el-button>
        </div>
      </template>
      <el-table :data="plugins" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="插件名" width="160" />
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" size="small">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row)">详情</el-button>
            <el-button size="small" :type="row.enabled ? 'warning' : 'success'" @click="togglePlugin(row)">{{ row.enabled ? '禁用' : '启用' }}</el-button>
            <el-button size="small" type="danger" @click="uninstallPlugin(row)">卸载</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="installVisible" title="安装插件" width="500px" destroy-on-close>
      <el-form ref="installFormRef" :model="installForm" :rules="installRules" label-width="80px">
        <el-form-item label="插件名" prop="name"><el-input v-model="installForm.name" /></el-form-item>
        <el-form-item label="版本" prop="version"><el-input v-model="installForm.version" /></el-form-item>
        <el-form-item label="下载地址" prop="downloadUrl"><el-input v-model="installForm.downloadUrl" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="installVisible = false">取消</el-button>
        <el-button type="primary" @click="doInstall" :loading="installing">安装</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="插件详情" width="700px">
      <el-descriptions :column="2" border v-if="detail">
        <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
        <el-descriptions-item label="名称">{{ detail.name }}</el-descriptions-item>
        <el-descriptions-item label="版本">{{ detail.version }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ detail.author }}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="detail.enabled ? 'success' : 'info'" size="small">{{ detail.enabled ? '启用' : '禁用' }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="安装时间">{{ formatTime(detail.installedAt) }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ detail.description || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-tabs style="margin-top:16px" v-if="detail">
        <el-tab-pane label="API路由">
          <el-table :data="pluginRoutes" size="small" stripe>
            <el-table-column prop="path" label="路径" /><el-table-column prop="method" label="方法" width="80" /><el-table-column prop="description" label="描述" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="工具">
          <el-table :data="pluginTools" size="small" stripe>
            <el-table-column prop="name" label="名称" /><el-table-column prop="description" label="描述" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="Webhooks">
          <el-table :data="pluginWebhooks" size="small" stripe>
            <el-table-column prop="url" label="URL" /><el-table-column prop="event" label="事件" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { pluginApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const plugins = ref([])
const loading = ref(false)
const installVisible = ref(false)
const detailVisible = ref(false)
const installing = ref(false)
const detail = ref(null)
const pluginRoutes = ref([])
const pluginTools = ref([])
const pluginWebhooks = ref([])
const installFormRef = ref()

const installForm = reactive({ name: '', version: '', downloadUrl: '' })
const installRules = { name: [{ required: true, message: '请输入插件名', trigger: 'blur' }] }

const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadPlugins = async () => {
  loading.value = true
  try { const data = await pluginApi.list({ page: 1, size: 100 }); plugins.value = data?.records || data?.content || (Array.isArray(data) ? data : []) } finally { loading.value = false }
}

const doInstall = async () => {
  const valid = await installFormRef.value?.validate().catch(() => false)
  if (!valid) return
  installing.value = true
  try { await pluginApi.install({ ...installForm }); ElMessage.success('插件安装成功'); installVisible.value = false; loadPlugins() } finally { installing.value = false }
}

const togglePlugin = async (plugin) => {
  try {
    await (plugin.enabled ? pluginApi.disable(plugin.id) : pluginApi.enable(plugin.id))
    ElMessage.success(plugin.enabled ? '已禁用' : '已启用')
    loadPlugins()
  } catch (e) { /* ignore */ }
}

const uninstallPlugin = async (plugin) => {
  await ElMessageBox.confirm(`确定卸载插件 ${plugin.name}？`, '确认', { type: 'warning' })
  try { await pluginApi.uninstall(plugin.id); ElMessage.success('已卸载'); loadPlugins() } catch (e) { /* ignore */ }
}

const viewDetail = async (plugin) => {
  try {
    const [d, r, t, w] = await Promise.allSettled([pluginApi.get(plugin.id), pluginApi.routes(plugin.id), pluginApi.tools(plugin.id), pluginApi.webhooks(plugin.id)])
    detail.value = d.status === 'fulfilled' ? d.value : null
    pluginRoutes.value = r.status === 'fulfilled' ? (r.value || []) : []
    pluginTools.value = t.status === 'fulfilled' ? (t.value || []) : []
    pluginWebhooks.value = w.status === 'fulfilled' ? (w.value || []) : []
    detailVisible.value = true
  } catch (e) { /* ignore */ }
}

onMounted(loadPlugins)
</script>

<template>
  <div class="config-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>系统配置</span>
          <el-button type="primary" @click="showModal()">新增配置</el-button>
        </div>
      </template>
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <el-input v-model="search" placeholder="搜索配置键/值" clearable style="width:220px" @clear="loadConfigs" @keyup.enter="loadConfigs">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="categoryFilter" placeholder="分类" clearable style="width:150px" @change="loadConfigs">
          <el-option label="系统" value="SYSTEM" />
          <el-option label="安全" value="SECURITY" />
          <el-option label="邮件" value="EMAIL" />
          <el-option label="存储" value="STORAGE" />
          <el-option label="通知" value="NOTIFICATION" />
        </el-select>
      </div>
      <el-table :data="configs" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="configKey" label="键" width="200" />
        <el-table-column prop="configValue" label="值" min-width="250" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="100">
          <template #default="{ row }"><el-tag size="small">{{ row.category }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="description" label="描述" width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadConfigs" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingConfig ? '编辑配置' : '新增配置'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="键" prop="configKey">
          <el-input v-model="form.configKey" :disabled="!!editingConfig" />
        </el-form-item>
        <el-form-item label="值" prop="configValue">
          <el-input v-model="form.configValue" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width:100%">
            <el-option label="系统" value="SYSTEM" /><el-option label="安全" value="SECURITY" /><el-option label="邮件" value="EMAIL" /><el-option label="存储" value="STORAGE" /><el-option label="通知" value="NOTIFICATION" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" /></el-form-item>
        <el-form-item label="公开"><el-switch v-model="form.isPublic" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { configApi } from '@/api'
import { ElMessage } from 'element-plus'

const configs = ref([])
const loading = ref(false)
const search = ref('')
const categoryFilter = ref('')
const page = ref(1)
const size = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const editingConfig = ref(null)
const formRef = ref()

const form = reactive({ configKey: '', configValue: '', category: 'SYSTEM', description: '', isPublic: false })
const rules = { configKey: [{ required: true, message: '请输入配置键', trigger: 'blur' }], configValue: [{ required: true, message: '请输入配置值', trigger: 'blur' }] }

const loadConfigs = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: size.value }
    if (search.value) params.keyword = search.value
    if (categoryFilter.value) params.category = categoryFilter.value
    const data = await configApi.list(params)
    configs.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || configs.value.length
  } finally { loading.value = false }
}

const showModal = (config = null) => {
  editingConfig.value = config
  if (config) Object.assign(form, { configKey: config.configKey, configValue: config.configValue, category: config.category, description: config.description, isPublic: config.isPublic })
  else Object.assign(form, { configKey: '', configValue: '', category: 'SYSTEM', description: '', isPublic: false })
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    if (editingConfig.value) { await configApi.update(form.configKey, { ...form }); ElMessage.success('配置更新成功') }
    else { await configApi.create({ ...form }); ElMessage.success('配置创建成功') }
    dialogVisible.value = false; loadConfigs()
  } catch (e) { /* ignore */ }
}

onMounted(loadConfigs)
</script>

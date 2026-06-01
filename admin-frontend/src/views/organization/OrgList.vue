<template>
  <div class="org-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>组织管理</span>
          <el-button type="primary" @click="showModal()">新增组织</el-button>
        </div>
      </template>
      <el-table :data="orgs" v-loading="loading" row-key="id" default-expand-all :tree-props="{ children: 'children' }">
        <el-table-column prop="name" label="组织名称" min-width="200" />
        <el-table-column prop="code" label="组织编码" width="150" />
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="userCount" label="用户数" width="90" />
        <el-table-column prop="description" label="描述" min-width="150" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
            <el-button size="small" @click="showModal(null, row.id)">添加子组织</el-button>
            <el-button size="small" :type="row.enabled ? 'warning' : 'success'" @click="toggleStatus(row)">{{ row.enabled ? '禁用' : '启用' }}</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingOrg ? '编辑组织' : (parentId ? '添加子组织' : '新增组织')" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="form.code" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="上级ID">
          <el-input v-model.number="form.parentId" :disabled="!!parentId && !editingOrg" placeholder="留空为顶级" />
        </el-form-item>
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
import { orgApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const orgs = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const editingOrg = ref(null)
const parentId = ref(null)
const formRef = ref()

const form = reactive({ name: '', code: '', description: '', parentId: null })
const rules = {
  name: [{ required: true, message: '请输入组织名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入组织编码', trigger: 'blur' }],
}

const loadOrgs = async () => {
  loading.value = true
  try {
    orgs.value = await orgApi.tree() || []
  } finally { loading.value = false }
}

const showModal = (org = null, pid = null) => {
  editingOrg.value = org
  parentId.value = pid
  if (org) {
    Object.assign(form, { name: org.name, code: org.code, description: org.description, parentId: org.parentId })
  } else {
    Object.assign(form, { name: '', code: '', description: '', parentId: pid })
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    if (editingOrg.value) {
      await orgApi.update(editingOrg.value.id, { ...form })
      ElMessage.success('组织更新成功')
    } else {
      await orgApi.create({ ...form })
      ElMessage.success('组织创建成功')
    }
    dialogVisible.value = false
    loadOrgs()
  } catch (e) { /* ignore */ }
}

const toggleStatus = async (org) => {
  try {
    await (org.enabled ? orgApi.disable(org.id) : orgApi.enable(org.id))
    ElMessage.success(org.enabled ? '已禁用' : '已启用')
    loadOrgs()
  } catch (e) { /* ignore */ }
}

const handleDelete = async (org) => {
  await ElMessageBox.confirm(`确定删除组织 ${org.name}？`, '确认删除', { type: 'warning' })
  try {
    await orgApi.delete(org.id)
    ElMessage.success('已删除')
    loadOrgs()
  } catch (e) { /* ignore */ }
}

onMounted(loadOrgs)
</script>

<template>
  <div class="policy-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>策略管理</span>
          <el-button type="primary" @click="showModal()">新增策略</el-button>
        </div>
      </template>
      <el-table :data="policies" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="策略名" width="160" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" />
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" size="small">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
            <el-button size="small" :type="row.enabled ? 'warning' : 'success'" @click="togglePolicy(row)">{{ row.enabled ? '禁用' : '启用' }}</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadPolicies" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingPolicy ? '编辑策略' : '新增策略'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="策略名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="安全策略" value="SECURITY" />
            <el-option label="功能管控" value="FEATURE" />
            <el-option label="设备策略" value="DEVICE" />
            <el-option label="网络策略" value="NETWORK" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-input-number v-model="form.priority" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="规则内容">
          <el-input v-model="form.rules" type="textarea" :rows="6" placeholder="JSON格式的策略规则" />
        </el-form-item>
        <el-form-item label="目标">
          <el-input v-model="form.targetExpression" placeholder="策略目标表达式" />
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
import { policyApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const policies = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const editingPolicy = ref(null)
const formRef = ref()

const form = reactive({ name: '', type: 'SECURITY', priority: 0, description: '', rules: '', targetExpression: '' })
const rules = {
  name: [{ required: true, message: '请输入策略名', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
}

const loadPolicies = async () => {
  loading.value = true
  try {
    const data = await policyApi.list({ page: page.value, size: size.value })
    policies.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || policies.value.length
  } finally { loading.value = false }
}

const showModal = (policy = null) => {
  editingPolicy.value = policy
  if (policy) {
    Object.assign(form, { name: policy.name, type: policy.type, priority: policy.priority, description: policy.description, rules: typeof policy.rules === 'string' ? policy.rules : JSON.stringify(policy.rules, null, 2), targetExpression: policy.targetExpression || '' })
  } else {
    Object.assign(form, { name: '', type: 'SECURITY', priority: 0, description: '', rules: '', targetExpression: '' })
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    const body = { ...form }
    if (typeof body.rules === 'string') { try { body.rules = JSON.parse(body.rules) } catch (e) { /* keep as string */ } }
    if (editingPolicy.value) {
      await policyApi.update(editingPolicy.value.id, body)
      ElMessage.success('策略更新成功')
    } else {
      await policyApi.create(body)
      ElMessage.success('策略创建成功')
    }
    dialogVisible.value = false
    loadPolicies()
  } catch (e) { /* ignore */ }
}

const togglePolicy = async (policy) => {
  try {
    if (policy.enabled) {
      await policyApi.disable(policy.id)
      ElMessage.success('已禁用')
    } else {
      await policyApi.publish(policy.id)
      ElMessage.success('已启用')
    }
    loadPolicies()
  } catch (e) { /* ignore */ }
}

const handleDelete = async (policy) => {
  await ElMessageBox.confirm(`确定删除策略 ${policy.name}？`, '确认删除', { type: 'warning' })
  try {
    await policyApi.delete(policy.id)
    ElMessage.success('已删除')
    loadPolicies()
  } catch (e) { /* ignore */ }
}

onMounted(loadPolicies)
</script>

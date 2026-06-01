<template>
  <div class="user-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>用户管理</span>
          <div style="display:flex;gap:8px">
            <el-input v-model="search" placeholder="搜索用户名/邮箱" clearable style="width:220px" @clear="loadUsers" @keyup.enter="loadUsers">
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-button type="primary" @click="showModal()">新增用户</el-button>
          </div>
        </div>
      </template>
      <el-table :data="users" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="displayName" label="显示名" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="phone" label="手机" width="130" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.role)" size="small">{{ roleLabel(row.role) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
            <el-button size="small" :type="row.enabled ? 'warning' : 'success'" @click="toggleStatus(row)">{{ row.enabled ? '禁用' : '启用' }}</el-button>
            <el-button size="small" @click="resetPwd(row)">重置密码</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadUsers" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingUser ? '编辑用户' : '新增用户'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!editingUser" />
        </el-form-item>
        <el-form-item label="显示名" prop="displayName">
          <el-input v-model="form.displayName" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="手机" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width:100%">
            <el-option label="普通用户" value="USER" />
            <el-option label="组织管理员" value="ORG_ADMIN" />
            <el-option label="系统管理员" value="ADMIN" />
            <el-option label="超级管理员" value="SUPER_ADMIN" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="!editingUser" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="组织">
          <el-input v-model.number="form.orgId" placeholder="组织ID（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="resetPwdVisible" title="重置密码" width="400px" destroy-on-close>
      <el-form :model="resetForm" label-width="80px">
        <el-form-item label="新密码">
          <el-input v-model="resetForm.newPassword" type="password" show-password placeholder="留空则自动生成" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetPwdVisible = false">取消</el-button>
        <el-button type="primary" @click="doResetPwd">确认重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { userApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const users = ref([])
const loading = ref(false)
const search = ref('')
const page = ref(1)
const size = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const resetPwdVisible = ref(false)
const editingUser = ref(null)
const formRef = ref()
const resetTarget = ref(null)

const form = reactive({ username: '', displayName: '', email: '', phone: '', role: 'USER', password: '', orgId: null })
const resetForm = reactive({ newPassword: '' })

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const roleLabel = (r) => ({ USER: '普通用户', ORG_ADMIN: '组织管理员', ADMIN: '系统管理员', SUPER_ADMIN: '超级管理员' }[r] || r)
const roleTagType = (r) => ({ USER: 'info', ORG_ADMIN: 'warning', ADMIN: 'danger', SUPER_ADMIN: '' }[r] || 'info')

const loadUsers = async () => {
  loading.value = true
  try {
    const data = await userApi.list({ page: page.value, size: size.value, keyword: search.value || undefined })
    users.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || users.value.length
  } finally { loading.value = false }
}

const showModal = (user = null) => {
  editingUser.value = user
  if (user) {
    Object.assign(form, { username: user.username, displayName: user.displayName, email: user.email, phone: user.phone, role: user.role, password: '', orgId: user.orgId })
  } else {
    Object.assign(form, { username: '', displayName: '', email: '', phone: '', role: 'USER', password: '', orgId: null })
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    if (editingUser.value) {
      await userApi.update(editingUser.value.id, { ...form })
      ElMessage.success('用户更新成功')
    } else {
      await userApi.create({ ...form })
      ElMessage.success('用户创建成功')
    }
    dialogVisible.value = false
    loadUsers()
  } catch (e) { /* error handled by interceptor */ }
}

const toggleStatus = async (user) => {
  try {
    await (user.enabled ? userApi.disable(user.id) : userApi.enable(user.id))
    ElMessage.success(user.enabled ? '已禁用' : '已启用')
    loadUsers()
  } catch (e) { /* ignore */ }
}

const resetPwd = (user) => {
  resetTarget.value = user
  resetForm.newPassword = ''
  resetPwdVisible.value = true
}

const doResetPwd = async () => {
  try {
    await userApi.resetPassword(resetTarget.value.id, resetForm.newPassword || null)
    ElMessage.success('密码重置成功')
    resetPwdVisible.value = false
  } catch (e) { /* ignore */ }
}

const handleDelete = async (user) => {
  await ElMessageBox.confirm(`确定删除用户 ${user.username}？`, '确认删除', { type: 'warning' })
  try {
    await userApi.delete(user.id)
    ElMessage.success('已删除')
    loadUsers()
  } catch (e) { /* ignore */ }
}

onMounted(loadUsers)
</script>

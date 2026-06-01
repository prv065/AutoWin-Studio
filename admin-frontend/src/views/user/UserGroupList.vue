<template>
  <div class="user-group-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>用户组管理</span>
          <el-button type="primary" @click="showModal()">新增用户组</el-button>
        </div>
      </template>
      <el-table :data="groups" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="组名" width="160" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="orgId" label="组织ID" width="100" />
        <el-table-column prop="memberCount" label="成员数" width="100" />
        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
            <el-button size="small" @click="viewMembers(row)">成员</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadGroups" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingGroup ? '编辑用户组' : '新增用户组'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="组名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="组织ID">
          <el-input v-model.number="form.orgId" placeholder="可选" />
        </el-form-item>
        <el-form-item label="成员ID">
          <el-input v-model="form.memberIds" placeholder="逗号分隔的用户ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="membersVisible" title="用户组成员" width="600px">
      <el-table :data="members" size="small" stripe>
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="displayName" label="显示名" />
        <el-table-column prop="joinedAt" label="加入时间">
          <template #default="{ row }">{{ formatTime(row.joinedAt) }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { userGroupApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const groups = ref([])
const members = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const membersVisible = ref(false)
const editingGroup = ref(null)
const formRef = ref()

const form = reactive({ name: '', description: '', orgId: null, memberIds: '' })
const rules = { name: [{ required: true, message: '请输入组名', trigger: 'blur' }] }

const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm') : '-'

const loadGroups = async () => {
  loading.value = true
  try {
    const data = await userGroupApi.list({ page: page.value, size: size.value })
    groups.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || groups.value.length
  } finally { loading.value = false }
}

const showModal = (group = null) => {
  editingGroup.value = group
  if (group) {
    Object.assign(form, { name: group.name, description: group.description, orgId: group.orgId, memberIds: group.memberIds || '' })
  } else {
    Object.assign(form, { name: '', description: '', orgId: null, memberIds: '' })
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    const body = { ...form, orgId: form.orgId || null }
    if (editingGroup.value) {
      await userGroupApi.update(editingGroup.value.id, body)
      ElMessage.success('用户组更新成功')
    } else {
      await userGroupApi.create(body)
      ElMessage.success('用户组创建成功')
    }
    dialogVisible.value = false
    loadGroups()
  } catch (e) { /* ignore */ }
}

const viewMembers = async (group) => {
  try {
    members.value = await userGroupApi.members(group.id) || []
    membersVisible.value = true
  } catch (e) { /* ignore */ }
}

const handleDelete = async (group) => {
  await ElMessageBox.confirm(`确定删除用户组 ${group.name}？`, '确认删除', { type: 'warning' })
  try {
    await userGroupApi.delete(group.id)
    ElMessage.success('已删除')
    loadGroups()
  } catch (e) { /* ignore */ }
}

onMounted(loadGroups)
</script>

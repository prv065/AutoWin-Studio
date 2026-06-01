<template>
  <div class="notification-list">
    <el-card shadow="hover">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>通知管理</span>
          <el-button type="primary" @click="showModal()">新增通知</el-button>
        </div>
      </template>
      <el-table :data="notifications" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="标题" width="200" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="published" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.published ? 'success' : 'info'" size="small">{{ row.published ? '已发布' : '草稿' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" />
        <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showModal(row)">编辑</el-button>
            <el-button size="small" type="success" @click="publish(row)" v-if="!row.published">发布</el-button>
            <el-button size="small" type="warning" @click="unpublish(row)" v-else>撤回</el-button>
            <el-button size="small" @click="viewReads(row)">阅读</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="page" v-model:page-size="size" :total="total" layout="total, sizes, prev, pager, next" @change="loadNotifications" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingNotification ? '编辑通知' : '新增通知'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="公告" value="ANNOUNCEMENT" /><el-option label="通知" value="NOTIFICATION" /><el-option label="更新" value="UPDATE" /><el-option label="维护" value="MAINTENANCE" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级"><el-input-number v-model="form.priority" :min="0" :max="10" /></el-form-item>
        <el-form-item label="内容" prop="content"><el-input v-model="form.content" type="textarea" :rows="6" /></el-form-item>
        <el-form-item label="目标"><el-input v-model="form.targetExpression" placeholder="目标表达式（可选）" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="readsVisible" title="阅读记录" width="600px">
      <el-table :data="reads" size="small" stripe>
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="readAt" label="阅读时间">
          <template #default="{ row }">{{ formatTime(row.readAt) }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { notificationApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const notifications = ref([])
const reads = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const readsVisible = ref(false)
const editingNotification = ref(null)
const formRef = ref()

const form = reactive({ title: '', type: 'NOTIFICATION', priority: 0, content: '', targetExpression: '' })
const rules = { title: [{ required: true, message: '请输入标题', trigger: 'blur' }], content: [{ required: true, message: '请输入内容', trigger: 'blur' }] }
const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadNotifications = async () => {
  loading.value = true
  try {
    const data = await notificationApi.list({ page: page.value, size: size.value })
    notifications.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    total.value = data?.total || data?.totalElements || notifications.value.length
  } finally { loading.value = false }
}

const showModal = (n = null) => {
  editingNotification.value = n
  if (n) Object.assign(form, { title: n.title, type: n.type, priority: n.priority, content: n.content, targetExpression: n.targetExpression || '' })
  else Object.assign(form, { title: '', type: 'NOTIFICATION', priority: 0, content: '', targetExpression: '' })
  dialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    if (editingNotification.value) { await notificationApi.update(editingNotification.value.id, { ...form }); ElMessage.success('通知更新成功') }
    else { await notificationApi.create({ ...form }); ElMessage.success('通知创建成功') }
    dialogVisible.value = false; loadNotifications()
  } catch (e) { /* ignore */ }
}

const publish = async (n) => { try { await notificationApi.publish(n.id); ElMessage.success('已发布'); loadNotifications() } catch (e) { /* ignore */ } }
const unpublish = async (n) => { try { await notificationApi.unpublish(n.id); ElMessage.success('已撤回'); loadNotifications() } catch (e) { /* ignore */ } }
const viewReads = async (n) => { try { reads.value = await notificationApi.reads(n.id) || []; readsVisible.value = true } catch (e) { /* ignore */ } }
const handleDelete = async (n) => { await ElMessageBox.confirm(`确定删除通知 ${n.title}？`, '确认', { type: 'warning' }); try { await notificationApi.delete(n.id); ElMessage.success('已删除'); loadNotifications() } catch (e) { /* ignore */ } }

onMounted(loadNotifications)
</script>

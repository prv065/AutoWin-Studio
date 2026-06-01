<template>
  <div class="alert-list">
    <el-card shadow="hover">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="告警记录" name="records">
          <div style="display:flex;justify-content:space-between;margin-bottom:12px">
            <div style="display:flex;gap:8px">
              <el-select v-model="severityFilter" placeholder="严重级别" clearable style="width:130px" @change="loadRecords">
                <el-option label="严重" value="CRITICAL" />
                <el-option label="警告" value="WARNING" />
                <el-option label="信息" value="INFO" />
              </el-select>
              <el-select v-model="statusFilter" placeholder="状态" clearable style="width:120px" @change="loadRecords">
                <el-option label="待处理" value="PENDING" />
                <el-option label="已确认" value="ACKNOWLEDGED" />
                <el-option label="已解决" value="RESOLVED" />
              </el-select>
            </div>
            <el-button @click="loadRecords">刷新</el-button>
          </div>
          <el-table :data="records" v-loading="loadingRecords" stripe>
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="ruleName" label="规则" width="160" />
            <el-table-column prop="severity" label="级别" width="90">
              <template #default="{ row }">
                <el-tag :type="severityType(row.severity)" size="small">{{ row.severity }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="message" label="消息" min-width="200" />
            <el-table-column prop="status" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="recordStatusType(row.status)" size="small">{{ recordStatusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="triggeredAt" label="触发时间" width="170">
              <template #default="{ row }">{{ formatTime(row.triggeredAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button size="small" @click="ackRecord(row)" v-if="row.status === 'PENDING'">确认</el-button>
                <el-button size="small" type="success" @click="resolveRecord(row)" v-if="row.status !== 'RESOLVED'">解决</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination style="margin-top:16px;justify-content:flex-end" v-model:current-page="recordPage" v-model:page-size="recordSize" :total="recordTotal" layout="total, sizes, prev, pager, next" @change="loadRecords" />
        </el-tab-pane>

        <el-tab-pane label="告警规则" name="rules">
          <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
            <el-button type="primary" @click="showRuleModal()">新增规则</el-button>
          </div>
          <el-table :data="rules" v-loading="loadingRules" stripe>
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="name" label="规则名" width="160" />
            <el-table-column prop="type" label="类型" width="120" />
            <el-table-column prop="severity" label="级别" width="90">
              <template #default="{ row }">
                <el-tag :type="severityType(row.severity)" size="small">{{ row.severity }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="enabled" label="状态" width="80">
              <template #default="{ row }">
                <el-switch v-model="row.enabled" @change="toggleRule(row)" />
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="200" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button size="small" type="danger" @click="deleteRule(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="静默规则" name="silences">
          <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
            <el-button type="primary" @click="showSilenceModal()">新增静默</el-button>
          </div>
          <el-table :data="silences" v-loading="loadingSilences" stripe>
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="ruleName" label="规则名" width="160" />
            <el-table-column prop="reason" label="原因" min-width="200" />
            <el-table-column prop="expiresAt" label="过期时间" width="170">
              <template #default="{ row }">{{ formatTime(row.expiresAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button size="small" type="danger" @click="cancelSilence(row)">取消</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="ruleDialogVisible" :title="editingRule ? '编辑规则' : '新增规则'" width="600px" destroy-on-close>
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="ruleRules" label-width="80px">
        <el-form-item label="规则名" prop="name"><el-input v-model="ruleForm.name" /></el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="ruleForm.type" style="width:100%">
            <el-option label="系统" value="SYSTEM" /><el-option label="设备" value="DEVICE" /><el-option label="安全" value="SECURITY" /><el-option label="自定义" value="CUSTOM" />
          </el-select>
        </el-form-item>
        <el-form-item label="级别" prop="severity">
          <el-select v-model="ruleForm.severity" style="width:100%">
            <el-option label="严重" value="CRITICAL" /><el-option label="警告" value="WARNING" /><el-option label="信息" value="INFO" />
          </el-select>
        </el-form-item>
        <el-form-item label="条件"><el-input v-model="ruleForm.condition" type="textarea" :rows="4" placeholder="JSON格式告警条件" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="ruleForm.description" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRule">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="silenceDialogVisible" title="新增静默规则" width="500px" destroy-on-close>
      <el-form ref="silenceFormRef" :model="silenceForm" :rules="silenceRules" label-width="80px">
        <el-form-item label="规则名" prop="ruleName"><el-input v-model="silenceForm.ruleName" /></el-form-item>
        <el-form-item label="原因" prop="reason"><el-input v-model="silenceForm.reason" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="过期时间" prop="expiresAt"><el-date-picker v-model="silenceForm.expiresAt" type="datetime" style="width:100%" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="silenceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSilence">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { alertApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const activeTab = ref('records')
const records = ref([])
const rules = ref([])
const silences = ref([])
const loadingRecords = ref(false)
const loadingRules = ref(false)
const loadingSilences = ref(false)
const severityFilter = ref('')
const statusFilter = ref('')
const recordPage = ref(1)
const recordSize = ref(20)
const recordTotal = ref(0)

const ruleDialogVisible = ref(false)
const silenceDialogVisible = ref(false)
const editingRule = ref(null)
const ruleFormRef = ref()
const silenceFormRef = ref()

const ruleForm = reactive({ name: '', type: 'SYSTEM', severity: 'WARNING', condition: '', description: '' })
const ruleRules = { name: [{ required: true, message: '请输入规则名', trigger: 'blur' }] }
const silenceForm = reactive({ ruleName: '', reason: '', expiresAt: null })
const silenceRules = { ruleName: [{ required: true, message: '请输入规则名', trigger: 'blur' }], reason: [{ required: true, message: '请输入原因', trigger: 'blur' }] }

const severityType = (s) => ({ CRITICAL: 'danger', WARNING: 'warning', INFO: 'info' }[s] || 'info')
const recordStatusType = (s) => ({ PENDING: 'danger', ACKNOWLEDGED: 'warning', RESOLVED: 'success' }[s] || 'info')
const recordStatusLabel = (s) => ({ PENDING: '待处理', ACKNOWLEDGED: '已确认', RESOLVED: '已解决' }[s] || s)
const formatTime = (ts) => ts ? dayjs(ts).format('YYYY-MM-DD HH:mm:ss') : '-'

const loadRecords = async () => {
  loadingRecords.value = true
  try {
    const params = { page: recordPage.value, size: recordSize.value }
    if (severityFilter.value) params.severity = severityFilter.value
    if (statusFilter.value) params.status = statusFilter.value
    const data = await alertApi.records(params)
    records.value = data?.records || data?.content || (Array.isArray(data) ? data : [])
    recordTotal.value = data?.total || data?.totalElements || records.value.length
  } finally { loadingRecords.value = false }
}

const loadRules = async () => {
  loadingRules.value = true
  try { rules.value = await alertApi.rules() || [] } finally { loadingRules.value = false }
}

const loadSilences = async () => {
  loadingSilences.value = true
  try { silences.value = await alertApi.silences() || [] } finally { loadingSilences.value = false }
}

const ackRecord = async (row) => { try { await alertApi.acknowledge(row.id); ElMessage.success('已确认'); loadRecords() } catch (e) { /* ignore */ } }
const resolveRecord = async (row) => { try { await alertApi.resolve(row.id); ElMessage.success('已解决'); loadRecords() } catch (e) { /* ignore */ } }

const showRuleModal = (rule = null) => {
  editingRule.value = rule
  if (rule) Object.assign(ruleForm, { name: rule.name, type: rule.type, severity: rule.severity, condition: typeof rule.condition === 'string' ? rule.condition : JSON.stringify(rule.condition, null, 2), description: rule.description })
  else Object.assign(ruleForm, { name: '', type: 'SYSTEM', severity: 'WARNING', condition: '', description: '' })
  ruleDialogVisible.value = true
}

const saveRule = async () => {
  const valid = await ruleFormRef.value?.validate().catch(() => false)
  if (!valid) return
  try {
    const body = { ...ruleForm }
    if (typeof body.condition === 'string') { try { body.condition = JSON.parse(body.condition) } catch (e) { /* keep string */ } }
    if (editingRule.value) { await alertApi.updateRule(editingRule.value.id, body); ElMessage.success('规则更新成功') }
    else { await alertApi.createRule(body); ElMessage.success('规则创建成功') }
    ruleDialogVisible.value = false; loadRules()
  } catch (e) { /* ignore */ }
}

const toggleRule = async (rule) => { try { await alertApi.updateRule(rule.id, { enabled: rule.enabled }); ElMessage.success(rule.enabled ? '已启用' : '已禁用') } catch (e) { rule.enabled = !rule.enabled } }
const deleteRule = async (rule) => { await ElMessageBox.confirm(`确定删除规则 ${rule.name}？`, '确认', { type: 'warning' }); try { await alertApi.deleteRule(rule.id); ElMessage.success('已删除'); loadRules() } catch (e) { /* ignore */ } }

const showSilenceModal = () => { Object.assign(silenceForm, { ruleName: '', reason: '', expiresAt: null }); silenceDialogVisible.value = true }
const saveSilence = async () => {
  const valid = await silenceFormRef.value?.validate().catch(() => false)
  if (!valid) return
  try { await alertApi.createSilence({ ...silenceForm, expiresAt: silenceForm.expiresAt?.toISOString() }); ElMessage.success('静默规则创建成功'); silenceDialogVisible.value = false; loadSilences() } catch (e) { /* ignore */ }
}
const cancelSilence = async (row) => { try { await alertApi.cancelSilence(row.id); ElMessage.success('已取消'); loadSilences() } catch (e) { /* ignore */ } }

watch(activeTab, (tab) => {
  if (tab === 'records') loadRecords()
  else if (tab === 'rules') loadRules()
  else if (tab === 'silences') loadSilences()
})

onMounted(loadRecords)
</script>

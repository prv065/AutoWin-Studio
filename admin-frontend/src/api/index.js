import request from './request'

export const dashboardApi = {
  getOverview: () => request.get('/admin/dashboard/overview'),
  getLoginTrend: (days = 7) => request.get('/admin/dashboard/login-trend', { params: { days } }),
  getDeviceDistribution: () => request.get('/admin/dashboard/device-distribution'),
  getRecentLogins: (limit = 10) => request.get('/admin/dashboard/recent-logins', { params: { limit } }),
}

export const userApi = {
  list: (params) => request.get('/admin/users', { params }),
  get: (id) => request.get(`/admin/users/${id}`),
  create: (data) => request.post('/admin/users', data),
  update: (id, data) => request.put(`/admin/users/${id}`, data),
  delete: (id) => request.delete(`/admin/users/${id}`),
  enable: (id) => request.put(`/admin/users/${id}/enable`),
  disable: (id) => request.put(`/admin/users/${id}/disable`),
  resetPassword: (id, newPassword) => request.put(`/admin/users/${id}/reset-password`, { newPassword }),
}

export const orgApi = {
  tree: () => request.get('/admin/orgs/tree'),
  get: (id) => request.get(`/admin/orgs/${id}`),
  sub: (id) => request.get(`/admin/orgs/${id}/sub`),
  create: (data) => request.post('/admin/orgs', data),
  update: (id, data) => request.put(`/admin/orgs/${id}`, data),
  delete: (id) => request.delete(`/admin/orgs/${id}`),
  enable: (id) => request.put(`/admin/orgs/${id}/enable`),
  disable: (id) => request.put(`/admin/orgs/${id}/disable`),
}

export const userGroupApi = {
  list: (params) => request.get('/admin/user-groups', { params }),
  get: (id) => request.get(`/admin/user-groups/${id}`),
  create: (data) => request.post('/admin/user-groups', data),
  update: (id, data) => request.put(`/admin/user-groups/${id}`, data),
  delete: (id) => request.delete(`/admin/user-groups/${id}`),
  members: (id) => request.get(`/admin/user-groups/${id}/members`),
  addMembers: (id, data) => request.post(`/admin/user-groups/${id}/members`, data),
  removeMember: (groupId, userId) => request.delete(`/admin/user-groups/${groupId}/members/${userId}`),
  batchAddMembers: (id, data) => request.post(`/admin/user-groups/${id}/members/batch`, data),
}

export const deviceApi = {
  list: (params) => request.get('/admin/devices', { params }),
  get: (id) => request.get(`/admin/devices/${id}`),
  unbind: (id) => request.delete(`/admin/devices/${id}/unbind`),
  kick: (id) => request.post(`/admin/devices/${id}/kick`),
  kickAll: (userId) => request.post(`/admin/users/${userId}/kick-all`),
  stats: () => request.get('/admin/devices/stats'),
  online: () => request.get('/admin/devices/online'),
}

export const policyApi = {
  list: (params) => request.get('/admin/policies', { params }),
  get: (id) => request.get(`/admin/policies/${id}`),
  create: (data) => request.post('/admin/policies', data),
  update: (id, data) => request.put(`/admin/policies/${id}`, data),
  delete: (id) => request.delete(`/admin/policies/${id}`),
  publish: (id) => request.post(`/admin/policies/${id}/publish`),
  disable: (id) => request.post(`/admin/policies/${id}/disable`),
  targets: (id) => request.get(`/admin/policies/${id}/targets`),
  addTargets: (id, data) => request.post(`/admin/policies/${id}/targets`, data),
  removeTarget: (policyId, targetId) => request.delete(`/admin/policies/${policyId}/targets/${targetId}`),
  effective: (params) => request.get('/admin/policies/effective', { params }),
  features: (id) => request.get(`/admin/policies/${id}/features`),
  updateFeatures: (id, data) => request.put(`/admin/policies/${id}/features`, data),
}

export const alertApi = {
  rules: (params) => request.get('/admin/alert/rules', { params }),
  getRule: (id) => request.get(`/admin/alert/rules/${id}`),
  createRule: (data) => request.post('/admin/alert/rules', data),
  updateRule: (id, data) => request.put(`/admin/alert/rules/${id}`, data),
  deleteRule: (id) => request.delete(`/admin/alert/rules/${id}`),
  records: (params) => request.get('/admin/alert/records', { params }),
  acknowledge: (id) => request.post(`/admin/alert/records/${id}/acknowledge`),
  resolve: (id) => request.post(`/admin/alert/records/${id}/resolve`),
  stats: () => request.get('/admin/alert/stats'),
  metrics: () => request.get('/admin/metrics'),
  silences: (params) => request.get('/admin/alert/silences', { params }),
  createSilence: (data) => request.post('/admin/alert/silences', data),
  cancelSilence: (id) => request.post(`/admin/alert/silences/${id}/cancel`),
}

export const notificationApi = {
  list: (params) => request.get('/admin/notifications', { params }),
  get: (id) => request.get(`/admin/notifications/${id}`),
  create: (data) => request.post('/admin/notifications', data),
  update: (id, data) => request.put(`/admin/notifications/${id}`, data),
  delete: (id) => request.delete(`/admin/notifications/${id}`),
  publish: (id) => request.post(`/admin/notifications/${id}/publish`),
  unpublish: (id) => request.post(`/admin/notifications/${id}/unpublish`),
  batchDelete: (ids) => request.delete('/admin/notifications/batch', { data: { ids } }),
  reads: (id) => request.get(`/admin/notifications/${id}/reads`),
}

export const licenseApi = {
  list: (params) => request.get('/admin/licenses', { params }),
  get: (id) => request.get(`/admin/licenses/${id}`),
  upload: (formData) => request.post('/admin/licenses/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  allocate: (id, data) => request.post(`/admin/licenses/${id}/allocate`, data),
  verify: (id) => request.post(`/admin/licenses/${id}/verify`),
  revoke: (id) => request.post(`/admin/licenses/${id}/revoke`),
  allocations: (id) => request.get(`/admin/licenses/${id}/allocations`),
}

export const logApi = {
  loginLogs: (params) => request.get('/admin/logs/login', { params }),
  operationLogs: (params) => request.get('/admin/logs/operation', { params }),
  exportLogin: (params) => request.get('/admin/logs/login/export', { params, responseType: 'blob' }),
  exportOperation: (params) => request.get('/admin/logs/operation/export', { params, responseType: 'blob' }),
}

export const configApi = {
  list: (params) => request.get('/admin/configs', { params }),
  get: (key) => request.get(`/admin/configs/${key}`),
  create: (data) => request.post('/admin/configs', data),
  update: (key, data) => request.put(`/admin/configs/${key}`, data),
  delete: (key) => request.delete(`/admin/configs/${key}`),
  publicConfigs: () => request.get('/admin/configs/public'),
  byCategory: (category) => request.get(`/admin/configs/category/${category}`),
}

export const fileApi = {
  list: (params) => request.get('/admin/files', { params }),
  get: (id) => request.get(`/admin/files/${id}`),
  upload: (formData) => request.post('/admin/files/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => request.delete(`/admin/files/${id}`),
}

export const versionApi = {
  list: (params) => request.get('/admin/versions', { params }),
  get: (id) => request.get(`/admin/versions/${id}`),
  create: (data) => request.post('/admin/versions', data),
  update: (id, data) => request.put(`/admin/versions/${id}`, data),
  delete: (id) => request.delete(`/admin/versions/${id}`),
  publish: (id) => request.post(`/admin/versions/${id}/publish`),
  offline: (id) => request.post(`/admin/versions/${id}/offline`),
  grayscale: (id, data) => request.post(`/admin/versions/${id}/grayscale`, data),
  stopGrayscale: (id) => request.post(`/admin/versions/${id}/grayscale/stop`),
}

export const pluginApi = {
  list: (params) => request.get('/admin/plugins', { params }),
  get: (id) => request.get(`/admin/plugins/${id}`),
  install: (data) => request.post('/admin/plugins/install', data),
  enable: (id) => request.post(`/admin/plugins/${id}/enable`),
  disable: (id) => request.post(`/admin/plugins/${id}/disable`),
  uninstall: (id) => request.delete(`/admin/plugins/${id}`),
  upgrade: (id, data) => request.post(`/admin/plugins/${id}/upgrade`, data),
  routes: (id) => request.get(`/admin/plugins/${id}/routes`),
  tools: (id) => request.get(`/admin/plugins/${id}/tools`),
  webhooks: (id) => request.get(`/admin/plugins/${id}/webhooks`),
  config: (id, data) => request.post(`/admin/plugins/${id}/config`, data),
  storage: (id) => request.get(`/admin/plugins/${id}/storage`),
  updateStorage: (id, data) => request.post(`/admin/plugins/${id}/storage`, data),
  stats: () => request.get('/admin/plugins/stats'),
  enabledTools: () => request.get('/admin/plugins/tools/enabled'),
}

export const importApi = {
  list: (params) => request.get('/admin/import-tasks', { params }),
  get: (id) => request.get(`/admin/import-tasks/${id}`),
  upload: (formData) => request.post('/admin/import-tasks/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  execute: (id) => request.post(`/admin/import-tasks/${id}/execute`),
}

export const monitorApi = {
  health: () => request.get('/admin/monitor/health'),
  jvm: () => request.get('/admin/monitor/jvm'),
  os: () => request.get('/admin/monitor/os'),
}

export const storageApi = {
  upload: (formData) => request.post('/admin/storage/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  download: (params) => request.get('/admin/storage/download', { params, responseType: 'blob' }),
  delete: (params) => request.delete('/admin/storage/delete', { params }),
}

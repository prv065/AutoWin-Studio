import { ElMessage } from 'element-plus'

class WsClient {
  constructor() {
    this.ws = null
    this.reconnectTimer = null
    this.handlers = {}
    this.status = 'disconnected'
  }

  connect(token) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const url = `${protocol}//${window.location.host}/ws?token=${token}`
    try {
      this.ws = new WebSocket(url)
      this.ws.onopen = () => {
        this.status = 'connected'
        if (this.reconnectTimer) { clearInterval(this.reconnectTimer); this.reconnectTimer = null }
      }
      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          this.dispatch(msg.type, msg.data)
        } catch (e) { /* ignore */ }
      }
      this.ws.onclose = () => {
        this.status = 'disconnected'
        if (!this.reconnectTimer) {
          this.reconnectTimer = setInterval(() => {
            if (!this.ws || this.ws.readyState === WebSocket.CLOSED) this.connect(token)
          }, 5000)
        }
      }
      this.ws.onerror = () => { this.ws?.close() }
    } catch (e) {
      this.status = 'error'
    }
  }

  disconnect() {
    if (this.reconnectTimer) { clearInterval(this.reconnectTimer); this.reconnectTimer = null }
    this.ws?.close()
    this.ws = null
    this.status = 'disconnected'
  }

  on(type, handler) {
    if (!this.handlers[type]) this.handlers[type] = []
    this.handlers[type].push(handler)
  }

  off(type, handler) {
    if (!this.handlers[type]) return
    this.handlers[type] = this.handlers[type].filter(h => h !== handler)
  }

  dispatch(type, data) {
    if (this.handlers[type]) this.handlers[type].forEach(h => h(data))
    if (type === 'alert') ElMessage.warning(`告警: ${data?.message || data?.ruleName || '新告警'}`)
    if (type === 'notification') ElMessage.info(`新通知: ${data?.title || ''}`)
  }
}

export const wsClient = new WsClient()

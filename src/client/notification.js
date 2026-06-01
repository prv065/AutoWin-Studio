const apiClient = require("./api-client");
const secureStorage = require("./secure-storage");

const NOTIFICATIONS_KEY = "cs_notifications";
const MAX_NOTIFICATIONS = 100;

let _notifications = null;
let _unreadCount = 0;
let _callbacks = [];

function _load() {
  if (_notifications) return _notifications;
  _notifications = secureStorage.getItem(NOTIFICATIONS_KEY) || [];
  return _notifications;
}

function _save() {
  if (!_notifications) return;
  if (_notifications.length > MAX_NOTIFICATIONS) {
    _notifications = _notifications.slice(0, MAX_NOTIFICATIONS);
  }
  secureStorage.setItem(NOTIFICATIONS_KEY, _notifications);
}

function getNotifications() {
  return _load();
}

function getUnreadCount() {
  _load();
  return _notifications.filter(n => !n.read).length;
}

function addNotification(notification) {
  _load();
  const exists = _notifications.some(n => n.id === notification.id);
  if (exists) return;

  const item = {
    id: notification.id || Date.now().toString(),
    title: notification.title || "系统通知",
    message: notification.message || notification.content || "",
    level: notification.level || "normal",
    type: notification.type || "system",
    read: false,
    pinned: notification.pinned || false,
    createdAt: notification.createdAt || new Date().toISOString(),
    receivedAt: new Date().toISOString()
  };

  _notifications.unshift(item);
  _save();
  _notifyChange();

  return item;
}

function markAsRead(id) {
  _load();
  const item = _notifications.find(n => n.id === id);
  if (item && !item.read) {
    item.read = true;
    _save();
    _notifyChange();
  }
  apiClient.post(`/api/client/notifications/${id}/read`).catch(() => {});
}

function markAllAsRead() {
  _load();
  let changed = false;
  for (const n of _notifications) {
    if (!n.read) {
      n.read = true;
      changed = true;
    }
  }
  if (changed) {
    _save();
    _notifyChange();
  }
  apiClient.post("/api/client/notifications/read-all").catch(() => {});
}

function removeNotification(id) {
  _load();
  _notifications = _notifications.filter(n => n.id !== id);
  _save();
  _notifyChange();
}

function clearAll() {
  _notifications = [];
  _save();
  _notifyChange();
}

async function fetchNotifications() {
  try {
    const response = await apiClient.get("/api/client/notifications");
    if (response.status === 200 && response.data) {
      const data = response.data.data;
      const list = Array.isArray(data) ? data : (data.list || data.records || []);

      _load();
      for (const item of list) {
        const exists = _notifications.some(n => n.id === String(item.id));
        if (!exists) {
          _notifications.push({
            id: String(item.id),
            title: item.title || "系统通知",
            message: item.content || item.message || "",
            level: item.level || "normal",
            type: item.type || "system",
            read: item.isRead || item.read || false,
            pinned: Boolean(item.isPinned || item.pinned),
            createdAt: item.createdAt || new Date().toISOString(),
            receivedAt: new Date().toISOString()
          });
        }
      }

      _notifications.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      if (_notifications.length > MAX_NOTIFICATIONS) {
        _notifications = _notifications.slice(0, MAX_NOTIFICATIONS);
      }

      _save();
      _notifyChange();
      return _notifications;
    }
  } catch (err) {
  }
  return _load();
}

function onChange(callback) {
  _callbacks.push(callback);
  return () => {
    _callbacks = _callbacks.filter(cb => cb !== callback);
  };
}

function _notifyChange() {
  const unread = getUnreadCount();
  for (const cb of _callbacks) {
    try { cb(_notifications, unread); } catch {}
  }
}

function handleWebSocketNotification(payload) {
  const notification = addNotification(payload);

  if (payload.level === "urgent") {
    _showUrgentAlert(payload);
  }

  return notification;
}

function _showUrgentAlert(payload) {
  try {
    const { Notification } = require("electron");
    if (Notification.isSupported()) {
      new Notification({
        title: payload.title || "紧急通知",
        body: payload.message || payload.content || "",
        urgent: true
      }).show();
    }
  } catch {}
}

function clearAllData() {
  _notifications = null;
  secureStorage.removeItem(NOTIFICATIONS_KEY);
}

module.exports = {
  getNotifications,
  getUnreadCount,
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearAll,
  fetchNotifications,
  onChange,
  handleWebSocketNotification,
  clearAllData
};

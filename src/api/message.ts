import http from './http'

// ===== 类型定义 =====
export interface SystemNotification {
  id: number
  title: string
  content: string
  time: string
  read: boolean
  userId: number
}

export interface PrivateMessage {
  id: number
  from: string
  avatar: string
  content: string
  time: string
  unread: number
  userId: number
  type: string
}

// ===== 系统通知 =====
export function getSystemNotifications(
  userId: number,
  params?: { read?: boolean },
) {
  return http.get<SystemNotification[]>('/systemNotifications', {
    params: {
      userId,
      _sort: 'time',
      _order: 'desc',
      ...(params?.read !== undefined ? { read: params.read } : {}),
    },
  })
}

// ===== 私信消息 =====
export function getPrivateMessages(userId: number) {
  return http.get<PrivateMessage[]>('/messages', {
    params: { userId, _sort: 'time', _order: 'desc' },
  })
}

// ===== 标记通知已读 =====
export function markNotificationRead(id: number) {
  return http.patch<SystemNotification>(`/systemNotifications/${id}`, {
    read: true,
  })
}

// ===== 全部标记已读 =====
export async function markAllNotificationsRead(userId: number) {
  const res = await http.get<SystemNotification[]>('/systemNotifications', {
    params: { userId, read: false },
  })
  const updates = res.data.map((n) =>
    http.patch(`/systemNotifications/${n.id}`, { read: true }),
  )
  await Promise.all(updates)
}

// ===== 标记私信已读 =====
export function markMessageRead(id: number) {
  return http.patch<PrivateMessage>(`/messages/${id}`, { unread: 0 })
}

// ===== 获取未读计数 =====
export async function getUnreadCount(userId: number) {
  const [notifRes, msgRes] = await Promise.all([
    http.get<SystemNotification[]>('/systemNotifications', {
      params: { userId, read: false },
    }),
    http.get<PrivateMessage[]>('/messages', {
      params: { userId, unread: 1 },
    }),
  ])
  return notifRes.data.length + msgRes.data.length
}

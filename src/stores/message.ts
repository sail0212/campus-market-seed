import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SystemNotification, PrivateMessage } from '@/api/message'
import {
  getSystemNotifications,
  getPrivateMessages,
  markNotificationRead,
  markAllNotificationsRead,
  markMessageRead,
} from '@/api/message'

export const useMessageStore = defineStore('message', () => {
  const systemNotifications = ref<SystemNotification[]>([])
  const privateMessages = ref<PrivateMessage[]>([])
  const loading = ref(false)

  const unreadCount = computed(
    () =>
      systemNotifications.value.filter((n) => !n.read).length +
      privateMessages.value.filter((m) => m.unread > 0).length,
  )

  async function fetchAll(userId: number) {
    if (!userId) return
    loading.value = true
    try {
      const [sysRes, msgRes] = await Promise.all([
        getSystemNotifications(userId),
        getPrivateMessages(userId),
      ])
      systemNotifications.value = sysRes.data
      privateMessages.value = msgRes.data
    } catch (err) {
      console.error('Failed to fetch messages', err)
    } finally {
      loading.value = false
    }
  }

  async function markSystemRead(id: number) {
    await markNotificationRead(id)
    const item = systemNotifications.value.find((n) => n.id === id)
    if (item) item.read = true
  }

  async function markAllSystemRead(userId: number) {
    await markAllNotificationsRead(userId)
    systemNotifications.value.forEach((n) => (n.read = true))
  }

  async function markPrivateRead(id: number) {
    await markMessageRead(id)
    const item = privateMessages.value.find((m) => m.id === id)
    if (item) item.unread = 0
  }

  return {
    systemNotifications,
    privateMessages,
    loading,
    unreadCount,
    fetchAll,
    markSystemRead,
    markAllSystemRead,
    markPrivateRead,
  }
})

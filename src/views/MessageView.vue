<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMessageStore } from '@/stores/message'
import { useAppStore } from '@/stores/app'
import LoadingState from '@/components/LoadingState.vue'

const authStore = useAuthStore()
const messageStore = useMessageStore()
const appStore = useAppStore()

onMounted(() => {
  if (authStore.userId) {
    messageStore.fetchAll(authStore.userId)
  }
})

function formatMsgTime(time: string) {
  try {
    const d = new Date(time)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    if (diff < 2592000000) return `${Math.floor(diff / 86400000)}天前`
    return d.toLocaleDateString('zh-CN')
  } catch {
    return time
  }
}
</script>

<template>
  <div class="message-view">
    <div class="page-header">
      <h2 class="page-title">消息中心</h2>
      <p class="page-desc">查看系统通知、收藏提醒和互动消息</p>
    </div>

    <!-- 系统通知 -->
    <div class="notice-section">
      <div class="section-header">
        <h3 class="section-title">📢 系统通知</h3>
        <button
          v-if="messageStore.systemNotifications.filter(n => !n.read).length > 0"
          class="btn-mark-all"
          @click="authStore.userId && messageStore.markAllSystemRead(authStore.userId)"
        >
          全部已读
        </button>
      </div>

      <LoadingState v-if="messageStore.loading" text="加载消息..." />

      <div v-else-if="messageStore.systemNotifications.length === 0" class="empty">
        <p class="empty-icon">📭</p>
        <p>暂无系统通知</p>
      </div>

      <div v-else class="notice-list card">
        <article
          v-for="notif in messageStore.systemNotifications"
          :key="notif.id"
          class="notice-item"
          :class="{ unread: !notif.read }"
          @click="messageStore.markSystemRead(notif.id)"
        >
          <div class="notice-top">
            <h4>
              <span v-if="!notif.read" class="unread-dot"></span>
              {{ notif.title }}
            </h4>
            <span class="notice-time">{{ formatMsgTime(notif.time) }}</span>
          </div>
          <p>{{ notif.content }}</p>
        </article>
      </div>
    </div>

    <!-- 互动消息 -->
    <div class="chat-section">
      <h3 class="section-title">💬 互动消息</h3>

      <div v-if="appStore.messages.length > 0" class="msg-list">
        <div
          v-for="msg in appStore.messages"
          :key="msg.id"
          class="msg-item"
          :class="{ unread: msg.unread > 0 }"
        >
          <span class="msg-avatar">👤</span>
          <div class="msg-body">
            <div class="msg-top">
              <span class="msg-name">{{ msg.from }}</span>
              <span class="msg-time">{{ msg.time }}</span>
            </div>
            <div class="msg-bottom">
              <span class="msg-preview">{{ msg.lastMsg }}</span>
              <span v-if="msg.unread > 0" class="msg-badge">{{ msg.unread }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty">
        <p class="empty-icon">📭</p>
        <p>暂无互动消息</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header { margin-bottom: 20px; }
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 4px; }
.page-desc { font-size: 14px; color: #909399; }

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.section-title { font-size: 16px; font-weight: 600; }
.btn-mark-all {
  font-size: 13px;
  color: #07c160;
  background: none;
  border: 1px solid #07c160;
  padding: 4px 12px;
  border-radius: 14px;
  cursor: pointer;
}
.btn-mark-all:hover { background: #e8f8ef; }

/* 系统通知 */
.notice-section { margin-bottom: 24px; }
.notice-list { display: flex; flex-direction: column; }
.notice-item {
  padding: 14px 0;
  border-bottom: 1px solid #ebeef5;
  margin: 0 16px;
  cursor: pointer;
  transition: background 0.15s;
}
.notice-item:last-child { border-bottom: none; }
.notice-item:hover { opacity: 0.8; }
.notice-item.unread { background: #fcfdfd; }
.notice-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}
.notice-top h4 {
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}
.unread-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #f56c6c;
  display: inline-block;
}
.notice-item p {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
}
.notice-time { font-size: 12px; color: #909399; white-space: nowrap; }

/* 互动消息 */
.chat-section { margin-bottom: 24px; }
.msg-list { display: flex; flex-direction: column; }
.msg-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 2px;
  cursor: pointer;
  transition: background 0.15s;
}
.msg-item:hover { background: #fafafa; }
.msg-item.unread { background: #fcfdfd; }
.msg-avatar { font-size: 40px; flex-shrink: 0; }
.msg-body { flex: 1; min-width: 0; }
.msg-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
.msg-name { font-size: 15px; font-weight: 500; }
.msg-time { font-size: 12px; color: #909399; }
.msg-bottom { display: flex; justify-content: space-between; align-items: center; }
.msg-preview { font-size: 13px; color: #606266; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.msg-badge {
  background: #f56c6c;
  color: #fff;
  font-size: 11px;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

.empty { text-align: center; padding: 60px 0; color: #909399; }
.empty-icon { font-size: 48px; margin-bottom: 8px; }
</style>

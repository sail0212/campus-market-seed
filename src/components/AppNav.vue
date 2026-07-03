<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useMessageStore } from '@/stores/message'
import { onMounted, watch } from 'vue'

const authStore = useAuthStore()
const messageStore = useMessageStore()

// 登录后加载未读消息计数
watch(
  () => authStore.userId,
  (uid) => {
    if (uid) messageStore.fetchAll(uid)
  },
  { immediate: true },
)
</script>

<template>
  <nav class="app-nav">
    <div class="nav-inner">
      <router-link to="/" class="nav-brand">校园轻集市</router-link>
      <div class="nav-links">
        <router-link to="/trade">二手交易</router-link>
        <router-link to="/lost-found">失物招领</router-link>
        <router-link to="/group-buy">拼单搭子</router-link>
        <router-link to="/errand">跑腿委托</router-link>
        <router-link v-if="authStore.isLoggedIn" to="/publish" class="nav-publish">发布</router-link>
        <router-link to="/message" class="nav-msg">
          消息
          <span v-if="messageStore.unreadCount > 0" class="msg-badge">
            {{ messageStore.unreadCount > 99 ? '99+' : messageStore.unreadCount }}
          </span>
        </router-link>

        <!-- 已登录 -->
        <template v-if="authStore.isLoggedIn">
          <router-link to="/user" class="nav-user">
            <span class="user-avatar">👤</span>
            <span>{{ authStore.displayName }}</span>
          </router-link>
        </template>

        <!-- 未登录 -->
        <template v-else>
          <router-link to="/login" class="nav-login">登录</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.app-nav {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.nav-inner {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  height: 56px;
}
.nav-brand {
  font-size: 18px;
  font-weight: 700;
  color: #07c160;
  text-decoration: none;
  white-space: nowrap;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
}
.nav-links a {
  padding: 8px 14px;
  text-decoration: none;
  color: #606266;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.2s;
  white-space: nowrap;
}
.nav-links a:hover {
  color: #07c160;
  background: #f0faf4;
}
.nav-links a.router-link-active {
  color: #07c160;
  font-weight: 600;
}
.nav-publish {
  background: #07c160 !important;
  color: #fff !important;
  font-weight: 500;
}
.nav-publish:hover {
  background: #06ad56 !important;
}
.nav-user {
  display: flex;
  align-items: center;
  gap: 4px;
}
.user-avatar {
  font-size: 16px;
}

/* 登录按钮 */
.nav-login {
  color: #07c160 !important;
  font-weight: 500;
  border: 1px solid #07c160;
  padding: 6px 16px !important;
}

/* 消息未读角标 */
.nav-msg {
  position: relative;
}
.msg-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 16px;
  height: 16px;
  background: #f56c6c;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}
</style>

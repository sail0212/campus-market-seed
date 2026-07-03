<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import FormField from '@/components/FormField.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const studentId = ref('')
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false)
const errorMsg = ref('')

// 已登录则跳转首页
onMounted(() => {
  if (authStore.isLoggedIn) {
    router.replace('/')
  }
})

async function handleLogin() {
  // 前端校验
  errorMsg.value = ''
  if (!studentId.value.trim()) {
    errorMsg.value = '请输入学号'
    return
  }
  if (!/^\d{6,12}$/.test(studentId.value.trim())) {
    errorMsg.value = '学号为6-12位数字'
    return
  }
  if (!password.value) {
    errorMsg.value = '请输入密码'
    return
  }
  if (password.value.length < 6) {
    errorMsg.value = '密码至少6位'
    return
  }

  isSubmitting.value = true
  try {
    await authStore.login(studentId.value.trim(), password.value)
    // 登录成功，跳转到之前想访问的页面
    const redirect = (route.query.redirect as string) || '/'
    router.replace(redirect)
  } catch (err: any) {
    const message = err?.message || err?.response?.data?.message || '登录失败'
    if (message.includes('学号不存在') || message.includes('密码错误') || message.includes('401')) {
      errorMsg.value = '学号或密码错误'
    } else if (message.includes('Network Error') || message.includes('connection')) {
      errorMsg.value = '网络连接失败，请检查 JSON Server 是否已启动'
    } else {
      errorMsg.value = message
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="auth-view">
    <div class="auth-card card">
      <div class="auth-header">
        <span class="auth-icon">🏫</span>
        <h2>登录校园轻集市</h2>
        <p>使用学号登录你的账户</p>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMsg" class="error-banner">
        <span>⚠️</span>
        <span>{{ errorMsg }}</span>
      </div>

      <form @submit.prevent="handleLogin" class="auth-form">
        <FormField label="学号" required>
          <input
            v-model="studentId"
            type="text"
            placeholder="请输入学号（6-12位数字）"
            maxlength="12"
            autocomplete="username"
          />
        </FormField>

        <FormField label="密码" required>
          <div class="password-wrap">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="请输入密码"
              maxlength="32"
              autocomplete="current-password"
            />
            <button type="button" class="toggle-pwd" @click="showPassword = !showPassword">
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
        </FormField>

        <button type="submit" class="btn-submit" :disabled="isSubmitting">
          {{ isSubmitting ? '登录中…' : '登录' }}
        </button>
      </form>

      <div class="auth-links">
        <router-link to="/register">还没有账号？去注册</router-link>
        <router-link to="/reset-password">忘记密码？</router-link>
      </div>

      <!-- 测试账号提示 -->
      <div class="test-hint">
        <p>🧪 测试账号：学号 <code>2024001</code>，密码 <code>password123</code></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-view {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px 16px;
  min-height: calc(100vh - 200px);
}

.auth-card {
  width: 100%;
  max-width: 400px;
}

.auth-header {
  text-align: center;
  margin-bottom: 24px;
}
.auth-icon {
  font-size: 48px;
}
.auth-header h2 {
  font-size: 22px;
  font-weight: 600;
  margin: 8px 0 4px;
}
.auth-header p {
  font-size: 14px;
  color: #909399;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  margin-bottom: 16px;
  background: #fef0f0;
  border: 1px solid #fde2e2;
  border-radius: 8px;
  color: #f56c6c;
  font-size: 14px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.password-wrap {
  position: relative;
}
.password-wrap input {
  width: 100%;
  padding-right: 40px;
}
.toggle-pwd {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  border-radius: 24px;
  background: #07c160;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
  border: none;
  margin-top: 4px;
}
.btn-submit:hover { opacity: 0.9; }
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.auth-links {
  display: flex;
  justify-content: space-between;
  margin-top: 18px;
  font-size: 14px;
}
.auth-links a {
  color: #07c160;
  text-decoration: none;
}
.auth-links a:hover {
  text-decoration: underline;
}

.test-hint {
  margin-top: 20px;
  padding: 10px;
  background: #f5f6fa;
  border-radius: 8px;
  text-align: center;
  font-size: 12px;
  color: #909399;
}
.test-hint code {
  background: #e8f8ef;
  padding: 1px 6px;
  border-radius: 3px;
  color: #07c160;
  font-weight: 600;
}
</style>

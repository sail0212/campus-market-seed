<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import FormField from '@/components/FormField.vue'

const router = useRouter()
const authStore = useAuthStore()

const studentId = ref('')
const name = ref('')
const password = ref('')
const confirmPassword = ref('')
const isSubmitting = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

onMounted(() => {
  if (authStore.isLoggedIn) {
    router.replace('/')
  }
})

function validate(): boolean {
  errorMsg.value = ''
  if (!studentId.value.trim()) {
    errorMsg.value = '请输入学号'
    return false
  }
  if (!/^\d{6,12}$/.test(studentId.value.trim())) {
    errorMsg.value = '学号为6-12位数字'
    return false
  }
  if (!name.value.trim()) {
    errorMsg.value = '请输入姓名'
    return false
  }
  if (!password.value) {
    errorMsg.value = '请输入密码'
    return false
  }
  if (password.value.length < 6) {
    errorMsg.value = '密码至少6位'
    return false
  }
  if (!/[a-zA-Z]/.test(password.value) || !/\d/.test(password.value)) {
    errorMsg.value = '密码需包含字母和数字'
    return false
  }
  if (password.value !== confirmPassword.value) {
    errorMsg.value = '两次密码输入不一致'
    return false
  }
  return true
}

async function handleRegister() {
  if (!validate()) return
  isSubmitting.value = true
  try {
    await authStore.register({
      studentId: studentId.value.trim(),
      name: name.value.trim(),
      password: password.value,
      confirmPassword: confirmPassword.value,
    })
    successMsg.value = '注册成功！正在跳转…'
    setTimeout(() => {
      router.replace('/')
    }, 1200)
  } catch (err: any) {
    const message = err?.message || '注册失败'
    if (message.includes('已被注册')) {
      errorMsg.value = '该学号已被注册'
    } else if (message.includes('Network Error')) {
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
        <span class="auth-icon">📝</span>
        <h2>注册新账号</h2>
        <p>加入校园轻集市，开启便捷校园生活</p>
      </div>

      <!-- 成功提示 -->
      <div v-if="successMsg" class="success-banner">
        <span>✅</span>
        <span>{{ successMsg }}</span>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMsg" class="error-banner">
        <span>⚠️</span>
        <span>{{ errorMsg }}</span>
      </div>

      <form v-if="!successMsg" @submit.prevent="handleRegister" class="auth-form">
        <FormField label="学号" required>
          <input
            v-model="studentId"
            type="text"
            placeholder="请输入学号（6-12位数字）"
            maxlength="12"
          />
        </FormField>

        <FormField label="姓名" required>
          <input
            v-model="name"
            type="text"
            placeholder="请输入真实姓名"
            maxlength="20"
          />
        </FormField>

        <FormField label="密码" required hint="至少6位，需包含字母和数字">
          <input
            v-model="password"
            type="password"
            placeholder="请输入密码"
            maxlength="32"
            autocomplete="new-password"
          />
        </FormField>

        <FormField label="确认密码" required>
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            maxlength="32"
            autocomplete="new-password"
          />
        </FormField>

        <button type="submit" class="btn-submit" :disabled="isSubmitting">
          {{ isSubmitting ? '注册中…' : '注册' }}
        </button>
      </form>

      <div class="auth-links">
        <router-link to="/login">已有账号？去登录</router-link>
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
.auth-icon { font-size: 48px; }
.auth-header h2 { font-size: 22px; font-weight: 600; margin: 8px 0 4px; }
.auth-header p { font-size: 14px; color: #909399; }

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

.success-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 14px;
  background: #e8f8ef;
  border: 1px solid #c6f0d6;
  border-radius: 8px;
  color: #07c160;
  font-size: 16px;
  font-weight: 600;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  justify-content: center;
  margin-top: 18px;
  font-size: 14px;
}
.auth-links a {
  color: #07c160;
  text-decoration: none;
}
.auth-links a:hover { text-decoration: underline; }
</style>

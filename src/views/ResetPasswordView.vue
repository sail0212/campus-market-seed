<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getUserById, updateUserProfile } from '@/api/auth'
import FormField from '@/components/FormField.vue'

const router = useRouter()

const step = ref<1 | 2 | 3>(1)
const studentId = ref('')
const email = ref('')
const verifyCode = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const isSubmitting = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const steps = [
  { num: 1, label: '身份验证' },
  { num: 2, label: '验证码' },
  { num: 3, label: '重置密码' },
]

async function handleStep1() {
  errorMsg.value = ''
  if (!studentId.value.trim()) {
    errorMsg.value = '请输入学号'
    return
  }
  // 模拟通过学号查找用户
  isSubmitting.value = true
  try {
    const { login } = await import('@/api/auth')
    // 仅验证用户是否存在
    await import('axios').then((m) => m.default.get(`http://localhost:3001/users?studentId=${studentId.value.trim()}`))
    step.value = 2
  } catch {
    errorMsg.value = '学号不存在'
  } finally {
    isSubmitting.value = false
  }
}

function handleStep2() {
  errorMsg.value = ''
  if (!verifyCode.value.trim()) {
    errorMsg.value = '请输入验证码'
    return
  }
  // 模拟验证码：固定为 "123456"
  if (verifyCode.value !== '123456') {
    errorMsg.value = '验证码错误（测试验证码：123456）'
    return
  }
  step.value = 3
}

async function handleStep3() {
  errorMsg.value = ''
  if (!newPassword.value) {
    errorMsg.value = '请输入新密码'
    return
  }
  if (newPassword.value.length < 6) {
    errorMsg.value = '密码至少6位'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    errorMsg.value = '两次密码输入不一致'
    return
  }

  isSubmitting.value = true
  try {
    // 查找用户并更新密码
    const axios = (await import('axios')).default
    const res = await axios.get(`http://localhost:3001/users?studentId=${studentId.value.trim()}`)
    if (res.data.length === 0) {
      errorMsg.value = '用户不存在'
      return
    }
    const user = res.data[0]
    await axios.patch(`http://localhost:3001/users/${user.id}`, { password: newPassword.value })
    successMsg.value = '密码重置成功！'
    setTimeout(() => router.push('/login'), 1500)
  } catch {
    errorMsg.value = '重置失败，请检查网络连接'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="auth-view">
    <div class="auth-card card">
      <div class="auth-header">
        <span class="auth-icon">🔑</span>
        <h2>重置密码</h2>
      </div>

      <!-- 步骤条 -->
      <div class="step-bar">
        <div
          v-for="s in steps"
          :key="s.num"
          class="step-item"
          :class="{ active: step >= s.num, done: step > s.num }"
        >
          <span class="step-num">{{ step > s.num ? '✓' : s.num }}</span>
          <span class="step-label">{{ s.label }}</span>
        </div>
      </div>

      <!-- 成功 -->
      <div v-if="successMsg" class="success-banner">
        <span>✅</span>
        <span>{{ successMsg }}</span>
      </div>

      <!-- 错误 -->
      <div v-if="errorMsg" class="error-banner">
        <span>⚠️</span>
        <span>{{ errorMsg }}</span>
      </div>

      <!-- Step 1 -->
      <form v-if="step === 1" @submit.prevent="handleStep1" class="auth-form">
        <FormField label="学号" required>
          <input v-model="studentId" type="text" placeholder="请输入你的学号" maxlength="12" />
        </FormField>
        <FormField label="绑定邮箱">
          <input v-model="email" type="email" placeholder="选填" />
        </FormField>
        <button type="submit" class="btn-submit" :disabled="isSubmitting">
          {{ isSubmitting ? '验证中…' : '下一步' }}
        </button>
      </form>

      <!-- Step 2 -->
      <form v-if="step === 2" @submit.prevent="handleStep2" class="auth-form">
        <p class="hint-text">验证码已发送至你的绑定邮箱（模拟：验证码为 <code>123456</code>）</p>
        <FormField label="验证码" required>
          <input v-model="verifyCode" type="text" placeholder="请输入6位验证码" maxlength="6" />
        </FormField>
        <button type="submit" class="btn-submit">验证</button>
        <button type="button" class="btn-back" @click="step = 1">← 返回上一步</button>
      </form>

      <!-- Step 3 -->
      <form v-if="step === 3" @submit.prevent="handleStep3" class="auth-form">
        <FormField label="新密码" required hint="至少6位">
          <input v-model="newPassword" type="password" placeholder="请输入新密码" maxlength="32" />
        </FormField>
        <FormField label="确认新密码" required>
          <input v-model="confirmPassword" type="password" placeholder="请再次输入新密码" maxlength="32" />
        </FormField>
        <button type="submit" class="btn-submit" :disabled="isSubmitting">
          {{ isSubmitting ? '重置中…' : '重置密码' }}
        </button>
        <button type="button" class="btn-back" @click="step = 2">← 返回上一步</button>
      </form>

      <div class="auth-links">
        <router-link to="/login">← 返回登录</router-link>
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

.auth-header { text-align: center; margin-bottom: 24px; }
.auth-icon { font-size: 48px; }
.auth-header h2 { font-size: 22px; font-weight: 600; margin: 8px 0 4px; }

/* 步骤条 */
.step-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
  padding: 0 8px;
}
.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
  position: relative;
}
.step-item::after {
  content: '';
  position: absolute;
  top: 14px;
  left: 60%;
  width: 80%;
  height: 2px;
  background: #e4e7ed;
}
.step-item:last-child::after { display: none; }
.step-item.done::after { background: #07c160; }
.step-num {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: #e4e7ed;
  color: #909399;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
}
.step-item.active .step-num { background: #07c160; color: #fff; }
.step-item.done .step-num { background: #07c160; color: #fff; }
.step-label { font-size: 12px; color: #909399; }
.step-item.active .step-label { color: #07c160; font-weight: 600; }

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

.hint-text {
  font-size: 13px;
  color: #909399;
  line-height: 1.6;
}
.hint-text code { background: #e8f8ef; padding: 1px 5px; border-radius: 3px; color: #07c160; }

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

.btn-back {
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  background: transparent;
  border: 1px solid #e4e7ed;
  color: #606266;
  font-size: 14px;
  cursor: pointer;
}
.btn-back:hover { background: #f5f6fa; }

.auth-links {
  display: flex;
  justify-content: center;
  margin-top: 18px;
  font-size: 14px;
}
.auth-links a { color: #07c160; text-decoration: none; }
.auth-links a:hover { text-decoration: underline; }
</style>

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserRecord } from '@/api/auth'
import { login as authLogin, register as authRegister, updateUserProfile, changePassword as authChangePassword } from '@/api/auth'
import { useRouter } from 'vue-router'

// ===== Token 管理 =====
function generateToken(userId: number): string {
  return btoa(JSON.stringify({ userId, ts: Date.now(), rnd: Math.random().toString(36).slice(2) }))
}

function loadUserFromStorage(): UserRecord | null {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveUserToStorage(user: UserRecord) {
  localStorage.setItem('user', JSON.stringify(user))
}

function clearStorage() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// ===== Auth Store =====
export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const user = ref<UserRecord | null>(loadUserFromStorage())
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const displayName = computed(() => user.value?.name || '未登录')

  const userId = computed(() => {
    if (!token.value) return 0
    try {
      const payload = JSON.parse(atob(token.value))
      return payload.userId || 0
    } catch {
      return 0
    }
  })

  const userStats = computed(() => ({
    published: user.value ? 16 : 0,
    sold: user.value ? 8 : 0,
    bought: user.value ? 5 : 0,
  }))

  // ===== Actions =====
  async function login(studentId: string, password: string) {
    const res = await authLogin({ studentId, password })
    const userData = res.data

    // 生成 token 并持久化
    const newToken = generateToken(userData.id)
    localStorage.setItem('token', newToken)
    saveUserToStorage(userData)

    token.value = newToken
    user.value = userData
  }

  async function register(data: {
    studentId: string
    name: string
    password: string
    confirmPassword: string
  }) {
    const res = await authRegister({
      studentId: data.studentId,
      name: data.name,
      password: data.password,
    })
    // 注册成功后自动登录
    const userData = res.data
    const newToken = generateToken(userData.id)
    localStorage.setItem('token', newToken)
    saveUserToStorage(userData)

    token.value = newToken
    user.value = userData
  }

  function logout() {
    clearStorage()
    token.value = ''
    user.value = null
  }

  async function updateProfile(data: Partial<UserRecord>) {
    if (!userId.value) return
    const res = await updateUserProfile(userId.value, data)
    user.value = res.data
    saveUserToStorage(res.data)
  }

  async function changePassword(oldPwd: string, newPwd: string) {
    if (!userId.value) return
    await authChangePassword(userId.value, oldPwd, newPwd)
    // 更新本地存储的密码
    if (user.value) {
      user.value.password = newPwd
      saveUserToStorage(user.value)
    }
  }

  async function refreshUser() {
    if (!userId.value) return
    try {
      const { getUserById } = await import('@/api/auth')
      const res = await getUserById(userId.value)
      user.value = res.data
      saveUserToStorage(res.data)
    } catch {
      // 获取失败则保持当前状态
    }
  }

  return {
    token,
    user,
    userId,
    isLoggedIn,
    displayName,
    userStats,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshUser,
  }
})

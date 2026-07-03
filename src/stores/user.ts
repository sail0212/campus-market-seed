import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useAuthStore } from './auth'

/**
 * 用户状态 Store（薄封装层）
 * 委托给 authStore，保持现有代码不变
 */
export interface UserProfile {
  name: string
  avatar: string
  school: string
  department: string
  grade: string
  published: number
  sold: number
  bought: number
}

export const useUserStore = defineStore('user', () => {
  const authStore = useAuthStore()

  const user = computed<UserProfile>(() => ({
    name: authStore.user?.name || '',
    avatar: authStore.user?.avatar || '',
    school: authStore.user?.school || '',
    department: authStore.user?.department || '',
    grade: authStore.user?.grade || '',
    published: authStore.userStats.published,
    sold: authStore.userStats.sold,
    bought: authStore.userStats.bought,
  }))

  const isLoggedIn = computed(() => authStore.isLoggedIn)
  const displayName = computed(() => authStore.displayName)
  const userStats = computed(() => authStore.userStats)

  function setUser(profile: Partial<UserProfile>) {
    authStore.updateProfile(profile as any)
  }

  function incrementPublished() {
    if (user.value) {
      user.value.published++
    }
  }

  function logout() {
    authStore.logout()
  }

  return { user, isLoggedIn, displayName, userStats, setUser, incrementPublished, logout }
})

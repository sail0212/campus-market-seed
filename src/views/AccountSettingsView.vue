<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import FormField from '@/components/FormField.vue'

const router = useRouter()
const authStore = useAuthStore()

// ===== 个人资料 =====
const profile = reactive({
  name: authStore.user?.name || '',
  school: authStore.user?.school || '',
  department: authStore.user?.department || '',
  grade: authStore.user?.grade || '',
  phone: authStore.user?.phone || '',
  email: authStore.user?.email || '',
  bio: authStore.user?.bio || '',
})
const savingProfile = ref(false)
const profileMsg = ref('')

async function saveProfile() {
  savingProfile.value = true
  profileMsg.value = ''
  try {
    await authStore.updateProfile(profile)
    profileMsg.value = '✅ 个人资料已保存'
    setTimeout(() => (profileMsg.value = ''), 2000)
  } catch {
    profileMsg.value = '❌ 保存失败，请重试'
  } finally {
    savingProfile.value = false
  }
}

// ===== 修改密码 =====
const oldPassword = ref('')
const newPassword = ref('')
const confirmNewPassword = ref('')
const changingPassword = ref(false)
const passwordMsg = ref('')

async function changePassword() {
  passwordMsg.value = ''
  if (!oldPassword.value) { passwordMsg.value = '请输入旧密码'; return }
  if (!newPassword.value || newPassword.value.length < 6) { passwordMsg.value = '新密码至少6位'; return }
  if (newPassword.value !== confirmNewPassword.value) { passwordMsg.value = '两次密码不一致'; return }

  changingPassword.value = true
  try {
    await authStore.changePassword(oldPassword.value, newPassword.value)
    passwordMsg.value = '✅ 密码已修改'
    oldPassword.value = ''
    newPassword.value = ''
    confirmNewPassword.value = ''
  } catch (err: any) {
    passwordMsg.value = '❌ ' + (err?.message || '修改失败')
  } finally {
    changingPassword.value = false
  }
}

// ===== 隐私设置 (localStorage) =====
const showContact = ref(localStorage.getItem('privacy_showContact') !== 'false')
const allowMessage = ref(localStorage.getItem('privacy_allowMessage') !== 'false')

function savePrivacy() {
  localStorage.setItem('privacy_showContact', String(showContact.value))
  localStorage.setItem('privacy_allowMessage', String(allowMessage.value))
}
</script>

<template>
  <div class="settings-view">
    <div class="page-header">
      <button class="btn-back" @click="router.back()">← 返回</button>
      <h2 class="page-title">⚙️ 账户设置</h2>
    </div>

    <!-- 个人资料 -->
    <section class="settings-section card">
      <h3>个人资料</h3>
      <div v-if="profileMsg" class="msg" :class="{ success: profileMsg.startsWith('✅') }">{{ profileMsg }}</div>
      <div class="settings-form">
        <FormField label="姓名"><input v-model="profile.name" placeholder="姓名" /></FormField>
        <FormField label="学校"><input v-model="profile.school" placeholder="学校" /></FormField>
        <div class="form-row">
          <FormField label="院系" class="flex-1"><input v-model="profile.department" placeholder="院系" /></FormField>
          <FormField label="年级" class="flex-1"><input v-model="profile.grade" placeholder="年级" /></FormField>
        </div>
        <FormField label="手机号"><input v-model="profile.phone" placeholder="手机号" /></FormField>
        <FormField label="邮箱"><input v-model="profile.email" type="email" placeholder="邮箱" /></FormField>
        <FormField label="个人简介" hint="简短的自我介绍"><textarea v-model="profile.bio" rows="2" maxlength="100" placeholder="介绍一下自己吧…" /></FormField>
        <button class="btn-save" :disabled="savingProfile" @click="saveProfile">
          {{ savingProfile ? '保存中…' : '保存资料' }}
        </button>
      </div>
    </section>

    <!-- 修改密码 -->
    <section class="settings-section card">
      <h3>修改密码</h3>
      <div v-if="passwordMsg" class="msg" :class="{ success: passwordMsg.startsWith('✅') }">{{ passwordMsg }}</div>
      <div class="settings-form">
        <FormField label="旧密码" required><input v-model="oldPassword" type="password" placeholder="请输入旧密码" /></FormField>
        <FormField label="新密码" required hint="至少6位"><input v-model="newPassword" type="password" placeholder="请输入新密码" /></FormField>
        <FormField label="确认新密码" required><input v-model="confirmNewPassword" type="password" placeholder="请再次输入新密码" /></FormField>
        <button class="btn-save" :disabled="changingPassword" @click="changePassword">
          {{ changingPassword ? '修改中…' : '修改密码' }}
        </button>
      </div>
    </section>

    <!-- 隐私设置 -->
    <section class="settings-section card">
      <h3>隐私设置</h3>
      <div class="privacy-row">
        <span>在商品详情中显示联系电话</span>
        <label class="switch"><input type="checkbox" v-model="showContact" @change="savePrivacy" /><span class="slider"></span></label>
      </div>
      <div class="privacy-row">
        <span>允许陌生人私信</span>
        <label class="switch"><input type="checkbox" v-model="allowMessage" @change="savePrivacy" /><span class="slider"></span></label>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.btn-back { background: none; border: none; font-size: 14px; color: #07c160; cursor: pointer; }
.page-title { font-size: 22px; font-weight: 600; }

.settings-section { margin-bottom: 16px; }
.settings-section h3 { font-size: 16px; font-weight: 600; margin-bottom: 16px; }

.msg { padding: 8px 12px; border-radius: 6px; font-size: 13px; margin-bottom: 12px; background: #fef0f0; color: #f56c6c; }
.msg.success { background: #e8f8ef; color: #07c160; }

.settings-form { display: flex; flex-direction: column; gap: 14px; }
.form-row { display: flex; gap: 12px; }
.flex-1 { flex: 1; }

.btn-save {
  padding: 12px 24px;
  border-radius: 24px;
  background: #07c160;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  align-self: flex-start;
  transition: opacity 0.2s;
}
.btn-save:hover { opacity: 0.9; }
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

/* 隐私开关 */
.privacy-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
  font-size: 14px;
}
.privacy-row:last-child { border-bottom: none; }
.switch { position: relative; display: inline-block; width: 44px; height: 24px; cursor: pointer; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider {
  position: absolute;
  inset: 0;
  background: #dcdfe6;
  border-radius: 12px;
  transition: 0.2s;
}
.slider::before {
  content: '';
  position: absolute;
  width: 20px; height: 20px;
  left: 2px; top: 2px;
  background: #fff;
  border-radius: 50%;
  transition: 0.2s;
}
.switch input:checked + .slider { background: #07c160; }
.switch input:checked + .slider::before { transform: translateX(20px); }
</style>

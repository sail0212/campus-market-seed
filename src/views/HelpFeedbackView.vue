<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getMyFeedbacks, createFeedback, type FeedbackItem, type FeedbackFormData } from '@/api/feedback'
import FormField from '@/components/FormField.vue'
import EmptyState from '@/components/EmptyState.vue'
import { formatDateTime } from '@/utils/format'

const router = useRouter()
const authStore = useAuthStore()

// ===== FAQ =====
const faqList = [
  { q: '如何发布信息？', a: '点击导航栏「发布」按钮，选择信息类型，填写表单后提交即可。', open: false },
  { q: '发布的商品多久审核通过？', a: '目前为演示版本，发布后即时生效，无需审核。', open: false },
  { q: '如何联系卖家？', a: '进入商品详情页，页面中有卖家的联系方式。也可点击底部「联系TA」按钮查看。', open: false },
  { q: '如何收藏商品？', a: '在列表页或详情页点击❤️按钮即可收藏，收藏内容可在「个人中心→我的收藏」查看。', open: false },
  { q: '如何修改或删除已发布的内容？', a: '进入「个人中心→我的发布→管理全部发布」，可对已发布内容进行编辑、下架或删除操作。', open: false },
  { q: '交易安全如何保障？', a: '平台仅提供信息展示服务，建议选择校内公共场所进行当面交易，注意人身和财产安全。', open: false },
]

function toggleFAQ(idx: number) {
  faqList[idx]!.open = !faqList[idx]!.open
}

// ===== 反馈表单 =====
const feedbackType = ref<'bug' | 'suggestion' | 'other'>('suggestion')
const feedbackContent = ref('')
const feedbackContact = ref('')
const submitting = ref(false)
const submitMsg = ref('')

async function submitFeedback() {
  if (!feedbackContent.value.trim()) {
    submitMsg.value = '请填写反馈内容'
    return
  }
  submitting.value = true
  submitMsg.value = ''
  try {
    const data: FeedbackFormData = {
      userId: authStore.userId,
      userName: authStore.user?.name || '匿名',
      type: feedbackType.value,
      content: feedbackContent.value.trim(),
      contact: feedbackContact.value.trim(),
    }
    await createFeedback(data)
    submitMsg.value = '✅ 反馈提交成功，感谢你的建议！'
    feedbackContent.value = ''
    feedbackContact.value = ''
    // 刷新列表
    fetchMyFeedbacks()
  } catch {
    submitMsg.value = '❌ 提交失败，请检查网络连接'
  } finally {
    submitting.value = false
  }
}

// ===== 我的反馈 =====
const myFeedbacks = ref<FeedbackItem[]>([])
async function fetchMyFeedbacks() {
  if (!authStore.userId) return
  try {
    const res = await getMyFeedbacks(authStore.userId)
    myFeedbacks.value = res.data
  } catch {
    // 静默失败
  }
}

const statusLabel = (s: string) => {
  const map: Record<string, string> = { pending: '待处理', processing: '处理中', resolved: '已处理' }
  return map[s] || s
}

onMounted(fetchMyFeedbacks)
</script>

<template>
  <div class="help-view">
    <div class="page-header">
      <button class="btn-back" @click="router.back()">← 返回</button>
      <h2 class="page-title">❓ 帮助与反馈</h2>
    </div>

    <!-- FAQ -->
    <section class="section card">
      <h3>常见问题</h3>
      <div v-for="(faq, idx) in faqList" :key="idx" class="faq-item">
        <div class="faq-q" @click="toggleFAQ(idx)">
          <span>{{ faq.open ? '▾' : '▸' }}</span>
          <span>{{ faq.q }}</span>
        </div>
        <p v-if="faq.open" class="faq-a">{{ faq.a }}</p>
      </div>
    </section>

    <!-- 反馈表单 -->
    <section class="section card">
      <h3>意见反馈</h3>
      <div v-if="submitMsg" class="msg" :class="{ success: submitMsg.startsWith('✅') }">{{ submitMsg }}</div>
      <div class="feedback-form">
        <FormField label="反馈类型">
          <div class="type-row">
            <label class="type-opt" :class="{ active: feedbackType === 'bug' }">
              <input type="radio" v-model="feedbackType" value="bug" />🐛 问题反馈
            </label>
            <label class="type-opt" :class="{ active: feedbackType === 'suggestion' }">
              <input type="radio" v-model="feedbackType" value="suggestion" />💡 功能建议
            </label>
            <label class="type-opt" :class="{ active: feedbackType === 'other' }">
              <input type="radio" v-model="feedbackType" value="other" />📝 其他
            </label>
          </div>
        </FormField>
        <FormField label="反馈内容" required>
          <textarea v-model="feedbackContent" rows="4" placeholder="请详细描述你的问题或建议…" maxlength="500" />
        </FormField>
        <FormField label="联系方式" hint="方便我们回复你">
          <input v-model="feedbackContact" placeholder="微信/QQ/邮箱（选填）" maxlength="50" />
        </FormField>
        <button class="btn-submit" :disabled="submitting" @click="submitFeedback">
          {{ submitting ? '提交中…' : '提交反馈' }}
        </button>
      </div>
    </section>

    <!-- 我的反馈 -->
    <section class="section card">
      <h3>我的反馈记录</h3>
      <EmptyState
        v-if="myFeedbacks.length === 0"
        icon="📝"
        text="暂无反馈记录"
      />
      <div v-else class="fb-list">
        <div v-for="fb in myFeedbacks" :key="fb.id" class="fb-item">
          <div class="fb-top">
            <span class="fb-type">{{ fb.type === 'bug' ? '🐛' : fb.type === 'suggestion' ? '💡' : '📝' }}</span>
            <span class="fb-status" :class="fb.status">{{ statusLabel(fb.status) }}</span>
          </div>
          <p class="fb-content">{{ fb.content }}</p>
          <div v-if="fb.reply" class="fb-reply">
            <span class="reply-label">官方回复：</span>{{ fb.reply }}
          </div>
          <span class="fb-time">{{ formatDateTime(fb.createdAt) }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.btn-back { background: none; border: none; font-size: 14px; color: #07c160; cursor: pointer; }
.page-title { font-size: 22px; font-weight: 600; }

.section { margin-bottom: 16px; }
.section h3 { font-size: 16px; font-weight: 600; margin-bottom: 16px; }

/* FAQ */
.faq-item { border-bottom: 1px solid #ebeef5; }
.faq-item:last-child { border-bottom: none; }
.faq-q {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 0;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  color: #303133;
  transition: color 0.15s;
}
.faq-q:hover { color: #07c160; }
.faq-a {
  padding: 0 0 12px 24px;
  font-size: 13px;
  color: #606266;
  line-height: 1.7;
}

/* 反馈表单 */
.msg { padding: 8px 12px; border-radius: 6px; font-size: 13px; margin-bottom: 12px; background: #fef0f0; color: #f56c6c; }
.msg.success { background: #e8f8ef; color: #07c160; }

.feedback-form { display: flex; flex-direction: column; gap: 14px; }
.type-row { display: flex; gap: 8px; flex-wrap: wrap; }
.type-opt {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid #e4e7ed;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}
.type-opt input { display: none; }
.type-opt.active { border-color: #07c160; background: #e8f8ef; color: #07c160; font-weight: 500; }

.btn-submit {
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
.btn-submit:hover { opacity: 0.9; }
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

/* 我的反馈 */
.fb-list { display: flex; flex-direction: column; gap: 10px; }
.fb-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}
.fb-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.fb-type { font-size: 16px; }
.fb-status {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
}
.fb-status.pending { background: #fef5e7; color: #e6a23c; }
.fb-status.processing { background: #e8f0fe; color: #4a90d9; }
.fb-status.resolved { background: #e8f8ef; color: #07c160; }
.fb-content { font-size: 14px; color: #303133; line-height: 1.5; margin-bottom: 4px; }
.fb-reply {
  font-size: 13px;
  background: #e8f8ef;
  padding: 8px 10px;
  border-radius: 6px;
  margin-bottom: 6px;
  color: #07c160;
}
.reply-label { font-weight: 600; }
.fb-time { font-size: 12px; color: #909399; }
</style>

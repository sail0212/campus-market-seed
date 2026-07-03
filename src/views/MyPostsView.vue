<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getTrades, deleteTrade, updateTrade, type TradeItem } from '@/api/trade'
import { getLostFounds, deleteLostFound, updateLostFound, type LostFoundItem } from '@/api/lostFound'
import { getGroupBuys, deleteGroupBuy, updateGroupBuy, type GroupBuyItem } from '@/api/groupBuy'
import { getErrands, deleteErrand, updateErrand, type ErrandItem } from '@/api/errand'
import type { PublishType } from '@/types'
import { PUBLISH_TYPE_LABELS, PUBLISH_TYPE_ROUTES } from '@/types'
import EmptyState from '@/components/EmptyState.vue'
import LoadingState from '@/components/LoadingState.vue'
import { formatTime } from '@/utils/format'

const router = useRouter()
const authStore = useAuthStore()

// ===== 统一帖子类型 =====
interface UnifiedPost {
  id: number
  type: PublishType
  title: string
  status: string
  publishTime: string
  category?: string
  price?: number
  desc?: string
}

const allPosts = ref<UnifiedPost[]>([])
const loading = ref(true)
const filterType = ref<PublishType | 'all'>('all')
const filterStatus = ref<'all' | 'open' | 'closed'>('all')
const deleteConfirm = ref<UnifiedPost | null>(null)

// 筛选后的列表
const filteredPosts = computed(() => {
  let list = allPosts.value
  if (filterType.value !== 'all') {
    list = list.filter((p) => p.type === filterType.value)
  }
  if (filterStatus.value !== 'all') {
    list = list.filter((p) => p.status === filterStatus.value)
  }
  return list
})

// 获取所有发布
async function fetchAllPosts() {
  loading.value = true
  try {
    const userName = authStore.user?.name || ''
    const [tradeRes, lfRes, gbRes, erRes] = await Promise.all([
      getTrades(),
      getLostFounds(),
      getGroupBuys(),
      getErrands(),
    ])

    const posts: UnifiedPost[] = []
    tradeRes.data
      .filter((i) => i.publisher === userName)
      .forEach((i) =>
        posts.push({
          id: i.id, type: 'trade', title: i.title,
          status: i.status, publishTime: i.publishTime,
          category: i.category, price: i.price, desc: i.desc,
        }),
      )
    lfRes.data
      .filter((i) => i.contact === userName || (i as any).finder === userName)
      .forEach((i) =>
        posts.push({
          id: i.id, type: 'lostFound', title: i.title,
          status: i.status, publishTime: i.publishTime,
          category: i.category,
        }),
      )
    gbRes.data
      .filter((i) => i.publisher === userName)
      .forEach((i) =>
        posts.push({
          id: i.id, type: 'groupBuy', title: i.title,
          status: i.status, publishTime: i.publishTime,
          category: i.category,
        }),
      )
    erRes.data
      .filter((i) => i.publisher === userName)
      .forEach((i) =>
        posts.push({
          id: i.id, type: 'errand', title: i.title,
          status: i.status, publishTime: i.publishTime,
          category: i.taskType, price: i.reward, desc: i.desc,
        }),
      )

    // 按时间倒序排列
    posts.sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
    allPosts.value = posts
  } catch (err) {
    console.error('获取发布列表失败', err)
  } finally {
    loading.value = false
  }
}

// 编辑
function goEdit(post: UnifiedPost) {
  const route = PUBLISH_TYPE_ROUTES[post.type]
  router.push(`/publish?type=${post.type}&edit=${post.id}`)
}

// 切换状态
async function toggleStatus(post: UnifiedPost) {
  const newStatus = post.status === 'open' ? 'closed' : 'open'
  try {
    if (post.type === 'trade') await updateTrade(post.id, { status: newStatus } as any)
    else if (post.type === 'lostFound') await updateLostFound(post.id, { status: newStatus } as any)
    else if (post.type === 'groupBuy') await updateGroupBuy(post.id, { status: newStatus } as any)
    else if (post.type === 'errand') await updateErrand(post.id, { status: newStatus } as any)
    post.status = newStatus
  } catch {
    alert('操作失败，请检查网络连接')
  }
}

// 删除
async function confirmDelete() {
  if (!deleteConfirm.value) return
  const post = deleteConfirm.value
  try {
    if (post.type === 'trade') await deleteTrade(post.id)
    else if (post.type === 'lostFound') await deleteLostFound(post.id)
    else if (post.type === 'groupBuy') await deleteGroupBuy(post.id)
    else if (post.type === 'errand') await deleteErrand(post.id)
    allPosts.value = allPosts.value.filter((p) => !(p.type === post.type && p.id === post.id))
    deleteConfirm.value = null
  } catch {
    alert('删除失败，请检查网络连接')
  }
}

function statusLabel(s: string) {
  const map: Record<string, string> = { open: '进行中', closed: '已关闭', done: '已完成', in_progress: '进行中' }
  return map[s] || s
}

onMounted(fetchAllPosts)
</script>

<template>
  <div class="myposts-view">
    <div class="page-header">
      <h2 class="page-title">📦 我的发布</h2>
      <p class="page-desc">管理你发布的所有内容</p>
    </div>

    <!-- 筛选栏 -->
    <div v-if="!loading && allPosts.length > 0" class="filter-bar">
      <select v-model="filterType" class="filter-select">
        <option value="all">全部类型</option>
        <option v-for="(label, key) in PUBLISH_TYPE_LABELS" :key="key" :value="key">{{ label }}</option>
      </select>
      <select v-model="filterStatus" class="filter-select">
        <option value="all">全部状态</option>
        <option value="open">进行中</option>
        <option value="closed">已关闭</option>
      </select>
      <span class="filter-count">共 {{ filteredPosts.length }} 条</span>
    </div>

    <!-- 加载中 -->
    <LoadingState v-if="loading" text="加载发布列表..." />

    <!-- 空状态 -->
    <EmptyState
      v-else-if="allPosts.length === 0"
      icon="📦"
      text="暂无发布记录"
      hint="去发布页面发布你的第一条信息吧"
    />

    <!-- 列表 -->
    <div v-else-if="filteredPosts.length === 0" class="empty-filter">
      <p>没有符合条件的发布</p>
    </div>

    <div v-else class="post-list">
      <div v-for="post in filteredPosts" :key="post.type + '-' + post.id" class="post-item card">
        <div class="post-top">
          <div class="post-info">
            <span class="post-type-badge" :class="'type-' + post.type">
              {{ PUBLISH_TYPE_LABELS[post.type] }}
            </span>
            <h4 class="post-title">{{ post.title }}</h4>
          </div>
          <span class="post-status" :class="post.status">{{ statusLabel(post.status) }}</span>
        </div>

        <div class="post-meta">
          <span v-if="post.category">{{ post.category }}</span>
          <span v-if="post.price !== undefined">¥{{ post.price }}</span>
          <span>{{ formatTime(post.publishTime) }}</span>
        </div>

        <div class="post-actions">
          <button class="btn-sm btn-edit" @click="goEdit(post)">✏️ 编辑</button>
          <button class="btn-sm btn-toggle" @click="toggleStatus(post)">
            {{ post.status === 'open' ? '⬇️ 下架' : '⬆️ 上架' }}
          </button>
          <button class="btn-sm btn-delete" @click="deleteConfirm = post">🗑️ 删除</button>
        </div>
      </div>
    </div>

    <!-- 删除确认弹窗 -->
    <div v-if="deleteConfirm" class="modal-overlay" @click.self="deleteConfirm = null">
      <div class="modal-box">
        <h3>确认删除</h3>
        <p>确定要删除「{{ deleteConfirm.title }}」吗？此操作不可撤销。</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="deleteConfirm = null">取消</button>
          <button class="btn-danger" @click="confirmDelete">确认删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header { margin-bottom: 20px; }
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 4px; }
.page-desc { font-size: 14px; color: #909399; }

/* 筛选栏 */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.filter-select {
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
  background: #fff;
}
.filter-count { font-size: 13px; color: #909399; margin-left: auto; }
.empty-filter { text-align: center; padding: 40px; color: #909399; }

/* 列表 */
.post-list { display: flex; flex-direction: column; gap: 12px; }
.post-item { padding: 16px; }
.post-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;
}
.post-info { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.post-type-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
  font-weight: 500;
}
.type-trade { background: #e8f8ef; color: #07c160; }
.type-lostFound { background: #e8f0fe; color: #4a90d9; }
.type-groupBuy { background: #fef5e7; color: #e6a23c; }
.type-errand { background: #fde8ec; color: #f56c6c; }

.post-title { font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.post-status {
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 10px;
  white-space: nowrap;
}
.post-status.open, .post-status.in_progress { background: #e8f8ef; color: #07c160; }
.post-status.closed, .post-status.done { background: #f0f0f0; color: #909399; }

.post-meta {
  display: flex;
  gap: 14px;
  font-size: 13px;
  color: #909399;
  margin-bottom: 12px;
}

.post-actions {
  display: flex;
  gap: 8px;
}
.btn-sm {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  border: 1px solid #e4e7ed;
  background: #fff;
  transition: all 0.15s;
}
.btn-edit:hover { border-color: #07c160; color: #07c160; }
.btn-toggle:hover { border-color: #e6a23c; color: #e6a23c; }
.btn-delete:hover { border-color: #f56c6c; color: #f56c6c; background: #fff5f5; }

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 400;
  padding: 20px;
}
.modal-box {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  max-width: 380px;
  width: 100%;
}
.modal-box h3 { font-size: 18px; margin-bottom: 8px; }
.modal-box p { font-size: 14px; color: #606266; margin-bottom: 20px; line-height: 1.6; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; }
.btn-cancel {
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  background: #fff;
  font-size: 14px;
  cursor: pointer;
}
.btn-danger {
  padding: 8px 20px;
  border-radius: 8px;
  border: none;
  background: #f56c6c;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}
.btn-danger:hover { opacity: 0.9; }
</style>

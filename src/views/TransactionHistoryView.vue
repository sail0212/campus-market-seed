<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getTransactions, type TransactionItem } from '@/api/transaction'
import { PUBLISH_TYPE_LABELS } from '@/types'
import type { PublishType } from '@/types'
import EmptyState from '@/components/EmptyState.vue'
import LoadingState from '@/components/LoadingState.vue'
import { formatDateTime } from '@/utils/format'

const authStore = useAuthStore()

const transactions = ref<TransactionItem[]>([])
const loading = ref(true)
const roleFilter = ref<'all' | 'buyer' | 'seller'>('all')
const typeFilter = ref<'all' | PublishType>('all')

const filteredList = computed(() => {
  let list = transactions.value
  if (roleFilter.value !== 'all') {
    list = list.filter((t) => t.role === roleFilter.value)
  }
  if (typeFilter.value !== 'all') {
    list = list.filter((t) => t.itemType === typeFilter.value)
  }
  return list
})

// 统计
const stats = computed(() => {
  const spent = filteredList.value
    .filter((t) => t.role === 'buyer')
    .reduce((sum, t) => sum + t.amount, 0)
  const earned = filteredList.value
    .filter((t) => t.role === 'seller')
    .reduce((sum, t) => sum + t.amount, 0)
  return { spent, earned, total: filteredList.value.length }
})

const roleLabel = (r: string) => (r === 'buyer' ? '买入' : '卖出')
const typeLabel = (t: string) => PUBLISH_TYPE_LABELS[t as PublishType] || t

onMounted(async () => {
  if (!authStore.userId) return
  loading.value = true
  try {
    const res = await getTransactions(authStore.userId)
    transactions.value = res.data.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  } catch (err) {
    console.error('获取交易记录失败', err)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="transactions-view">
    <div class="page-header">
      <h2 class="page-title">📋 交易记录</h2>
      <p class="page-desc">查看你的交易足迹</p>
    </div>

    <!-- 统计卡片 -->
    <div v-if="!loading && transactions.length > 0" class="stats-row">
      <div class="stat-card card">
        <span class="stat-num">{{ stats.total }}</span>
        <span class="stat-lbl">交易总数</span>
      </div>
      <div class="stat-card card spent">
        <span class="stat-num">¥{{ stats.spent }}</span>
        <span class="stat-lbl">总支出</span>
      </div>
      <div class="stat-card card earned">
        <span class="stat-num">¥{{ stats.earned }}</span>
        <span class="stat-lbl">总收入</span>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div v-if="!loading && transactions.length > 0" class="filter-bar">
      <div class="role-tabs">
        <button :class="{ active: roleFilter === 'all' }" @click="roleFilter = 'all'">全部</button>
        <button :class="{ active: roleFilter === 'buyer' }" @click="roleFilter = 'buyer'">买入</button>
        <button :class="{ active: roleFilter === 'seller' }" @click="roleFilter = 'seller'">卖出</button>
      </div>
      <select v-model="typeFilter" class="filter-type">
        <option value="all">全部类型</option>
        <option v-for="(label, key) in PUBLISH_TYPE_LABELS" :key="key" :value="key">{{ label }}</option>
      </select>
    </div>

    <!-- 加载中 -->
    <LoadingState v-if="loading" text="加载交易记录..." />

    <!-- 空状态 -->
    <EmptyState
      v-else-if="transactions.length === 0"
      icon="📋"
      text="暂无交易记录"
      hint="发布或参与交易后，记录将显示在这里"
    />

    <!-- 列表 -->
    <div v-else class="tx-list">
      <div v-for="tx in filteredList" :key="tx.id" class="tx-item card">
        <div class="tx-left">
          <span class="tx-type-icon">
            {{ tx.itemType === 'trade' ? '🔄' : tx.itemType === 'lostFound' ? '🔍' : tx.itemType === 'groupBuy' ? '👥' : '🏃' }}
          </span>
          <div class="tx-info">
            <span class="tx-title">{{ tx.itemTitle }}</span>
            <span class="tx-meta">{{ typeLabel(tx.itemType) }} · {{ tx.counterparty }}</span>
          </div>
        </div>
        <div class="tx-right">
          <span class="tx-amount" :class="tx.role === 'buyer' ? 'spent' : 'earned'">
            {{ tx.role === 'buyer' ? '-' : '+' }}¥{{ tx.amount }}
          </span>
          <div class="tx-footer">
            <span class="tx-role">{{ roleLabel(tx.role) }}</span>
            <span class="tx-time">{{ formatDateTime(tx.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header { margin-bottom: 20px; }
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 4px; }
.page-desc { font-size: 14px; color: #909399; }

/* 统计 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}
.stat-card {
  text-align: center;
  padding: 16px 8px;
}
.stat-num { font-size: 20px; font-weight: 700; display: block; margin-bottom: 4px; }
.stat-lbl { font-size: 12px; color: #909399; }
.stat-card.spent .stat-num { color: #f56c6c; }
.stat-card.earned .stat-num { color: #07c160; }

/* 筛选 */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.role-tabs {
  display: flex;
  gap: 4px;
  background: #f5f6fa;
  border-radius: 8px;
  padding: 3px;
}
.role-tabs button {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #606266;
  transition: all 0.15s;
}
.role-tabs button.active {
  background: #fff;
  color: #07c160;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.filter-type {
  padding: 7px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 13px;
  background: #fff;
}

/* 列表 */
.tx-list { display: flex; flex-direction: column; gap: 8px; }
.tx-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
}
.tx-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}
.tx-type-icon { font-size: 24px; flex-shrink: 0; }
.tx-info { display: flex; flex-direction: column; min-width: 0; }
.tx-title { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tx-meta { font-size: 12px; color: #909399; }
.tx-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
.tx-amount { font-size: 16px; font-weight: 600; }
.tx-amount.spent { color: #f56c6c; }
.tx-amount.earned { color: #07c160; }
.tx-footer { display: flex; gap: 8px; font-size: 12px; color: #909399; }
.tx-role {
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 11px;
  background: #f0f0f0;
}
</style>

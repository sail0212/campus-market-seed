import http from './http'

// ===== 类型定义 =====
export interface TransactionItem {
  id: number
  userId: number
  itemType: 'trade' | 'lostFound' | 'groupBuy' | 'errand'
  itemId: number
  itemTitle: string
  role: 'buyer' | 'seller'
  counterparty: string
  amount: number
  status: 'pending' | 'completed' | 'cancelled'
  createdAt: string
}

export interface TransactionFormData {
  userId: number
  itemType: TransactionItem['itemType']
  itemId: number
  itemTitle: string
  role: TransactionItem['role']
  counterparty: string
  amount: number
  status: TransactionItem['status']
}

// ===== 获取交易记录 =====
export function getTransactions(
  userId: number,
  params?: {
    role?: string
    itemType?: string
    _sort?: string
    _order?: string
  },
) {
  return http.get<TransactionItem[]>('/transactions', {
    params: { userId, ...params },
  })
}

// ===== 创建交易记录 =====
export function createTransaction(data: TransactionFormData) {
  return http.post<TransactionItem>('/transactions', {
    ...data,
    createdAt: new Date().toISOString(),
  })
}

// ===== 更新交易记录 =====
export function updateTransaction(
  id: number,
  data: Partial<TransactionFormData>,
) {
  return http.patch<TransactionItem>(`/transactions/${id}`, data)
}

import http from './http'

// ===== 类型定义 =====
export interface FeedbackItem {
  id: number
  userId: number
  userName: string
  type: 'bug' | 'suggestion' | 'other'
  content: string
  status: 'pending' | 'processing' | 'resolved'
  contact: string
  reply: string
  createdAt: string
}

export interface FeedbackFormData {
  userId: number
  userName: string
  type: FeedbackItem['type']
  content: string
  contact: string
}

// ===== 获取我的反馈 =====
export function getMyFeedbacks(userId: number) {
  return http.get<FeedbackItem[]>('/feedbacks', {
    params: { userId, _sort: 'createdAt', _order: 'desc' },
  })
}

// ===== 提交反馈 =====
export function createFeedback(data: FeedbackFormData) {
  return http.post<FeedbackItem>('/feedbacks', {
    ...data,
    status: 'pending',
    reply: '',
    createdAt: new Date().toISOString(),
  })
}

import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Message {
  id: number
  from: string
  avatar: string
  lastMsg: string
  time: string
  unread: number
}

export const useAppStore = defineStore('app', () => {
  const messages = ref<Message[]>([
    {
      id: 1, from: '大四学长', avatar: '',
      lastMsg: '同学你好，书还在吗？', time: '10分钟前', unread: 2,
    },
    {
      id: 2, from: '小李同学', avatar: '',
      lastMsg: '好的，明天下午3点食堂门口见', time: '1小时前', unread: 0,
    },
    {
      id: 3, from: '毕业生小王', avatar: '',
      lastMsg: '可以的，我放在北门保安室了', time: '昨天', unread: 1,
    },
  ])

  return { messages }
})

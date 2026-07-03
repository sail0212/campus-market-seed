import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ===== 公开页面 =====
    {
      path: '/',
      name: 'Home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/RegisterView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: () => import('../views/ResetPasswordView.vue'),
      meta: { requiresAuth: false },
    },

    // ===== 业务页面（需要登录） =====
    {
      path: '/trade',
      name: 'Trade',
      component: () => import('../views/TradeView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/trade/:id',
      name: 'TradeDetail',
      component: () => import('../views/TradeDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/lost-found',
      name: 'LostFound',
      component: () => import('../views/LostFoundView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/lost-found/:id',
      name: 'LostFoundDetail',
      component: () => import('../views/LostFoundDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/group-buy',
      name: 'GroupBuy',
      component: () => import('../views/GroupBuyView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/group-buy/:id',
      name: 'GroupBuyDetail',
      component: () => import('../views/GroupBuyDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/errand',
      name: 'Errand',
      component: () => import('../views/ErrandView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/errand/:id',
      name: 'ErrandDetail',
      component: () => import('../views/ErrandDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/publish',
      name: 'Publish',
      component: () => import('../views/PublishView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/message',
      name: 'Message',
      component: () => import('../views/MessageView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/user',
      name: 'User',
      component: () => import('../views/UserCenterView.vue'),
      meta: { requiresAuth: true },
    },

    // ===== 新增用户中心子页面 =====
    {
      path: '/my-posts',
      name: 'MyPosts',
      component: () => import('../views/MyPostsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/transactions',
      name: 'Transactions',
      component: () => import('../views/TransactionHistoryView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('../views/AccountSettingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/help-feedback',
      name: 'HelpFeedback',
      component: () => import('../views/HelpFeedbackView.vue'),
      meta: { requiresAuth: true },
    },

    // ===== 旧版通用详情页重定向 =====
    {
      path: '/detail/:id?',
      redirect: (to) => `/trade/${to.params.id || '1'}`,
      meta: { requiresAuth: true },
    },
  ],
})

// ===== 路由守卫 =====
router.beforeEach((to, _from, next) => {
  const publicPages = ['/login', '/register', '/reset-password']
  const authRequired = to.meta.requiresAuth !== false
  const token = localStorage.getItem('token')

  if (authRequired && !token) {
    // 未登录访问需要认证的页面 → 跳转登录
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (!authRequired && token && (to.name === 'Login' || to.name === 'Register')) {
    // 已登录访问登录/注册页 → 跳转首页
    next({ name: 'Home' })
  } else {
    next()
  }
})

export default router

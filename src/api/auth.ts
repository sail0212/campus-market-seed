import http from './http'

// ===== 类型定义 =====
export interface LoginForm {
  studentId: string
  password: string
}

export interface RegisterForm {
  studentId: string
  name: string
  password: string
  confirmPassword: string
}

export interface UserRecord {
  id: number
  studentId: string
  name: string
  avatar: string
  school: string
  department: string
  grade: string
  password: string
  phone: string
  email: string
  bio: string
  createdAt: string
}

// ===== 登录 =====
export async function login(data: LoginForm) {
  // JSON Server 不支持跨字段 AND 查询，先按学号查，再本地比对密码
  const res = await http.get<UserRecord[]>('/users', {
    params: { studentId: data.studentId },
  })
  const users = res.data
  if (users.length === 0) {
    throw new Error('学号不存在')
  }
  const user = users[0]!
  if (user.password !== data.password) {
    throw new Error('密码错误')
  }
  return { data: user }
}

// ===== 注册 =====
export async function register(data: Omit<RegisterForm, 'confirmPassword'>) {
  // 检查学号是否已存在
  const check = await http.get<UserRecord[]>('/users', {
    params: { studentId: data.studentId },
  })
  if (check.data.length > 0) {
    throw new Error('该学号已被注册')
  }

  const res = await http.post<UserRecord>('/users', {
    studentId: data.studentId,
    name: data.name,
    password: data.password,
    avatar: '',
    school: '',
    department: '',
    grade: '',
    phone: '',
    email: '',
    bio: '',
    createdAt: new Date().toISOString(),
  })
  return res
}

// ===== 获取用户信息 =====
export function getUserById(id: number) {
  return http.get<UserRecord>(`/users/${id}`)
}

// ===== 更新用户资料 =====
export function updateUserProfile(id: number, data: Partial<UserRecord>) {
  return http.patch<UserRecord>(`/users/${id}`, data)
}

// ===== 修改密码 =====
export async function changePassword(
  id: number,
  oldPassword: string,
  newPassword: string,
) {
  const res = await http.get<UserRecord>(`/users/${id}`)
  const user = res.data
  if (user.password !== oldPassword) {
    throw new Error('旧密码不正确')
  }
  return http.patch<UserRecord>(`/users/${id}`, { password: newPassword })
}

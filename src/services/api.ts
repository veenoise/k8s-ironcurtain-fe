const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  }
  const isFormData = options.body instanceof FormData
  if (!isFormData) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    let detail: unknown = ''
    try { detail = JSON.parse(body) } catch { detail = body || res.statusText }
    const maybeDetail = (detail as Record<string, unknown>)?.detail
    const parts = maybeDetail ?? detail
    const message = Array.isArray(parts)
      ? (parts as { msg: string }[]).map((e) => e.msg || JSON.stringify(e)).join('; ')
      : String(parts) || `Request failed: ${res.status}`
    throw new Error(message)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : ({} as T)
}

export interface RegisterPayload {
  username: string
  password: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
}

export interface Challenge {
  id: string
  name: string
  codename: string
  description: string
  story_order: number
  questions: Question[]
}

export interface QuestionFile {
  id: string
  question_id: string
  file_name: string
}

export interface Question {
  id: string
  title: string
  prompt: string
  points: number
  challenge_id: string
  files?: QuestionFile[]
}

export interface SubmissionPayload {
  question_id: string
  submitted_flag: string
}

export interface SubmissionResponse {
  correct: boolean
  message: string
}

export interface ScoreboardEntry {
  rank: number
  username: string
  score: number
}

export interface LogoutResponse {
  message: string
}

export interface CreateChallengePayload {
  name: string
  codename: string
  description: string
  story_order: number
}

export interface CreateQuestionPayload {
  title: string
  prompt: string
  points: number
  flag: string
  challenge_id: string
  files?: File[]
}

export interface UpdateChallengePayload {
  name?: string
  codename?: string
  description?: string
  story_order?: number
}

export interface UpdateQuestionPayload {
  title?: string
  prompt?: string
  points?: number
  flag?: string
  challenge_id?: string
  files?: File[]
}

// Auth API
export const authApi = {
  register: (data: RegisterPayload) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: LoginPayload) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () =>
    request<LogoutResponse>('/auth/logout', { method: 'POST' }),
}

export interface DeleteResponse {
  message: string
}

// Admin API
export const adminApi = {
  createChallenge: (data: CreateChallengePayload) =>
    request<Challenge>('/admin/challenges', { method: 'POST', body: JSON.stringify(data) }),
  createQuestion: (data: CreateQuestionPayload) => {
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('prompt', data.prompt)
    formData.append('points', String(data.points))
    formData.append('flag', data.flag)
    formData.append('challenge_id', data.challenge_id)
    if (data.files) data.files.forEach((f) => formData.append('files', f))
    return request<Question>('/admin/questions', { method: 'POST', body: formData })
  },
  deleteChallenge: (id: string) =>
    request<DeleteResponse>(`/admin/challenges/${id}`, { method: 'DELETE' }),
  deleteQuestion: (id: string) =>
    request<DeleteResponse>(`/admin/questions/${id}`, { method: 'DELETE' }),
  updateChallenge: (id: string, data: UpdateChallengePayload) =>
    request<Challenge>(`/admin/challenges/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateQuestion: (id: string, data: UpdateQuestionPayload) => {
    const formData = new FormData()
    if (data.title) formData.append('title', data.title)
    if (data.prompt) formData.append('prompt', data.prompt)
    if (data.points !== undefined) formData.append('points', String(data.points))
    if (data.flag) formData.append('flag', data.flag)
    if (data.challenge_id) formData.append('challenge_id', data.challenge_id)
    if (data.files) data.files.forEach((f) => formData.append('files', f))
    return request<Question>(`/admin/questions/${id}`, { method: 'PUT', body: formData })
  },
  deleteQuestionFile: (questionId: string, fileId: string) =>
    request<DeleteResponse>(`/admin/questions/${questionId}/files/${fileId}`, { method: 'DELETE' }),
}

// Challenges API
export const challengesApi = {
  list: () =>
    request<Challenge[]>('/challenges', { method: 'GET' }),
  submitFlag: (data: SubmissionPayload) =>
    request<SubmissionResponse>('/challenges/submit', { method: 'POST', body: JSON.stringify(data) }),
  downloadFile: async (questionId: string, fileId: string) => {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/challenges/${questionId}/files/${fileId}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) throw new Error('Download failed')
    return res.blob()
  },
}

// Scoreboard API
export const scoreboardApi = {
  get: () =>
    request<ScoreboardEntry[]>('/scoreboard', { method: 'GET' }),
}

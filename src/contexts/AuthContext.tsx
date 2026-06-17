import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { authApi, type AuthResponse } from '../services/api'

interface User {
  username: string
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

function decodeToken(token: string): { sub?: string; role?: string } | null {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

function userFromToken(token: string | null): User | null {
  if (!token) return null
  const decoded = decodeToken(token)
  if (!decoded?.sub) return null
  return { username: decoded.sub, role: decoded.role || 'user' }
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [user, setUser] = useState<User | null>(() => userFromToken(localStorage.getItem('token')))

  const handleAuth = useCallback((res: AuthResponse) => {
    localStorage.setItem('token', res.access_token)
    setToken(res.access_token)
    setUser(userFromToken(res.access_token))
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const res = await authApi.login({ username, password })
    handleAuth(res)
  }, [handleAuth])

  const register = useCallback(async (username: string, password: string) => {
    const res = await authApi.register({ username, password })
    handleAuth(res)
  }, [handleAuth])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // proceed with client-side cleanup even if API call fails
    }
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

import { create } from 'zustand'
import { User, AuthToken } from '@/types'
import axiosInstance from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/constants'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  updateProfile: (name: string) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
  clearError: () => void
  hydrateFromStorage: () => void
}

function getInitialAuthState(): { user: User | null; token: string | null; isAuthenticated: boolean } {
  try {
    const token = localStorage.getItem('accessToken')
    const userStr = localStorage.getItem('user')
    if (token && userStr) {
      return {
        token,
        user: JSON.parse(userStr),
        isAuthenticated: true,
      }
    }
  } catch (error) {
    console.error('Failed to read initial auth state:', error)
  }
  return { user: null, token: null, isAuthenticated: false }
}

const initialAuth = getInitialAuthState()

export const useAuthStore = create<AuthState>((set) => ({
  user: initialAuth.user,
  token: initialAuth.token,
  isAuthenticated: initialAuth.isAuthenticated,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null })
    try {
      // Real backend call
      const response = await axiosInstance.post<AuthToken & { user: User }>(
        API_ENDPOINTS.LOGIN,
        { email, password }
      )

      const { accessToken, refreshToken, user } = response.data
      localStorage.setItem('accessToken', accessToken)
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken)
      }
      localStorage.setItem('user', JSON.stringify(user))

      set({
        user,
        token: accessToken,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Login failed'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  register: async (email: string, password: string, name: string) => {
    set({ isLoading: true, error: null })
    try {
      const response = await axiosInstance.post<AuthToken & { user: User }>(
        API_ENDPOINTS.REGISTER,
        { email, password, name }
      )

      const { accessToken, refreshToken, user } = response.data
      localStorage.setItem('accessToken', accessToken)
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken)
      }
      localStorage.setItem('user', JSON.stringify(user))

      set({
        user,
        token: accessToken,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Registration failed'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    })
  },

  setUser: (user: User) => {
    set({ user })
    localStorage.setItem('user', JSON.stringify(user))
  },

  updateProfile: async (name: string) => {
    const response = await axiosInstance.put<User>('/auth/profile', { name })
    const updatedUser = response.data
    localStorage.setItem('user', JSON.stringify(updatedUser))
    set({ user: updatedUser })
  },

  clearError: () => set({ error: null }),

  hydrateFromStorage: () => {
    const token = localStorage.getItem('accessToken')
    const userStr = localStorage.getItem('user')

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        set({
          token,
          user,
          isAuthenticated: true,
        })
      } catch (error) {
        console.error('Failed to hydrate auth state:', error)
      }
    }
  },
}))

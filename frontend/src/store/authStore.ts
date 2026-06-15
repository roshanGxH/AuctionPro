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
  logout: () => void
  setUser: (user: User) => void
  clearError: () => void
  hydrateFromStorage: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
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

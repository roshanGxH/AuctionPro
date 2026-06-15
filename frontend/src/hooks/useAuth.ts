import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'

export function useAuth() {
  const { user, token, isAuthenticated, login, register, logout } = useAuthStore()

  const isAdmin = user?.role === 'ADMIN'

  const handleLogout = () => {
    logout()
  }

  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout: handleLogout,
  }
}

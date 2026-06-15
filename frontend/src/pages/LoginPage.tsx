import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { LoginForm } from '@/components/auth/LoginForm'

export function LoginPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-background to-secondary/10 flex items-center justify-center py-12">
      <div className="w-full max-w-md px-4">
        <LoginForm />
      </div>
    </div>
  )
}

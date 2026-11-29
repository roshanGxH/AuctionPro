import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect')
  const { login, isLoading } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError(null)
      await login(data.email, data.password)
      toast.success('Welcome back!')
      if (redirect) {
        navigate(`/profile?tab=${redirect}`)
      } else {
        navigate('/')
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed'
      setError(errorMsg)
      toast.error(errorMsg)
    }
  }

  const fillDemoAccount = (email: string, password: string) => {
    form.setValue('email', email)
    form.setValue('password', password)
    setError(null)
  }

  return (
    <Card className="w-full max-w-md shadow-lg bg-card border border-border rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-extrabold">Account Login</CardTitle>
        <CardDescription>Enter your credentials or use a demo account below</CardDescription>
      </CardHeader>
      <CardContent className="pt-2 space-y-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive px-3 py-2 rounded-xl text-sm">
                {error}
              </div>
            )}

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      disabled={isLoading}
                      className="rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Password</FormLabel>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info('Demo Accounts', {
                          description:
                            'Use demo@auctionpro.com / Demo123! or admin@auctionpro.com / Admin123!',
                        })
                      }
                      className="text-primary hover:underline text-xs font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      disabled={isLoading}
                      className="rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full font-bold py-5 rounded-xl cursor-pointer"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </Form>

        {/* Quick Demo Fill */}
        <div className="pt-2 border-t border-border space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Quick Demo Fill
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemoAccount('demo@auctionpro.com', 'Demo123!')}
              className="rounded-xl text-xs font-semibold cursor-pointer"
            >
              Demo Bidder
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemoAccount('admin@auctionpro.com', 'Admin123!')}
              className="rounded-xl text-xs font-semibold cursor-pointer"
            >
              Admin Account
            </Button>
          </div>
        </div>

        <div className="text-center text-sm pt-1">
          <span className="text-muted-foreground">Don&apos;t have an account? </span>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="text-primary hover:underline font-semibold cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

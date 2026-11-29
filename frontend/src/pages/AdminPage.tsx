import { useState, useEffect } from 'react'
import axiosInstance from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  Users,
  Gavel,
  TrendingUp,
  Loader2,
  Trash2,
  UserX,
  UserCheck,
  RefreshCw,
  DollarSign,
  ShieldCheck,
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface Stats {
  totalUsers: number
  activeAuctions: number
  totalBids: number
  averageBid: number
}

interface UserProfile {
  id: number
  name: string
  email: string
  role: string
  status: string
}

interface AuctionItem {
  id: number
  title: string
  category: string
  currentPrice: number
  status: string
  sellerId: number
}

export function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<UserProfile[]>([])
  const [auctions, setAuctions] = useState<AuctionItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsRes, usersRes, auctionsRes] = await Promise.all([
        axiosInstance.get<Stats>('/admin/stats'),
        axiosInstance.get<UserProfile[]>('/admin/users'),
        axiosInstance.get<AuctionItem[]>('/admin/auctions'),
      ])
      setStats(statsRes.data)
      setUsers(usersRes.data)
      setAuctions(auctionsRes.data)
    } catch (err) {
      console.error('Failed to load admin data', err)
      toast.error('Failed to fetch administrator data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleToggleUserStatus = async (userId: number) => {
    try {
      const res = await axiosInstance.post<UserProfile>(`/admin/users/${userId}/toggle-status`)
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data : u)))
      toast.success(`User status updated to ${res.data.status}`)
    } catch {
      toast.error('Failed to update user status')
    }
  }

  const handleDeleteAuction = async (auctionId: number) => {
    if (!confirm('Are you sure you want to delete this auction listing?')) return
    try {
      await axiosInstance.delete(`/admin/auctions/${auctionId}`)
      setAuctions((prev) => prev.filter((a) => a.id !== auctionId))
      toast.success('Auction listing deleted')
      const statsRes = await axiosInstance.get<Stats>('/admin/stats')
      setStats(statsRes.data)
    } catch {
      toast.error('Failed to delete auction')
    }
  }

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const cards = [
    {
      title: 'Total Members',
      value: stats?.totalUsers ?? 0,
      icon: Users,
      accent: 'bg-blue-500/10 text-blue-600',
    },
    {
      title: 'Platform Listings',
      value: stats?.activeAuctions ?? 0,
      icon: Gavel,
      accent: 'bg-emerald-500/10 text-emerald-600',
    },
    {
      title: 'Total Bids Placed',
      value: stats?.totalBids ?? 0,
      icon: TrendingUp,
      accent: 'bg-amber-500/10 text-amber-600',
    },
    {
      title: 'Average Bid Value',
      value: formatPrice(stats?.averageBid ?? 0),
      icon: DollarSign,
      accent: 'bg-slate-500/10 text-slate-700',
    },
  ]

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Executive Header */}
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 shadow-md border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Administrator Console
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Platform Control Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Monitor marketplace volume, moderate member accounts, and manage active listings.
            </p>
          </div>
          <Button
            onClick={fetchData}
            disabled={loading}
            variant="outline"
            className="bg-white/10 hover:bg-white/15 text-white border-white/20 rounded-xl font-semibold gap-2 cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="bg-card border border-border shadow-xs rounded-2xl">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    {stat.title}
                  </CardTitle>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${stat.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent className="pt-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-foreground tabular-nums">
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-card border border-border rounded-xl p-1 shadow-xs">
            <TabsTrigger value="overview" className="rounded-lg font-semibold cursor-pointer">
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="rounded-lg font-semibold cursor-pointer">
              Users ({users.length})
            </TabsTrigger>
            <TabsTrigger value="auctions" className="rounded-lg font-semibold cursor-pointer">
              Listings ({auctions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="bg-card border border-border shadow-xs rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base font-bold">Platform Health Summary</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-secondary/40 rounded-xl border border-border/70">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Average Bid Price
                  </span>
                  <span className="text-xl font-extrabold text-foreground tabular-nums mt-1 block">
                    {formatPrice(stats?.averageBid ?? 0)}
                  </span>
                </div>
                <div className="p-4 bg-secondary/40 rounded-xl border border-border/70">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Admin Accounts
                  </span>
                  <span className="text-xl font-extrabold text-foreground tabular-nums mt-1 block">
                    {users.filter((u) => u.role === 'ADMIN').length}
                  </span>
                </div>
                <div className="p-4 bg-secondary/40 rounded-xl border border-border/70">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Suspended Accounts
                  </span>
                  <span className="text-xl font-extrabold text-red-600 tabular-nums mt-1 block">
                    {users.filter((u) => u.status === 'SUSPENDED').length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <Card className="bg-card border border-border shadow-xs rounded-2xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base font-bold">Registered Users Directory</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-secondary/50 border-y border-border text-muted-foreground text-xs uppercase tracking-wider font-bold">
                      <th className="p-4">ID</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-secondary/25 transition">
                        <td className="p-4 font-mono text-xs text-muted-foreground">#{u.id}</td>
                        <td className="p-4 font-semibold text-foreground">{u.name}</td>
                        <td className="p-4 text-muted-foreground">{u.email}</td>
                        <td className="p-4">
                          <Badge
                            variant="outline"
                            className={
                              u.role === 'ADMIN'
                                ? 'bg-amber-500/10 text-amber-700 border-amber-500/30 font-bold'
                                : 'bg-blue-500/10 text-blue-700 border-blue-500/30 font-semibold'
                            }
                          >
                            {u.role}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge
                            className={
                              u.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                                : 'bg-red-500/10 text-red-600 border-red-500/20'
                            }
                          >
                            {u.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleUserStatus(u.id)}
                            className={`rounded-xl cursor-pointer ${
                              u.status === 'ACTIVE'
                                ? 'border-red-500/30 text-red-600 hover:bg-red-500/10'
                                : 'border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10'
                            }`}
                          >
                            {u.status === 'ACTIVE' ? (
                              <>
                                <UserX className="w-3.5 h-3.5 mr-1.5" />
                                Suspend
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 mr-1.5" />
                                Activate
                              </>
                            )}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="auctions" className="space-y-4">
            <Card className="bg-card border border-border shadow-xs rounded-2xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base font-bold">Listings Moderation</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-secondary/50 border-y border-border text-muted-foreground text-xs uppercase tracking-wider font-bold">
                      <th className="p-4">Lot</th>
                      <th className="p-4">Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Current Price</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {auctions.map((a) => (
                      <tr key={a.id} className="hover:bg-secondary/25 transition">
                        <td className="p-4 font-mono text-xs text-muted-foreground">#{a.id}</td>
                        <td className="p-4 font-semibold text-foreground truncate max-w-[220px]">
                          {a.title}
                        </td>
                        <td className="p-4 text-muted-foreground">{a.category}</td>
                        <td className="p-4 font-bold text-primary tabular-nums">
                          {formatPrice(a.currentPrice)}
                        </td>
                        <td className="p-4">
                          <Badge
                            className={
                              a.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                                : 'bg-red-500/10 text-red-600 border-red-500/20'
                            }
                          >
                            {a.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteAuction(a.id)}
                            className="border-red-500/30 text-red-600 hover:bg-red-500/10 rounded-xl cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

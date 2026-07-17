import { useState, useEffect } from 'react'
import axiosInstance from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Users, Gavel, TrendingUp, Loader2, ShieldAlert, Trash2, UserX, UserCheck } from 'lucide-react'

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
        axiosInstance.get<AuctionItem[]>('/admin/auctions')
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
      setUsers(prev => prev.map(u => u.id === userId ? res.data : u))
      toast.success(`User status updated to ${res.data.status}`)
    } catch (err) {
      toast.error('Failed to update user status')
    }
  }

  const handleDeleteAuction = async (auctionId: number) => {
    if (!confirm('Are you sure you want to delete/cancel this auction listing?')) return
    try {
      await axiosInstance.delete(`/admin/auctions/${auctionId}`)
      setAuctions(prev => prev.filter(a => a.id !== auctionId))
      toast.success('Auction listing deleted successfully')
      // Refresh stats
      const statsRes = await axiosInstance.get<Stats>('/admin/stats')
      setStats(statsRes.data)
    } catch (err) {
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
      title: 'Total Users',
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: 'text-blue-500',
    },
    {
      title: 'Platform Listings',
      value: stats?.activeAuctions ?? 0,
      icon: Gavel,
      color: 'text-green-500',
    },
    {
      title: 'Total Bids Placed',
      value: stats?.totalBids ?? 0,
      icon: TrendingUp,
      color: 'text-purple-500',
    },
  ]

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-3xl font-black text-foreground tracking-tight select-none">Admin Control Center</h1>
          <p className="text-muted-foreground text-sm">
            Monitor real-time platform statistics, moderate members, and manage listings.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="bg-card border border-border shadow-xs rounded-xl">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{stat.title}</CardTitle>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </CardHeader>
                <CardContent className="pt-1">
                  <div className="text-3xl font-black text-foreground">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">Platform Total metrics</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Main Tab Controller */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-secondary/30 border border-border rounded-lg p-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="auctions">Auctions</TabsTrigger>
          </TabsList>

          {/* 1. Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <Card className="bg-card border border-border shadow-sm rounded-xl">
              <CardHeader>
                <CardTitle className="text-base font-bold">Platform Activity Diagnostics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-secondary/35 rounded-lg border border-border/40 select-none">
                  <span className="text-sm font-semibold text-muted-foreground">Average Auction Bid Price</span>
                  <span className="font-extrabold text-foreground">${stats?.averageBid ?? 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary/35 rounded-lg border border-border/40 select-none">
                  <span className="text-sm font-semibold text-muted-foreground">Admin Accounts</span>
                  <span className="font-extrabold text-foreground">
                    {users.filter(u => u.role === 'ADMIN').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary/35 rounded-lg border border-border/40 select-none">
                  <span className="text-sm font-semibold text-muted-foreground">Suspended Users count</span>
                  <span className="font-extrabold text-red-500">
                    {users.filter(u => u.status === 'SUSPENDED').length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 2. Users management Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card className="bg-card border border-border shadow-sm rounded-xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base font-bold">Registered Users Directory</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-secondary/40 border-b border-border text-muted-foreground font-semibold">
                      <th className="p-4">ID</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-secondary/20 transition">
                        <td className="p-4 font-mono text-xs">{u.id}</td>
                        <td className="p-4 font-semibold text-foreground">{u.name}</td>
                        <td className="p-4 text-muted-foreground">{u.email}</td>
                        <td className="p-4">
                          <Badge variant="outline" className={u.role === 'ADMIN' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' : 'bg-blue-500/10 text-blue-600 border-blue-500/20'}>
                            {u.role}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge className={u.status === 'ACTIVE' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-red-500/10 text-red-600 border-red-500/20'}>
                            {u.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleUserStatus(u.id)}
                            className={u.status === 'ACTIVE' ? 'border-red-500/30 text-red-600 hover:bg-red-500/10' : 'border-green-500/30 text-green-600 hover:bg-green-500/10'}
                          >
                            {u.status === 'ACTIVE' ? (
                              <>
                                <UserX className="w-3.5 h-3.5 mr-1" />
                                Suspend
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 mr-1" />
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

          {/* 3. Auctions management Tab */}
          <TabsContent value="auctions" className="space-y-4">
            <Card className="bg-card border border-border shadow-sm rounded-xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base font-bold">Listings Moderation Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-secondary/40 border-b border-border text-muted-foreground font-semibold">
                      <th className="p-4">ID</th>
                      <th className="p-4">Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Current Price</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Moderate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {auctions.map(a => (
                      <tr key={a.id} className="hover:bg-secondary/20 transition">
                        <td className="p-4 font-mono text-xs">{a.id}</td>
                        <td className="p-4 font-semibold text-foreground truncate max-w-[200px]">{a.title}</td>
                        <td className="p-4 text-muted-foreground">{a.category}</td>
                        <td className="p-4 font-bold text-primary">${a.currentPrice}</td>
                        <td className="p-4">
                          <Badge className={a.status === 'ACTIVE' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-red-500/10 text-red-600 border-red-500/20'}>
                            {a.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteAuction(a.id)}
                            className="border-red-500/30 text-red-600 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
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

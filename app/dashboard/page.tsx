"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Heart,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Award,
  Activity,
  Users,
  Bell,
  Settings,
  LogOut,
  Zap,
  TrendingUp,
  Clock,
} from "lucide-react"

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
import Link from "next/link"

interface Notification {
  _id?: string;
  type: string;
  message: string;
  status?: string;
  priority?: string;
  location?: {
    name: string;
    distance: string;
  };
  timestamp: Date | string;
  read?: boolean;
}

interface User {
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  location: string;
  joinDate: string;
  totalDonations: number;
  livesImpacted: number;
  nextEligible: string;
}

interface RecentActivity {
  type: string;
  date: string;
  location?: string;
  recipient?: string;
  status: string;
}

interface UpcomingMatch {
  id: number;
  urgency: string;
  bloodType: string;
  location: string;
  hospital: string;
  time: string;
}

export default function DashboardPage() {
  const [unreadNotifications, setUnreadNotifications] = useState(3)
  const [user, setUser] = useState<User | null>(null)
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [upcomingMatches, setUpcomingMatches] = useState<UpcomingMatch[]>([])
  const [recentAlerts, setRecentAlerts] = useState<any[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      try {
        const response = await fetch("/api/dashboard", {
          headers: {
            "Authorization": `Bearer ${token}`
          },
          signal: controller.signal
        })
        clearTimeout(timeoutId);
        if (response.ok) {
        const data = await response.json()
        setUser({ ...data.user, name: data.user.fullName, ...data.stats })
        setRecentActivity(data.recentActivity || [])
        setUpcomingMatches(data.upcomingMatches || [])
        setRecentAlerts(data.recentAlerts || [])
        } else {
          if (response.status === 401) {
            localStorage.removeItem("token");
            router.push("/login");
            return;
          }
          setError("Failed to load dashboard data")
        }
      } catch (err) {
        clearTimeout(timeoutId);
        if (err instanceof Error && err.name === 'AbortError') {
          setError("Request timed out. Please check if the backend server is running on port 5000.")
        } else {
          setError("Network error")
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [router])

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch("/api/notifications", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const notifs = data.notifications.slice(0, 5); // Show recent 5
          setNotifications(notifs);
          setUnreadNotifications(notifs.filter((n: Notification) => !n.read).length);
        }
      } catch (err) {
        console.error("Failed to fetch notifications");
      }
    };

    fetchNotifications();
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || "Failed to load user data"}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center scale-hover">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">LifeLink</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="relative scale-hover" onClick={() => router.push('/notifications')}>
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs">
                    {unreadNotifications}
                  </Badge>
                )}
              </Button>
              <Button variant="ghost" size="sm" className="scale-hover" onClick={() => router.push('/settings')}>
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="scale-hover" onClick={() => {
                localStorage.removeItem('token');
                router.push('/login');
              }}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="dashboard-hero mb-8 fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}</h1>
              <p className="text-primary-foreground/80">Your donation dashboard and profile</p>
            </div>
            <Link href="/emergency">
              <Button variant="destructive" className="emergency-pulse scale-hover">
                <Zap className="w-4 h-4 mr-2" />
                Emergency SOS
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="medical-gradient border-border/50 card-hover animate-counter">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Donations</p>
                  <p className="text-2xl font-bold text-primary animate-counter">{user.totalDonations}</p>
                </div>
                <Heart className="w-8 h-8 text-primary/20 animate-pulse" />
              </div>
            </CardContent>
          </Card>

          <Card className="medical-gradient border-border/50 card-hover animate-counter">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Lives Impacted</p>
                  <p className="text-2xl font-bold text-accent animate-counter">{user.livesImpacted}</p>
                </div>
                <Users className="w-8 h-8 text-accent/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="medical-gradient border-border/50 card-hover animate-counter">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Blood Type</p>
                  <p className="text-2xl font-bold text-destructive">{user.bloodType}</p>
                </div>
                <Activity className="w-8 h-8 text-destructive/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="medical-gradient border-border/50 card-hover animate-counter">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Next Eligible</p>
                  <p className="text-sm font-semibold text-success">Jan 15, 2025</p>
                </div>
                <Calendar className="w-8 h-8 text-success/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Notifications */}
            {notifications.length > 0 && (
              <Card className="card-hover fade-in">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Recent Notifications</CardTitle>
                      <CardDescription>Stay updated on requests and blood needs</CardDescription>
                    </div>
                    <Link href="/notifications">
                      <Button variant="outline" size="sm">View All</Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {notifications.map((notif, index) => (
                    <div
                      key={notif._id || index}
                      className={`p-3 rounded-md border ${
                        !notif.read ? 'border-primary bg-primary/5' : 'border-border'
                      } ${notif.priority === 'high' ? 'bg-destructive/5 border-destructive' : ''} fade-in`}
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <Bell className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                            notif.priority === 'high' ? 'text-destructive' : 'text-primary'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{notif.message}</p>
                            {notif.status && (
                              <Badge variant={notif.status === 'accepted' ? 'default' : notif.status === 'rejected' ? 'destructive' : 'secondary'} className="mt-1 text-xs">
                                {notif.status.toUpperCase()}
                              </Badge>
                            )}
                            {notif.location && (
                              <p className="text-xs text-muted-foreground mt-1">
                                📍 {notif.location.name} ({notif.location.distance})
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(notif.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* AI Inventory Alerts */}
            {recentAlerts.length > 0 && (
              <Card className="border-primary/30 bg-primary/5 card-hover fade-in">
                <CardHeader>
                  <CardTitle className="text-primary">AI Inventory Alerts</CardTitle>
                  <CardDescription>Recent low stock notifications from the agentic AI system</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentAlerts.map((alert, index) => (
                    <div key={index} className="p-3 bg-background rounded-md border border-border/50 fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-primary">{alert.bloodType}</span>
                        <Badge variant={alert.status === 'sent' ? 'default' : 'destructive'}>
                          {alert.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {alert.donorsAlerted} donors alerted • {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Urgent Matches */}
            <Card className="border-destructive/20 medical-red card-hover fade-in">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-destructive">Urgent Matches Available</CardTitle>
                  <Badge variant="destructive">2 Critical</Badge>
                </div>
                <CardDescription>Patients in your area need your blood type urgently</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingMatches.map((match, index) => (
                  <div
                    key={match.id}
                    className="flex items-center justify-between p-4 bg-background rounded-lg border border-border/50 card-hover fade-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          match.urgency === "critical" ? "bg-destructive animate-pulse" : "bg-orange-500"
                        }`}
                      />
                      <div>
                        <p className="font-semibold">{match.hospital}</p>
                        <p className="text-sm text-muted-foreground">
                          {match.bloodType} • {match.location} • {match.time}
                        </p>
                      </div>
                    </div>
                    <Button size="sm" variant={match.urgency === "critical" ? "destructive" : "default"} className="scale-hover" onClick={() => router.push(`/matches/${match.id}`)}>
                      Respond
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="card-hover fade-in">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest donations and matches</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="timeline-item fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="timeline-icon">
                        {activity.type === "donation" && <Heart className="w-4 h-4" />}
                        {activity.type === "match" && <Users className="w-4 h-4" />}
                        {activity.type === "appointment" && <Calendar className="w-4 h-4" />}
                      </div>
                      <div className="flex items-center gap-4 p-4 bg-muted/20 rounded-lg">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          activity.type === "donation"
                            ? "bg-primary/20"
                            : activity.type === "match"
                              ? "bg-accent/20"
                              : "bg-success/20"
                        }`}>
                          {activity.type === "donation" && <Heart className="w-5 h-5 text-primary" />}
                          {activity.type === "match" && <Users className="w-5 h-5 text-accent" />}
                          {activity.type === "appointment" && <Calendar className="w-5 h-5 text-success" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold capitalize">{activity.type}</p>
                          <p className="text-sm text-muted-foreground">
                            {activity.location || activity.recipient} • {activity.date}
                          </p>
                        </div>
                        <Badge
                          variant={
                            activity.status === "completed"
                              ? "default"
                              : activity.status === "matched"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {activity.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card className="card-hover fade-in">
              <CardHeader>
                <CardTitle>Your Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16 ring-2 ring-primary/20">
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-muted-foreground">Donor since {user.joinDate}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{user.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{user.location}</span>
                  </div>
                </div>

                <Button variant="outline" className="w-full scale-hover" onClick={() => router.push('/profile')}>
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Donation Progress */}
            <Card className="card-hover fade-in">
              <CardHeader>
                <CardTitle>Donation Progress</CardTitle>
                <CardDescription>Your impact this year</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Annual Goal</span>
                    <span>12/15</span>
                  </div>
                  <Progress value={80} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-primary" />
                      Life Saver Badge
                    </span>
                    <Badge>Earned</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-accent" />
                      Regular Donor
                    </span>
                    <Badge variant="outline">3 more</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="card-hover fade-in">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start scale-hover" variant="outline" onClick={() => router.push('/schedule')}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Donation
                </Button>
                <Button className="w-full justify-start scale-hover" variant="outline" onClick={() => router.push('/centers')}>
                  <MapPin className="w-4 h-4 mr-2" />
                  Find Nearby Centers
                </Button>
                <Button className="w-full justify-start scale-hover" variant="outline" onClick={() => router.push('/invite')}>
                  <Users className="w-4 h-4 mr-2" />
                  Invite Friends
                </Button>
                <Button className="w-full justify-start scale-hover" variant="outline" onClick={() => router.push('/history')}>
                  <Clock className="w-4 h-4 mr-2" />
                  Donation History
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Heart,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Plus,
  Minus,
  RefreshCw,
  Download,
  Clock,
  ArrowLeft,
  Zap,
  Activity,
  BarChart3,
} from "lucide-react"
import Link from "next/link"

interface BloodInventoryItem {
  type: string;
  current: number;
  minimum: number;
  maximum: number;
  status: string;
  lastUpdated: string;
  expiryDates: { date: string; units: number }[];
}

interface OrganInventoryItem {
  type: string;
  available: number;
  pending: number;
  matched: number;
  avgWaitTime: string;
  status: string;
}

interface RecentActivityItem {
  type: string;
  bloodType: string;
  units: number;
  time: string;
  donor?: string;
  reason?: string;
}

export default function InventoryPage() {
  const [selectedBloodType, setSelectedBloodType] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [bloodInventory, setBloodInventory] = useState<BloodInventoryItem[]>([])
  const [organInventory, setOrganInventory] = useState<OrganInventoryItem[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true)
      setError("")

      try {
        const response = await fetch("/api/inventory")

        if (response.ok) {
          const data = await response.json()
          setBloodInventory(data.bloodInventory)
          setOrganInventory(data.organInventory)
          setRecentActivity(data.recentActivity)
        } else {
          setError("Failed to load inventory")
        }
      } catch (err) {
        setError("Network error")
      } finally {
        setLoading(false)
      }
    }

    fetchInventory()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading inventory...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  // Fallback data if API fails
  const fallbackBloodInventory = [
    {
      type: "A+",
      current: 45,
      minimum: 20,
      maximum: 100,
      status: "good",
      lastUpdated: "2 hours ago",
      expiryDates: [
        { date: "2025-01-05", units: 8 },
        { date: "2025-01-12", units: 15 },
        { date: "2025-01-20", units: 22 },
      ],
    },
    {
      type: "A-",
      current: 12,
      minimum: 15,
      maximum: 80,
      status: "low",
      lastUpdated: "1 hour ago",
      expiryDates: [
        { date: "2025-01-08", units: 4 },
        { date: "2025-01-15", units: 8 },
      ],
    },
    {
      type: "B+",
      current: 38,
      minimum: 18,
      maximum: 90,
      status: "good",
      lastUpdated: "3 hours ago",
      expiryDates: [
        { date: "2025-01-10", units: 12 },
        { date: "2025-01-18", units: 26 },
      ],
    },
    {
      type: "B-",
      current: 8,
      minimum: 12,
      maximum: 70,
      status: "critical",
      lastUpdated: "30 minutes ago",
      expiryDates: [
        { date: "2025-01-06", units: 3 },
        { date: "2025-01-14", units: 5 },
      ],
    },
    {
      type: "AB+",
      current: 22,
      minimum: 10,
      maximum: 60,
      status: "good",
      lastUpdated: "4 hours ago",
      expiryDates: [
        { date: "2025-01-09", units: 7 },
        { date: "2025-01-16", units: 15 },
      ],
    },
    {
      type: "AB-",
      current: 6,
      minimum: 8,
      maximum: 50,
      status: "low",
      lastUpdated: "2 hours ago",
      expiryDates: [{ date: "2025-01-11", units: 6 }],
    },
    {
      type: "O+",
      current: 65,
      minimum: 30,
      maximum: 120,
      status: "good",
      lastUpdated: "1 hour ago",
      expiryDates: [
        { date: "2025-01-07", units: 20 },
        { date: "2025-01-14", units: 25 },
        { date: "2025-01-21", units: 20 },
      ],
    },
    {
      type: "O-",
      current: 18,
      minimum: 25,
      maximum: 100,
      status: "low",
      lastUpdated: "45 minutes ago",
      expiryDates: [
        { date: "2025-01-05", units: 6 },
        { date: "2025-01-13", units: 12 },
      ],
    },
  ]

  const fallbackOrganInventory = [
    {
      type: "Heart",
      available: 2,
      pending: 5,
      matched: 3,
      avgWaitTime: "45 days",
      status: "critical",
    },
    {
      type: "Kidney",
      available: 8,
      pending: 12,
      matched: 6,
      avgWaitTime: "2.5 years",
      status: "low",
    },
    {
      type: "Liver",
      available: 4,
      pending: 8,
      matched: 2,
      avgWaitTime: "6 months",
      status: "good",
    },
    {
      type: "Lung",
      available: 1,
      pending: 6,
      matched: 2,
      avgWaitTime: "8 months",
      status: "critical",
    },
  ]

  const fallbackRecentActivity = [
    { type: "received", bloodType: "O-", units: 5, time: "2 hours ago", donor: "Emergency Collection" },
    { type: "used", bloodType: "A+", units: 3, time: "4 hours ago", reason: "Surgery - Room 204" },
    { type: "expired", bloodType: "B-", units: 2, time: "6 hours ago", reason: "Expiry Date Reached" },
    { type: "received", bloodType: "O+", units: 8, time: "8 hours ago", donor: "Blood Drive - Downtown" },
  ]

  // Use fallback if API data is empty
  const currentBloodInventory = bloodInventory.length > 0 ? bloodInventory : fallbackBloodInventory
  const currentOrganInventory = organInventory.length > 0 ? organInventory : fallbackOrganInventory
  const currentRecentActivity = recentActivity.length > 0 ? recentActivity : fallbackRecentActivity

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "text-destructive"
      case "low":
        return "text-orange-500"
      case "good":
        return "text-success"
      default:
        return "text-muted-foreground"
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "critical":
        return "destructive"
      case "low":
        return "secondary"
      case "good":
        return "default"
      default:
        return "outline"
    }
  }

  const getProgressColor = (current: number, minimum: number, maximum: number) => {
    const percentage = (current / maximum) * 100
    if (current < minimum) return "bg-destructive"
    if (percentage < 50) return "bg-orange-500"
    return "bg-success"
  }

  const handleAddUnits = async (bloodType: string, units: number) => {
    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add", bloodType, units }),
      })

      if (response.ok) {
        console.log(`Added ${units} units of ${bloodType}`)
        // Refetch inventory
        window.location.reload()
      } else {
        console.error("Failed to add units")
      }
    } catch (err) {
      console.error("Network error", err)
    }
  }

  const handleUseUnits = async (bloodType: string, units: number) => {
    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "use", bloodType, units }),
      })

      if (response.ok) {
        console.log(`Used ${units} units of ${bloodType}`)
        // Refetch inventory
        window.location.reload()
      } else {
        console.error("Failed to use units")
      }
    } catch (err) {
      console.error("Network error", err)
    }
  }

  const filteredBloodInventory = currentBloodInventory.filter((item) => {
    const matchesType = selectedBloodType === "all" || item.type === selectedBloodType
    const matchesStatus = selectedStatus === "all" || item.status === selectedStatus
    return matchesType && matchesStatus
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-foreground">LifeLink</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="bg-transparent">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" className="bg-transparent">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Link href="/emergency">
                <Button variant="destructive" className="emergency-pulse">
                  <Zap className="w-4 h-4 mr-2" />
                  Emergency SOS
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Inventory Management</h1>
          <p className="text-muted-foreground">Real-time tracking of blood and organ supplies</p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="medical-gradient border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Blood Units</p>
                  <p className="text-2xl font-bold text-primary">
                    {currentBloodInventory.reduce((sum, item) => sum + item.current, 0)}
                  </p>
                </div>
                <Activity className="w-8 h-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="medical-gradient border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Critical Levels</p>
                  <p className="text-2xl font-bold text-destructive">
                    {currentBloodInventory.filter((item) => item.status === "critical").length}
                  </p>
                </div>
                <AlertTriangle className="w-8 h-8 text-destructive/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="medical-gradient border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Organs Available</p>
                  <p className="text-2xl font-bold text-accent">
                    {currentOrganInventory.reduce((sum, item) => sum + item.available, 0)}
                  </p>
                </div>
                <Heart className="w-8 h-8 text-accent/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="medical-gradient border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Expiring Soon</p>
                  <p className="text-2xl font-bold text-orange-500">
                    {currentBloodInventory
                      .flatMap((item) => item.expiryDates)
                      .filter((expiry) => new Date(expiry.date) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
                      .reduce((sum, expiry) => sum + expiry.units, 0)}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-orange-500/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="blood" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="blood">Blood Inventory</TabsTrigger>
            <TabsTrigger value="organs">Organ Tracking</TabsTrigger>
            <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="blood" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Filter Blood Inventory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bloodType">Blood Type</Label>
                    <Select value={selectedBloodType} onValueChange={setSelectedBloodType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button variant="outline" className="w-full bg-transparent">
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Blood Inventory Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredBloodInventory.map((item) => (
                <Card
                  key={item.type}
                  className={`border-l-4 ${
                    item.status === "critical"
                      ? "border-l-destructive bg-destructive/5"
                      : item.status === "low"
                        ? "border-l-orange-500 bg-orange-500/5"
                        : "border-l-success bg-success/5"
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-2xl font-bold">{item.type}</CardTitle>
                      <Badge
                        variant={getStatusBadge(item.status) as any}
                        className={item.status === "critical" ? "animate-pulse" : ""}
                      >
                        {item.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold mb-1">{item.current}</div>
                      <div className="text-sm text-muted-foreground">units available</div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Stock Level</span>
                        <span>
                          {item.current}/{item.maximum}
                        </span>
                      </div>
                      <Progress
                        value={(item.current / item.maximum) * 100}
                        className={`h-2 ${getProgressColor(item.current, item.minimum, item.maximum)}`}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Min: {item.minimum}</span>
                        <span>Max: {item.maximum}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm font-semibold">Expiry Schedule:</div>
                      {item.expiryDates.slice(0, 2).map((expiry, index) => (
                        <div key={index} className="flex justify-between text-xs">
                          <span>{expiry.date}</span>
                          <span>{expiry.units} units</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => handleAddUnits(item.type, 1)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Add
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => handleUseUnits(item.type, 1)}
                      >
                        <Minus className="w-3 h-3 mr-1" />
                        Use
                      </Button>
                    </div>

                    <div className="text-xs text-muted-foreground text-center">Updated {item.lastUpdated}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="organs" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {currentOrganInventory.map((organ) => (
                <Card key={organ.type} className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-primary" />
                        {organ.type}
                      </CardTitle>
                      <Badge variant={getStatusBadge(organ.status) as any}>{organ.status.toUpperCase()}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-success">{organ.available}</div>
                        <div className="text-xs text-muted-foreground">Available</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-orange-500">{organ.pending}</div>
                        <div className="text-xs text-muted-foreground">Pending</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-primary">{organ.matched}</div>
                        <div className="text-xs text-muted-foreground">Matched</div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border">
                      <div className="flex justify-between text-sm">
                        <span>Avg. Wait Time:</span>
                        <span className="font-semibold">{organ.avgWaitTime}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                        <Package className="w-3 h-3 mr-1" />
                        Add Organ
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                        <BarChart3 className="w-3 h-3 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Inventory Activity</CardTitle>
                <CardDescription>Latest changes to blood and organ inventory</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {currentRecentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-muted/20 rounded-lg">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          activity.type === "received"
                            ? "bg-success/20"
                            : activity.type === "used"
                              ? "bg-primary/20"
                              : "bg-destructive/20"
                        }`}
                      >
                        {activity.type === "received" && <TrendingUp className="w-5 h-5 text-success" />}
                        {activity.type === "used" && <TrendingDown className="w-5 h-5 text-primary" />}
                        {activity.type === "expired" && <AlertTriangle className="w-5 h-5 text-destructive" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold capitalize">{activity.type}</span>
                          <Badge variant="outline">{activity.bloodType}</Badge>
                          <span className="text-sm text-muted-foreground">{activity.units} units</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {activity.donor || activity.reason} • {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

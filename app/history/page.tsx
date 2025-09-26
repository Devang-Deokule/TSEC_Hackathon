"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"
import Link from "next/link"
import { ArrowLeft, Calendar, Heart, MapPin, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

interface Donation {
  id: number
  date: string
  center: string
  bloodType: string
  amount: string
  status: string
  notes?: string
}

interface HistoryData {
  donations: Donation[]
  user: {
    name: string
    bloodType: string
  }
  message: string
}

export default function HistoryPage() {
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError("")

      const token = localStorage.getItem('token')
      if (!token) {
        toast({
          title: "Error",
          description: "Please log in to view your history",
          variant: "destructive",
        })
        router.push('/login')
        return
      }

      const response = await fetch('/api/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data: HistoryData = await response.json()
        setDonations(data.donations)
      } else {
        const errorData = await response.json()
        setError(errorData.error || "Failed to load history")
        toast({
          title: "Error",
          description: errorData.error || "Failed to load donation history",
          variant: "destructive",
        })
      }
    } catch (err) {
      const error = err as Error
      setError("Network error loading history")
      toast({
        title: "Error",
        description: "Network error loading donation history",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your donation history...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/dashboard">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-destructive" />
              Your Donation History
            </CardTitle>
            <CardDescription>
              Track your past donations and their impact
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="text-center py-12">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={fetchHistory} variant="outline">
                  Retry
                </Button>
              </div>
            ) : donations.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Donations Yet</h3>
                <p className="text-muted-foreground mb-6">Your donation history will appear here once you start donating.</p>
                <div className="space-y-2">
                  <Button onClick={() => router.push('/schedule')}>
                    Schedule First Donation
                  </Button>
                  <Button variant="link" onClick={() => router.push('/centers')}>
                    Find Nearby Centers
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {donations.map((donation) => (
                  <Card key={donation.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {new Date(donation.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <Badge variant={donation.status === 'Completed' ? 'default' : 'secondary'}>
                          {donation.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{donation.center}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Heart className="w-3 h-3" />
                        <span>{donation.bloodType} • {donation.amount}</span>
                      </div>
                      {donation.notes && (
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {donation.notes}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
                <div className="text-center pt-6 border-t">
                  <p className="text-sm text-muted-foreground">
                    Total Donations: {donations.length} • You've saved {donations.length * 3} lives
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Heart,
  MapPin,
  Clock,
  Filter,
  Search,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  Zap,
  Calendar,
  Phone,
} from "lucide-react"
import Link from "next/link"

interface AvailableMatch {
  id: number;
  type: string;
  bloodType?: string;
  organType?: string;
  urgency: string;
  hospital: string;
  location: string;
  distance: string;
  timePosted: string;
  deadline: string;
  patientAge: string;
  reason: string;
  unitsNeeded?: number;
  matchScore: number;
}

interface MyMatch {
  id: number;
  type: string;
  bloodType: string;
  status: string;
  hospital: string;
  scheduledDate?: string;
  scheduledTime?: string;
  requestDate?: string;
  patientAge: string;
  reason: string;
}

export default function MatchingPage() {
  const [activeTab, setActiveTab] = useState("available")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUrgency, setSelectedUrgency] = useState("all")
  const [selectedDistance, setSelectedDistance] = useState("all")
  const [availableMatches, setAvailableMatches] = useState<AvailableMatch[]>([])
  const [myMatches, setMyMatches] = useState<MyMatch[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchMatches = async () => {
      setLoading(true)
      setError("")

      try {
        const params = new URLSearchParams()
        params.append("tab", activeTab === "available" ? "available" : "my-matches")

        if (activeTab === "available") {
          if (searchQuery) params.append("search", searchQuery)
          if (selectedUrgency !== "all") params.append("urgency", selectedUrgency)
          if (selectedDistance !== "all") params.append("distance", selectedDistance)
        }

        const response = await fetch(`/api/matching?${params.toString()}`)

        if (response.ok) {
          const data = await response.json()
          if (activeTab === "available") {
            setAvailableMatches(data.matches)
          } else {
            setMyMatches(data.matches)
          }
        } else {
          setError("Failed to load matches")
        }
      } catch (err) {
        setError("Network error")
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [activeTab, searchQuery, selectedUrgency, selectedDistance])

  const handleRespond = async (matchId: number) => {
    try {
      const response = await fetch("/api/matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, action: "respond" }),
      })

      if (response.ok) {
        console.log(`Responded to match ${matchId}`)
        // Refetch matches
        // Trigger refetch by calling the function again or use a key
        // For now, console log
      } else {
        console.error("Failed to respond")
      }
    } catch (err) {
      console.error("Network error", err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading matches...</p>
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
            <Link href="/emergency">
              <Button variant="destructive" className="emergency-pulse">
                <Zap className="w-4 h-4 mr-2" />
                Emergency SOS
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Donor Matching</h1>
          <p className="text-muted-foreground">Find and respond to donation requests in your area</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="available">Available Matches</TabsTrigger>
            <TabsTrigger value="my-matches">My Matches</TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filter Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="search">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder="Hospital or location..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="urgency">Urgency Level</Label>
                    <Select value={selectedUrgency} onValueChange={setSelectedUrgency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="distance">Max Distance</Label>
                    <Select value={selectedDistance} onValueChange={setSelectedDistance}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any Distance</SelectItem>
                        <SelectItem value="5">Within 5 miles</SelectItem>
                        <SelectItem value="10">Within 10 miles</SelectItem>
                        <SelectItem value="25">Within 25 miles</SelectItem>
                        <SelectItem value="50">Within 50 miles</SelectItem>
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

            {/* Match Results */}
            <div className="space-y-4">
              {availableMatches.map((match) => (
                <Card
                  key={match.id}
                  className={`border-l-4 ${
                    match.urgency === "critical"
                      ? "border-l-destructive bg-destructive/5"
                      : match.urgency === "high"
                        ? "border-l-orange-500 bg-orange-500/5"
                        : "border-l-primary"
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            match.type === "blood" ? "bg-destructive/20" : "bg-primary/20"
                          }`}
                        >
                          {match.type === "blood" ? (
                            <Activity className="w-6 h-6 text-destructive" />
                          ) : (
                            <Heart className="w-6 h-6 text-primary" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">
                              {match.type === "blood" ? `${match.bloodType} Blood` : `${match.organType} Donation`}
                            </h3>
                            <Badge
                              variant={
                                match.urgency === "critical"
                                  ? "destructive"
                                  : match.urgency === "high"
                                    ? "secondary"
                                    : "outline"
                              }
                              className={
                                match.urgency === "critical"
                                  ? "animate-pulse"
                                  : match.urgency === "high"
                                    ? "bg-orange-500 text-white"
                                    : ""
                              }
                            >
                              {match.urgency.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="bg-primary/10 text-primary">
                              {match.matchScore}% Match
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">{match.hospital}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">{match.timePosted}</p>
                        <p className="text-sm font-semibold text-destructive">{match.deadline}</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>
                            {match.location} • {match.distance}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>Patient: {match.patientAge} years old</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                          <span>Reason: {match.reason}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {match.type === "blood" && (
                          <div className="flex items-center gap-2 text-sm">
                            <Activity className="w-4 h-4 text-muted-foreground" />
                            <span>Units needed: {match.unitsNeeded}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span>Deadline: {match.deadline}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant={match.urgency === "critical" ? "destructive" : "default"}
                          onClick={() => handleRespond(match.id)}
                        >
                          {match.urgency === "critical" ? "Respond Now" : "I Can Help"}
                        </Button>
                        <Button variant="outline" className="bg-transparent">
                          View Details
                        </Button>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Match Score: <span className="font-semibold text-primary">{match.matchScore}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {availableMatches.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No matches found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your filters or check back later for new donation requests.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="my-matches" className="space-y-6">
            <div className="space-y-4">
              {myMatches.map((match) => (
                <Card key={match.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                          <Activity className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">{match.bloodType} Blood Donation</h3>
                            <Badge
                              variant={match.status === "confirmed" ? "default" : "secondary"}
                              className={match.status === "confirmed" ? "bg-success text-white" : ""}
                            >
                              {match.status === "confirmed" ? (
                                <CheckCircle className="w-3 h-3 mr-1" />
                              ) : (
                                <Clock className="w-3 h-3 mr-1" />
                              )}
                              {match.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">{match.hospital}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>Patient: {match.patientAge} years old</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                          <span>Reason: {match.reason}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {match.status === "confirmed" && (
                          <>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span>Date: {match.scheduledDate}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span>Time: {match.scheduledTime}</span>
                            </div>
                          </>
                        )}
                        {match.status === "pending" && (
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>Requested: {match.requestDate}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {match.status === "confirmed" && (
                        <>
                          <Button variant="outline" className="bg-transparent">
                            <MapPin className="w-4 h-4 mr-2" />
                            Get Directions
                          </Button>
                          <Button variant="outline" className="bg-transparent">
                            <Phone className="w-4 h-4 mr-2" />
                            Contact Hospital
                          </Button>
                        </>
                      )}
                      {match.status === "pending" && (
                        <Button variant="outline" className="bg-transparent">
                          View Details
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {myMatches.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No active matches</h3>
                  <p className="text-muted-foreground">
                    You don't have any active donation matches. Check the available matches to help save lives.
                  </p>
                  <Button className="mt-4" onClick={() => setActiveTab("available")}>
                    Browse Available Matches
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

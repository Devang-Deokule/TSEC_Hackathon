"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"
import Link from "next/link"
import { ArrowLeft, MapPin, Phone, Star, Filter } from "lucide-react"

interface Center {
  id: number
  name: string
  address: string
  phone: string
  distance: string
  lat: number
  lng: number
  rating: number
  hours: string
}

export default function CentersPage() {
  const [centers, setCenters] = useState<Center[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [distanceFilter, setDistanceFilter] = useState("all")
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    getUserLocation()
    fetchCenters()
  }, [])

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.log("Geolocation error:", error)
          // Default to Mumbai coordinates
          setUserLocation({ lat: 19.0760, lng: 72.8777 })
        }
      )
    } else {
      // Default to Mumbai
      setUserLocation({ lat: 19.0760, lng: 72.8777 })
    }
  }

  const fetchCenters = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (userLocation) {
        params.append("lat", userLocation.lat.toString())
        params.append("lng", userLocation.lng.toString())
      }
      params.append("location", "Mumbai") // Default location

      const response = await fetch(`/api/centers?${params.toString()}`)

      if (response.ok) {
        const data = await response.json()
        setCenters(data.centers)
      } else {
        toast({
          title: "Error",
          description: "Failed to load centers",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Network error loading centers",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredCenters = centers.filter((center) => {
    const matchesSearch = center.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      center.address.toLowerCase().includes(searchTerm.toLowerCase())
    
    const distanceNum = parseFloat(center.distance)
    const matchesDistance = distanceFilter === "all" || 
      (distanceFilter === "close" && distanceNum <= 5) ||
      (distanceFilter === "medium" && distanceNum > 5 && distanceNum <= 10) ||
      (distanceFilter === "far" && distanceNum > 10)

    return matchesSearch && matchesDistance
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading nearby centers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/dashboard">
          <Button variant="outline" className="mb-4 scale-hover">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="dashboard-hero mb-6 fade-in">
          <CardTitle>Find Nearby Centers</CardTitle>
          <CardDescription>Search for blood donation centers near you</CardDescription>
        </div>

        <Card className="mb-6 fade-in">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <Input
                placeholder="Search by name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <Select value={distanceFilter} onValueChange={setDistanceFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by distance" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All distances</SelectItem>
                  <SelectItem value="close">Within 5km</SelectItem>
                  <SelectItem value="medium">5-10km</SelectItem>
                  <SelectItem value="far">Over 10km</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={fetchCenters} variant="outline" className="scale-hover">
                Refresh
              </Button>
            </div>
            {userLocation && (
              <p className="text-sm text-muted-foreground mb-4">
                Showing centers near Mumbai (approx. location)
              </p>
            )}
          </CardContent>
        </Card>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredCenters.length > 0 ? (
            filteredCenters.map((center, index) => {
              const distanceNum = parseFloat(center.distance.replace('km', ''));
              let badgeVariant: "default" | "destructive" | "outline" | "secondary" = 'secondary';
              let badgeColor = 'bg-secondary text-secondary-foreground';
              if (distanceNum <= 5) {
                badgeVariant = 'default';
                badgeColor = 'bg-green-500 text-white';
              } else if (distanceNum <= 10) {
                badgeVariant = 'outline';
                badgeColor = 'bg-yellow-500 text-yellow-900';
              } else {
                badgeVariant = 'destructive';
                badgeColor = 'bg-red-500 text-white';
              }

              return (
                <Card key={center.id} className={`break-inside-avoid card-hover fade-in`} style={{ animationDelay: `${index * 0.1}s` }}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{center.name}</span>
                      <Badge variant={badgeVariant} className={badgeColor}>
                        {center.distance}
                      </Badge>
                    </CardTitle>
                    <div className="flex items-center gap-2 rating-stars">
                      <Star className="w-4 h-4 fill-current text-yellow-500 scale-hover" />
                      <span className="text-sm text-muted-foreground">
                        {center.rating} ({Math.floor(Math.random() * 100) + 50} reviews)
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                      <p className="text-sm text-muted-foreground leading-relaxed">{center.address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <a href={`tel:${center.phone}`} className="text-sm hover:underline">
                        {center.phone}
                      </a>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <strong>Hours:</strong> {center.hours}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full mt-3 scale-hover"
                      onClick={() => {
                        const url = `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}&travelmode=driving`
                        window.open(url, '_blank')
                      }}
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      Get Directions
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card className="fade-in">
              <CardContent className="text-center py-12">
                <MapPin className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No centers found matching your search.</p>
                <Button onClick={() => setSearchTerm("")} variant="link" className="mt-2">
                  Clear search
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {filteredCenters.length === 0 && !loading && (
          <div className="text-center mt-8 fade-in">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">No centers available in your area.</p>
            <p className="text-sm text-muted-foreground mb-4">Try adjusting your search or filters.</p>
            <Button onClick={fetchCenters} className="scale-hover">Try Again</Button>
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ArrowLeft, MapPin, Calendar, Heart, Users } from "lucide-react"
import Link from "next/link"

interface DonorProfile {
  _id: string;
  fullName: string;
  bloodType: string;
  location: string;
  createdAt: string;
  totalDonations: number;
  livesImpacted: number;
  phone?: string; // Optional for privacy
  email?: string; // Optional for privacy
}

export default function DonorProfilePage() {
  const params = useParams()
  const router = useRouter()
  const donorId = params.id as string
  const [profile, setProfile] = useState<DonorProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchProfile = async () => {
      if (!donorId) {
        setError("No donor ID provided")
        setLoading(false)
        return
      }

      // Handle mock/demo IDs like 'D-001' for development
      if (donorId.startsWith('D-') && !donorId.match(/^[0-9a-fA-F]{24}$/)) {
        // Mock profile for demo
        setProfile({
          _id: donorId,
          fullName: "John Doe",
          bloodType: "O-",
          location: "New York, NY",
          createdAt: new Date().toISOString(),
          totalDonations: 5,
          livesImpacted: 15,
          phone: "+1-555-0123",
          email: "john.doe@example.com"
        });
        setLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("token")
        const response = await fetch(`/api/profile/${donorId}`, {
          headers: {
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        })

        if (response.ok) {
          const data = await response.json()
          setProfile(data)
        } else if (response.status === 404) {
          setError("Donor profile not found")
        } else if (response.status === 401) {
          // Redirect to login if needed
          router.push("/login")
        } else {
          setError("Failed to load profile")
        }
      } catch (err) {
        setError("Network error")
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [donorId, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || "Profile not found"}</p>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    )
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(profile.fullName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">{profile.fullName}</h1>
                <p className="text-muted-foreground">Donor ID: {profile._id}</p>
              </div>
            </CardTitle>
            <CardDescription>Public donor profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-destructive" />
                  Blood Type
                </h3>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {profile.bloodType}
                </Badge>
              </div>
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </h3>
                <p className="text-muted-foreground">{profile.location}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Joined
                </h3>
                <p className="text-muted-foreground">
                  {new Date(profile.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Impact
                </h3>
                <p className="text-muted-foreground">
                  {profile.totalDonations} donations • {profile.livesImpacted} lives saved
                </p>
              </div>
            </div>

            {profile.phone && (
              <div>
                <h3 className="font-semibold mb-2">Contact</h3>
                <p className="text-muted-foreground">Phone: {profile.phone}</p>
                {profile.email && <p className="text-muted-foreground">Email: {profile.email}</p>}
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t">
              <Link href={`/schedule?donorId=${profile._id}&bloodType=${profile.bloodType}`}>
                <Button className="flex-1">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule with Donor
                </Button>
              </Link>
              <Button variant="outline" className="flex-1" onClick={() => navigator.clipboard.writeText(profile._id)}>
                Copy Donor ID
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

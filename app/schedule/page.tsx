"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "@/components/ui/use-toast"
import { format } from "date-fns"
import Link from "next/link"
import { ArrowLeft, Calendar as CalendarIcon, MapPin, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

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

export default function SchedulePage() {
  const [centers, setCenters] = useState<Center[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    date: new Date(),
    time: "",
    centerId: "",
    notes: ""
  })
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchCenters()
  }, [])

  const fetchCenters = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/centers")
      if (response.ok) {
        const data = await response.json()
        setCenters(data.centers)
        // Set first center as default
        if (data.centers.length > 0) {
          setFormData(prev => ({ ...prev, centerId: data.centers[0].id.toString() }))
        }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.centerId || !formData.time) {
      toast({
        title: "Error",
        description: "Please select a center and time",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast({
          title: "Error",
          description: "Please log in to schedule an appointment",
          variant: "destructive",
        })
        router.push('/login')
        return
      }

      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: formData.date.toISOString(),
          time: formData.time,
          centerId: formData.centerId,
          notes: formData.notes,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Success",
          description: data.message || "Appointment scheduled and confirmation email sent!",
        })

        // Reset form or redirect
        setFormData({ date: new Date(), time: "", centerId: "", notes: "" })
        router.push('/dashboard')
      } else {
        const errorData = await response.json()
        toast({
          title: "Error",
          description: errorData.error || "Failed to schedule donation",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Network error scheduling donation",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading centers...</p>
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

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              Schedule Your Donation
            </CardTitle>
            <CardDescription>
              Book your next blood donation appointment at a nearby center
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date Selection */}
              <div className="space-y-2">
                <Label htmlFor="date">Preferred Date</Label>
                <div className="relative">
                  <Calendar
                    mode="single"
                    selected={formData.date}
                    onSelect={(date) => setFormData(prev => ({ ...prev, date: date || new Date() }))}
                    className="rounded-md border"
                    disabled={(date) => date < new Date() || date > new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)}
                    fromDate={new Date()}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Selected: {format(formData.date, 'PPP')}
                </p>
              </div>

              {/* Time Selection */}
              <div className="space-y-2">
                <Label htmlFor="time">Preferred Time</Label>
                <Select value={formData.time} onValueChange={(value) => setFormData(prev => ({ ...prev, time: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time slot" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="09:00 AM">09:00 AM - 10:00 AM</SelectItem>
                    <SelectItem value="10:00 AM">10:00 AM - 11:00 AM</SelectItem>
                    <SelectItem value="11:00 AM">11:00 AM - 12:00 PM</SelectItem>
                    <SelectItem value="02:00 PM">02:00 PM - 03:00 PM</SelectItem>
                    <SelectItem value="03:00 PM">03:00 PM - 04:00 PM</SelectItem>
                    <SelectItem value="04:00 PM">04:00 PM - 05:00 PM</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Center Selection */}
              <div className="space-y-2">
                <Label htmlFor="center">Select Center</Label>
                <Select value={formData.centerId} onValueChange={(value) => setFormData(prev => ({ ...prev, centerId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a blood donation center" />
                  </SelectTrigger>
                  <SelectContent>
                    {centers.map((center) => (
                      <SelectItem key={center.id} value={center.id.toString()}>
                        {center.name} - {center.distance} ({center.address.split(',')[0]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formData.centerId && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {centers.find(c => c.id === parseInt(formData.centerId))?.address}
                  </p>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes (Optional)</Label>
                <Input
                  id="notes"
                  placeholder="Any special requirements or comments..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1" disabled={submitting || !formData.centerId || !formData.time}>
                  {submitting ? "Scheduling..." : "Schedule Appointment"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Available Slots Info */}
        <Card className="mt-8 max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Booking Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><strong>Confirmation:</strong> You'll receive an email/SMS confirmation after booking.</p>
            <p><strong>Cancellation:</strong> Free cancellation up to 24 hours before appointment.</p>
            <p><strong>Preparation:</strong> Eat well, stay hydrated, and bring ID.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Zap,
  Heart,
  MapPin,
  Clock,
  Phone,
  AlertTriangle,
  Users,
  Activity,
  Send,
  CheckCircle,
  ArrowLeft,
  Siren,
  Radio,
  Navigation,
} from "lucide-react"
import Link from "next/link"

interface EmergencyItem {
  id: string;
  type: string;
  bloodType?: string;
  organType?: string;
  urgency: string;
  hospital: string;
  location: string;
  contactPhone: string;
  distance: string;
  timePosted: string;
  deadline: string;
  patientAge: string;
  reason: string;
  unitsNeeded?: number;
  respondersCount: number;
  status: string;
}

export default function EmergencyPage() {
  const [activeTab, setActiveTab] = useState("request")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [emergencySubmitted, setEmergencySubmitted] = useState(false)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [activeEmergencies, setActiveEmergencies] = useState<EmergencyItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Form state
  const [formData, setFormData] = useState({
    hospital: '',
    contactPhone: '',
    donationType: '',
    bloodType: '',
    organType: '',
    patientAge: '',
    unitsNeeded: '',
    deadline: '',
    reason: '',
    location: '',
  })

  const [formErrors, setFormErrors] = useState({} as Record<string, string>)

  // Update time every second
  useEffect(() => {
    if (currentTime === null) {
      setCurrentTime(new Date())
    }
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const fetchEmergencies = async () => {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/emergency")

      if (response.ok) {
        const data = await response.json()
        const mappedEmergencies = data.emergencies.map((emergency: any) => ({
          ...emergency,
          id: emergency._id,
          type: emergency.donationType,
          urgency: 'critical',
          distance: '5 miles',
          timePosted: new Date(emergency.createdAt).toLocaleTimeString(),
          patientAge: `${emergency.patientAge} years old`,
          contactPhone: emergency.contactPhone || '+1-800-123-4567', // Fallback if not provided by API
        }));
        setActiveEmergencies(mappedEmergencies)
      } else {
        setError("Failed to load emergencies")
      }
    } catch (err) {
      setError("Network error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === "active") {
      fetchEmergencies()
    }
  }, [activeTab])

  // Computed current emergencies (API data only)
  const currentEmergencies = activeEmergencies



  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setFormErrors(prev => ({ ...prev, [name]: '' }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }))
    setFormErrors(prev => ({ ...prev, [name]: '' }))
  }


  const handleRespond = async (emergencyId: string) => {
    try {
      const response = await fetch("/api/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "respond", emergencyId }),
      });

      if (response.ok) {
        // Successfully responded, refresh the emergencies list
        await fetchEmergencies();
      } else {
        console.error("Failed to respond to emergency");
      }
    } catch (err) {
      console.error("Error responding to emergency:", err);
    }
  }

  const handleGetDirections = (location: string) => {
    const encodedLocation = encodeURIComponent(location);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedLocation}`, '_blank');
  }

  const handleCallHospital = (phone: string) => {
    window.location.href = `tel:${phone.replace(/\D/g, '')}`;
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}

    // Always required fields
    if (!formData.hospital.trim()) errors.hospital = 'Hospital name is required'
    if (!formData.contactPhone.trim()) errors.contactPhone = 'Emergency contact number is required'
    if (!formData.donationType) errors.donationType = 'Donation type is required'
    if (!formData.patientAge.trim()) errors.patientAge = 'Patient age is required'
    if (!formData.deadline) errors.deadline = 'Deadline is required'
    if (!formData.reason.trim()) errors.reason = 'Medical reason is required'
    if (!formData.location.trim()) errors.location = 'Hospital address is required'

    // Conditional fields
    if (formData.donationType === 'blood') {
      if (!formData.bloodType) errors.bloodType = 'Blood type is required for blood donations'
      if (!formData.unitsNeeded.trim()) errors.unitsNeeded = 'Units needed is required for blood donations'
      else {
        const units = parseInt(formData.unitsNeeded)
        if (isNaN(units) || units < 1) errors.unitsNeeded = 'Units needed must be a positive number'
      }
    } else if (formData.donationType === 'organ') {
      if (!formData.organType) errors.organType = 'Organ type is required for organ donations'
    } else if (formData.donationType === 'plasma' || formData.donationType === 'platelets') {
      if (!formData.unitsNeeded.trim()) errors.unitsNeeded = 'Units needed is required for plasma/platelet donations'
      else {
        const units = parseInt(formData.unitsNeeded)
        if (isNaN(units) || units < 1) errors.unitsNeeded = 'Units needed must be a positive number'
      }
    }

    // Patient age validation
    if (formData.patientAge.trim()) {
      const age = parseInt(formData.patientAge)
      if (isNaN(age) || age < 0 || age > 120) errors.patientAge = 'Patient age must be between 0 and 120'
    }

    // Contact phone validation
    if (formData.contactPhone.trim() && !/^\+?[\d\s-()]{10,}$/.test(formData.contactPhone)) {
      errors.contactPhone = 'Please enter a valid phone number'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleEmergencySubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", ...formData }),
      })

      if (response.ok) {
        setEmergencySubmitted(true)
        setFormErrors({})
      } else {
        console.error("Failed to submit emergency")
      }
    } catch (err) {
      console.error("Network error", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Emergency Header */}
      <div className="bg-destructive text-destructive-foreground py-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-2 text-sm font-semibold">
            <Siren className="w-4 h-4 animate-pulse" />
            EMERGENCY DONATION SYSTEM - ACTIVE 24/7
            <Siren className="w-4 h-4 animate-pulse" />
          </div>
        </div>
      </div>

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
                <div className="w-8 h-8 bg-destructive rounded-lg flex items-center justify-center animate-pulse">
                  <Zap className="w-5 h-5 text-destructive-foreground" />
                </div>
                <span className="text-xl font-bold text-foreground">Emergency SOS</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">{currentTime ? currentTime.toLocaleTimeString() : 'Loading...'}</div>
              <Badge variant="destructive" className="animate-pulse">
                LIVE
              </Badge>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Emergency Alert */}
        <Alert className="mb-8 border-destructive bg-destructive/10">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-destructive font-semibold">
            This is the emergency donation system. Only use for critical, life-threatening situations requiring
            immediate donor response.
          </AlertDescription>
        </Alert>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="request">Request Emergency</TabsTrigger>
            <TabsTrigger value="active">Active Emergencies</TabsTrigger>
          </TabsList>

          <TabsContent value="request" className="space-y-6">
            {!emergencySubmitted ? (
              <Card className="border-destructive/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <Zap className="w-5 h-5" />
                    Submit Emergency Request
                  </CardTitle>
                  <CardDescription>
                    Fill out this form to send an immediate alert to all compatible donors in your area
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleEmergencySubmit} className="space-y-6" noValidate>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="hospital">Hospital/Medical Facility</Label>
                        <Input 
                          id="hospital" 
                          name="hospital"
                          value={formData.hospital}
                          onChange={handleInputChange}
                          placeholder="Enter hospital name" 
                        />
                        {formErrors.hospital && (
                          <p className="text-destructive text-sm mt-1">{formErrors.hospital}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contactPhone">Emergency Contact</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="contactPhone"
                            name="contactPhone"
                            value={formData.contactPhone}
                            onChange={handleInputChange}
                            type="text"
                            placeholder="Emergency contact number"
                            className="pl-10"
                          />
                          {formErrors.contactPhone && (
                            <p className="text-destructive text-sm mt-1">{formErrors.contactPhone}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="donationType">Donation Type</Label>
                        <Select value={formData.donationType} onValueChange={(value) => handleSelectChange('donationType', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select donation type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="blood">Blood Donation</SelectItem>
                            <SelectItem value="organ">Organ Donation</SelectItem>
                            <SelectItem value="plasma">Plasma Donation</SelectItem>
                            <SelectItem value="platelets">Platelet Donation</SelectItem>
                          </SelectContent>
                        </Select>
                        {formErrors.donationType && (
                          <p className="text-destructive text-sm mt-1">{formErrors.donationType}</p>
                        )}
                      </div>
                      {formData.donationType === 'blood' && (
                        <div className="space-y-2">
                          <Label htmlFor="bloodType">Blood Type Needed</Label>
                          <Select value={formData.bloodType} onValueChange={(value) => handleSelectChange('bloodType', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select blood type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="A+">A+</SelectItem>
                              <SelectItem value="A-">A-</SelectItem>
                              <SelectItem value="B+">B+</SelectItem>
                              <SelectItem value="B-">B-</SelectItem>
                              <SelectItem value="AB+">AB+</SelectItem>
                              <SelectItem value="AB-">AB-</SelectItem>
                              <SelectItem value="O+">O+</SelectItem>
                              <SelectItem value="O-">O- (Universal)</SelectItem>
                            </SelectContent>
                          </Select>
                          {formErrors.bloodType && (
                            <p className="text-destructive text-sm mt-1">{formErrors.bloodType}</p>
                          )}
                        </div>
                      )}
                      {formData.donationType === 'organ' && (
                        <div className="space-y-2">
                          <Label htmlFor="organType">Organ Type Needed</Label>
                          <Select value={formData.organType} onValueChange={(value) => handleSelectChange('organType', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select organ type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="heart">Heart</SelectItem>
                              <SelectItem value="liver">Liver</SelectItem>
                              <SelectItem value="kidney">Kidney</SelectItem>
                              <SelectItem value="lung">Lung</SelectItem>
                              <SelectItem value="cornea">Cornea</SelectItem>
                            </SelectContent>
                          </Select>
                          {formErrors.organType && (
                            <p className="text-destructive text-sm mt-1">{formErrors.organType}</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="patientAge">Patient Age</Label>
                        <Input 
                          id="patientAge" 
                          name="patientAge"
                          type="text" 
                          value={formData.patientAge}
                          onChange={handleInputChange}
                          placeholder="Age" 
                        />
                        {formErrors.patientAge && (
                          <p className="text-destructive text-sm mt-1">{formErrors.patientAge}</p>
                        )}
                      </div>
                      {(formData.donationType === 'blood' || formData.donationType === 'plasma' || formData.donationType === 'platelets') && (
                        <div className="space-y-2">
                          <Label htmlFor="unitsNeeded">Units Needed</Label>
                          <Input 
                            id="unitsNeeded" 
                            name="unitsNeeded"
                            type="text" 
                            value={formData.unitsNeeded}
                            onChange={handleInputChange}
                            placeholder="Number of units" 
                          />
                          {formErrors.unitsNeeded && (
                            <p className="text-destructive text-sm mt-1">{formErrors.unitsNeeded}</p>
                          )}
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label htmlFor="deadline">Deadline</Label>
                        <Select value={formData.deadline} onValueChange={(value) => handleSelectChange('deadline', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Time critical" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1hour">Next 1 hour</SelectItem>
                            <SelectItem value="2hours">Next 2 hours</SelectItem>
                            <SelectItem value="4hours">Next 4 hours</SelectItem>
                            <SelectItem value="6hours">Next 6 hours</SelectItem>
                            <SelectItem value="12hours">Next 12 hours</SelectItem>
                          </SelectContent>
                        </Select>
                        {formErrors.deadline && (
                          <p className="text-destructive text-sm mt-1">{formErrors.deadline}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reason">Medical Reason</Label>
                      <Textarea
                        id="reason"
                        name="reason"
                        value={formData.reason}
                        onChange={handleInputChange}
                        placeholder="Brief description of the medical emergency (e.g., trauma, surgery, complications)"
                      />
                      {formErrors.reason && (
                        <p className="text-destructive text-sm mt-1">{formErrors.reason}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Hospital Address</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          placeholder="Full hospital address for donor navigation"
                          className="pl-10"
                        />
                        {formErrors.location && (
                          <p className="text-destructive text-sm mt-1">{formErrors.location}</p>
                        )}
                      </div>
                    </div>

                    <Alert className="border-orange-500 bg-orange-500/10">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      <AlertDescription className="text-orange-700">
                        This will immediately notify all compatible donors within a 50-mile radius via SMS, email, and
                        push notifications.
                      </AlertDescription>
                    </Alert>

                    <Button
                      type="submit"
                      className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                      size="lg"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Radio className="w-5 h-5 mr-2 animate-spin" />
                          Broadcasting Emergency Alert...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 mr-2" />
                          Send Emergency Alert
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-success bg-success/10">
                <CardContent className="py-12 text-center">
                  <CheckCircle className="w-16 h-16 text-success mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-success mb-2">Emergency Alert Sent!</h3>
                  <p className="text-success/80 mb-6">
                    Your emergency request has been broadcast to all compatible donors in your area. You should start
                    receiving responses within minutes.
                  </p>
                  <div className="flex items-center justify-center gap-4">
                    <Button variant="outline" className="bg-transparent">
                      <Phone className="w-4 h-4 mr-2" />
                      Call Emergency Line
                    </Button>
                    <Button onClick={() => setActiveTab("active")}>View Active Emergencies</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="active" className="space-y-6">
            {loading && (
              <Card>
                <CardContent className="py-12 text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading emergencies...</p>
                </CardContent>
              </Card>
            )}

            {error && (
              <Card className="border-destructive bg-destructive/10">
                <CardContent className="py-12 text-center">
                  <p className="text-destructive">{error}</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setError("")
                        setLoading(true)
                        // Refetch
                        const fetchEmergencies = async () => {
                          try {
                            const response = await fetch("/api/emergency")
                            if (response.ok) {
                              const data = await response.json()
                              const mappedEmergencies = data.emergencies.map((emergency: any) => ({
                                ...emergency,
                                id: emergency._id,
                                type: emergency.donationType,
                                urgency: 'critical',
                                distance: '5 miles',
                                timePosted: new Date(emergency.createdAt).toLocaleTimeString(),
                                patientAge: `${emergency.patientAge} years old`,
                              }));
                              setActiveEmergencies(mappedEmergencies)
                            } else {
                              setError("Failed to load emergencies")
                            }
                          } catch (err) {
                            setError("Network error")
                          } finally {
                            setLoading(false)
                          }
                        }
                        fetchEmergencies()
                      }}
                    >
                      Retry
                    </Button>
                </CardContent>
              </Card>
            )}

            {!loading && !error && (
              <>
                {/* Active Emergency Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <Card className="border-destructive/20 bg-destructive/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Emergencies</p>
                      <p className="text-2xl font-bold text-destructive">{currentEmergencies.length}</p>
                    </div>
                    <Zap className="w-8 h-8 text-destructive/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-500/20 bg-orange-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Responders</p>
                      <p className="text-2xl font-bold text-orange-500">
                        {currentEmergencies.reduce((sum, emergency) => sum + emergency.respondersCount, 0)}
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-orange-500/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Response Time</p>
                      <p className="text-2xl font-bold text-primary">12 min</p>
                    </div>
                    <Clock className="w-8 h-8 text-primary/20" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Emergencies List */}
            <div className="space-y-4">
            {currentEmergencies.map((emergency) => (
              <Card key={emergency.id} className="border-l-4 border-l-destructive bg-destructive/5 emergency-pulse">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center">
                        {emergency.type === "blood" ? (
                          <Activity className="w-6 h-6 text-destructive" />
                        ) : (
                          <Heart className="w-6 h-6 text-destructive" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg text-destructive">
                            CRITICAL:{" "}
                            {emergency.type === "blood"
                              ? `${emergency.bloodType} Blood`
                              : `${emergency.organType} Needed`}
                          </h3>
                          <Badge variant="destructive" className="animate-pulse">
                            URGENT
                          </Badge>
                        </div>
                        <p className="text-muted-foreground font-semibold">{emergency.hospital}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{emergency.timePosted}</p>
                      <p className="text-sm font-bold text-destructive">{emergency.deadline}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>
                          {emergency.location} • {emergency.distance}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span>Patient: {emergency.patientAge}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold">{emergency.reason}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {emergency.type === "blood" && emergency.unitsNeeded && (
                        <div className="flex items-center gap-2 text-sm">
                          <Activity className="w-4 h-4 text-muted-foreground" />
                          <span>Units needed: {emergency.unitsNeeded}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span>{emergency.respondersCount} donors responding</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span>Deadline: {emergency.deadline}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="destructive"
                        onClick={() => handleRespond(emergency.id)}
                        className="emergency-pulse"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Respond Now
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-transparent" 
                        onClick={() => handleGetDirections(emergency.location)}
                      >
                        <Navigation className="w-4 h-4 mr-2" />
                        Get Directions
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-transparent" 
                        onClick={() => handleCallHospital(emergency.contactPhone)}
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Call Hospital
                      </Button>
                    </div>
                    <Badge variant="outline" className="bg-destructive/10 text-destructive">
                      {emergency.respondersCount} Responders
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
            </div>

            {currentEmergencies.length === 0 && !loading && !error && (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Emergencies</h3>
                  <p className="text-muted-foreground">
                    Great news! There are currently no critical donation emergencies in your area.
                  </p>
                </CardContent>
              </Card>
            )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

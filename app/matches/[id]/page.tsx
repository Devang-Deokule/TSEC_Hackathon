"use client"

import { useParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Phone, Calendar, User } from "lucide-react"
import Link from "next/link"

interface MatchDetails {
  id: number
  donorId: string
  donorName: string
  recipientId: string
  matchScore: number
  bloodType: string
  distance: string
  compatibility: string
  urgency: string
  aiConfidence: number
  predictedSuccess: number
  estimatedTime: string
  factors: string[]
  hospital: string
  unitsNeeded: number
  deadline: string
}

export default function MatchDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const matchId = params.id as string
  const match: MatchDetails = {
    id: parseInt(matchId) || 1,
    donorId: 'D-001',
    donorName: 'John Doe',
    recipientId: 'R-001',
    matchScore: 98,
    bloodType: 'O-',
    distance: '1.5 miles',
    compatibility: 'Perfect',
    urgency: 'critical',
    aiConfidence: 99,
    predictedSuccess: 97,
    estimatedTime: '15 minutes',
    factors: ['Blood type compatibility', 'Geographic proximity', 'Donor availability', 'Urgency level'],
    hospital: 'City Hospital',
    unitsNeeded: 4,
    deadline: '24 hours'
  }

  const handleContactDonor = () => {
    // Simulate contacting donor - in real app, open modal or send message via API
    alert(`Contacting donor ${match.donorName} at phone: +1-555-0123 or email: john.doe@example.com\n\nMessage: "Hi, I'm interested in helping with the ${match.bloodType} donation request at ${match.hospital}."`);
    console.log('Contact donor action triggered for', match.donorId);
  };

  const handleScheduleDonation = () => {
    // Navigate to schedule page with pre-filled match data
    router.push(`/schedule?matchId=${match.id}&bloodType=${match.bloodType}&hospital=${encodeURIComponent(match.hospital)}&units=${match.unitsNeeded}`);
  };

  const handleViewDonorProfile = () => {
    // Navigate to donor profile - assuming a dynamic profile page, or static for now
    router.push(`/profile/${match.donorId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link href="/ai-matching">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to AI Matching
            </Button>
          </Link>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Match Details #{match.id}
              <Badge variant={match.urgency === "critical" ? "destructive" : "secondary"}>
                {match.urgency.toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription>
              Detailed view of AI-generated donor-recipient match
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">Donor Information</h3>
                <p><strong>ID:</strong> {match.donorId}</p>
                <p><strong>Name:</strong> {match.donorName}</p>
                <p><strong>Blood Type:</strong> {match.bloodType}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Recipient Information</h3>
                <p><strong>ID:</strong> {match.recipientId}</p>
                <p><strong>Hospital:</strong> {match.hospital}</p>
                <p><strong>Units Needed:</strong> {match.unitsNeeded}</p>
                <p><strong>Deadline:</strong> {match.deadline}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Match Metrics</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p><strong>Match Score:</strong> {match.matchScore}%</p>
                  <p><strong>AI Confidence:</strong> {match.aiConfidence}%</p>
                  <p><strong>Predicted Success:</strong> {match.predictedSuccess}%</p>
                </div>
                <div>
                  <p><strong>Distance:</strong> {match.distance}</p>
                  <p><strong>Estimated Time:</strong> {match.estimatedTime}</p>
                  <p><strong>Compatibility:</strong> {match.compatibility}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Key Factors</h3>
              <div className="flex flex-wrap gap-2">
                {match.factors.map((factor, index) => (
                  <Badge key={index} variant="outline">{factor}</Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t">
              <Button className="flex-1" onClick={handleContactDonor}>
                <Phone className="w-4 h-4 mr-2" />
                Contact Donor
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleScheduleDonation}>
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Donation
              </Button>
              <Button variant="secondary" className="flex-1" onClick={handleViewDonorProfile}>
                <User className="w-4 h-4 mr-2" />
                View Donor Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, Users, Activity, Heart, AlertTriangle } from "lucide-react"

interface MatchCardProps {
  match: {
    id: number
    type: "blood" | "organ"
    bloodType?: string
    organType?: string
    urgency: "critical" | "high" | "medium" | "low"
    hospital: string
    location: string
    distance: string
    timePosted: string
    deadline: string
    patientAge: string
    reason: string
    unitsNeeded?: number
    matchScore: number
  }
  onRespond: (matchId: number) => void
}

export function MatchCard({ match, onRespond }: MatchCardProps) {
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critical":
        return "border-l-destructive bg-destructive/5"
      case "high":
        return "border-l-orange-500 bg-orange-500/5"
      case "medium":
        return "border-l-yellow-500 bg-yellow-500/5"
      default:
        return "border-l-primary"
    }
  }

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "critical":
        return "destructive"
      case "high":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <Card className={`border-l-4 ${getUrgencyColor(match.urgency)}`}>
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
                  variant={getUrgencyBadge(match.urgency) as any}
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
            {match.type === "blood" && match.unitsNeeded && (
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
              onClick={() => onRespond(match.id)}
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
  )
}
